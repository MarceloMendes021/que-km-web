import { useEffect, useState } from "react";
import { ChevronDown, History, Pencil, Trash2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { AppHeader } from "@/shared/layout/AppHeader";
import { BottomTabBar } from "@/shared/layout/BottomTabBar";
import { PageHeader } from "@/shared/layout/PageHeader";
import { formatCurrency } from "@/shared/utils/formatCurrency";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { getRecentMonths } from "@/shared/utils/getRecentMonths";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getWorkdayHistory, calculateWorkdayMetrics, deleteWorkday, type WorkdayHistory } from "@/services/historyService";
import { getWorkdayDetail, updateWorkday } from "@/services/workdayService";
import { useCurrencyInput } from "@/shared/hooks/useCurrencyInput";
import axios from "axios";
import { getProblemDetail, isTransientRequestError } from "@/services/apiClient";
import { InlineRequestError } from "@/shared/components/InlineRequestError";
import { validateWorkdayEdit } from "@/features/history/utils/validateWorkdayEdit";

const MONTHS = getRecentMonths();

function formatDate(dateStr: string): string {
  const [yyyy, mm, dd] = dateStr.split("-");
  const date = new Date(Number(yyyy), Number(mm) - 1, Number(dd));
  return date.toLocaleDateString("pt-BR", {
    weekday: "long",
    day: "2-digit",
    month: "long",
  });
}

function EditWorkdayModal({ workday, onClose }: { workday: WorkdayHistory; onClose: () => void }) {
  const queryClient = useQueryClient();
  const detailQuery = useQuery({
    queryKey: ["workdayDetail", workday.id],
    queryFn: () => getWorkdayDetail(workday.id),
  });
  const detail = detailQuery.data?.workday;
  const [date, setDate] = useState(workday.date);
  const [startOdometer, setStartOdometer] = useState(String(workday.initialOdometer));
  const [endOdometer, setEndOdometer] = useState(String(workday.finalOdometer));
  const [reviewRequired, setReviewRequired] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const uberInput = useCurrencyInput();
  const app99Input = useCurrencyInput();
  const particularInput = useCurrencyInput();
  const fuelInput = useCurrencyInput();
  const foodInput = useCurrencyInput();
  const otherInput = useCurrencyInput();

  const mutation = useMutation({
    mutationFn: (data: Parameters<typeof updateWorkday>[1]) => updateWorkday(workday.id, data, detailQuery.data!.etag),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["history"] });
      queryClient.invalidateQueries({ queryKey: ["expenses"] });
      queryClient.invalidateQueries({ queryKey: ["insights"] });
      onClose();
    },
    onError: (error) => {
      if (axios.isAxiosError(error) && error.response?.status === 412) setReviewRequired(true);
    },
  });

  useEffect(() => {
    if (!detail) return;
    setDate(detail.date.split("T")[0]);
    setStartOdometer(String(detail.start_odometer));
    setEndOdometer(String(detail.end_odometer));
    uberInput.setValue(Number(detail.earnings_uber));
    app99Input.setValue(Number(detail.earnings_99));
    particularInput.setValue(Number(detail.earnings_particular));
    fuelInput.setValue(Number(detail.expenses_fuel));
    foodInput.setValue(Number(detail.expenses_food));
    otherInput.setValue(Number(detail.expenses_other));
    setReviewRequired(false);
    // Inputs initialize from the server representation whenever the user explicitly reloads a conflict.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [detailQuery.data?.etag]);

  function handleSave() {
    if (!detailQuery.data || reviewRequired) return;
    const start = Number(startOdometer);
    const end = Number(endOdometer);
    const validationMessage = validateWorkdayEdit({ date, startOdometer, endOdometer });
    if (validationMessage) {
      setValidationError(validationMessage);
      return;
    }
    setValidationError(null);
    mutation.mutate({
      date,
      start_odometer: start,
      end_odometer: end,
      earnings_uber: Number(uberInput.rawValue) || 0,
      earnings_99: Number(app99Input.rawValue) || 0,
      earnings_particular: Number(particularInput.rawValue) || 0,
      expenses_fuel: Number(fuelInput.rawValue) || 0,
      expenses_food: Number(foodInput.rawValue) || 0,
      expenses_other: Number(otherInput.rawValue) || 0,
    });
  }

  const problemDetail = getProblemDetail(mutation.error);

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-end justify-center pb-[max(5rem,env(safe-area-inset-bottom))]" onClick={onClose}>
      <div className="w-full max-w-md bg-(--surface) rounded-t-2xl p-6 space-y-4" onClick={(e) => e.stopPropagation()}>
        <h2 className="text-base font-semibold text-(--text-primary)">Editar jornada</h2>

        {detailQuery.isLoading && <p className="text-sm text-(--text-secondary)">Carregando dados atuais...</p>}
        {detailQuery.isError && (isTransientRequestError(detailQuery.error) ? (
          <InlineRequestError message="Não foi possível carregar esta jornada. Verifique sua conexão e tente novamente." onRetry={() => void detailQuery.refetch()} isRetrying={detailQuery.isFetching} />
        ) : <p role="alert" className="text-sm text-(--danger)">{getProblemDetail(detailQuery.error) || "Não foi possível carregar esta jornada."}</p>)}

        {detail && (
          <div className="space-y-3">
            <label className="flex items-center justify-between text-sm text-(--text-secondary)">
              Data da jornada
              <input type="date" value={date} onChange={(event) => setDate(event.target.value)} className="rounded-lg border border-(--border) bg-(--background) px-2 py-2 text-(--text-primary)" />
            </label>
            <label className="flex items-center justify-between text-sm text-(--text-secondary)">
              Hodômetro inicial
              <input type="number" min="0" value={startOdometer} onChange={(event) => setStartOdometer(event.target.value)} className="w-28 rounded-lg border border-(--border) bg-(--background) px-2 py-2 text-right text-(--text-primary)" />
            </label>
            <label className="flex items-center justify-between text-sm text-(--text-secondary)">
              Hodômetro final
              <input type="number" min="0" value={endOdometer} onChange={(event) => setEndOdometer(event.target.value)} className="w-28 rounded-lg border border-(--border) bg-(--background) px-2 py-2 text-right text-(--text-primary)" />
            </label>
          </div>
        )}

        <div className="space-y-3">
          <p className="text-xs font-medium text-(--text-secondary) uppercase tracking-wide">Ganhos</p>
          {[
            { label: "Uber", input: uberInput, current: workday.earnings.uber },
            { label: "99", input: app99Input, current: workday.earnings["99"] },
            { label: "Particular", input: particularInput, current: workday.earnings.particular },
          ].map(({ label, input, current }) => (
            <div key={label} className="flex items-center justify-between rounded-xl border border-(--border) bg-(--background) px-4 py-3">
              <span className="text-sm text-(--text-secondary)">{label}</span>
              <input
                type="text"
                inputMode="numeric"
                placeholder={`R$ ${current.toFixed(2)}`}
                value={input.displayValue}
                onChange={(e) => input.handleChange(e.target.value)}
                className="w-28 bg-transparent text-right text-sm font-semibold text-(--secondary) outline-none placeholder:text-(--text-secondary)"
              />
            </div>
          ))}

          <p className="text-xs font-medium text-(--text-secondary) uppercase tracking-wide pt-1">Despesas</p>
          {[
            { label: "Combustível", input: fuelInput, current: workday.fuel },
            { label: "Alimentação", input: foodInput, current: workday.food },
            { label: "Outros", input: otherInput, current: workday.otherExpenses },
          ].map(({ label, input, current }) => (
            <div key={label} className="flex items-center justify-between rounded-xl border border-(--border) bg-(--background) px-4 py-3">
              <span className="text-sm text-(--text-secondary)">{label}</span>
              <input
                type="text"
                inputMode="numeric"
                placeholder={`R$ ${current.toFixed(2)}`}
                value={input.displayValue}
                onChange={(e) => input.handleChange(e.target.value)}
                className="w-28 bg-transparent text-right text-sm font-semibold text-(--danger) outline-none placeholder:text-(--text-secondary)"
              />
            </div>
          ))}
        </div>

        <div className="flex gap-3 pt-2">
          <button type="button" onClick={onClose} className="flex-1 h-12 rounded-xl border border-(--border) text-sm font-semibold text-(--text-secondary)">
            Cancelar
          </button>
          <button type="button" onClick={handleSave} disabled={mutation.isPending || !detailQuery.data || reviewRequired} className="flex-1 h-12 rounded-xl bg-(--primary) text-sm font-semibold text-white">
            {mutation.isPending ? "Salvando..." : "Salvar"}
          </button>
        </div>
        {isTransientRequestError(mutation.error) && (
          <InlineRequestError message="Não foi possível salvar as alterações. Verifique sua conexão e tente novamente." onRetry={() => mutation.mutate(mutation.variables!)} isRetrying={mutation.isPending} />
        )}
        {(validationError || (mutation.isError && !isTransientRequestError(mutation.error) && problemDetail)) && <p role="alert" className="text-sm text-(--danger)">{validationError || problemDetail}</p>}
        {reviewRequired && (
          <div className="space-y-2 rounded-lg border border-(--danger)/30 bg-(--danger)/5 p-3">
            <p role="alert" className="text-sm text-(--danger)">{problemDetail || "Esta jornada mudou. Revise os dados atuais antes de salvar novamente."}</p>
            <button type="button" onClick={() => void detailQuery.refetch()} className="text-sm font-semibold text-(--primary)">
              Carregar dados atuais e revisar
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function WorkdayItem({ workday, isFirst, isLast, onEdit, onDelete }: {
  workday: WorkdayHistory;
  isFirst: boolean;
  isLast: boolean;
  onEdit: (workday: WorkdayHistory) => void;
  onDelete: (workday: WorkdayHistory) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const metrics = calculateWorkdayMetrics(workday);
  const isProfit = metrics.netProfit > 0;

  const borderLeftColor = isProfit ? "border-l-(--secondary)" : "border-l-(--danger)";
  const roundedTop = isFirst ? "rounded-tl-[calc(var(--radius-card)-1px)]" : "";
  const roundedBottom = isLast ? "rounded-bl-[calc(var(--radius-card)-1px)]" : "";

  return (
    <div className={`border-b border-(--border) last:border-b-0 border-l-2 ${borderLeftColor} ${roundedTop} ${roundedBottom}`}>
      <button type="button" onClick={() => setExpanded((prev) => !prev)} className="w-full flex items-center justify-between px-4 py-4">
        <div className="flex flex-col items-start gap-1">
          <span className="text-sm text-(--text-secondary) capitalize">{formatDate(workday.date)}</span>
          <span className={`text-lg font-bold ${isProfit ? "text-(--secondary)" : "text-(--danger)"}`}>{formatCurrency(metrics.netProfit)}</span>
        </div>

        <ChevronDown size={18} className={`text-(--text-secondary) transition-transform duration-200 ${expanded ? "rotate-180" : ""}`} />
      </button>

      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeInOut" as const }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-4 space-y-2">
              <div className="rounded-(--radius-card) border border-(--border) bg-(--background) divide-y divide-(--border)">
                <div className="flex items-center justify-between px-4 py-3">
                  <span className="text-sm text-(--text-secondary)">Faturamento</span>
                  <span className="text-sm font-semibold text-(--secondary)">{formatCurrency(metrics.totalEarnings)}</span>
                </div>

                <div className="flex items-center justify-between px-4 py-3">
                  <span className="text-sm text-(--text-secondary)">Despesas</span>
                  <span className="text-sm font-semibold text-(--danger)">{formatCurrency(metrics.totalExpenses)}</span>
                </div>
                <div className="flex items-center justify-between px-4 py-3">
                  <span className="text-sm text-(--text-secondary)">KM rodados</span>
                  <span className="text-sm font-semibold text-(--text-primary)">{metrics.kmDriven} km</span>
                </div>
                <div className="flex items-center justify-between px-4 py-3">
                  <span className="text-sm text-(--text-secondary)">Ganho por km</span>
                  <span className="text-sm font-semibold text-(--text-primary)">R$ {metrics.earningsPerKm.toFixed(2)}/km</span>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onEdit(workday);
                  }}
                  className="flex items-center justify-center gap-2 rounded-xl border border-(--border) bg-(--surface) py-2.5 text-sm font-medium text-(--text-secondary) hover:text-(--text-primary) transition-colors"
                >
                  <Pencil size={14} />
                  Editar
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(workday);
                  }}
                  className="flex items-center justify-center gap-2 rounded-xl border border-(--danger)/30 bg-(--surface) py-2.5 text-sm font-medium text-(--danger) hover:bg-(--danger)/5 transition-colors"
                >
                  <Trash2 size={14} />
                  Excluir
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function HistoryPage() {
  const [selectedMonth, setSelectedMonth] = useState(MONTHS[0].value);
  const [editingWorkday, setEditingWorkday] = useState<WorkdayHistory | null>(null);
  const queryClient = useQueryClient();

  const historyQuery = useQuery({
    queryKey: ["history", selectedMonth],
    queryFn: () => getWorkdayHistory(selectedMonth),
  });
  const filteredHistory = historyQuery.data ?? [];

  const deleteMutation = useMutation({
    mutationFn: ({ id, version }: { id: string; version: number }) => deleteWorkday(id, version),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["history"] });
      queryClient.invalidateQueries({ queryKey: ["expenses"] });
      queryClient.invalidateQueries({ queryKey: ["insights"] });
    },
    onError: (error) => {
      if (axios.isAxiosError(error) && error.response?.status === 412) {
        queryClient.invalidateQueries({ queryKey: ["history"] });
      }
    },
  });

  function handleDelete(workday: WorkdayHistory) {
    const confirmed = window.confirm("Excluir esta jornada e as despesas vinculadas a ela? Esta ação não pode ser desfeita.");
    if (confirmed) deleteMutation.mutate({ id: workday.id, version: workday.version });
  }

  return (
    <main className="fixed inset-0 flex flex-col bg-(--background) text-(--text-primary)">
      <AppHeader />

      <div className="flex-1 overflow-y-auto pt-24 pb-28">
        <PageHeader title="Histórico" subtitle="Suas jornadas do mês" icon={<History size={28} />} />

        <section className="mt-4 px-4 space-y-4">
          {historyQuery.isError && (isTransientRequestError(historyQuery.error) ? (
            <InlineRequestError message="Não foi possível carregar o histórico. Verifique sua conexão e tente novamente." onRetry={() => void historyQuery.refetch()} isRetrying={historyQuery.isFetching} />
          ) : <p role="alert" className="text-sm text-(--danger)">{getProblemDetail(historyQuery.error) || "Não foi possível carregar o histórico."}</p>)}
          {isTransientRequestError(deleteMutation.error) && (
            <InlineRequestError message="Não foi possível excluir a jornada. Verifique sua conexão e tente novamente." onRetry={() => deleteMutation.mutate(deleteMutation.variables!)} isRetrying={deleteMutation.isPending} />
          )}
          {deleteMutation.isError && !isTransientRequestError(deleteMutation.error) && getProblemDetail(deleteMutation.error) && (
            <p role="alert" className="text-sm text-(--danger)">{getProblemDetail(deleteMutation.error)}</p>
          )}
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-medium text-(--text-secondary)">
              {filteredHistory.length} jornada{filteredHistory.length !== 1 ? "s" : ""}
            </h2>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex items-center gap-1 rounded-full border border-(--border) bg-(--surface) px-3 py-1.5 text-sm text-(--text-secondary)">
                  {MONTHS.find((m) => m.value === selectedMonth)?.label}
                  <ChevronDown size={14} />
                </button>
              </DropdownMenuTrigger>

              <DropdownMenuContent align="end" className="bg-(--surface) border-(--border)">
                {MONTHS.map((month) => (
                  <DropdownMenuItem
                    key={month.value}
                    onClick={() => setSelectedMonth(month.value)}
                    className={selectedMonth === month.value ? "text-(--primary)" : "text-(--text-secondary)"}
                  >
                    {month.label}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {filteredHistory.length > 0 ? (
            <div className="rounded-(--radius-card) border border-(--border) bg-(--surface) overflow-hidden">
              {filteredHistory.map((workday: WorkdayHistory, index: number) => (
                <WorkdayItem key={workday.id} workday={workday} isFirst={index === 0} isLast={index === filteredHistory.length - 1} onEdit={setEditingWorkday} onDelete={handleDelete} />
              ))}
            </div>
          ) : (
            <div className="rounded-(--radius-card) border border-(--border) bg-(--surface) px-6 py-10 flex flex-col items-center gap-2">
              <p className="text-sm font-medium text-(--text-primary)">Nenhuma jornada em {MONTHS.find((m) => m.value === selectedMonth)?.label}</p>
              <p className="text-xs text-(--text-secondary)">Inicie uma jornada na tela inicial para começar</p>
            </div>
          )}
        </section>
      </div>

      {editingWorkday && <EditWorkdayModal workday={editingWorkday} onClose={() => setEditingWorkday(null)} />}
      <BottomTabBar />
    </main>
  );
}
