"use client";

interface MapLazyProps {
  address: string;
}

export default function MapLazy({ address }: MapLazyProps) {
  const query = encodeURIComponent(address);

  return (
    <div className="rounded-2xl overflow-hidden shadow-sm bg-gray-100 dark:bg-gray-700">
      <div className="aspect-video flex items-center justify-center flex-col gap-3 p-8 text-center">
        <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
        <p className="text-gray-600 dark:text-gray-300 font-medium">{address}</p>
        <a
          href={`https://maps.google.com/?q=${query}`}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2 px-5 py-2.5 bg-primary text-white text-sm font-semibold rounded-xl hover:bg-primary/90 transition-colors"
        >
          Google Maps-də aç
        </a>
      </div>
    </div>
  );
}
