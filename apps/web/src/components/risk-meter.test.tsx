import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { RiskMeter } from "@/components/risk-meter";

describe("RiskMeter", () => {
  it("renders score, level, and reasons without hiding risk context", () => {
    render(
      <RiskMeter
        risk={{
          score: 74,
          level: "high",
          reasons: [
            "68 percent of value is concentrated in one token.",
            "3 large outgoing transfers happened in the last 24 hours."
          ]
        }}
      />
    );

    expect(screen.getByText("74")).toBeInTheDocument();
    expect(screen.getByText("high")).toBeInTheDocument();
    expect(screen.getByText("68 percent of value is concentrated in one token.")).toBeInTheDocument();
  });
});

