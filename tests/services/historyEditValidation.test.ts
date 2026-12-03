import { describe, expect, it } from "vitest";
import { validateWorkdayEdit } from "@/features/history/utils/validateWorkdayEdit";

describe("validateWorkdayEdit", () => {
  it("accepts a zero starting odometer when the final value is greater", () => {
    expect(validateWorkdayEdit({ date: "2026-12-03", startOdometer: "0", endOdometer: "1" })).toBeNull();
  });

  it("rejects a missing starting odometer instead of treating it as zero", () => {
    expect(validateWorkdayEdit({ date: "2026-12-03", startOdometer: "", endOdometer: "100" })).toBe(
      "Informe a data e os dois hodômetros.",
    );
  });

  it("requires the final odometer to be greater than the starting value", () => {
    expect(validateWorkdayEdit({ date: "2026-12-03", startOdometer: "100", endOdometer: "100" })).toBe(
      "O KM final deve ser maior que o inicial.",
    );
  });
});
