import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/authContext';

const DAY_IN_MS = 24 * 60 * 60 * 1000;

const inputClass =
  'w-full rounded-lg border border-sand-300 bg-white px-3 py-2 text-sm focus:border-brand-500 focus:outline-none';
const labelClass = 'mb-1 block text-xs font-medium text-stone-600';

function getTodayString() {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

function BookingBox({ property }) {
  const { user } = useAuth();
  const location = useLocation();

  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [guests, setGuests] = useState('1');
  const [error, setError] = useState('');
  const [booked, setBooked] = useState(false);
  const [loading, setLoading] = useState(false);

  const nights = checkIn && checkOut ? Math.round((new Date(checkOut) - new Date(checkIn)) / DAY_IN_MS) : 0;
  const total = nights > 0 ? nights * property.pricePerNight : 0;

  if (!user) {
    return (
      <div className="mt-6 rounded-xl border border-sand-200 bg-white p-4">
        <p className="text-stone-700">Log in to book this stay.</p>
        <Link
          to="/login"
          state={{ from: location.pathname }}
          className="mt-3 inline-block rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700"
        >
          Log in
        </Link>
      </div>
    );
  }

  if (property.host && user.id === property.host._id) {
    return (
      <div className="mt-6 rounded-xl border border-sand-200 bg-white p-4 text-stone-700">
        This is your property. Guests can book it from here.
      </div>
    );
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setBooked(false);

    if (nights < 1) {
      setError('Check-out must be after check-in.');
      return;
    }

    setLoading(true);

    try {
      await api.post('/bookings', {
        propertyId: property._id,
        checkIn,
        checkOut,
        guests: Number(guests),
      });
      setBooked(true);
      setCheckIn('');
      setCheckOut('');
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6 rounded-xl border border-sand-200 bg-white p-4">
      <h2 className="text-lg font-semibold text-stone-800">Book this stay</h2>

      <div className="mt-3 grid gap-3 sm:grid-cols-3">
        <div>
          <label htmlFor="bookCheckIn" className={labelClass}>Check-in</label>
          <input id="bookCheckIn" type="date" required min={getTodayString()} value={checkIn} onChange={(event) => setCheckIn(event.target.value)} className={inputClass} />
        </div>

        <div>
          <label htmlFor="bookCheckOut" className={labelClass}>Check-out</label>
          <input id="bookCheckOut" type="date" required min={checkIn || getTodayString()} value={checkOut} onChange={(event) => setCheckOut(event.target.value)} className={inputClass} />
        </div>

        <div>
          <label htmlFor="bookGuests" className={labelClass}>Guests (up to {property.maxGuests})</label>
          <input id="bookGuests" type="number" required min="1" max={property.maxGuests} value={guests} onChange={(event) => setGuests(event.target.value)} className={inputClass} />
        </div>
      </div>

      {nights > 0 && (
        <p className="mt-4 text-stone-700">
          {nights} {nights === 1 ? 'night' : 'nights'} × ₹{property.pricePerNight.toLocaleString('en-IN')} ={' '}
          <span className="font-bold text-brand-700">₹{total.toLocaleString('en-IN')}</span>
        </p>
      )}

      {error && <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

      {booked && (
        <p className="mt-3 rounded-lg bg-brand-50 px-3 py-2 text-sm text-brand-700">
          Your booking is confirmed. <Link to="/dashboard" className="underline">See my bookings</Link>
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="mt-4 w-full rounded-lg bg-brand-600 px-4 py-2 font-medium text-white hover:bg-brand-700 disabled:opacity-60"
      >
        {loading ? 'Booking...' : 'Book now'}
      </button>
    </form>
  );
}

export default BookingBox;
