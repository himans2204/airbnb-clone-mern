import { useState } from 'react';

const propertyTypes = ['Apartment', 'House', 'Cottage', 'Room', 'Houseboat', 'Villa'];

const fieldNames = ['location', 'checkIn', 'checkOut', 'guests', 'propertyType', 'minPrice', 'maxPrice', 'sort'];

const inputClass =
  'w-full rounded-lg border border-sand-300 bg-white px-3 py-2 text-sm focus:border-brand-500 focus:outline-none';
const labelClass = 'mb-1 block text-xs font-medium text-stone-600';

function getTodayString() {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

function SearchForm({ initialValues, onSearch, onClear }) {
  const [values, setValues] = useState(() => {
    const start = {};
    fieldNames.forEach((name) => {
      start[name] = initialValues[name] || '';
    });
    return start;
  });
  const [error, setError] = useState('');

  function handleChange(event) {
    const { name, value } = event.target;
    setValues({ ...values, [name]: value });
  }

  function handleSubmit(event) {
    event.preventDefault();

    if ((values.checkIn && !values.checkOut) || (!values.checkIn && values.checkOut)) {
      setError('Please choose both a check-in and a check-out date.');
      return;
    }
    if (values.checkIn && values.checkOut && values.checkOut <= values.checkIn) {
      setError('Check-out must be after check-in.');
      return;
    }
    if (values.minPrice && values.maxPrice && Number(values.minPrice) > Number(values.maxPrice)) {
      setError('The minimum price cannot be higher than the maximum price.');
      return;
    }

    setError('');

    const params = {};
    fieldNames.forEach((name) => {
      const value = values[name].trim();
      if (value !== '') {
        params[name] = value;
      }
    });

    onSearch(params);
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-xl border border-sand-200 bg-white p-4">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="lg:col-span-2">
          <label htmlFor="location" className={labelClass}>Where</label>
          <input id="location" name="location" type="text" placeholder="City or state" value={values.location} onChange={handleChange} className={inputClass} />
        </div>

        <div>
          <label htmlFor="checkIn" className={labelClass}>Check-in</label>
          <input id="checkIn" name="checkIn" type="date" min={getTodayString()} value={values.checkIn} onChange={handleChange} className={inputClass} />
        </div>

        <div>
          <label htmlFor="checkOut" className={labelClass}>Check-out</label>
          <input id="checkOut" name="checkOut" type="date" min={values.checkIn || getTodayString()} value={values.checkOut} onChange={handleChange} className={inputClass} />
        </div>

        <div>
          <label htmlFor="guests" className={labelClass}>Guests</label>
          <input id="guests" name="guests" type="number" min="1" placeholder="Any" value={values.guests} onChange={handleChange} className={inputClass} />
        </div>

        <div>
          <label htmlFor="propertyType" className={labelClass}>Property type</label>
          <select id="propertyType" name="propertyType" value={values.propertyType} onChange={handleChange} className={inputClass}>
            <option value="">Any</option>
            {propertyTypes.map((type) => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="minPrice" className={labelClass}>Min price (₹)</label>
          <input id="minPrice" name="minPrice" type="number" min="0" value={values.minPrice} onChange={handleChange} className={inputClass} />
        </div>

        <div>
          <label htmlFor="maxPrice" className={labelClass}>Max price (₹)</label>
          <input id="maxPrice" name="maxPrice" type="number" min="0" value={values.maxPrice} onChange={handleChange} className={inputClass} />
        </div>

        <div>
          <label htmlFor="sort" className={labelClass}>Sort by</label>
          <select id="sort" name="sort" value={values.sort} onChange={handleChange} className={inputClass}>
            <option value="">Newest</option>
            <option value="price_asc">Price: low to high</option>
            <option value="price_desc">Price: high to low</option>
          </select>
        </div>
      </div>

      {error && <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

      <div className="mt-4 flex gap-3">
        <button
          type="submit"
          className="rounded-lg bg-brand-600 px-5 py-2 text-sm font-medium text-white hover:bg-brand-700"
        >
          Search
        </button>
        <button
          type="button"
          onClick={onClear}
          className="rounded-lg border border-sand-300 px-5 py-2 text-sm text-stone-700 hover:bg-sand-100"
        >
          Clear filters
        </button>
      </div>
    </form>
  );
}

export default SearchForm;
