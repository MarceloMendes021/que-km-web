import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useLocation, type RouteObject } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { AppErrorPage } from "@/pages/AppErrorPage";
import { renderApp } from "../../helpers/renderApp";

function routesFor(failedPage: React.ReactNode): RouteObject[] {
  return [
    {
      path: "/",
      errorElement: <AppErrorPage />,
      children: [
        { index: true, element: <p>Início do aplicativo</p> },
        { path: "falha", element: failedPage },
      ],
    },
  ];
}

describe("recuperação de falha inesperada", () => {
  it("mostra uma mensagem segura, tentar novamente e voltar ao início", async () => {
    function BrokenPage(): never {
      throw new Error("segredo interno do servidor");
    }

    renderApp(routesFor(<BrokenPage />), ["/falha"]);

    expect(await screen.findByRole("heading", { name: "Não foi possível carregar esta página" })).toBeTruthy();
    expect(screen.queryByText(/segredo interno do servidor/i)).toBeNull();
    expect(screen.getByRole("button", { name: "Tentar novamente" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Voltar ao início" })).toBeTruthy();
  });

  it("tenta renderizar a rota novamente", async () => {
    const user = userEvent.setup();

    function FlakyPage() {
      const location = useLocation();
      if (!location.state?.recoveryAttempt) throw new Error("falha temporária de renderização");
      return <h1>Conteúdo carregado</h1>;
    }

    renderApp(routesFor(<FlakyPage />), ["/falha"]);
    await screen.findByRole("heading", { name: "Não foi possível carregar esta página" });

    await user.click(screen.getByRole("button", { name: "Tentar novamente" }));

    expect(await screen.findByRole("heading", { name: "Conteúdo carregado" })).toBeTruthy();
  });

  it("mantém a saída para o início mesmo se a falha se repetir", async () => {
    const user = userEvent.setup();

    function AlwaysBrokenPage(): never {
      throw new Error("falha repetida");
    }

    renderApp(routesFor(<AlwaysBrokenPage />), ["/falha"]);
    await screen.findByRole("heading", { name: "Não foi possível carregar esta página" });

    await user.click(screen.getByRole("button", { name: "Tentar novamente" }));
    expect(await screen.findByRole("heading", { name: "Não foi possível carregar esta página" })).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Voltar ao início" }));

    expect(await screen.findByText("Início do aplicativo")).toBeTruthy();
  });
});
