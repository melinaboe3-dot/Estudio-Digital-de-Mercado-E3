import React, { useState } from 'react';
import { AnalysisFormData, AnalysisResult } from './types';
import { runCompetitiveAnalysis } from './services/geminiService';
import InputForm from './components/InputForm';
import LoadingScreen from './components/LoadingScreen';
import ResultsDashboard from './components/ResultsDashboard';
import { Compass } from 'lucide-react';

type AppState = 'idle' | 'analyzing' | 'complete' | 'error';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>('idle');
  const [results, setResults] = useState<AnalysisResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [clientLogo, setClientLogo] = useState<string | null>(null);
  const [brandColors, setBrandColors] = useState<string[]>([]);

  const handleStartAnalysis = async (formData: AnalysisFormData) => {
    setAppState('analyzing');
    setErrorMsg('');
    setClientLogo(formData.logo || null); // Store the logo
    setBrandColors(formData.brandColors || []); // Store brand colors
    
    try {
      const data = await runCompetitiveAnalysis(formData);
      setResults(data);
      setAppState('complete');
    } catch (err) {
      console.error(err);
      setAppState('error');
      setErrorMsg('Hubo un error al procesar el análisis. Verifica tu conexión o intenta con menos competidores.');
    }
  };

  const resetApp = () => {
    setResults(null);
    setAppState('idle');
    setClientLogo(null);
    setBrandColors([]);
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 pb-12">
      {/* Navbar */}
      <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center gap-2">
              <div className="bg-indigo-600 p-2 rounded-lg">
                <Compass className="w-6 h-6 text-white" />
              </div>
              <span className="font-bold text-xl tracking-tight text-gray-800">E3 <span className="text-indigo-600">Compass</span></span>
            </div>
            <div className="flex items-center">
              <span className="text-xs font-medium bg-gray-100 text-gray-600 px-3 py-1 rounded-full">
                Consultoría E3 Internal Tool
              </span>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {appState === 'idle' && (
          <div className="animate-fade-in">
            <div className="text-center mb-10">
              <h1 className="text-4xl font-extrabold text-gray-900 mb-4">
                Estudio Digital de Mercado
              </h1>
              <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                Evalúa instantáneamente la presencia digital de tu cliente frente a sus competidores en Web, Google y Redes Sociales.
              </p>
            </div>
            <InputForm onSubmit={handleStartAnalysis} isLoading={false} />
          </div>
        )}

        {appState === 'analyzing' && (
          <LoadingScreen />
        )}

        {appState === 'error' && (
          <div className="max-w-2xl mx-auto text-center p-8 bg-white rounded-xl shadow-lg border-l-4 border-red-500">
            <h3 className="text-xl font-bold text-red-600 mb-2">Error en el Análisis</h3>
            <p className="text-gray-600 mb-6">{errorMsg}</p>
            <button 
              onClick={() => setAppState('idle')}
              className="bg-gray-800 text-white px-6 py-2 rounded-lg hover:bg-gray-900 transition"
            >
              Intentar de nuevo
            </button>
          </div>
        )}

        {appState === 'complete' && results && (
          <ResultsDashboard 
            data={results} 
            logo={clientLogo} 
            brandColors={brandColors}
            onReset={resetApp} 
          />
        )}
      </main>
    </div>
  );
};

export default App;