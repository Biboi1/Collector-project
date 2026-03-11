'use client';

import { signIn } from 'next-auth/react';
import { useState } from 'react';

export default function SignInPage() {
  const [loading, setLoading] = useState<string | null>(null);

  const handleSignIn = async (provider: string) => {
    setLoading(provider);
    await signIn(provider, { callbackUrl: '/' });
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-12 px-4 flex items-center justify-center">
      <div className="max-w-md w-full">
        <div className="bg-white rounded-xl shadow-xl p-8">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-800 mb-2">Connexion</h1>
            <p className="text-gray-500">Choisissez votre méthode de connexion</p>
          </div>

          <div className="space-y-4">
            {/* Keycloak Button */}
            <button
              onClick={() => handleSignIn('keycloak')}
              disabled={loading !== null}
              className={`w-full p-4 rounded-xl border-2 transition-all flex items-center gap-4
                ${loading === 'keycloak'
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-200 hover:border-blue-300 hover:bg-blue-50'
                } ${loading !== null && loading !== 'keycloak' ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
            >
              <div className="w-14 h-14 flex items-center justify-center bg-gray-100 rounded-xl">
                <svg viewBox="0 0 512 512" className="w-8 h-8">
                  <path fill="#4D4D4D" d="M256 0C114.6 0 0 114.6 0 256s114.6 256 256 256 256-114.6 256-256S397.4 0 256 0zm0 472c-119.3 0-216-96.7-216-216S136.7 40 256 40s216 96.7 216 216-96.7 216-216 216z"/>
                  <path fill="#4D4D4D" d="M368 176H256l-48 80 48 80h112l-48-80z"/>
                </svg>
              </div>
              <div className="flex-1 text-left">
                <div className="font-semibold text-gray-800 text-lg">
                  {loading === 'keycloak' ? 'Redirection...' : 'Continuer avec Keycloak'}
                </div>
                <div className="text-sm text-gray-500">
                  Authentification open source
                </div>
              </div>
              {loading === 'keycloak' && (
                <svg className="animate-spin w-6 h-6 text-blue-500" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.4 0 0 5.4 0 12h4z"/>
                </svg>
              )}
            </button>

            {/* Auth0 Button */}
            <button
              onClick={() => handleSignIn('auth0')}
              disabled={loading !== null}
              className={`w-full p-4 rounded-xl border-2 transition-all flex items-center gap-4
                ${loading === 'auth0'
                  ? 'border-orange-500 bg-orange-50'
                  : 'border-gray-200 hover:border-orange-300 hover:bg-orange-50'
                } ${loading !== null && loading !== 'auth0' ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
            >
              <div className="w-14 h-14 flex items-center justify-center bg-gray-100 rounded-xl">
                <svg viewBox="0 0 60 70" className="w-8 h-10">
                  <path fill="#EB5424" d="M55.4 40.2L47.5 15.5c-1.5-4.7-5-8.6-9.4-10.7L30 .5l-8.1 4.3c-4.4 2.1-7.9 6-9.4 10.7l-7.9 24.7c-1.5 4.7-.5 9.9 2.6 13.7l8.1 10c3.1 3.8 7.6 6 12.4 6h4.6c4.8 0 9.3-2.2 12.4-6l8.1-10c3.1-3.8 4.1-9 2.6-13.7zM30 50.5c-8.3 0-15-6.7-15-15s6.7-15 15-15 15 6.7 15 15-6.7 15-15 15z"/>
                </svg>
              </div>
              <div className="flex-1 text-left">
                <div className="font-semibold text-gray-800 text-lg">
                  {loading === 'auth0' ? 'Redirection...' : 'Continuer avec Auth0'}
                </div>
                <div className="text-sm text-gray-500">
                  Authentification cloud
                </div>
              </div>
              {loading === 'auth0' && (
                <svg className="animate-spin w-6 h-6 text-orange-500" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.4 0 0 5.4 0 12h4z"/>
                </svg>
              )}
            </button>
          </div>

          <div className="mt-8 pt-6 border-t border-gray-200">
            <p className="text-center text-sm text-gray-500">
              En vous connectant, vous acceptez nos{' '}
              <a href="#" className="text-blue-600 hover:underline">conditions d&apos;utilisation</a>
              {' '}et notre{' '}
              <a href="#" className="text-blue-600 hover:underline">politique de confidentialité</a>.
            </p>
          </div>
        </div>

        {/* Dev info */}
        <div className="mt-6 p-4 bg-white/50 backdrop-blur rounded-lg">
          <h3 className="font-semibold text-gray-700 mb-2">Providers configurés</h3>
          <ul className="text-sm text-gray-600 space-y-1">
            <li className="flex items-center gap-2">
              <span className="w-2 h-2 bg-green-500 rounded-full"></span>
              Keycloak - http://localhost:8081
            </li>
            <li className="flex items-center gap-2">
              <span className="w-2 h-2 bg-green-500 rounded-full"></span>
              Auth0 - dev-aba4jc5p2rqr4kfg.us.auth0.com
            </li>
          </ul>
        </div>
      </div>
    </main>
  );
}
