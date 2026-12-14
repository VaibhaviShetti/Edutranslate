'use client';

import React, { useState } from 'react';
import { 
  CheckCircle2, 
  Search, 
  Filter, 
  Download, 
  Copy, 
  Check, 
  BookMarked, 
  BookOpen, 
  FileText, 
  Award, 
  ExternalLink,
  Languages
} from 'lucide-react';
import { downloadApprovedTranslationPDF } from '@/lib/pdfGenerator';
import { ApprovedTranslationItem, TargetLanguage, SUPPORTED_LANGUAGES } from '@/types';

interface ApprovedLibraryProps {
  items: ApprovedTranslationItem[];
}

export default function ApprovedLibrary({ items }: ApprovedLibraryProps) {
  const [search, setSearch] = useState('');
  const [selectedLang, setSelectedLang] = useState<string>('all');
  const [selectedSubject, setSelectedSubject] = useState<string>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Extract unique subjects
  const subjects = Array.from(new Set(items.map(i => i.subject)));

  // Filter items
  const filtered = items.filter(item => {
    const matchesSearch = search === '' ||
      item.originalText.toLowerCase().includes(search.toLowerCase()) ||
      item.verifiedText.toLowerCase().includes(search.toLowerCase()) ||
      item.documentName.toLowerCase().includes(search.toLowerCase()) ||
      item.glossary?.some(g => g.term.toLowerCase().includes(search.toLowerCase()) || g.nativeTerm.toLowerCase().includes(search.toLowerCase()));

    const matchesLang = selectedLang === 'all' || item.targetLanguage === selectedLang;
    const matchesSubject = selectedSubject === 'all' || item.subject === selectedSubject;

    return matchesSearch && matchesLang && matchesSubject;
  });

  const handleCopy = (item: ApprovedTranslationItem) => {
    const glossaryText = item.glossary && item.glossary.length > 0
      ? `\n\nTechnical Glossary:\n` + item.glossary.map(g => `- ${g.term} (${g.nativeTerm}): ${g.definition}`).join('\n')
      : '';

    const text = `EduTranslate Verified Academic Translation\n` +
      `Subject: ${item.subject} (${item.courseCode}) | Document: ${item.documentName} (Page ${item.pageNumber})\n` +
      `Target Language: ${item.targetLanguage}\n` +
      `Verified By: ${item.facultyName} on ${new Date(item.verifiedAt).toLocaleDateString()}\n\n` +
      `Original English:\n${item.originalText}\n\n` +
      `Faculty-Verified Translation:\n${item.verifiedText}${glossaryText}`;

    navigator.clipboard.writeText(text);
    setCopiedId(item.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleDownloadPDF = (item: ApprovedTranslationItem) => {
    try {
      downloadApprovedTranslationPDF(item);
    } catch (e) {
      console.error('PDF generation error:', e);
      alert('Could not generate PDF. Please use the Copy function.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Title & Filter Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Award className="h-5 w-5 text-academic-600" />
              Verified Translation Library
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Peer-reviewed and faculty-approved engineering translations available for classroom study.
            </p>
          </div>
          <span className="text-xs font-semibold px-3 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full flex items-center gap-1.5">
            <CheckCircle2 className="h-3.5 w-3.5" />
            {items.length} Verified Resources
          </span>
        </div>

        {/* Filter inputs */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search concepts, terms, keywords..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-academic-500"
            />
          </div>

          <div>
            <select
              value={selectedLang}
              onChange={(e) => setSelectedLang(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-academic-500 cursor-pointer"
            >
              <option value="all">All Languages (7 Native Scripts)</option>
              {SUPPORTED_LANGUAGES.map(l => (
                <option key={l.code} value={l.name}>{l.name} ({l.nativeName})</option>
              ))}
            </select>
          </div>

          <div>
            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-academic-500 cursor-pointer"
            >
              <option value="all">All Academic Subjects</option>
              {subjects.map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Library Grid */}
      {filtered.length === 0 ? (
        <div className="py-16 text-center bg-white rounded-2xl border border-slate-200 p-8">
          <BookOpen className="h-10 w-10 mx-auto text-slate-300 mb-2" />
          <p className="text-sm font-semibold text-slate-700">No verified translations match your filter.</p>
          <p className="text-xs text-slate-400 mt-1">Try searching for other engineering keywords or clear filters.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((item) => (
            <div 
              key={item.id}
              className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition-shadow space-y-4"
            >
              {/* Header Badges */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-lg bg-academic-50 text-academic-700 text-xs font-bold border border-academic-200">
                    {item.targetLanguage}
                  </span>
                  <span className="text-xs font-semibold text-slate-800">
                    {item.subject} ({item.courseCode})
                  </span>
                  <span className="text-[11px] text-slate-400 font-mono">
                    • {item.documentName} (Page {item.pageNumber})
                  </span>
                </div>

                <div className="flex items-center gap-2 text-xs">
                  <span className="flex items-center gap-1.5 text-emerald-700 font-semibold bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Verified by {item.facultyName}
                  </span>
                  <span className="text-slate-400 text-[11px]">
                    {new Date(item.verifiedAt).toLocaleDateString()}
                  </span>
                </div>
              </div>

              {/* Side-by-Side Content */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* English */}
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1.5">
                    Original English Textbook Reference
                  </span>
                  <p className="text-xs sm:text-sm text-slate-700 leading-relaxed font-sans">
                    {item.originalText}
                  </p>
                </div>

                {/* Verified Native */}
                <div className="p-4 rounded-xl bg-blue-50/60 border border-blue-200/80">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-academic-700 block mb-1.5">
                    Faculty-Approved {item.targetLanguage} Translation
                  </span>
                  <p className="text-xs sm:text-sm text-slate-900 leading-relaxed font-sans font-medium">
                    {item.verifiedText}
                  </p>
                </div>
              </div>

              {/* Technical Glossary Tags */}
              {item.glossary && item.glossary.length > 0 && (
                <div className="p-3 bg-slate-50/70 rounded-xl border border-slate-100">
                  <span className="text-[11px] font-bold text-slate-700 flex items-center gap-1.5 mb-2">
                    <BookMarked className="h-3.5 w-3.5 text-academic-600" />
                    Preserved Technical Terms & Glossary:
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                    {item.glossary.map((g, idx) => (
                      <div key={idx} className="p-2 bg-white rounded-lg border border-slate-200 text-xs">
                        <div className="font-semibold text-academic-700">{g.term}</div>
                        <div className="text-[11px] text-slate-500 font-sans">{g.nativeTerm}</div>
                        <div className="text-[10px] text-slate-400 mt-0.5 line-clamp-2">{g.definition}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Footer Action Buttons */}
              <div className="flex items-center justify-between pt-2">
                <span className="text-[11px] text-slate-400">
                  Contributed by Student: <strong className="text-slate-600">{item.studentName}</strong>
                </span>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleCopy(item)}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100 flex items-center gap-1.5 transition-colors"
                  >
                    {copiedId === item.id ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                        <span className="text-emerald-700">Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5 text-slate-500" />
                        <span>Copy Text</span>
                      </>
                    )}
                  </button>

                  <button
                    onClick={() => handleDownloadPDF(item)}
                    className="px-3.5 py-1.5 rounded-lg bg-academic-600 hover:bg-academic-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Download PDF Sheet</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
