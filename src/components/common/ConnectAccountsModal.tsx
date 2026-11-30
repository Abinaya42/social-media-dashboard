import React, { useState, useEffect } from 'react';
import { X, PlaySquare, Camera, CheckCircle2, AlertCircle, Key, RefreshCw, ExternalLink, ShieldCheck, Copy, Check } from 'lucide-react';
import { liveMetricsService, ApiConnectionStatus } from '../../services/liveMetricsService';

interface ConnectAccountsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCredentialsUpdated: () => void;
}

export const ConnectAccountsModal: React.FC<ConnectAccountsModalProps> = ({
  isOpen,
  onClose,
  onCredentialsUpdated
}) => {
  const [activeTab, setActiveTab] = useState<'youtube' | 'instagram' | 'deployment'>('youtube');
  const [youtubeKey, setYoutubeKey] = useState('');
  const [instagramToken, setInstagramToken] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [showToken, setShowToken] = useState(false);

  // Testing states
  const [testingYt, setTestingYt] = useState(false);
  const [ytResult, setYtResult] = useState<{ success: boolean; message: string; data?: any } | null>(null);

  const [testingIg, setTestingIg] = useState(false);
  const [igResult, setIgResult] = useState<{ success: boolean; message: string; data?: any } | null>(null);

  const [copiedVar, setCopiedVar] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [status, setStatus] = useState<ApiConnectionStatus>({
    isYouTubeConnected: false,
    isInstagramConnected: false,
    youtubeSource: 'NONE',
    instagramSource: 'NONE',
    lastSyncedAt: null
  });

  useEffect(() => {
    if (isOpen) {
      setYoutubeKey(liveMetricsService.getYouTubeApiKey());
      setInstagramToken(liveMetricsService.getMetaGraphToken());
      setStatus(liveMetricsService.getConnectionStatus());
      setYtResult(null);
      setIgResult(null);
      setSaveSuccess(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleTestYouTube = async () => {
    if (!youtubeKey.trim()) {
      setYtResult({ success: false, message: 'Please enter a YouTube Data API v3 key first.' });
      return;
    }
    setTestingYt(true);
    setYtResult(null);
    const res = await liveMetricsService.testYouTubeConnection(youtubeKey.trim());
    setTestingYt(false);
    if (res.success && res.data) {
      setYtResult({
        success: true,
        message: `Verified! Connected to "${res.data.title}" • ${res.data.subscribers.toLocaleString()} subscribers • ${res.data.views.toLocaleString()} total views`,
        data: res.data
      });
    } else {
      setYtResult({
        success: false,
        message: res.error || 'Failed to connect. Please check your API key and permissions in Google Cloud Console.'
      });
    }
  };

  const handleTestInstagram = async () => {
    if (!instagramToken.trim()) {
      setIgResult({ success: false, message: 'Please enter a Meta Graph API Access Token first.' });
      return;
    }
    setTestingIg(true);
    setIgResult(null);
    const res = await liveMetricsService.testInstagramConnection(instagramToken.trim());
    setTestingIg(false);
    if (res.success && res.data) {
      setIgResult({
        success: true,
        message: `Verified! Connected to "${res.data.name}" • ${res.data.followers.toLocaleString()} followers • ${res.data.posts.toLocaleString()} media posts`,
        data: res.data
      });
    } else {
      setIgResult({
        success: false,
        message: res.error || 'Failed to connect. Please check your Meta Graph Access Token and permissions.'
      });
    }
  };

  const handleSave = () => {
    liveMetricsService.saveCredentials(youtubeKey, instagramToken);
    setStatus(liveMetricsService.getConnectionStatus());
    setSaveSuccess(true);
    onCredentialsUpdated();
    setTimeout(() => {
      setSaveSuccess(false);
      onClose();
    }, 1200);
  };

  const handleDisconnect = () => {
    liveMetricsService.saveCredentials('', '');
    setYoutubeKey('');
    setInstagramToken('');
    setYtResult(null);
    setIgResult(null);
    setStatus(liveMetricsService.getConnectionStatus());
    onCredentialsUpdated();
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedVar(label);
    setTimeout(() => setCopiedVar(null), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-xl shadow-2xl border border-emerald-100 max-w-2xl w-full max-h-[92vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-emerald-100 bg-emerald-50/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-emerald-600 flex items-center justify-center text-white shadow-sm">
              <Key className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-gray-900 tracking-tight flex items-center gap-2">
                Connect Social Media APIs
                <span className="text-[10px] uppercase font-mono tracking-wider px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-semibold border border-emerald-200">
                  Live Sync
                </span>
              </h2>
              <p className="text-xs text-gray-500 mt-0.5">
                Connect real YouTube & Instagram accounts to stream real-time metrics into Social Synce.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Live Status Summary Bar */}
        <div className="bg-gray-50/80 px-6 py-2.5 border-b border-gray-100 flex items-center justify-between text-xs text-gray-600">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5">
              <span className={`w-2 h-2 rounded-full ${status.isYouTubeConnected ? 'bg-emerald-500 animate-pulse' : 'bg-gray-300'}`} />
              <span className="font-medium text-gray-700">YouTube:</span>
              <span className={status.isYouTubeConnected ? 'text-emerald-700 font-semibold' : 'text-gray-400'}>
                {status.isYouTubeConnected ? `Live (${status.youtubeSource})` : 'Disconnected'}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className={`w-2 h-2 rounded-full ${status.isInstagramConnected ? 'bg-emerald-500 animate-pulse' : 'bg-gray-300'}`} />
              <span className="font-medium text-gray-700">Instagram:</span>
              <span className={status.isInstagramConnected ? 'text-emerald-700 font-semibold' : 'text-gray-400'}>
                {status.isInstagramConnected ? `Live (${status.instagramSource})` : 'Disconnected'}
              </span>
            </div>
          </div>
          {status.lastSyncedAt && (
            <span className="text-[11px] text-gray-400 font-mono">
              Last synced: {new Date(status.lastSyncedAt).toLocaleTimeString()}
            </span>
          )}
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-gray-200 px-6 gap-2 bg-white">
          <button
            onClick={() => setActiveTab('youtube')}
            className={`flex items-center gap-2 py-3 px-3 text-xs font-semibold border-b-2 transition-colors ${
              activeTab === 'youtube'
                ? 'border-emerald-600 text-emerald-800'
                : 'border-transparent text-gray-500 hover:text-gray-900'
            }`}
          >
            <PlaySquare className="w-4 h-4 text-red-600" />
            YouTube Data API v3
          </button>
          <button
            onClick={() => setActiveTab('instagram')}
            className={`flex items-center gap-2 py-3 px-3 text-xs font-semibold border-b-2 transition-colors ${
              activeTab === 'instagram'
                ? 'border-emerald-600 text-emerald-800'
                : 'border-transparent text-gray-500 hover:text-gray-900'
            }`}
          >
            <Camera className="w-4 h-4 text-pink-600" />
            Meta Graph API (Instagram)
          </button>
          <button
            onClick={() => setActiveTab('deployment')}
            className={`flex items-center gap-2 py-3 px-3 text-xs font-semibold border-b-2 transition-colors ${
              activeTab === 'deployment'
                ? 'border-emerald-600 text-emerald-800'
                : 'border-transparent text-gray-500 hover:text-gray-900'
            }`}
          >
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            Render Environment Setup
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-5 flex-1">
          {activeTab === 'youtube' && (
            <div className="space-y-4">
              <div className="p-3.5 bg-emerald-50/60 rounded-lg border border-emerald-100 text-xs text-emerald-900 space-y-1">
                <p className="font-semibold flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-700" />
                  YouTube Channel Live Metrics
                </p>
                <p className="text-emerald-800/80 leading-relaxed">
                  Fetches live subscribers, total views, video count, and real-time like/comment engagement for your channels using YouTube Data API v3.
                </p>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-semibold text-gray-700">
                  YouTube Data API Key (Google Cloud Console)
                </label>
                <div className="relative">
                  <input
                    type={showKey ? 'text' : 'password'}
                    value={youtubeKey}
                    onChange={(e) => setYoutubeKey(e.target.value)}
                    placeholder="AIzaSy..."
                    className="w-full px-3.5 py-2.5 pr-20 text-xs font-mono bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowKey(!showKey)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[11px] font-medium text-gray-500 hover:text-gray-800 px-2 py-1 rounded bg-gray-100"
                  >
                    {showKey ? 'Hide' : 'Show'}
                  </button>
                </div>
                <p className="text-[11px] text-gray-400">
                  Stored securely in your local session or injected directly via <code className="text-emerald-700 bg-emerald-50 px-1 py-0.5 rounded">VITE_YOUTUBE_API_KEY</code> on Render.
                </p>
              </div>

              {/* Test Button & Result */}
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={handleTestYouTube}
                  disabled={testingYt}
                  className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-800 transition-colors disabled:opacity-50"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${testingYt ? 'animate-spin' : ''}`} />
                  {testingYt ? 'Testing Connection...' : 'Test Connection & Fetch Live Stats'}
                </button>

                {ytResult && (
                  <div
                    className={`p-3 rounded-lg text-xs flex items-start gap-2.5 border ${
                      ytResult.success
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                        : 'bg-red-50 border-red-200 text-red-900'
                    }`}
                  >
                    {ytResult.success ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                    ) : (
                      <AlertCircle className="w-4 h-4 text-red-600 mt-0.5 shrink-0" />
                    )}
                    <span className="leading-relaxed">{ytResult.message}</span>
                  </div>
                )}
              </div>

              {/* Instructions Guide */}
              <div className="border border-gray-200 rounded-lg p-3.5 bg-gray-50 text-xs space-y-2">
                <span className="font-semibold text-gray-700 block">How to get your free YouTube API Key:</span>
                <ol className="list-decimal list-inside space-y-1 text-gray-600 text-[11px] leading-relaxed">
                  <li>Go to the <a href="https://console.cloud.google.com/" target="_blank" rel="noreferrer" className="text-emerald-600 hover:underline inline-flex items-center gap-0.5">Google Cloud Console <ExternalLink className="w-3 h-3" /></a> and create or select a project.</li>
                  <li>Search for <strong>"YouTube Data API v3"</strong> and click <strong>Enable</strong>.</li>
                  <li>Go to <strong>Credentials</strong> &rarr; <strong>Create Credentials</strong> &rarr; <strong>API Key</strong>.</li>
                  <li>Copy and paste your key above, then click <em>Test Connection</em>.</li>
                </ol>
              </div>
            </div>
          )}

          {activeTab === 'instagram' && (
            <div className="space-y-4">
              <div className="p-3.5 bg-pink-50/60 rounded-lg border border-pink-100 text-xs text-pink-900 space-y-1">
                <p className="font-semibold flex items-center gap-1.5">
                  <Camera className="w-4 h-4 text-pink-600" />
                  Instagram Professional / Business Account Metrics
                </p>
                <p className="text-pink-800/80 leading-relaxed">
                  Fetches live follower count, media count, and engagement stats for connected Instagram business/creator profiles via Meta Graph API.
                </p>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-semibold text-gray-700">
                  Meta Graph API User / Page Access Token
                </label>
                <div className="relative">
                  <input
                    type={showToken ? 'text' : 'password'}
                    value={instagramToken}
                    onChange={(e) => setInstagramToken(e.target.value)}
                    placeholder="EAAB..."
                    className="w-full px-3.5 py-2.5 pr-20 text-xs font-mono bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowToken(!showToken)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[11px] font-medium text-gray-500 hover:text-gray-800 px-2 py-1 rounded bg-gray-100"
                  >
                    {showToken ? 'Hide' : 'Show'}
                  </button>
                </div>
                <p className="text-[11px] text-gray-400">
                  Stored securely in your local session or injected directly via <code className="text-pink-700 bg-pink-50 px-1 py-0.5 rounded">VITE_META_GRAPH_ACCESS_TOKEN</code> on Render.
                </p>
              </div>

              {/* Test Button & Result */}
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={handleTestInstagram}
                  disabled={testingIg}
                  className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-800 transition-colors disabled:opacity-50"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${testingIg ? 'animate-spin' : ''}`} />
                  {testingIg ? 'Testing Connection...' : 'Test Connection & Fetch Live Stats'}
                </button>

                {igResult && (
                  <div
                    className={`p-3 rounded-lg text-xs flex items-start gap-2.5 border ${
                      igResult.success
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                        : 'bg-red-50 border-red-200 text-red-900'
                    }`}
                  >
                    {igResult.success ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                    ) : (
                      <AlertCircle className="w-4 h-4 text-red-600 mt-0.5 shrink-0" />
                    )}
                    <span className="leading-relaxed">{igResult.message}</span>
                  </div>
                )}
              </div>

              {/* Instructions Guide */}
              <div className="border border-gray-200 rounded-lg p-3.5 bg-gray-50 text-xs space-y-2">
                <span className="font-semibold text-gray-700 block">How to get your Meta Graph API Access Token:</span>
                <ol className="list-decimal list-inside space-y-1 text-gray-600 text-[11px] leading-relaxed">
                  <li>Visit <a href="https://developers.facebook.com/tools/explorer/" target="_blank" rel="noreferrer" className="text-emerald-600 hover:underline inline-flex items-center gap-0.5">Meta Graph API Explorer <ExternalLink className="w-3 h-3" /></a>.</li>
                  <li>Select your Meta App and add permissions: <code className="bg-gray-200 px-1 py-0.5 rounded text-[10px]">instagram_basic</code>, <code className="bg-gray-200 px-1 py-0.5 rounded text-[10px]">instagram_business_basic</code>, <code className="bg-gray-200 px-1 py-0.5 rounded text-[10px]">instagram_business_manage_insights</code>, <code className="bg-gray-200 px-1 py-0.5 rounded text-[10px]">pages_show_list</code>.</li>
                  <li>Ensure your Instagram account is switched to <strong>Creator</strong> or <strong>Business</strong> (Personal Instagram accounts are not supported by Graph API).</li>
                  <li>Click <strong>Generate Access Token</strong> and authorize your Instagram account.</li>
                  <li>Paste the generated token above and test connection.</li>
                </ol>
              </div>
            </div>
          )}

          {activeTab === 'deployment' && (
            <div className="space-y-4">
              <div className="p-3.5 bg-emerald-50 rounded-lg border border-emerald-100 text-xs text-emerald-900 space-y-1">
                <p className="font-semibold">Production Deployment on Render</p>
                <p className="text-emerald-800/80 leading-relaxed">
                  To persist these keys automatically across all client sessions on your live Render website, configure them in your Render Dashboard under <strong>Environment Variables</strong>.
                </p>
              </div>

              <div className="space-y-3">
                <div className="border border-gray-200 rounded-lg p-3 bg-white space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-semibold text-emerald-800">VITE_YOUTUBE_API_KEY</span>
                    <button
                      onClick={() => copyToClipboard('VITE_YOUTUBE_API_KEY', 'yt')}
                      className="inline-flex items-center gap-1 text-[11px] text-gray-500 hover:text-emerald-700 px-2 py-1 rounded bg-gray-50 hover:bg-gray-100"
                    >
                      {copiedVar === 'yt' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                      {copiedVar === 'yt' ? 'Copied' : 'Copy Name'}
                    </button>
                  </div>
                  <p className="text-[11px] text-gray-500">
                    Your Google Cloud YouTube Data API v3 key. Used by the live dashboard to query real channels and videos.
                  </p>
                </div>

                <div className="border border-gray-200 rounded-lg p-3 bg-white space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-semibold text-emerald-800">VITE_META_GRAPH_ACCESS_TOKEN</span>
                    <button
                      onClick={() => copyToClipboard('VITE_META_GRAPH_ACCESS_TOKEN', 'meta')}
                      className="inline-flex items-center gap-1 text-[11px] text-gray-500 hover:text-emerald-700 px-2 py-1 rounded bg-gray-50 hover:bg-gray-100"
                    >
                      {copiedVar === 'meta' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                      {copiedVar === 'meta' ? 'Copied' : 'Copy Name'}
                    </button>
                  </div>
                  <p className="text-[11px] text-gray-500">
                    Your Meta Graph API token for querying live Instagram followers and engagement metrics.
                  </p>
                </div>
              </div>

              <div className="p-3 bg-gray-50 rounded-lg border border-gray-200 text-xs text-gray-600 space-y-1.5">
                <span className="font-semibold text-gray-800">Steps to set on Render:</span>
                <ol className="list-decimal list-inside space-y-1 text-[11px]">
                  <li>Open your service at <a href="https://dashboard.render.com" target="_blank" rel="noreferrer" className="text-emerald-600 hover:underline">dashboard.render.com</a></li>
                  <li>Click <strong>Environment</strong> in the left sidebar menu</li>
                  <li>Click <strong>Add Environment Variable</strong> and paste the variable names & keys</li>
                  <li>Click <strong>Save Changes</strong> (Render will automatically re-deploy with live API keys active)</li>
                </ol>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-3.5 bg-gray-50 border-t border-gray-200 flex items-center justify-between">
          <button
            type="button"
            onClick={handleDisconnect}
            className="px-3.5 py-2 text-xs font-semibold text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 rounded-lg transition-colors flex items-center gap-1.5"
          >
            Reset / Disconnect
          </button>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-gray-700 hover:bg-gray-200 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="px-5 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-sm transition-colors flex items-center gap-1.5"
            >
              {saveSuccess ? (
                <>
                  <Check className="w-4 h-4" />
                  Saved & Syncing!
                </>
              ) : (
                'Save & Sync Live Metrics'
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
