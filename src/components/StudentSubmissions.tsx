'use client';

import React, { useState } from 'react';
import { 
  SendHorizontal, 
  Clock, 
  CheckCircle2, 
  AlertTriangle, 
  XCircle, 
  MessageSquare, 
  Edit3, 
  Copy, 
  Check, 
  BookMarked,
  Filter,
  FileText
} from 'lucide-react';
import { TranslationRequest, UserProfile, TranslationStatus } from '@/types';

interface StudentSubmissionsProps {
  submissions: TranslationRequest[];
  currentUser: UserProfile;
  onOpenResubmit: (req: TranslationRequest) => void;
}

export default function StudentSubmissions({
  submissions,
  currentUser,
  onOpenResubmit
}: StudentSubmissionsProps) {
  const [activeFilter, setActiveFilter] = useState<'ALL' | TranslationStatus>('ALL');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Filter student submissions
  const studentSubs = submissions.filter(s => s.studentId === currentUser.id);

  const filtered = studentSubs.filter(s => {
    if (activeFilter === 'ALL') return true;
    return s.status === activeFilter;
  });

  const getStatusBadge = (status: TranslationStatus) => {
    switch (status) {
      case 'APPROVED':
        return (
          <span className="flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
            <CheckCircle2 className="h-3.5 w-3.5" /> Approved & Verified
          </span>
        );
      case 'NEEDS_CORRECTION':
        return (
          <span className="flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 animate-pulse">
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
          <span className="flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-blue-100 text-academic-800">
            <Clock className="h-3.5 w-3.5" /> Pending Faculty Review
          </span>
        );
    }
  };

  const handleCopy = (req: TranslationRequest) => {
    const textToCopy = req.finalVerifiedText || req.studentDraftText;
    navigator.clipboard.writeText(textToCopy);
    setCopiedId(req.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Header and Filter Pills */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <SendHorizontal className="h-5 w-5 text-academic-600" />
              My Translation Submissions
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Track the progress, faculty feedback, and verified approvals of your translation requests.
            </p>
          </div>
          <span className="text-xs font-semibold text-slate-500">
            Total Submissions: <strong className="text-slate-800">{studentSubs.length}</strong>
          </span>
        </div>

        {/* Status Filters */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
          {(['ALL', 'PENDING', 'APPROVED', 'NEEDS_CORRECTION', 'REJECTED'] as const).map((filter) => {
            const count = filter === 'ALL' 
              ? studentSubs.length 
              : studentSubs.filter(s => s.status === filter).length;
            const isActive = activeFilter === filter;
            return (
              <button
                key={filter}
                onClick={() => setActiveFilter(filter)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                  isActive
                    ? 'bg-academic-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {filter === 'ALL' ? 'All Submissions' : filter.replace('_', ' ')} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Submissions List */}
      {filtered.length === 0 ? (
        <div className="py-16 text-center bg-white rounded-2xl border border-slate-200 p-8">
          <FileText className="h-10 w-10 mx-auto text-slate-300 mb-2" />
          <p className="text-sm font-semibold text-slate-700">No submissions found in this status.</p>
          <p className="text-xs text-slate-400 mt-1">Select a paragraph from your documents to create a new translation submission.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((req) => (
            <div
              key={req.id}
              className={`bg-white rounded-2xl border p-5 shadow-sm space-y-4 transition-all ${
                req.status === 'NEEDS_CORRECTION' 
                  ? 'border-amber-300 ring-2 ring-amber-100' 
                  : 'border-slate-200'
              }`}
            >
              {/* Card Header */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-lg bg-academic-50 text-academic-700 text-xs font-bold border border-academic-200">
                    {req.targetLanguage}
                  </span>
                  <span className="text-xs font-semibold text-slate-800">
                    {req.subject} ({req.courseCode})
                  </span>
                  <span className="text-[11px] text-slate-400 font-mono">
                    • {req.documentName} (Page {req.pageNumber})
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  {getStatusBadge(req.status)}
                  <span className="text-[11px] text-slate-400">
                    {new Date(req.submittedAt).toLocaleDateString()}
                  </span>
                </div>
              </div>

              {/* Side-by-side snippet */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                    Original English Paragraph
                  </span>
                  <p className="text-slate-700 leading-relaxed font-sans">{req.originalText}</p>
                </div>

                <div className="p-3.5 rounded-xl bg-blue-50/50 border border-blue-100 text-xs">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-academic-700">
                      {req.status === 'APPROVED' ? 'Verified Translation' : 'Your Submitted Draft'}
                    </span>
                    <button
                      onClick={() => handleCopy(req)}
                      className="text-[10px] text-academic-600 font-semibold hover:underline flex items-center gap-1"
                    >
                      {copiedId === req.id ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                      {copiedId === req.id ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                  <p className="text-slate-900 leading-relaxed font-sans">
                    {req.finalVerifiedText || req.studentDraftText}
                  </p>
                </div>
              </div>

              {/* Faculty Feedback Area */}
              {req.facultyComments && (
                <div className={`p-4 rounded-xl border text-xs space-y-1.5 ${
                  req.status === 'APPROVED' 
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900' 
                    : req.status === 'NEEDS_CORRECTION'
                      ? 'bg-amber-50 border-amber-200 text-amber-900'
                      : 'bg-rose-50 border-rose-200 text-rose-900'
                }`}>
                  <div className="flex items-center justify-between font-bold">
                    <span className="flex items-center gap-1.5">
                      <MessageSquare className="h-4 w-4" />
                      Faculty Feedback from {req.facultyName || 'Reviewer'}:
                    </span>
                    {req.reviewedAt && (
                      <span className="text-[10px] font-normal opacity-75">
                        {new Date(req.reviewedAt).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                  <p className="leading-relaxed font-medium pl-5">&quot;{req.facultyComments}&quot;</p>
                </div>
              )}

              {/* Action Bar */}
              <div className="flex items-center justify-between pt-2">
                <div className="text-[11px] text-slate-400">
                  {req.versions?.length > 1 && (
                    <span>Version {req.versions.length} (Revised)</span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  {req.status === 'NEEDS_CORRECTION' && (
                    <button
                      onClick={() => onOpenResubmit(req)}
                      className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-amber-600 hover:bg-amber-700 shadow-sm flex items-center gap-1.5 transition-colors"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      <span>Edit & Resubmit Translation</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
