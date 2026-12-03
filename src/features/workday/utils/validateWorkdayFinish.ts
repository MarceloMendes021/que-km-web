export type WorkdayFinishData = {
  finalOdometer: string;
  earnings: Record<string, string>;
  fuel: string;
  otherExpenses: string;
};

export type WorkdayFinishErrors = {
  finalOdometer?: string;
  earnings?: string;
};

export function validateWorkdayFinish(data: WorkdayFinishData, initialOdometer?: number | null): WorkdayFinishErrors {
  const errors: WorkdayFinishErrors = {};

  const finalOdometerNumber = parseFloat(data.finalOdometer);
  if (!data.finalOdometer || !Number.isFinite(finalOdometerNumber) || finalOdometerNumber < 0) {
    errors.finalOdometer = "Informe um hodômetro final válido";
  } else if (initialOdometer !== undefined && initialOdometer !== null && finalOdometerNumber <= initialOdometer) {
    errors.finalOdometer = "O KM final deve ser maior que o KM inicial";
  }

  return errors;
}
