import { Link, useSearchParams } from 'react-router-dom';
import { useFetch } from '../../hooks/useFetch';
import { categoriesApi } from '../../api';

const TOP_CATEGORIES = [
  'Fiction', 'Mystery', 'Science Fiction', 'Fantasy',
  'Biography', 'Self-Help', 'Horror', 'Travel',
  "Cooking", "Children's", 'Young Adult', 'Philosophy',
  'Religion', 'Language Learning',
];

export default function CategorySidebar({ onSelect }) {
  const [searchParams] = useSearchParams();
  const activeCat = searchParams.get('category_id');

  const { data, loading } = useFetch(categoriesApi.list, []);

  // GET /categories returns { categories: [...] }
  const categories = data?.categories ?? [];

  return (
    <aside className="w-48 shrink-0">
      <h2 className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-3">Categories</h2>
      <nav className="flex flex-col gap-0.5">
        <Link
          to="/catalogue"
          className={`px-3 py-1.5 rounded-md text-sm transition-colors ${!activeCat ? 'bg-brand-600 text-white font-medium' : 'text-gray-700 hover:bg-gray-100'}`}
        >
          All Books
        </Link>

        {loading ? (
          <div className="text-xs text-gray-400 px-3 py-2">Loading…</div>
        ) : (
          categories.map((cat) => (
            <Link
              key={cat.category_id}
              to={`/catalogue?category_id=${cat.category_id}`}
              onClick={() => onSelect?.(cat)}
              className={`px-3 py-1.5 rounded-md text-sm transition-colors ${
                activeCat === String(cat.category_id)
                  ? 'bg-brand-600 text-white font-medium'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              {cat.category_name}
            </Link>
          ))
        )}
      </nav>
    </aside>
  );
}
