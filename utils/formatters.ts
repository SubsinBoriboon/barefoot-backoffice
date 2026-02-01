/**
 * Format currency with Thai Baht symbol
 * @param value - The numeric value to format
 * @param compact - Whether to use compact notation (e.g., 7.8M instead of 7,800,000)
 * @returns Formatted currency string
 */
export function formatCurrency(value: number, compact = false): string {
  if (compact) {
    return `฿${formatCompactNumber(value)}`;
  }
  return `฿${value.toLocaleString('th-TH', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
}

/**
 * Format number in compact notation (e.g., 1.2K, 3.5M)
 * @param value - The numeric value to format
 * @returns Compact formatted string
 */
export function formatCompactNumber(value: number): string {
  if (value >= 1_000_000) {
    return `${(value / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
  }
  if (value >= 1_000) {
    return `${(value / 1_000).toFixed(1).replace(/\.0$/, '')}K`;
  }
  return value.toLocaleString('th-TH');
}

/**
 * Format percentage with sign
 * @param value - The percentage value
 * @param showSign - Whether to show + sign for positive values
 * @returns Formatted percentage string
 */
export function formatPercentage(value: number, showSign = true): string {
  const sign = showSign && value > 0 ? '+' : '';
  return `${sign}${value.toFixed(1).replace(/\.0$/, '')}%`;
}

/**
 * Format date in Thai locale
 * @param dateString - ISO date string
 * @returns Formatted date string
 */
export function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString('th-TH', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
