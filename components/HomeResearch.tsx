import React, { useState } from 'react';
import { researchProperty } from '../services/geminiService';
import { PropertyData } from '../types';
import { formatCurrency } from '../utils';

const HomeResearch: React.FC = () => {
  const [address, setAddress] = useState('');
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<PropertyData | null>(null);
  const [sources, setSources] = useState<string[]>([]);
  const [error, setError] = useState('');

  const handleResearch = async () => {
    if (!address.trim()) return;
    setLoading(true);
    setError('');
    setData(null);

    try {
      const result = await researchProperty(address);
      if (result.data) {
        setData(result.data);
        setSources(result.sources);
      } else {
        setError("ERR: DATA_RETRIEVAL_FAILED");
      }
    } catch (e) {
      setError("ERR: SYSTEM_FAULT");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 font-mono text-green-500 text-sm">
      
      {/* COMMAND PROMPT */}
      <div className="border border-green-800 bg-black p-6 shadow-[0_0_20px_rgba(20,83,45,0.2)]">
        <p className="text-green-800 text-xs mb-4">///// DEEP_SCAN_PROTOCOL_V4 /////</p>
        
        <div className="flex items-center gap-2 text-lg border-b border-green-800 pb-2">
          <span className="text-green-600 font-bold">root@cribsheet:~#</span>
          <span className="text-green-500">research --target</span>
          <input
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder='"123 Main St, City, ST"'
            className="flex-1 bg-transparent border-none text-white focus:outline-none caret-green-500"
            onKeyDown={(e) => e.key === 'Enter' && handleResearch()}
            autoFocus
          />
        </div>
        
        <div className="mt-4 flex justify-between items-center">
            <p className="text-xs text-green-800">{loading ? 'SCANNING_DATABASES...' : 'READY_FOR_INPUT'}</p>
            <button
                onClick={handleResearch}
                disabled={loading}
                className="bg-green-900/30 text-green-400 px-6 py-1 border border-green-700 hover:bg-green-500 hover:text-black transition-colors text-xs uppercase"
            >
                Execute
            </button>
        </div>
        {error && <p className="text-red-500 mt-4 font-bold">&gt; {error}</p>}
      </div>

      {/* RESULTS TERMINAL */}
      {data && (
        <div className="space-y-6 animate-fade-in">
          
          <div className="grid md:grid-cols-2 gap-6">
             <div className="border border-green-800 bg-green-900/5 p-4">
                <h3 className="text-xs text-green-700 mb-1">ESTIMATED_ASSET_VALUE</h3>
                <p className="text-3xl font-black text-white glow-text">{data.estimatedValue}</p>
                {data.lastSoldPrice && (
                    <p className="text-xs text-green-600 mt-2">
                        LAST_SALE: {data.lastSoldPrice} [{data.lastSoldDate}]
                    </p>
                )}
             </div>
             
             <div className="border border-green-800 bg-green-900/5 p-4">
                 <h3 className="text-xs text-green-700 mb-1">MARKET_SENTIMENT</h3>
                 <div className="flex items-center gap-2">
                    <span className={`text-xl font-bold ${data.marketTrend === 'Up' ? 'text-green-400' : data.marketTrend === 'Down' ? 'text-red-500' : 'text-yellow-500'}`}>
                        [{data.marketTrend.toUpperCase()}]
                    </span>
                 </div>
                 <p className="text-xs text-green-500 mt-2 leading-tight opacity-80">{data.summary}</p>
             </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
              {[
                  { label: 'SCHOOL_RATING', val: data.schoolRating },
                  { label: 'WALK_SCORE', val: data.walkScore },
                  { label: 'PRICE_SQFT', val: data.pricePerSqFt },
                  { label: 'FLAGS_DETECTED', val: data.redFlags?.length || 0, alert: (data.redFlags?.length || 0) > 0 }
              ].map((stat, i) => (
                  <div key={i} className={`border border-green-900 p-2 ${stat.alert ? 'bg-red-900/10 border-red-900' : ''}`}>
                      <p className="text-[10px] text-green-800 uppercase">{stat.label}</p>
                      <p className={`text-lg font-bold ${stat.alert ? 'text-red-500' : 'text-green-300'}`}>{stat.val || 'N/A'}</p>
                  </div>
              ))}
          </div>

          <div className="grid md:grid-cols-3 gap-6">
              <div className="md:col-span-2 border border-green-800 p-4">
                  <h3 className="text-green-400 font-bold mb-4 text-xs uppercase border-b border-green-900 pb-2">COMPARABLE_ASSETS_TABLE</h3>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs text-left">
                        <thead className="text-green-700">
                            <tr>
                                <th className="pb-2">ADDR</th>
                                <th className="pb-2">PRICE</th>
                                <th className="pb-2">DATE</th>
                                <th className="pb-2">SPECS</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-green-900">
                            {data.comparables?.map((comp, idx) => (
                                <tr key={idx}>
                                    <td className="py-2 text-green-300">{comp.address}</td>
                                    <td className="py-2 font-bold">{comp.soldPrice}</td>
                                    <td className="py-2 text-green-600">{comp.soldDate}</td>
                                    <td className="py-2 text-green-600">{comp.details}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                  </div>
              </div>

              <div className="space-y-4">
                <div className="border border-red-900 bg-red-900/5 p-4">
                    <h3 className="font-bold text-red-500 mb-2 flex items-center gap-2 text-xs">
                        [!] RISK_ASSESSMENT
                    </h3>
                    {data.redFlags && data.redFlags.length > 0 ? (
                        <ul className="space-y-2">
                            {data.redFlags.map((flag, idx) => (
                                <li key={idx} className="text-xs text-red-400 flex items-start gap-2">
                                    <span>»</span>
                                    <span>{flag}</span>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="text-xs text-green-700">NO_CRITICAL_FLAGS_FOUND.</p>
                    )}
                </div>

                {sources.length > 0 && (
                    <div className="border border-green-900 p-2">
                        <h4 className="text-[10px] text-green-800 uppercase mb-1">DATA_SOURCES</h4>
                        <ul className="text-[10px] text-green-600 space-y-1 overflow-hidden">
                            {sources.slice(0, 3).map((src, i) => (
                                <li key={i} className="truncate">
                                    <a href={src} target="_blank" rel="noopener noreferrer" className="hover:text-green-400">[{new URL(src).hostname}]</a>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}
              </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default HomeResearch;