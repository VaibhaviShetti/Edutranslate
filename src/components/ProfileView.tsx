'use client';

import React from 'react';
import { 
  User, 
  ShieldCheck, 
  GraduationCap, 
  Building, 
  Mail, 
  Award, 
  RefreshCw, 
  CheckCircle2, 
  Settings,
  Sparkles,
  Database
} from 'lucide-react';
import { UserProfile, UserRole } from '@/types';
import { EduStorage } from '@/lib/storage';
import { isSupabaseConfigured } from '@/lib/supabase';

interface ProfileViewProps {
  currentUser: UserProfile;
  onUserChange: (user: UserProfile) => void;
  onOpenSettings: () => void;
}

export default function ProfileView({
  currentUser,
  onUserChange,
  onOpenSettings
}: ProfileViewProps) {
  const isFaculty = currentUser.role === 'faculty';
  const supabaseActive = isSupabaseConfigured();
  const settings = EduStorage.getApiSettings();
  const geminiActive = Boolean(process.env.NEXT_PUBLIC_GEMINI_API_KEY || settings.geminiApiKey);

  const handleRoleToggle = (role: UserRole) => {
    const updated = EduStorage.switchRole(role);
    onUserChange(updated);
  };

  const handleReset = () => {
    if (confirm('Reset demo state, documents, and submissions to default state?')) {
      EduStorage.resetDemoData();
      window.location.reload();
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Profile Header Card */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pb-6 border-b border-slate-100">
          <div className="flex items-center gap-4">
            <div className="h-16 w-16 sm:h-20 sm:w-20 rounded-2xl ring-4 ring-academic-100 overflow-hidden bg-slate-100 flex-shrink-0">
              {currentUser.avatar_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img 
                  src={currentUser.avatar_url} 
                  alt={currentUser.full_name} 
                  className="h-full w-full object-cover" 
                />
              ) : (
                <div className="h-full w-full flex items-center justify-center font-bold text-xl text-academic-700">
                  {currentUser.full_name.charAt(0)}
                </div>
              )}
            </div>

            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <h3 className="text-xl font-bold text-slate-900">{currentUser.full_name}</h3>
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                  isFaculty 
                    ? 'bg-purple-100 text-purple-800 border border-purple-200' 
                    : 'bg-academic-100 text-academic-800 border border-academic-200'
                }`}>
                  {isFaculty ? 'Faculty Reviewer' : 'Student'}
                </span>
              </div>
              <p className="text-xs text-slate-500 flex items-center gap-1.5">
                <Mail className="h-3.5 w-3.5 text-slate-400" />
                {currentUser.email}
              </p>
              <p className="text-xs text-slate-500 flex items-center gap-1.5">
                <Building className="h-3.5 w-3.5 text-slate-400" />
                {currentUser.department || 'Computer Science & Engineering'} • {currentUser.institution || 'National Institute of Engineering'}
              </p>
            </div>
          </div>

          {/* Role Switcher Pill */}
          <div className="flex flex-col sm:items-end gap-2">
            <span className="text-[11px] font-semibold text-slate-400">Switch Testing Role:</span>
            <div className="inline-flex rounded-xl bg-slate-100 p-1 border border-slate-200">
              <button
                onClick={() => handleRoleToggle('student')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  !isFaculty 
                    ? 'bg-white text-academic-700 shadow-sm' 
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Student View
              </button>
              <button
                onClick={() => handleRoleToggle('faculty')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  isFaculty 
                    ? 'bg-purple-600 text-white shadow-sm' 
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Faculty View
              </button>
            </div>
          </div>
        </div>

        {/* Detailed Metadata Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
            <span className="text-slate-400 font-semibold block">Academic Role</span>
            <span className="font-bold text-slate-800 text-sm">
              {isFaculty ? 'Tenured Faculty Member' : 'Undergraduate Student'}
            </span>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
            <span className="text-slate-400 font-semibold block">
              {isFaculty ? 'Faculty Designation' : 'University USN / Reg No.'}
            </span>
            <span className="font-bold text-slate-800 text-sm font-mono">
              {isFaculty ? (currentUser.designation || currentUser.faculty_designation || 'Professor & Reviewer') : (currentUser.usn || currentUser.student_roll_no || '1RV24CS108')}
            </span>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
            <span className="text-slate-400 font-semibold block">Academic Department</span>
            <span className="font-bold text-slate-800 text-sm">
              {currentUser.department || 'Computer Science & Engineering'}
            </span>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
            <span className="text-slate-400 font-semibold block">
              {isFaculty ? 'Authorized Subjects Taught' : 'Cohort & Semester'}
            </span>
            <span className="font-bold text-slate-800 text-sm">
              {isFaculty 
                ? (currentUser.subjects_taught?.join(', ') || 'Computer Science Core') 
                : `${currentUser.year_of_study || '1st Year'} • Semester ${currentUser.semester || 1}`}
            </span>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
            <span className="text-slate-400 font-semibold block">Verification Authority</span>
            <span className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
              {isFaculty ? (
                <>
                  <ShieldCheck className="h-4 w-4 text-emerald-600" />
                  <span>Authorized to Approve & Publish Verified Resources</span>
                </>
              ) : (
                <>
                  <GraduationCap className="h-4 w-4 text-academic-600" />
                  <span>Submit Translations for Faculty Verification</span>
                </>
              )}
            </span>
          </div>
        </div>
      </div>

      {/* System Integration Diagnostics Card */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div>
            <h4 className="text-sm font-bold text-slate-900">EduTranslate Cloud & AI Integrations</h4>
            <p className="text-xs text-slate-500">Live operational status of Gemini AI and Supabase backend.</p>
          </div>
          <button
            onClick={onOpenSettings}
            className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center gap-1.5"
          >
            <Settings className="h-3.5 w-3.5" />
            <span>Configure Keys</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-800 flex items-center gap-1.5">
                <Sparkles className="h-4 w-4 text-academic-600" />
                Gemini 1.5 Flash Translation API
              </span>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                geminiActive ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
              }`}>
                {geminiActive ? 'Live Google AI' : 'Academic Demonstration'}
              </span>
            </div>
            <p className="text-[11px] text-slate-500 leading-relaxed">
              Provides context-aware translations while preserving math notation and compiling technical engineering glossaries.
            </p>
          </div>

          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-800 flex items-center gap-1.5">
                <Database className="h-4 w-4 text-blue-600" />
                Supabase PostgreSQL & Storage
              </span>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                supabaseActive ? 'bg-emerald-100 text-emerald-800' : 'bg-blue-100 text-blue-800'
              }`}>
                {supabaseActive ? 'Cloud Connected' : 'Local Persistence (Demo Mode)'}
              </span>
            </div>
            <p className="text-[11px] text-slate-500 leading-relaxed">
              Stores profiles, documents, translation versions, faculty feedback, and verified publications.
            </p>
          </div>
        </div>

        {/* Reset Demo State Button */}
        <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
          <span className="text-xs text-slate-500">
            Need to restart the demonstration with pristine sample textbooks and reviews?
          </span>
          <button
            onClick={handleReset}
            className="px-3.5 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-100 flex items-center gap-1.5 transition-colors"
          >
            <RefreshCw className="h-3 w-3 text-slate-400" />
            <span>Reset Demo Data</span>
          </button>
        </div>
      </div>
    </div>
  );
}
