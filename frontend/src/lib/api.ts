import axios from "axios";

const configuredApiUrl = import.meta.env.VITE_API_URL?.trim();
const apiBaseUrl = configuredApiUrl || (import.meta.env.DEV ? "http://localhost:4000/api" : "");

export const api = axios.create({
  baseURL: apiBaseUrl || undefined,
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});

export const hasApiConfiguration = Boolean(apiBaseUrl);

export function getApiConfigurationError(): string {
  return "QuizMaster API is not configured. Set VITE_API_URL to your deployed backend API URL.";
}

export function getErrorMessage(error: unknown): string {
  if (!hasApiConfiguration) return getApiConfigurationError();
  if (axios.isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message ?? "Could not reach QuizMaster. Please try again.";
  }
  return error instanceof Error ? error.message : "Something went wrong.";
}
