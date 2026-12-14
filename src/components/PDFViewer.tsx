'use client';

import React, { useState, useRef } from 'react';
import { 
  FileText, 
  Upload, 
  Search, 
  ChevronLeft, 
  ChevronRight, 
  CheckCircle, 
  Sparkles, 
  BookOpen, 
  ArrowRight,
  Layers,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Bookmark
} from 'lucide-react';
import { PDFDocumentItem, PDFParagraph } from '@/types';

interface PDFViewerProps {
  documents: PDFDocumentItem[];
  selectedDocument: PDFDocumentItem | null;
  onSelectDocument: (doc: PDFDocumentItem) => void;
  onSelectParagraph: (paragraph: PDFParagraph, doc: PDFDocumentItem) => void;
  selectedParagraphId?: string;
  onUploadDocument: (file: File, title: string, subject: string, courseCode: string) => void;
}

export default function PDFViewer({
  documents,
  selectedDocument,
  onSelectDocument,
  onSelectParagraph,
  selectedParagraphId,
  onUploadDocument
}: PDFViewerProps) {
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [zoomLevel, setZoomLevel] = useState<number>(100);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadTitle, setUploadTitle] = useState('');
  const [uploadSubject, setUploadSubject] = useState('Computer Science');
  const [uploadCourse, setUploadCourse] = useState('CS102');
  const [uploadFile, setUploadFile] = useState<File | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const currentDoc = selectedDocument || documents[0];

  const filteredParagraphs = currentDoc?.paragraphs
    ? currentDoc.paragraphs.filter(p => {
        const matchesPage = p.pageNumber === currentPage;
        const matchesSearch = searchQuery === '' || 
          p.text.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (p.heading && p.heading.toLowerCase().includes(searchQuery.toLowerCase()));
        return matchesPage && matchesSearch;
      })
    : [];

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setUploadFile(file);
      if (!uploadTitle) {
        setUploadTitle(file.name.replace(/\.[^/.]+$/, '').replace(/_/g, ' '));
      }
    }
  };

  const handleUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadFile) return;

    onUploadDocument(
      uploadFile,
      uploadTitle || uploadFile.name,
      uploadSubject,
      uploadCourse
    );

    setIsUploading(false);
    setUploadFile(null);
    setUploadTitle('');
  };

  return (
    <div className="flex flex-col h-full bg-slate-100 rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
      {/* Top Document Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white px-4 py-3 border-b border-slate-200">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-academic-50 text-academic-700">
            <FileText className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <select
                value={currentDoc?.id}
                onChange={(e) => {
                  const doc = documents.find(d => d.id === e.target.value);
                  if (doc) {
                    onSelectDocument(doc);
                    setCurrentPage(1);
                  }
                }}
                className="font-bold text-sm text-slate-900 bg-transparent border-none focus:outline-none focus:ring-0 cursor-pointer pr-4 hover:text-academic-600 transition-colors"
              >
                {documents.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.title} ({d.courseCode})
                  </option>
                ))}
              </select>
            </div>
            <p className="text-[11px] text-slate-500">
              {currentDoc?.subject} • {currentDoc?.fileName}
            </p>
          </div>
        </div>

        {/* Right Action buttons */}
        <div className="flex items-center gap-2">
          {/* Search in PDF */}
          <div className="relative hidden sm:block">
            <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search paragraph text..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 text-xs bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-academic-500 w-44 lg:w-56"
            />
          </div>

          {/* Upload Button */}
          <button
            onClick={() => setIsUploading(!isUploading)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-academic-50 text-academic-700 hover:bg-academic-100 text-xs font-semibold transition-colors border border-academic-200"
          >
            <Upload className="h-3.5 w-3.5" />
            <span>Upload PDF</span>
          </button>
        </div>
      </div>

      {/* Upload Modal Drawer */}
      {isUploading && (
        <div className="p-4 bg-academic-50/70 border-b border-academic-100 animate-in fade-in slide-in-from-top-2">
          <form onSubmit={handleUploadSubmit} className="space-y-3 max-w-xl mx-auto">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                <Upload className="h-4 w-4 text-academic-600" /> Upload Engineering Study PDF
              </h4>
              <button 
                type="button" 
                onClick={() => setIsUploading(false)}
                className="text-xs text-slate-400 hover:text-slate-600 font-semibold"
              >
                Cancel
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                type="text"
                placeholder="Document Title (e.g. Operating Systems Notes)"
                required
                value={uploadTitle}
                onChange={(e) => setUploadTitle(e.target.value)}
                className="px-3 py-2 rounded-lg border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-academic-500 bg-white"
              />
              <input
                type="text"
                placeholder="Subject (e.g. Computer Science)"
                required
                value={uploadSubject}
                onChange={(e) => setUploadSubject(e.target.value)}
                className="px-3 py-2 rounded-lg border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-academic-500 bg-white"
              />
              <input
                type="text"
                placeholder="Course Code (e.g. CS102)"
                required
                value={uploadCourse}
                onChange={(e) => setUploadCourse(e.target.value)}
                className="px-3 py-2 rounded-lg border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-academic-500 bg-white"
              />
              <div className="flex items-center">
                <input
                  type="file"
                  accept=".pdf,.txt"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  className="hidden"
                  id="pdf-file-input"
                />
                <label
                  htmlFor="pdf-file-input"
                  className="w-full text-center px-3 py-2 rounded-lg border border-dashed border-academic-400 text-xs font-semibold text-academic-700 bg-white hover:bg-academic-50 cursor-pointer truncate"
                >
                  {uploadFile ? uploadFile.name : 'Choose PDF / Text File'}
                </label>
              </div>
            </div>

            <button
              type="submit"
              disabled={!uploadFile}
              className="w-full py-2 rounded-lg text-xs font-bold text-white bg-academic-600 hover:bg-academic-700 disabled:opacity-50 transition-colors shadow-sm"
            >
              Parse & Add to Document Library
            </button>
          </form>
        </div>
      )}

      {/* PDF Controls Header */}
      <div className="flex items-center justify-between px-4 py-2 bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
            disabled={currentPage <= 1}
            className="p-1 rounded hover:bg-slate-200 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="font-semibold text-slate-800">
            Page {currentPage} of {currentDoc?.totalPages || 1}
          </span>
          <button
            onClick={() => setCurrentPage(p => Math.min(currentDoc?.totalPages || 1, p + 1))}
            disabled={currentPage >= (currentDoc?.totalPages || 1)}
            className="p-1 rounded hover:bg-slate-200 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1">
            <button 
              onClick={() => setZoomLevel(z => Math.max(80, z - 10))}
              className="p-1 rounded hover:bg-slate-200 text-slate-600"
              title="Zoom Out"
            >
              <ZoomOut className="h-3.5 w-3.5" />
            </button>
            <span className="text-[11px] font-mono text-slate-500 w-9 text-center">{zoomLevel}%</span>
            <button 
              onClick={() => setZoomLevel(z => Math.min(130, z + 10))}
              className="p-1 rounded hover:bg-slate-200 text-slate-600"
              title="Zoom In"
            >
              <ZoomIn className="h-3.5 w-3.5" />
            </button>
          </div>
          <span className="text-[11px] text-slate-400">|</span>
          <span className="text-[11px] text-academic-700 font-medium flex items-center gap-1">
            <Bookmark className="h-3 w-3" /> Click any paragraph to select
          </span>
        </div>
      </div>

      {/* Interactive PDF Sheet Canvas */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 flex justify-center">
        <div 
          className="w-full max-w-3xl bg-white rounded-xl shadow-md border border-slate-300 p-8 sm:p-12 min-h-[560px] flex flex-col justify-between transition-all"
          style={{ transform: `scale(${zoomLevel / 100})`, transformOrigin: 'top center' }}
        >
          <div>
            {/* Academic Textbook Header */}
            <div className="border-b-2 border-slate-900 pb-3 mb-6 flex items-center justify-between">
              <div>
                <p className="text-[10px] font-bold tracking-widest text-slate-400 uppercase">
                  {currentDoc?.subject} • {currentDoc?.courseCode}
                </p>
                <h3 className="text-base sm:text-lg font-serif font-bold text-slate-900">
                  {currentDoc?.title}
                </h3>
              </div>
              <div className="text-right">
                <span className="text-xs font-mono font-bold text-slate-400">Section {currentPage}.0</span>
              </div>
            </div>

            {/* Paragraph Blocks */}
            <div className="space-y-4">
              {filteredParagraphs.length === 0 ? (
                <div className="py-12 text-center text-slate-400">
                  <FileText className="h-10 w-10 mx-auto text-slate-300 mb-2" />
                  <p className="text-xs font-medium">No paragraphs found matching your filter on this page.</p>
                </div>
              ) : (
                filteredParagraphs.map((para) => {
                  const isSelected = selectedParagraphId === para.id;
                  return (
                    <div
                      key={para.id}
                      onClick={() => onSelectParagraph(para, currentDoc)}
                      className={`pdf-paragraph-box group relative p-4 rounded-xl border cursor-pointer transition-all ${
                        isSelected
                          ? 'selected bg-academic-50/80 border-academic-500 shadow-sm ring-2 ring-academic-500/20'
                          : 'border-slate-200 hover:border-academic-300 hover:bg-slate-50/80'
                      }`}
                    >
                      {/* Selection Badge */}
                      <div className="flex items-center justify-between mb-1.5">
                        <div className="flex items-center gap-1.5">
                          <span className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded ${
                            isSelected ? 'bg-academic-600 text-white' : 'bg-slate-100 text-slate-600'
                          }`}>
                            § {para.pageNumber}.{para.paragraphIndex + 1}
                          </span>
                          {para.heading && (
                            <h4 className="text-xs font-bold text-slate-800">{para.heading}</h4>
                          )}
                        </div>

                        {isSelected ? (
                          <span className="flex items-center gap-1 text-[11px] font-bold text-academic-700 bg-academic-100 px-2 py-0.5 rounded-full">
                            <CheckCircle className="h-3 w-3" /> Selected for Translation
                          </span>
                        ) : (
                          <span className="text-[11px] font-medium text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1">
                            Click to select <ArrowRight className="h-3 w-3" />
                          </span>
                        )}
                      </div>

                      {/* Paragraph Text */}
                      <p className="text-xs sm:text-sm text-slate-700 leading-relaxed font-sans">
                        {para.text}
                      </p>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Academic Footer */}
          <div className="border-t border-slate-200 pt-4 mt-8 flex items-center justify-between text-[11px] text-slate-400 font-mono">
            <span>EduTranslate Academic Corpus • {currentDoc?.fileName}</span>
            <span>Page {currentPage} of {currentDoc?.totalPages || 1}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
