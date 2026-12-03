import { describe, expect, it } from "vitest";
import { isTransientRequestError } from "@/services/apiClient";

function axiosError(status?: number, code?: string) {
  return Object.assign(new Error("request failed"), {
    isAxiosError: true,
    code,
    response: status === undefined ? undefined : { status },
  });
}

describe("classificação de erros recuperáveis da API", () => {
  it("permite nova tentativa para conexão, timeout e indisponibilidade temporária", () => {
    expect(isTransientRequestError(axiosError(undefined, "ERR_NETWORK"))).toBe(true);
    expect(isTransientRequestError(axiosError(undefined, "ECONNABORTED"))).toBe(true);
    expect(isTransientRequestError(axiosError(408))).toBe(true);
    expect(isTransientRequestError(axiosError(503))).toBe(true);
  });

  it("mantém validação e autenticação nos fluxos específicos", () => {
    expect(isTransientRequestError(axiosError(400))).toBe(false);
    expect(isTransientRequestError(axiosError(401))).toBe(false);
    expect(isTransientRequestError(axiosError(422))).toBe(false);
    expect(isTransientRequestError(new Error("erro inesperado"))).toBe(false);
  });
});
