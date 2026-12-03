import { beforeEach, describe, expect, it, vi } from "vitest";
import api from "@/services/apiClient";
import { addExpense } from "@/services/expensesService";

const { postMock } = vi.hoisted(() => ({ postMock: vi.fn() }));
vi.mock("@/services/apiClient", () => ({ default: { post: postMock, get: vi.fn(), delete: vi.fn() } }));

describe("criação de despesas", () => {
  beforeEach(() => vi.clearAllMocks());

  it("envia a chave de idempotência no cabeçalho da API", async () => {
    const payload = {
      category: "fuel" as const,
      amount: 125,
      description: "Abastecimento",
      date: "2026-12-01",
      paymentMethod: "pix" as const,
    };
    postMock.mockResolvedValue({ data: { id: "expense-1" } });

    await addExpense(payload, "9a832f5c-d5e2-48ed-8fbd-e3336db15e84");

    expect(api.post).toHaveBeenCalledWith("/api/expenses", payload, {
      headers: { "Idempotency-Key": "9a832f5c-d5e2-48ed-8fbd-e3336db15e84" },
    });
  });
});
