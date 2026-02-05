import React, { useState } from 'react';
import { AnalysisFormData, ServiceStructure } from '../types';
import { Plus, X, Search, Globe, MapPin, Briefcase, Users, Upload, Palette, Layers } from 'lucide-react';

interface InputFormProps {
  onSubmit: (data: AnalysisFormData) => void;
  isLoading: boolean;
}

const InputForm: React.FC<InputFormProps> = ({ onSubmit, isLoading }) => {
  const [formData, setFormData] = useState<AnalysisFormData>({
    businessName: '',
    websiteUrl: '',
    scope: 'local',
    keywords: [],
    services: {
      primary: [],
      secondary: [],
      tertiary: []
    },
    knownCompetitors: [],
    logo: null,
    brandColors: ['#4f46e5', '#3b82f6', '#ec4899'], // Default defaults
  });

  const [currentKeyword, setCurrentKeyword] = useState('');
  const [currentCompetitor, setCurrentCompetitor] = useState('');
  
  // State for service inputs
  const [serviceInputs, setServiceInputs] = useState({
    primary: '',
    secondary: '',
    tertiary: ''
  });

  const handleAddKeyword = () => {
    if (currentKeyword.trim() && formData.keywords.length < 5) {
      setFormData(prev => ({ ...prev, keywords: [...prev.keywords, currentKeyword.trim()] }));
      setCurrentKeyword('');
    }
  };

  const handleAddCompetitor = () => {
    if (currentCompetitor.trim() && formData.knownCompetitors.length < 15) {
      setFormData(prev => ({ ...prev, knownCompetitors: [...prev.knownCompetitors, currentCompetitor.trim()] }));
      setCurrentCompetitor('');
    }
  };

  const handleAddService = (category: keyof ServiceStructure) => {
    const value = serviceInputs[category].trim();
    if (!value) return;

    // Check total limit (optional, but requested around 12 total)
    const totalServices = formData.services.primary.length + formData.services.secondary.length + formData.services.tertiary.length;
    if (totalServices >= 12) {
      alert("Has alcanzado el límite recomendado de 12 servicios en total.");
      return;
    }

    setFormData(prev => ({
      ...prev,
      services: {
        ...prev.services,
        [category]: [...prev.services[category], value]
      }
    }));
    
    setServiceInputs(prev => ({ ...prev, [category]: '' }));
  };

  const removeService = (category: keyof ServiceStructure, index: number) => {
    setFormData(prev => ({
      ...prev,
      services: {
        ...prev.services,
        [category]: prev.services[category].filter((_, i) => i !== index)
      }
    }));
  };

  const removeKeyword = (index: number) => {
    setFormData(prev => ({ ...prev, keywords: prev.keywords.filter((_, i) => i !== index) }));
  };

  const removeCompetitor = (index: number) => {
    setFormData(prev => ({ ...prev, knownCompetitors: prev.knownCompetitors.filter((_, i) => i !== index) }));
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, logo: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const removeLogo = () => {
    setFormData(prev => ({ ...prev, logo: null }));
  };

  const handleColorChange = (index: number, value: string) => {
    const newColors = [...(formData.brandColors || [])];
    newColors[index] = value;
    setFormData(prev => ({ ...prev, brandColors: newColors }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  // Consistent styling for all inputs
  const inputClass = "w-full px-4 py-2 rounded-lg border border-gray-300 bg-white text-gray-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition placeholder-gray-400";
  const totalServicesCount = formData.services.primary.length + formData.services.secondary.length + formData.services.tertiary.length;

  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-8 max-w-4xl mx-auto">
      <div className="mb-8 text-center">
        <h2 className="text-2xl font-bold text-gray-800 flex items-center justify-center gap-2">
          <Search className="w-6 h-6 text-indigo-600" />
          Configuración del Estudio
        </h2>
        <p className="text-gray-500 mt-2">Ingresa los datos del cliente para iniciar el escaneo de mercado.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        
        {/* Brand Identity Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Logo Upload - Optional */}
            <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 border-dashed text-center h-full flex flex-col justify-center">
                <label className="text-sm font-medium text-gray-700 flex flex-col items-center justify-center gap-2 cursor-pointer h-full">
                {!formData.logo ? (
                    <>
                    <div className="w-10 h-10 bg-white rounded-full shadow-sm flex items-center justify-center">
                        <Upload className="w-5 h-5 text-indigo-500" />
                    </div>
                    <span>Logo del Cliente (Opcional)</span>
                    <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" disabled={isLoading} />
                    </>
                ) : (
                    <div className="relative">
                    <img src={formData.logo} alt="Client Logo" className="h-16 object-contain rounded-md bg-white p-2 shadow-sm" />
                    <button 
                        type="button" 
                        onClick={removeLogo}
                        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition"
                    >
                        <X className="w-3 h-3" />
                    </button>
                    </div>
                )}
                </label>
            </div>

             {/* Brand Colors - Optional */}
             <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                <label className="text-sm font-medium text-gray-700 flex items-center gap-2 mb-3">
                    <Palette className="w-4 h-4" /> Colores Corporativos (Opcional)
                </label>
                <div className="flex gap-4 justify-between items-center px-2">
                    {[0, 1, 2].map((idx) => {
                        const colorValue = formData.brandColors?.[idx] || '#000000';
                        return (
                        <div key={idx} className="flex flex-col items-center gap-2">
                            <div 
                                className="w-12 h-12 rounded-full shadow-sm border-2 border-white overflow-hidden relative transition-transform hover:scale-105"
                                style={{ backgroundColor: colorValue }}
                            >
                                <input 
                                    type="color" 
                                    value={colorValue}
                                    onChange={(e) => handleColorChange(idx, e.target.value)}
                                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer p-0 border-none"
                                    disabled={isLoading}
                                />
                            </div>
                            <span className="text-xs text-gray-500 uppercase font-mono">{colorValue}</span>
                        </div>
                    )})}
                </div>
                <p className="text-xs text-gray-400 mt-3 text-center">Estos colores se usarán en el reporte final.</p>
            </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Business Name */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
              <Briefcase className="w-4 h-4" /> Nombre del Negocio
            </label>
            <input
              type="text"
              required
              disabled={isLoading}
              className={inputClass}
              placeholder="Ej. Consultora E3"
              value={formData.businessName}
              onChange={(e) => setFormData({ ...formData, businessName: e.target.value })}
            />
          </div>

          {/* Website URL */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
              <Globe className="w-4 h-4" /> Sitio Web (URL)
            </label>
            <input
              type="text"
              required
              disabled={isLoading}
              className={inputClass}
              placeholder="Ej. https://ejemplo.com o ejemplo.com"
              value={formData.websiteUrl}
              onChange={(e) => setFormData({ ...formData, websiteUrl: e.target.value })}
            />
          </div>

          {/* Scope */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
              <MapPin className="w-4 h-4" /> Alcance Geográfico
            </label>
            <select
              disabled={isLoading}
              className={inputClass}
              value={formData.scope}
              onChange={(e) => setFormData({ ...formData, scope: e.target.value as 'local' | 'nacional' | 'internacional' })}
            >
              <option value="local">Local (Ciudad/Región)</option>
              <option value="nacional">Nacional (País)</option>
              <option value="internacional">Internacional (Global)</option>
            </select>
          </div>
        </div>

        {/* SERVICES SECTION */}
        <div className="space-y-4 pt-2">
            <div className="flex justify-between items-center">
                <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                    <Layers className="w-4 h-4" /> Servicios Ofrecidos
                </label>
                <span className={`text-xs px-2 py-1 rounded-full ${totalServicesCount > 12 ? 'bg-red-100 text-red-600' : 'bg-gray-100 text-gray-500'}`}>
                    Total: {totalServicesCount}/12
                </span>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Primary Services */}
                <div className="bg-white p-4 rounded-lg border border-gray-300 shadow-sm">
                    <h4 className="text-xs font-bold text-gray-800 uppercase tracking-wide mb-3 flex justify-between border-b border-gray-100 pb-2">
                        Principales (Core)
                        <span className="text-indigo-600 font-bold">{formData.services.primary.length}</span>
                    </h4>
                    <div className="flex gap-2 mb-3">
                        <input
                            type="text"
                            placeholder="Ej. Consultoría"
                            className="flex-1 px-4 py-2 rounded-lg border border-gray-300 bg-white text-gray-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition placeholder-gray-400"
                            value={serviceInputs.primary}
                            onChange={(e) => setServiceInputs({...serviceInputs, primary: e.target.value})}
                            onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddService('primary'))}
                            disabled={isLoading}
                        />
                        <button 
                            type="button" 
                            onClick={() => handleAddService('primary')}
                            className="bg-indigo-600 text-white px-3 rounded-lg hover:bg-indigo-700 transition flex items-center justify-center"
                        >
                            <Plus className="w-5 h-5" />
                        </button>
                    </div>
                    <div className="space-y-2">
                        {formData.services.primary.map((s, idx) => (
                            <div key={idx} className="bg-gray-50 px-2 py-1.5 rounded border border-gray-200 text-sm text-gray-700 flex justify-between items-center">
                                <span className="truncate">{s}</span>
                                <button onClick={() => removeService('primary', idx)} className="text-gray-400 hover:text-red-500">
                                    <X className="w-3 h-3" />
                                </button>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Secondary Services */}
                <div className="bg-white p-4 rounded-lg border border-gray-300 shadow-sm">
                    <h4 className="text-xs font-bold text-gray-800 uppercase tracking-wide mb-3 flex justify-between border-b border-gray-100 pb-2">
                        Secundarios
                        <span className="text-blue-600 font-bold">{formData.services.secondary.length}</span>
                    </h4>
                    <div className="flex gap-2 mb-3">
                        <input
                            type="text"
                            placeholder="Ej. Capacitación"
                            className="flex-1 px-4 py-2 rounded-lg border border-gray-300 bg-white text-gray-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition placeholder-gray-400"
                            value={serviceInputs.secondary}
                            onChange={(e) => setServiceInputs({...serviceInputs, secondary: e.target.value})}
                            onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddService('secondary'))}
                            disabled={isLoading}
                        />
                        <button 
                            type="button" 
                            onClick={() => handleAddService('secondary')}
                            className="bg-blue-600 text-white px-3 rounded-lg hover:bg-blue-700 transition flex items-center justify-center"
                        >
                            <Plus className="w-5 h-5" />
                        </button>
                    </div>
                    <div className="space-y-2">
                        {formData.services.secondary.map((s, idx) => (
                            <div key={idx} className="bg-gray-50 px-2 py-1.5 rounded border border-gray-200 text-sm text-gray-700 flex justify-between items-center">
                                <span className="truncate">{s}</span>
                                <button onClick={() => removeService('secondary', idx)} className="text-gray-400 hover:text-red-500">
                                    <X className="w-3 h-3" />
                                </button>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Tertiary Services */}
                <div className="bg-white p-4 rounded-lg border border-gray-300 shadow-sm">
                    <h4 className="text-xs font-bold text-gray-800 uppercase tracking-wide mb-3 flex justify-between border-b border-gray-100 pb-2">
                        Terciarios
                        <span className="text-gray-500 font-bold">{formData.services.tertiary.length}</span>
                    </h4>
                    <div className="flex gap-2 mb-3">
                        <input
                            type="text"
                            placeholder="Ej. Soporte"
                            className="flex-1 px-4 py-2 rounded-lg border border-gray-300 bg-white text-gray-900 focus:ring-2 focus:ring-gray-500 focus:border-gray-500 outline-none transition placeholder-gray-400"
                            value={serviceInputs.tertiary}
                            onChange={(e) => setServiceInputs({...serviceInputs, tertiary: e.target.value})}
                            onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddService('tertiary'))}
                            disabled={isLoading}
                        />
                        <button 
                            type="button" 
                            onClick={() => handleAddService('tertiary')}
                            className="bg-gray-600 text-white px-3 rounded-lg hover:bg-gray-700 transition flex items-center justify-center"
                        >
                            <Plus className="w-5 h-5" />
                        </button>
                    </div>
                    <div className="space-y-2">
                        {formData.services.tertiary.map((s, idx) => (
                            <div key={idx} className="bg-gray-50 px-2 py-1.5 rounded border border-gray-200 text-sm text-gray-700 flex justify-between items-center">
                                <span className="truncate">{s}</span>
                                <button onClick={() => removeService('tertiary', idx)} className="text-gray-400 hover:text-red-500">
                                    <X className="w-3 h-3" />
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
            {(formData.services.primary.length === 0 && formData.services.secondary.length === 0) && (
                 <p className="text-xs text-red-500 mt-1">* Se recomienda agregar al menos un servicio principal.</p>
            )}
        </div>

        {/* Keywords */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
            <Search className="w-4 h-4" /> Palabras Clave (Máx 5)
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              disabled={isLoading || formData.keywords.length >= 5}
              className={`flex-1 ${inputClass}`} 
              placeholder="Ej. Mejores consultores CDMX"
              value={currentKeyword}
              onChange={(e) => setCurrentKeyword(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddKeyword())}
            />
            <button
              type="button"
              onClick={handleAddKeyword}
              disabled={isLoading || !currentKeyword.trim() || formData.keywords.length >= 5}
              className="bg-gray-100 hover:bg-gray-200 text-gray-700 p-2 rounded-lg transition disabled:opacity-50"
            >
              <Plus className="w-5 h-5" />
            </button>
          </div>
          <div className="flex flex-wrap gap-2 mt-2">
            {formData.keywords.map((k, idx) => (
              <span key={idx} className="bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full text-sm flex items-center gap-1 border border-indigo-100">
                {k}
                <button type="button" onClick={() => removeKeyword(idx)} className="hover:text-indigo-900">
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
        </div>

        {/* Competitors */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
            <Users className="w-4 h-4" /> Competidores Conocidos (Opcional, Máx 15)
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              disabled={isLoading || formData.knownCompetitors.length >= 15}
              className={`flex-1 ${inputClass}`} 
              placeholder="Dejar vacío para búsqueda automática"
              value={currentCompetitor}
              onChange={(e) => setCurrentCompetitor(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddCompetitor())}
            />
            <button
              type="button"
              onClick={handleAddCompetitor}
              disabled={isLoading || !currentCompetitor.trim() || formData.knownCompetitors.length >= 15}
              className="bg-gray-100 hover:bg-gray-200 text-gray-700 p-2 rounded-lg transition disabled:opacity-50"
            >
              <Plus className="w-5 h-5" />
            </button>
          </div>
          <div className="flex flex-wrap gap-2 mt-2">
            {formData.knownCompetitors.map((c, idx) => (
              <span key={idx} className="bg-orange-50 text-orange-700 px-3 py-1 rounded-full text-sm flex items-center gap-1 border border-orange-100">
                {c}
                <button type="button" onClick={() => removeCompetitor(idx)} className="hover:text-orange-900">
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
          <p className="text-xs text-gray-500 mt-1">Si no agregas ninguno, la IA buscará los principales competidores automáticamente hasta completar 15.</p>
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className={`w-full py-3 rounded-lg text-white font-semibold shadow-md transition-all duration-300 ${
            isLoading
              ? 'bg-gray-400 cursor-not-allowed'
              : 'bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 shadow-indigo-200 hover:shadow-lg'
          }`}
        >
          {isLoading ? 'Analizando Competencia...' : 'Iniciar Estudio de Mercado'}
        </button>
      </form>
    </div>
  );
};

export default InputForm;