import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { appRoutes } from "@/app/router/routes";
import { renderApp } from "../../helpers/renderApp";

const { signIn } = vi.hoisted(() => ({
  signIn: {
    create: vi.fn(),
    authenticateWithRedirect: vi.fn(),
  },
}));

vi.mock("@clerk/clerk-react", () => ({
  useAuth: () => ({ isLoaded: true, isSignedIn: false }),
  useSignIn: () => ({ isLoaded: true, signIn, setActive: vi.fn() }),
}));

describe("rota não encontrada", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("informa que a rota não existe e oferece voltar ao início", () => {
    renderApp(appRoutes, ["/rota-que-nao-existe"]);

    expect(screen.getByRole("heading", { name: "Página não encontrada" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Voltar ao início" })).toBeTruthy();
  });

  it("aplica o fluxo de login existente ao voltar ao início sem sessão", async () => {
    const user = userEvent.setup();
    const { router } = renderApp(appRoutes, ["/rota-que-nao-existe"]);

    await user.click(screen.getByRole("link", { name: "Voltar ao início" }));

    expect(router.state.location.pathname).toBe("/login");
    expect(screen.getByRole("button", { name: "Entrar com e-mail" })).toBeTruthy();
  });
});
