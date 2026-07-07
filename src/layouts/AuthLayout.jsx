import { Outlet } from 'react-router-dom';

export default function AuthLayout() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-brand-50 to-indigo-50 p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-brand-700">📚 Book Worm</h1>
          <p className="text-sm text-gray-500 mt-1">Your personalised bookstore</p>
        </div>
        <div className="card p-8 shadow-md">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
