import { Link } from 'react-router-dom';
import { wishlistApi } from '../api';
import { useFetch } from '../hooks/useFetch';
import { formatPrice } from '../utils/helpers';
import StarRating from '../components/ui/StarRating';
import Button from '../components/ui/Button';
import Spinner from '../components/ui/Spinner';
import EmptyState from '../components/ui/EmptyState';
import { useCart } from '../context/CartContext';
import toast from 'react-hot-toast';
import { useState } from 'react';

export default function WishlistPage() {
  const { data, loading, error, refetch } = useFetch(wishlistApi.get, []);
  const { addItem } = useCart();
  const [removing, setRemoving] = useState(null);

  // GET /users/me/wishlist returns PagedResponse { items: [...] }
  const wishlist = data?.items ?? [];

  if (loading) return <div className="flex justify-center py-20"><Spinner size="lg" /></div>;
  if (error)   return <div className="text-center py-16 text-red-500">{error}</div>;

  const handleRemove = async (bookId) => {
    setRemoving(bookId);
    try {
      await wishlistApi.remove(bookId);
      toast.success('Removed from wishlist');
      refetch();
    } catch { toast.error('Could not remove item'); }
    finally { setRemoving(null); }
  };

  const handleAddToCart = async (bookId) => {
    try {
      await addItem(bookId);
      toast.success('Added to cart!');
    } catch (e) { toast.error(e?.response?.data?.error?.message ?? 'Could not add to cart'); }
  };

  if (!wishlist.length) return (
    <div className="max-w-3xl mx-auto px-4 py-16">
      <EmptyState
        icon="💝"
        title="Your wishlist is empty"
        description="Save books you love for later."
        action={<Link to="/catalogue" className="btn-primary">Browse Books</Link>}
      />
    </div>
  );

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">My Wishlist ({wishlist.length})</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {wishlist.map((item) => (
          <div key={item.wishlist_id} className="card p-4 flex gap-4">
            <Link to={`/books/${item.book_id}`} className="shrink-0">
              {item.cover_image_url ? (
                <img src={item.cover_image_url} alt={item.title}
                  className="w-16 h-22 object-cover rounded-lg" />
              ) : (
                <div className="w-16 h-22 bg-gray-100 rounded-lg flex items-center justify-center text-3xl">📖</div>
              )}
            </Link>

            <div className="flex-1 min-w-0 flex flex-col gap-1">
              <Link to={`/books/${item.book_id}`}>
                <h3 className="text-sm font-semibold text-gray-900 hover:text-brand-600 line-clamp-2 transition-colors">
                  {item.title}
                </h3>
              </Link>
              <StarRating rating={item.avg_rating ?? 0} showValue />
              <p className="text-base font-bold text-gray-900">{formatPrice(item.price)}</p>

              <div className="flex gap-2 mt-auto pt-2">
                <Button size="sm" className="flex-1" onClick={() => handleAddToCart(item.book_id)}>
                  Add to Cart
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-red-500 hover:bg-red-50"
                  loading={removing === item.book_id}
                  onClick={() => handleRemove(item.book_id)}
                >
                  Remove
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
