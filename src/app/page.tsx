'use client';

import React, { useState, useEffect } from 'react';
import Navbar from '@/components/Navbar';
import Sidebar, { ActiveTab, StudentTab, FacultyTab } from '@/components/Sidebar';
import AuthScreen from '@/components/AuthScreen';
import ApiConfigModal from '@/components/ApiConfigModal';
import PDFViewer from '@/components/PDFViewer';
import TranslationStudio from '@/components/TranslationStudio';
import StudentSubmissions from '@/components/StudentSubmissions';
import FacultyReviewQueue from '@/components/FacultyReviewQueue';
import FacultyReviewModal from '@/components/FacultyReviewModal';
import ResubmitModal from '@/components/ResubmitModal';
import ApprovedLibrary from '@/components/ApprovedLibrary';
import StudentDashboardView from '@/components/StudentDashboardView';
import FacultyDashboardView from '@/components/FacultyDashboardView';
import DocumentsManager from '@/components/DocumentsManager';
import ProfileView from '@/components/ProfileView';
import MySubjectsView from '@/components/MySubjectsView';
import FacultyDetailsView from '@/components/FacultyDetailsView';
import FacultyStudentsView from '@/components/FacultyStudentsView';
import RejectedRequestsView from '@/components/RejectedRequestsView';
import NotificationsView from '@/components/NotificationsView';

import { 
  UserProfile, 
  PDFDocumentItem, 
  PDFParagraph, 
  TranslationRequest, 
  ApprovedTranslationItem,
  SubjectItem,
  NotificationItem
} from '@/types';
import { EduStorage } from '@/lib/storage';
import { extractPDFParagraphs } from '@/lib/pdfExtractor';
import { CheckCircle2, AlertCircle, Info, Sparkles } from 'lucide-react';

export default function EduTranslateApp() {
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [documents, setDocuments] = useState<PDFDocumentItem[]>([]);
  const [selectedDocument, setSelectedDocument] = useState<PDFDocumentItem | null>(null);
  const [selectedParagraph, setSelectedParagraph] = useState<PDFParagraph | null>(null);
  const [requests, setRequests] = useState<TranslationRequest[]>([]);
  const [approvedItems, setApprovedItems] = useState<ApprovedTranslationItem[]>([]);
  const [subjects, setSubjects] = useState<SubjectItem[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  // Modals
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [reviewModalRequest, setReviewModalRequest] = useState<TranslationRequest | null>(null);
  const [resubmitModalRequest, setResubmitModalRequest] = useState<TranslationRequest | null>(null);
  const [toastMessage, setToastMessage] = useState<{ text: string; type: 'success' | 'info' | 'error' } | null>(null);

  // Load state on mount
  const refreshAllState = () => {
    const user = EduStorage.getCurrentUser();
    setCurrentUser(user);

    const subjs = EduStorage.getSubjects();
    setSubjects(subjs);

    const docs = EduStorage.getDocuments();
    setDocuments(docs);
    if (docs.length > 0 && !selectedDocument) {
      setSelectedDocument(docs[0]);
      if (docs[0].paragraphs?.length) {
        setSelectedParagraph(docs[0].paragraphs[0]);
      }
    }

    const allReqs = EduStorage.getRequests();
    setRequests(allReqs);

    const approved = EduStorage.getApprovedTranslations();
    setApprovedItems(approved);

    if (user) {
      const notifs = EduStorage.getNotifications(user.id);
      setNotifications(notifs);
    }
  };

  useEffect(() => {
    refreshAllState();
  }, []);

  const showToast = (text: string, type: 'success' | 'info' | 'error' = 'success') => {
    setToastMessage({ text, type });
    setTimeout(() => setToastMessage(null), 4000);
  };

  const handleLogout = () => {
    EduStorage.logout();
    setCurrentUser(null);
    showToast('Signed out successfully.', 'info');
  };

  const handleUserChange = (newUser: UserProfile) => {
    setCurrentUser(newUser);
    setActiveTab('dashboard');
    const notifs = EduStorage.getNotifications(newUser.id);
    setNotifications(notifs);
    showToast(`Switched active profile to ${newUser.full_name} (${newUser.role === 'faculty' ? 'Faculty Reviewer' : 'Student'})`, 'info');
  };

  // Upload document handler — uses pdfjs-dist for proper text extraction
  const handleUploadDocument = async (
    file: File,
    title: string,
    subject: string,
    courseCode: string
  ) => {
    if (!currentUser) return;

    showToast(`Parsing "${file.name}"… extracting text with PDF.js`, 'info');

    // Use proper PDF.js extraction — NEVER file.text() for PDFs
    const result = await extractPDFParagraphs(file);

    if (result.errorMessage && result.paragraphs.length === 0) {
      showToast(result.errorMessage, 'error');
      return;
    }

    if (result.isScanned) {
      showToast(
        'Scanned PDF detected: no selectable text found. Please use a text-based PDF or run OCR first.',
        'error'
      );
      return;
    }

    const extractedParagraphs = result.paragraphs;

    const newDoc: PDFDocumentItem = {
      id: `doc-${Date.now()}`,
      userId: currentUser.id,
      title,
      subject,
      courseCode,
      fileName: file.name,
      fileSizeBytes: file.size,
      totalPages: result.totalPages || Math.max(1, Math.ceil(extractedParagraphs.length / 4)),
      uploadedAt: new Date().toISOString(),
      paragraphs: extractedParagraphs
    };

    EduStorage.addDocument(newDoc);
    setDocuments(prev => [newDoc, ...prev]);
    setSelectedDocument(newDoc);
    setSelectedParagraph(newDoc.paragraphs[0]);
    setActiveTab('translate');
    showToast(
      `✅ Extracted ${extractedParagraphs.length} readable paragraphs from "${title}" (${result.totalPages} pages). Click any paragraph to select it for translation.`,
      'success'
    );
  };


  // Submit translation handler
  const handleSubmitSuccess = (newRequest: TranslationRequest) => {
    refreshAllState();
    showToast(`Translation submitted to ${newRequest.facultyName} for verification!`, 'success');
    setActiveTab('submissions');
  };

  // Faculty review decision handler
  const handleDecisionApplied = (updated: TranslationRequest) => {
    refreshAllState();
    if (updated.status === 'APPROVED') {
      showToast(`Translation approved and published to Verified Academic Library!`, 'success');
    } else if (updated.status === 'NEEDS_CORRECTION') {
      showToast(`Correction request dispatched to student with faculty remarks.`, 'info');
    } else {
      showToast(`Translation rejected with recorded academic rationale.`, 'error');
    }
  };

  // Student resubmit handler
  const handleResubmitted = (updated: TranslationRequest) => {
    refreshAllState();
    showToast('Corrected translation successfully resubmitted to Faculty!', 'success');
  };

  // If user is not authenticated, show AuthScreen
  if (!currentUser) {
    return (
      <AuthScreen 
        onLoginSuccess={(user) => {
          setCurrentUser(user);
          refreshAllState();
          showToast(`Welcome, ${user.full_name}!`, 'success');
        }} 
      />
    );
  }

  // Filter requests based on role and isolation rules:
  // Faculty only sees requests assigned to their subjects!
  const visibleRequests = currentUser.role === 'faculty'
    ? EduStorage.getRequestsForFaculty(currentUser.id)
    : EduStorage.getRequestsForStudent(currentUser.id);

  const pendingCount = visibleRequests.filter(r => r.status === 'PENDING').length;
  const rejectedCount = visibleRequests.filter(r => r.status === 'REJECTED').length;
  const unreadNotifsCount = notifications.filter(n => !n.isRead).length;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 font-sans">
      {/* Top Navigation */}
      <Navbar
        currentUser={currentUser}
        onUserChange={handleUserChange}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onLogout={handleLogout}
        onOpenNotifications={() => setActiveTab('notifications')}
        unreadNotifsCount={unreadNotifsCount}
      />

      {/* Main Layout Area */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar */}
        <Sidebar
          currentUser={currentUser}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          onLogout={handleLogout}
          pendingCount={pendingCount}
          approvedCount={approvedItems.length}
          rejectedCount={rejectedCount}
          unreadNotifsCount={unreadNotifsCount}
        />

        {/* Dynamic Content Panel */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="max-w-7xl mx-auto">
            {/* STUDENT VIEWS */}
            {currentUser.role === 'student' && (
              <>
                {activeTab === 'dashboard' && (
                  <StudentDashboardView
                    currentUser={currentUser}
                    documents={documents}
                    submissions={requests}
                    approvedItems={approvedItems}
                    onNavigate={setActiveTab}
                    onSelectDocument={(doc) => {
                      setSelectedDocument(doc);
                      if (doc.paragraphs?.length) setSelectedParagraph(doc.paragraphs[0]);
                    }}
                  />
                )}

                {activeTab === 'profile' && (
                  <ProfileView
                    currentUser={currentUser}
                    onUserChange={handleUserChange}
                    onOpenSettings={() => setIsSettingsOpen(true)}
                  />
                )}

                {activeTab === 'my-subjects' && (
                  <MySubjectsView
                    currentUser={currentUser}
                    subjects={subjects}
                    onSelectSubjectForTranslation={(subj) => {
                      const matchingDoc = documents.find(d => d.subjectId === subj.id || d.courseCode === subj.code);
                      if (matchingDoc) {
                        setSelectedDocument(matchingDoc);
                        if (matchingDoc.paragraphs?.length) setSelectedParagraph(matchingDoc.paragraphs[0]);
                      }
                      setActiveTab('translate');
                    }}
                  />
                )}

                {activeTab === 'faculty-details' && (
                  <FacultyDetailsView />
                )}

                {activeTab === 'upload-pdf' && (
                  <div className="space-y-6">
                    <div className="h-[520px]">
                      <PDFViewer
                        documents={documents}
                        selectedDocument={selectedDocument}
                        onSelectDocument={setSelectedDocument}
                        onSelectParagraph={(para, doc) => {
                          setSelectedParagraph(para);
                          setSelectedDocument(doc);
                          setActiveTab('translate');
                        }}
                        selectedParagraphId={selectedParagraph?.id}
                        onUploadDocument={handleUploadDocument}
                      />
                    </div>
                  </div>
                )}

                {activeTab === 'translate' && (
                  <div className="space-y-6">
                    <div>
                      <div className="mb-3 flex items-center justify-between">
                        <div>
                          <h2 className="text-base font-bold text-slate-900">
                            1. Select Paragraph from Study PDF
                          </h2>
                          <p className="text-xs text-slate-500">
                            Click any paragraph from your uploaded textbook to extract its text for regional translation.
                          </p>
                        </div>
                      </div>

                      <div className="h-[460px]">
                        <PDFViewer
                          documents={documents}
                          selectedDocument={selectedDocument}
                          onSelectDocument={setSelectedDocument}
                          onSelectParagraph={(para, doc) => {
                            setSelectedParagraph(para);
                            setSelectedDocument(doc);
                          }}
                          selectedParagraphId={selectedParagraph?.id}
                          onUploadDocument={handleUploadDocument}
                        />
                      </div>
                    </div>

                    <div className="pt-4 border-t border-slate-200">
                      <div className="mb-3">
                        <h2 className="text-base font-bold text-slate-900">
                          2. AI Academic Translation & Submission Studio
                        </h2>
                        <p className="text-xs text-slate-500">
                          Select your target native language. The translation is routed to the designated faculty member.
                        </p>
                      </div>

                      <TranslationStudio
                        currentUser={currentUser}
                        selectedParagraph={selectedParagraph}
                        selectedDocument={selectedDocument}
                        onSubmitSuccess={handleSubmitSuccess}
                        availableSubjects={subjects}
                      />
                    </div>
                  </div>
                )}

                {activeTab === 'submissions' && (
                  <StudentSubmissions
                    submissions={requests}
                    currentUser={currentUser}
                    onOpenResubmit={(req) => setResubmitModalRequest(req)}
                  />
                )}

                {activeTab === 'approved' && (
                  <ApprovedLibrary items={approvedItems} />
                )}

                {activeTab === 'notifications' && (
                  <NotificationsView
                    userId={currentUser.id}
                    notifications={notifications}
                    onRefresh={refreshAllState}
                    onNavigateTab={setActiveTab}
                  />
                )}
              </>
            )}

            {/* FACULTY VIEWS (FACULTY ISOLATION ENFORCED) */}
            {currentUser.role === 'faculty' && (
              <>
                {activeTab === 'dashboard' && (
                  <FacultyDashboardView
                    facultyUser={currentUser}
                    requests={visibleRequests}
                    approvedItems={approvedItems}
                    onNavigate={setActiveTab}
                    onOpenReviewModal={(req) => setReviewModalRequest(req)}
                  />
                )}

                {activeTab === 'profile' && (
                  <ProfileView
                    currentUser={currentUser}
                    onUserChange={handleUserChange}
                    onOpenSettings={() => setIsSettingsOpen(true)}
                  />
                )}

                {activeTab === 'my-subjects' && (
                  <MySubjectsView
                    currentUser={currentUser}
                    subjects={subjects}
                  />
                )}

                {activeTab === 'my-students' && (
                  <FacultyStudentsView
                    facultyUser={currentUser}
                    requests={visibleRequests}
                  />
                )}

                {activeTab === 'pending' && (
                  <FacultyReviewQueue
                    requests={visibleRequests}
                    facultyUser={currentUser}
                    onOpenReviewModal={(req) => setReviewModalRequest(req)}
                    filterStatusDefault="PENDING"
                  />
                )}

                {activeTab === 'approved' && (
                  <ApprovedLibrary items={approvedItems} />
                )}

                {activeTab === 'rejected' && (
                  <RejectedRequestsView
                    facultyUser={currentUser}
                    requests={visibleRequests}
                    onOpenReviewModal={(req) => setReviewModalRequest(req)}
                  />
                )}

                {activeTab === 'notifications' && (
                  <NotificationsView
                    userId={currentUser.id}
                    notifications={notifications}
                    onRefresh={refreshAllState}
                    onNavigateTab={setActiveTab}
                  />
                )}
              </>
            )}
          </div>
        </main>
      </div>

      {/* Global Modals */}
      <ApiConfigModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
      />

      <FacultyReviewModal
        request={reviewModalRequest}
        facultyUser={currentUser}
        isOpen={Boolean(reviewModalRequest)}
        onClose={() => setReviewModalRequest(null)}
        onDecisionApplied={handleDecisionApplied}
      />

      <ResubmitModal
        request={resubmitModalRequest}
        currentUser={currentUser}
        isOpen={Boolean(resubmitModalRequest)}
        onClose={() => setResubmitModalRequest(null)}
        onResubmitted={handleResubmitted}
      />

      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 animate-in fade-in slide-in-from-bottom-4">
          <div className={`p-4 rounded-2xl shadow-xl border flex items-center gap-3 text-xs font-semibold ${
            toastMessage.type === 'success' 
              ? 'bg-emerald-900 text-white border-emerald-700' 
              : toastMessage.type === 'error'
                ? 'bg-rose-900 text-white border-rose-700'
                : 'bg-slate-900 text-white border-slate-700'
          }`}>
            {toastMessage.type === 'success' ? (
              <CheckCircle2 className="h-4 w-4 text-emerald-400 flex-shrink-0" />
            ) : toastMessage.type === 'error' ? (
              <AlertCircle className="h-4 w-4 text-rose-400 flex-shrink-0" />
            ) : (
              <Info className="h-4 w-4 text-sky-400 flex-shrink-0" />
            )}
            <span>{toastMessage.text}</span>
          </div>
        </div>
      )}
    </div>
  );
}
