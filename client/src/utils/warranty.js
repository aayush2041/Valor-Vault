export const WARRANTY_OPTIONS = [
  {
    id: '10_days',
    label: '10 days',
    shortLabel: '10 Days Warranty (Free)',
    price: 0,
    isFree: true,
    days: 10,
    description: 'Included free for 10 days from delivery. No warranty after 10 days.'
  },
  {
    id: '1_month',
    label: '1 month',
    shortLabel: '1 Month Extended Warranty (+₹99)',
    price: 99,
    isFree: false,
    days: 30,
    description: 'Extended coverage for 1 month from delivery. No warranty after 1 month.'
  }
];

export function normalizeWarranty(warranty) {
  return warranty === '1_month' ? '1_month' : '10_days';
}

export function getWarrantyOption(warranty) {
  const key = normalizeWarranty(warranty);
  return WARRANTY_OPTIONS.find((opt) => opt.id === key) || WARRANTY_OPTIONS[0];
}

export function getWarrantyFee(warranty) {
  return getWarrantyOption(warranty).price;
}
