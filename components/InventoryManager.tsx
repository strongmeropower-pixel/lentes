
import React, { useState } from 'react';
import type { InventoryItem } from '../types';

interface InventoryManagerProps {
  inventory: InventoryItem[];
  onAddItem: (item: InventoryItem) => void;
}

const InventoryManager: React.FC<InventoryManagerProps> = ({ inventory, onAddItem }) => {
  const [itemName, setItemName] = useState('');
  const [itemImage, setItemImage] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setItemImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (itemName && itemImage && preview) {
      onAddItem({ name: itemName, image: preview });
      setItemName('');
      setItemImage(null);
      setPreview(null);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold mb-4">Gestionar Inventario</h2>
        <form onSubmit={handleSubmit} className="bg-slate-100 dark:bg-slate-900/50 p-6 rounded-lg shadow-md space-y-4">
          <div>
            <label htmlFor="itemName" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
              Nombre de las Gafas
            </label>
            <input
              type="text"
              id="itemName"
              value={itemName}
              onChange={(e) => setItemName(e.target.value)}
              className="mt-1 block w-full bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
              Imagen de las Gafas
            </label>
            <div className="mt-1 flex items-center space-x-6">
              <div className="shrink-0">
                {preview ? (
                  <img className="h-20 w-40 object-contain rounded-md bg-white" src={preview} alt="Preview" />
                ) : (
                  <div className="h-20 w-40 bg-slate-200 dark:bg-slate-700 rounded-md flex items-center justify-center text-slate-400">
                    Vista Previa
                  </div>
                )}
              </div>
              <label className="block">
                <span className="sr-only">Elige una foto de perfil</span>
                <input type="file" onChange={handleImageChange} accept="image/png, image/jpeg" required className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 dark:file:bg-indigo-900/50 file:text-indigo-700 dark:file:text-indigo-300 hover:file:bg-indigo-100 dark:hover:file:bg-indigo-900"/>
              </label>
            </div>
          </div>
          <div className="text-right">
            <button
              type="submit"
              className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
              disabled={!itemName || !itemImage}
            >
              Añadir Artículo
            </button>
          </div>
        </form>
      </div>

      <div>
        <h3 className="text-xl font-semibold mb-4">Inventario Actual ({inventory.length})</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {inventory.map((item, index) => (
            <div key={index} className="space-y-2 p-2 border border-slate-200 dark:border-slate-700 rounded-lg">
                <div className="aspect-video bg-slate-200 dark:bg-slate-700 rounded overflow-hidden">
                    <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                </div>
                <p className="text-sm font-medium text-center truncate">{item.name}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default InventoryManager;
