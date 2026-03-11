'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function PaymentPage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [itemName, setItemName] = useState('Figurine Star Wars Vintage');
  const [price, setPrice] = useState(49.99);

  const handlePayment = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('http://localhost:8080/api/stripe/create-checkout-session', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          itemName,
          price: Math.round(price * 100), // Convertir en centimes
          quantity: 1,
          successUrl: 'http://localhost:3000/payment/success',
          cancelUrl: 'http://localhost:3000/payment/cancel',
        }),
      });

      const data = await response.json();

      if (data.success && data.url) {
        // Rediriger vers Stripe Checkout
        window.location.href = data.url;
      } else {
        setError(data.error || 'Erreur lors de la création du paiement');
      }
    } catch (err) {
      setError('Impossible de contacter le serveur de paiement');
    } finally {
      setLoading(false);
    }
  };

  const commission = (price * 0.05).toFixed(2);
  const vendorAmount = (price * 0.95).toFixed(2);

  return (
    <main className="min-h-screen bg-gray-100 py-12 px-4">
      <div className="max-w-md mx-auto">
        <Link href="/" className="text-blue-600 hover:underline mb-6 block">
          &larr; Retour au catalogue
        </Link>

        <div className="bg-white rounded-lg shadow-lg p-6">
          <h1 className="text-2xl font-bold text-gray-800 mb-6">
            Paiement Stripe - Demo
          </h1>

          {/* Formulaire de test */}
          <div className="space-y-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Nom de l&apos;article
              </label>
              <input
                type="text"
                value={itemName}
                onChange={(e) => setItemName(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Prix (EUR)
              </label>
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

          {/* Récapitulatif */}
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

          {/* Erreur */}
          {error && (
            <div className="bg-red-50 text-red-700 p-3 rounded-md mb-4">
              {error}
            </div>
          )}

          {/* Bouton de paiement */}
          <button
            onClick={handlePayment}
            disabled={loading || price < 0.5}
            className="w-full bg-blue-600 text-white py-3 px-4 rounded-md font-semibold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? 'Redirection vers Stripe...' : `Payer ${price.toFixed(2)} EUR`}
          </button>

          {/* Info carte de test */}
          <div className="mt-6 p-4 bg-yellow-50 rounded-md">
            <h3 className="font-semibold text-yellow-800 mb-2">Mode Test</h3>
            <p className="text-sm text-yellow-700 mb-2">
              Utilisez ces informations de carte de test :
            </p>
            <ul className="text-sm text-yellow-700 space-y-1">
              <li><strong>Numero :</strong> 4242 4242 4242 4242</li>
              <li><strong>Date :</strong> N&apos;importe quelle date future</li>
              <li><strong>CVC :</strong> N&apos;importe quels 3 chiffres</li>
            </ul>
          </div>
        </div>
      </div>
    </main>
  );
}
