'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';

function ErrorPageContent() {
  const searchParams = useSearchParams();
  const status = searchParams.get('status') || '500';
  const message = searchParams.get('message') || 'An unexpected error occurred';

  const getErrorEmoji = (status: string) => {
    switch (status) {
      case '400': return '🚫';
      case '401': return '🔒';
      case '403': return '⛔';
      case '404': return '🔍';
      case '408': return '⏰';
      case '429': return '🚦';
      case '500': return '⚡';
      case '502': return '🌐';
      case '503': return '🔧';
      default: return '❌';
    }
  };

  const getErrorTitle = (status: string) => {
    switch (status) {
      case '400': return 'Bad Request';
      case '401': return 'Unauthorized';
      case '403': return 'Forbidden';
      case '404': return 'Not Found';
      case '408': return 'Request Timeout';
      case '429': return 'Too Many Requests';
      case '500': return 'Internal Server Error';
      case '502': return 'Bad Gateway';
      case '503': return 'Service Unavailable';
      default: return 'Error';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 to-orange-50 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white dark:bg-gray-800 rounded-xl shadow-2xl p-8 text-center">
        <div className="text-6xl mb-4">
          {getErrorEmoji(status)}
        </div>
        
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          {getErrorTitle(status)}
        </h1>
        
        <p className="text-gray-600 dark:text-gray-300 mb-6">
          {decodeURIComponent(message)}
        </p>

        <div className="mb-6 p-4 bg-gray-100 dark:bg-gray-700 rounded-lg text-left">
          <div className="space-y-1 text-sm text-gray-600 dark:text-gray-300">
            <p><strong>Status:</strong> {status}</p>
            <p><strong>Time:</strong> {new Date().toLocaleString()}</p>
          </div>
        </div>

        <div className="space-y-3">
          <button
            onClick={() => window.history.back()}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-6 rounded-lg transition-colors"
          >
            🔄 Try Again
          </button>
          
          <button
            onClick={() => window.location.href = '/'}
            className="w-full bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 font-medium py-3 px-6 rounded-lg transition-colors"
          >
            🏠 Go Home
          </button>
        </div>
      </div>
    </div>
  );
}

export default function ErrorPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center p-4 text-gray-600 dark:text-gray-300">
          Loading…
        </div>
      }
    >
      <ErrorPageContent />
    </Suspense>
  );
}