import { act, fireEvent, render, screen } from "@testing-library/react";
import LoadingImage from "./LoadingImage";

test("replaces the skeleton with the image after it loads", () => {
  render(<LoadingImage src="/turf.jpg" alt="Turf" />);

  const image = screen.getByRole("img", { name: "Turf" });
  expect(screen.getByRole("status")).toHaveAttribute("aria-busy", "true");

  fireEvent.load(image);

  expect(image).toHaveClass("is-loaded");
  expect(screen.queryByRole("status")).not.toBeInTheDocument();
});

test("shows the fallback when the image fails", () => {
  render(<LoadingImage src="/missing.jpg" alt="Turf" fallback="Image unavailable" />);

  fireEvent.error(screen.getByRole("img", { name: "Turf" }));

  expect(screen.getByRole("img", { name: "Turf" })).toHaveTextContent(
    "Image unavailable"
  );
  expect(screen.queryByRole("status")).not.toBeInTheDocument();
});

test("shows the fallback when an eagerly loaded image stalls", () => {
  jest.useFakeTimers();

  try {
    render(<LoadingImage src="/stalled.jpg" alt="Turf" />);

    act(() => {
      jest.advanceTimersByTime(15000);
    });

    expect(screen.getByRole("img", { name: "Turf" })).toHaveTextContent(
      "Image unavailable"
    );
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  } finally {
    jest.useRealTimers();
  }
});
