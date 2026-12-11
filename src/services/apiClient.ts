import axios from "axios";

export interface ProblemDetails {
  type: string;
  title: string;
  status: number;
  detail: string;
  instance: string;
  errors?: Array<{ field: string; message: string }>;
}

export function getProblemDetail(error: unknown): string | undefined {
  return axios.isAxiosError<ProblemDetails>(error) ? error.response?.data?.detail : undefined;
}

export function isTransientRequestError(error: unknown): boolean {
  if (!axios.isAxiosError(error)) return false;

  const status = error.response?.status;
  if (status === undefined) {
    return Boolean(error.request)
      || error.code === "ERR_NETWORK"
      || error.code === "ECONNABORTED"
      || error.code === "ETIMEDOUT";
  }

  return status === 408 || status === 429 || status >= 500;
}

export function shouldRedirectToLogin(status: number | undefined, isSignedIn: boolean): boolean {
  return status === 401 && !isSignedIn;
}

declare global {
  interface Window {
    Clerk?: {
      user?: { id?: string };
      session?: {
        getToken: () => Promise<string | null>;
      };
    };
  }
}

const instance = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
});

instance.interceptors.request.use(async (config) => {
  const token = await window.Clerk?.session?.getToken();

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

instance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (shouldRedirectToLogin(error.response?.status, Boolean(window.Clerk?.user))) {
      window.location.href = "/login";
    }

    return Promise.reject(error);
  },
);

export default instance;
