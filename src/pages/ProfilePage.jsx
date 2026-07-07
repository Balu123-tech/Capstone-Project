import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { authApi } from '../api';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import ErrorMessage from '../components/ui/ErrorMessage';
import toast from 'react-hot-toast';

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({
    first_name: user?.first_name ?? '',
    last_name:  user?.last_name  ?? '',
    phone:      user?.phone      ?? '',
  });
  const [saving, setSaving] = useState(false);
  const [error,  setError]  = useState('');

  const [cpForm, setCpForm] = useState({ current_password: '', new_password: '' });
  const [cpSaving, setCpSaving] = useState(false);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true); setError('');
    try {
      const { data } = await authApi.updateMe(form);
      updateUser(data);
      toast.success('Profile updated!');
    } catch (err) {
      setError(err?.response?.data?.error?.message ?? 'Could not update profile');
    } finally { setSaving(false); }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setCpSaving(true);
    try {
      await authApi.changePassword(cpForm);
      toast.success('Password changed!');
      setCpForm({ current_password: '', new_password: '' });
    } catch (err) {
      toast.error(err?.response?.data?.error?.message ?? 'Could not change password');
    } finally { setCpSaving(false); }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">My Profile</h1>

      {/* Account info */}
      <div className="card p-6 space-y-1">
        <p className="text-sm text-gray-500">Email</p>
        <p className="font-medium text-gray-900">{user?.email}</p>
        <p className="text-sm text-gray-500 mt-3">Role</p>
        <p className="font-medium text-gray-900 capitalize">{user?.role}</p>
        <p className="text-sm text-gray-500 mt-3">Gift Points</p>
        <p className="font-bold text-xl text-brand-600">{(user?.gift_points ?? 0).toLocaleString()} pts</p>
      </div>

      {/* Edit profile */}
      <div className="card p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Edit Profile</h2>
        <form onSubmit={handleSaveProfile} className="space-y-4">
          <ErrorMessage message={error} />
          <div className="grid grid-cols-2 gap-4">
            <Input label="First Name" required value={form.first_name}
              onChange={(e) => setForm((p) => ({ ...p, first_name: e.target.value }))} />
            <Input label="Last Name" required value={form.last_name}
              onChange={(e) => setForm((p) => ({ ...p, last_name: e.target.value }))} />
          </div>
          <Input label="Phone" type="tel" value={form.phone}
            onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))} />
          <Button type="submit" loading={saving}>Save Changes</Button>
        </form>
      </div>

      {/* Change password */}
      <div className="card p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Change Password</h2>
        <form onSubmit={handleChangePassword} className="space-y-4">
          <Input label="Current Password" type="password" required
            value={cpForm.current_password}
            onChange={(e) => setCpForm((p) => ({ ...p, current_password: e.target.value }))} />
          <Input label="New Password" type="password" required
            value={cpForm.new_password}
            onChange={(e) => setCpForm((p) => ({ ...p, new_password: e.target.value }))}
            hint="Min 8 characters with a number and symbol." />
          <Button type="submit" loading={cpSaving} variant="secondary">Change Password</Button>
        </form>
      </div>
    </div>
  );
}
