'use client';

import React from 'react';
import { 
  XCircle, 
  MessageSquare, 
  FileText, 
  User, 
  BookMarked,
  ArrowRight
} from 'lucide-react';
import { TranslationRequest, UserProfile } from '@/types';

interface RejectedRequestsViewProps {
  facultyUser: UserProfile;
  requests: TranslationRequest[];
  onOpenReviewModal: (req: TranslationRequest) => void;
}

export default function RejectedRequestsView({
  facultyUser,
  requests,
  onOpenReviewModal
}: RejectedRequestsViewProps) {
  const rejected = requests.filter(r => r.status === 'REJECTED');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-rose-100 text-rose-700">
            <XCircle className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">Rejected Translation Submissions</h3>
            <p className="text-xs text-slate-500">
              Archived translation drafts that were declined due to inaccurate terminology or unpreserved engineering principles.
            </p>
          </div>
        </div>

        <span className="text-xs font-bold px-3 py-1.5 rounded-xl bg-rose-50 text-rose-800 border border-rose-200">
          {rejected.length} Rejected Records
        </span>
      </div>

      {/* List */}
      {rejected.length === 0 ? (
        <div className="py-20 text-center bg-white rounded-2xl border border-slate-200 p-8 space-y-2">
          <XCircle className="h-10 w-10 mx-auto text-slate-300" />
          <h4 className="text-sm font-bold text-slate-700">No Rejected Requests</h4>
          <p className="text-xs text-slate-400">
            Submissions rejected with academic justifications will be logged here.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {rejected.map((req) => (
            <div
              key={req.id}
              className="bg-white rounded-2xl border border-rose-200 p-6 shadow-sm space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 font-bold text-xs border border-rose-200">
                    {req.targetLanguage}
                  </span>
                  <span className="text-xs font-bold text-slate-800">{req.subject} ({req.courseCode})</span>
                  <span className="text-[11px] text-slate-400">• Student: <strong className="text-slate-600">{req.studentName}</strong></span>
                </div>

                <span className="text-[11px] text-slate-400">
                  Reviewed: {req.reviewedAt ? new Date(req.reviewedAt).toLocaleDateString() : 'Recent'}
                </span>
              </div>

              {/* Text Snippet */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                    Original English Text
                  </span>
                  <p className="text-slate-700 leading-relaxed font-sans">{req.originalText}</p>
                </div>

                <div className="p-3.5 rounded-xl bg-rose-50/40 border border-rose-100">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-rose-700 block mb-1">
                    Rejected Student Draft
                  </span>
                  <p className="text-slate-800 leading-relaxed font-sans">{req.studentDraftText}</p>
                </div>
              </div>

              {/* Faculty Reason */}
              <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-900 space-y-1">
                <div className="flex items-center gap-1.5 font-bold">
                  <MessageSquare className="h-4 w-4 text-rose-700" />
                  <span>Faculty Justification for Rejection:</span>
                </div>
                <p className="pl-5 leading-relaxed font-medium">&quot;{req.facultyComments}&quot;</p>
              </div>

              <div className="flex justify-end pt-1">
                <button
                  type="button"
                  onClick={() => onOpenReviewModal(req)}
                  className="px-3.5 py-1.5 rounded-xl text-xs font-bold text-purple-700 bg-purple-50 hover:bg-purple-100 border border-purple-200 transition-colors flex items-center gap-1.5"
                >
                  <span>Re-evaluate Request</span>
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
