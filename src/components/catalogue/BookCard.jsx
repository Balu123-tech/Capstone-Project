import { Link } from 'react-router-dom';
import { useState } from 'react';
import StarRating from '../ui/StarRating';
import Button from '../ui/Button';
import { formatPrice, formatShortDate } from '../../utils/helpers';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { wishlistApi } from '../../api';
import toast from 'react-hot-toast';

export default function BookCard({ book }) {
  const { isAuthenticated }     = useAuth();
  const { addItem }             = useCart();
  const [adding, setAdding]     = useState(false);
  const [wishlisted, setWishlisted] = useState(false);

  const handleAddToCart = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) { toast.error('Please sign in to add items to cart'); return; }
    setAdding(true);
    try {
      await addItem(book.book_id);
      toast.success('Added to cart!');
    } catch (err) {
      toast.error(err?.response?.data?.error?.message ?? 'Could not add to cart');
    } finally {
      setAdding(false);
    }
  };

  const handleWishlist = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) { toast.error('Please sign in'); return; }
    try {
      if (wishlisted) {
        await wishlistApi.remove(book.book_id);
        setWishlisted(false);
        toast.success('Removed from wishlist');
      } else {
        await wishlistApi.add(book.book_id);
        setWishlisted(true);
        toast.success('Added to wishlist!');
      }
    } catch {
      toast.error('Could not update wishlist');
    }
  };

  const isOutOfStock = book.stock_qty === 0;

  return (
    <Link
      to={`/books/${book.book_id}`}
      className="group flex flex-col card hover:shadow-md transition-shadow overflow-hidden"
    >
      {/* Cover */}
      <div className="relative aspect-[3/4] bg-gray-100 overflow-hidden">
        {book.cover_image_url ? (
          <img
            src={book.cover_image_url}
            alt={book.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            loading="lazy"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
              e.currentTarget.nextElementSibling.style.display = 'flex';
            }}
          />
        ) : null}
        <div
          className="w-full h-full flex items-center justify-center bg-gradient-to-br from-brand-100 to-indigo-100"
          style={{ display: book.cover_image_url ? 'none' : 'flex' }}
        >
          <span className="text-5xl">📖</span>
        </div>

        {/* Wishlist button */}
        <button
          onClick={handleWishlist}
          className="absolute top-2 right-2 p-1.5 rounded-full bg-white/80 backdrop-blur-sm shadow hover:bg-white transition-colors"
        >
          <svg className={`w-4 h-4 ${wishlisted ? 'text-red-500 fill-current' : 'text-gray-400'}`}
            fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
          </svg>
        </button>

        {isOutOfStock && (
          <div className="absolute bottom-0 inset-x-0 bg-red-500/90 text-white text-xs text-center py-1 font-medium">
            Out of Stock
          </div>
        )}
      </div>

      {/* Info */}
      <div className="flex flex-col flex-1 p-3 gap-1.5">
        <p className="text-xs text-gray-500 truncate">{book.primary_author ?? book.authors?.[0]?.full_name ?? ''}</p>
        <h3 className="text-sm font-semibold text-gray-900 line-clamp-2 leading-snug">{book.title}</h3>

        <div className="flex items-center gap-1 mt-0.5">
          <StarRating rating={book.avg_rating ?? 0} />
          <span className="text-xs text-gray-400">({Number(book.avg_rating ?? 0).toFixed(1)})</span>
        </div>

        <div className="mt-auto pt-2 flex items-end justify-between gap-2">
          <div>
            <p className="text-base font-bold text-gray-900">{formatPrice(book.price)}</p>
            {book.estimated_delivery && (
              <p className="text-xs text-gray-400">By {formatShortDate(book.estimated_delivery)}</p>
            )}
          </div>
          <Button
            size="sm"
            onClick={handleAddToCart}
            loading={adding}
            disabled={isOutOfStock}
            className="shrink-0"
          >
            Add
          </Button>
        </div>
      </div>
    </Link>
  );
}
