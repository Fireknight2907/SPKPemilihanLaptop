export function formatRupiah(value) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return 'Rp 0';
  return `Rp ${Math.round(Number(value)).toLocaleString('id-ID')}`;
}

export function formatNumberID(value) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return '0';
  return Number(value).toLocaleString('id-ID');
}

export function formatDecimalID(value, digits = 4) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) {
    return (0).toFixed(digits).replace('.', ',');
  }
  return Number(value).toFixed(digits).replace('.', ',');
}

export function formatCriterionValue(key, value) {
  switch (key) {
    case 'price':
      return formatRupiah(value);
    case 'ram':
      return `${formatNumberID(value)} GB`;
    case 'ssd':
      return value >= 1024 && value % 1024 === 0
        ? `${formatNumberID(value)} GB (${value / 1024} TB)`
        : `${formatNumberID(value)} GB`;
    case 'cpuScore':
      return formatNumberID(value);
    case 'battery':
      return `${formatNumberID(value)} Wh`;
    default:
      return String(value);
  }
}
