import React, { useState } from 'react';
import { AnalysisResult } from '../types';
import CompetitorTable from './CompetitorTable';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Download, Lightbulb, TrendingUp, CheckCircle, FileText, Loader2, Info, Search, Database, Layers, ArrowRight, Target, Megaphone, Hash } from 'lucide-react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

interface ResultsDashboardProps {
  data: AnalysisResult;
  logo?: string | null;
  brandColors?: string[];
  onReset: () => void;
}

const ResultsDashboard: React.FC<ResultsDashboardProps> = ({ data, logo, brandColors, onReset }) => {
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);

  // Default colors or user branded colors
  const primaryColor = brandColors && brandColors[0] ? brandColors[0] : '#3b82f6'; // Default Blue
  const secondaryColor = brandColors && brandColors[1] ? brandColors[1] : '#ef4444'; // Default Red
  const tertiaryColor = brandColors && brandColors[2] ? brandColors[2] : '#ec4899'; // Default Pink

  const chartData = data.competitors.map(c => ({
    name: c.name.length > 15 ? c.name.substring(0, 15) + '...' : c.name,
    Web: c.website.score,
    GMB: c.gmb.score,
    Social: c.social.score,
    isClient: c.isClient
  }));

  const handleDownloadJson = () => {
    const jsonString = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonString], { type: "application/json" });
    const href = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = href;
    link.download = "analisis-competitivo-e3.json";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDownloadPDF = async () => {
    setIsGeneratingPdf(true);
    const element = document.getElementById('report-container');
    if (!element) return;

    try {
      // Use html2canvas to capture the report container
      const canvas = await html2canvas(element, {
        scale: 2, // Higher scale for better resolution
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff'
      });

      const imgData = canvas.toDataURL('image/png');
      
      // Calculate dimensions to fit in PDF (A4 or custom long page)
      const imgWidth = 210; // A4 width in mm
      const pageHeight = 295; // A4 height in mm
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      
      // We will use a custom page height if the content is longer than A4 to keep it as one continuous report
      const pdfHeight = imgHeight > pageHeight ? imgHeight : pageHeight;
      
      const pdf = new jsPDF('p', 'mm', [imgWidth, pdfHeight]);
      
      pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
      pdf.save('analisis-e3-compass.pdf');
    } catch (error) {
      console.error("Error generating PDF:", error);
      alert("Hubo un error al generar el PDF. Por favor intenta de nuevo.");
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Actions - Not included in PDF capture area */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 animate-fade-in-up">
        <div className="flex gap-3">
           <button onClick={onReset} className="px-4 py-2 text-sm text-gray-600 bg-white border border-gray-300 rounded-lg hover:bg-gray-50">
            Nuevo Estudio
          </button>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={handleDownloadJson}
            className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 shadow-sm"
          >
            <Download className="w-4 h-4" /> JSON
          </button>
          <button 
            onClick={handleDownloadPDF}
            disabled={isGeneratingPdf}
            className={`flex items-center gap-2 px-4 py-2 text-sm text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 shadow-sm ${isGeneratingPdf ? 'opacity-70 cursor-wait' : ''}`}
            style={{ backgroundColor: primaryColor }}
          >
            {isGeneratingPdf ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileText className="w-4 h-4" />} 
            {isGeneratingPdf ? 'Generando PDF...' : 'Descargar Reporte PDF'}
          </button>
        </div>
      </div>

      {/* Main Report Container - This is what gets captured */}
      <div id="report-container" className="bg-white p-8 md:p-12 rounded-xl shadow-lg border border-gray-200 animate-fade-in-up max-w-[1200px] mx-auto">
        
        {/* Report Header with Logo */}
        <div className="flex flex-col md:flex-row justify-between items-center border-b border-gray-100 pb-8 mb-8 gap-6">
          <div className="text-center md:text-left">
            <h2 className="text-3xl font-extrabold text-gray-900" style={{ color: primaryColor }}>Estudio Digital de Mercado</h2>
            <p className="text-gray-500 mt-2">Evaluación estratégica de presencia digital</p>
            <p className="text-sm text-gray-400 mt-1">Generado por E3 Competitive Compass</p>
          </div>
          {logo && (
            <div className="flex flex-col items-center">
               <img src={logo} alt="Logo Cliente" className="h-40 w-auto object-contain drop-shadow-sm transition-transform hover:scale-105" />
               <span className="text-xs text-gray-400 mt-2 uppercase tracking-widest font-medium">Cliente Analizado</span>
            </div>
          )}
        </div>

        {/* Methodology & Context Section - MOVED TO TOP */}
        <div className="bg-gray-50 p-6 rounded-xl border border-gray-100 mb-8">
            <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
              <Info className="w-5 h-5" style={{ color: primaryColor }} />
              Introducción y Metodología
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm text-gray-600">
              <div className="space-y-3">
                <div className="flex gap-3">
                  <Database className="w-5 h-5 text-gray-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-1">Fuentes de Información</h4>
                    <p className="leading-relaxed">
                      Este análisis OSINT (Open Source Intelligence) recopila datos públicos de:
                      <br/>• Resultados de Búsqueda Google (SERP)
                      <br/>• Fichas de Google Maps y Reseñas
                      <br/>• Estructura Técnica Web y Redes Sociales
                      <br/>• <strong>Detección de Publicidad:</strong> Rastreo de campañas activas en Google Ads y Meta Ads.
                    </p>
                  </div>
                </div>
              </div>
              
              <div className="space-y-3">
                <div className="flex gap-3">
                  <Search className="w-5 h-5 text-gray-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-1">Criterios de Puntuación (0-100)</h4>
                    <p className="leading-relaxed">
                      • <strong>Web:</strong> UX, Velocidad, Diseño.
                      <br/>• <strong>GMB:</strong> Volumen/Calidad de reseñas, información.
                      <br/>• <strong>Social:</strong> Frecuencia, consistencia e imagen.
                    </p>
                  </div>
                </div>
              </div>
            </div>
        </div>

        <div className="space-y-8">
          {/* AI Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-xl border-t-4 shadow-sm" style={{ borderColor: primaryColor }}>
              <h3 className="font-semibold text-gray-800 flex items-center gap-2 mb-3">
                <CheckCircle className="w-5 h-5" style={{ color: primaryColor }} /> Competidores Fuertes
              </h3>
              <p className="text-sm text-gray-600 leading-relaxed">{data.summary.strongestCompetitors}</p>
            </div>
            <div className="bg-white p-6 rounded-xl border-t-4 shadow-sm" style={{ borderColor: secondaryColor }}>
              <h3 className="font-semibold text-gray-800 flex items-center gap-2 mb-3">
                <TrendingUp className="w-5 h-5" style={{ color: secondaryColor }} /> Fortalezas y Debilidades
              </h3>
              <p className="text-sm text-gray-600 leading-relaxed">{data.summary.strengthsWeaknesses}</p>
            </div>
            <div className="bg-white p-6 rounded-xl border-t-4 shadow-sm" style={{ borderColor: tertiaryColor }}>
              <h3 className="font-semibold text-gray-800 flex items-center gap-2 mb-3">
                <Lightbulb className="w-5 h-5" style={{ color: tertiaryColor }} /> Oportunidades Clave
              </h3>
              <p className="text-sm text-gray-600 leading-relaxed">{data.summary.opportunities}</p>
            </div>
          </div>

          {/* Main Comparison Chart */}
          <div className="bg-white rounded-xl border border-gray-200 p-4">
            <h3 className="text-lg font-bold text-gray-800 mb-6 pl-2">Comparativa de Desempeño Digital</h3>
            <div className="h-[350px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 60 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                  <XAxis 
                    dataKey="name" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{fill: '#6b7280', fontSize: 10}} 
                    angle={-45}
                    textAnchor="end"
                    interval={0}
                  />
                  <YAxis axisLine={false} tickLine={false} tick={{fill: '#6b7280', fontSize: 12}} />
                  <Legend wrapperStyle={{paddingTop: '20px'}} />
                  <Bar dataKey="Web" fill={primaryColor} radius={[4, 4, 0, 0]} barSize={15} name="Sitio Web" />
                  <Bar dataKey="GMB" fill={secondaryColor} radius={[4, 4, 0, 0]} barSize={15} name="Google Business" />
                  <Bar dataKey="Social" fill={tertiaryColor} radius={[4, 4, 0, 0]} barSize={15} name="Redes Sociales" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Detailed Table */}
          <div>
            <h3 className="text-lg font-bold text-gray-800 mb-4 pl-2">Detalle por Competidor</h3>
            <CompetitorTable competitors={data.competitors} />
          </div>

          {/* Value Props Insights */}
          <div className="bg-gray-900 text-white rounded-xl shadow-sm p-8 print:bg-gray-900" style={{ backgroundColor: '#111827' /* Always dark for contrast */ }}>
            <h3 className="text-xl font-bold mb-6 flex items-center gap-2" style={{ color: '#fbbf24' }}>
              <Lightbulb className="w-6 h-6" /> Insights de Propuesta de Valor
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div>
                <h4 className="font-semibold text-gray-300 mb-3 uppercase text-xs tracking-wider">Sitios Web</h4>
                <ul className="space-y-2">
                  {data.valueProps.website.map((vp, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-gray-300">
                      <span className="text-indigo-400 mt-1">•</span> {vp}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="font-semibold text-gray-300 mb-3 uppercase text-xs tracking-wider">Google Business</h4>
                <ul className="space-y-2">
                  {data.valueProps.gmb.map((vp, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-gray-300">
                      <span className="text-indigo-400 mt-1">•</span> {vp}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="font-semibold text-gray-300 mb-3 uppercase text-xs tracking-wider">Redes Sociales</h4>
                <ul className="space-y-2">
                  {data.valueProps.social.map((vp, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-gray-300">
                      <span className="text-indigo-400 mt-1">•</span> {vp}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
          
           {/* Top Keywords Section - NEW */}
           {data.topKeywords && data.topKeywords.length > 0 && (
             <div className="bg-white p-6 rounded-xl border border-gray-200">
                <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                   <Hash className="w-5 h-5" style={{ color: primaryColor }} /> 
                   Palabras Clave Estratégicas (Keywords)
                </h3>
                <p className="text-sm text-gray-500 mb-4">
                  Términos de búsqueda con mayor volumen e intención comercial detectados en los competidores líderes.
                </p>
                <div className="flex flex-wrap gap-2">
                  {data.topKeywords.map((kw, i) => (
                     <span 
                       key={i} 
                       className="px-3 py-1.5 rounded-full text-sm font-medium bg-gray-50 text-gray-700 border border-gray-200 hover:bg-gray-100 transition"
                     >
                       #{kw}
                     </span>
                  ))}
                </div>
             </div>
           )}

           {/* Market Demand & Services Analysis Section */}
           {data.marketDemand && (
            <div className="border border-gray-200 rounded-xl overflow-hidden">
                <div className="bg-gray-50 px-8 py-6 border-b border-gray-200">
                    <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                        <Layers className="w-6 h-6" style={{ color: primaryColor }} />
                        Análisis de Demanda y Competitividad de Servicios
                    </h3>
                    <p className="text-sm text-gray-500 mt-1">Comparativa estratégica entre la oferta actual del cliente y las tendencias del mercado.</p>
                </div>
                
                <div className="p-8 grid grid-cols-1 lg:grid-cols-2 gap-12">
                    
                    {/* Left Column: Client vs Market */}
                    <div className="space-y-8">
                        <div>
                            <h4 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-4">Oferta Actual del Cliente</h4>
                            <div className="flex flex-wrap gap-2">
                                {data.marketDemand.clientServices.map((service, idx) => (
                                    <span key={idx} className="bg-gray-100 text-gray-700 px-3 py-1.5 rounded-lg text-sm font-medium border border-gray-200">
                                        {service}
                                    </span>
                                ))}
                            </div>
                        </div>

                        <div className="relative">
                            <div className="absolute -left-4 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white border border-gray-200 flex items-center justify-center shadow-sm z-10 lg:hidden">
                                <ArrowRight className="w-4 h-4 text-gray-400 rotate-90" />
                            </div>
                        </div>

                        <div>
                            <h4 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-4 flex items-center gap-2">
                                <TrendingUp className="w-4 h-4 text-green-500" />
                                Tendencias Detectadas en Competidores
                            </h4>
                            <div className="flex flex-wrap gap-2">
                                {data.marketDemand.competitorTrends.map((trend, idx) => (
                                    <span key={idx} className="bg-green-50 text-green-700 px-3 py-1.5 rounded-lg text-sm font-medium border border-green-100">
                                        {trend}
                                    </span>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Right Column: Gap Analysis & Insights */}
                    <div className="bg-white rounded-xl border border-dashed border-gray-300 p-6 flex flex-col justify-between">
                        <div>
                             <div className="flex justify-between items-start mb-4">
                                <h4 className="font-bold text-gray-800 flex items-center gap-2">
                                    <Target className="w-5 h-5" style={{ color: secondaryColor }} />
                                    Análisis de Oportunidad (Gap)
                                </h4>
                                <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide ${
                                    data.marketDemand.demandLevel === 'Alta' ? 'bg-green-100 text-green-800' :
                                    data.marketDemand.demandLevel === 'Media' ? 'bg-yellow-100 text-yellow-800' :
                                    'bg-gray-100 text-gray-800'
                                }`}>
                                    Demanda: {data.marketDemand.demandLevel}
                                </span>
                             </div>
                             <p className="text-gray-600 text-sm leading-relaxed italic mb-6">
                                "{data.marketDemand.marketGap}"
                             </p>
                        </div>
                        
                        <div className="bg-gray-50 rounded-lg p-4 border-l-4" style={{ borderColor: primaryColor }}>
                            <h5 className="text-xs font-bold text-gray-500 uppercase mb-2">Insight Estratégico</h5>
                            <p className="text-sm text-gray-800 font-medium">
                                {data.marketDemand.demandInsight}
                            </p>
                        </div>
                    </div>

                </div>
            </div>
           )}
          
          {/* Footer Branding */}
          <div className="pt-8 border-t border-gray-100 flex justify-center items-center">
            <div className="bg-gray-50 px-6 py-2 rounded-full border border-gray-200">
               <p className="text-gray-600 font-semibold text-sm tracking-wide">
                 By <span style={{ color: primaryColor }}>Consultoría E3</span>
               </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResultsDashboard;