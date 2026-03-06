import React, { useState, useEffect } from 'react';
import { Shield, ShieldAlert, ShieldCheck, Search, Activity, Server, Lock } from 'lucide-react';

const MaliciousUrlDetector = () => {
  const [urlInput, setUrlInput] = useState('');
  const [scanResult, setScanResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [recentScans, setRecentScans] = useState([]);
  const [errorMsg, setErrorMsg] = useState('');

  // Load Initial Demo Data
  useEffect(() => {
    setRecentScans([
      { id: 1, url: 'google.com', status: 'safe', timestamp: 'Session Start' },
      { id: 2, url: 'test-malware-site.xyz', status: 'malicious', timestamp: 'Session Start' },
    ]);
  }, []);

  const handleScan = async (e) => {
    e.preventDefault();
    if (!urlInput) return;

    setLoading(true);
    setScanResult(null);
    setErrorMsg('');

    try {
      // 1. Connect to your Java Spring Boot Backend
      const response = await fetch('http://localhost:9090/api/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: urlInput }),
      });

      if (!response.ok) {
        throw new Error('Failed to connect to Java Server. Is it running on Port 8080?');
      }

      const resultData = await response.json();
      
      // 2. Set the result from Java Logic
      setScanResult(resultData);

      // 3. Update local history table
      const newScan = {
        id: Date.now(),
        url: resultData.url,
        status: resultData.isSafe ? 'safe' : 'malicious',
        timestamp: 'Just now'
      };
      setRecentScans(prev => [newScan, ...prev].slice(0, 5));

    } catch (error) {
      console.error("Scan failed:", error);
      setErrorMsg("Error: Could not connect to Java Backend. Please ensure the Spring Boot server is running.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-50 font-sans selection:bg-blue-500 selection:text-white">
      {/* Navbar */}
      <nav className="border-b border-slate-800 bg-slate-900/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 text-blue-400">
            <Shield className="w-8 h-8" />
            <span className="text-xl font-bold tracking-tight text-white">Malacious Url Detector</span>
          </div>
          <div className="flex gap-4 text-xs md:text-sm text-slate-400">
             <div className="flex items-center gap-1">
                <Server className="w-4 h-4" />
                <span>Java Backend Connected</span>
             </div>
             <div className="flex items-center gap-1">
                <Lock className="w-4 h-4" />
                <span>Local Session</span>
             </div>
          </div>
        </div>
      </nav>

      <main className="max-w-4xl mx-auto px-4 py-12">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-extrabold mb-4 bg-gradient-to-r from-blue-400 to-indigo-500 bg-clip-text text-transparent">
            Malicious URL Detector
          </h1>
          <p className="text-slate-400 text-lg max-w-2xl mx-auto">
            Real-time threat analysis powered by Java Spring Boot and Kaggle Datasets.
          </p>
        </div>

        {/* Input Form */}
        <div className="bg-slate-800/50 p-3 rounded-2xl border border-slate-700 shadow-xl mb-10 ring-1 ring-white/5 focus-within:ring-blue-500/50 transition-all">
          <form onSubmit={handleScan} className="flex flex-col md:flex-row gap-2">
            <div className="relative flex-grow">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Search className="w-5 h-5 text-slate-500" />
              </div>
              <input
                type="text"
                placeholder="Enter URL to analyze (e.g., google.com)..."
                className="w-full bg-transparent text-white pl-12 pr-4 py-4 rounded-xl focus:outline-none placeholder-slate-500"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
              />
            </div>
            <button
              type="submit"
              disabled={loading || !urlInput}
              className={`px-8 py-4 rounded-xl font-bold transition-all flex items-center justify-center gap-2 min-w-[160px]
                ${loading 
                  ? 'bg-slate-700 text-slate-400 cursor-not-allowed' 
                  : 'bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-600/20 hover:scale-[1.02]'
                }`}
            >
              {loading ? (
                <>
                  <Activity className="w-5 h-5 animate-spin" />
                  Scanning...
                </>
              ) : (
                'Scan Now'
              )}
            </button>
          </form>
        </div>

        {/* Error Message */}
        {errorMsg && (
          <div className="mb-8 p-4 bg-red-900/20 border border-red-500/50 rounded-xl text-red-200 text-center text-sm">
            {errorMsg}
          </div>
        )}

        {/* Scan Results */}
        {scanResult && (
          <div className="animate-fade-in-up mb-12">
            <div className={`p-6 rounded-2xl border ${scanResult.isSafe ? 'bg-emerald-900/10 border-emerald-500/30' : 'bg-red-900/10 border-red-500/30'}`}>
              <div className="flex flex-col md:flex-row items-start gap-6">
                
                {/* Status Icon */}
                <div className={`p-4 rounded-full shrink-0 ${scanResult.isSafe ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'}`}>
                  {scanResult.isSafe ? <ShieldCheck className="w-10 h-10" /> : <ShieldAlert className="w-10 h-10" />}
                </div>

                {/* Details */}
                <div className="flex-grow w-full">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className={`text-2xl font-bold ${scanResult.isSafe ? 'text-emerald-400' : 'text-red-400'}`}>
                      {scanResult.isSafe ? 'Safe URL Detected' : 'Malicious Threat Detected'}
                    </h3>
                    <span className="px-3 py-1 bg-slate-800 rounded text-xs font-mono text-slate-400 border border-slate-700">
                      HTTP 200 OK
                    </span>
                  </div>
                  
                  <p className="text-slate-300 mb-6 text-lg">{scanResult.details}</p>
                  
                  {/* Stats Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-700/50 flex justify-between items-center">
                      <span className="text-slate-500">Threat Level</span>
                      <span className={`font-mono font-bold ${scanResult.isSafe ? 'text-emerald-400' : 'text-red-400'}`}>
                        {scanResult.threatLevel}
                      </span>
                    </div>
                    {/* NEW CODE */}
<div className="flex justify-between items-center text-sm">
  <span className="text-gray-500">Engine Source</span>
  {/* Use the dynamic variable we added to the Java response */}
  <span className="text-blue-400 font-mono">
    {scanResult?.engine || "Java + Kaggle DB"}
  </span>
</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Recent History Table */}
        <div className="mt-16 pt-8 border-t border-slate-800/50">
          <h3 className="text-lg font-semibold text-slate-300 mb-6 flex items-center gap-2">
            <Activity className="w-5 h-5 text-blue-500" />
            Session Scan History
          </h3>
          <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900/40">
            <table className="w-full text-left text-sm text-slate-400">
              <thead className="bg-slate-800/50 text-slate-200 font-medium">
                <tr>
                  <th className="px-6 py-4">URL</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/50">
                {recentScans.map((scan) => (
                  <tr key={scan.id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="px-6 py-4 font-mono truncate max-w-[150px] md:max-w-xs text-slate-300">
                      {scan.url}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium
                        ${scan.status === 'safe' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'}`}>
                        {scan.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right text-slate-500">
                      {scan.timestamp}
                    </td>
                  </tr>
                ))}
                {recentScans.length === 0 && (
                  <tr>
                    <td colSpan="3" className="px-6 py-8 text-center text-slate-600">
                      No scans yet. Try entering a URL above.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
};

export default MaliciousUrlDetector;