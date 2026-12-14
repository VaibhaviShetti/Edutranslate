'use client';

import React from 'react';
import { 
  ShieldCheck, 
  Clock, 
  CheckCircle2, 
  AlertTriangle, 
  XCircle, 
  FileCheck2, 
  ArrowRight, 
  Users, 
  BookMarked,
  Award
} from 'lucide-react';
import { 
  UserProfile, 
  TranslationRequest, 
  ApprovedTranslationItem 
} from '@/types';
import { ActiveTab } from './Sidebar';

interface FacultyDashboardViewProps {
  facultyUser: UserProfile;
  requests: TranslationRequest[];
  approvedItems: ApprovedTranslationItem[];
  onNavigate: (tab: ActiveTab) => void;
  onOpenReviewModal: (req: TranslationRequest) => void;
}

export default function FacultyDashboardView({
  facultyUser,
  requests,
  approvedItems,
  onNavigate,
  onOpenReviewModal
}: FacultyDashboardViewProps) {
  const pendingRequests = requests.filter(r => r.status === 'PENDING');
  const approvedRequests = requests.filter(r => r.status === 'APPROVED');
  const correctionRequests = requests.filter(r => r.status === 'NEEDS_CORRECTION');
  const rejectedRequests = requests.filter(r => r.status === 'REJECTED');

  const uniqueStudents = Array.from(new Set(requests.map(r => r.studentId))).length;

  return (
    <div className="space-y-6">
      {/* Welcome & Review Alert Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-purple-700 via-indigo-700 to-purple-900 p-6 sm:p-8 text-white shadow-lg shadow-purple-600/20">
        <div className="relative z-10 max-w-2xl space-y-3">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-white/20 backdrop-blur px-3 py-1 text-xs font-semibold">
            <ShieldCheck className="h-3.5 w-3.5 text-purple-200" />
            <span>Faculty Verification Console • {facultyUser.full_name}</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
            Academic Rigor & Regional Vernacular Verification
          </h2>
          <p className="text-xs sm:text-sm text-purple-100 leading-relaxed">
            You have <strong className="text-amber-300 font-bold">{pendingRequests.length} pending translation requests</strong> awaiting technical review. Ensure engineering nomenclature, mathematical equations, and core principles are strictly preserved.
          </p>
          <div className="pt-2 flex flex-wrap items-center gap-3">
            <button
              onClick={() => onNavigate('pending')}
              className="px-4 py-2.5 rounded-xl bg-white text-purple-900 hover:bg-purple-50 text-xs font-bold transition-all shadow-md flex items-center gap-2 active:scale-95"
            >
              <FileCheck2 className="h-4 w-4 text-purple-700" />
              <span>Review Pending Queue ({pendingRequests.length})</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={() => onNavigate('approved')}
              className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold backdrop-blur transition-all flex items-center gap-2"
            >
              <Award className="h-4 w-4" />
              <span>Verified Library ({approvedItems.length})</span>
            </button>
          </div>
        </div>

        {/* Decorative background glow */}
        <div className="absolute right-0 top-0 -mt-10 -mr-10 h-64 w-64 rounded-full bg-white/10 blur-3xl pointer-events-none" />
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500">Pending Review</p>
            <h3 className="text-2xl font-bold text-amber-600 mt-1">{pendingRequests.length}</h3>
            <p className="text-[11px] text-amber-600 font-medium mt-0.5">Requires evaluation</p>
          </div>
          <div className="p-3 rounded-xl bg-amber-50 text-amber-600">
            <Clock className="h-6 w-6" />
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500">Faculty Approved</p>
            <h3 className="text-2xl font-bold text-emerald-600 mt-1">{approvedRequests.length}</h3>
            <p className="text-[11px] text-emerald-600 font-medium mt-0.5">Published & verified</p>
          </div>
          <div className="p-3 rounded-xl bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="h-6 w-6" />
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500">Corrections Advised</p>
            <h3 className="text-2xl font-bold text-indigo-600 mt-1">{correctionRequests.length}</h3>
            <p className="text-[11px] text-slate-400 font-medium mt-0.5">Student revisions</p>
          </div>
          <div className="p-3 rounded-xl bg-indigo-50 text-indigo-600">
            <AlertTriangle className="h-6 w-6" />
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500">Student Cohort</p>
            <h3 className="text-2xl font-bold text-slate-900 mt-1">{uniqueStudents}</h3>
            <p className="text-[11px] text-academic-600 font-medium mt-0.5">Active engineering students</p>
          </div>
          <div className="p-3 rounded-xl bg-slate-100 text-slate-700">
            <Users className="h-6 w-6" />
          </div>
        </div>
      </div>

      {/* Immediate Attention: Pending Translation Queue Preview */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-amber-600" />
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              High Priority: Pending Student Requests
            </h4>
          </div>
          <button
            onClick={() => onNavigate('pending')}
            className="text-xs font-bold text-purple-600 hover:text-purple-800"
          >
            Open Queue ({pendingRequests.length})
          </button>
        </div>

        {pendingRequests.length === 0 ? (
          <div className="py-12 text-center text-slate-400">
            <CheckCircle2 className="h-8 w-8 mx-auto text-emerald-400 mb-2" />
            <p className="text-xs font-semibold text-slate-700">All submissions have been reviewed!</p>
            <p className="text-[11px] text-slate-400 mt-0.5">Pending requests will appear here when students submit translations.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {pendingRequests.slice(0, 3).map((req) => (
              <div
                key={req.id}
                className="p-4 rounded-xl border border-purple-100 bg-purple-50/20 hover:bg-purple-50/50 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-100 text-purple-800">
                      {req.targetLanguage}
                    </span>
                    <span className="text-xs font-bold text-slate-900">{req.studentName}</span>
                    <span className="text-[11px] text-slate-400 font-mono">({req.courseCode})</span>
                  </div>
                  <p className="text-xs text-slate-700 line-clamp-1 font-sans">{req.originalText}</p>
                  <p className="text-[11px] text-slate-400">
                    {req.documentName} • Page {req.pageNumber} • Submitted {new Date(req.submittedAt).toLocaleDateString()}
                  </p>
                </div>

                <button
                  onClick={() => onOpenReviewModal(req)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-purple-600 hover:bg-purple-700 shadow-sm flex items-center justify-center gap-1.5 flex-shrink-0"
                >
                  <FileCheck2 className="h-3.5 w-3.5" />
                  <span>Review & Verify</span>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
