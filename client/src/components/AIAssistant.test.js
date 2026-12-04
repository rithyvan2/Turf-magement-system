import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import API from "../services/api";
import AIAssistant from "./AIAssistant";

jest.mock("../services/api", () => ({
  __esModule: true,
  default: {
    post: jest.fn(),
  },
}));

beforeEach(() => {
  sessionStorage.clear();
  API.post.mockReset();
});

test("shows the database turf image in AI search results", async () => {
  API.post.mockResolvedValueOnce({
    data: {
      message: "I found a matching turf.",
      turfs: [
        {
          _id: "turf-123",
          name: "Test Turf",
          image: "test-turf.jpg",
          sport: "Football",
          location: "Erode",
          price: 1200,
        },
      ],
    },
  });

  render(
    <MemoryRouter>
      <AIAssistant />
    </MemoryRouter>
  );

  fireEvent.click(screen.getByRole("button", { name: "Open AI Assistant" }));
  fireEvent.change(screen.getByRole("textbox", { name: "Ask TurfKart AI a question" }), {
    target: { value: "Find a football turf" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Send message" }));

  const image = await screen.findByRole("img", { name: "Test Turf" });

  expect(image).toHaveAttribute(
    "src",
    expect.stringContaining("/uploads/test-turf.jpg")
  );
  expect(image.parentElement).toHaveClass("ai-turf-image-frame");
});
