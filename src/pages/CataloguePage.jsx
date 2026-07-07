import { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { booksApi } from '../api';
import BookGrid from '../components/catalogue/BookGrid';
import CategorySidebar from '../components/catalogue/CategorySidebar';
import FilterBar from '../components/catalogue/FilterBar';
import Button from '../components/ui/Button';

export default function CataloguePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [books,   setBooks]   = useState([]);
  const [total,   setTotal]   = useState(0);
  const [page,    setPage]    = useState(1);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState(null);

  const LIMIT = 20;

  // Build filters fresh from searchParams on every render so the
  // derived values used in the JSX (heading, FilterBar) are always current.
  const currentFilters = {
    q:           searchParams.get('q')           || undefined,
    category_id: searchParams.get('category_id') || undefined,
    format:      searchParams.get('format')      || undefined,
    language:    searchParams.get('language')    || undefined,
    min_price:   searchParams.get('min_price')   || undefined,
    max_price:   searchParams.get('max_price')   || undefined,
    sort:        searchParams.get('sort')        || undefined,
  };

  const fetchBooks = useCallback(async (pg = 1) => {
    // Read searchParams inside the callback so we never capture a stale
    // currentFilters closure from a previous render.
    const filters = {
      q:           searchParams.get('q')           || undefined,
      category_id: searchParams.get('category_id') || undefined,
      format:      searchParams.get('format')      || undefined,
      language:    searchParams.get('language')    || undefined,
      min_price:   searchParams.get('min_price')   || undefined,
      max_price:   searchParams.get('max_price')   || undefined,
      sort:        searchParams.get('sort')        || undefined,
    };
    setLoading(true);
    setError(null);
    try {
      const { data } = await booksApi.list({ ...filters, page: pg, limit: LIMIT });
      const newBooks = data.items ?? [];
      setTotal(data.total ?? 0);
      if (pg === 1) setBooks(newBooks);
      else setBooks((prev) => [...prev, ...newBooks]);
      setPage(pg);
    } catch {
      setError('Failed to load books. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [searchParams]);

  useEffect(() => { fetchBooks(1); }, [fetchBooks]);

  const handleFilterChange = (updates) => {
    const next = new URLSearchParams(searchParams);
    if (updates === null) {
      setSearchParams(new URLSearchParams());
    } else {
      Object.entries(updates).forEach(([k, v]) => {
        if (v != null && v !== '') next.set(k, v);
        else next.delete(k);
      });
      next.set('page', '1');
      setSearchParams(next);
    }
  };

  const hasMore = books.length < total;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex gap-8">
        {/* Sidebar */}
        <div className="hidden lg:block">
          <CategorySidebar />
        </div>

        {/* Main content */}
        <div className="flex-1 min-w-0">
          {/* Search heading */}
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                {currentFilters.q ? `Results for "${currentFilters.q}"` : 'All Books'}
              </h1>
              {total > 0 && (
                <p className="text-sm text-gray-500 mt-0.5">{total.toLocaleString()} titles</p>
              )}
            </div>
          </div>

          {/* Filters */}
          <div className="mb-6">
            <FilterBar filters={currentFilters} onChange={handleFilterChange} />
          </div>

          {/* Grid */}
          <BookGrid books={books} loading={loading && page === 1} error={error} />

          {/* Load more */}
          {hasMore && !loading && (
            <div className="flex justify-center mt-8">
              <Button variant="secondary" onClick={() => fetchBooks(page + 1)}>
                Load more
              </Button>
            </div>
          )}
          {loading && page > 1 && (
            <div className="flex justify-center mt-6">
              <div className="animate-spin h-6 w-6 border-2 border-brand-600 border-t-transparent rounded-full" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
