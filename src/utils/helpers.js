/** Format a number as Indian Rupees */
export const formatPrice = (value) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })
    .format(value ?? 0);

/** Format ISO date string to readable Indian date */
export const formatDate = (iso) => {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric',
  });
};

/** Format ISO date to short date like "Mon, 23 May" */
export const formatShortDate = (iso) => {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-IN', {
    weekday: 'short', day: 'numeric', month: 'short',
  });
};

/** Truncate text to n characters */
export const truncate = (str, n = 80) =>
  str?.length > n ? str.slice(0, n) + '…' : str;

/** Derive order status badge colour */
export const orderStatusColor = (status) => {
  const map = {
    pending:    'bg-yellow-100 text-yellow-800',
    confirmed:  'bg-blue-100 text-blue-800',
    processing: 'bg-purple-100 text-purple-800',
    shipped:    'bg-indigo-100 text-indigo-800',
    delivered:  'bg-green-100 text-green-800',
    cancelled:  'bg-red-100 text-red-800',
    returned:   'bg-orange-100 text-orange-800',
    refunded:   'bg-gray-100 text-gray-700',
  };
  return map[status] ?? 'bg-gray-100 text-gray-700';
};

/** Extract error message from axios error */
export const getErrorMessage = (err) =>
  err?.response?.data?.error?.message ?? err?.message ?? 'Something went wrong';
