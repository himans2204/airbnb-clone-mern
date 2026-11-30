import { Link } from 'react-router-dom';

function formatDate(value) {
  return new Date(value).toLocaleDateString('en-IN', {
    timeZone: 'UTC',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function BookingItem({ booking, perspective, onCancel }) {
  const { property, guest } = booking;

  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  const canCancel = booking.status === 'confirmed' && new Date(booking.checkOut) >= today;

  const badgeClass =
    booking.status === 'confirmed' ? 'bg-brand-100 text-brand-700' : 'bg-stone-200 text-stone-600';

  return (
    <li className="flex flex-col gap-3 rounded-xl border border-sand-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="font-semibold text-stone-800">
          {property ? (
            <Link to={`/properties/${property._id}`} className="hover:underline">{property.title}</Link>
          ) : (
            'Property removed'
          )}
        </p>
        {property && <p className="text-sm text-stone-500">{property.location}</p>}
        {perspective === 'host' && guest && (
          <p className="text-sm text-stone-600">Guest: {guest.name} ({guest.email})</p>
        )}
        <p className="text-sm text-stone-600">
          {formatDate(booking.checkIn)} to {formatDate(booking.checkOut)} · {booking.guests}{' '}
          {booking.guests === 1 ? 'guest' : 'guests'} · ₹{booking.totalPrice.toLocaleString('en-IN')}
        </p>
      </div>

      <div className="flex items-center gap-3">
        <span className={`rounded-full px-3 py-1 text-xs font-medium ${badgeClass}`}>{booking.status}</span>
        {canCancel && (
          <button
            onClick={() => onCancel(booking._id)}
            className="rounded-md border border-sand-300 px-3 py-1 text-sm text-stone-700 hover:bg-sand-100"
          >
            Cancel
          </button>
        )}
      </div>
    </li>
  );
}

export default BookingItem;
