import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import App from "../../src/App";

describe("App", () => {
  it("renders the town title", () => {
    render(<App />);
    expect(screen.getByText("AI 小镇")).toBeInTheDocument();
  });
});
