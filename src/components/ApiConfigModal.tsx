'use client';

import React, { useState, useEffect } from 'react';
import { 
  X, 
  Key, 
  Database, 
  Sparkles, 
  CheckCircle, 
  AlertCircle, 
  ExternalLink, 
  Save, 
  HelpCircle,
  ShieldAlert
} from 'lucide-react';
import { EduStorage, ApiSettings } from '@/lib/storage';
import { isSupabaseConfigured } from '@/lib/supabase';

interface ApiConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ApiConfigModal({ isOpen, onClose }: ApiConfigModalProps) {
  const [geminiKey, setGeminiKey] = useState('');
  const [supabaseUrl, setSupabaseUrl] = useState('');
  const [supabaseAnonKey, setSupabaseAnonKey] = useState('');
  const [isSaved, setIsSaved] = useState(false);
  const [testingStatus, setTestingStatus] = useState<'idle' | 'testing' | 'success' | 'error'>('idle');
  const [testMessage, setTestMessage] = useState('');

  useEffect(() => {
    if (isOpen) {
      const settings = EduStorage.getApiSettings();
      setGeminiKey(settings.geminiApiKey || process.env.NEXT_PUBLIC_GEMINI_API_KEY || '');
      setSupabaseUrl(settings.supabaseUrl || process.env.NEXT_PUBLIC_SUPABASE_URL || '');
      setSupabaseAnonKey(settings.supabaseAnonKey || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '');
      setIsSaved(false);
      setTestingStatus('idle');
      setTestMessage('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSave = () => {
    const newSettings: ApiSettings = {
      geminiApiKey: geminiKey.trim(),
      supabaseUrl: supabaseUrl.trim(),
      supabaseAnonKey: supabaseAnonKey.trim(),
    };
    EduStorage.setApiSettings(newSettings);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  const handleTestGemini = async () => {
    setTestingStatus('testing');
    setTestMessage('Connecting to Google Gemini API...');

    try {
      const res = await fetch('/api/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: 'An algorithm is a finite sequence of instructions to solve a computational problem.',
          targetLanguage: 'Kannada',
          apiKeyOverride: geminiKey.trim() || undefined,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setTestingStatus('success');
        setTestMessage(`Success! Model connected: ${data.modelUsed}. Academic translation verified.`);
      } else {
        setTestingStatus('error');
        setTestMessage(`Error: ${data.error || 'Failed to connect'}`);
      }
    } catch (e: unknown) {
      setTestingStatus('error');
      setTestMessage(`Network Error: ${e instanceof Error ? e.message : 'Unknown'}`);
    }
  };

  const supabaseLive = isSupabaseConfigured() || (Boolean(supabaseUrl) && Boolean(supabaseAnonKey));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in">
      <div className="relative w-full max-w-2xl rounded-2xl bg-white p-6 shadow-2xl border border-slate-200">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-academic-100 text-academic-700">
              <Key className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">EduTranslate API & System Configuration</h2>
              <p className="text-xs text-slate-500">Configure your Gemini AI and Supabase credentials or use the built-in demo engine.</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="mt-5 space-y-6 max-h-[70vh] overflow-y-auto pr-1">
          {/* Status Overview Card */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-3 rounded-xl border border-slate-200 bg-slate-50 flex items-center gap-3">
              <div className={`p-2 rounded-lg ${geminiKey ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                <Sparkles className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-800">Gemini AI Translation</p>
                <p className="text-[11px] text-slate-500">
                  {geminiKey ? 'Custom API Key Configured' : 'EduTranslate Demo Engine Active'}
                </p>
              </div>
            </div>

            <div className="p-3 rounded-xl border border-slate-200 bg-slate-50 flex items-center gap-3">
              <div className={`p-2 rounded-lg ${supabaseLive ? 'bg-emerald-100 text-emerald-700' : 'bg-blue-100 text-blue-700'}`}>
                <Database className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-800">Database & Storage</p>
                <p className="text-[11px] text-slate-500">
                  {supabaseLive ? 'Supabase PostgreSQL Ready' : 'Local Persistence (Demo Mode)'}
                </p>
              </div>
            </div>
          </div>

          {/* Gemini AI Key Input */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-academic-600" />
                Google Gemini API Key
              </label>
              <a 
                href="https://aistudio.google.com/app/apikey" 
                target="_blank" 
                rel="noreferrer"
                className="text-[11px] font-semibold text-academic-600 hover:text-academic-800 flex items-center gap-1"
              >
                <span>Get Free Key (Google AI Studio)</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
            <div className="relative">
              <input 
                type="password"
                placeholder="AIzaSy..."
                value={geminiKey}
                onChange={(e) => setGeminiKey(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-academic-500 font-mono"
              />
            </div>
            <p className="text-[11px] text-slate-500">
              Used to perform context-aware academic translation preserving formulas, code, and technical terminology. If left blank, the application uses EduTranslate&apos;s intelligent academic fallback dictionary.
            </p>
          </div>

          {/* Supabase Configuration */}
          <div className="space-y-3 pt-2 border-t border-slate-100">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <Database className="h-3.5 w-3.5 text-blue-600" />
                Supabase Credentials (Optional for cloud sync)
              </label>
              <a 
                href="https://supabase.com/dashboard" 
                target="_blank" 
                rel="noreferrer"
                className="text-[11px] font-semibold text-academic-600 hover:text-academic-800 flex items-center gap-1"
              >
                <span>Supabase Console</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>

            <div className="space-y-2">
              <input 
                type="text"
                placeholder="https://xyzcompany.supabase.co"
                value={supabaseUrl}
                onChange={(e) => setSupabaseUrl(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-academic-500 font-mono"
              />
              <input 
                type="password"
                placeholder="eyJh... (anon public key)"
                value={supabaseAnonKey}
                onChange={(e) => setSupabaseAnonKey(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-academic-500 font-mono"
              />
            </div>
            <p className="text-[11px] text-slate-500">
              To use real Supabase tables, copy and run the schema file <code className="bg-slate-100 px-1 py-0.5 rounded text-slate-800 font-mono text-[10px]">supabase/schema.sql</code> inside your Supabase SQL Editor.
            </p>
          </div>

          {/* Test Status feedback */}
          {testMessage && (
            <div className={`p-3 rounded-xl text-xs flex items-start gap-2.5 ${
              testingStatus === 'success' 
                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' 
                : testingStatus === 'error'
                  ? 'bg-rose-50 text-rose-800 border border-rose-200'
                  : 'bg-blue-50 text-academic-800 border border-blue-200'
            }`}>
              {testingStatus === 'success' ? (
                <CheckCircle className="h-4 w-4 text-emerald-600 flex-shrink-0 mt-0.5" />
              ) : testingStatus === 'error' ? (
                <AlertCircle className="h-4 w-4 text-rose-600 flex-shrink-0 mt-0.5" />
              ) : (
                <Sparkles className="h-4 w-4 text-academic-600 flex-shrink-0 mt-0.5 animate-spin" />
              )}
              <div className="space-y-1">
                <p className="font-semibold">{testMessage}</p>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
          <button
            onClick={handleTestGemini}
            disabled={testingStatus === 'testing'}
            className="px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors flex items-center gap-1.5"
          >
            <Sparkles className="h-3.5 w-3.5 text-academic-600" />
            <span>{testingStatus === 'testing' ? 'Testing Connection...' : 'Test AI Connection'}</span>
          </button>

          <div className="flex items-center gap-2">
            {isSaved && (
              <span className="text-xs font-semibold text-emerald-600 flex items-center gap-1 animate-in fade-in">
                <CheckCircle className="h-3.5 w-3.5" /> Saved
              </span>
            )}
            <button
              onClick={handleSave}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-academic-600 hover:bg-academic-700 shadow-md shadow-academic-500/20 transition-all flex items-center gap-1.5"
            >
              <Save className="h-3.5 w-3.5" />
              <span>Save Settings</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
