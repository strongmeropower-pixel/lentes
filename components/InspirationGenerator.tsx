
import React, { useState } from 'react';
import { generateInspirationalImage } from '../services/geminiService';
import Spinner from './Spinner';
import { LightBulbIcon } from './icons';

const InspirationGenerator: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [image, setImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;

    setIsLoading(true);
    setError(null);
    setImage(null);
    try {
      const generatedImage = await generateInspirationalImage(prompt);
      setImage(`data:image/jpeg;base64,${generatedImage}`);
    } catch (err) {
      console.error(err);
      setError('Error al generar la imagen. Por favor, intenta con una descripción diferente.');
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleSuggestionClick = (suggestion: string) => {
      setPrompt(suggestion);
  }

  const suggestions = [
      "Una persona con gafas futuristas en una ciudad ciberpunk",
      "Gafas de madera tallada, sobre una roca con musgo",
      "Un gato con pequeñas y elegantes gafas de sol y una pajarita",
      "Gafas estilo vintage de los años 20 sobre una pila de libros antiguos"
  ]

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="text-center">
        <LightBulbIcon />
        <h2 className="text-3xl font-bold">Generador de Inspiración</h2>
        <p className="mt-2 text-slate-600 dark:text-slate-400">
          Crea imágenes únicas e imaginativas de gafas. ¡Introduce una descripción y deja que nuestra IA haga realidad tu visión!
        </p>
      </div>
      
      <div className="space-y-2">
        <div className="flex flex-wrap gap-2 justify-center">
            {suggestions.map((s, i) => (
                <button 
                  key={i} 
                  onClick={() => handleSuggestionClick(s)}
                  className="px-3 py-1 bg-slate-200 dark:bg-slate-700 text-sm rounded-full hover:bg-slate-300 dark:hover:bg-slate-600 transition"
                >
                  {s}
                </button>
            ))}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2">
        <input
          type="text"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="ej., 'Gafas de sol de cristal en una playa'"
          className="flex-grow bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          disabled={isLoading}
        />
        <button
          type="submit"
          disabled={isLoading || !prompt.trim()}
          className="bg-indigo-600 text-white font-semibold px-8 py-3 rounded-md hover:bg-indigo-700 transition disabled:bg-slate-400 disabled:cursor-not-allowed"
        >
          Generar
        </button>
      </form>

      {error && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg text-center" role="alert">{error}</div>}

      <div className="w-full aspect-square bg-slate-200 dark:bg-slate-700/50 rounded-lg flex items-center justify-center shadow-inner">
        {isLoading && <Spinner message="Generando tu obra maestra..." />}
        {!isLoading && image && <img src={image} alt={prompt} className="w-full h-full object-contain rounded-lg" />}
        {!isLoading && !image && (
          <p className="text-slate-500 dark:text-slate-400">Tu imagen generada aparecerá aquí.</p>
        )}
      </div>
    </div>
  );
};

export default InspirationGenerator;
