
import React, { useState, useRef } from 'react';
import type { ChatMessage, GroundingSource } from '../types';
import { getFastResponse, findSimilarGlasses } from '../services/geminiService';
import { fileToBase64 } from '../utils/imageUtils';
import Spinner from './Spinner';
import { SparklesIcon, UploadIcon } from './icons';

const StyleFinder: React.FC = () => {
  // For chatbot
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [isChatLoading, setIsChatLoading] = useState(false);
  
  // For search
  const [userPhoto, setUserPhoto] = useState<string | null>(null);
  const [searchResult, setSearchResult] = useState<string | null>(null);
  const [sources, setSources] = useState<GroundingSource[]>([]);
  const [isSearchLoading, setIsSearchLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const handleChatSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const newMessages: ChatMessage[] = [...chatMessages, { role: 'user', content: chatInput }];
    setChatMessages(newMessages);
    setChatInput('');
    setIsChatLoading(true);

    try {
      const response = await getFastResponse(chatInput);
      setChatMessages([...newMessages, { role: 'model', content: response }]);
    } catch (err) {
      setChatMessages([...newMessages, { role: 'model', content: "Lo siento, no pude obtener una respuesta. Por favor, inténtalo de nuevo." }]);
    } finally {
      setIsChatLoading(false);
    }
  };

  const handleSearchImageUpload = async (file: File) => {
    try {
      const base64 = await fileToBase64(file);
      setUserPhoto(`data:image/jpeg;base64,${base64}`);
      handleFindGlasses(`data:image/jpeg;base64,${base64}`);
    } catch (err) {
      setError('Error al procesar la imagen.');
    }
  };

  const handleFindGlasses = async (photoDataUrl: string) => {
    setIsSearchLoading(true);
    setError(null);
    setSearchResult(null);
    setSources([]);

    try {
      const photoBase64 = photoDataUrl.split(',')[1];
      const { text, sources } = await findSimilarGlasses(photoBase64);
      setSearchResult(text);
      setSources(sources);
    } catch (err) {
      console.error(err);
      setError("No se pudieron encontrar estilos. El modelo puede no estar disponible. Por favor, inténtalo de nuevo más tarde.");
    } finally {
      setIsSearchLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      {/* AI Search Section */}
      <div className="space-y-4 p-6 bg-slate-100 dark:bg-slate-900/50 rounded-lg">
        <div className="flex items-center gap-3">
            <SparklesIcon />
            <h2 className="text-2xl font-bold">Búsqueda de Estilos con IA</h2>
        </div>
        <p className="text-slate-600 dark:text-slate-400">Sube una foto tuya y nuestra IA analizará tu rostro para recomendarte estilos y encontrar gafas similares en la web.</p>
        
        <input
            type="file"
            accept="image/*"
            className="hidden"
            ref={searchInputRef}
            onChange={(e) => e.target.files && handleSearchImageUpload(e.target.files[0])}
        />
        <button
            onClick={() => searchInputRef.current?.click()}
            disabled={isSearchLoading}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-4 rounded-lg flex items-center justify-center transition-colors disabled:bg-indigo-400"
        >
            <UploadIcon className="w-6 h-6 mr-2" /> Sube tu Foto para Buscar
        </button>

        {isSearchLoading && <Spinner message="Analizando tu foto y buscando en línea..."/>}
        {error && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg" role="alert">{error}</div>}

        {searchResult && (
          <div className="space-y-4 pt-4">
            {userPhoto && <img src={userPhoto} alt="For search" className="rounded-lg max-w-xs mx-auto shadow-md" />}
            <div className="prose prose-slate dark:prose-invert max-w-none p-4 bg-white dark:bg-slate-800 rounded-md shadow">
                <p>{searchResult}</p>
            </div>
            {sources.length > 0 && (
              <div>
                <h4 className="font-semibold mb-2">Fuentes de la Búsqueda de Google:</h4>
                <ul className="list-disc list-inside space-y-1">
                  {sources.map((source, index) => (
                    source.web && <li key={index}><a href={source.web.uri} target="_blank" rel="noopener noreferrer" className="text-indigo-600 dark:text-indigo-400 hover:underline">{source.web.title || source.web.uri}</a></li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Chatbot Section */}
      <div className="flex flex-col p-6 bg-slate-100 dark:bg-slate-900/50 rounded-lg h-[600px]">
        <h2 className="text-2xl font-bold mb-4">Asesor de Estilo Rápido</h2>
        <div className="flex-grow overflow-y-auto mb-4 p-4 bg-white dark:bg-slate-800 rounded-lg space-y-4">
          {chatMessages.map((msg, index) => (
            <div key={index} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-xs md:max-w-md p-3 rounded-lg ${msg.role === 'user' ? 'bg-indigo-500 text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200'}`}>
                {msg.content}
              </div>
            </div>
          ))}
          {isChatLoading && (
            <div className="flex justify-start">
               <div className="max-w-xs md:max-w-md p-3 rounded-lg bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200">
                <Spinner />
              </div>
            </div>
          )}
        </div>
        <form onSubmit={handleChatSubmit} className="flex gap-2">
          <input
            type="text"
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            placeholder="Pregunta sobre tendencias de moda..."
            className="flex-grow bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            disabled={isChatLoading}
          />
          <button type="submit" disabled={isChatLoading || !chatInput.trim()} className="bg-indigo-600 text-white font-semibold px-6 py-2 rounded-md hover:bg-indigo-700 transition disabled:bg-slate-400">
            Enviar
          </button>
        </form>
      </div>
    </div>
  );
};

export default StyleFinder;
