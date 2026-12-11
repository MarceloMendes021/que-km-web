import { screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ProtectedRoute } from "@/app/ProtectedRoute";
import { LoginPage } from "@/pages/LoginPage";
import { renderApp } from "../helpers/renderApp";

const { auth, signIn } = vi.hoisted(() => ({
  auth: { isLoaded: true, isSignedIn: false },
  signIn: {
    create: vi.fn(),
    authenticateWithRedirect: vi.fn(),
  },
}));

vi.mock("@clerk/clerk-react", () => ({
  useAuth: () => auth,
  useSignIn: () => ({ isLoaded: true, signIn, setActive: vi.fn() }),
}));

const routes = [
  {
    path: "/",
    element: (
      <ProtectedRoute>
        <h1>Início do app</h1>
      </ProtectedRoute>
    ),
  },
  { path: "/login", element: <LoginPage /> },
];

describe("retomada de sessão Clerk", () => {
  beforeEach(() => {
    auth.isLoaded = true;
    auth.isSignedIn = false;
    vi.clearAllMocks();
  });

  it("encaminha para o app quando /login é aberto com sessão ativa", async () => {
    auth.isSignedIn = true;

    renderApp(routes, ["/login"]);

    expect(await screen.findByRole("heading", { name: "Início do app" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: /Continuar com Google/ })).toBeNull();
    expect(signIn.authenticateWithRedirect).not.toHaveBeenCalled();
  });

  it("permite acessar a rota protegida diretamente com sessão ativa", async () => {
    auth.isSignedIn = true;

    renderApp(routes, ["/"]);

    expect(await screen.findByRole("heading", { name: "Início do app" })).toBeTruthy();
  });

  it("encaminha à tela de login quando a rota protegida não tem sessão", async () => {
    renderApp(routes, ["/"]);

    expect(await screen.findByRole("button", { name: /Continuar com Google/ })).toBeTruthy();
  });
});
