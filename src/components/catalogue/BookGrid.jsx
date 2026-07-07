import BookCard from './BookCard';
import Spinner from '../ui/Spinner';
import EmptyState from '../ui/EmptyState';

export default function BookGrid({ books, loading, error }) {
  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Spinner size="lg" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-16 text-red-500 text-sm">{error}</div>
    );
  }

  if (!books?.length) {
    return (
      <EmptyState
        icon="📭"
        title="No books found"
        description="Try adjusting your search or filter criteria."
      />
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
      {books.map((book) => (
        <BookCard key={book.book_id} book={book} />
      ))}
    </div>
  );
}
