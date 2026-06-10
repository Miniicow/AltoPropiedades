export function formatCurrency(value: number) {
  return new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatPrice(value: number | null | undefined) {
  if (value == null) return "Precio a consultar";
  return formatCurrency(value);
}

export function formatDate(dateString: string) {
  return new Intl.DateTimeFormat("es-MX", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(new Date(dateString));
}
