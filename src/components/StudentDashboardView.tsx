'use client';

import React from 'react';
import { 
  FileText, 
  Languages, 
  Clock, 
  CheckCircle2, 
  AlertTriangle, 
  Upload, 
  ArrowRight, 
  Sparkles,
  BookOpen,
  Award
} from 'lucide-react';
import { 
  UserProfile, 
  PDFDocumentItem, 
  TranslationRequest, 
  ApprovedTranslationItem 
} from '@/types';
import { ActiveTab } from './Sidebar';

interface StudentDashboardViewProps {
  currentUser: UserProfile;
  documents: PDFDocumentItem[];
  submissions: TranslationRequest[];
  approvedItems: ApprovedTranslationItem[];
  onNavigate: (tab: ActiveTab) => void;
  onSelectDocument: (doc: PDFDocumentItem) => void;
}

export default function StudentDashboardView({
  currentUser,
  documents,
  submissions,
  approvedItems,
  onNavigate,
  onSelectDocument
}: StudentDashboardViewProps) {
  const mySubmissions = submissions.filter(s => s.studentId === currentUser.id);
  const pendingCount = mySubmissions.filter(s => s.status === 'PENDING').length;
  const approvedCount = mySubmissions.filter(s => s.status === 'APPROVED').length;
  const correctionCount = mySubmissions.filter(s => s.status === 'NEEDS_CORRECTION').length;

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-academic-600 via-academic-700 to-sky-700 p-6 sm:p-8 text-white shadow-lg shadow-academic-600/20">
        <div className="relative z-10 max-w-2xl space-y-3">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-white/20 backdrop-blur px-3 py-1 text-xs font-semibold">
            <Sparkles className="h-3.5 w-3.5 text-sky-200" />
            <span>Welcome back, {currentUser.full_name}</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
            Bridge the Language Gap in Engineering
          </h2>
          <p className="text-xs sm:text-sm text-sky-100 leading-relaxed">
            Translate complex technical concepts from English study PDFs into Kannada, Hindi, Telugu, Tamil, and more. Submit your drafts to faculty for technical verification and peer-approved learning.
          </p>
          <div className="pt-2 flex flex-wrap items-center gap-3">
            <button
              onClick={() => onNavigate('translate')}
              className="px-4 py-2.5 rounded-xl bg-white text-academic-700 hover:bg-sky-50 text-xs font-bold transition-all shadow-md flex items-center gap-2 active:scale-95"
            >
              <Languages className="h-4 w-4" />
              <span>Translate PDF Paragraph</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={() => onNavigate('upload-pdf')}
              className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold backdrop-blur transition-all flex items-center gap-2"
            >
              <Upload className="h-4 w-4" />
              <span>Upload New PDF</span>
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
            <p className="text-xs font-semibold text-slate-500">Study Documents</p>
            <h3 className="text-2xl font-bold text-slate-900 mt-1">{documents.length}</h3>
            <p className="text-[11px] text-academic-600 font-medium mt-0.5">Engineering textbooks</p>
          </div>
          <div className="p-3 rounded-xl bg-blue-50 text-academic-600">
            <FileText className="h-6 w-6" />
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500">Pending Reviews</p>
            <h3 className="text-2xl font-bold text-amber-600 mt-1">{pendingCount}</h3>
            <p className="text-[11px] text-slate-400 font-medium mt-0.5">Under faculty evaluation</p>
          </div>
          <div className="p-3 rounded-xl bg-amber-50 text-amber-600">
            <Clock className="h-6 w-6" />
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500">Approved & Verified</p>
            <h3 className="text-2xl font-bold text-emerald-600 mt-1">{approvedCount}</h3>
            <p className="text-[11px] text-emerald-600 font-medium mt-0.5">Published to library</p>
          </div>
          <div className="p-3 rounded-xl bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="h-6 w-6" />
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500">Needs Correction</p>
            <h3 className="text-2xl font-bold text-rose-600 mt-1">{correctionCount}</h3>
            <p className="text-[11px] text-rose-600 font-medium mt-0.5">Action requested</p>
          </div>
          <div className="p-3 rounded-xl bg-rose-50 text-rose-600">
            <AlertTriangle className="h-6 w-6" />
          </div>
        </div>
      </div>

      {/* Two Column Section: Document Shortcuts & Recent Submissions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Document Shortcuts */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-academic-600" />
              Quick Study Materials
            </h4>
            <button
              onClick={() => onNavigate('upload-pdf')}
              className="text-xs font-bold text-academic-600 hover:text-academic-800"
            >
              View All ({documents.length})
            </button>
          </div>

          <div className="space-y-2.5">
            {documents.slice(0, 3).map((doc) => (
              <div
                key={doc.id}
                onClick={() => {
                  onSelectDocument(doc);
                  onNavigate('translate');
                }}
                className="p-3.5 rounded-xl border border-slate-200 hover:border-academic-300 hover:bg-slate-50 transition-all cursor-pointer flex items-center justify-between group"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-700">
                      {doc.courseCode}
                    </span>
                    <h5 className="text-xs font-bold text-slate-900 group-hover:text-academic-600 transition-colors">
                      {doc.title}
                    </h5>
                  </div>
                  <p className="text-[11px] text-slate-400">
                    {doc.subject} • {doc.paragraphs.length} Extractable Paragraphs
                  </p>
                </div>

                <div className="p-2 rounded-lg bg-slate-100 group-hover:bg-academic-600 group-hover:text-white transition-colors text-slate-500">
                  <ArrowRight className="h-4 w-4" />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Submissions Activity */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <Clock className="h-4 w-4 text-academic-600" />
              Recent Submissions
            </h4>
            <button
              onClick={() => onNavigate('submissions')}
              className="text-xs font-bold text-academic-600 hover:text-academic-800"
            >
              View All ({mySubmissions.length})
            </button>
          </div>

          <div className="space-y-2.5">
            {mySubmissions.length === 0 ? (
              <p className="text-xs text-slate-400 italic py-6 text-center">No submissions made yet.</p>
            ) : (
              mySubmissions.slice(0, 3).map((sub) => (
                <div
                  key={sub.id}
                  onClick={() => onNavigate('submissions')}
                  className="p-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition-all cursor-pointer space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-academic-50 text-academic-700 border border-academic-200">
                        {sub.targetLanguage}
                      </span>
                      <span className="text-xs font-semibold text-slate-800">{sub.subject}</span>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      sub.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-800' :
                      sub.status === 'NEEDS_CORRECTION' ? 'bg-amber-100 text-amber-800' :
                      sub.status === 'REJECTED' ? 'bg-rose-100 text-rose-800' :
                      'bg-blue-100 text-blue-800'
                    }`}>
                      {sub.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 line-clamp-1 font-sans">{sub.originalText}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
