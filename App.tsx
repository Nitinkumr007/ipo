
import React, { useState, useEffect, useCallback } from 'react';
import { IPODetails, GroundingSource, AnalysisResult } from './types';
import { fetchIPOData, analyzeIPO } from './services/geminiService';
import IPOCard from './components/IPOCard';
import { 
  TrendingUp, 
  Search, 
  AlertCircle, 
  RefreshCw, 
  ExternalLink,
  PieChart as PieIcon,
  Info,
  Clock,
  X,
  Target,
  ShieldCheck,
  AlertTriangle,
  ChevronRight
} from 'lucide-react';

const App: React.FC = () => {
  const [ipos, setIpos] = useState<IPODetails[]>([]);
  const [sources, setSources] = useState<GroundingSource[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Segment Tabs
  const [activeSegment, setActiveSegment] = useState<'Mainboard' | 'SME'>('Mainboard');
  const [activeStatus, setActiveStatus] = useState<'All' | 'Open' | 'Upcoming' | 'Closed'>('All');
  
  // Details View
  const [selectedIpo, setSelectedIpo] = useState<IPODetails | null>(null);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  
  const [lastRefreshed, setLastRefreshed] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchIPOData();
      setIpos(data.ipos);
      setSources(data.sources);
      setLastRefreshed(new Date().toLocaleTimeString());
    } catch (err: any) {
      setError(err.message || "Failed to fetch live data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, []);

  const handleOpenDetails = async (ipo: IPODetails) => {
    setSelectedIpo(ipo);
    setAnalysis(null);
    setAnalyzing(true);
    try {
      const res = await analyzeIPO(ipo.name);
      setAnalysis(res);
    } catch (err) {
      console.error("Analysis failed", err);
    } finally {
      setAnalyzing(false);
    }
  };

  const filteredIpos = ipos.filter(ipo => {
    const matchesSearch = ipo.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSegment = ipo.segment === activeSegment;
    const matchesStatus = activeStatus === 'All' || ipo.status === activeStatus;
    return matchesSearch && matchesSegment && matchesStatus;
  });

  const getProbabilityColor = (score: number) => {
    if (score >= 80) return 'text-emerald-600 bg-emerald-50 border-emerald-100';
    if (score >= 60) return 'text-blue-600 bg-blue-50 border-blue-100';
    if (score >= 40) return 'text-orange-600 bg-orange-50 border-orange-100';
    return 'text-red-600 bg-red-50 border-red-100';
  };

  return (
    <div className="min-h-screen bg-[#FDFDFF] text-slate-900 pb-20 selection:bg-indigo-100 selection:text-indigo-900">
      {/* Navbar */}
      <header className="bg-white/80 backdrop-blur-md border-b border-slate-200 sticky top-0 z-40 transition-all">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-200">
              <TrendingUp className="text-white w-6 h-6" />
            </div>
            <div className="hidden sm:block">
              <h1 className="text-lg font-black text-slate-800 tracking-tight">INVESTWISE</h1>
              <p className="text-[9px] font-bold text-indigo-500 uppercase tracking-[0.2em] leading-none">India's Smart IPO Tracker</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            {lastRefreshed && (
              <div className="hidden lg:flex items-center gap-2 px-4 py-2 bg-slate-100 rounded-full border border-slate-200">
                <Clock className="w-3 h-3 text-slate-400" />
                <span className="text-[10px] font-bold text-slate-500 uppercase">Live as of {lastRefreshed}</span>
              </div>
            )}
            <button 
              onClick={loadData}
              disabled={loading}
              className="p-2.5 bg-indigo-50 text-indigo-600 hover:bg-indigo-600 hover:text-white rounded-xl transition-all disabled:opacity-50 group"
            >
              <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : 'group-hover:rotate-180 transition-transform duration-500'}`} />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Market Tabs */}
        <div className="flex flex-col md:flex-row gap-6 items-end mb-10">
          <div className="flex-1 w-full">
            <h2 className="text-4xl font-black text-slate-900 tracking-tight mb-6">Market Watch</h2>
            
            <div className="flex flex-wrap gap-4">
              <div className="flex bg-slate-100 p-1.5 rounded-2xl border border-slate-200">
                {(['Mainboard', 'SME'] as const).map(seg => (
                  <button
                    key={seg}
                    onClick={() => setActiveSegment(seg)}
                    className={`px-8 py-2.5 rounded-xl text-sm font-black transition-all ${
                      activeSegment === seg ? 'bg-white text-indigo-600 shadow-md' : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    {seg}
                  </button>
                ))}
              </div>

              <div className="flex bg-slate-100 p-1.5 rounded-2xl border border-slate-200">
                {(['All', 'Open', 'Upcoming', 'Closed'] as const).map(stat => (
                  <button
                    key={stat}
                    onClick={() => setActiveStatus(stat)}
                    className={`px-4 py-2.5 rounded-xl text-sm font-bold transition-all ${
                      activeStatus === stat ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                    }`}
                  >
                    {stat}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="relative w-full md:w-80">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
            <input 
              type="text" 
              placeholder="Filter companies..."
              className="w-full pl-12 pr-4 py-3.5 bg-white border border-slate-200 rounded-2xl focus:ring-4 focus:ring-indigo-100 focus:outline-none shadow-sm transition-all font-medium text-slate-700"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        {/* Content Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1,2,3,4,5,6].map(i => (
              <div key={i} className="bg-white h-64 rounded-3xl border border-slate-100 animate-pulse shadow-sm" />
            ))}
          </div>
        ) : error ? (
          <div className="bg-white p-20 rounded-[3rem] text-center border-2 border-dashed border-slate-200 max-w-2xl mx-auto">
            <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-6" />
            <h3 className="text-2xl font-black text-slate-800">Refresh Required</h3>
            <p className="text-slate-500 mt-2 font-medium">{error}</p>
            <button onClick={loadData} className="mt-8 bg-slate-900 text-white px-10 py-4 rounded-2xl font-black hover:scale-105 transition-all">TRY AGAIN</button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredIpos.map(ipo => (
              <IPOCard key={ipo.name} ipo={ipo} onViewDetails={handleOpenDetails} />
            ))}
          </div>
        )}
      </main>

      {/* Details Modal */}
      {selectedIpo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setSelectedIpo(null)} />
          <div className="relative bg-white w-full max-w-4xl max-h-[90vh] rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col animate-in fade-in zoom-in duration-300">
            {/* Modal Header */}
            <div className="p-8 border-b border-slate-100 flex items-start justify-between bg-slate-50/50">
              <div className="flex flex-col gap-2">
                <span className="text-[10px] font-black uppercase tracking-widest text-indigo-500 bg-white px-3 py-1 rounded-full border border-slate-200 w-fit">
                  {selectedIpo.segment} Market
                </span>
                <h2 className="text-3xl font-black text-slate-900 leading-tight">{selectedIpo.name}</h2>
              </div>
              <button 
                onClick={() => setSelectedIpo(null)}
                className="p-3 hover:bg-white hover:shadow-md rounded-2xl transition-all text-slate-400 hover:text-slate-900"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="overflow-y-auto p-8 flex-1">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left: Info Stats */}
                <div className="lg:col-span-1 space-y-6">
                  <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100">
                    <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4">IPO Details</h4>
                    <div className="space-y-4">
                      {[
                        { label: 'Issue Size', value: selectedIpo.issueSize },
                        { label: 'Price Band', value: selectedIpo.priceBand },
                        { label: 'Lot Size', value: selectedIpo.lotSize },
                        { label: 'Listing Date', value: selectedIpo.listingDate || 'TBD' }
                      ].map(item => (
                        <div key={item.label} className="flex justify-between items-center py-2 border-b border-slate-200/50 last:border-0">
                          <span className="text-xs font-bold text-slate-500">{item.label}</span>
                          <span className="text-sm font-black text-slate-800">{item.value}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="bg-indigo-600 p-6 rounded-3xl text-white shadow-xl shadow-indigo-100">
                    <h4 className="text-[10px] font-black text-indigo-200 uppercase tracking-widest mb-4">Live Subscription</h4>
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-bold text-indigo-100">Retail</span>
                        <span className="text-lg font-black">{selectedIpo.subscriptionRatio?.retail || '0.00x'}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-bold text-indigo-100">QIB</span>
                        <span className="text-lg font-black">{selectedIpo.subscriptionRatio?.qib || '0.00x'}</span>
                      </div>
                      <div className="w-full h-1 bg-indigo-500 rounded-full overflow-hidden">
                        <div className="h-full bg-white" style={{ width: '60%' }} />
                      </div>
                      <div className="flex justify-between items-center pt-2">
                        <span className="text-xs font-bold text-indigo-100">Total Status</span>
                        <span className="text-xl font-black text-yellow-300">{selectedIpo.subscriptionRatio?.total || '0.00x'}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right: AI Analysis & Probability */}
                <div className="lg:col-span-2 space-y-8">
                  {analyzing ? (
                    <div className="h-full flex flex-col items-center justify-center p-12 text-center bg-slate-50 rounded-3xl border border-dashed border-slate-200">
                      <div className="w-16 h-16 relative mb-6">
                        <div className="absolute inset-0 border-4 border-indigo-100 rounded-full" />
                        <div className="absolute inset-0 border-4 border-indigo-600 rounded-full border-t-transparent animate-spin" />
                      </div>
                      <h4 className="text-xl font-black text-slate-800">Generating AI Analysis</h4>
                      <p className="text-slate-500 mt-2 font-medium">Sourcing financials, sentiment, and listing probability...</p>
                    </div>
                  ) : analysis ? (
                    <>
                      {/* Buy Probability Score */}
                      <div className={`p-8 rounded-[2rem] border-2 flex flex-col md:flex-row items-center gap-8 ${getProbabilityColor(analysis.probabilityScore)}`}>
                        <div className="relative w-28 h-28 shrink-0">
                          <svg className="w-full h-full -rotate-90">
                            <circle cx="56" cy="56" r="48" className="fill-none stroke-current opacity-10" strokeWidth="12" />
                            <circle 
                              cx="56" cy="56" r="48" className="fill-none stroke-current" strokeWidth="12" 
                              strokeDasharray="301" strokeDashoffset={301 - (301 * analysis.probabilityScore / 100)}
                              strokeLinecap="round"
                            />
                          </svg>
                          <div className="absolute inset-0 flex items-center justify-center flex-col">
                            <span className="text-2xl font-black">{analysis.probabilityScore}%</span>
                            <span className="text-[8px] font-black uppercase">Confidence</span>
                          </div>
                        </div>
                        <div className="flex-1 text-center md:text-left">
                          <div className="flex items-center gap-2 mb-2 justify-center md:justify-start">
                            <Target className="w-5 h-5" />
                            <h4 className="text-xl font-black uppercase tracking-tight">Verdict: {analysis.verdict}</h4>
                          </div>
                          <p className="text-sm font-bold opacity-80 leading-relaxed">{analysis.summary}</p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-4">
                          <h5 className="flex items-center gap-2 text-sm font-black text-emerald-600 uppercase tracking-widest">
                            <ShieldCheck className="w-4 h-4" />
                            Key Strengths
                          </h5>
                          <ul className="space-y-3">
                            {analysis.details.strengths.map((s, idx) => (
                              <li key={idx} className="flex gap-2 text-sm text-slate-600 font-medium">
                                <ChevronRight className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                                {s}
                              </li>
                            ))}
                          </ul>
                        </div>
                        <div className="space-y-4">
                          <h5 className="flex items-center gap-2 text-sm font-black text-orange-600 uppercase tracking-widest">
                            <AlertTriangle className="w-4 h-4" />
                            Potential Risks
                          </h5>
                          <ul className="space-y-3">
                            {analysis.details.risks.map((r, idx) => (
                              <li key={idx} className="flex gap-2 text-sm text-slate-600 font-medium">
                                <ChevronRight className="w-4 h-4 text-orange-400 shrink-0 mt-0.5" />
                                {r}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="p-12 text-center">
                      <p className="text-slate-400">Unable to load analysis. Please close and try again.</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Sources Bottom */}
            {sources.length > 0 && (
              <div className="px-8 py-4 bg-slate-50 border-t border-slate-100 flex items-center gap-4 overflow-x-auto no-scrollbar">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest shrink-0">Data Verified By</span>
                {sources.slice(0, 3).map((s, i) => (
                  <a key={i} href={s.uri} target="_blank" rel="noreferrer" className="text-[10px] font-bold text-slate-500 hover:text-indigo-600 whitespace-nowrap flex items-center gap-1 group">
                    <ExternalLink className="w-3 h-3 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 transition-transform" />
                    {s.title}
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
