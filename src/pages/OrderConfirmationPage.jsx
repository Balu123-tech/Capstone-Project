import { useLocation, Link, useNavigate } from 'react-router-dom';
import { formatPrice, formatShortDate } from '../utils/helpers';

export default function OrderConfirmationPage() {
  const { state } = useLocation();
  const navigate  = useNavigate();
  const order     = state?.order;

  if (!order) {
    navigate('/orders', { replace: true });
    return null;
  }

  return (
    <div className="min-h-[70vh] flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">

        {/* Success card */}
        <div className="card p-8 text-center shadow-lg">

          {/* Green check */}
          <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
            <svg className="w-9 h-9 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
            </svg>
          </div>

          <h1 className="text-2xl font-bold text-gray-900 mb-1">Payment Successful!</h1>
          <p className="text-gray-500 text-sm mb-1">
            Your purchase of the following reads is successful
          </p>
          <p className="text-xs text-gray-400 mb-6">Order #{order.order_id?.slice(0, 8).toUpperCase()}</p>

          {/* Items */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-6">
            {(order.items ?? []).map((item) => {
              const book = item.book ?? {};
              return (
                <div key={item.order_item_id} className="text-left">
                  {book.cover_image_url ? (
                    <img src={book.cover_image_url} alt={book.title}
                      className="w-full aspect-[3/4] object-cover rounded-lg mb-2 shadow-sm" />
                  ) : (
                    <div className="w-full aspect-[3/4] bg-gray-100 rounded-lg mb-2 flex items-center justify-center text-4xl">📖</div>
                  )}
                  <p className="text-xs font-semibold text-gray-900 line-clamp-2">{book.title}</p>
                  <p className="text-xs text-gray-500 capitalize mt-0.5">{book.format ?? 'Paperback'}</p>
                  <p className="text-xs font-bold text-gray-800 mt-0.5">{formatPrice(item.unit_price)}</p>
                  {item.estimated_delivery && (
                    <p className="text-xs text-brand-600 mt-0.5">
                      Arrives by {formatShortDate(item.estimated_delivery)}
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          {/* Total */}
          <div className="bg-gray-50 rounded-xl p-4 mb-6 flex justify-between items-center text-sm">
            <span className="text-gray-600">Total paid</span>
            <span className="text-xl font-bold text-gray-900">{formatPrice(order.grand_total?.total_amount)}</span>
          </div>

          {/* CTA */}
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link to="/catalogue" className="btn-primary">
              Continue Shopping →
            </Link>
            <Link to="/orders" className="btn-secondary">
              View My Orders
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
