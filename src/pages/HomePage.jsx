import { Link } from 'react-router-dom';
import { useFetch } from '../hooks/useFetch';
import { booksApi } from '../api';
import BookCard from '../components/catalogue/BookCard';
import Spinner from '../components/ui/Spinner';
import { useAuth } from '../context/AuthContext';

function BookRow({ title, books, loading }) {
  if (loading) return <div className="flex justify-center py-8"><Spinner /></div>;
  if (!books?.length) return null;
  return (
    <section className="mb-12">
      <h2 className="text-xl font-bold text-gray-900 mb-4">{title}</h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
        {(books.slice(0, 6)).map((book) => <BookCard key={book.book_id} book={book} />)}
      </div>
    </section>
  );
}

export default function HomePage() {
  const { isAuthenticated, user } = useAuth();

  const { data: forYou,      loading: loadForYou }  = useFetch(
    isAuthenticated ? booksApi.forYou : () => Promise.resolve({ data: null }), [isAuthenticated]
  );
  const { data: bestsellers, loading: loadBest }   = useFetch(booksApi.bestsellers, []);
  const { data: newLaunches, loading: loadNew }    = useFetch(booksApi.newLaunches, []);

  const forYouBooks   = forYou?.items   ?? [];
  const bestBooks     = bestsellers?.items ?? [];
  const newBooks      = newLaunches?.items ?? [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

      {/* Hero banner */}
      <div className="relative rounded-2xl overflow-hidden bg-gradient-to-r from-gray-900 via-indigo-950 to-gray-900 mb-12 p-8 md:p-14 text-white">
        <div className="relative z-10 max-w-xl">
          <p className="text-brand-300 text-sm font-semibold mb-2 uppercase tracking-widest">
            {isAuthenticated ? `Welcome back, ${user?.first_name ?? 'Reader'}` : 'Welcome to Book Worm'}
          </p>
          <h1 className="text-3xl md:text-5xl font-extrabold leading-tight mb-4">
            Discover your<br />next great read
          </h1>
          <p className="text-gray-300 text-sm mb-6 leading-relaxed">
            Explore thousands of titles across Fiction, Self-Help, Science, and more.
            Free shipping on orders above ₹500.
          </p>
          <div className="flex gap-3 flex-wrap">
            <Link to="/catalogue" className="btn-primary text-sm px-6">
              Browse Catalogue
            </Link>
            {!isAuthenticated && (
              <Link to="/register" className="btn-secondary bg-transparent border-white text-white hover:bg-white/10 text-sm px-6">
                Join Free
              </Link>
            )}
          </div>
        </div>
        {/* Decorative */}
        <div className="absolute right-8 top-1/2 -translate-y-1/2 text-8xl opacity-20 select-none hidden md:block">
          📚
        </div>
      </div>

      {/* For You (logged in) */}
      {isAuthenticated && (
        <BookRow title="✨ Recommended for You" books={forYouBooks} loading={loadForYou} />
      )}

      {/* Bestsellers */}
      <BookRow title="🔥 Bestsellers this Month" books={bestBooks} loading={loadBest} />

      {/* New Launches */}
      <BookRow title="🆕 New Launches" books={newBooks} loading={loadNew} />

      {/* Category shortcut strip */}
      <section className="mb-12">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Browse by Category</h2>
        <div className="flex flex-wrap gap-3">
          {['Fiction', 'Mystery', 'Self-Help', 'Science Fiction', 'Biography', 'Fantasy', 'Travel', "Children's"].map((cat) => (
            <Link
              key={cat}
              to={`/catalogue?q=${encodeURIComponent(cat)}`}
              className="px-4 py-2 rounded-full border border-gray-200 text-sm text-gray-700 hover:border-brand-500 hover:text-brand-700 hover:bg-brand-50 transition-colors"
            >
              {cat}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
