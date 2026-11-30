import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { APP_NAME } from '../config';
import api from '../services/api';
import PropertyCard from '../components/PropertyCard';
import SearchForm from '../components/SearchForm';

function Home() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [result, setResult] = useState({ query: null, properties: [], error: '' });

  const queryString = searchParams.toString();
  const hasFilters = queryString !== '';
  const loading = result.query !== queryString;

  useEffect(() => {
    let ignore = false;

    api
      .get('/properties', { params: Object.fromEntries(new URLSearchParams(queryString)) })
      .then(({ data }) => {
        if (!ignore) setResult({ query: queryString, properties: data, error: '' });
      })
      .catch((err) => {
        if (!ignore) {
          const message =
            err.response?.data?.message || 'Could not load the stays. Please check that the server is running.';
          setResult({ query: queryString, properties: [], error: message });
        }
      });

    return () => {
      ignore = true;
    };
  }, [queryString]);

  return (
    <>
      <section className="py-8 text-center">
        <h1 className="text-4xl font-bold text-brand-700">Find a place that feels like home</h1>
        <p className="mt-3 text-stone-600">
          Search stays, book your dates and manage your trips with {APP_NAME}.
        </p>
      </section>

      <SearchForm
        key={queryString}
        initialValues={Object.fromEntries(searchParams)}
        onSearch={(params) => setSearchParams(params)}
        onClear={() => setSearchParams({})}
      />

      <section className="mt-8">
        <h2 className="mb-4 text-xl font-semibold text-stone-800">
          {hasFilters && !loading && !result.error
            ? `${result.properties.length} ${result.properties.length === 1 ? 'stay' : 'stays'} found`
            : 'Available stays'}
        </h2>

        {loading && <p className="text-stone-600">Loading stays...</p>}

        {!loading && result.error && (
          <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{result.error}</p>
        )}

        {!loading && !result.error && result.properties.length === 0 && (
          <p className="text-stone-600">
            {hasFilters ? 'No stays match your search.' : 'No stays have been listed yet.'}
          </p>
        )}

        {!loading && result.properties.length > 0 && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {result.properties.map((property) => (
              <PropertyCard key={property._id} property={property} />
            ))}
          </div>
        )}
      </section>
    </>
  );
}

export default Home;
