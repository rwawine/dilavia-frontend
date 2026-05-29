import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { Button } from "./index"; // Adjust import based on where index.ts exports it or direct import

describe("Button", () => {
  it("renders correctly", () => {
    render(<Button>Click me</Button>);
    const button = screen.getByRole("button", { name: /click me/i });
    expect(button).toBeInTheDocument();
  });
});
