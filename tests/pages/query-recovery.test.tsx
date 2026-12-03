import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { InsightsPage } from "@/pages/InsightsPage";
import { renderApp } from "../helpers/renderApp";

const { getMonthlyInsightsMock } = vi.hoisted(() => ({ getMonthlyInsightsMock: vi.fn() }));

vi.mock("@/services/insightsService", () => ({ getMonthlyInsights: getMonthlyInsightsMock }));
vi.mock("@/shared/layout/AppHeader", () => ({ AppHeader: () => null }));
vi.mock("@/shared/layout/BottomTabBar", () => ({ BottomTabBar: () => null }));
vi.mock("@/shared/layout/PageHeader", () => ({ PageHeader: ({ title }: { title: string }) => <h1>{title}</h1> }));

describe("recuperação de falha em consulta", () => {
  beforeEach(() => vi.clearAllMocks());

  it("mantém a tela e repete a consulta após uma falha de rede", async () => {
    const user = userEvent.setup();
    getMonthlyInsightsMock
      .mockRejectedValueOnce(Object.assign(new Error("offline"), { isAxiosError: true, code: "ERR_NETWORK" }))
      .mockResolvedValueOnce({
        totalEarnings: 200,
        totalExpenses: 50,
        netProfit: 150,
        earningsByApp: [{ app: "Uber", value: 200 }],
        monthGoal: 1000,
        workedDays: 2,
        plannedDays: 20,
        averageProfitPerDay: 75,
        daysRemainingInMonth: 10,
        averageEarningsPerKm: 2,
        suggestedMinPerKm: 1,
        totalKm: 100,
      });

    renderApp([{ path: "/insights", element: <InsightsPage /> }], ["/insights"]);

    expect(await screen.findByRole("alert")).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Insights" })).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Tentar novamente" }));

    expect(await screen.findByText("Faturamento por app")).toBeTruthy();
    expect(getMonthlyInsightsMock).toHaveBeenCalledTimes(2);
  });
});
