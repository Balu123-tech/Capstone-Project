import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import ErrorMessage from '../components/ui/ErrorMessage';
import toast from 'react-hot-toast';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate      = useNavigate();
  const [form,     setForm]    = useState({
    first_name: '', last_name: '', email: '', password: '', phone: '',
  });
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState('');

  const set = (key) => (e) => setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register(form);
      toast.success('Account created! Please sign in.');
      navigate('/login', { replace: true });
    } catch (err) {
      setError(err?.response?.data?.error?.message ?? 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <h2 className="text-xl font-bold text-gray-900">Create your account</h2>
        <p className="text-sm text-gray-500 mt-1">
          Already have one?{' '}
          <Link to="/login" className="text-brand-600 font-medium hover:underline">Sign in</Link>
        </p>
      </div>

      <ErrorMessage message={error} />

      <div className="grid grid-cols-2 gap-4">
        <Input label="First Name" required placeholder="Arjun"
          value={form.first_name} onChange={set('first_name')} />
        <Input label="Last Name" required placeholder="Patel"
          value={form.last_name} onChange={set('last_name')} />
      </div>

      <Input label="Email address" type="email" required placeholder="you@example.com"
        autoComplete="email" value={form.email} onChange={set('email')} />

      <Input label="Password" type="password" required placeholder="Min 8 characters"
        autoComplete="new-password" value={form.password} onChange={set('password')}
        hint="Use at least 8 characters with a number and a symbol." />

      <Input label="Phone" type="tel" placeholder="9876543210"
        value={form.phone} onChange={set('phone')} />

      <Button type="submit" className="w-full" loading={loading}>
        Create Account
      </Button>

      <p className="text-xs text-gray-400 text-center">
        By registering you agree to our Terms of Service and Privacy Policy.
      </p>
    </form>
  );
}
