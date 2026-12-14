'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  BookOpen, 
  Sparkles, 
  GraduationCap, 
  Settings, 
  Database, 
  ShieldCheck, 
  RefreshCw,
  LogOut,
  Bell,
  Users
} from 'lucide-react';
import { UserProfile, UserRole } from '@/types';
import { EduStorage } from '@/lib/storage';
import { isSupabaseConfigured } from '@/lib/supabase';
import { DEMO_STUDENTS, DEMO_FACULTIES } from '@/data/demoData';

interface NavbarProps {
  currentUser: UserProfile;
  onUserChange: (user: UserProfile) => void;
  onOpenSettings: () => void;
  onLogout: () => void;
  onOpenNotifications: () => void;
  unreadNotifsCount?: number;
}

export default function Navbar({ 
  currentUser, 
  onUserChange, 
  onOpenSettings,
  onLogout,
  onOpenNotifications,
  unreadNotifsCount = 0
}: NavbarProps) {
  const [supabaseActive, setSupabaseActive] = useState(false);
  const [geminiActive, setGeminiActive] = useState(false);
  const [showAccountDropdown, setShowAccountDropdown] = useState(false);

  useEffect(() => {
    setSupabaseActive(isSupabaseConfigured());
    const settings = EduStorage.getApiSettings();
    setGeminiActive(
      Boolean(process.env.NEXT_PUBLIC_GEMINI_API_KEY || settings.geminiApiKey)
    );
  }, []);

  const handleSelectUser = (user: UserProfile) => {
    EduStorage.setCurrentUser(user);
    onUserChange(user);
    setShowAccountDropdown(false);
  };

  const handleResetData = () => {
    if (confirm('Reset demo documents, submissions, and verified library to default state?')) {
      EduStorage.resetDemoData();
      window.location.reload();
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/80 shadow-sm">
      <div className="flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-academic-600 to-sky-400 text-white shadow-md shadow-academic-500/20 group-hover:scale-105 transition-transform">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-xl font-bold tracking-tight text-slate-900">
                  Edu<span className="text-academic-600">Translate</span>
                </span>
                <span className="inline-flex items-center rounded-full bg-blue-50 px-2 py-0.5 text-xs font-semibold text-academic-700 ring-1 ring-inset ring-blue-700/10">
                  Academic AI
                </span>
              </div>
              <p className="text-[11px] font-medium text-slate-500 hidden sm:block">
                Multilingual Academic Translation & Faculty Verification
              </p>
            </div>
          </Link>
        </div>

        {/* Center / System Status Badges */}
        <div className="hidden md:flex items-center gap-2.5">
          <div 
            onClick={onOpenSettings}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium cursor-pointer transition-colors bg-slate-100 hover:bg-slate-200 text-slate-700"
            title="Click to configure Gemini API Key"
          >
            <Sparkles className={`h-3.5 w-3.5 ${geminiActive ? 'text-emerald-500' : 'text-amber-500'}`} />
            <span>AI: {geminiActive ? 'Gemini 1.5 Live' : 'Neural Machine / Demo'}</span>
          </div>

          <div 
            onClick={onOpenSettings}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium cursor-pointer transition-colors bg-slate-100 hover:bg-slate-200 text-slate-700"
            title="Click to configure Supabase credentials"
          >
            <Database className={`h-3.5 w-3.5 ${supabaseActive ? 'text-emerald-500' : 'text-blue-500'}`} />
            <span>DB: {supabaseActive ? 'Supabase Cloud' : 'Local Persistence'}</span>
          </div>
        </div>

        {/* Right side controls */}
        <div className="flex items-center gap-3">
          {/* Notifications Trigger */}
          <button
            onClick={onOpenNotifications}
            className="relative p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition-colors"
            title="Academic Notifications"
          >
            <Bell className="h-4 w-4" />
            {unreadNotifsCount > 0 && (
              <span className="absolute top-1 right-1 flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
              </span>
            )}
          </button>

          {/* Quick Account / Role Switcher Pill */}
          <div className="relative">
            <button
              onClick={() => setShowAccountDropdown(!showAccountDropdown)}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-all shadow-sm ${
                currentUser.role === 'faculty'
                  ? 'bg-purple-50 text-purple-700 border-purple-200 hover:bg-purple-100'
                  : 'bg-academic-50 text-academic-700 border-academic-200 hover:bg-academic-100'
              }`}
            >
              {currentUser.role === 'faculty' ? (
                <>
                  <ShieldCheck className="h-3.5 w-3.5 text-purple-600" />
                  <span>Faculty: {currentUser.full_name.split(' ')[0]}</span>
                </>
              ) : (
                <>
                  <GraduationCap className="h-3.5 w-3.5 text-academic-600" />
                  <span>Student: {currentUser.full_name.split(' ')[0]}</span>
                </>
              )}
              <span className="text-[10px] text-slate-400 font-normal ml-0.5">▼</span>
            </button>

            {/* Switch dropdown */}
            {showAccountDropdown && (
              <div className="absolute right-0 mt-2 w-80 rounded-2xl bg-white p-3 shadow-2xl border border-slate-200 ring-1 ring-black/5 z-50 animate-in fade-in slide-in-from-top-2 max-h-[80vh] overflow-y-auto">
                <div className="px-2 py-1.5 border-b border-slate-100 mb-2">
                  <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    Switch Test Account (Multi-User)
                  </p>
                </div>

                {/* Faculty Section */}
                <div className="space-y-1 mb-3">
                  <span className="text-[10px] font-bold text-purple-800 uppercase tracking-wider px-2 block">
                    Faculty Accounts ({DEMO_FACULTIES.length})
                  </span>
                  {DEMO_FACULTIES.map((fac) => (
                    <button
                      key={fac.id}
                      onClick={() => handleSelectUser(fac)}
                      className={`w-full flex items-center justify-between p-2 rounded-xl text-left transition-colors ${
                        currentUser.id === fac.id ? 'bg-purple-50 text-purple-950 font-bold' : 'hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="h-7 w-7 rounded-lg bg-purple-100 text-purple-700 font-bold text-xs flex items-center justify-center flex-shrink-0">
                          {fac.full_name.charAt(0)}
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs truncate">{fac.full_name}</p>
                          <p className="text-[10px] text-slate-400 truncate">{fac.subjects_taught?.[0]}</p>
                        </div>
                      </div>
                      {currentUser.id === fac.id && (
                        <span className="text-[10px] text-purple-600 font-bold">Active</span>
                      )}
                    </button>
                  ))}
                </div>

                {/* Student Section */}
                <div className="space-y-1 mb-2">
                  <span className="text-[10px] font-bold text-academic-700 uppercase tracking-wider px-2 block">
                    Student Accounts ({DEMO_STUDENTS.length})
                  </span>
                  {DEMO_STUDENTS.map((std) => (
                    <button
                      key={std.id}
                      onClick={() => handleSelectUser(std)}
                      className={`w-full flex items-center justify-between p-2 rounded-xl text-left transition-colors ${
                        currentUser.id === std.id ? 'bg-academic-50 text-academic-950 font-bold' : 'hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="h-7 w-7 rounded-lg bg-blue-100 text-academic-700 font-bold text-xs flex items-center justify-center flex-shrink-0">
                          {std.full_name.charAt(0)}
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs truncate">{std.full_name}</p>
                          <p className="text-[10px] text-slate-400 font-mono truncate">{std.usn}</p>
                        </div>
                      </div>
                      {currentUser.id === std.id && (
                        <span className="text-[10px] text-academic-600 font-bold">Active</span>
                      )}
                    </button>
                  ))}
                </div>

                <div className="border-t border-slate-100 pt-2 space-y-1">
                  <button
                    onClick={handleResetData}
                    className="w-full flex items-center gap-2 px-2 py-1.5 text-[11px] text-slate-600 hover:text-slate-900 hover:bg-slate-50 rounded-lg transition-colors"
                  >
                    <RefreshCw className="h-3 w-3 text-slate-400" />
                    <span>Reset Sample Demo Data</span>
                  </button>

                  <button
                    onClick={() => {
                      setShowAccountDropdown(false);
                      onLogout();
                    }}
                    className="w-full flex items-center gap-2 px-2 py-1.5 text-[11px] text-rose-600 hover:bg-rose-50 rounded-lg font-semibold transition-colors"
                  >
                    <LogOut className="h-3 w-3 text-rose-500" />
                    <span>Sign Out to Login Screen</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Settings Button */}
          <button
            onClick={onOpenSettings}
            className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition-colors"
            title="Configure API Keys & Database"
          >
            <Settings className="h-4 w-4" />
          </button>

          {/* User Profile Chip */}
          <div className="flex items-center gap-2.5 pl-2 border-l border-slate-200">
            <div className="h-8 w-8 rounded-full ring-2 ring-academic-200 overflow-hidden bg-slate-100">
              {currentUser.avatar_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img 
                  src={currentUser.avatar_url} 
                  alt={currentUser.full_name} 
                  className="h-full w-full object-cover" 
                />
              ) : (
                <div className="h-full w-full flex items-center justify-center font-bold text-xs text-academic-700">
                  {currentUser.full_name.charAt(0)}
                </div>
              )}
            </div>
            <div className="hidden lg:block text-left">
              <p className="text-xs font-semibold text-slate-900 line-clamp-1">{currentUser.full_name}</p>
              <p className="text-[10px] text-slate-500 line-clamp-1">
                {currentUser.role === 'faculty' ? currentUser.designation || 'Faculty' : currentUser.usn || 'Student'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
