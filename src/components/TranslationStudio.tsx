'use client';

import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  SendHorizontal, 
  BookMarked, 
  Languages, 
  Edit3, 
  CheckCircle2, 
  AlertCircle, 
  BookOpen, 
  FileCheck, 
  RefreshCw,
  Info,
  HelpCircle,
  Copy,
  Check,
  ShieldCheck,
  User,
  FileText
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { 
  PDFDocumentItem, 
  PDFParagraph, 
  TargetLanguage, 
  SUPPORTED_LANGUAGES, 
  GlossaryItem, 
  TranslationRequest,
  UserProfile,
  SubjectItem
} from '@/types';
import { EduStorage } from '@/lib/storage';
import { validateTargetScript } from '@/lib/gemini';

interface TranslationStudioProps {
  currentUser: UserProfile;
  selectedParagraph: PDFParagraph | null;
  selectedDocument: PDFDocumentItem | null;
  onSubmitSuccess: (newRequest: TranslationRequest) => void;
  availableSubjects?: SubjectItem[];
}

export default function TranslationStudio({
  currentUser,
  selectedParagraph,
  selectedDocument,
  onSubmitSuccess,
  availableSubjects
}: TranslationStudioProps) {
  const [targetLanguage, setTargetLanguage] = useState<TargetLanguage>('Kannada');
  const [isTranslating, setIsTranslating] = useState(false);
  const [translatedText, setTranslatedText] = useState('');
  const [studentDraft, setStudentDraft] = useState('');
  const [glossary, setGlossary] = useState<GlossaryItem[]>([]);
  const [errorMessage, setErrorMessage] = useState('');
  const [modelInfo, setModelInfo] = useState('');
  const [isFallback, setIsFallback] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCopied, setIsCopied] = useState(false);

  // Metadata states
  const [subject, setSubject] = useState(selectedDocument?.subject || 'Computer Networks');
  const [courseCode, setCourseCode] = useState(selectedDocument?.courseCode || 'CS102');
  const [documentName, setDocumentName] = useState(selectedDocument?.fileName || 'Computer_Networks_Module_1.pdf');
  const [pageNumber, setPageNumber] = useState(selectedParagraph?.pageNumber || 1);

  // Smart Faculty Assignment Lookup
  const [assignedFaculty, setAssignedFaculty] = useState(EduStorage.getFacultyForSubject(subject));

  // Keep metadata in sync when paragraph, document, or subject changes
  useEffect(() => {
    if (selectedDocument) {
      setSubject(selectedDocument.subject);
      setCourseCode(selectedDocument.courseCode);
      setDocumentName(selectedDocument.fileName);
      setAssignedFaculty(EduStorage.getFacultyForSubject(selectedDocument.subject));
    }
    if (selectedParagraph) {
      setPageNumber(selectedParagraph.pageNumber);
      setTranslatedText('');
      setStudentDraft('');
      setGlossary([]);
      setErrorMessage('');
      setModelInfo('');
    }
  }, [selectedParagraph, selectedDocument]);

  const handleSubjectChange = (newSubjectName: string) => {
    setSubject(newSubjectName);
    const faculty = EduStorage.getFacultyForSubject(newSubjectName);
    setAssignedFaculty(faculty);
    const allSubjects = availableSubjects || EduStorage.getSubjects();
    const foundSubj = allSubjects.find(s => s.name === newSubjectName);
    if (foundSubj) {
      setCourseCode(foundSubj.code);
    }
  };

  const handleTranslate = async () => {
    if (!selectedParagraph?.text) {
      setErrorMessage('Please select a paragraph from the PDF reader first.');
      return;
    }

    setIsTranslating(true);
    setErrorMessage('');
    setModelInfo('');

    try {
      const settings = EduStorage.getApiSettings();
      const res = await fetch('/api/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: selectedParagraph.text,
          targetLanguage,
          subject,
          courseCode,
          apiKeyOverride: settings.geminiApiKey || undefined,
        }),
      });

      const data = await res.json();

      if (data.success && data.translatedText) {
        // Validate native script strictly!
        const isValid = validateTargetScript(data.translatedText, targetLanguage);
        if (!isValid) {
          setTranslatedText('');
          setStudentDraft('');
          setGlossary([]);
          setErrorMessage('Translation failed. Please try again.');
          return;
        }

        setTranslatedText(data.translatedText);
        setStudentDraft(data.translatedText);
        setGlossary(data.glossary || []);
        setModelInfo(data.modelUsed || 'AI Academic Translation');
        setIsFallback(Boolean(data.isFallback));
      } else {
        setTranslatedText('');
        setStudentDraft('');
        setGlossary([]);
        setErrorMessage(data.error || 'Translation failed. Please try again.');
      }
    } catch (e: unknown) {
      setTranslatedText('');
      setStudentDraft('');
      setGlossary([]);
      setErrorMessage('Translation failed. Please try again.');
    } finally {
      setIsTranslating(false);
    }
  };

  const handleSubmitToFaculty = () => {
    if (!selectedParagraph) {
      alert('Please select a paragraph to translate.');
      return;
    }
    if (!studentDraft.trim()) {
      alert('Please generate and review a valid translation before submitting.');
      return;
    }

    // Ensure valid target script before submission
    if (!validateTargetScript(studentDraft, targetLanguage)) {
      alert(`The submitted translation must be written in the native script of ${targetLanguage}.`);
      return;
    }

    setIsSubmitting(true);

    const faculty = EduStorage.getFacultyForSubject(subject);

    const newRequest: TranslationRequest = {
      id: `req-${Date.now()}`,
      studentId: currentUser.id,
      studentName: currentUser.full_name,
      studentEmail: currentUser.email,
      studentUsn: currentUser.usn || currentUser.student_roll_no || '1RV24CS108',
      facultyId: faculty.facultyId,
      facultyName: faculty.facultyName,
      facultyEmail: faculty.facultyEmail,
      subjectId: selectedDocument?.subjectId,
      subject: subject || 'Computer Networks',
      courseCode: courseCode || 'CS102',
      documentId: selectedDocument?.id,
      documentName: documentName || 'Document.pdf',
      pageNumber: pageNumber || 1,
      originalText: selectedParagraph.text,
      targetLanguage,
      aiTranslatedText: translatedText || studentDraft,
      studentDraftText: studentDraft,
      glossary,
      status: 'PENDING',
      submittedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      versions: [
        {
          id: `ver-${Date.now()}`,
          requestId: `req-${Date.now()}`,
          editorId: currentUser.id,
          editorName: currentUser.full_name,
          editorRole: 'student',
          versionNumber: 1,
          translatedText: studentDraft,
          glossary,
          changeSummary: `Student draft submitted to ${faculty.facultyName}`,
          createdAt: new Date().toISOString()
        }
      ],
      feedbackHistory: []
    };

    EduStorage.addRequest(newRequest);

    try {
      confetti({
        particleCount: 90,
        spread: 65,
        origin: { y: 0.6 }
      });
    } catch (e) {
      // ignore
    }

    setIsSubmitting(false);
    onSubmitSuccess(newRequest);
  };

  const handleCopyDraft = () => {
    if (!studentDraft) return;
    navigator.clipboard.writeText(studentDraft);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const subjectsList = availableSubjects || EduStorage.getSubjects();

  return (
    <div className="space-y-6">
      {/* Configuration Header Card */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Languages className="h-5 w-5 text-academic-600" />
              Academic Translation Studio
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Select your native target language and translate with Gemini academic context awareness.
            </p>
          </div>

          {/* Language & Translate Actions */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-600">Target Language:</span>
            <select
              value={targetLanguage}
              onChange={(e) => setTargetLanguage(e.target.value as TargetLanguage)}
              className="pl-3 pr-8 py-2 rounded-xl border border-academic-300 bg-academic-50/70 text-xs font-bold text-academic-900 focus:outline-none focus:ring-2 focus:ring-academic-500 cursor-pointer shadow-sm"
            >
              {SUPPORTED_LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.name}>
                  {lang.name} ({lang.nativeName})
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={handleTranslate}
              disabled={isTranslating || !selectedParagraph}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-white bg-academic-600 hover:bg-academic-700 disabled:opacity-50 transition-all shadow-md shadow-academic-500/20 active:scale-95"
            >
              {isTranslating ? (
                <>
                  <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                  <span>Translating...</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-3.5 w-3.5 text-sky-200" />
                  <span>Translate with AI</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Smart Subject & Faculty Assignment Selector */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-slate-100">
          <div>
            <label className="text-[11px] font-bold text-slate-700 block mb-1">
              Course Subject:
            </label>
            <select
              value={subject}
              onChange={(e) => handleSubjectChange(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-900 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-academic-500"
            >
              {subjectsList.map((s) => (
                <option key={s.id} value={s.name}>
                  {s.code}: {s.name}
                </option>
              ))}
            </select>
          </div>

          <div className="p-2.5 rounded-xl bg-purple-50/70 border border-purple-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-full bg-purple-100 text-purple-700 font-bold text-xs flex items-center justify-center">
                {assignedFaculty.facultyName.charAt(0)}
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-purple-700 block">
                  Assigned Faculty Reviewer
                </span>
                <span className="text-xs font-bold text-purple-950">
                  {assignedFaculty.facultyName}
                </span>
              </div>
            </div>
            <span className="text-[10px] font-semibold text-purple-700 bg-purple-100 px-2 py-0.5 rounded-full">
              Auto-Routed
            </span>
          </div>
        </div>

        {/* Selected Paragraph Banner */}
        {!selectedParagraph && (
          <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-center gap-2.5">
            <Info className="h-4 w-4 text-amber-600 flex-shrink-0" />
            <span>
              <strong>No paragraph currently selected.</strong> Click any paragraph in the PDF reader to load it into this studio for translation.
            </span>
          </div>
        )}

        {/* Error notification if translation failed */}
        {errorMessage && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start gap-2.5 animate-in fade-in">
            <AlertCircle className="h-4 w-4 text-rose-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Translation Notice</p>
              <p className="text-[11px] mt-0.5">{errorMessage}</p>
            </div>
          </div>
        )}

        {modelInfo && (
          <div className="flex items-center justify-between text-[11px] text-slate-500 px-1">
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-emerald-500"></span>
              Translation Engine: <strong className="text-slate-700">{modelInfo}</strong>
            </span>
            <span>Target Script: <strong>{targetLanguage}</strong></span>
          </div>
        )}
      </div>

      {/* Side-by-Side Comparison Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* LEFT COLUMN: Original English Paragraph */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col justify-between min-h-[380px]">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-3">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-slate-400"></span>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  Original English Paragraph
                </h4>
              </div>
              <span className="text-[11px] font-mono text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                Source Document
              </span>
            </div>

            {selectedParagraph ? (
              <div className="space-y-3">
                {selectedParagraph.heading && (
                  <h5 className="text-xs font-bold text-slate-900 border-l-2 border-academic-500 pl-2">
                    {selectedParagraph.heading}
                  </h5>
                )}
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 text-sm leading-relaxed font-sans">
                  {selectedParagraph.text}
                </div>
              </div>
            ) : (
              <div className="py-20 text-center text-slate-400">
                <BookOpen className="h-8 w-8 mx-auto text-slate-300 mb-2" />
                <p className="text-xs">Select a paragraph from the left PDF reader to preview.</p>
              </div>
            )}
          </div>

          {/* Submission Metadata Footprint */}
          <div className="mt-4 pt-4 border-t border-slate-100">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">
              Submission Metadata Tag
            </p>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="p-2 rounded-lg bg-slate-50 border border-slate-100">
                <span className="text-[10px] text-slate-400 block">Subject:</span>
                <span className="font-semibold text-slate-800 truncate block">{subject} ({courseCode})</span>
              </div>
              <div className="p-2 rounded-lg bg-slate-50 border border-slate-100">
                <span className="text-[10px] text-slate-400 block">Assigned Faculty:</span>
                <span className="font-semibold text-purple-700 truncate block">{assignedFaculty.facultyName}</span>
              </div>
              <div className="p-2 rounded-lg bg-slate-50 border border-slate-100 col-span-2 flex items-center justify-between">
                <span className="text-[10px] text-slate-400">PDF Document:</span>
                <span className="font-mono text-[11px] text-slate-700 truncate max-w-[240px]">
                  {documentName} (Page {pageNumber})
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: AI Translation & Student Draft Editor */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col justify-between min-h-[380px]">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-3">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-academic-500"></span>
                <h4 className="text-xs font-bold uppercase tracking-wider text-academic-700">
                  {targetLanguage} Translation & Student Draft
                </h4>
              </div>
              <div className="flex items-center gap-1.5">
                {studentDraft && (
                  <button
                    type="button"
                    onClick={handleCopyDraft}
                    className="p-1 rounded text-slate-400 hover:text-slate-700 text-xs flex items-center gap-1"
                    title="Copy translation"
                  >
                    {isCopied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                    <span className="text-[10px]">{isCopied ? 'Copied' : 'Copy'}</span>
                  </button>
                )}
                <span className="text-[10px] font-semibold text-academic-600 bg-academic-50 px-2 py-0.5 rounded">
                  Editable Before Submission
                </span>
              </div>
            </div>

            {/* Editable Translation Canvas */}
            <div className="space-y-2">
              <textarea
                rows={7}
                placeholder="The AI-generated translation will appear here in the selected native script. You can refine or edit words before submitting to your faculty..."
                value={studentDraft}
                onChange={(e) => setStudentDraft(e.target.value)}
                className="w-full p-4 rounded-xl border border-slate-200 text-sm leading-relaxed text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-academic-500 resize-none font-sans"
              />
              <p className="text-[11px] text-slate-400 flex items-center gap-1">
                <Edit3 className="h-3 w-3" /> Tip: Verify that key formulas and engineering keywords match classroom context.
              </p>
            </div>
          </div>

          {/* Technical Glossary Box */}
          <div className="mt-4 pt-4 border-t border-slate-100 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-700 flex items-center gap-1.5">
                <BookMarked className="h-3.5 w-3.5 text-academic-600" />
                Technical Engineering Glossary ({glossary.length} terms)
              </span>
              <span className="text-[10px] text-slate-400">Preserved English Terms</span>
            </div>

            {glossary.length === 0 ? (
              <p className="text-[11px] text-slate-400 italic bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                Glossary will be automatically extracted during AI translation.
              </p>
            ) : (
              <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                {glossary.map((item, idx) => (
                  <div key={idx} className="p-2 rounded-lg bg-slate-50 border border-slate-100 text-xs">
                    <div className="flex items-center justify-between font-semibold">
                      <span className="text-academic-700">{item.term}</span>
                      <span className="text-slate-600 font-sans">{item.nativeTerm}</span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">{item.definition}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* PART 4: SMART PRE-SUBMISSION VERIFICATION PREVIEW & ACTION */}
      {studentDraft.trim() && (
        <div className="bg-white rounded-2xl border-2 border-academic-300 p-6 shadow-md space-y-4 animate-in fade-in">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <FileCheck className="h-5 w-5 text-academic-600" />
              <h4 className="text-sm font-bold text-slate-900">
                Pre-Submission Verification Summary
              </h4>
            </div>
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-academic-50 text-academic-700 border border-academic-200">
              Ready for Faculty Review
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
              <span className="text-[10px] text-slate-400 block font-semibold">Submitting Student</span>
              <strong className="text-slate-800">{currentUser.full_name}</strong>
              <span className="block text-[10px] text-slate-500 font-mono">{currentUser.usn || 'Student'}</span>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
              <span className="text-[10px] text-slate-400 block font-semibold">Target Subject</span>
              <strong className="text-slate-800">{subject}</strong>
              <span className="block text-[10px] text-slate-500 font-mono">{courseCode}</span>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
              <span className="text-[10px] text-slate-400 block font-semibold">Document Reference</span>
              <strong className="text-slate-800 truncate block">{documentName}</strong>
              <span className="block text-[10px] text-slate-500">Page {pageNumber}</span>
            </div>

            <div className="p-3 rounded-xl bg-purple-50 border border-purple-200">
              <span className="text-[10px] text-purple-700 block font-semibold">Selected Faculty Member</span>
              <strong className="text-purple-950 block">{assignedFaculty.facultyName}</strong>
              <span className="block text-[10px] text-purple-600">{assignedFaculty.facultyEmail}</span>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
              {targetLanguage} Translation Preview:
            </span>
            <p className="text-slate-800 font-medium font-sans leading-relaxed line-clamp-2">
              {studentDraft}
            </p>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="button"
              onClick={handleSubmitToFaculty}
              disabled={isSubmitting || !studentDraft.trim()}
              className="px-6 py-3 rounded-xl text-xs font-bold text-white bg-academic-600 hover:bg-academic-700 disabled:opacity-40 transition-all shadow-md shadow-academic-500/25 flex items-center gap-2 active:scale-98"
            >
              <SendHorizontal className="h-4 w-4" />
              <span>Submit to Faculty ({assignedFaculty.facultyName})</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
