import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { InlineRequestError } from "@/shared/components/InlineRequestError";
import { renderApp } from "../helpers/renderApp";

describe("erro recuperável da operação", () => {
  it("anuncia a falha e permite tentar novamente pelo teclado", async () => {
    const onRetry = vi.fn();
    const user = userEvent.setup();

    renderApp([
      {
        path: "/",
        element: <InlineRequestError message="A conexão caiu. Tente novamente." onRetry={onRetry} />,
      },
    ]);

    expect(screen.getByRole("alert").textContent).toContain("A conexão caiu.");
    await user.tab();
    const retryButton = screen.getByRole("button", { name: "Tentar novamente" });
    expect(document.activeElement).toBe(retryButton);
    await user.keyboard("{Enter}");

    expect(onRetry).toHaveBeenCalledOnce();
  });
});
