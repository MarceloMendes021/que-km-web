import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { HistoryPage } from "../../src/pages/HistoryPage";
import { renderApp } from "../helpers/renderApp";

const { getHistoryMock, getDetailMock, updateMock, deleteMock } = vi.hoisted(() => ({
  getHistoryMock: vi.fn(),
  getDetailMock: vi.fn(),
  updateMock: vi.fn(),
  deleteMock: vi.fn(),
}));

vi.mock("@/services/historyService", () => ({
  getWorkdayHistory: getHistoryMock,
  calculateWorkdayMetrics: () => ({
    netProfit: 170,
    totalEarnings: 225,
    totalExpenses: 55,
    kmDriven: 45,
    earningsPerKm: 5,
  }),
  deleteWorkday: deleteMock,
}));

vi.mock("@/services/workdayService", () => ({
  getWorkdayDetail: getDetailMock,
  updateWorkday: updateMock,
}));

vi.mock("@/shared/layout/AppHeader", () => ({ AppHeader: () => null }));
vi.mock("@/shared/layout/BottomTabBar", () => ({ BottomTabBar: () => null }));
vi.mock("@/shared/layout/PageHeader", () => ({ PageHeader: ({ title }: { title: string }) => <h1>{title}</h1> }));

describe("formato da data na edição da jornada", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    getHistoryMock.mockResolvedValue([{
      id: "workday-1",
      version: 1,
      date: "2026-12-09",
      initialOdometer: 10000,
      finalOdometer: 10045,
      earnings: { uber: 150, "99": 50, particular: 25 },
      fuel: 40,
      food: 10,
      otherExpenses: 5,
    }]);
    getDetailMock.mockResolvedValue({
      etag: '"workday-workday-1-v1"',
      workday: {
        date: "2026-12-09T00:00:00.000Z",
        start_odometer: 10000,
        end_odometer: 10045,
        earnings_uber: 150,
        earnings_99: 50,
        earnings_particular: 25,
        expenses_fuel: 40,
        expenses_food: 10,
        expenses_other: 5,
      },
    });
  });

  it("exibe a data no padrão brasileiro no modal, independentemente do formato nativo do navegador", async () => {
    const user = userEvent.setup();
    renderApp([{ path: "/history", element: <HistoryPage /> }], ["/history"]);

    await user.click(await screen.findByRole("button", { name: /quarta-feira, 09 de dezembro/i }));
    await user.click(screen.getByRole("button", { name: "Editar" }));

    expect(await screen.findByRole("button", { name: "09/12/2026" })).toBeTruthy();
    expect(screen.queryByDisplayValue("2026-12-09")).toBeNull();
  });
});
