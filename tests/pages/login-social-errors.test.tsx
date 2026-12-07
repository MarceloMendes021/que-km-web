import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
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

function renderLoginPage() {
  return renderApp([{ path: "/login", element: <LoginPage /> }], ["/login"]);
}

describe("social login errors", () => {
  beforeEach(() => {
    auth.isLoaded = true;
    auth.isSignedIn = false;
    vi.clearAllMocks();
  });

  it("shows a Portuguese message when Clerk rate-limits attempts", async () => {
    const user = userEvent.setup();
    signIn.authenticateWithRedirect.mockRejectedValueOnce(
      Object.assign(new Error("Too many requests"), { status: 429 }),
    );

    renderLoginPage();
    await user.click(screen.getByRole("button", { name: /Continuar com Google/ }));

    expect((await screen.findByRole("alert")).textContent).toContain("Muitas tentativas de login");
    expect(signIn.authenticateWithRedirect).toHaveBeenCalledTimes(1);
  });

  it("explains that the account is already signed in without automatically retrying", async () => {
    const user = userEvent.setup();
    signIn.authenticateWithRedirect.mockRejectedValueOnce({
      errors: [{ code: "session_exists", longMessage: "You're already signed in." }],
    });

    renderLoginPage();
    await user.click(screen.getByRole("button", { name: /Continuar com Google/ }));

    expect((await screen.findByRole("alert")).textContent).toContain("conectada. Atualize a");
    expect(signIn.authenticateWithRedirect).toHaveBeenCalledTimes(1);
  });

  it("allows a manual retry after a generic failure", async () => {
    const user = userEvent.setup();
    signIn.authenticateWithRedirect
      .mockRejectedValueOnce(new Error("OAuth unavailable"))
      .mockResolvedValueOnce(undefined);

    renderLoginPage();
    const googleButton = screen.getByRole("button", { name: /Continuar com Google/ });

    await user.click(googleButton);
    expect((await screen.findByRole("alert")).textContent).toContain("login com Google. Tente novamente");
    expect(signIn.authenticateWithRedirect).toHaveBeenCalledTimes(1);

    await waitFor(() => expect(googleButton.hasAttribute("disabled")).toBe(false));
    await user.click(googleButton);

    await waitFor(() => expect(signIn.authenticateWithRedirect).toHaveBeenCalledTimes(2));
    expect(screen.queryByRole("alert")).toBeNull();
  });
});
