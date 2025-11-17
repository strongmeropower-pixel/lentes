
import React, { useState, useRef, useCallback } from 'react';
import type { InventoryItem } from '../types';
import { editImageWithGlasses, editImageWithText } from '../services/geminiService';
import { fileToBase64 } from '../utils/imageUtils';
import Spinner from './Spinner';
import { CameraIcon, UploadIcon } from './icons';

interface VirtualTryOnProps {
  inventory: InventoryItem[];
}

const ImageUploader: React.FC<{ onImageSelect: (file: File) => void }> = ({ onImageSelect }) => {
    const inputRef = useRef<HTMLInputElement>(null);
    return (
        <div className="w-full">
            <input
                type="file"
                accept="image/*"
                className="hidden"
                ref={inputRef}
                onChange={(e) => e.target.files && onImageSelect(e.target.files[0])}
            />
            <button
                onClick={() => inputRef.current?.click()}
                className="w-full bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 font-bold py-3 px-4 rounded-lg flex items-center justify-center transition-colors"
            >
                <UploadIcon className="w-6 h-6 mr-2" /> Subir Foto
            </button>
        </div>
    );
};

const CameraView: React.FC<{ onCapture: (dataUrl: string) => void, onStop: () => void }> = ({ onCapture, onStop }) => {
    const videoRef = useRef<HTMLVideoElement>(null);
    const streamRef = useRef<MediaStream | null>(null);

    React.useEffect(() => {
        const startCamera = async () => {
            try {
                const stream = await navigator.mediaDevices.getUserMedia({ video: true });
                if (videoRef.current) {
                    videoRef.current.srcObject = stream;
                    streamRef.current = stream;
                }
            } catch (err) {
                console.error("Error accessing camera: ", err);
                alert("No se pudo acceder a la cámara. Por favor, asegúrate de haber concedido los permisos.");
                onStop();
            }
        };
        startCamera();

        return () => {
            if (streamRef.current) {
                streamRef.current.getTracks().forEach(track => track.stop());
            }
        };
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const handleCapture = () => {
        if (videoRef.current) {
            const canvas = document.createElement('canvas');
            canvas.width = videoRef.current.videoWidth;
            canvas.height = videoRef.current.videoHeight;
            const ctx = canvas.getContext('2d');
            ctx?.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
            onCapture(canvas.toDataURL('image/jpeg'));
        }
    };

    return (
        <div className="flex flex-col items-center gap-4">
            <video ref={videoRef} autoPlay playsInline className="w-full max-w-md rounded-lg shadow-lg" />
            <div className="flex gap-4">
                <button onClick={handleCapture} className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-6 rounded-full transition-colors">Capturar</button>
                <button onClick={onStop} className="bg-slate-500 hover:bg-slate-600 text-white font-bold py-2 px-6 rounded-full transition-colors">Cancelar</button>
            </div>
        </div>
    );
};


const VirtualTryOn: React.FC<VirtualTryOnProps> = ({ inventory }) => {
  const [userPhoto, setUserPhoto] = useState<string | null>(null);
  const [resultPhoto, setResultPhoto] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mode, setMode] = useState<'idle' | 'camera'>('idle');
  const [editPrompt, setEditPrompt] = useState('');
  const [loadingMessage, setLoadingMessage] = useState('');
  
  const handleImageUpload = async (file: File) => {
    setIsLoading(true);
    setLoadingMessage('Procesando tu foto...');
    try {
      const base64 = await fileToBase64(file);
      setUserPhoto(`data:image/jpeg;base64,${base64}`);
      setResultPhoto(null);
    } catch (err) {
      setError('Error al procesar la imagen.');
    } finally {
      setIsLoading(false);
      setLoadingMessage('');
    }
  };

  const handleCapture = (dataUrl: string) => {
    setUserPhoto(dataUrl);
    setResultPhoto(null);
    setMode('idle');
  }

  const handleTryOn = useCallback(async (item: InventoryItem) => {
    if (!userPhoto) {
      alert("Por favor, sube o toma una foto primero.");
      return;
    }
    setIsLoading(true);
    setLoadingMessage('Aplicando las gafas virtuales...');
    setError(null);
    try {
        const userPhotoBase64 = userPhoto.split(',')[1];
        const itemImageRes = await fetch(item.image);
        const itemImageBlob = await itemImageRes.blob();
        const itemImageBase64 = await new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
            reader.onerror = reject;
            reader.readAsDataURL(itemImageBlob);
        });
        
        const result = await editImageWithGlasses(userPhotoBase64, itemImageBase64, "Coloca estas gafas de forma realista en el rostro de la persona. Haz que se ajusten de forma natural.");
        setResultPhoto(`data:image/jpeg;base64,${result}`);
    } catch (err) {
      console.error(err);
      setError("Error al aplicar las gafas. Por favor, inténtalo de nuevo.");
    } finally {
      setIsLoading(false);
      setLoadingMessage('');
    }
  }, [userPhoto]);

  const handleTextEdit = async () => {
    const photoToEdit = resultPhoto || userPhoto;
    if (!photoToEdit || !editPrompt) {
        alert("Por favor, proporciona una foto y una instrucción de edición.");
        return;
    }
    setIsLoading(true);
    setLoadingMessage(`Aplicando edición: "${editPrompt}"...`);
    setError(null);
    try {
        const photoBase64 = photoToEdit.split(',')[1];
        const result = await editImageWithText(photoBase64, editPrompt);
        setResultPhoto(`data:image/jpeg;base64,${result}`);
    } catch (err) {
      console.error(err);
      setError("Error al editar la imagen. Por favor, inténtalo de nuevo.");
    } finally {
      setIsLoading(false);
      setLoadingMessage('');
      setEditPrompt('');
    }
  }

  if (mode === 'camera') {
    return <CameraView onCapture={handleCapture} onStop={() => setMode('idle')} />;
  }

  return (
    <div className="space-y-8">
      {!userPhoto && (
        <div className="text-center p-8 border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-lg">
          <h2 className="text-2xl font-semibold mb-4 text-slate-700 dark:text-slate-200">Inicia tu Prueba Virtual</h2>
          <p className="mb-6 text-slate-500 dark:text-slate-400">Toma una foto nueva o sube una desde tu dispositivo.</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button onClick={() => setMode('camera')} className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-6 rounded-lg flex items-center justify-center transition-colors">
                <CameraIcon className="w-6 h-6 mr-2"/> Tomar Foto
            </button>
            <ImageUploader onImageSelect={handleImageUpload} />
          </div>
        </div>
      )}

      {error && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg" role="alert">{error}</div>}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
        {userPhoto && (
            <div className="space-y-4">
                <div className="flex justify-between items-center">
                    <h3 className="text-xl font-semibold">Tu Foto</h3>
                    <button onClick={() => {setUserPhoto(null); setResultPhoto(null);}} className="text-sm text-indigo-600 dark:text-indigo-400 hover:underline">Empezar de Nuevo</button>
                </div>
                <div className="relative aspect-square w-full bg-slate-200 dark:bg-slate-700 rounded-lg shadow-inner overflow-hidden">
                    <img src={userPhoto} alt="User" className="w-full h-full object-cover"/>
                </div>
            </div>
        )}

        <div className="space-y-4">
            {isLoading && <Spinner message={loadingMessage} />}
            {!isLoading && resultPhoto && (
                <>
                <h3 className="text-xl font-semibold">Resultado</h3>
                <div className="relative aspect-square w-full bg-slate-200 dark:bg-slate-700 rounded-lg shadow-inner overflow-hidden">
                    <img src={resultPhoto} alt="Result" className="w-full h-full object-cover"/>
                </div>
                </>
            )}
            {!isLoading && !resultPhoto && userPhoto && (
                 <div className="aspect-square w-full bg-slate-200 dark:bg-slate-700 rounded-lg flex items-center justify-center text-center p-4">
                    <p className="text-slate-500 dark:text-slate-400">¡Selecciona un par de gafas del inventario de abajo para probártelas!</p>
                 </div>
            )}
        </div>
      </div>
      
      {userPhoto && (
        <div className="space-y-6">
          <div>
            <h3 className="text-xl font-semibold mb-4">Inventario</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {inventory.map((item, index) => (
                <button
                  key={index}
                  onClick={() => handleTryOn(item)}
                  disabled={isLoading}
                  className="group block space-y-2 p-2 border border-slate-200 dark:border-slate-700 rounded-lg hover:border-indigo-500 dark:hover:border-indigo-500 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <div className="aspect-video bg-slate-200 dark:bg-slate-700 rounded overflow-hidden">
                    <img src={item.image} alt={item.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200" />
                  </div>
                  <p className="text-sm font-medium text-center truncate">{item.name}</p>
                </button>
              ))}
            </div>
          </div>
          
           {(userPhoto || resultPhoto) && (
              <div>
                <h3 className="text-xl font-semibold mb-4">Ediciones Adicionales</h3>
                <div className="flex gap-2">
                    <input
                        type="text"
                        value={editPrompt}
                        onChange={(e) => setEditPrompt(e.target.value)}
                        placeholder="ej., 'Añade un filtro retro' o 'Haz las gafas rojas'"
                        className="flex-grow bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        disabled={isLoading}
                    />
                    <button onClick={handleTextEdit} disabled={isLoading || !editPrompt} className="bg-indigo-600 text-white font-semibold px-6 py-2 rounded-md hover:bg-indigo-700 transition disabled:bg-slate-400 disabled:cursor-not-allowed">
                        Aplicar
                    </button>
                </div>
            </div>
           )}
        </div>
      )}
    </div>
  );
};

export default VirtualTryOn;
