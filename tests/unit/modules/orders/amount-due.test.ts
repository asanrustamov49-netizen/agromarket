import { expect, test } from "vitest";
import { amountDue } from "@/modules/orders/amount-due";

test("отменённая и отклонённая части не входят в сумму к оплате", () => {
  expect(
    amountDue([
      { status: "accepted", total: "60.50" },
      { status: "cancelled", total: "650.00" },
      { status: "rejected", total: "10.00" },
      { status: "completed", total: "0.25" },
    ]),
  ).toBe("60.75");
  expect(amountDue([{ status: "cancelled", total: "650.00" }])).toBe("0.00");
});
