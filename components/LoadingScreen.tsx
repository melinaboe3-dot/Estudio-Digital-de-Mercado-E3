import React, { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';

const LoadingScreen: React.FC = () => {
  const [stage, setStage] = useState(0);
  const stages = [
    "Identificando competidores en Google...",
    "Analizando rendimiento web (Simulación Lighthouse)...",
    "Evaluando fichas de Google My Business...",
    "Escaneando presencia en Redes Sociales...",
    "Generando insights estratégicos con IA..."
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setStage((prev) => (prev < stages.length - 1 ? prev + 1 : prev));
    }, 4000); // Change message every 4 seconds
    return () => clearInterval(interval);
  }, [stages.length]);

  return (
    <div className="flex flex-col items-center justify-center p-12 text-center animate-fade-in">
      <div className="relative">
        <div className="absolute inset-0 bg-indigo-500 blur-xl opacity-20 rounded-full animate-pulse"></div>
        <Loader2 className="w-16 h-16 text-indigo-600 animate-spin relative z-10" />
      </div>
      
      <h3 className="mt-8 text-xl font-semibold text-gray-800">Procesando Análisis</h3>
      <div className="mt-4 h-2 w-64 bg-gray-200 rounded-full overflow-hidden">
        <div 
          className="h-full bg-indigo-600 transition-all duration-500 ease-out"
          style={{ width: `${((stage + 1) / stages.length) * 100}%` }}
        />
      </div>
      <p className="mt-4 text-gray-500 min-h-[24px] font-medium transition-opacity duration-300">
        {stages[stage]}
      </p>
    </div>
  );
};

export default LoadingScreen;
