export function formatNumber(value: number, maximumFractionDigits = 0) {
  return new Intl.NumberFormat("es-ES", { maximumFractionDigits }).format(value);
}

export function formatCompactGrams(value: number) {
  return `${formatNumber(value, value % 1 === 0 ? 0 : 1)} g`;
}
