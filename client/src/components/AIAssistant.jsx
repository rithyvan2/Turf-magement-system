import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api";
import "./AIAssistant.css";

const getTurfImageUrl = (image) => {
  if (/^https?:\/\//i.test(image)) {
    return image;
  }

  const normalizedImage = image.replace(/\\/g, "/");

  if (normalizedImage.startsWith("/")) {
    return `http://localhost:5000${normalizedImage}`;
  }

  return `http://localhost:5000/uploads/${normalizedImage.replace(
    /^uploads\//i,
    ""
  )}`;
};

function AIAssistant() {
  const navigate = useNavigate();

  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const [messages, setMessages] = useState([
    {
      sender: "ai",
      text: "Hi! I can help you find turfs, check availability, and start a booking.",
    },
  ]);

  const getFriendlyReply = (message) => {
    const normalizedMessage = message.trim().toLowerCase();

    if (
      /^(?:hi+|hello+|hey+|hai+|good morning|good afternoon|good evening)\b/.test(
        normalizedMessage
      )
    ) {
      return "Hey! Great to chat with you. Which sport are you interested in? I can help with football, cricket, badminton, volleyball, basketball, or tennis.";
    }

    if (/\b(?:how are you|how's it going|what's up)\b/.test(normalizedMessage)) {
      return "I'm doing well, thanks for asking! What sport do you enjoy? I can help you find football, cricket, badminton, volleyball, basketball, or tennis turfs.";
    }

    if (/\b(?:thanks|thank you|thx)\b/.test(normalizedMessage)) {
      return "You're welcome! Tell me which sport you'd like to play, and I can help you find a place.";
    }

    return "I'm here to help with TurfKart, sports, and bookings. Which sport are you interested in? I can suggest football, cricket, badminton, volleyball, basketball, or tennis.";
  };

  // --------------------------------------------------
  // SEARCH TURFS
  // --------------------------------------------------

  const searchTurfs = async (message, availabilitySearch = false) => {
    try {
      const today = new Date();
      const bookingDate = [
        today.getFullYear(),
        String(today.getMonth() + 1).padStart(2, "0"),
        String(today.getDate()).padStart(2, "0"),
      ].join("-");

      const response = await API.post(
        availabilitySearch
          ? "/ai/search-availability"
          : "/ai/search-turfs",
        {
          message,
          ...(availabilitySearch ? { bookingDate } : {}),
        }
      );

      const turfs = Array.isArray(response.data?.turfs)
        ? response.data.turfs
        : [];

      return {
        turfs,
        message: response.data?.message,
        availabilitySearch,
      };
    } catch (error) {
      console.error(
        "Turf search error:",
        error.response?.data || error.message
      );

      return null;
    }
  };

  // --------------------------------------------------
  // OPEN BOOKING PAGE
  // --------------------------------------------------

  const bookTurf = (turf) => {
    if (!turf?._id) {
      return;
    }

    setIsOpen(false);

    const bookingParams = new URLSearchParams();

    if (turf.bookingDate) {
      bookingParams.set("date", turf.bookingDate);
    }

    if (turf.requestedSlot) {
      bookingParams.set("slot", turf.requestedSlot);
    }

    const query = bookingParams.toString();
    navigate(`/booking/${turf._id}${query ? `?${query}` : ""}`);
  };

  // --------------------------------------------------
  // SEND MESSAGE
  // --------------------------------------------------

  const sendMessage = async () => {
    const userMessage = input.trim();

    if (!userMessage || loading) {
      return;
    }

    setMessages((previous) => [
      ...previous,
      {
        sender: "user",
        text: userMessage,
      },
    ]);

    setInput("");
    setLoading(true);

    try {
      const lowerMessage = userMessage.toLowerCase();

      const isGreetingOrSmallTalk =
        /^(?:hi+|hello+|hey+|hai+|good morning|good afternoon|good evening)\b/.test(
          lowerMessage
        ) || /\b(?:how are you|how's it going|what's up|thanks|thank you|thx)\b/.test(
          lowerMessage
        );

      if (isGreetingOrSmallTalk) {
        setMessages((previous) => [
          ...previous,
          {
            sender: "ai",
            text: getFriendlyReply(userMessage),
          },
        ]);

        return;
      }

      const isContactRequest =
        /\b(?:contact|support|customer care|customer service)\b/i.test(
          lowerMessage
        ) ||
        /\b(?:turf|booking|app)\s+help\b/i.test(lowerMessage);

      if (isContactRequest) {
        setMessages((previous) => [
          ...previous,
          {
            sender: "ai",
            text: "For TurfKart support, call 9988334440 or email support@turfsupport.in.",
          },
        ]);

        return;
      }

      // Detect turf-related requests
      const isTurfRequest =
        lowerMessage.includes("turf") ||
        lowerMessage.includes("football") ||
        lowerMessage.includes("cricket") ||
        lowerMessage.includes("badminton") ||
        lowerMessage.includes("volleyball") ||
        lowerMessage.includes("basketball") ||
        lowerMessage.includes("tennis") ||
        lowerMessage.includes("sport") ||
        lowerMessage.includes("court") ||
        lowerMessage.includes("ground");

      if (isTurfRequest) {
        const isAvailabilityRequest =
          /\b(?:available|availability|free|open|vacant)\b/i.test(
            lowerMessage
          ) ||
          /\b(?:at|by|from)\s+\d{1,2}(?::\d{2})?\s*(?:a\.?m\.?|p\.?m\.?)\b/i.test(
            lowerMessage
          ) ||
          /\b\d{1,2}(?::\d{2})?\s*(?:a\.?m\.?|p\.?m\.?)\b/i.test(lowerMessage);
        const searchResult = await searchTurfs(
          userMessage,
          isAvailabilityRequest
        );

        if (searchResult === null) {
          setMessages((previous) => [
            ...previous,
            {
              sender: "ai",
              text: "I couldn't connect to the turf search service. Please make sure the backend server is running.",
            },
          ]);

          return;
        }

        setMessages((previous) => [
          ...previous,
          {
            sender: "ai",
            text:
              searchResult.message ||
              (searchResult.turfs.length
                ? `I found ${searchResult.turfs.length} matching turf(s).`
                : "I couldn't find any matching turfs."),
            turfs: searchResult.turfs,
            availabilitySearch: searchResult.availabilitySearch,
          },
        ]);

        return;
      }

      // ------------------------------------------------
      // NORMAL AI CHAT
      // ------------------------------------------------

      const response = await API.post("/ai/chat", {
        message: userMessage,
      });

      console.log("AI chat response:", response.data);

      setMessages((previous) => [
        ...previous,
        {
          sender: "ai",
          text:
            response.data?.message ||
            "I can help you find turfs and start a booking.",
        },
      ]);
    } catch (error) {
      console.error(
        "AI assistant error:",
        error.response?.data || error.message
      );

      setMessages((previous) => [
        ...previous,
        {
          sender: "ai",
          text: getFriendlyReply(userMessage),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  // --------------------------------------------------
  // ENTER KEY
  // --------------------------------------------------

  const handleKeyDown = (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      sendMessage();
    }
  };

  // --------------------------------------------------
  // RENDER
  // --------------------------------------------------

  return (
    <>
      {/* Floating AI Button */}

      <button
        type="button"
        className="ai-floating-button"
        onClick={() => setIsOpen((previous) => !previous)}
        aria-label="Open AI Assistant"
      >
        🤖
      </button>

      {/* AI Window */}

      {isOpen && (
        <div className="ai-assistant">

          {/* Header */}

          <div className="ai-header">
            <div>
              <h3>TurfKart AI</h3>
              <span>Smart Turf Assistant</span>
            </div>

            <button
              type="button"
              className="ai-close-button"
              onClick={() => setIsOpen(false)}
            >
              ×
            </button>
          </div>

          {/* Chat Body */}

          <div className="ai-chat-body">

            {messages.map((message, index) => (
              <React.Fragment key={index}>
                <div
                  className={`ai-message-row ${
                    message.sender === "user" ? "user-row" : "ai-row"
                  }`}
                >
                  <div
                    className={`ai-message-bubble ${
                      message.sender === "user" ? "user-message" : ""
                    }`}
                  >
                    {message.text}
                  </div>
                </div>

                {message.turfs?.length > 0 && (
                  <div className="ai-turf-results">
                    {message.turfs.map((turf) => (
                      <div className="ai-turf-card" key={turf._id}>
                        {turf.image ? (
                          <img
                            src={getTurfImageUrl(turf.image)}
                            alt={turf.name || "Turf"}
                            className="ai-turf-image"
                          />
                        ) : (
                          <div className="ai-turf-image ai-no-image">
                            No Image
                          </div>
                        )}

                        <div className="ai-turf-info">
                          <h4>{turf.name || "Unnamed Turf"}</h4>

                          {turf.sport && (
                            <div className="ai-detail">
                              🏏 {turf.sport}
                            </div>
                          )}

                          {(turf.location || turf.city) && (
                            <div className="ai-detail">
                              📍{" "}
                              {[turf.location, turf.city, turf.state]
                                .filter(Boolean)
                                .join(", ")}
                            </div>
                          )}

                          {turf.price !== undefined && (
                            <div className="ai-detail">
                              💰 ₹{turf.price} / hour
                            </div>
                          )}

                          {message.availabilitySearch && (
                            <div className="ai-detail">
                              🕒{" "}
                              {turf.requestedSlot
                                ? `Available: ${turf.requestedSlot}`
                                : `${turf.availableSlots?.length || 0} open slots`}
                            </div>
                          )}

                          <button
                            type="button"
                            className="ai-book-turf-btn"
                            onClick={() => bookTurf(turf)}
                          >
                            Book This Turf
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </React.Fragment>
            ))}

            {/* Loading */}

            {loading && (
              <div className="ai-message ai-message">
                <div className="ai-message-bubble ai-loading">
                  Searching...
                </div>
              </div>
            )}

          </div>

          {/* Input */}

          <div className="ai-input-area">

            <input
              type="text"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask me about turfs..."
              disabled={loading}
            />

            <button
              type="button"
              onClick={sendMessage}
              disabled={loading || !input.trim()}
            >
              ➤
            </button>

          </div>

        </div>
      )}
    </>
  );
}

export default AIAssistant;