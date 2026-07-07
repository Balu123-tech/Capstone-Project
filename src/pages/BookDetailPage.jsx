import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { booksApi, reviewsApi, wishlistApi } from '../api';
import { useFetch, useMutation } from '../hooks/useFetch';
import { formatPrice, formatShortDate } from '../utils/helpers';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import StarRating from '../components/ui/StarRating';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import Spinner from '../components/ui/Spinner';
import toast from 'react-hot-toast';

export default function BookDetailPage() {
  const { bookId } = useParams();
  const { isAuthenticated } = useAuth();
  const { addItem } = useCart();

  const { data: book, loading, error } = useFetch(() => booksApi.get(bookId), [bookId]);
  const { data: reviewData, refetch: refetchReviews } = useFetch(
    () => reviewsApi.list(bookId, { limit: 5 }), [bookId]
  );

  const [adding,    setAdding]    = useState(false);
  const [wishlisted, setWishlisted] = useState(false);
  const [reviewRating, setReviewRating] = useState(0);
  const [reviewText,   setReviewText]   = useState('');
  const { mutate: submitReview, loading: submitting } = useMutation(
    (data) => reviewsApi.create(bookId, data)
  );

  if (loading) return <div className="flex justify-center py-20"><Spinner size="lg" /></div>;
  if (error || !book) return (
    <div className="text-center py-20 text-gray-500">
      <p className="text-lg mb-4">Book not found.</p>
      <Link to="/catalogue" className="text-brand-600 underline">← Back to Catalogue</Link>
    </div>
  );

  const handleAddToCart = async () => {
    if (!isAuthenticated) { toast.error('Please sign in'); return; }
    setAdding(true);
    try { await addItem(book.book_id); toast.success('Added to cart!'); }
    catch (e) { toast.error(e?.response?.data?.error?.message ?? 'Could not add'); }
    finally { setAdding(false); }
  };

  const handleWishlist = async () => {
    if (!isAuthenticated) { toast.error('Please sign in'); return; }
    try {
      if (wishlisted) { await wishlistApi.remove(book.book_id); setWishlisted(false); }
      else { await wishlistApi.add(book.book_id); setWishlisted(true); }
    } catch { toast.error('Could not update wishlist'); }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!reviewRating) { toast.error('Please select a rating'); return; }
    try {
      await submitReview({ rating: reviewRating, review_text: reviewText });
      toast.success('Review submitted!');
      setReviewRating(0); setReviewText('');
      refetchReviews();
    } catch (err) { toast.error(err.message); }
  };

  const reviews = reviewData?.reviews ?? [];
  const author  = book.authors?.[0];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

      {/* Breadcrumb */}
      <nav className="text-xs text-gray-400 mb-6 flex gap-1.5 items-center">
        <Link to="/" className="hover:text-brand-600">Home</Link>
        <span>/</span>
        <Link to="/catalogue" className="hover:text-brand-600">Catalogue</Link>
        <span>/</span>
        <span className="text-gray-600">{book.title}</span>
      </nav>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-12">

        {/* Cover */}
        <div className="md:col-span-1">
          <div className="sticky top-24">
            <div className="aspect-[3/4] bg-gray-100 rounded-xl overflow-hidden mb-4 shadow-md">
              {book.cover_image_url ? (
                <img src={book.cover_image_url} alt={book.title} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-7xl bg-gradient-to-br from-brand-100 to-indigo-100">📖</div>
              )}
            </div>

            {/* Action buttons */}
            <div className="flex gap-3">
              <Button
                className="flex-1"
                onClick={handleAddToCart}
                loading={adding}
                disabled={book.stock_qty === 0}
              >
                {book.stock_qty === 0 ? 'Out of Stock' : 'Add to Cart'}
              </Button>
              <Button variant="secondary" onClick={handleWishlist} className="px-3">
                <svg className={`w-5 h-5 ${wishlisted ? 'text-red-500 fill-current' : ''}`}
                  fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
              </Button>
            </div>

            {/* Delivery */}
            {book.estimated_delivery && (
              <p className="text-xs text-gray-500 mt-3 text-center">
                🚚 Estimated delivery by <strong>{formatShortDate(book.estimated_delivery)}</strong>
              </p>
            )}
          </div>
        </div>

        {/* Details */}
        <div className="md:col-span-2 space-y-6">
          <div>
            <div className="flex flex-wrap gap-2 mb-2">
              {book.category && <Badge variant="info">{book.category.category_name}</Badge>}
              <Badge variant="default" className="capitalize">{book.format}</Badge>
              <Badge variant="default" className="capitalize">{book.language}</Badge>
            </div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-1">{book.title}</h1>
            {author && (
              <p className="text-gray-500 text-sm">by <span className="text-brand-600 font-medium">{author.full_name}</span></p>
            )}
          </div>

          {/* Rating */}
          <div className="flex items-center gap-3">
            <StarRating rating={book.avg_rating} size="lg" />
            <span className="text-lg font-semibold text-gray-800">{Number(book.avg_rating ?? 0).toFixed(1)}</span>
            <span className="text-sm text-gray-400">({(book.rating_count ?? 0).toLocaleString()} reviews)</span>
            <span className="text-sm text-gray-400">·</span>
            <span className="text-sm text-gray-400">{(book.copies_sold ?? 0).toLocaleString()} sold</span>
          </div>

          {/* Price */}
          <div>
            <p className="text-3xl font-extrabold text-gray-900">{formatPrice(book.price)}</p>
            <p className="text-xs text-gray-400 mt-0.5">Inclusive of all taxes</p>
          </div>

          {/* Description */}
          <div>
            <h3 className="font-semibold text-gray-900 mb-2">About this book</h3>
            <p className="text-sm text-gray-600 leading-relaxed">{book.description ?? 'No description available.'}</p>
          </div>

          {/* Publisher */}
          {book.publisher && (
            <div className="text-sm text-gray-500">
              <span className="font-medium text-gray-700">Publisher: </span>{book.publisher.publisher_name}
            </div>
          )}

          {/* Author bio */}
          {author?.bio && (
            <div className="bg-gray-50 rounded-xl p-4">
              <div className="flex items-center gap-3 mb-2">
                {author.photo_url ? (
                  <img src={author.photo_url} alt={author.full_name}
                    className="w-10 h-10 rounded-full object-cover" />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-brand-100 flex items-center justify-center text-lg font-bold text-brand-700">
                    {author.full_name?.[0]}
                  </div>
                )}
                <div>
                  <p className="text-sm font-semibold text-gray-900">{author.full_name}</p>
                  <p className="text-xs text-gray-400">Author</p>
                </div>
              </div>
              <p className="text-xs text-gray-600 leading-relaxed line-clamp-4">{author.bio}</p>
            </div>
          )}

          {/* Related reads */}
          {book.related_books?.length > 0 && (
            <div>
              <h3 className="font-semibold text-gray-900 mb-3">Related Reads</h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {book.related_books.slice(0, 4).map((rb) => (
                  <Link key={rb.book_id} to={`/books/${rb.book_id}`} className="card p-3 hover:shadow-md transition-shadow">
                    {rb.cover_image_url ? (
                      <img src={rb.cover_image_url} alt={rb.title} className="w-full aspect-[3/4] object-cover rounded-lg mb-2" />
                    ) : (
                      <div className="w-full aspect-[3/4] bg-gray-100 rounded-lg mb-2 flex items-center justify-center text-3xl">📖</div>
                    )}
                    <p className="text-xs font-semibold text-gray-900 line-clamp-2">{rb.title}</p>
                    <p className="text-xs text-brand-700 font-bold mt-0.5">{formatPrice(rb.price)}</p>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Reviews */}
          <div>
            <h3 className="font-semibold text-gray-900 mb-4">Customer Reviews</h3>

            {/* Submit review */}
            {isAuthenticated && (
              <form onSubmit={handleReviewSubmit} className="bg-gray-50 rounded-xl p-4 mb-6">
                <p className="text-sm font-medium text-gray-700 mb-2">Write a review</p>
                <div className="flex gap-1 mb-3">
                  {[1,2,3,4,5].map((s) => (
                    <button key={s} type="button" onClick={() => setReviewRating(s)}>
                      <svg className={`w-6 h-6 ${s <= reviewRating ? 'text-amber-400' : 'text-gray-200'}`}
                        fill="currentColor" viewBox="0 0 20 20">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                    </button>
                  ))}
                </div>
                <textarea
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  placeholder="Share your thoughts about this book…"
                  rows={3}
                  className="input-field mb-3 resize-none"
                />
                <Button type="submit" loading={submitting} size="sm">Submit Review</Button>
              </form>
            )}

            <div className="space-y-4">
              {reviews.map((rev) => (
                <div key={rev.review_id} className="border-b border-gray-100 pb-4">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-sm font-medium text-gray-800">
                      {rev.user_full_name}
                    </span>
                    <StarRating rating={rev.rating} />
                  </div>
                  <p className="text-sm text-gray-600">{rev.review_text}</p>
                  <p className="text-xs text-gray-400 mt-1">{new Date(rev.created_at).toLocaleDateString('en-IN')}</p>
                </div>
              ))}
              {reviews.length === 0 && (
                <p className="text-sm text-gray-400">No reviews yet. Be the first to review!</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
