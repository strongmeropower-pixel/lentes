
import React, { useState } from 'react';
import type { Tab, InventoryItem } from './types';
import Header from './components/Header';
import VirtualTryOn from './components/VirtualTryOn';
import InventoryManager from './components/InventoryManager';
import StyleFinder from './components/StyleFinder';
import InspirationGenerator from './components/InspirationGenerator';
import { SparklesIcon, GlassesIcon, MagnifyingGlassIcon, LightBulbIcon } from './components/icons';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>('try-on');
  const [inventory, setInventory] = useState<InventoryItem[]>([
    { name: 'Aviador Clásico', image: 'https://picsum.photos/id/10/200/100' },
    { name: 'Wayfarer Retro', image: 'https://picsum.photos/id/20/200/100' },
    { name: 'Clubmaster Moderno', image: 'https://picsum.photos/id/30/200/100' },
  ]);

  const addInventoryItem = (item: InventoryItem) => {
    setInventory(prev => [...prev, item]);
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'try-on':
        return <VirtualTryOn inventory={inventory} />;
      case 'inventory':
        return <InventoryManager inventory={inventory} onAddItem={addInventoryItem} />;
      case 'style-finder':
        return <StyleFinder />;
      case 'inspiration':
        return <InspirationGenerator />;
      default:
        return <VirtualTryOn inventory={inventory} />;
    }
  };

  const TABS = [
      { id: 'try-on' as Tab, label: 'Prueba Virtual', icon: <GlassesIcon /> },
      { id: 'inventory' as Tab, label: 'Inventario', icon: <SparklesIcon /> },
      { id: 'style-finder' as Tab, label: 'Buscador de Estilos', icon: <MagnifyingGlassIcon /> },
      { id: 'inspiration' as Tab, label: 'Inspiración', icon: <LightBulbIcon /> },
  ]

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-900 text-slate-800 dark:text-slate-200 font-sans">
      <Header />
      <main className="p-4 md:p-8 max-w-7xl mx-auto">
        <div className="bg-white dark:bg-slate-800/50 rounded-2xl shadow-lg p-4 sm:p-6">
          <div className="mb-6 border-b border-slate-200 dark:border-slate-700">
             <nav className="-mb-px flex space-x-2 sm:space-x-4 overflow-x-auto" aria-label="Tabs">
               {TABS.map((tab) => (
                 <button
                   key={tab.id}
                   onClick={() => setActiveTab(tab.id)}
                   className={`${
                     activeTab === tab.id
                       ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400'
                       : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300 dark:text-slate-400 dark:hover:text-slate-300 dark:hover:border-slate-600'
                   } whitespace-nowrap flex items-center py-4 px-1 sm:px-2 border-b-2 font-medium text-sm transition-colors duration-200`}
                 >
                   <span className="w-5 h-5 mr-2">{tab.icon}</span>
                   {tab.label}
                 </button>
               ))}
             </nav>
           </div>
          {renderContent()}
        </div>
      </main>
    </div>
  );
};

export default App;
