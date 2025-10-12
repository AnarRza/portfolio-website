'use client'

import Link from 'next/link'
import { useEffect } from 'react'

export default function OfflinePage() {
  useEffect(() => {
    const handleOnline = () => {
      console.log('Connection restored!')
      setTimeout(() => {
        window.location.reload()
      }, 1000)
    }

    window.addEventListener('online', handleOnline)

    const interval = setInterval(() => {
      if (navigator.onLine) {
        window.location.reload()
      }
    }, 5000)

    return () => {
      window.removeEventListener('online', handleOnline)
      clearInterval(interval)
    }
  }, [])

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-purple-50 dark:from-gray-900 dark:to-gray-800 px-4">
      <div className="text-center max-w-2xl">

        <div className="mb-8">
          <svg
            className="w-32 h-32 mx-auto text-gray-400 dark:text-gray-600"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M18.364 5.636a9 9 0 010 12.728m0 0l-2.829-2.829m2.829 2.829L21 21M15.536 8.464a5 5 0 010 7.072m0 0l-2.829-2.829m-4.243 2.829a4.978 4.978 0 01-1.414-2.83m-1.414 5.658a9 9 0 01-2.167-9.238m7.824 2.167a1 1 0 111.414 1.414m-1.414-1.414L3 3m8.293 8.293l1.414 1.414"
            />
          </svg>
        </div>

        <h1 className="text-4xl md:text-6xl font-bold text-gray-900 dark:text-white mb-4">
          Offline
        </h1>

        <p className="text-xl md:text-2xl text-gray-600 dark:text-gray-300 mb-8">
          İnternet bağlantınız yoxdur
        </p>

        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8 mb-8">
          <div className="flex items-start gap-4 text-left">
            <div className="flex-shrink-0">
              <svg
                className="w-6 h-6 text-blue-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                Narahat olmayın!
              </h3>
              <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed">
                Bu səhifə cache-də saxlanılıb. İnternet bağlantınız bərpa
                olduqda avtomatik olaraq yeniləyək və bütün xüsusiyyətlərə
                daxil ola biləcəksiniz.
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button
            onClick={() => window.location.reload()}
            className="px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all duration-300 shadow-lg hover:shadow-xl"
          >
            🔄 Yenidən Cəhd Et
          </button>
          <Link
            href="/"
            className="px-8 py-4 border-2 border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-semibold rounded-xl hover:border-gray-400 dark:hover:border-gray-500 hover:bg-gray-50 dark:hover:bg-gray-800 transition-all duration-300"
          >
            🏠 Ana Səhifə
          </Link>
        </div>

        <div className="mt-12 p-6 bg-blue-50 dark:bg-gray-700 rounded-xl">
          <div className="flex items-center justify-center gap-2 text-sm text-gray-600 dark:text-gray-300">
            <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
            <span>Bağlantı yoxlanılır...</span>
          </div>
        </div>

        <div className="mt-8 text-sm text-gray-500 dark:text-gray-400">
          <p>💡 Progressive Web App (PWA) aktiv</p>
          <p className="mt-2">
            Bəzi səhifələr offline rejimdə mövcuddur
          </p>
        </div>
      </div>

      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-200 dark:bg-blue-900 rounded-full filter blur-3xl opacity-20 animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-200 dark:bg-purple-900 rounded-full filter blur-3xl opacity-20 animate-pulse" style={{ animationDelay: '1s' }}></div>
      </div>
    </div>
  )
}

