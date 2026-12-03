import axios from "axios";
import api from "@/services/apiClient";
import { calculateWorkdayMetrics } from "@/features/history/utils/historyUtils";
import type { WorkdayHistory } from "@/features/history/utils/historyUtils";

interface WorkdayRaw {
  id: string;
  version: number;
  date: string;
  start_odometer: number | string;
  end_odometer: number | string;
  earnings_uber: number | string;
  earnings_99: number | string;
  earnings_particular: number | string;
  expenses_fuel?: number | string;
  expenses_food?: number | string;
  expenses_other?: number | string;
}

export async function getWorkdayHistory(month: string) {
  const response = await api.get("/api/workdays", { params: { month } });
  return response.data.map((w: WorkdayRaw) => ({
    id: w.id,
    version: w.version,
    date: w.date.split("T")[0],
    initialOdometer: Number(w.start_odometer),
    finalOdometer: Number(w.end_odometer),
    earnings: {
      uber: Number(w.earnings_uber) || 0,
      "99": Number(w.earnings_99) || 0,
      particular: Number(w.earnings_particular) || 0,
    },
    fuel: Number(w.expenses_fuel) || 0,
    food: Number(w.expenses_food) || 0,
    otherExpenses: Number(w.expenses_other) || 0,
  })).sort((left: WorkdayHistory, right: WorkdayHistory) => right.date.localeCompare(left.date));
}

export async function deleteWorkday(id: string, version: number): Promise<{ deleted: true }> {
  try {
    const response = await api.delete(`/api/workdays/${id}`, {
      headers: { "If-Match": `"workday-${id}-v${version}"` },
    });
    return response.data;
  } catch (error) {
    // A retry may arrive after the first DELETE succeeded but its response was lost.
    if (axios.isAxiosError(error) && error.response?.status === 404) return { deleted: true };
    throw error;
  }
}

export { calculateWorkdayMetrics };
export type { WorkdayHistory };
