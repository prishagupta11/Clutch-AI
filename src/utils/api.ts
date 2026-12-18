const RAW_BASE_URL = (import.meta as any).env?.VITE_API_BASE_URL || "";

export const API_BASE_URL = RAW_BASE_URL.replace(/\/+$/, "");

export function getApiUrl(path: string): string {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${API_BASE_URL}${normalizedPath}`;
}
