export function formatINR(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDimensions({ lensWidth, bridgeWidth, templeLength }) {
  return `${lensWidth} □ ${bridgeWidth} — ${templeLength} mm`;
}
