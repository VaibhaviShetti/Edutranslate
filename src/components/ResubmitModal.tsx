'use client';

import React, { useState, useEffect } from 'react';
import { 
  X, 
  SendHorizontal, 
  AlertTriangle, 
  MessageSquare, 
  FileText, 
  CheckCircle2, 
  Edit3 
} from 'lucide-react';
import { TranslationRequest, UserProfile } from '@/types';
import { EduStorage } from '@/lib/storage';

interface ResubmitModalProps {
  request: TranslationRequest | null;
  currentUser: UserProfile;
  isOpen: boolean;
  onClose: () => void;
  onResubmitted: (updated: TranslationRequest) => void;
}

export default function ResubmitModal({
  request,
  currentUser,
  isOpen,
  onClose,
  onResubmitted
}: ResubmitModalProps) {
  const [correctedDraft, setCorrectedDraft] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (request) {
      setCorrectedDraft(request.studentDraftText || request.aiTranslatedText);
      setError('');
    }
  }, [request]);

  if (!isOpen || !request) return null;

  const handleResubmit = () => {
    if (!correctedDraft.trim()) {
      setError('Please provide the corrected translation text.');
      return;
    }

    const updated = EduStorage.resubmitCorrection(
      request.id,
      correctedDraft.trim(),
      currentUser.full_name
    );

    if (updated) {
      onResubmitted(updated);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in">
      <div className="relative w-full max-w-3xl rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-amber-50/70">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-amber-100 text-amber-700">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Resubmit Corrected Translation</h3>
              <p className="text-xs text-slate-500">
                Review faculty remarks, update your translation draft, and resubmit for verification.
              </p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 text-rose-800 text-xs font-semibold">
              {error}
            </div>
          )}

          {/* Faculty Feedback Highlight */}
          <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-bold text-amber-900">
              <MessageSquare className="h-4 w-4 text-amber-700" />
              <span>Faculty Feedback & Required Changes:</span>
            </div>
            <p className="text-xs text-amber-950 font-medium leading-relaxed pl-6">
              &quot;{request.facultyComments || 'Please refine the translation according to academic guidelines.'}&quot;
            </p>
            <p className="text-[10px] text-amber-700 font-mono pl-6">
              Reviewer: {request.facultyName || 'Department Faculty'}
            </p>
          </div>

          {/* Original Text Reference */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
            <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <FileText className="h-3.5 w-3.5 text-slate-500" />
              Original English Paragraph:
            </span>
            <p className="text-xs text-slate-700 leading-relaxed font-sans pl-5">
              {request.originalText}
            </p>
          </div>

          {/* Editable Draft */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
              <Edit3 className="h-3.5 w-3.5 text-academic-600" />
              Your Corrected Translation Draft ({request.targetLanguage}):
            </label>
            <textarea
              rows={6}
              value={correctedDraft}
              onChange={(e) => setCorrectedDraft(e.target.value)}
              className="w-full p-4 rounded-xl border border-slate-300 text-sm text-slate-900 leading-relaxed focus:outline-none focus:ring-2 focus:ring-academic-500"
              placeholder="Incorporate the faculty's corrections..."
            />
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-200 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleResubmit}
            className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-academic-600 hover:bg-academic-700 shadow-md shadow-academic-500/20 flex items-center gap-1.5 transition-all"
          >
            <SendHorizontal className="h-4 w-4" />
            <span>Resubmit Translation to Faculty</span>
          </button>
        </div>
      </div>
    </div>
  );
}
