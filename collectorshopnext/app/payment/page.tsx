'use client';

import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';

interface PaymentProvider {
  name: string;
  displayName: string;
  configured: boolean;
}

export default function PaymentPage() {
  const searchParams = useSearchParams();
  const [providers, setProviders] = useState<PaymentProvider[]>([]);
  const [selectedProvider, setSelectedProvider] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Get item details from URL params or use defaults
  const [itemName, setItemName] = useState(searchParams.get('name') || 'Article Collector');
  const [price, setPrice] = useState(parseFloat(searchParams.get('price') || '49.99'));

  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';

  useEffect(() => {
    fetchProviders();
  }, []);

  const fetchProviders = async () => {
    try {
      const response = await fetch(`${API_URL}/api/payment/providers`);
      const data = await response.json();
      if (data.success) {
        setProviders(data.providers);
        const firstConfigured = data.providers.find((p: PaymentProvider) => p.configured);
        if (firstConfigured) {
          setSelectedProvider(firstConfigured.name);
        }
      }
    } catch {
      setError('Impossible de charger les providers de paiement');
    }
  };

  const handlePayment = async () => {
    if (!selectedProvider) {
      setError('Veuillez sélectionner un moyen de paiement');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_URL}/api/payment/checkout/${selectedProvider}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          itemName,
          price: Math.round(price * 100),
          quantity: 1,
          successUrl: `${window.location.origin}/payment/success`,
          cancelUrl: `${window.location.origin}/payment/cancel`,
        }),
      });

      const data = await response.json();

      if (data.success && data.url) {
        window.location.href = data.url;
      } else {
        setError(data.error || 'Erreur lors de la création du paiement');
      }
    } catch {
      setError('Impossible de contacter le serveur de paiement');
    } finally {
      setLoading(false);
    }
  };

  const commission = (price * 0.05).toFixed(2);
  const vendorAmount = (price * 0.95).toFixed(2);

  return (
    <main className="min-h-screen bg-gray-100 py-12 px-4">
      <div className="max-w-lg mx-auto">
        <Link href="/" className="text-blue-600 hover:underline mb-6 block">
          &larr; Retour au catalogue
        </Link>

        <div className="bg-white rounded-lg shadow-lg p-6">
          <h1 className="text-2xl font-bold text-gray-800 mb-6">Paiement</h1>

          {/* Article info */}
          <div className="space-y-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Article
              </label>
              <input
                type="text"
                value={itemName}
                onChange={(e) => setItemName(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Prix (EUR)</label>
              <input
                type="number"
                value={price}
                onChange={(e) => setPrice(parseFloat(e.target.value) || 0)}
                min="0.50"
                step="0.01"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>

          {/* Provider selection */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Choisissez votre moyen de paiement
            </label>
            <div className="space-y-2">
              {providers.map((provider) => (
                <button
                  key={provider.name}
                  onClick={() => provider.configured && setSelectedProvider(provider.name)}
                  disabled={!provider.configured}
                  className={`w-full p-4 rounded-lg border-2 transition-all flex items-center gap-4 ${
                    selectedProvider === provider.name
                      ? 'border-blue-500 bg-blue-50'
                      : provider.configured
                      ? 'border-gray-200 hover:border-gray-300'
                      : 'border-gray-100 bg-gray-50 opacity-50 cursor-not-allowed'
                  }`}
                >
                  <div className="w-12 h-12 flex items-center justify-center bg-white rounded-lg shadow-sm">
                    {provider.name === 'stripe' && (
                      <svg viewBox="0 0 60 25" className="w-10 h-6">
                        <path fill="#635BFF" d="M59.64 14.28h-8.06c.19 1.93 1.6 2.55 3.2 2.55 1.64 0 2.96-.37 4.05-.95v3.32a8.33 8.33 0 0 1-4.56 1.1c-4.01 0-6.83-2.5-6.83-7.48 0-4.19 2.39-7.52 6.3-7.52 3.92 0 5.96 3.28 5.96 7.5 0 .4-.02 1.04-.06 1.48zm-6.3-5.63c-1.03 0-1.99.73-2.1 2.54h4.4c-.04-1.64-.74-2.54-2.3-2.54z"/>
                      </svg>
                    )}
                    {provider.name === 'adyen' && (
                      <span className="text-green-600 font-bold text-lg">Adyen</span>
                    )}
                  </div>
                  <div className="flex-1 text-left">
                    <div className="font-semibold text-gray-800">{provider.displayName}</div>
                    <div className="text-sm text-gray-500">
                      {provider.configured ? 'Disponible' : 'Non configuré'}
                    </div>
                  </div>
                  {selectedProvider === provider.name && (
                    <svg className="w-6 h-6 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                  )}
                </button>
              ))}
              {providers.length === 0 && (
                <div className="text-center py-4 text-gray-500">
                  Chargement des moyens de paiement...
                </div>
              )}
            </div>
          </div>

          {/* Summary */}
          <div className="bg-gray-50 rounded-md p-4 mb-6">
            <h2 className="font-semibold text-gray-800 mb-3">Récapitulatif</h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Prix article</span>
                <span className="font-medium">{price.toFixed(2)} EUR</span>
              </div>
              <div className="flex justify-between text-orange-600">
                <span>Commission Collector (5%)</span>
                <span>-{commission} EUR</span>
              </div>
              <div className="border-t pt-2 flex justify-between font-semibold">
                <span>Revenu vendeur</span>
                <span className="text-green-600">{vendorAmount} EUR</span>
              </div>
            </div>
          </div>

          {error && (
            <div className="bg-red-50 text-red-700 p-3 rounded-md mb-4">{error}</div>
          )}

          <button
            onClick={handlePayment}
            disabled={loading || !selectedProvider || price < 0.5}
            className="w-full bg-blue-600 text-white py-3 px-4 rounded-md font-semibold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? 'Redirection...' : `Payer ${price.toFixed(2)} EUR`}
          </button>

          {selectedProvider === 'stripe' && (
            <div className="mt-6 p-4 bg-yellow-50 rounded-md">
              <h3 className="font-semibold text-yellow-800 mb-2">Mode Test Stripe</h3>
              <ul className="text-sm text-yellow-700 space-y-1">
                <li><strong>Numero :</strong> 4242 4242 4242 4242</li>
                <li><strong>Date :</strong> N&apos;importe quelle date future</li>
                <li><strong>CVC :</strong> N&apos;importe quels 3 chiffres</li>
              </ul>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
