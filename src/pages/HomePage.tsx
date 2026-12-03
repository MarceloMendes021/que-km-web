import { HomeStatCard } from "@/features/home/components/HomeStatCard";
import { MonthSummaryCard } from "@/features/home/components/MonthSummaryCard";
import { AppHeader } from "@/shared/layout/AppHeader";
import { BottomTabBar } from "@/shared/layout/BottomTabBar";
import { WorkdayActionButton } from "@/features/workday/components/WorkdayActionButton";
import { Briefcase, Car } from "lucide-react";
import { getCurrentMonth, getCurrentMonthParam } from "@/shared/utils/getCurrentMonth";
import { useWorkdayStore } from "@/features/workday/stores/useWorkdayStore";
import { useQuery } from "@tanstack/react-query";
import { getMonthlyInsights } from "@/services/insightsService";
import { getActiveWorkday } from "@/services/workdayService";
import { useUser } from "@clerk/clerk-react";
import { useEffect } from "react";
import { isTransientRequestError } from "@/services/apiClient";
import { InlineRequestError } from "@/shared/components/InlineRequestError";

function getGreeting(userName: string) {
  const hour = new Date().getHours();

  if (hour >= 5 && hour < 12) return `Olá, ${userName}! Bom dia.`;
  if (hour >= 12 && hour < 18) return `Olá, ${userName}! Boa tarde.`;
  return `Olá, ${userName}! Boa noite.`;
}

const capitalizedMonth = getCurrentMonth();

export function HomePage() {
  const { user } = useUser();
  const userName = user?.firstName ?? "Motorista";

  const insightsQuery = useQuery({
    queryKey: ["insights"],
    queryFn: () => getMonthlyInsights(getCurrentMonthParam()),
  });
  const data = insightsQuery.data;

  const syncActiveWorkday = useWorkdayStore((s) => s.syncActiveWorkday);
  const activeWorkdayQuery = useQuery({
    queryKey: ["activeWorkday", user?.id],
    queryFn: getActiveWorkday,
    enabled: Boolean(user?.id),
  });

  useEffect(() => {
    if (activeWorkdayQuery.isSuccess) syncActiveWorkday(activeWorkdayQuery.data);
  }, [activeWorkdayQuery.data, activeWorkdayQuery.isSuccess, syncActiveWorkday]);

  const isActive = activeWorkdayQuery.data?.status === "active";
  return (
    <main className="fixed inset-0 bg-(--background) pt-24 pb-28 text-(--text-primary)">
      <AppHeader />
      <section className="h-full overflow-hidden mt-4 px-4 space-y-4">
        <p className="text-lg font-semibold text-(--text-primary)">{getGreeting(userName)}</p>

        {isTransientRequestError(insightsQuery.error) && (
          <InlineRequestError
            message="Não foi possível carregar o resumo do mês. Verifique sua conexão e tente novamente."
            onRetry={() => void insightsQuery.refetch()}
            isRetrying={insightsQuery.isFetching}
          />
        )}

        <MonthSummaryCard amount={data?.netProfit ?? 0} trend="positive" />

        <div className="grid grid-cols-2 gap-4">
          <HomeStatCard icon={<img src="/icons/dollar-icon.svg" alt="Ícone de dólar" />} title="Faturamento" value={data?.totalEarnings ?? 0} variant="positive" />
          <HomeStatCard icon={<img src="/icons/wallet-out-icon.svg" alt="Ícone de despesas" />} title="Despesas" value={data?.totalExpenses ?? 0} variant="danger" />
        </div>

        <div className="rounded-(--radius-card) border border-(--border) bg-(--surface) divide-y divide-(--border)">
          <div className="flex items-center justify-between px-4 py-3">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-(--primary)/10">
                <Briefcase size={16} className="text-(--primary)" />
              </div>
              <span className="text-sm text-(--text-secondary)">Dias trabalhados em {capitalizedMonth}</span>
            </div>
            <span className="text-lg font-bold text-(--text-primary)">{data?.workedDays ?? 0}</span>
          </div>

          <div className="flex items-center justify-between px-4 py-3">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-(--primary)/10">
                <Car size={18} className="text-(--primary)" />
              </div>
              <span className="text-sm text-(--text-secondary)">KM rodado em {capitalizedMonth}</span>
            </div>
            <span className="text-lg font-bold text-(--text-primary)">{data?.totalKm ?? 0}</span>
          </div>
        </div>

        {isTransientRequestError(activeWorkdayQuery.error) && (
          <InlineRequestError
            message="Não foi possível carregar a jornada ativa. Verifique sua conexão e tente novamente."
            onRetry={() => void activeWorkdayQuery.refetch()}
            isRetrying={activeWorkdayQuery.isFetching}
          />
        )}
        <WorkdayActionButton workdayStarted={isActive} disabled={activeWorkdayQuery.isLoading || activeWorkdayQuery.isError} />
      </section>
      <BottomTabBar />
    </main>
  );
}
