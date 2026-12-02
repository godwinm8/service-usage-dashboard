import axios from "axios";
import type { HealthResponse, ServicesResponse, SummaryResponse, UsageResponse } from "../types/api";

const api = axios.create({ baseURL: "/api", timeout: 10000 });

export async function getHealth(): Promise<HealthResponse> {
  return (await api.get<HealthResponse>("/health")).data;
}
export async function getUsage(service?: string): Promise<UsageResponse> {
  return (await api.get<UsageResponse>("/usage", { params: service ? { service } : undefined })).data;
}
export async function getServices(): Promise<ServicesResponse> {
  return (await api.get<ServicesResponse>("/services")).data;
}
export async function getSummary(service?: string): Promise<SummaryResponse> {
  return (await api.get<SummaryResponse>("/summary", { params: service ? { service } : undefined })).data;
}

export function getApiErrorMessage(error: unknown): string {
  if (axios.isAxiosError<{ error?: string }>(error)) {
    if (error.response?.data?.error) return error.response.data.error;
    if (error.code === "ECONNABORTED") return "The API request timed out. Please try again.";
    if (!error.response) return "Could not reach the API. Check that the backend is running on port 3001.";
  }
  return "Something went wrong while loading dashboard data.";
}
