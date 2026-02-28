import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { trackDownload as trackDownloadServerFn } from "./api.download";
import { getStats } from "./api.stats";

export const Route = createFileRoute("/")({
  component: Home,
});

// Download tracking function
async function trackDownload(version: string = "0.0.2") {
  try {
    const data = await trackDownloadServerFn({
      data: {
        version,
        referrer: document.referrer || '',
      }
    });

    return data.downloadUrl || "https://github.com/silverbullet-apps/dont-sleep/releases/download/0.0.2/DontSleep-Installer.dmg";
  } catch (error) {
    console.error('Download tracking failed:', error);
    return "https://github.com/silverbullet-apps/dont-sleep/releases/download/0.0.2/DontSleep-Installer.dmg";
  }
}

// Download button component
function DownloadButton({ className, children }: { className: string; children: React.ReactNode }) {
  const [isDownloading, setIsDownloading] = useState(false);

  const handleDownload = async (e: React.MouseEvent) => {
    e.preventDefault();
    setIsDownloading(true);

    try {
      const downloadUrl = await trackDownload();
      window.open(downloadUrl, '_blank');
    } catch (error) {
      console.error('Download failed:', error);
      window.open("https://github.com/silverbullet-apps/dont-sleep/releases/download/0.0.2/DontSleep-Installer.dmg", '_blank');
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <button
      onClick={handleDownload}
      disabled={isDownloading}
      className={className}
    >
      {isDownloading ? 'Starting Download...' : children}
    </button>
  );
}

function LiveStats() {
  const [stats, setStats] = useState<{ totalDownloads: number; topCountries: { country: string; count: number }[] } | null>(null);

  useEffect(() => {
    getStats({ data: {} }).then((data) => {
      if (data.success && 'totalDownloads' in data) {
        setStats({ totalDownloads: data.totalDownloads as number, topCountries: (data.topCountries || []) as { country: string; count: number }[] });
      }
    }).catch(() => {});
  }, []);

  if (!stats) return null;

  const countryFlags: Record<string, string> = {
    US: '\u{1F1FA}\u{1F1F8}', GB: '\u{1F1EC}\u{1F1E7}', DE: '\u{1F1E9}\u{1F1EA}', FR: '\u{1F1EB}\u{1F1F7}',
    CA: '\u{1F1E8}\u{1F1E6}', AU: '\u{1F1E6}\u{1F1FA}', JP: '\u{1F1EF}\u{1F1F5}', NL: '\u{1F1F3}\u{1F1F1}',
    NZ: '\u{1F1F3}\u{1F1FF}', SG: '\u{1F1F8}\u{1F1EC}', HK: '\u{1F1ED}\u{1F1F0}', TR: '\u{1F1F9}\u{1F1F7}',
    ES: '\u{1F1EA}\u{1F1F8}', AT: '\u{1F1E6}\u{1F1F9}', PT: '\u{1F1F5}\u{1F1F9}', CN: '\u{1F1E8}\u{1F1F3}',
  };

  return (
    <div className="mt-16 max-w-2xl mx-auto">
      <div className="bg-white/60 backdrop-blur-sm rounded-2xl border border-gray-200/60 p-6">
        <div className="flex items-center justify-between mb-4">
          <span className="text-sm font-medium text-gray-500 uppercase tracking-wide">Community Stats</span>
          <Link to="/stats" className="text-sm text-blue-600 hover:text-blue-700 font-medium">
            View all &rarr;
          </Link>
        </div>
        <div className="flex items-center gap-8">
          <div>
            <div className="text-3xl font-bold text-gray-900">{stats.totalDownloads.toLocaleString()}</div>
            <div className="text-sm text-gray-500">Total downloads</div>
          </div>
          <div className="h-10 w-px bg-gray-200" />
          <div>
            <div className="text-3xl font-bold text-gray-900">{stats.topCountries.length}+</div>
            <div className="text-sm text-gray-500">Countries</div>
          </div>
          <div className="h-10 w-px bg-gray-200" />
          <div className="flex-1">
            <div className="flex flex-wrap gap-1.5">
              {stats.topCountries.slice(0, 8).map((c) => (
                <span key={c.country} className="text-lg" title={c.country}>
                  {countryFlags[c.country] || '\u{1F30D}'}
                </span>
              ))}
            </div>
            <div className="text-sm text-gray-500 mt-1">Users worldwide</div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50">
      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-20">
        <div className="text-center">
          {/* App Icon */}
          <div className="mx-auto w-24 h-24 bg-gradient-to-br from-blue-500 to-purple-600 rounded-3xl flex items-center justify-center mb-8 shadow-2xl relative overflow-hidden">
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-4xl moon-animation absolute">🌙</span>
              <span className="text-4xl sun-animation absolute">☀️</span>
            </div>
          </div>

          {/* Title */}
          <h1 className="text-5xl md:text-7xl font-extrabold text-gray-900 mb-6 tracking-tight">
            <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              DontSleep
            </span>
          </h1>

          {/* Subtitle */}
          <p className="text-xl md:text-2xl text-gray-500 mb-8 max-w-2xl mx-auto leading-relaxed">
            Keep your Mac awake when you need it. A simple, elegant menu bar app
            that prevents sleep.
          </p>

          {/* Badges */}
          <div className="flex flex-wrap justify-center gap-3 mb-10">
            <span className="inline-flex items-center gap-1.5 bg-green-50 text-green-700 px-4 py-1.5 rounded-full text-sm font-medium border border-green-200">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/></svg>
              100% Free
            </span>
            <span className="inline-flex items-center gap-1.5 bg-blue-50 text-blue-700 px-4 py-1.5 rounded-full text-sm font-medium border border-blue-200">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd"/></svg>
              Apple Notarized
            </span>
            <span className="inline-flex items-center gap-1.5 bg-purple-50 text-purple-700 px-4 py-1.5 rounded-full text-sm font-medium border border-purple-200">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M12.316 3.051a1 1 0 01.633 1.265l-4 12a1 1 0 11-1.898-.632l4-12a1 1 0 011.265-.633zM5.707 6.293a1 1 0 010 1.414L3.414 10l2.293 2.293a1 1 0 11-1.414 1.414l-3-3a1 1 0 010-1.414l3-3a1 1 0 011.414 0zm8.586 0a1 1 0 011.414 0l3 3a1 1 0 010 1.414l-3 3a1 1 0 11-1.414-1.414L16.586 10l-2.293-2.293a1 1 0 010-1.414z" clipRule="evenodd"/></svg>
              Open Source
            </span>
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-4">
            <DownloadButton className="bg-gray-900 text-white px-8 py-4 rounded-xl font-semibold text-lg shadow-lg hover:shadow-xl hover:bg-gray-800 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/></svg>
              Download for macOS
            </DownloadButton>
            <a
              href="https://github.com/silverbullet-apps/dont-sleep"
              target="_blank"
              rel="noopener noreferrer"
              className="px-8 py-4 rounded-xl font-semibold text-lg text-gray-600 hover:text-gray-900 hover:bg-gray-100 transition-all duration-200 flex items-center gap-2"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/></svg>
              View on GitHub
            </a>
          </div>
          <p className="text-sm text-gray-400">macOS 13+ &middot; Apple Silicon & Intel</p>

          {/* Live Stats */}
          <LiveStats />
        </div>
      </div>

      {/* Use Cases Section */}
      <div className="bg-white py-24 border-t border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Why people use DontSleep
            </h2>
            <p className="text-lg text-gray-500 max-w-2xl mx-auto">
              A tiny utility that solves real problems for thousands of Mac users.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Feature 1 */}
            <div className="group p-6 rounded-2xl border border-gray-200 hover:border-green-200 hover:bg-green-50/50 transition-all duration-300">
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Stay Green in Slack</h3>
              <p className="text-gray-500 text-sm leading-relaxed">
                Never appear away when you're working. Keep your status active in Slack and Teams.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="group p-6 rounded-2xl border border-gray-200 hover:border-purple-200 hover:bg-purple-50/50 transition-all duration-300">
              <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3m0 0l3-3m-3 3V10" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Long Downloads</h3>
              <p className="text-gray-500 text-sm leading-relaxed">
                Keep your Mac awake during large file transfers, backups, or system updates.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="group p-6 rounded-2xl border border-gray-200 hover:border-blue-200 hover:bg-blue-50/50 transition-all duration-300">
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Monitor Processes</h3>
              <p className="text-gray-500 text-sm leading-relaxed">
                Keep an eye on builds, renders, or any task that needs your Mac running.
              </p>
            </div>

            {/* Feature 4 */}
            <div className="group p-6 rounded-2xl border border-gray-200 hover:border-orange-200 hover:bg-orange-50/50 transition-all duration-300">
              <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <svg className="w-6 h-6 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Vibe Coding</h3>
              <p className="text-gray-500 text-sm leading-relaxed">
                Don't sleep while AI writes code for you. Perfect for long coding sessions.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* How It Works Section */}
      <div className="py-24 bg-gradient-to-b from-gray-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Simple & Elegant
            </h2>
            <p className="text-lg text-gray-500 max-w-2xl mx-auto">
              DontSleep lives quietly in your menu bar. One click to prevent sleep, another to allow it.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-16 items-center max-w-5xl mx-auto">
            {/* Left side - Features */}
            <div className="space-y-8">
              <div className="flex items-start space-x-4">
                <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center flex-shrink-0">
                  <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h7" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-1">Menu Bar Integration</h3>
                  <p className="text-gray-500 text-sm leading-relaxed">
                    Clear visual indicators - moon when allowing sleep, sun when preventing it.
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center flex-shrink-0">
                  <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-1">Launch at Startup</h3>
                  <p className="text-gray-500 text-sm leading-relaxed">
                    Start with your Mac and begin with sleep prevention enabled automatically.
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center flex-shrink-0">
                  <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-1">Lightweight & Fast</h3>
                  <p className="text-gray-500 text-sm leading-relaxed">
                    Minimal resource usage. No bloat, no unnecessary features.
                  </p>
                </div>
              </div>
            </div>

            {/* Right side - Visual */}
            <div className="flex justify-center">
              <div className="bg-gray-900 rounded-2xl p-8 shadow-2xl w-full max-w-sm">
                <div className="bg-gray-800 rounded-xl p-5 mb-5">
                  <div className="flex items-center justify-center space-x-3">
                    <div className="w-8 h-8 bg-yellow-400 rounded-full flex items-center justify-center">
                      <svg className="w-4 h-4 text-gray-900" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M12 2.25a.75.75 0 01.75.75v2.25a.75.75 0 01-1.5 0V3a.75.75 0 01.75-.75zM7.5 12a4.5 4.5 0 119 0 4.5 4.5 0 01-9 0zM18.894 6.166a.75.75 0 00-1.06-1.06l-1.591 1.59a.75.75 0 101.06 1.061l1.591-1.59zM21.75 12a.75.75 0 01-.75.75h-2.25a.75.75 0 010-1.5H21a.75.75 0 01.75.75zM17.834 18.894a.75.75 0 001.06-1.06l-1.59-1.591a.75.75 0 10-1.061 1.06l1.59 1.591zM12 18a.75.75 0 01.75.75V21a.75.75 0 01-1.5 0v-2.25A.75.75 0 0112 18zM7.758 17.303a.75.75 0 00-1.061-1.06l-1.591 1.59a.75.75 0 001.06 1.061l1.591-1.59zM6 12a.75.75 0 01-.75.75H3a.75.75 0 010-1.5h2.25A.75.75 0 016 12zM6.697 7.757a.75.75 0 001.06-1.06l-1.59-1.591a.75.75 0 00-1.061 1.06l1.59 1.591z" />
                      </svg>
                    </div>
                    <span className="text-white font-medium text-sm">Sleep Prevention Active</span>
                  </div>
                </div>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">Prevent Sleep</span>
                    <span className="text-green-400 font-medium">ON</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">Launch at Startup</span>
                    <span className="text-green-400 font-medium">ON</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">Menu Bar Icon</span>
                    <span className="text-yellow-400">☀️ Sun</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* FAQ Section */}
      <div id="faq" className="bg-white py-24 border-t border-gray-100">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="space-y-4">
            <details className="group bg-gray-50 rounded-xl">
              <summary className="flex items-center justify-between p-6 cursor-pointer list-none">
                <span className="font-semibold text-gray-900">Is DontSleep officially signed and notarized?</span>
                <svg className="w-5 h-5 text-gray-400 group-open:rotate-180 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7"/></svg>
              </summary>
              <div className="px-6 pb-6 text-gray-600 text-sm leading-relaxed space-y-3">
                <p>
                  <strong>Yes!</strong> DontSleep is officially signed with an Apple Developer ID certificate
                  and notarized by Apple. No security warnings, verified by Apple, and safe to install immediately.
                </p>
                <p className="text-gray-400">
                  It's 100% open source - review the code on GitHub anytime.
                </p>
              </div>
            </details>

            <details className="group bg-gray-50 rounded-xl">
              <summary className="flex items-center justify-between p-6 cursor-pointer list-none">
                <span className="font-semibold text-gray-900">Is DontSleep really free?</span>
                <svg className="w-5 h-5 text-gray-400 group-open:rotate-180 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7"/></svg>
              </summary>
              <div className="px-6 pb-6 text-gray-600 text-sm leading-relaxed">
                <p>
                  <strong>Yes, 100% free forever!</strong> No hidden costs, subscriptions, or premium features.
                  We believe essential Mac utilities should be free for everyone.
                </p>
              </div>
            </details>

            <details className="group bg-gray-50 rounded-xl">
              <summary className="flex items-center justify-between p-6 cursor-pointer list-none">
                <span className="font-semibold text-gray-900">How do I use DontSleep?</span>
                <svg className="w-5 h-5 text-gray-400 group-open:rotate-180 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7"/></svg>
              </summary>
              <div className="px-6 pb-6 text-gray-600 text-sm leading-relaxed space-y-2">
                <p>
                  Look for the DontSleep icon in your menu bar. Click it to toggle sleep prevention:
                </p>
                <ul className="list-disc list-inside space-y-1 ml-2">
                  <li><strong>🌙 Moon:</strong> Sleep prevention OFF (normal behavior)</li>
                  <li><strong>☀️ Sun:</strong> Sleep prevention ON (Mac stays awake)</li>
                </ul>
              </div>
            </details>

            <details className="group bg-gray-50 rounded-xl">
              <summary className="flex items-center justify-between p-6 cursor-pointer list-none">
                <span className="font-semibold text-gray-900">Does DontSleep collect my data?</span>
                <svg className="w-5 h-5 text-gray-400 group-open:rotate-180 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7"/></svg>
              </summary>
              <div className="px-6 pb-6 text-gray-600 text-sm leading-relaxed">
                <p>
                  <strong>No.</strong> DontSleep is a local-only app that doesn't collect, store,
                  or transmit any personal data. It works entirely offline.
                </p>
              </div>
            </details>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="bg-gray-900 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="mb-10">
            <h3 className="text-2xl font-bold mb-3">
              Ready to keep your Mac awake?
            </h3>
            <p className="text-gray-400 mb-6">
              Join thousands of Mac users who never worry about sleep again.
            </p>
            <DownloadButton className="bg-white text-gray-900 px-8 py-3 rounded-xl font-semibold shadow-lg hover:shadow-xl hover:bg-gray-100 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed">
              Download Now
            </DownloadButton>
          </div>

          <div className="border-t border-gray-800 pt-8">
            <div className="flex justify-center space-x-8 text-sm mb-6">
              <Link to="/privacy" className="text-gray-400 hover:text-white transition-colors">
                Privacy Policy
              </Link>
              <Link to="/terms" className="text-gray-400 hover:text-white transition-colors">
                Terms of Use
              </Link>
              <a
                href="https://github.com/silverbullet-apps/dont-sleep"
                target="_blank"
                rel="noopener noreferrer"
                className="text-gray-400 hover:text-white transition-colors"
              >
                GitHub
              </a>
              <a
                href="https://denpo.dev"
                target="_blank"
                rel="noopener noreferrer"
                className="text-gray-400 hover:text-white transition-colors"
              >
                More apps by Denis
              </a>
            </div>
            <p className="text-gray-500 text-sm">
              &copy; 2025 DontSleep. Signed & notarized by Apple. Free forever.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
