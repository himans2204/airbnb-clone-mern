import { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/authContext';
import { useApiData } from '../hooks/useApiData';
import BookingItem from '../components/BookingItem';

const smallButton = 'rounded-md border border-sand-300 px-3 py-1 text-sm text-stone-700 hover:bg-sand-100';

function Dashboard() {
  const { user } = useAuth();
  const isHost = user.role === 'host';

  const myBookings = useApiData('/bookings/mine');
  const hostBookings = useApiData('/bookings/host', isHost);
  const myListings = useApiData('/properties/mine', isHost);
  const [actionError, setActionError] = useState('');

  async function handleCancel(id) {
    if (!window.confirm('Cancel this booking?')) return;
    setActionError('');

    try {
      const { data } = await api.patch(`/bookings/${id}/cancel`);
      const markCancelled = (bookings) =>
        bookings.map((booking) => (booking._id === id ? { ...booking, status: data.status } : booking));
      myBookings.setData(markCancelled);
      hostBookings.setData(markCancelled);
    } catch (err) {
      setActionError(err.response?.data?.message || 'Could not cancel the booking.');
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this listing? This cannot be undone.')) return;
    setActionError('');

    try {
      await api.delete(`/properties/${id}`);
      myListings.setData((properties) => properties.filter((property) => property._id !== id));
    } catch (err) {
      setActionError(err.response?.data?.message || 'Could not delete the listing.');
    }
  }

  return (
    <section>
      <h1 className="text-2xl font-bold text-brand-700">Dashboard</h1>
      <p className="mt-2 text-stone-700">Welcome, {user.name}.</p>
      <p className="text-sm text-stone-500">{user.email} · {user.role}</p>

      {actionError && <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{actionError}</p>}

      <div className="mt-8">
        <h2 className="text-xl font-semibold text-stone-800">My bookings</h2>
        {myBookings.loading && <p className="mt-4 text-stone-600">Loading your bookings...</p>}
        {myBookings.error && <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{myBookings.error}</p>}
        {!myBookings.loading && !myBookings.error && myBookings.data.length === 0 && (
          <p className="mt-4 text-stone-600">You have not booked any stays yet.</p>
        )}
        <ul className="mt-4 space-y-3">
          {myBookings.data.map((booking) => (
            <BookingItem key={booking._id} booking={booking} perspective="guest" onCancel={handleCancel} />
          ))}
        </ul>
      </div>

      {isHost && (
        <>
          <div className="mt-10">
            <h2 className="text-xl font-semibold text-stone-800">Bookings on my properties</h2>
            {hostBookings.loading && <p className="mt-4 text-stone-600">Loading bookings...</p>}
            {hostBookings.error && <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{hostBookings.error}</p>}
            {!hostBookings.loading && !hostBookings.error && hostBookings.data.length === 0 && (
              <p className="mt-4 text-stone-600">No one has booked your properties yet.</p>
            )}
            <ul className="mt-4 space-y-3">
              {hostBookings.data.map((booking) => (
                <BookingItem key={booking._id} booking={booking} perspective="host" onCancel={handleCancel} />
              ))}
            </ul>
          </div>

          <div className="mt-10">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-stone-800">My listings</h2>
              <Link
                to="/dashboard/properties/new"
                className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700"
              >
                Add a property
              </Link>
            </div>

            {myListings.loading && <p className="mt-4 text-stone-600">Loading your listings...</p>}
            {myListings.error && <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{myListings.error}</p>}
            {!myListings.loading && !myListings.error && myListings.data.length === 0 && (
              <p className="mt-4 text-stone-600">You have not listed any properties yet.</p>
            )}

            <ul className="mt-4 space-y-3">
              {myListings.data.map((property) => (
                <li
                  key={property._id}
                  className="flex flex-col gap-3 rounded-xl border border-sand-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <p className="font-semibold text-stone-800">{property.title}</p>
                    <p className="text-sm text-stone-500">
                      {property.location} · ₹{property.pricePerNight.toLocaleString('en-IN')} / night
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <Link to={`/properties/${property._id}`} className={smallButton}>View</Link>
                    <Link to={`/dashboard/properties/${property._id}/edit`} className={smallButton}>Edit</Link>
                    <button onClick={() => handleDelete(property._id)} className={smallButton}>Delete</button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </>
      )}
    </section>
  );
}

export default Dashboard;
