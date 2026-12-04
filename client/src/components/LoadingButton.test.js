import { render, screen } from "@testing-library/react";
import LoadingButton from "./LoadingButton";

test("shows loading text and disables the button while loading", () => {
  const { container } = render(
    <LoadingButton loading loadingText="Signing in...">
      Sign in
    </LoadingButton>
  );

  const button = screen.getByRole("button", { name: "Signing in..." });
  expect(button).toBeDisabled();
  expect(button).toHaveAttribute("aria-busy", "true");
  expect(container.querySelector(".loading-button-spinner")).toBeInTheDocument();
});

test("renders its normal label when idle", () => {
  const { container } = render(<LoadingButton>Save changes</LoadingButton>);

  expect(screen.getByRole("button", { name: "Save changes" })).toBeEnabled();
  expect(container.querySelector(".loading-button-spinner")).not.toBeInTheDocument();
});
