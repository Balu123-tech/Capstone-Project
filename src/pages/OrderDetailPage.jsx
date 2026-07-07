import { useParams, Link } from 'react-router-dom';
import { ordersApi } from '../api';
import { useFetch, useMutation } from '../hooks/useFetch';
import { formatPrice, formatDate, formatShortDate, orderStatusColor } from '../utils/helpers';
import Spinner from '../components/ui/Spinner';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import toast from 'react-hot-toast';

export default function OrderDetailPage() {
  const { orderId } = useParams();
  const { data: order, loading, error, refetch } = useFetch(() => ordersApi.get(orderId), [orderId]);
  const { mutate: cancelOrder, loading: cancelling } = useMutation(() => ordersApi.cancel(orderId));

  if (loading) return <div className="flex justify-center py-20"><Spinner size="lg" /></div>;
  if (error || !order) return (
    <div className="text-center py-20 text-gray-500">
      Order not found. <Link to="/orders" className="text-brand-600 underline">Back to orders</Link>
    </div>
  );

  const handleCancel = async () => {
    if (!window.confirm('Cancel this order?')) return;
    try {
      await cancelOrder();
      toast.success('Order cancelled.');
      refetch();
    } catch (e) { toast.error(e.message); }
  };

  const canCancel = ['pending', 'confirmed'].includes(order.status) &&
    order.cancellation_deadline && new Date(order.cancellation_deadline) > new Date();

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <Link to="/orders" className="text-xs text-brand-600 hover:underline">← My Orders</Link>
          <h1 className="text-2xl font-bold text-gray-900 mt-1">
            Order #{order.order_id?.slice(0, 8).toUpperCase()}
          </h1>
          <p className="text-sm text-gray-500 mt-0.5">Placed on {formatDate(order.placed_at)}</p>
        </div>
        <span className={`badge capitalize text-sm ${orderStatusColor(order.status)}`}>{order.status}</span>
      </div>

      {/* Items */}
      <div className="card p-5 mb-4">
        <h2 className="font-semibold text-gray-900 mb-4">Items</h2>
        <div className="space-y-4">
          {(order.items ?? []).map((item) => {
            const book = item.book ?? {};
            return (
              <div key={item.order_item_id} className="flex gap-4">
                <Link to={`/books/${book.book_id}`} className="shrink-0">
                  {book.cover_image_url ? (
                    <img src={book.cover_image_url} alt={book.title} className="w-14 h-20 object-cover rounded-lg" />
                  ) : (
                    <div className="w-14 h-20 bg-gray-100 rounded-lg flex items-center justify-center text-2xl">📖</div>
                  )}
                </Link>
                <div className="flex-1">
                  <p className="font-medium text-gray-900 text-sm line-clamp-2">{book.title}</p>
                  <p className="text-xs text-gray-400 mt-0.5">Qty: {item.quantity}</p>
                  <p className="text-xs text-gray-400">
                    {item.estimated_delivery && `Estimated delivery: ${formatShortDate(item.estimated_delivery)}`}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-bold text-gray-900 text-sm">{formatPrice(item.unit_price * item.quantity)}</p>
                  <p className="text-xs text-gray-400">{formatPrice(item.unit_price)} each</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Cost breakdown */}
      <div className="card p-5 mb-4">
        <h2 className="font-semibold text-gray-900 mb-3">Price Breakdown</h2>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between text-gray-600">
            <span>Subtotal</span><span>{formatPrice(order.grand_total?.subtotal)}</span>
          </div>
          <div className="flex justify-between text-gray-600">
            <span>Tax (GST 18%)</span><span>{formatPrice(order.grand_total?.tax_amount)}</span>
          </div>
          <div className="flex justify-between text-gray-600">
            <span>Shipping</span>
            <span className={order.grand_total?.shipping_charge === 0 ? 'text-green-600' : ''}>
              {order.grand_total?.shipping_charge === 0 ? 'FREE' : formatPrice(order.grand_total?.shipping_charge)}
            </span>
          </div>
          {(order.grand_total?.discount_amount ?? 0) > 0 && (
            <div className="flex justify-between text-green-600">
              <span>Discount</span><span>−{formatPrice(order.grand_total?.discount_amount)}</span>
            </div>
          )}
          <div className="flex justify-between font-bold text-gray-900 pt-2 border-t border-gray-200 text-base">
            <span>Total</span><span>{formatPrice(order.grand_total?.total_amount)}</span>
          </div>
        </div>
      </div>

      {/* Delivery address */}
      {order.delivery_address && (
        <div className="card p-5 mb-4">
          <h2 className="font-semibold text-gray-900 mb-2">Delivery Address</h2>
          <p className="text-sm text-gray-600">{order.delivery_address.first_name} {order.delivery_address.last_name}</p>
          <p className="text-sm text-gray-500">{order.delivery_address.address_line1}</p>
          <p className="text-sm text-gray-500">
            {order.delivery_address.city}, {order.delivery_address.state} — {order.delivery_address.zip_code}
          </p>
        </div>
      )}

      {/* Actions */}
      {canCancel && (
        <Button variant="danger" onClick={handleCancel} loading={cancelling}>
          Cancel Order
        </Button>
      )}
      {canCancel && (
        <p className="text-xs text-gray-400 mt-2">
          Cancellation window closes: {formatDate(order.cancellation_deadline)}
        </p>
      )}
    </div>
  );
}
