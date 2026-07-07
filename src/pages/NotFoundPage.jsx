import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] text-center px-4">
      <p className="text-8xl mb-4">📚</p>
      <h1 className="text-4xl font-extrabold text-gray-900 mb-2">404</h1>
      <p className="text-lg text-gray-500 mb-6">Oops! This page doesn't exist.</p>
      <Link to="/" className="btn-primary">Go Back Home</Link>
    </div>
  );
}
