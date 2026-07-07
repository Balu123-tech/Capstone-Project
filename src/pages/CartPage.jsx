import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { formatPrice } from '../utils/helpers';
import Button from '../components/ui/Button';
import Spinner from '../components/ui/Spinner';
import EmptyState from '../components/ui/EmptyState';
import toast from 'react-hot-toast';

export default function CartPage() {
  const { cart, loading, updateItem, removeItem } = useCart();
  const navigate = useNavigate();

  if (loading) return <div className="flex justify-center py-20"><Spinner size="lg" /></div>;

  const items = cart?.items ?? [];
  const subtotal = cart?.cart_subtotal ?? 0;
  const TAX_RATE = 0.18;
  const SHIP_THRESHOLD = 500;
  const tax = subtotal * TAX_RATE;
  const shipping = subtotal >= SHIP_THRESHOLD ? 0 : 49;
  const total = subtotal + tax + shipping;

  if (!items.length) return (
    <div className="max-w-3xl mx-auto px-4 py-16">
      <EmptyState
        icon="🛒"
        title="Your cart is empty"
        description="Browse the catalogue and add books you love."
        action={<Link to="/catalogue" className="btn-primary">Browse Books</Link>}
      />
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Shopping Cart ({items.length} items)</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

        {/* Items */}
        <div className="lg:col-span-2 space-y-4">
          {items.map((item) => {
            const book = item.book ?? {};
            return (
              <div key={item.cart_item_id} className="card p-4 flex gap-4">
                {/* Cover */}
                <Link to={`/books/${book.book_id}`} className="shrink-0">
                  {book.cover_image_url ? (
                    <img src={book.cover_image_url} alt={book.title}
                      className="w-20 h-28 object-cover rounded-lg" />
                  ) : (
                    <div className="w-20 h-28 bg-gray-100 rounded-lg flex items-center justify-center text-3xl">📖</div>
                  )}
                </Link>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <Link to={`/books/${book.book_id}`}>
                    <h3 className="font-semibold text-gray-900 hover:text-brand-600 transition-colors line-clamp-2">
                      {book.title}
                    </h3>
                  </Link>
                  <p className="text-xs text-gray-400 capitalize mt-0.5">{book.format}</p>
                  <p className="text-base font-bold text-gray-900 mt-2">{formatPrice(item.unit_price)}</p>

                  <div className="flex items-center gap-3 mt-3">
                    {/* Quantity stepper */}
                    <div className="flex items-center border border-gray-300 rounded-lg overflow-hidden">
                      <button
                        className="px-3 py-1.5 text-gray-600 hover:bg-gray-100 transition-colors"
                        onClick={() => {
                          if (item.quantity > 1) updateItem(item.cart_item_id, item.quantity - 1);
                          else { removeItem(item.cart_item_id); toast.success('Item removed'); }
                        }}
                      >−</button>
                      <span className="px-4 py-1.5 text-sm font-semibold border-x border-gray-300">{item.quantity}</span>
                      <button
                        className="px-3 py-1.5 text-gray-600 hover:bg-gray-100 transition-colors"
                        onClick={() => updateItem(item.cart_item_id, item.quantity + 1)}
                        disabled={item.quantity >= (book.stock_qty ?? 99)}
                      >+</button>
                    </div>

                    <button
                      onClick={() => { removeItem(item.cart_item_id); toast.success('Item removed'); }}
                      className="text-xs text-red-500 hover:text-red-700 transition-colors"
                    >
                      Remove
                    </button>
                  </div>
                </div>

                {/* Subtotal */}
                <div className="text-right shrink-0">
                  <p className="font-bold text-gray-900">{formatPrice(item.subtotal)}</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Summary */}
        <div className="lg:col-span-1">
          <div className="card p-5 sticky top-24">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Order Summary</h2>

            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal ({items.length} items)</span>
                <span className="font-medium">{formatPrice(subtotal)}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>GST (18%)</span>
                <span className="font-medium">{formatPrice(tax)}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Shipping</span>
                <span className={`font-medium ${shipping === 0 ? 'text-green-600' : ''}`}>
                  {shipping === 0 ? 'FREE' : formatPrice(shipping)}
                </span>
              </div>
              {subtotal < SHIP_THRESHOLD && (
                <p className="text-xs text-green-600">
                  Add {formatPrice(SHIP_THRESHOLD - subtotal)} more for free shipping!
                </p>
              )}
            </div>

            <div className="border-t border-gray-200 mt-4 pt-4 flex justify-between">
              <span className="font-bold text-gray-900">Total</span>
              <span className="font-bold text-xl text-gray-900">{formatPrice(total)}</span>
            </div>

            <Button className="w-full mt-5" onClick={() => navigate('/checkout')}>
              Proceed to Checkout →
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
