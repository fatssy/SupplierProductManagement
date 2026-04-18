export const isValidEmail = (email: string): boolean => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
};

export const formatCurrency = (value: number, locale = 'tr-TR'): string =>
  new Intl.NumberFormat(locale, { style: 'currency', currency: 'TRY' }).format(value);

// Approximate exchange rates (TRY base)
export const EXCHANGE_RATES = { USD: 0.027, EUR: 0.025 };

export const formatCurrencyMulti = (tryPrice: number) => ({
  try: new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' }).format(tryPrice),
  usd: new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(tryPrice * EXCHANGE_RATES.USD),
  eur: new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(tryPrice * EXCHANGE_RATES.EUR),
});

export const formatDate = (dateStr: string, locale = 'tr-TR'): string =>
  new Intl.DateTimeFormat(locale, {
    year: 'numeric', month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit',
  }).format(new Date(dateStr));

export function validateProduct(values: {
  name: string;
  price: string | number;
  stock: string | number;
}) {
  const errors: Record<string, string> = {};
  if (!values.name?.toString().trim()) errors.name = 'validation.required';
  if (Number(values.price) < 0) errors.price = 'validation.minPrice';
  if (Number(values.stock) < 0) errors.stock = 'validation.minStock';
  return errors;
}

export function validateSupplier(values: { name: string; email: string }) {
  const errors: Record<string, string> = {};
  if (!values.name?.toString().trim()) errors.name = 'validation.required';
  if (!values.email?.toString().trim()) errors.email = 'validation.required';
  else if (!isValidEmail(values.email)) errors.email = 'validation.email';
  return errors;
}

export function downloadCsv(content: string, filename: string) {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export const PRODUCT_CSV_TEMPLATE =
  'name,description,price,stock,category,supplierEmail\nSample Product,A description,99.99,100,Electronics,supplier@example.com\n';

export const SUPPLIER_CSV_TEMPLATE =
  'name,email,phone,address\nSample Supplier,supplier@example.com,+90 555 000 0000,"123 Main St, Istanbul"\n';
