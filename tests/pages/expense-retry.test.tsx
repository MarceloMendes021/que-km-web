import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ExpenseSheet } from "@/features/expenses/components/ExpenseSheet";
import { addExpense } from "@/services/expensesService";
import { renderApp } from "../helpers/renderApp";

const { addExpenseMock } = vi.hoisted(() => ({ addExpenseMock: vi.fn() }));

vi.mock("@/services/expensesService", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/services/expensesService")>();
  return { ...actual, addExpense: addExpenseMock };
});
vi.mock("@/components/ui/sheet", () => ({
  Sheet: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  SheetContent: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  SheetHeader: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  SheetTitle: ({ children }: { children: React.ReactNode }) => <h2>{children}</h2>,
}));

describe("nova tentativa ao salvar despesa", () => {
  beforeEach(() => vi.clearAllMocks());

  it("repete o mesmo envio com a mesma chave e preserva os campos", async () => {
    const user = userEvent.setup();
    addExpenseMock
      .mockRejectedValueOnce(Object.assign(new Error("offline"), { isAxiosError: true, code: "ERR_NETWORK" }))
      .mockResolvedValueOnce({ id: "expense-1" });

    renderApp([{ path: "/", element: <ExpenseSheet open onClose={vi.fn()} /> }]);
    const [categorySelect, paymentSelect] = screen.getAllByRole("combobox");
    await user.selectOptions(categorySelect, "fuel");
    await user.type(screen.getByPlaceholderText("R$ 0,00"), "12500");
    await user.type(screen.getByPlaceholderText("Ex: Posto Shell"), "Abastecimento");
    await user.selectOptions(paymentSelect, "pix");
    await user.click(screen.getByRole("button", { name: "Salvar despesa" }));

    expect(await screen.findByRole("alert")).toBeTruthy();
    expect((screen.getByPlaceholderText("Ex: Posto Shell") as HTMLInputElement).value).toBe("Abastecimento");
    const firstPayload = addExpenseMock.mock.calls[0][0];
    const firstIdempotencyKey = addExpenseMock.mock.calls[0][1];
    expect(firstIdempotencyKey).toMatch(/^[0-9a-f-]{36}$/i);

    await user.click(screen.getByRole("button", { name: "Tentar novamente" }));

    expect(addExpense).toHaveBeenCalledTimes(2);
    expect(addExpenseMock.mock.calls[1][0]).toEqual(firstPayload);
    expect(addExpenseMock.mock.calls[1][1]).toBe(firstIdempotencyKey);
    expect(screen.queryByRole("alert")).toBeNull();
  });
});
