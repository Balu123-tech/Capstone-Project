import { Link } from 'react-router-dom';
import { ordersApi } from '../api';
import { useFetch, useMutation } from '../hooks/useFetch';
import { formatPrice, formatDate, orderStatusColor } from '../utils/helpers';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Spinner from '../components/ui/Spinner';
import EmptyState from '../components/ui/EmptyState';
import toast from 'react-hot-toast';

export default function OrdersPage() {
  const { data, loading, error, refetch } = useFetch(() => ordersApi.list({ limit: 20 }), []);
  const { mutate: buyAgain, loading: buying } = useMutation(ordersApi.buyAgain);

  // GET /orders returns PagedResponse { items: [...] }
  const orders = data?.items ?? [];

  if (loading) return <div className="flex justify-center py-20"><Spinner size="lg" /></div>;
  if (error)   return <div className="text-center py-20 text-red-500">{error}</div>;

  if (!orders.length) return (
    <div className="max-w-3xl mx-auto px-4 py-16">
      <EmptyState
        icon="📦"
        title="No orders yet"
        description="Start shopping and your orders will appear here."
        action={<Link to="/catalogue" className="btn-primary">Browse Books</Link>}
      />
    </div>
  );

  const handleBuyAgain = async (orderId) => {
    try {
      const res = await buyAgain(orderId);
      toast.success(res.message ?? 'Items added to cart!');
    } catch (e) { toast.error(e.message); }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">My Orders</h1>

      <div className="space-y-4">
        {orders.map((order) => (
          <div key={order.order_id} className="card p-5">
            <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
              <div>
                <p className="text-xs text-gray-400 font-mono">#{order.order_id?.slice(0, 8).toUpperCase()}</p>
                <p className="text-sm text-gray-500 mt-0.5">Placed {formatDate(order.placed_at)}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className={`badge capitalize ${orderStatusColor(order.status)}`}>{order.status}</span>
                <span className="text-base font-bold text-gray-900">{formatPrice(order.total_amount)}</span>
              </div>
            </div>

            {/* Book thumbnails — only available in full OrderResponse */}
            {order.items?.length > 0 && (
              <div className="flex gap-3 mb-4 overflow-x-auto pb-1">
                {order.items.map((item) => {
                  const book = item.book ?? {};
                  return (
                    <Link key={item.order_item_id ?? item.book?.book_id} to={`/books/${book.book_id}`}>
                      {book.cover_image_url ? (
                        <img src={book.cover_image_url} alt={book.title}
                          className="w-12 h-16 rounded object-cover shrink-0" />
                      ) : (
                        <div className="w-12 h-16 rounded bg-gray-100 flex items-center justify-center text-xl shrink-0">📖</div>
                      )}
                    </Link>
                  );
                })}
              </div>
            )}
            {/* Summary row when no items in list response */}
            {!order.items?.length && order.items_count > 0 && (
              <p className="text-xs text-gray-400 mb-4">{order.items_count} item(s)</p>
            )}

            <div className="flex flex-wrap gap-2">
              <Link to={`/orders/${order.order_id}`} className="btn-secondary text-xs py-1.5 px-3">
                View Details
              </Link>
              <Button
                size="sm"
                variant="secondary"
                loading={buying}
                onClick={() => handleBuyAgain(order.order_id)}
              >
                Buy It Again
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
