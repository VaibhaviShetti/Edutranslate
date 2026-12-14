'use client';

import React, { useState } from 'react';
import { 
  FileText, 
  Upload, 
  BookOpen, 
  ArrowRight, 
  Layers, 
  Calendar,
  CheckCircle,
  FileCode,
  Languages
} from 'lucide-react';
import { PDFDocumentItem } from '@/types';

interface DocumentsManagerProps {
  documents: PDFDocumentItem[];
  onSelectDocument: (doc: PDFDocumentItem) => void;
  onOpenUploadModal: () => void;
}

export default function DocumentsManager({
  documents,
  onSelectDocument,
  onOpenUploadModal
}: DocumentsManagerProps) {
  const [selectedDocId, setSelectedDocId] = useState<string>(documents[0]?.id || '');

  const activeDoc = documents.find(d => d.id === selectedDocId) || documents[0];

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <FileText className="h-5 w-5 text-academic-600" />
            Engineering Study Materials & PDFs
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Access authentic course textbooks and uploaded reference PDFs ready for paragraph-level extraction.
          </p>
        </div>

        <button
          onClick={onOpenUploadModal}
          className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-academic-600 hover:bg-academic-700 shadow-md shadow-academic-500/20 flex items-center gap-1.5 transition-all"
        >
          <Upload className="h-4 w-4" />
          <span>Upload PDF Document</span>
        </button>
      </div>

      {/* Main Grid: Document Cards & Extracted Paragraph Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Document Cards List */}
        <div className="lg:col-span-1 space-y-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 px-1">
            Available Documents ({documents.length})
          </h4>
          <div className="space-y-2.5">
            {documents.map((doc) => {
              const isSelected = doc.id === activeDoc?.id;
              return (
                <div
                  key={doc.id}
                  onClick={() => setSelectedDocId(doc.id)}
                  className={`p-4 rounded-xl border cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-academic-50/80 border-academic-500 shadow-sm ring-2 ring-academic-500/20'
                      : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                      {doc.courseCode}
                    </span>
                    <span className="text-[11px] text-slate-400">
                      {doc.totalPages} {doc.totalPages === 1 ? 'Page' : 'Pages'}
                    </span>
                  </div>

                  <h5 className="text-xs font-bold text-slate-900 line-clamp-1">{doc.title}</h5>
                  <p className="text-[11px] text-slate-500 mt-0.5">{doc.subject}</p>

                  <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
                    <span>{doc.paragraphs.length} Paragraphs</span>
                    <span className="text-academic-600 font-semibold flex items-center gap-1">
                      Inspect <ArrowRight className="h-3 w-3" />
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Selected Document Details & Paragraph Explorer */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
          {activeDoc ? (
            <>
              {/* Header */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded text-xs font-bold font-mono bg-academic-100 text-academic-800">
                      {activeDoc.courseCode}
                    </span>
                    <h4 className="text-base font-bold text-slate-900">{activeDoc.title}</h4>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Subject: <strong>{activeDoc.subject}</strong> • Filename: <code className="text-slate-600">{activeDoc.fileName}</code>
                  </p>
                </div>

                <button
                  onClick={() => onSelectDocument(activeDoc)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-academic-600 hover:bg-academic-700 shadow-md shadow-academic-500/20 flex items-center gap-1.5 transition-all"
                >
                  <Languages className="h-4 w-4" />
                  <span>Open in Translation Studio</span>
                </button>
              </div>

              {/* Extracted Paragraphs List */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h5 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Selectable Text Paragraphs ({activeDoc.paragraphs.length})
                  </h5>
                  <span className="text-[11px] text-slate-400">Extracted via PDF.js Text Layer</span>
                </div>

                <div className="space-y-3 max-h-[460px] overflow-y-auto pr-1">
                  {activeDoc.paragraphs.map((para) => (
                    <div
                      key={para.id}
                      className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-2 hover:bg-white hover:border-academic-300 transition-all"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[10px] font-bold text-academic-700 bg-academic-50 px-2 py-0.5 rounded border border-academic-200">
                          Section {para.pageNumber}.{para.paragraphIndex + 1}
                        </span>
                        {para.heading && (
                          <span className="font-bold text-slate-800 text-xs">{para.heading}</span>
                        )}
                        <span className="text-[10px] text-slate-400">Page {para.pageNumber}</span>
                      </div>
                      <p className="text-slate-700 leading-relaxed font-sans">{para.text}</p>
                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <div className="py-20 text-center text-slate-400">
              <BookOpen className="h-10 w-10 mx-auto text-slate-300 mb-2" />
              <p className="text-xs">Select a document on the left to inspect its paragraphs.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
