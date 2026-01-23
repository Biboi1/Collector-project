'use client';

import Link from 'next/link';

export default function CancelPage() {
  return (
    <main className="min-h-screen bg-gray-100 flex items-center justify-center px-4">
      <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8 text-center">
        {/* Icône d'annulation */}
        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <svg
            className="w-8 h-8 text-red-600"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </div>

        <h1 className="text-2xl font-bold text-gray-800 mb-2">
          Paiement annule
        </h1>

        <p className="text-gray-600 mb-6">
          Votre paiement a ete annule.
          Aucun montant n&apos;a ete debite.
        </p>

        <div className="space-y-3">
          <Link
            href="/payment"
            className="block w-full bg-blue-600 text-white py-3 px-4 rounded-md font-semibold hover:bg-blue-700 transition-colors"
          >
            Reessayer le paiement
          </Link>

          <Link
            href="/"
            className="block w-full bg-gray-200 text-gray-800 py-3 px-4 rounded-md font-semibold hover:bg-gray-300 transition-colors"
          >
            Retour au catalogue
          </Link>
        </div>
      </div>
    </main>
  );
}
