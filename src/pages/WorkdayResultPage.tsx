import { useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { TrendingUp, TrendingDown, Minus, Home } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/shared/utils/formatCurrency";
import { useEffect } from "react";
import { useWorkdayStore } from "@/features/workday/stores/useWorkdayStore";
import { calculateWorkdayMetrics } from "@/features/history/utils/historyUtils";
import type { FinishWorkdayResponse } from "@/services/workdayService";
import { useQueryClient } from "@tanstack/react-query";
import { useUser } from "@clerk/clerk-react";

type ResultCardProps = {
  label: string;
  value: string;
  variant?: "positive" | "danger" | "default";
};

function ResultCard({ label, value, variant = "default" }: ResultCardProps) {
  const valueColor = {
    positive: "text-(--secondary)",
    danger: "text-(--danger)",
    default: "text-(--text-primary)",
  }[variant];

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" as const }}
      className="rounded-(--radius-card) border border-(--border) bg-(--surface) px-6 py-4"
    >
      <p className="text-sm text-(--text-secondary)">{label}</p>
      <p className={`mt-1 text-xl font-bold ${valueColor}`}>{value}</p>
    </motion.div>
  );
}

export function WorkdayResultPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const finishWorkday = useWorkdayStore((s) => s.finishWorkday);
  const queryClient = useQueryClient();
  const { user } = useUser();
  const result = location.state?.result as FinishWorkdayResponse | undefined;

  useEffect(() => {
    window.history.pushState(null, "", window.location.href);

    function handlePopState() {
      navigate("/", { replace: true });
    }

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, [navigate]);

  if (!result) {
    navigate("/");
    return null;
  }

  const workday = result.workday;
  const workdayMetrics = calculateWorkdayMetrics({
    id: workday.id,
    version: workday.version,
    date: workday.date,
    initialOdometer: Number(workday.start_odometer),
    finalOdometer: Number(workday.end_odometer),
    earnings: {
      uber: Number(workday.earnings_uber),
      "99": Number(workday.earnings_99),
      particular: Number(workday.earnings_particular),
    },
    fuel: Number(workday.expenses_fuel ?? 0),
    food: Number(workday.expenses_food ?? 0),
    otherExpenses: Number(workday.expenses_other ?? 0),
  });
  const { totalExpenses, netProfit } = workdayMetrics;
  const dailyEarnings = Number(result.daySummary.grossEarnings);
  const dailyKm = Number(result.daySummary.totalKm);
  const earningsPerKm = result.daySummary.earningsPerKm === null ? null : Number(result.daySummary.earningsPerKm);
  const goalReached = result.daySummary.goalReached;
  const isProfit = netProfit > 0;
  const isNeutral = netProfit === 0;

  const config = {
    icon: goalReached === null ? (
      <Minus size={32} className="text-yellow-400" />
    ) : goalReached ? (
      <TrendingUp size={32} className="text-(--secondary)" />
    ) : (
      <TrendingDown size={32} className="text-(--danger)" />
    ),
    iconBg: goalReached === null ? "bg-yellow-400/10" : goalReached ? "bg-(--secondary)/10" : "bg-(--danger)/10",
    label: goalReached === true ? "Meta diária atingida" : goalReached === false ? "Meta diária não atingida" : "Jornada concluída",
    labelColor: goalReached === null ? "text-yellow-400" : goalReached ? "text-(--secondary)" : "text-(--danger)",
  };

  return (
    <main className="min-h-dvh bg-(--background) px-4 py-8 text-(--text-primary)">
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4, ease: "easeOut" as const }}
        className="flex flex-col items-center gap-3 mt-10 mb-8"
      >
        <div className={`flex h-20 w-20 items-center justify-center rounded-full ${config.iconBg}`}>{config.icon}</div>
        <p className={`text-2xl font-bold ${config.labelColor}`}>{config.label}</p>
        <p className="text-sm text-(--text-secondary)">Resumo acumulado do dia</p>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: "easeOut" as const, delay: 0.15 }} className="space-y-3">
        <div className="rounded-(--radius-card) border border-(--border) bg-(--surface) px-6 py-5">
          <p className="text-sm text-(--text-secondary)">Faturamento acumulado no dia</p>
          <p className="mt-1 text-4xl font-bold text-(--secondary)">{formatCurrency(dailyEarnings)}</p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <ResultCard label="Lucro desta jornada" value={formatCurrency(netProfit)} variant={isNeutral ? "default" : isProfit ? "positive" : "danger"} />
          <ResultCard label="Despesas desta jornada" value={formatCurrency(totalExpenses)} variant="danger" />
          <ResultCard label="KM acumulados no dia" value={`${dailyKm.toFixed(0)} km`} />
          <ResultCard label="Ganho por km no dia" value={earningsPerKm === null ? "—" : `R$ ${earningsPerKm.toFixed(2)}`} />
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4, delay: 0.5 }} className="mt-8">
        <Button
          onClick={() => {
            finishWorkday();
            queryClient.setQueryData(["activeWorkday", user?.id], null);
            void queryClient.invalidateQueries({ queryKey: ["insights"] });
            navigate("/");
          }}
          className="w-full h-14 rounded-xl bg-(--primary) text-lg! font-semibold text-white hover:bg-(--primary)/90"
        >
          <Home size={20} />
          Voltar para o início
        </Button>
      </motion.div>
    </main>
  );
}
