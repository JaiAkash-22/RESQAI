import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { App } from "@/App";
import { ErrorBoundary } from "@/components/common/error-boundary";
import { ThemeProvider } from "@/components/common/theme-provider";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { StarterCheck } from "@/features/foundation/starter-check";

function renderWithProviders(ui: React.ReactElement) {
  return render(<ThemeProvider defaultTheme="light">{ui}</ThemeProvider>);
}

describe("Hackathon Starter App", () => {
  beforeEach(() => {
    window.localStorage.removeItem("hackathon-starter-theme");
  });

  it("uses clean semantic headings without skipped levels", () => {
    renderWithProviders(<StarterCheck />);

    const headings = screen.getAllByRole("heading");
    const levels = headings.map((el) => Number(el.tagName.replace("H", "")));
    expect(levels).toEqual([1, 2]);
  });

  it("prevents empty submissions and announces validation errors", () => {
    renderWithProviders(<StarterCheck />);

    const input = screen.getByLabelText(/scratch input/i);
    const resetButton = screen.getByRole("button", { name: /reset/i });

    expect(resetButton).toBeDisabled();
    expect(input).toHaveAttribute("aria-invalid", "false");

    fireEvent.click(screen.getByRole("button", { name: /verify state/i }));

    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(
      screen.getByText(/please enter a value before verifying state/i),
    ).toBeInTheDocument();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(resetButton).toBeEnabled();
  });

  it("verifies non-empty input with live status announcement and resets cleanly", () => {
    renderWithProviders(<StarterCheck />);

    const input = screen.getByLabelText(/scratch input/i);
    const resetButton = screen.getByRole("button", { name: /reset/i });

    fireEvent.change(input, { target: { value: "Ready to ship" } });
    expect(resetButton).toBeEnabled();

    fireEvent.click(screen.getByRole("button", { name: /verify state/i }));

    const status = screen.getByRole("status");
    expect(status).toHaveAttribute("aria-live", "polite");
    expect(status).toHaveTextContent(
      /interactive state active: "ready to ship"/i,
    );

    fireEvent.click(resetButton);
    expect(input).toHaveValue("");
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(resetButton).toBeDisabled();
  });

  it("toggles between light and dark themes", () => {
    renderWithProviders(<App />);

    const toggleButton = screen.getByRole("button", {
      name: /switch to dark theme/i,
    });
    expect(document.documentElement.classList.contains("light")).toBe(true);

    fireEvent.click(toggleButton);
    expect(document.documentElement.classList.contains("dark")).toBe(true);
  });

  it("supports success and warning Alert variants", () => {
    render(
      <>
        <Alert variant="success">
          <AlertTitle>Success title</AlertTitle>
          <AlertDescription>Success description</AlertDescription>
        </Alert>
        <Alert variant="warning">
          <AlertTitle>Warning title</AlertTitle>
          <AlertDescription>Warning description</AlertDescription>
        </Alert>
      </>,
    );

    const alerts = screen.getAllByRole("alert");
    expect(alerts).toHaveLength(2);
    expect(alerts[0]).toHaveTextContent("Success title");
    expect(alerts[1]).toHaveTextContent("Warning title");
  });

  it("renders ErrorBoundary fallback when a child throws", () => {
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    function BrokenComponent(): React.ReactElement {
      throw new Error("Simulated render crash");
    }

    render(
      <ErrorBoundary>
        <BrokenComponent />
      </ErrorBoundary>,
    );

    expect(screen.getByRole("alert")).toHaveTextContent(
      /simulated render crash/i,
    );
    consoleSpy.mockRestore();
  });
});
