import type { RouteObject } from "react-router-dom";
import { ProtectedRoute } from "@/app/ProtectedRoute";
import { ExpensesPage } from "@/pages/ExpensesPage";
import { AppErrorPage } from "@/pages/AppErrorPage";
import { ForgotPasswordPage } from "@/pages/ForgotPasswordPage";
import { HelpPage } from "@/pages/HelpPage";
import { HistoryPage } from "@/pages/HistoryPage";
import { HomePage } from "@/pages/HomePage";
import { InsightsPage } from "@/pages/InsightsPage";
import { KmCalculatorPage } from "@/pages/KmCalculatorPage";
import { LoginPage } from "@/pages/LoginPage";
import { MyJourneyPage } from "@/pages/MyJourneyPage";
import { NotFoundPage } from "@/pages/NotFoundPage";
import { OnboardingPage } from "@/pages/OnboardingPage";
import { ProfilePage } from "@/pages/ProfilePage";
import { RegisterPage } from "@/pages/RegisterPage";
import { SSOCallbackPage } from "@/pages/SSOCallbackPage";
import { WorkdayFinishPage } from "@/pages/WorkdayFinishPage";
import { WorkdayResultPage } from "@/pages/WorkdayResultPage";
import { WorkdayStartPage } from "@/pages/WorkdayStartPage";

function protectedPage(element: React.ReactNode) {
  return <ProtectedRoute>{element}</ProtectedRoute>;
}

export const appRoutes: RouteObject[] = [
  {
    path: "/",
    errorElement: <AppErrorPage />,
    children: [
      { path: "login", element: <LoginPage /> },
      { path: "register", element: <RegisterPage /> },
      { path: "onboarding", element: <OnboardingPage /> },
      { path: "forgot-password", element: <ForgotPasswordPage /> },
      { path: "help", element: <HelpPage /> },
      { path: "sso-callback", element: <SSOCallbackPage /> },
      { index: true, element: protectedPage(<HomePage />) },
      { path: "insights", element: protectedPage(<InsightsPage />) },
      { path: "history", element: protectedPage(<HistoryPage />) },
      { path: "workday/start", element: protectedPage(<WorkdayStartPage />) },
      { path: "workday/finish", element: protectedPage(<WorkdayFinishPage />) },
      { path: "workday/result", element: protectedPage(<WorkdayResultPage />) },
      { path: "km-calculator", element: protectedPage(<KmCalculatorPage />) },
      { path: "expenses", element: protectedPage(<ExpensesPage />) },
      { path: "profile", element: protectedPage(<ProfilePage />) },
      { path: "my-journey", element: protectedPage(<MyJourneyPage />) },
      { path: "*", element: <NotFoundPage /> },
    ],
  },
];
