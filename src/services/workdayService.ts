import api from "@/services/apiClient";

interface FinishWorkdayData {
  end_odometer: number;
  earnings_uber: number;
  earnings_99: number;
  earnings_particular: number;
  expenses_fuel: number;
  expenses_food: number;
  expenses_other: number;
}

export interface WorkdayRecord {
  id: string;
  date: string;
  start_odometer: number | string;
  end_odometer: number | string | null;
  earnings_uber: number | string;
  earnings_99: number | string;
  earnings_particular: number | string;
  status: "active" | "finished";
  version: number;
}

export interface DaySummary {
  date: string;
  grossEarnings: string;
  totalKm: string;
  earningsPerKm: string | null;
  minValuePerKm: string | null;
  goalReached: boolean | null;
}

export interface FinishWorkdayResponse {
  workday: WorkdayRecord & {
    expenses_fuel?: number | string;
    expenses_food?: number | string;
    expenses_other?: number | string;
  };
  daySummary: DaySummary;
}
interface UpdateWorkdayData {
  date: string;
  start_odometer: number;
  end_odometer: number;
  earnings_uber?: number;
  earnings_99?: number;
  earnings_particular?: number;
  expenses_fuel?: number;
  expenses_food?: number;
  expenses_other?: number;
}

export interface WorkdayDetailResponse {
  workday: WorkdayRecord & {
    expenses_fuel: number | string;
    expenses_food: number | string;
    expenses_other: number | string;
  };
  daySummary: DaySummary;
  etag: string;
}

export async function startWorkday(odometer: number) {
  const response = await api.post("/api/workdays", { start_odometer: odometer });
  return response.data;
}

export async function finishWorkday(id: string, data: Partial<FinishWorkdayData>) {
  const response = await api.patch(`/api/workdays/${id}/finish`, data);
  return response.data as FinishWorkdayResponse;
}

export async function getActiveWorkday(): Promise<WorkdayRecord | null> {
  const response = await api.get("/api/workdays/active");
  return response.data as WorkdayRecord | null;
}

export async function getWorkdayDetail(id: string): Promise<WorkdayDetailResponse> {
  const response = await api.get(`/api/workdays/${id}`);
  return {
    workday: response.data,
    daySummary: response.data.daySummary,
    etag: response.headers.etag,
  };
}

export async function updateWorkday(id: string, data: UpdateWorkdayData, etag: string) {
  const response = await api.patch(`/api/workdays/${id}`, data, {
    headers: { "If-Match": etag },
  });
  return response.data;
}
