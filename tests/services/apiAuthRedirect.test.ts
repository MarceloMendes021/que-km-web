import { describe, expect, it } from "vitest";
import { shouldRedirectToLogin } from "@/services/apiClient";

describe("redirecionamento de falha de autenticaÃ§Ã£o da API", () => {
  it("sÃ³ encaminha ao login quando nÃ£o hÃ¡ sessÃ£o Clerk ativa", () => {
    expect(shouldRedirectToLogin(401, false)).toBe(true);
    expect(shouldRedirectToLogin(401, true)).toBe(false);
    expect(shouldRedirectToLogin(403, false)).toBe(false);
  });
});
