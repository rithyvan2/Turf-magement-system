import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import App from "./App";
import { ThemeProvider } from "./contexts/ThemeContext";
import API from "./services/api";

jest.mock("./services/api", () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
  },
}));

jest.mock("./socket", () => ({
  __esModule: true,
  default: {
    connect: jest.fn(),
    disconnect: jest.fn(),
    emit: jest.fn(),
    off: jest.fn(),
    on: jest.fn(),
    connected: false,
  },
}));

beforeEach(() => {
  localStorage.clear();
  API.get.mockReset().mockResolvedValue({ data: { turfs: [] } });
  jest.spyOn(window, "scrollTo").mockImplementation(() => {});
  jest.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  jest.restoreAllMocks();
});

const renderApp = () =>
  render(
    <MemoryRouter
      future={{
        v7_startTransition: true,
        v7_relativeSplatPath: true,
      }}
    >
      <ThemeProvider>
        <App />
      </ThemeProvider>
    </MemoryRouter>
  );

test("renders the home page inside the app providers", async () => {
  renderApp();

  expect(
    screen.getByRole("heading", { name: /find your perfect turf/i })
  ).toBeInTheDocument();
  expect(
    screen.getByRole("textbox", {
      name: /search turfs by name, location or sport/i,
    })
  ).toBeInTheDocument();
  expect(
    await screen.findByRole("heading", { name: /no turf found/i })
  ).toBeInTheDocument();
});

test("does not show the AI assistant when no user is logged in", () => {
  localStorage.setItem("user", JSON.stringify({ id: "user-123", role: "user" }));

  renderApp();

  expect(
    screen.queryByRole("button", { name: "Open AI Assistant" })
  ).not.toBeInTheDocument();
});

test("shows the AI assistant to a logged-in user", () => {
  localStorage.setItem("token", "valid-session-token");
  localStorage.setItem("user", JSON.stringify({ id: "user-123", role: "user" }));

  renderApp();

  expect(
    screen.getByRole("button", { name: "Open AI Assistant" })
  ).toBeInTheDocument();
});

test("shows a retry option when the turf API is unavailable", async () => {
  API.get.mockRejectedValueOnce(new Error("Network unavailable"));
  renderApp();

  expect(
    await screen.findByText(/the server is unavailable/i)
  ).toBeInTheDocument();

  API.get.mockResolvedValueOnce({ data: { turfs: [] } });
  fireEvent.click(screen.getByRole("button", { name: /try again/i }));

  await waitFor(() => {
    expect(
      screen.getByRole("heading", { name: /no turf found/i })
    ).toBeInTheDocument();
  });
});
