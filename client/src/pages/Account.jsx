import { useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/authContext';

const inputClass =
  'w-full rounded-lg border border-sand-300 bg-white px-3 py-2 focus:border-brand-500 focus:outline-none';
const labelClass = 'mb-1 block text-sm font-medium text-stone-700';
const buttonClass =
  'rounded-lg bg-brand-600 px-5 py-2 font-medium text-white hover:bg-brand-700 disabled:opacity-60';

function Message({ message }) {
  if (!message.text) return null;

  const style = message.type === 'success' ? 'bg-brand-50 text-brand-700' : 'bg-red-50 text-red-700';

  return <p className={`rounded-lg px-3 py-2 text-sm ${style}`}>{message.text}</p>;
}

function Account() {
  const { user, updateUser } = useAuth();

  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [profileMessage, setProfileMessage] = useState({ type: '', text: '' });
  const [profileLoading, setProfileLoading] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordMessage, setPasswordMessage] = useState({ type: '', text: '' });
  const [passwordLoading, setPasswordLoading] = useState(false);

  async function handleProfileSubmit(event) {
    event.preventDefault();
    setProfileMessage({ type: '', text: '' });
    setProfileLoading(true);

    try {
      const { data } = await api.put('/auth/me', { name, email });
      updateUser(data);
      setName(data.name);
      setEmail(data.email);
      setProfileMessage({ type: 'success', text: 'Your details were updated.' });
    } catch (err) {
      setProfileMessage({
        type: 'error',
        text: err.response?.data?.message || 'Something went wrong. Please try again.',
      });
    } finally {
      setProfileLoading(false);
    }
  }

  async function handlePasswordSubmit(event) {
    event.preventDefault();
    setPasswordMessage({ type: '', text: '' });

    if (newPassword.length < 6) {
      setPasswordMessage({ type: 'error', text: 'The new password must be at least 6 characters.' });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordMessage({ type: 'error', text: 'The new passwords do not match.' });
      return;
    }

    setPasswordLoading(true);

    try {
      await api.put('/auth/password', { currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setPasswordMessage({ type: 'success', text: 'Your password was changed.' });
    } catch (err) {
      setPasswordMessage({
        type: 'error',
        text: err.response?.data?.message || 'Something went wrong. Please try again.',
      });
    } finally {
      setPasswordLoading(false);
    }
  }

  return (
    <section className="mx-auto max-w-xl space-y-8">
      <div className="rounded-xl border border-sand-200 bg-white p-6">
        <h1 className="text-2xl font-bold text-brand-700">Account</h1>
        <p className="mt-1 text-sm text-stone-500">Account type: {user.role}</p>

        <form onSubmit={handleProfileSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="accountName" className={labelClass}>Name</label>
            <input id="accountName" type="text" required value={name} onChange={(event) => setName(event.target.value)} className={inputClass} />
          </div>

          <div>
            <label htmlFor="accountEmail" className={labelClass}>Email</label>
            <input id="accountEmail" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} className={inputClass} />
          </div>

          <Message message={profileMessage} />

          <button type="submit" disabled={profileLoading} className={buttonClass}>
            {profileLoading ? 'Saving...' : 'Save details'}
          </button>
        </form>
      </div>

      <div className="rounded-xl border border-sand-200 bg-white p-6">
        <h2 className="text-xl font-semibold text-stone-800">Change password</h2>

        <form onSubmit={handlePasswordSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="currentPassword" className={labelClass}>Current password</label>
            <input id="currentPassword" type="password" required value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} className={inputClass} />
          </div>

          <div>
            <label htmlFor="newPassword" className={labelClass}>New password</label>
            <input id="newPassword" type="password" required value={newPassword} onChange={(event) => setNewPassword(event.target.value)} className={inputClass} />
          </div>

          <div>
            <label htmlFor="confirmPassword" className={labelClass}>Repeat the new password</label>
            <input id="confirmPassword" type="password" required value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} className={inputClass} />
          </div>

          <Message message={passwordMessage} />

          <button type="submit" disabled={passwordLoading} className={buttonClass}>
            {passwordLoading ? 'Saving...' : 'Change password'}
          </button>
        </form>
      </div>
    </section>
  );
}

export default Account;
