import React, { useState } from 'react';
import { AppMode } from './types';
import { editImageWithPrompt, analyzeImageWithPrompt } from './services/geminiService';
import ModeSelector from './components/ModeSelector';
import ImageUploader from './components/ImageUploader';
import ActionButton from './components/ActionButton';
import Spinner from './components/Spinner';
import SparklesIcon from './components/icons/SparklesIcon';
import CameraCapture from './components/CameraCapture';

const timeTravelScenes = [
    { id: 'dino', label: '공룡 시대', prompt: 'Place the person in this photo into a photorealistic prehistoric jungle with dinosaurs in the background.' },
    { id: 'rome', label: '고대 로마', prompt: 'Place the person in this photo into the Roman Colosseum, dressed as a gladiator.' },
    { id: 'future', label: '사이버펑크 도시', prompt: 'Transform this photo to place the person in a futuristic cyberpunk city at night, with neon lights and flying cars.' },
    { id: 'wildwest', label: '서부 시대', prompt: 'Place the person in this photo into a classic Wild West town, dressed as a cowboy.'},
    { id: 'paleolithic', label: '구석기 시대', prompt: 'Place the person in this photo into a photorealistic Paleolithic landscape with mammoths and early humans in the background.'},
    { id: 'joseon', label: '조선 시대', prompt: 'Place the person in this photo into a scene from the Korean Joseon Dynasty, dressed in traditional Hanbok, with a palace like Gyeongbokgung in the background.'},
    { id: 'avatar', label: '아바타 (영화)', prompt: 'Transform this person into a Na\'vi from the movie Avatar, and place them in the lush, bioluminescent world of Pandora.'},
    { id: 'caveman', label: '원시인', prompt: 'Transform the person in this photo into a realistic caveman on a hunt. Change their clothing to rugged animal skins and have them hold a primitive stone spear. Keep their original face and facial features completely unchanged. Place them in a dynamic pose within a lush, wild prehistoric jungle. The scene should be photorealistic and full of life.' },
    { id: 'date_look_bf', label: '데이트룩 남친', prompt: 'Change the clothes of the person in this photo to a handsome, stylish outfit suitable for a romantic date, while keeping their face and facial features unchanged. Place them in a chic restaurant or on a romantic city street with beautiful night lights.' }
];

const App: React.FC = () => {
  const [mode, setMode] = useState<AppMode>(AppMode.Edit);
  const [sourceImage, setSourceImage] = useState<{ base64: string; mimeType: string; url: string } | null>(null);
  const [prompt, setPrompt] = useState<string>('');
  const [result, setResult] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleImageReady = (base64: string, mimeType: string) => {
    setSourceImage({ base64, mimeType, url: `data:${mimeType};base64,${base64}` });
    setResult(null);
    setError(null);
  };

  const resetState = () => {
    setSourceImage(null);
    setPrompt('');
    setResult(null);
    setIsLoading(false);
    setError(null);
  };

  const handleModeChange = (newMode: AppMode) => {
    setMode(newMode);
    resetState();
  };
  
  const handleGenerate = async () => {
    if (!sourceImage || (!prompt && mode !== AppMode.Analyze)) return;

    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      let apiResult: string;
      if (mode === AppMode.Analyze) {
        apiResult = await analyzeImageWithPrompt(sourceImage.base64, sourceImage.mimeType, "Analyze this image in detail. Describe what you see.");
        setResult(apiResult);
      } else { // Edit or TimeTravel
        apiResult = await editImageWithPrompt(sourceImage.base64, sourceImage.mimeType, prompt);
        setResult(`data:image/png;base64,${apiResult}`);
      }
    } catch (e: any) {
      console.error(e);
      setError(e.message || 'An unexpected error occurred.');
    } finally {
      setIsLoading(false);
    }
  };

  const renderContent = () => {
    if (sourceImage) {
      return (
        <div className="w-full mt-8">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
            <div className="flex flex-col items-center">
              <h3 className="mb-4 text-lg font-semibold text-slate-300">Original Image</h3>
              <img src={sourceImage.url} alt="Source" className="object-contain rounded-lg shadow-lg max-h-96" />
            </div>
            <div className="relative flex flex-col items-center p-4 rounded-lg bg-slate-800/50">
                {isLoading && <Spinner message={mode === AppMode.TimeTravel ? "Traveling through time..." : "Generating your image..."} />}
                {result ? (
                    <>
                        <h3 className="mb-4 text-lg font-semibold text-slate-300">Result</h3>
                        {mode === AppMode.Analyze ? (
                            <div className="w-full h-96 overflow-y-auto p-4 bg-slate-900 rounded-md whitespace-pre-wrap text-slate-300">
                                {result}
                            </div>
                        ) : (
                            <img src={result} alt="Generated" className="object-contain rounded-lg shadow-lg max-h-96" />
                        )}
                    </>
                ) : !isLoading && (
                    <div className="flex flex-col items-center justify-center w-full h-full">
                         <SparklesIcon className="w-16 h-16 text-slate-500"/>
                        <p className="mt-4 text-slate-400">Your result will appear here</p>
                    </div>
                )}
            </div>
          </div>

          <div className="p-6 mt-8 border-t-2 bg-slate-800 rounded-b-xl border-slate-700">
            {mode === AppMode.TimeTravel && (
                <div className="mb-6">
                    <label className="block mb-2 font-medium text-slate-300">Choose a Scene:</label>
                    <div className="grid grid-cols-2 gap-2 md:grid-cols-4 lg:grid-cols-5">
                        {timeTravelScenes.map(scene => (
                            <button key={scene.id} onClick={() => setPrompt(scene.prompt)} className={`p-3 text-sm rounded-md transition-colors ${prompt === scene.prompt ? 'bg-indigo-600 text-white' : 'bg-slate-700 hover:bg-slate-600'}`}>
                                {scene.label}
                            </button>
                        ))}
                    </div>
                </div>
            )}
            
            {mode === AppMode.Edit && (
                <div className="mb-6">
                    <label htmlFor="prompt-input" className="block mb-2 font-medium text-slate-300">Describe your edit:</label>
                    <input
                        id="prompt-input"
                        type="text"
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        placeholder='e.g., "Add a retro filter"'
                        className="w-full px-4 py-2 text-white border rounded-lg bg-slate-700 border-slate-600 focus:ring-indigo-500 focus:border-indigo-500"
                    />
                </div>
            )}
            
            {error && <p className="mb-4 text-sm text-center text-red-400">{error}</p>}
            
            <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
                <button onClick={resetState} className="text-sm font-medium text-slate-400 hover:text-white">Start Over</button>
                <ActionButton onClick={handleGenerate} isLoading={isLoading} disabled={isLoading || (!prompt && mode !== AppMode.Analyze)}>
                    <SparklesIcon className="w-5 h-5 mr-2"/>
                    Generate
                </ActionButton>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="flex flex-col items-center justify-center mt-12">
        {mode === AppMode.TimeTravel ? <CameraCapture onImageReady={handleImageReady} /> : <ImageUploader onImageReady={handleImageReady} />}
      </div>
    );
  };

  const modeDescriptions: Record<AppMode, string> = {
    [AppMode.Edit]: "Upload an image and use a text prompt to modify it.",
    [AppMode.Analyze]: "Upload a photo and get a detailed analysis from Gemini.",
    [AppMode.TimeTravel]: "Take a photo and let Gemini transport you to another time and place."
  };
  
  return (
    <div className="min-h-screen px-4 py-8 antialiased md:px-8 md:py-12">
      <main className="max-w-4xl mx-auto">
        <header className="text-center">
          <h1 className="text-4xl font-bold tracking-tight text-transparent md:text-5xl bg-clip-text bg-gradient-to-r from-purple-400 to-indigo-500">
            Gemini Vision Lab
          </h1>
          <p className="mt-3 text-lg text-slate-400">
            Edit, analyze, and time-travel with your images.
          </p>
        </header>

        <div className="max-w-xl mx-auto mt-10">
            <ModeSelector currentMode={mode} onModeChange={handleModeChange} />
        </div>
        <p className="mt-4 text-center text-slate-400">{modeDescriptions[mode]}</p>

        {renderContent()}

      </main>
    </div>
  );
};

export default App;
