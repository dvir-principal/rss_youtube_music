import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, 
  ArrowRight, 
  Copy, 
  CheckCircle2, 
  Music, 
  ExternalLink, 
  AlertCircle,
  Loader2,
  Library,
  PlusCircle,
  Rss
} from 'lucide-react';

interface PodcastData {
  rssUrl: string;
  title: string;
  image?: string;
}

export default function App() {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PodcastData | null>(null);
  const [copied, setCopied] = useState(false);

  const handleResolve = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url) return;

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch('/api/resolve-podbean', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to resolve Podbean URL');
      }

      setResult(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    if (result?.rssUrl) {
      navigator.clipboard.writeText(result.rssUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="min-h-screen bg-bg font-sans text-text-main flex items-center justify-center p-4 selection:bg-gray-200">
      <div className="w-full max-w-4xl flex flex-col gap-6">
        {/* Header */}
        <header className="text-center">
          <motion.h1 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-3xl font-bold tracking-tight mb-2"
          >
            Podcast Bridge
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-text-muted"
          >
            Seamlessly migrate your library from Podbean to YouTube Music
          </motion.p>
        </header>

        {/* Main Interface Card */}
        <div className="bg-card rounded-[32px] shadow-[0_10px_40px_rgba(0,0,0,0.04)] border border-border p-8 md:p-12">
          
          {/* Transfer Visual */}
          <div className="flex items-center justify-center gap-10 mb-12">
            <div className="flex flex-col items-center gap-3">
              <div className="w-20 h-20 rounded-[20px] bg-pb-green flex items-center justify-center text-white font-bold text-2xl shadow-lg shadow-pb-green/20">
                Pb
              </div>
              <span className="text-sm font-semibold">Podbean</span>
            </div>

            <div className="text-3xl text-border">→</div>

            <div className="flex flex-col items-center gap-3">
              <div className="w-20 h-20 rounded-[20px] bg-yt-red flex items-center justify-center text-white font-bold text-2xl shadow-lg shadow-yt-red/20">
                YT
              </div>
              <span className="text-sm font-semibold">YT Music</span>
            </div>
          </div>

          <div className="max-w-xl mx-auto space-y-8">
            <form onSubmit={handleResolve} className="space-y-4">
              <div>
                <label className="block text-[11px] font-bold text-text-muted uppercase tracking-widest mb-2 px-1">
                  Paste Podbean URL
                </label>
                <input
                  type="url"
                  required
                  placeholder="https://www.podbean.com/podcast-detail/..."
                  className="w-full px-5 py-4 rounded-xl border-2 border-border focus:border-gray-900 outline-none transition-all text-base placeholder:text-gray-300"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                />
              </div>
              
              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 bg-text-main text-white rounded-xl font-bold text-base hover:opacity-90 active:scale-[0.98] transition-all disabled:opacity-50 disabled:pointer-events-none flex items-center justify-center gap-2"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Start Migration"}
              </button>
            </form>

            {/* Results */}
            <AnimatePresence mode="wait">
              {error && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="p-4 rounded-xl bg-red-50 border border-red-100 flex items-start gap-3"
                >
                  <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                  <p className="text-sm text-red-800 font-medium">{error}</p>
                </motion.div>
              )}

              {result && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-6 pt-6 border-t border-border"
                >
                  <div className="flex items-start gap-5">
                    {result.image ? (
                      <img src={result.image} alt={result.title} referrerPolicy="no-referrer" className="w-24 h-24 rounded-xl object-cover border border-border" />
                    ) : (
                      <div className="w-24 h-24 rounded-xl bg-gray-50 flex items-center justify-center border border-border">
                        <Music className="w-10 h-10 text-gray-300" />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <span className="inline-block px-2 py-1 rounded-md bg-green-50 text-[10px] font-bold text-green-700 uppercase tracking-wider mb-2">
                        Podcast Detected
                      </span>
                      <h3 className="text-xl font-bold truncate">{result.title}</h3>
                      <div className="mt-3 flex items-center gap-2">
                        <div className="flex-1 bg-gray-50 border border-border rounded-lg px-3 py-2 font-mono text-[10px] truncate text-text-muted">
                          {result.rssUrl}
                        </div>
                        <button 
                          onClick={copyToClipboard}
                          className={`p-2 rounded-lg transition-all ${copied ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                        >
                          {copied ? <CheckCircle2 className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* YT Music Instructions */}
                  <div className="bg-gray-50 rounded-2xl p-6 space-y-4">
                    <h4 className="text-sm font-bold flex items-center gap-2">
                      <Library className="w-4 h-4" /> Import Instructions
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                      {[
                        "Open YouTube Music Library",
                        "Filter by 'Podcasts'",
                        "Click 'Add Podcast'",
                        "Choose 'Add by RSS Feed'"
                      ].map((step, i) => (
                        <div key={i} className="flex items-center gap-3 bg-white p-3 rounded-lg border border-border">
                          <span className="w-5 h-5 rounded-full bg-bg flex items-center justify-center font-bold text-[10px]">{i+1}</span>
                          <span className="font-medium text-text-main">{step}</span>
                        </div>
                      ))}
                    </div>
                    <a 
                      href="https://music.youtube.com/library/podcasts" 
                      target="_blank" 
                      rel="noreferrer"
                      className="flex items-center justify-center gap-2 w-full py-3 bg-white border border-border rounded-xl text-xs font-bold hover:bg-gray-100 transition-colors"
                    >
                      Open Library <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Stats Footer */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: "Migrations today", val: "1,248" },
            { label: "Avg. match time", val: "0.8s" },
            { label: "Accuracy", val: "99.4%" }
          ].map((stat, i) => (
            <div key={i} className="bg-card border border-border p-5 rounded-2xl text-center">
              <span className="block text-xl font-bold">{stat.val}</span>
              <span className="text-[10px] text-text-muted font-bold uppercase tracking-wider">{stat.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}


