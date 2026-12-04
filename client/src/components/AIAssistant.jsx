import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import { getAssetUrl } from "../config";
import LoadingImage from "./LoadingImage";
import { ChatSkeleton } from "./skeletons/Skeleton";
import "./AIAssistant.css";

const createWelcomeMessage = () => ({
  sender: "ai",
  text: "Hi! Tell me what you're looking for in your own words. I can find turfs, check current slot availability, or explain booking steps. English, Tamil, and Tanglish are welcome. For the best matches, include a sport, place, or date when you know it. Chat checks availability but does not reserve a slot; your booking is confirmed on the booking page.",
});

const starterPrompts = [
  "Find football turfs",
  "Check slots for tomorrow",
  "How do I book a turf?",
];

function AIAssistant() {
  const navigate = useNavigate();
  const requestController = useRef(null);
  const inputRef = useRef(null);
  const chatBodyRef = useRef(null);
  let user = null;
  try {
    user = JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    user = null;
  }
  const chatIdentity = user?.id || user?._id || "guest";
  const chatStorageKey = `turfkart-ai-chat:${chatIdentity}`;

  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState(() => {
    try {
      const savedMessages = JSON.parse(sessionStorage.getItem(chatStorageKey) || "null");
      if (Array.isArray(savedMessages) && savedMessages.length) return savedMessages;
    } catch (error) {
      console.warn("Could not restore AI chat session", error.message);
    }

    return [createWelcomeMessage()];
  });
  const conversationHistory = useRef(
    messages
      .filter((message) => message.sender === "user" || message.sender === "ai")
      .map((message) => ({
        role: message.sender === "user" ? "user" : "assistant",
        text: message.text,
      }))
      .slice(-6)
  );

  useEffect(() => {
    try {
      sessionStorage.setItem(chatStorageKey, JSON.stringify(messages));
    } catch (error) {
      console.warn("Could not save AI chat session", error.message);
    }
  }, [chatStorageKey, messages]);

  useEffect(
    () => () => {
      requestController.current?.abort();
    },
    []
  );

  useEffect(() => {
    if (isOpen) inputRef.current?.focus({ preventScroll: true });
  }, [isOpen]);

  useEffect(() => {
    if (isOpen && chatBodyRef.current) {
      chatBodyRef.current.scrollTop = chatBodyRef.current.scrollHeight;
    }
  }, [isOpen, loading, messages.length]);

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

  const sendMessage = async (prompt = input) => {
    const userMessage = typeof prompt === "string" ? prompt.trim() : "";

    if (!userMessage || loading) return;

    setMessages((previous) => [...previous, { sender: "user", text: userMessage }]);
    setInput("");
    setLoading(true);

    const controller = new AbortController();
    requestController.current = controller;

    try {
      const history = conversationHistory.current.slice(-6);
      const requestConfig = { timeout: 35000, signal: controller.signal };
      let response;
      try {
        response = await API.post(
          "/ai/chat",
          { message: userMessage, history },
          requestConfig
        );
      } catch (requestError) {
        // The AI route supports guests. If a saved token expired, the shared
        // API client clears it on 401; retry anonymously so public turf help
        // still works. Private booking requests will receive requiresAuth.
        if (requestError.response?.status !== 401 || controller.signal.aborted) {
          throw requestError;
        }
        response = await API.post(
          "/ai/chat",
          { message: userMessage, history },
          requestConfig
        );
      }
      const data = response.data || {};
      const assistantMessage = {
        sender: "ai",
        text: data.message || "Sorry, I couldn't generate a response.",
        ...(Array.isArray(data.turfs) ? { turfs: data.turfs } : {}),
        ...(Array.isArray(data.bookings) ? { bookings: data.bookings, bookingHistory: true } : {}),
        ...(Array.isArray(data.reviews) ? { reviews: data.reviews } : {}),
        ...(data.turf ? { turf: data.turf } : {}),
        ...(data.contact ? { contact: data.contact } : {}),
        ...(Array.isArray(data.quickReplies) ? { quickReplies: data.quickReplies } : {}),
        ...(data.availabilitySearch ? { availabilitySearch: true } : {}),
        ...(data.requiresAuth ? { requiresAuth: true } : {}),
      };
      conversationHistory.current = [
        ...history,
        { role: "user", text: userMessage },
        { role: "assistant", text: assistantMessage.text },
      ].slice(-6);
      setMessages((previous) => [...previous, assistantMessage]);
    } catch (error) {
      if (controller.signal.aborted || error.code === "ERR_CANCELED") return;

      console.error("AI assistant error:", error.response?.data || error.message);
      const errorMessage = error.response?.data?.message ||
        (error.code === "ECONNABORTED"
          ? "TurfKart AI is taking too long to respond. Please try again."
          : "I couldn't reach TurfKart AI. Please check your connection and try again.");
      setMessages((previous) => [
        ...previous,
        { sender: "ai", text: errorMessage, retryPrompt: userMessage },
      ]);
    } finally {
      if (requestController.current === controller) {
        requestController.current = null;
        setLoading(false);
      }
    }
  };

  const cancelMessage = () => {
    requestController.current?.abort();
    requestController.current = null;
    setLoading(false);
    setMessages((previous) => [
      ...previous,
      {
        sender: "ai",
        text: "Message cancelled.",
      },
    ]);
  };

  const clearChat = () => {
    conversationHistory.current = [];
    setMessages([createWelcomeMessage()]);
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
        aria-label={isOpen ? "Close AI Assistant" : "Open AI Assistant"}
        aria-expanded={isOpen}
        aria-controls={isOpen ? "ai-assistant-panel" : undefined}
      >
        🤖
      </button>

      {/* AI Window */}

      {isOpen && (
        <div
          id="ai-assistant-panel"
          className="ai-assistant"
          role="region"
          aria-label="TurfKart AI assistant"
        >

          {/* Header */}

          <div className="ai-header">
            <div>
              <h3>TurfKart AI</h3>
              <span>Smart Turf Assistant</span>
            </div>

            <button
              type="button"
              className="ai-clear-results"
              onClick={clearChat}
              disabled={loading}
              aria-label="Clear conversation"
            >
              Clear
            </button>

            <button
              type="button"
              className="ai-close-button"
              onClick={() => setIsOpen(false)}
              aria-label="Close AI Assistant"
            >
              ×
            </button>
          </div>

          {/* Chat Body */}

          <div
            className="ai-chat-body"
            ref={chatBodyRef}
            role="log"
            aria-label="Conversation"
            aria-live="polite"
            aria-relevant="additions"
          >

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
                          <LoadingImage
                            src={getAssetUrl(turf.image)}
                            alt={turf.name || "Turf"}
                            className="ai-turf-image"
                            wrapperClassName="ai-turf-image-frame"
                            fallback="Turf image unavailable"
                          />
                        ) : (
                          <div className="ai-turf-image-frame ai-no-image">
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

                          {Number(turf.totalReviews) > 0 &&
                          Number.isFinite(Number(turf.rating)) &&
                          Number(turf.rating) > 0 ? (
                            <div className="ai-detail">
                              ⭐ {Number(turf.rating).toFixed(1)} ({turf.totalReviews || 0} reviews)
                            </div>
                          ) : (
                            <div className="ai-detail">New</div>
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
                            Continue to booking
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {message.bookingHistory && (
                  <div className="ai-booking-results">
                    {message.bookings?.length > 0 ? (
                      message.bookings.map((booking) => (
                        <article className="ai-booking-card" key={booking._id}>
                          <div className="ai-booking-card-heading">
                            <strong>{booking.turf?.name || "Turf booking"}</strong>
                            <span className={`ai-booking-status ${String(booking.status || "pending").toLowerCase()}`}>
                              {booking.status || "Pending"}
                            </span>
                          </div>
                          <div className="ai-booking-details">
                            <span>
                              {booking.bookingDate
                                ? new Date(`${booking.bookingDate}T00:00:00`).toLocaleDateString()
                                : "Date not available"}
                            </span>
                            {booking.timeSlots?.length > 0 && (
                              <span>{booking.timeSlots.join(", ")}</span>
                            )}
                            {booking.totalAmount !== undefined && (
                              <span>₹{Number(booking.totalAmount).toLocaleString("en-IN")}</span>
                            )}
                          </div>
                        </article>
                      ))
                    ) : (
                      <p className="ai-booking-empty">
                        {message.text.includes("upcoming")
                          ? "Your next booking will appear here."
                          : "Start by finding a turf that fits your game."}
                      </p>
                    )}
                    <button
                      type="button"
                      className="ai-booking-history-btn"
                      onClick={() => {
                        setIsOpen(false);
                        navigate("/my-bookings");
                      }}
                    >
                      View booking history
                    </button>
                  </div>
                )}

                {message.reviews?.length > 0 && (
                  <div className="ai-booking-results">
                    {message.reviews.map((review, reviewIndex) => (
                      <article className="ai-booking-card" key={`${review.createdAt || "review"}-${reviewIndex}`}>
                        <div className="ai-booking-card-heading">
                          <strong>{review.userName || "TurfKart user"}</strong>
                          <span className="ai-booking-status confirmed">
                            {Number(review.rating) || 0}/5 ★
                          </span>
                        </div>
                        <p>{review.comment}</p>
                      </article>
                    ))}
                  </div>
                )}

                {message.contact && (
                  <div className="ai-booking-card ai-contact-card">
                    {message.contact.email && (
                      <a href={`mailto:${message.contact.email}`}>Email support</a>
                    )}
                    {message.contact.phone && (
                      <a href={`tel:${message.contact.phone}`}>Call {message.contact.phone}</a>
                    )}
                    {message.contact.whatsapp && (
                      <a
                        href={`https://wa.me/${message.contact.whatsapp.replace(/\D/g, "")}`}
                        target="_blank"
                        rel="noreferrer"
                      >
                        WhatsApp support
                      </a>
                    )}
                    {message.contact.hours && <span>{message.contact.hours}</span>}
                  </div>
                )}

                {message.requiresAuth && (
                  <button
                    type="button"
                    className="ai-booking-history-btn"
                    onClick={() => {
                      setIsOpen(false);
                      navigate("/login");
                    }}
                  >
                    Sign in
                  </button>
                )}

                {message.retryPrompt && (
                  <button
                    type="button"
                    className="ai-booking-history-btn"
                    onClick={() => sendMessage(message.retryPrompt)}
                    disabled={loading}
                  >
                    Retry
                  </button>
                )}

                {message.quickReplies?.length > 0 && (
                  <div className="ai-message-quick-replies" aria-label="Suggested questions">
                    {message.quickReplies.map((reply) => (
                      <button
                        type="button"
                        key={reply}
                        onClick={() => sendMessage(reply)}
                        disabled={loading}
                      >
                        {reply}
                      </button>
                    ))}
                  </div>
                )}
              </React.Fragment>
            ))}

            {messages.length === 1 && messages[0].sender === "ai" && (
              <div className="ai-starter-prompts" aria-label="Try asking">
                <span>TRY ASKING</span>
                {starterPrompts.map((prompt) => (
                  <button
                    type="button"
                    key={prompt}
                    onClick={() => sendMessage(prompt)}
                    disabled={loading}
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            )}

            {loading && (
              <div className="ai-message ai-message">
                <ChatSkeleton />
              </div>
            )}

          </div>

          {/* Input */}

          <p className="ai-input-help" id="ai-input-help">Typos are okay · English, Tamil, or Tanglish · 500 characters max</p>

          <div className="ai-input-area">

            <input
              ref={inputRef}
              type="text"
              maxLength={500}
              spellCheck="true"
              autoCapitalize="sentences"
              autoCorrect="on"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask about turfs, slots, or bookings…"
              aria-label="Ask TurfKart AI a question"
              aria-describedby="ai-input-help"
              disabled={loading}
            />

            {loading ? (
              <button
                type="button"
                className="ai-cancel-button"
                onClick={cancelMessage}
                aria-label="Cancel message"
              >
                Cancel
              </button>
            ) : (
              <button
                type="button"
                onClick={() => sendMessage()}
                disabled={!input.trim()}
                aria-label="Send message"
              >
                ➤
              </button>
            )}

          </div>

        </div>
      )}
    </>
  );
}

export default AIAssistant;
