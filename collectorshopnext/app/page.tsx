'use client';

import { useState, useEffect } from 'react';
import { useSession, signIn, signOut } from "next-auth/react";
import { apiClient, Item, CreateItemDto } from '@/lib/api';

export default function Home() {
  // 1. Récupération de la session Keycloak
  const { data: session, status } = useSession();

  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState<Item | null>(null);
  const [formData, setFormData] = useState<CreateItemDto>({
    name: '',
    description: '',
    price: 0,
  });

  // 2. On charge les items SEULEMENT si la session est active
  const fetchItems = async () => {
    try {
      setLoading(true);
      // Note: Plus tard, on devra passer session.accessToken à apiClient ici
      const data = await apiClient.getItems();
      setItems(data);
      setError(null);
    } catch (err) {
      setError('Impossible de charger les items. Vérifiez que l\'API est accessible.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (status === "authenticated") {
      fetchItems();
    }
  }, [status]); // Se déclenche quand le statut de connexion change

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingItem) {
        await apiClient.updateItem(editingItem.id, formData);
      } else {
        await apiClient.createItem(formData);
      }
      setFormData({ name: '', description: '', price: 0 });
      setShowForm(false);
      setEditingItem(null);
      fetchItems();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors de la sauvegarde');
    }
  };

  const handleEdit = (item: Item) => {
    setEditingItem(item);
    setFormData({
      name: item.name,
      description: item.description || '',
      price: item.price,
    });
    setShowForm(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Supprimer cet item ?')) return;
    try {
      await apiClient.deleteItem(id);
      fetchItems();
    } catch (err) {
      setError('Erreur lors de la suppression');
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingItem(null);
    setFormData({ name: '', description: '', price: 0 });
  };

  // 3. Gestion de l'affichage pendant le chargement de la session (évite le flash)
  if (status === "loading") {
    return <div className="p-8 text-center">Chargement de la session...</div>;
  }

  return (
      <div className="max-w-4xl mx-auto py-8 px-4">

        {/* --- BANDEAU D'AUTHENTIFICATION --- */}
        <div className="flex justify-between items-center bg-slate-800 text-white p-4 rounded-lg mb-8 shadow-md">
          <div>
            <h1 className="text-xl font-bold">Collector Shop</h1>
            {session && <p className="text-sm text-slate-300">Connecté en tant que : {session.user?.name || session.user?.email}</p>}
          </div>

          {!session ? (
              <button
                  onClick={() => signIn("keycloak")}
                  className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded transition"
              >
                Se connecter
              </button>
          ) : (
              <button
                  onClick={() => signOut()}
                  className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded transition"
              >
                Déconnexion
              </button>
          )}
        </div>

        {/* --- CONTENU PROTÉGÉ --- */}
        {!session ? (
            <div className="text-center py-20 bg-gray-50 rounded border border-gray-200">
              <h2 className="text-2xl font-semibold text-gray-700 mb-2">Accès restreint</h2>
              <p className="text-gray-500">Veuillez vous connecter pour gérer les items.</p>
            </div>
        ) : (
            <>
              {/* --- TON INTERFACE CRUD EXISTANTE --- */}
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-800">Gestion des Items</h2>
                <button
                    onClick={() => setShowForm(true)}
                    className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 shadow"
                >
                  + Nouvel Item
                </button>
              </div>

              {error && (
                  <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
                    {error}
                    <button onClick={() => setError(null)} className="float-right font-bold">x</button>
                  </div>
              )}

              {showForm && (
                  <div className="bg-white p-6 rounded-lg shadow-lg border border-gray-200 mb-6">
                    <h2 className="text-lg font-semibold mb-4">
                      {editingItem ? 'Modifier Item' : 'Nouvel Item'}
                    </h2>
                    <form onSubmit={handleSubmit} className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium mb-1 text-gray-700">Nom</label>
                        <input
                            type="text"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            className="w-full border border-gray-300 rounded px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
                            required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1 text-gray-700">Description</label>
                        <textarea
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            className="w-full border border-gray-300 rounded px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
                            rows={3}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1 text-gray-700">Prix</label>
                        <input
                            type="number"
                            step="0.01"
                            value={formData.price}
                            onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) })}
                            className="w-full border border-gray-300 rounded px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
                            required
                        />
                      </div>
                      <div className="flex gap-2 pt-2">
                        <button
                            type="submit"
                            className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
                        >
                          {editingItem ? 'Modifier' : 'Créer'}
                        </button>
                        <button
                            type="button"
                            onClick={handleCancel}
                            className="bg-gray-400 text-white px-4 py-2 rounded hover:bg-gray-500"
                        >
                          Annuler
                        </button>
                      </div>
                    </form>
                  </div>
              )}

              {loading ? (
                  <div className="text-center py-8">Chargement des données...</div>
              ) : items.length === 0 ? (
                  <div className="text-center py-8 text-gray-500 bg-gray-50 rounded border border-dashed border-gray-300">
                    Aucun item. Créez-en un pour commencer.
                  </div>
              ) : (
                  <div className="grid gap-4">
                    {items.map((item) => (
                        <div key={item.id} className="bg-white border border-gray-200 shadow-sm rounded p-4 flex justify-between items-start hover:shadow-md transition-shadow">
                          <div>
                            <h3 className="font-semibold text-lg text-gray-800">{item.name}</h3>
                            {item.description && (
                                <p className="text-gray-600 mt-1">{item.description}</p>
                            )}
                            <p className="text-green-600 font-bold mt-2">{item.price.toFixed(2)} EUR</p>
                            <p className="text-xs text-gray-400 mt-1">
                              Créé le {new Date(item.createdAt).toLocaleDateString('fr-FR')}
                            </p>
                          </div>
                          <div className="flex gap-2">
                            <button
                                onClick={() => handleEdit(item)}
                                className="text-blue-600 hover:text-blue-800 px-2 py-1 font-medium text-sm"
                            >
                              Modifier
                            </button>
                            <button
                                onClick={() => handleDelete(item.id)}
                                className="text-red-600 hover:text-red-800 px-2 py-1 font-medium text-sm"
                            >
                              Supprimer
                            </button>
                          </div>
                        </div>
                    ))}
                  </div>
              )}
            </>
        )}

        <div className="mt-8 p-4 bg-gray-50 rounded text-sm text-gray-600 border-t">
          <strong>API Endpoint:</strong> {process.env.NEXT_PUBLIC_API_URL}/api/items
        </div>
      </div>
  );
}