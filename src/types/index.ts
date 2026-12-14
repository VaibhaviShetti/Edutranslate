export type UserRole = 'student' | 'faculty';

export type TargetLanguage = 
  | 'English'
  | 'Kannada'
  | 'Hindi'
  | 'Telugu'
  | 'Tamil'
  | 'Malayalam'
  | 'Marathi'
  | 'Bengali';

export interface LanguageOption {
  code: string;
  name: TargetLanguage;
  nativeName: string;
  script: string;
  fontFamily?: string;
}

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  { code: 'en', name: 'English', nativeName: 'English', script: 'Latin' },
  { code: 'kn', name: 'Kannada', nativeName: 'ಕನ್ನಡ', script: 'Kannada' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', script: 'Devanagari' },
  { code: 'te', name: 'Telugu', nativeName: 'తెలుగు', script: 'Telugu' },
  { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்', script: 'Tamil' },
  { code: 'ml', name: 'Malayalam', nativeName: 'മലയാളം', script: 'Malayalam' },
  { code: 'mr', name: 'Marathi', nativeName: 'मराठी', script: 'Devanagari' },
  { code: 'bn', name: 'Bengali', nativeName: 'বাংলা', script: 'Bengali' },
];

export type TranslationStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'NEEDS_CORRECTION';

export interface UserProfile {
  id: string;
  email: string;
  password?: string;
  full_name: string;
  role: UserRole;
  department?: string;
  institution?: string;
  college_name?: string;
  year_of_study?: string;
  semester?: number;
  usn?: string;
  student_roll_no?: string;
  designation?: string;
  faculty_designation?: string;
  subjects_taught?: string[];
  is_approved_faculty?: boolean;
  avatar_url?: string;
  created_at: string;
}

export interface SubjectItem {
  id: string;
  name: string;
  code: string;
  department: string;
  semester: number;
  assignedFacultyId: string;
  assignedFacultyName: string;
  assignedFacultyEmail: string;
  description?: string;
  enrolledStudentsCount?: number;
}

export interface PDFParagraph {
  id: string;
  pageNumber: number;
  paragraphIndex: number;
  text: string;
  heading?: string;
}

export interface PDFDocumentItem {
  id: string;
  userId: string;
  subjectId?: string;
  title: string;
  subject: string;
  courseCode: string;
  fileName: string;
  fileUrl?: string;
  fileSizeBytes?: number;
  totalPages: number;
  uploadedAt: string;
  paragraphs: PDFParagraph[];
}

export interface GlossaryItem {
  term: string;
  nativeTerm: string;
  definition: string;
}

export interface TranslationVersion {
  id: string;
  requestId: string;
  editorId: string;
  editorName: string;
  editorRole: UserRole;
  versionNumber: number;
  translatedText: string;
  glossary: GlossaryItem[];
  changeSummary?: string;
  createdAt: string;
}

export interface FacultyFeedback {
  id: string;
  requestId: string;
  facultyId: string;
  facultyName: string;
  decision: TranslationStatus;
  comments: string;
  createdAt: string;
}

export interface TranslationRequest {
  id: string;
  studentId: string;
  studentName: string;
  studentEmail?: string;
  studentUsn?: string;
  facultyId: string;
  facultyName: string;
  facultyEmail?: string;
  subjectId?: string;
  subject: string;
  courseCode: string;
  documentId?: string;
  documentName: string;
  pageNumber: number;
  originalText: string;
  targetLanguage: TargetLanguage;
  aiTranslatedText: string;
  studentDraftText: string;
  finalVerifiedText?: string;
  glossary: GlossaryItem[];
  status: TranslationStatus;
  facultyComments?: string;
  submittedAt: string;
  updatedAt: string;
  reviewedAt?: string;
  versions: TranslationVersion[];
  feedbackHistory: FacultyFeedback[];
}

export interface ApprovedTranslationItem {
  id: string;
  requestId: string;
  verifiedText: string;
  originalText: string;
  targetLanguage: TargetLanguage;
  subjectId?: string;
  subject: string;
  courseCode: string;
  documentName: string;
  pageNumber: number;
  glossary: GlossaryItem[];
  facultyId: string;
  facultyName: string;
  studentId: string;
  studentName: string;
  verifiedAt: string;
}

export interface NotificationItem {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  isRead: boolean;
  createdAt: string;
  linkTab?: string;
}

export interface TranslationApiResponse {
  success: boolean;
  translatedText?: string;
  glossary?: GlossaryItem[];
  error?: string;
  modelUsed?: string;
  isFallback?: boolean;
}
