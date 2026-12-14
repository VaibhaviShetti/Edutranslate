'use client';

import React, { useState, useEffect } from 'react';
import { 
  X, 
  CheckCircle, 
  XCircle, 
  AlertTriangle, 
  BookMarked, 
  Edit3, 
  MessageSquare, 
  History, 
  FileText, 
  ShieldCheck, 
  User, 
  Calendar,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { 
  TranslationRequest, 
  UserProfile, 
  TranslationStatus, 
  GlossaryItem 
} from '@/types';
import { EduStorage } from '@/lib/storage';

interface FacultyReviewModalProps {
  request: TranslationRequest | null;
  facultyUser: UserProfile;
  isOpen: boolean;
  onClose: () => void;
  onDecisionApplied: (updated: TranslationRequest) => void;
}

export default function FacultyReviewModal({
  request,
  facultyUser,
  isOpen,
  onClose,
  onDecisionApplied
}: FacultyReviewModalProps) {
  const [editedText, setEditedText] = useState('');
  const [comments, setComments] = useState('');
  const [glossary, setGlossary] = useState<GlossaryItem[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [actionError, setActionError] = useState('');

  useEffect(() => {
    if (request) {
      setEditedText(request.finalVerifiedText || request.studentDraftText || request.aiTranslatedText);
      setComments(request.facultyComments || '');
      setGlossary(request.glossary || []);
      setActionError('');
      setShowHistory(false);
    }
  }, [request]);

  if (!isOpen || !request) return null;

  const handleDecision = (decision: TranslationStatus) => {
    if (decision === 'APPROVED' && facultyUser.is_approved_faculty === false) {
      setActionError('Access Restricted: Your faculty account requires administrator verification before you can approve translations.');
      return;
    }

    if ((decision === 'REJECTED' || decision === 'NEEDS_CORRECTION') && !comments.trim()) {
      setActionError(`Please provide constructive faculty feedback when selecting ${decision === 'REJECTED' ? 'Reject' : 'Needs Correction'}.`);
      return;
    }

    const updated = EduStorage.reviewRequest({
      requestId: request.id,
      facultyId: facultyUser.id,
      facultyName: facultyUser.full_name,
      decision,
      feedbackComments: comments.trim() || (decision === 'APPROVED' ? 'Verified and approved for academic distribution.' : ''),
      editedVerifiedText: editedText.trim(),
      editedGlossary: glossary
    });

    if (updated) {
      onDecisionApplied(updated);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
      <div className="relative w-full max-w-5xl rounded-2xl bg-white shadow-2xl border border-slate-200 flex flex-col max-h-[92vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50/80">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-purple-100 text-purple-700">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-slate-900">Faculty Review & Verification Console</h3>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                  request.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-800' :
                  request.status === 'NEEDS_CORRECTION' ? 'bg-amber-100 text-amber-800' :
                  request.status === 'REJECTED' ? 'bg-rose-100 text-rose-800' :
                  'bg-blue-100 text-blue-800'
                }`}>
                  {request.status}
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Submitted by <strong className="text-slate-700">{request.studentName}</strong> • {request.subject} ({request.courseCode}) • {request.documentName} (p. {request.pageNumber})
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowHistory(!showHistory)}
              className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100 flex items-center gap-1.5 transition-colors"
            >
              <History className="h-3.5 w-3.5 text-slate-500" />
              <span>{showHistory ? 'Hide Audit Log' : `Audit Log (${request.versions?.length || 1})`}</span>
            </button>
            <button 
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Audit Log Drawer if toggled */}
        {showHistory && (
          <div className="px-6 py-3 bg-purple-50/50 border-b border-purple-100 max-h-40 overflow-y-auto">
            <h5 className="text-[11px] font-bold text-purple-900 mb-2 flex items-center gap-1.5">
              <History className="h-3 w-3" /> Version Audit Trail & Feedback History
            </h5>
            <div className="space-y-2">
              {request.versions?.map((ver, idx) => (
                <div key={idx} className="p-2 bg-white rounded-lg border border-purple-200/60 text-xs flex items-center justify-between">
                  <div>
                    <span className="font-bold text-slate-800">Version {ver.versionNumber}:</span>{' '}
                    <span className="text-slate-600">{ver.changeSummary || 'Draft edit'}</span>{' '}
                    <span className="text-slate-400 font-mono text-[10px]">by {ver.editorName} ({ver.editorRole})</span>
                  </div>
                  <span className="text-[10px] text-slate-400">
                    {new Date(ver.createdAt).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Main Side-by-Side Review Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          {actionError && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-rose-600 flex-shrink-0" />
              <span>{actionError}</span>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* COLUMN 1: Original English Context */}
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-200/60">
                  <span className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                    <FileText className="h-3.5 w-3.5 text-slate-500" />
                    Original English Textbook Text
                  </span>
                  <span className="text-[10px] font-mono text-slate-500 bg-slate-200 px-1.5 py-0.5 rounded">
                    Page {request.pageNumber}
                  </span>
                </div>
                <p className="text-sm text-slate-800 leading-relaxed font-sans">
                  {request.originalText}
                </p>
              </div>

              {/* Student Draft vs AI Output */}
              <div className="p-4 rounded-xl bg-blue-50/50 border border-blue-100 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-blue-900 flex items-center gap-1.5">
                    <Sparkles className="h-3.5 w-3.5 text-academic-600" />
                    AI Draft vs Student Submission ({request.targetLanguage})
                  </span>
                </div>
                <div className="p-3 rounded-lg bg-white border border-blue-200 text-xs text-slate-700 leading-relaxed">
                  {request.studentDraftText}
                </div>
              </div>

              {/* Technical Glossary Table */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                  <BookMarked className="h-3.5 w-3.5 text-academic-600" />
                  Technical Glossary ({glossary.length} terms)
                </span>
                {glossary.length === 0 ? (
                  <p className="text-xs text-slate-400 italic">No glossary items attached.</p>
                ) : (
                  <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
                    {glossary.map((g, idx) => (
                      <div key={idx} className="p-2.5 rounded-lg bg-white border border-slate-200 text-xs">
                        <div className="flex items-center justify-between">
                          <strong className="text-academic-700">{g.term}</strong>
                          <span className="text-slate-600 font-sans font-medium">{g.nativeTerm}</span>
                        </div>
                        <p className="text-[11px] text-slate-500 mt-1">{g.definition}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* COLUMN 2: Faculty Verification Canvas & Feedback */}
            <div className="space-y-4 flex flex-col justify-between">
              {/* Faculty Live Editor */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-purple-900 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <Edit3 className="h-3.5 w-3.5 text-purple-600" />
                    Faculty Correction & Verified Text Canvas
                  </span>
                  <span className="text-[10px] text-slate-500 font-normal">
                    You can edit the translation directly before approving.
                  </span>
                </label>
                <textarea
                  rows={8}
                  value={editedText}
                  onChange={(e) => setEditedText(e.target.value)}
                  className="w-full p-4 rounded-xl border border-purple-200 text-sm text-slate-900 leading-relaxed focus:outline-none focus:ring-2 focus:ring-purple-500 bg-white"
                  placeholder="Review and modify the regional translation to ensure technical terms, formulas, and concepts are rigorously accurate..."
                />
              </div>

              {/* Faculty Feedback & Pedagogical Comments */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <MessageSquare className="h-3.5 w-3.5 text-slate-600" />
                  Faculty Pedagogical Feedback & Comments
                </label>
                <textarea
                  rows={3}
                  value={comments}
                  onChange={(e) => setComments(e.target.value)}
                  className="w-full p-3 rounded-xl border border-slate-300 text-xs text-slate-900 leading-relaxed focus:outline-none focus:ring-2 focus:ring-academic-500 bg-white"
                  placeholder="Explain your approval decision, or describe exactly what corrections the student needs to implement..."
                />
              </div>

              {/* Verification Info Notice */}
              <div className="p-3 rounded-xl bg-purple-50 border border-purple-100 text-[11px] text-purple-800">
                <p className="font-semibold flex items-center gap-1">
                  <ShieldCheck className="h-3.5 w-3.5 text-purple-600" />
                  Academic Quality Assurance Requirement:
                </p>
                <p className="mt-0.5 text-purple-700">
                  Approved translations become immediately available to all engineering students in the Verified Translation Library. Please ensure formulas and technical terms are accurate.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Decision Actions */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-200 transition-colors"
          >
            Cancel & Close
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={() => handleDecision('REJECTED')}
              className="px-4 py-2 rounded-xl text-xs font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 transition-colors flex items-center gap-1.5"
            >
              <XCircle className="h-4 w-4" />
              <span>Reject Translation</span>
            </button>

            <button
              onClick={() => handleDecision('NEEDS_CORRECTION')}
              className="px-4 py-2 rounded-xl text-xs font-bold text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-200 transition-colors flex items-center gap-1.5"
            >
              <AlertTriangle className="h-4 w-4 text-amber-600" />
              <span>Request Corrections</span>
            </button>

            <button
              onClick={() => handleDecision('APPROVED')}
              className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 shadow-md shadow-emerald-500/20 transition-all flex items-center gap-1.5"
            >
              <CheckCircle className="h-4 w-4" />
              <span>Approve & Verify Translation</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
