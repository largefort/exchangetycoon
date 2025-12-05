export function formatMoney(amount) {
  if (amount >= 1e12) return '$' + (amount / 1e12).toFixed(1) + 'T';
  if (amount >= 1e9) return '$' + (amount / 1e9).toFixed(1) + 'B';
  if (amount >= 1e6) return '$' + (amount / 1e6).toFixed(1) + 'M';
  if (amount >= 1e3) return '$' + (amount / 1e3).toFixed(1) + 'K';
  return '$' + amount.toFixed(0);
}

