import axios from "axios";

export function formatCurrency(value: string | number): string {
  const num = Number(value);
  if (!Number.isFinite(num)) return "0 so'm";
  return `${new Intl.NumberFormat("uz-UZ").format(num)} so'm`;
}

export function getApiErrorMessage(error: unknown, fallback = "Xatolik yuz berdi"): string {
  if (axios.isAxiosError(error)) {
    return (
      error.response?.data?.error?.message ??
      error.response?.data?.data?.message ??
      error.response?.data?.message ??
      fallback
    );
  }
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}
