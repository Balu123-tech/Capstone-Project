/**
 * Badge — colour variants: default | success | warning | danger | info | purple
 */
const VARIANTS = {
  default: 'bg-gray-100 text-gray-700',
  success: 'bg-green-100 text-green-700',
  warning: 'bg-yellow-100 text-yellow-800',
  danger:  'bg-red-100 text-red-700',
  info:    'bg-blue-100 text-blue-700',
  purple:  'bg-purple-100 text-purple-700',
};

export default function Badge({ children, variant = 'default', className = '' }) {
  return (
    <span className={`badge ${VARIANTS[variant]} ${className}`}>
      {children}
    </span>
  );
}
