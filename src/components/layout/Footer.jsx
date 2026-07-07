import { Link } from 'react-router-dom';

const CATEGORIES = [
  'Fiction', 'Mystery', 'Science Fiction', 'Fantasy', 'Biography',
  'Self-Help', 'Horror', 'Travel', 'Cooking', "Children's", 'Young Adult',
  'Philosophy', 'Religion', 'Language Learning',
];

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-400 mt-16">
      <div className="max-w-7xl mx-auto px-4 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">

        {/* Brand */}
        <div>
          <h3 className="text-white font-bold text-lg mb-3">📚 Book Worm</h3>
          <p className="text-sm leading-relaxed">
            Your personalised online bookstore. Discover, explore, and own
            the books that matter to you.
          </p>
        </div>

        {/* Browse */}
        <div>
          <h4 className="text-white font-semibold mb-3">Browse</h4>
          <ul className="space-y-1.5 text-sm">
            {CATEGORIES.slice(0, 7).map((c) => (
              <li key={c}>
                <Link
                  to={`/catalogue?q=${encodeURIComponent(c)}`}
                  className="hover:text-white transition-colors"
                >{c}</Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Account */}
        <div>
          <h4 className="text-white font-semibold mb-3">Account</h4>
          <ul className="space-y-1.5 text-sm">
            <li><Link to="/login"    className="hover:text-white transition-colors">Sign In</Link></li>
            <li><Link to="/register" className="hover:text-white transition-colors">Register</Link></li>
            <li><Link to="/orders"   className="hover:text-white transition-colors">My Orders</Link></li>
            <li><Link to="/wishlist" className="hover:text-white transition-colors">My Wishlist</Link></li>
            <li><Link to="/profile"  className="hover:text-white transition-colors">Profile</Link></li>
          </ul>
        </div>

        {/* Policies */}
        <div>
          <h4 className="text-white font-semibold mb-3">Help</h4>
          <ul className="space-y-1.5 text-sm">
            <li><span className="hover:text-white transition-colors cursor-pointer">Shipping Policy</span></li>
            <li><span className="hover:text-white transition-colors cursor-pointer">Returns & Refunds</span></li>
            <li><span className="hover:text-white transition-colors cursor-pointer">Privacy Policy</span></li>
            <li><span className="hover:text-white transition-colors cursor-pointer">Terms of Service</span></li>
            <li><span className="hover:text-white transition-colors cursor-pointer">Contact Us</span></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-gray-800 py-4 text-center text-xs text-gray-600">
        © {new Date().getFullYear()} Book Worm · All rights reserved · Prices in ₹ INR
      </div>
    </footer>
  );
}
