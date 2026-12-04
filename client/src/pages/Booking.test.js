import { act, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import API from "../services/api";
import Booking from "./Booking";

jest.mock("../services/api", () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
  },
}));

jest.mock("../socket", () => ({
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

const turf = {
  _id: "turf-123",
  name: "Test Turf",
  sport: "Football",
  location: "Erode",
  price: 1200,
  image: "/uploads/test-turf.jpg",
  isAvailable: true,
};

const renderBooking = (path = "/booking/turf-123") =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/booking/:id" element={<Booking />} />
        <Route path="/booking" element={<Booking />} />
      </Routes>
    </MemoryRouter>
  );

beforeEach(() => {
  API.get.mockReset();
  jest.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

test("loads turf details and image on the booking page", async () => {
  API.get.mockResolvedValueOnce({ data: { turf } });
  renderBooking();

  expect(
    await screen.findByRole("heading", { name: "Test Turf" })
  ).toBeInTheDocument();
  expect(API.get).toHaveBeenCalledWith("/turfs/turf-123", {
    timeout: 15000,
  });
  expect(screen.getByRole("img", { name: "Test Turf" })).toHaveAttribute(
    "src",
    expect.stringContaining("/uploads/test-turf.jpg")
  );
});

test("shows a retryable error instead of loading forever when turf details fail", async () => {
  const timeoutError = new Error("Request timed out");
  timeoutError.code = "ECONNABORTED";
  API.get.mockRejectedValueOnce(timeoutError);
  renderBooking();

  expect(
    await screen.findByText(/loading turf details took too long/i)
  ).toBeInTheDocument();

  API.get.mockResolvedValueOnce({ data: { turf } });
  fireEvent.click(screen.getByRole("button", { name: "Retry" }));

  expect(
    await screen.findByRole("heading", { name: "Test Turf" })
  ).toBeInTheDocument();
});

test("shows an error instead of leaving the skeleton when the turf id is missing", async () => {
  renderBooking("/booking");

  expect(
    await screen.findByText(/no turf was selected/i)
  ).toBeInTheDocument();
});

test("does not show today's slots after their start time", async () => {
  jest.useFakeTimers();
  jest.setSystemTime(new Date(2026, 0, 15, 15, 30));
  API.get.mockImplementation((url) =>
    Promise.resolve(
      url.startsWith("/turfs/")
        ? { data: { turf } }
        : { data: { success: true, bookedSlots: [] } }
    )
  );

  renderBooking();

  await act(async () => {
    await Promise.resolve();
    await Promise.resolve();
  });

  fireEvent.change(document.querySelector('input[type="date"]'), {
    target: { value: "2026-01-15" },
  });

  await act(async () => {
    await Promise.resolve();
    await Promise.resolve();
  });

  expect(
    screen.queryByRole("button", { name: "03:00 PM - 04:00 PM" })
  ).not.toBeInTheDocument();
  expect(
    screen.getByRole("button", { name: "04:00 PM - 05:00 PM" })
  ).toBeInTheDocument();
});
