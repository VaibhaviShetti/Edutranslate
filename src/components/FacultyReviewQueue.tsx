'use client';

import React, { useState } from 'react';
import { 
  Clock, 
  Search, 
  Filter, 
  FileCheck2, 
  CheckCircle2, 
  AlertTriangle, 
  XCircle, 
  User, 
  BookMarked, 
  FileText, 
  ArrowRight,
  ShieldCheck,
  Sparkles
} from 'lucide-react';
import { TranslationRequest, UserProfile, TranslationStatus, SUPPORTED_LANGUAGES } from '@/types';

interface FacultyReviewQueueProps {
  requests: TranslationRequest[];
  facultyUser: UserProfile;
  onOpenReviewModal: (req: TranslationRequest) => void;
  filterStatusDefault?: 'PENDING' | 'ALL';
}

export default function FacultyReviewQueue({
  requests,
  facultyUser,
  onOpenReviewModal,
  filterStatusDefault = 'PENDING'
}: FacultyReviewQueueProps) {
  const [statusFilter, setStatusFilter] = useState<'ALL' | TranslationStatus>(filterStatusDefault);
  const [search, setSearch] = useState('');
  const [languageFilter, setLanguageFilter] = useState<string>('all');
  const [subjectFilter, setSubjectFilter] = useState<string>('all');

  // Extract unique subjects
  const subjects = Array.from(new Set(requests.map(r => r.subject)));

  // Filter list
  const filtered = requests.filter(req => {
    const matchesStatus = statusFilter === 'ALL' || req.status === statusFilter;
    const matchesLanguage = languageFilter === 'all' || req.targetLanguage === languageFilter;
    const matchesSubject = subjectFilter === 'all' || req.subject === subjectFilter;
    const matchesSearch = search === '' ||
      req.studentName.toLowerCase().includes(search.toLowerCase()) ||
      req.subject.toLowerCase().includes(search.toLowerCase()) ||
      req.documentName.toLowerCase().includes(search.toLowerCase()) ||
      req.originalText.toLowerCase().includes(search.toLowerCase());

    return matchesStatus && matchesLanguage && matchesSubject && matchesSearch;
  });

  const getStatusBadge = (status: TranslationStatus) => {
    switch (status) {
      case 'APPROVED':
        return (
          <span className="flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
            <CheckCircle2 className="h-3.5 w-3.5" /> Approved
          </span>
        );
      case 'NEEDS_CORRECTION':
        return (
          <span className="flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800">
            <AlertTriangle className="h-3.5 w-3.5" /> Needs Correction
          </span>
        );
      case 'REJECTED':
        return (
          <span className="flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-800">
            <XCircle className="h-3.5 w-3.5" /> Rejected
          </span>
        );
      case 'PENDING':
      default:
        return (
          <span className="flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-blue-100 text-academic-800 animate-pulse">
            <Clock className="h-3.5 w-3.5" /> Awaiting Review
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Filters and Search Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-purple-600" />
              Faculty Verification & Review Console
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Review student translation drafts, verify technical engineering terms, and approve or request corrections.
            </p>
          </div>
          <span className="text-xs font-bold text-purple-800 bg-purple-50 px-3 py-1 rounded-full border border-purple-200">
            Reviewer: {facultyUser.full_name}
          </span>
        </div>

        {/* Filter Toolbar */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2 border-t border-slate-100">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search student, subject, keywords..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>

          <div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'ALL' | TranslationStatus)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-500 cursor-pointer"
            >
              <option value="ALL">All Statuses</option>
              <option value="PENDING">⏳ Pending Requests (Queue)</option>
              <option value="APPROVED">✅ Approved Translations</option>
              <option value="NEEDS_CORRECTION">⚠️ Needs Correction</option>
              <option value="REJECTED">❌ Rejected Submissions</option>
            </select>
          </div>

          <div>
            <select
              value={languageFilter}
              onChange={(e) => setLanguageFilter(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-500 cursor-pointer"
            >
              <option value="all">All Languages</option>
              {SUPPORTED_LANGUAGES.map(l => (
                <option key={l.code} value={l.name}>{l.name} ({l.nativeName})</option>
              ))}
            </select>
          </div>

          <div>
            <select
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-500 cursor-pointer"
            >
              <option value="all">All Academic Subjects</option>
              {subjects.map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Requests Queue Cards */}
      {filtered.length === 0 ? (
        <div className="py-16 text-center bg-white rounded-2xl border border-slate-200 p-8">
          <FileCheck2 className="h-10 w-10 mx-auto text-slate-300 mb-2" />
          <p className="text-sm font-semibold text-slate-700">No translation requests found matching your filter.</p>
          <p className="text-xs text-slate-400 mt-1">Pending student submissions will appear here for review.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((req) => (
            <div
              key={req.id}
              className={`bg-white rounded-2xl border p-5 shadow-sm hover:shadow-md transition-all space-y-4 ${
                req.status === 'PENDING' 
                  ? 'border-purple-200 ring-2 ring-purple-100/60' 
                  : 'border-slate-200'
              }`}
            >
              {/* Header */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-full bg-purple-100 text-purple-700 font-bold text-xs flex items-center justify-center">
                    {req.studentName.charAt(0)}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="text-xs font-bold text-slate-900">{req.studentName}</h4>
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-slate-100 text-slate-600">
                        {req.courseCode}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500">
                      {req.subject} • {req.documentName} (Page {req.pageNumber})
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className="px-2.5 py-1 rounded-lg bg-academic-50 text-academic-700 text-xs font-bold border border-academic-200">
                    {req.targetLanguage}
                  </span>
                  {getStatusBadge(req.status)}
                </div>
              </div>

              {/* Side-by-side snippet */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                    Original English Textbook Text
                  </span>
                  <p className="text-slate-700 line-clamp-3 leading-relaxed font-sans">{req.originalText}</p>
                </div>

                <div className="p-3.5 rounded-xl bg-purple-50/40 border border-purple-100 text-xs">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-purple-700 block mb-1">
                    Student Draft / AI Translation ({req.targetLanguage})
                  </span>
                  <p className="text-slate-900 line-clamp-3 leading-relaxed font-sans font-medium">
                    {req.finalVerifiedText || req.studentDraftText}
                  </p>
                </div>
              </div>

              {/* Glossary Tag preview */}
              {req.glossary && req.glossary.length > 0 && (
                <div className="flex items-center gap-2 text-[11px] text-slate-600 bg-slate-50 p-2 rounded-lg">
                  <BookMarked className="h-3.5 w-3.5 text-purple-600 flex-shrink-0" />
                  <span className="font-semibold text-slate-700">Glossary ({req.glossary.length} terms):</span>
                  <span className="truncate text-slate-500">
                    {req.glossary.map(g => `${g.term} (${g.nativeTerm})`).join(', ')}
                  </span>
                </div>
              )}

              {/* Card Footer Action */}
              <div className="flex items-center justify-between pt-2">
                <span className="text-[11px] text-slate-400">
                  Submitted {new Date(req.submittedAt).toLocaleDateString()} at {new Date(req.submittedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>

                <button
                  onClick={() => onOpenReviewModal(req)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-purple-600 hover:bg-purple-700 shadow-md shadow-purple-500/20 flex items-center gap-1.5 transition-all active:scale-98"
                >
                  <FileCheck2 className="h-4 w-4" />
                  <span>Open Verification Console</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
