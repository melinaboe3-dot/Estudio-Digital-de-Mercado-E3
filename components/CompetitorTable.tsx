import React, { useState } from 'react';
import { CompetitorData, ScoreDetail } from '../types';
import { ChevronDown, ChevronUp, Globe, MapPin, Share2, ExternalLink, Megaphone } from 'lucide-react';

interface CompetitorTableProps {
  competitors: CompetitorData[];
}

const ScoreBadge: React.FC<{ score: number }> = ({ score }) => {
  let colorClass = "bg-red-100 text-red-700";
  if (score >= 80) colorClass = "bg-green-100 text-green-700";
  else if (score >= 50) colorClass = "bg-yellow-100 text-yellow-700";

  return (
    <span className={`px-2 py-1 rounded-md text-sm font-bold ${colorClass}`}>
      {score}
    </span>
  );
};

const AdsBadge: React.FC<{ google: boolean; meta: boolean }> = ({ google, meta }) => {
  if (!google && !meta) {
    return <span className="text-gray-400 text-xs">-</span>;
  }

  return (
    <div className="flex flex-col gap-1 items-center justify-center">
      {google && (
        <span className="flex items-center gap-1 text-[10px] font-semibold bg-blue-50 text-blue-700 border border-blue-200 px-2 py-0.5 rounded-full w-full justify-center">
           Google
        </span>
      )}
      {meta && (
        <span className="flex items-center gap-1 text-[10px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200 px-2 py-0.5 rounded-full w-full justify-center">
           Meta
        </span>
      )}
    </div>
  );
};

const DetailRow: React.FC<{ detail: ScoreDetail; title: string; icon: React.ReactNode }> = ({ detail, title, icon }) => (
  <div className="p-4 bg-gray-50 rounded-lg border border-gray-100 mb-3">
    <div className="flex justify-between items-center mb-2">
      <h5 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
        {icon} {title}
      </h5>
      <ScoreBadge score={detail.score} />
    </div>
    <p className="text-xs text-gray-500 italic mb-3">"{detail.reason}"</p>
    <div className="space-y-2">
      {detail.subCriteria.map((sub, idx) => (
        <div key={idx} className="flex justify-between items-center text-xs">
          <span className="text-gray-600">{sub.name}</span>
          <div className="flex items-center gap-2">
            <span className="text-gray-400 max-w-[150px] truncate hidden sm:block" title={sub.observation}>
              {sub.observation}
            </span>
            <span className={`font-mono font-medium ${sub.score > 70 ? 'text-green-600' : 'text-gray-500'}`}>
              {sub.score}/100
            </span>
          </div>
        </div>
      ))}
    </div>
  </div>
);

const CompetitorRow: React.FC<{ competitor: CompetitorData }> = ({ competitor }) => {
  const [expanded, setExpanded] = useState(false);

  return (
    <>
      <tr 
        className={`border-b border-gray-100 transition hover:bg-gray-50 ${competitor.isClient ? 'bg-indigo-50 hover:bg-indigo-100' : ''}`}
      >
        <td className="p-4">
          <div className="flex items-center gap-3">
            <div className={`w-2 h-12 rounded-full ${competitor.isClient ? 'bg-indigo-500' : 'bg-gray-300'}`}></div>
            <div>
              <p className="font-semibold text-gray-800 flex items-center gap-2">
                {competitor.name}
                {competitor.isClient && <span className="text-[10px] bg-indigo-600 text-white px-2 py-0.5 rounded-full">Tú</span>}
              </p>
              <a href={competitor.url} target="_blank" rel="noreferrer" className="text-xs text-indigo-500 hover:underline flex items-center gap-1">
                {new URL(competitor.url).hostname} <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        </td>
        <td className="p-4 text-center w-24">
            <AdsBadge google={competitor.ads?.google} meta={competitor.ads?.meta} />
        </td>
        <td className="p-4 text-center"><ScoreBadge score={competitor.website.score} /></td>
        <td className="p-4 text-center"><ScoreBadge score={competitor.gmb.score} /></td>
        <td className="p-4 text-center"><ScoreBadge score={competitor.social.score} /></td>
        <td className="p-4 text-center">
          <span className="text-lg font-bold text-gray-800">{competitor.totalScore}</span>
        </td>
        <td className="p-4 text-right">
          <button 
            onClick={() => setExpanded(!expanded)}
            className="p-2 hover:bg-gray-200 rounded-full text-gray-500 transition"
          >
            {expanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
          </button>
        </td>
      </tr>
      {expanded && (
        <tr>
          <td colSpan={7} className="p-4 bg-gray-50/50 shadow-inner">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <DetailRow detail={competitor.website} title="Sitio Web" icon={<Globe className="w-4 h-4 text-blue-500"/>} />
              <DetailRow detail={competitor.gmb} title="Google Business" icon={<MapPin className="w-4 h-4 text-red-500"/>} />
              <DetailRow detail={competitor.social} title="Redes Sociales" icon={<Share2 className="w-4 h-4 text-pink-500"/>} />
            </div>
          </td>
        </tr>
      )}
    </>
  );
};

const CompetitorTable: React.FC<CompetitorTableProps> = ({ competitors }) => {
  // Sort client first, then by score
  const sortedCompetitors = [...competitors].sort((a, b) => {
    if (a.isClient) return -1;
    if (b.isClient) return 1;
    return b.totalScore - a.totalScore;
  });

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200 text-xs uppercase text-gray-500 font-semibold tracking-wider">
              <th className="p-4">Negocio</th>
              <th className="p-4 text-center flex flex-col items-center gap-1">
                 <Megaphone className="w-4 h-4" />
                 Ads
              </th>
              <th className="p-4 text-center">Web</th>
              <th className="p-4 text-center">GMB</th>
              <th className="p-4 text-center">Social</th>
              <th className="p-4 text-center">Total</th>
              <th className="p-4 text-right">Detalle</th>
            </tr>
          </thead>
          <tbody>
            {sortedCompetitors.map((comp, idx) => (
              <CompetitorRow key={idx} competitor={comp} />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default CompetitorTable;