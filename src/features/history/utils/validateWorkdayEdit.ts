export type WorkdayEditValues = {
  date: string;
  startOdometer: string;
  endOdometer: string;
};

export function validateWorkdayEdit(values: WorkdayEditValues): string | null {
  if (!values.date || !values.startOdometer.trim() || !values.endOdometer.trim()) {
    return "Informe a data e os dois hodômetros.";
  }

  const startOdometer = Number(values.startOdometer);
  const endOdometer = Number(values.endOdometer);
  if (!Number.isFinite(startOdometer) || startOdometer < 0 || !Number.isFinite(endOdometer) || endOdometer < 0) {
    return "Informe valores válidos para os hodômetros.";
  }

  if (endOdometer <= startOdometer) {
    return "O KM final deve ser maior que o inicial.";
  }

  return null;
}
