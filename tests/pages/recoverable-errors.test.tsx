import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { WorkdayFinishPage } from "@/pages/WorkdayFinishPage";
import { WorkdayStartPage } from "@/pages/WorkdayStartPage";
import { renderApp } from "../helpers/renderApp";

const {
  finishWorkdayMock,
  getActiveWorkdayMock,
  getWorkdayDetailMock,
  signOutMock,
  startWorkdayMock,
  syncActiveWorkdayMock,
} = vi.hoisted(() => ({
  finishWorkdayMock: vi.fn(),
  getActiveWorkdayMock: vi.fn(),
  getWorkdayDetailMock: vi.fn(),
  signOutMock: vi.fn(),
  startWorkdayMock: vi.fn(),
  syncActiveWorkdayMock: vi.fn(),
}));

vi.mock("@/services/workdayService", () => ({
  finishWorkday: finishWorkdayMock,
  getActiveWorkday: getActiveWorkdayMock,
  getWorkdayDetail: getWorkdayDetailMock,
  startWorkday: startWorkdayMock,
}));
vi.mock("@/features/workday/stores/useWorkdayStore", () => ({
  useWorkdayStore: (selector: (state: Record<string, unknown>) => unknown) =>
    selector({
      workdayId: "workday-1",
      startOdometer: 100,
      syncActiveWorkday: syncActiveWorkdayMock,
    }),
}));
vi.mock("@clerk/clerk-react", () => ({
  useUser: () => ({ user: { id: "driver-1", firstName: "Marcelo", imageUrl: "" } }),
  useClerk: () => ({ signOut: signOutMock }),
}));

const activeWorkday = {
  id: "workday-1",
  date: "2026-12-03",
  start_odometer: 12345,
  end_odometer: null,
  earnings_uber: 0,
  earnings_99: 0,
  earnings_particular: 0,
  status: "active" as const,
  version: 1,
};

const completedWorkday = {
  ...activeWorkday,
  status: "finished" as const,
  end_odometer: 12380,
  expenses_fuel: "20.00",
  expenses_food: "0.00",
  expenses_other: "5.00",
};

const daySummary = {
  date: "2026-12-03",
  grossEarnings: "100.00",
  totalKm: "35.00",
  earningsPerKm: "2.86",
  minValuePerKm: "2.00",
  goalReached: true,
};

function transientError() {
  return Object.assign(new Error("offline"), {
    isAxiosError: true,
    code: "ERR_NETWORK",
  });
}

describe("recuperação de jornada após falha de conexão", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("recupera a jornada que a API iniciou sem repetir a criação", async () => {
    const user = userEvent.setup();
    startWorkdayMock.mockRejectedValueOnce(transientError());
    getActiveWorkdayMock.mockResolvedValue(activeWorkday);

    renderApp(
      [
        { path: "/start", element: <WorkdayStartPage /> },
        { path: "/", element: <p>Início da aplicação</p> },
      ],
      ["/start"],
    );

    await user.type(screen.getByRole("spinbutton"), "12345");
    await user.click(screen.getByRole("button", { name: "Iniciar Dia" }));
    await user.click(await screen.findByRole("button", { name: "Tentar novamente" }));

    expect(await screen.findByText("Início da aplicação")).toBeTruthy();
    expect(getActiveWorkdayMock).toHaveBeenCalledOnce();
    expect(startWorkdayMock).toHaveBeenCalledOnce();
    expect(syncActiveWorkdayMock).toHaveBeenCalledWith(activeWorkday);
  });

  it("repete a criação somente quando a API confirma que não há jornada ativa", async () => {
    const user = userEvent.setup();
    startWorkdayMock
      .mockRejectedValueOnce(transientError())
      .mockResolvedValueOnce(activeWorkday);
    getActiveWorkdayMock.mockResolvedValue(null);

    renderApp(
      [
        { path: "/start", element: <WorkdayStartPage /> },
        { path: "/", element: <p>Início da aplicação</p> },
      ],
      ["/start"],
    );

    await user.type(screen.getByRole("spinbutton"), "12345");
    await user.click(screen.getByRole("button", { name: "Iniciar Dia" }));
    await user.click(await screen.findByRole("button", { name: "Tentar novamente" }));

    expect(await screen.findByText("Início da aplicação")).toBeTruthy();
    expect(getActiveWorkdayMock).toHaveBeenCalledOnce();
    expect(startWorkdayMock).toHaveBeenCalledTimes(2);
    expect(startWorkdayMock).toHaveBeenLastCalledWith(12345);
  });

  it("exibe o resultado salvo quando a API já encerrou a jornada", async () => {
    const user = userEvent.setup();
    finishWorkdayMock.mockRejectedValueOnce(transientError());
    getWorkdayDetailMock.mockResolvedValue({
      workday: completedWorkday,
      daySummary,
      etag: '"workday-workday-1-v1"',
    });

    renderApp(
      [
        { path: "/finish", element: <WorkdayFinishPage /> },
        { path: "/workday/result", element: <p>Resultado recuperado</p> },
      ],
      ["/finish"],
    );

    await user.type(screen.getByRole("spinbutton"), "12380");
    await user.click(screen.getByRole("button", { name: "Ver Resultado do Dia" }));
    await user.click(await screen.findByRole("button", { name: "Tentar novamente" }));

    expect(await screen.findByText("Resultado recuperado")).toBeTruthy();
    expect(getWorkdayDetailMock).toHaveBeenCalledWith("workday-1");
    expect(finishWorkdayMock).toHaveBeenCalledOnce();
  });

  it("repete o encerramento somente quando a API confirma que ainda não foi concluído", async () => {
    const user = userEvent.setup();
    finishWorkdayMock
      .mockRejectedValueOnce(transientError())
      .mockResolvedValueOnce({ workday: completedWorkday, daySummary });
    getWorkdayDetailMock.mockRejectedValueOnce(Object.assign(new Error("not finished yet"), {
      isAxiosError: true,
      response: { status: 404 },
    }));

    renderApp(
      [
        { path: "/finish", element: <WorkdayFinishPage /> },
        { path: "/workday/result", element: <p>Resultado recuperado</p> },
      ],
      ["/finish"],
    );

    await user.type(screen.getByRole("spinbutton"), "12380");
    await user.click(screen.getByRole("button", { name: "Ver Resultado do Dia" }));
    await user.click(await screen.findByRole("button", { name: "Tentar novamente" }));

    expect(await screen.findByText("Resultado recuperado")).toBeTruthy();
    expect(getWorkdayDetailMock).toHaveBeenCalledOnce();
    expect(finishWorkdayMock).toHaveBeenCalledTimes(2);
  });
});
