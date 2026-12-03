import type { RouteObject } from "react-router-dom";
import type { ComponentType } from "react";
import { ProtectedRoute } from "@/app/ProtectedRoute";
import { AppErrorPage } from "@/pages/AppErrorPage";

function protectedPage(element: React.ReactNode) {
  return <ProtectedRoute>{element}</ProtectedRoute>;
}

function lazyPage(
  loadPage: () => Promise<ComponentType>,
  requiresAuthentication = false,
) {
  return async () => {
    const Page = await loadPage();

    return {
      Component: requiresAuthentication
        ? () => protectedPage(<Page />)
        : Page,
    };
  };
}

export const appRoutes: RouteObject[] = [
  {
    path: "/",
    errorElement: <AppErrorPage />,
    children: [
      {
        path: "login",
        lazy: lazyPage(() =>
          import("@/pages/LoginPage").then((module) => module.LoginPage),
        ),
      },
      {
        path: "register",
        lazy: lazyPage(() =>
          import("@/pages/RegisterPage").then((module) => module.RegisterPage),
        ),
      },
      {
        path: "onboarding",
        lazy: lazyPage(() =>
          import("@/pages/OnboardingPage").then(
            (module) => module.OnboardingPage,
          ),
        ),
      },
      {
        path: "forgot-password",
        lazy: lazyPage(() =>
          import("@/pages/ForgotPasswordPage").then(
            (module) => module.ForgotPasswordPage,
          ),
        ),
      },
      {
        path: "help",
        lazy: lazyPage(() =>
          import("@/pages/HelpPage").then((module) => module.HelpPage),
        ),
      },
      {
        path: "sso-callback",
        lazy: lazyPage(() =>
          import("@/pages/SSOCallbackPage").then(
            (module) => module.SSOCallbackPage,
          ),
        ),
      },
      {
        index: true,
        lazy: lazyPage(
          () => import("@/pages/HomePage").then((module) => module.HomePage),
          true,
        ),
      },
      {
        path: "insights",
        lazy: lazyPage(
          () =>
            import("@/pages/InsightsPage").then((module) => module.InsightsPage),
          true,
        ),
      },
      {
        path: "history",
        lazy: lazyPage(
          () => import("@/pages/HistoryPage").then((module) => module.HistoryPage),
          true,
        ),
      },
      {
        path: "workday/start",
        lazy: lazyPage(
          () =>
            import("@/pages/WorkdayStartPage").then(
              (module) => module.WorkdayStartPage,
            ),
          true,
        ),
      },
      {
        path: "workday/finish",
        lazy: lazyPage(
          () =>
            import("@/pages/WorkdayFinishPage").then(
              (module) => module.WorkdayFinishPage,
            ),
          true,
        ),
      },
      {
        path: "workday/result",
        lazy: lazyPage(
          () =>
            import("@/pages/WorkdayResultPage").then(
              (module) => module.WorkdayResultPage,
            ),
          true,
        ),
      },
      {
        path: "km-calculator",
        lazy: lazyPage(
          () =>
            import("@/pages/KmCalculatorPage").then(
              (module) => module.KmCalculatorPage,
            ),
          true,
        ),
      },
      {
        path: "expenses",
        lazy: lazyPage(
          () =>
            import("@/pages/ExpensesPage").then((module) => module.ExpensesPage),
          true,
        ),
      },
      {
        path: "profile",
        lazy: lazyPage(
          () => import("@/pages/ProfilePage").then((module) => module.ProfilePage),
          true,
        ),
      },
      {
        path: "my-journey",
        lazy: lazyPage(
          () =>
            import("@/pages/MyJourneyPage").then(
              (module) => module.MyJourneyPage,
            ),
          true,
        ),
      },
      {
        path: "*",
        lazy: lazyPage(() =>
          import("@/pages/NotFoundPage").then((module) => module.NotFoundPage),
        ),
      },
    ],
  },
];
