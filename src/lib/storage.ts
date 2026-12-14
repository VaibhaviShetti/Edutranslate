import { 
  UserProfile, 
  PDFDocumentItem, 
  TranslationRequest, 
  ApprovedTranslationItem,
  UserRole,
  TranslationStatus,
  GlossaryItem,
  SubjectItem,
  NotificationItem
} from '@/types';
import { 
  DEMO_STUDENTS,
  DEMO_FACULTIES,
  DEMO_STUDENT, 
  DEMO_FACULTY, 
  DEMO_SUBJECTS,
  DEMO_DOCUMENTS, 
  INITIAL_SUBMISSIONS, 
  INITIAL_APPROVED_TRANSLATIONS,
  INITIAL_NOTIFICATIONS
} from '@/data/demoData';

const STORAGE_KEYS = {
  CURRENT_USER: 'edutranslate_current_user',
  USERS: 'edutranslate_users',
  SUBJECTS: 'edutranslate_subjects',
  DOCUMENTS: 'edutranslate_documents',
  REQUESTS: 'edutranslate_requests',
  APPROVED: 'edutranslate_approved',
  NOTIFICATIONS: 'edutranslate_notifications',
  API_SETTINGS: 'edutranslate_api_settings'
};

export interface ApiSettings {
  geminiApiKey: string;
  supabaseUrl: string;
  supabaseAnonKey: string;
}

export class EduStorage {
  // ==========================================================================
  // USER & AUTH MANAGEMENT
  // ==========================================================================
  static getAllUsers(): UserProfile[] {
    if (typeof window === 'undefined') return [...DEMO_STUDENTS, ...DEMO_FACULTIES];
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.USERS);
      if (stored) return JSON.parse(stored);
    } catch (e) {
      console.error('Error reading users:', e);
    }
    const initialUsers = [...DEMO_STUDENTS, ...DEMO_FACULTIES];
    this.setAllUsers(initialUsers);
    return initialUsers;
  }

  static setAllUsers(users: UserProfile[]): void {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
    } catch (e) {
      console.error('Error saving users:', e);
    }
  }

  static getCurrentUser(): UserProfile | null {
    if (typeof window === 'undefined') return DEMO_STUDENT;
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
      if (stored) return JSON.parse(stored);
    } catch (e) {
      console.error('Error reading current user:', e);
    }
    return DEMO_STUDENT;
  }

  static setCurrentUser(user: UserProfile | null): void {
    if (typeof window === 'undefined') return;
    try {
      if (user) {
        localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
      } else {
        localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
      }
    } catch (e) {
      console.error('Error saving current user:', e);
    }
  }

  static switchRole(role: UserRole): UserProfile {
    const user = role === 'faculty' ? DEMO_FACULTIES[0] : DEMO_STUDENTS[0];
    this.setCurrentUser(user);
    return user;
  }

  static loginUser(email: string, password?: string, requiredRole?: UserRole): { success: boolean; user?: UserProfile; error?: string } {
    const users = this.getAllUsers();
    const cleanEmail = email.trim().toLowerCase();
    const user = users.find(u => u.email.toLowerCase() === cleanEmail);

    if (!user) {
      return { success: false, error: 'Account not found with this email address.' };
    }

    if (requiredRole && user.role !== requiredRole) {
      return { 
        success: false, 
        error: `Access Denied: This account is registered as a ${user.role}. Please use the ${user.role === 'student' ? 'Student' : 'Faculty'} Login portal.` 
      };
    }

    if (password && user.password && user.password !== password) {
      return { success: false, error: 'Invalid password. Please check your credentials.' };
    }

    this.setCurrentUser(user);
    return { success: true, user };
  }

  static registerStudent(data: {
    fullName: string;
    email: string;
    password: string;
    collegeName: string;
    department: string;
    yearOfStudy: string;
    semester: number;
    usn: string;
  }): { success: boolean; user?: UserProfile; error?: string } {
    const users = this.getAllUsers();
    const cleanEmail = data.email.trim().toLowerCase();

    if (users.some(u => u.email.toLowerCase() === cleanEmail)) {
      return { success: false, error: 'An account with this email address already exists.' };
    }

    const newUser: UserProfile = {
      id: `std-${Date.now()}`,
      email: cleanEmail,
      password: data.password,
      full_name: data.fullName.trim(),
      role: 'student',
      college_name: data.collegeName.trim(),
      institution: data.collegeName.trim(),
      department: data.department,
      year_of_study: data.yearOfStudy,
      semester: Number(data.semester),
      usn: data.usn.trim().toUpperCase(),
      student_roll_no: data.usn.trim().toUpperCase(),
      created_at: new Date().toISOString()
    };

    users.push(newUser);
    this.setAllUsers(users);
    this.setCurrentUser(newUser);

    // Create welcome notification
    this.addNotification({
      id: `notif-${Date.now()}`,
      userId: newUser.id,
      title: 'Welcome to EduTranslate! 🎓',
      message: `Welcome, ${newUser.full_name}. You are enrolled in the ${newUser.department} department. You can now select course subjects and upload engineering study PDFs for paragraph translation.`,
      type: 'info',
      isRead: false,
      linkTab: 'my-subjects',
      createdAt: new Date().toISOString()
    });

    return { success: true, user: newUser };
  }

  static registerFaculty(data: {
    fullName: string;
    officialEmail: string;
    password: string;
    collegeName: string;
    department: string;
    designation: string;
    subjectsTaught: string[];
  }): { success: boolean; user?: UserProfile; error?: string } {
    const users = this.getAllUsers();
    const cleanEmail = data.officialEmail.trim().toLowerCase();

    if (users.some(u => u.email.toLowerCase() === cleanEmail)) {
      return { success: false, error: 'An account with this official email already exists.' };
    }

    const newUser: UserProfile = {
      id: `fac-${Date.now()}`,
      email: cleanEmail,
      password: data.password,
      full_name: data.fullName.trim(),
      role: 'faculty',
      college_name: data.collegeName.trim(),
      institution: data.collegeName.trim(),
      department: data.department,
      designation: data.designation.trim(),
      faculty_designation: data.designation.trim(),
      subjects_taught: data.subjectsTaught,
      is_approved_faculty: true, // Auto-verified in prototype so faculty can test approval immediately
      created_at: new Date().toISOString()
    };

    users.push(newUser);
    this.setAllUsers(users);
    this.setCurrentUser(newUser);

    this.addNotification({
      id: `notif-${Date.now()}`,
      userId: newUser.id,
      title: 'Faculty Account Activated 🏛️',
      message: `Welcome, ${newUser.full_name}. Your faculty portal is ready. You have verification authority over translation requests submitted for your assigned subjects.`,
      type: 'success',
      isRead: false,
      linkTab: 'my-subjects',
      createdAt: new Date().toISOString()
    });

    return { success: true, user: newUser };
  }

  static logout(): void {
    this.setCurrentUser(null);
  }

  static switchUserById(userId: string): UserProfile | null {
    const users = this.getAllUsers();
    const target = users.find(u => u.id === userId);
    if (target) {
      this.setCurrentUser(target);
      return target;
    }
    return null;
  }

  // ==========================================================================
  // SUBJECT MANAGEMENT & SMART FACULTY MAPPING
  // ==========================================================================
  static getSubjects(): SubjectItem[] {
    if (typeof window === 'undefined') return DEMO_SUBJECTS;
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.SUBJECTS);
      if (stored) return JSON.parse(stored);
    } catch (e) {
      console.error('Error reading subjects:', e);
    }
    this.setSubjects(DEMO_SUBJECTS);
    return DEMO_SUBJECTS;
  }

  static setSubjects(subjects: SubjectItem[]): void {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(STORAGE_KEYS.SUBJECTS, JSON.stringify(subjects));
    } catch (e) {
      console.error('Error saving subjects:', e);
    }
  }

  static getSubjectById(id: string): SubjectItem | undefined {
    return this.getSubjects().find(s => s.id === id);
  }

  static getSubjectsForFaculty(facultyId: string): SubjectItem[] {
    return this.getSubjects().filter(s => s.assignedFacultyId === facultyId);
  }

  /**
   * Smart Faculty Selection: Identifies the authorized faculty member assigned to a subject
   */
  static getFacultyForSubject(subjectIdOrName: string): { facultyId: string; facultyName: string; facultyEmail: string } {
    const subjects = this.getSubjects();
    const cleanQuery = subjectIdOrName.trim().toLowerCase();

    const matched = subjects.find(s => 
      s.id.toLowerCase() === cleanQuery || 
      s.name.toLowerCase() === cleanQuery ||
      s.code.toLowerCase() === cleanQuery ||
      cleanQuery.includes(s.name.toLowerCase()) ||
      s.name.toLowerCase().includes(cleanQuery)
    );

    if (matched) {
      return {
        facultyId: matched.assignedFacultyId,
        facultyName: matched.assignedFacultyName,
        facultyEmail: matched.assignedFacultyEmail
      };
    }

    // Default fallback to Dr. Ananya Rao
    const defaultFaculty = DEMO_FACULTIES[0];
    return {
      facultyId: defaultFaculty.id,
      facultyName: defaultFaculty.full_name,
      facultyEmail: defaultFaculty.email
    };
  }

  // ==========================================================================
  // DOCUMENTS
  // ==========================================================================
  static getDocuments(): PDFDocumentItem[] {
    if (typeof window === 'undefined') return DEMO_DOCUMENTS;
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.DOCUMENTS);
      if (stored) return JSON.parse(stored);
    } catch (e) {
      console.error('Error reading documents:', e);
    }
    this.setDocuments(DEMO_DOCUMENTS);
    return DEMO_DOCUMENTS;
  }

  static setDocuments(docs: PDFDocumentItem[]): void {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(STORAGE_KEYS.DOCUMENTS, JSON.stringify(docs));
    } catch (e) {
      console.error('Error storing documents:', e);
    }
  }

  static addDocument(doc: PDFDocumentItem): void {
    const docs = this.getDocuments();
    docs.unshift(doc);
    this.setDocuments(docs);
  }

  static getDocumentById(id: string): PDFDocumentItem | undefined {
    return this.getDocuments().find(d => d.id === id);
  }

  // ==========================================================================
  // TRANSLATION REQUESTS & FACULTY ISOLATION
  // ==========================================================================
  static getRequests(): TranslationRequest[] {
    if (typeof window === 'undefined') return INITIAL_SUBMISSIONS;
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.REQUESTS);
      if (stored) return JSON.parse(stored);
    } catch (e) {
      console.error('Error reading requests:', e);
    }
    this.setRequests(INITIAL_SUBMISSIONS);
    return INITIAL_SUBMISSIONS;
  }

  static setRequests(reqs: TranslationRequest[]): void {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(STORAGE_KEYS.REQUESTS, JSON.stringify(reqs));
    } catch (e) {
      console.error('Error saving requests:', e);
    }
  }

  static getRequestById(id: string): TranslationRequest | undefined {
    return this.getRequests().find(r => r.id === id);
  }

  /**
   * FACULTY ISOLATION: A faculty member only sees submissions assigned to them or their subjects
   */
  static getRequestsForFaculty(facultyId: string): TranslationRequest[] {
    const facultySubjects = this.getSubjectsForFaculty(facultyId).map(s => s.id);
    return this.getRequests().filter(r => 
      r.facultyId === facultyId || (r.subjectId && facultySubjects.includes(r.subjectId))
    );
  }

  /**
   * STUDENT ACCESS: A student only sees their own private translation submissions
   */
  static getRequestsForStudent(studentId: string): TranslationRequest[] {
    return this.getRequests().filter(r => r.studentId === studentId);
  }

  static addRequest(request: TranslationRequest): void {
    const reqs = this.getRequests();
    reqs.unshift(request);
    this.setRequests(reqs);

    // Notify the assigned faculty member!
    this.addNotification({
      id: `notif-${Date.now()}`,
      userId: request.facultyId,
      title: 'New Translation Request 📬',
      message: `Student ${request.studentName} (${request.studentUsn || 'Student'}) submitted a ${request.targetLanguage} translation for ${request.subject} (${request.courseCode}).`,
      type: 'info',
      isRead: false,
      linkTab: 'pending',
      createdAt: new Date().toISOString()
    });
  }

  static updateRequest(request: TranslationRequest): void {
    const reqs = this.getRequests().map(r => r.id === request.id ? request : r);
    this.setRequests(reqs);

    if (request.status === 'APPROVED') {
      this.syncApprovedTranslation(request);
    }
  }

  // Student Resubmits a correction
  static resubmitCorrection(requestId: string, newDraftText: string, studentName: string): TranslationRequest | null {
    const req = this.getRequestById(requestId);
    if (!req) return null;

    const newVersion = {
      id: `ver-${Date.now()}`,
      requestId: req.id,
      editorId: req.studentId,
      editorName: studentName,
      editorRole: 'student' as UserRole,
      versionNumber: (req.versions?.length || 1) + 1,
      translatedText: newDraftText,
      glossary: req.glossary || [],
      changeSummary: 'Student corrected draft according to faculty feedback and resubmitted',
      createdAt: new Date().toISOString()
    };

    const updated: TranslationRequest = {
      ...req,
      studentDraftText: newDraftText,
      status: 'PENDING',
      updatedAt: new Date().toISOString(),
      versions: [...(req.versions || []), newVersion]
    };

    this.updateRequest(updated);

    // Notify faculty of resubmission
    this.addNotification({
      id: `notif-${Date.now()}`,
      userId: req.facultyId,
      title: 'Corrected Translation Resubmitted 🔄',
      message: `Student ${studentName} updated and resubmitted the ${req.targetLanguage} translation for ${req.subject}. Ready for re-review.`,
      type: 'info',
      isRead: false,
      linkTab: 'pending',
      createdAt: new Date().toISOString()
    });

    return updated;
  }

  // Faculty Review Action
  static reviewRequest(params: {
    requestId: string;
    facultyId: string;
    facultyName: string;
    decision: TranslationStatus;
    feedbackComments: string;
    editedVerifiedText?: string;
    editedGlossary?: GlossaryItem[];
  }): TranslationRequest | null {
    const req = this.getRequestById(params.requestId);
    if (!req) return null;

    const finalVerified = params.decision === 'APPROVED' 
      ? (params.editedVerifiedText || req.studentDraftText)
      : req.finalVerifiedText;

    const newVersion = {
      id: `ver-${Date.now()}`,
      requestId: req.id,
      editorId: params.facultyId,
      editorName: params.facultyName,
      editorRole: 'faculty' as UserRole,
      versionNumber: (req.versions?.length || 1) + 1,
      translatedText: params.editedVerifiedText || req.studentDraftText,
      glossary: params.editedGlossary || req.glossary || [],
      changeSummary: `Faculty review decision: ${params.decision}. ${params.feedbackComments.slice(0, 50)}...`,
      createdAt: new Date().toISOString()
    };

    const newFeedback = {
      id: `fb-${Date.now()}`,
      requestId: req.id,
      facultyId: params.facultyId,
      facultyName: params.facultyName,
      decision: params.decision,
      comments: params.feedbackComments,
      createdAt: new Date().toISOString()
    };

    const updated: TranslationRequest = {
      ...req,
      facultyId: params.facultyId,
      facultyName: params.facultyName,
      status: params.decision,
      facultyComments: params.feedbackComments,
      finalVerifiedText: finalVerified,
      glossary: params.editedGlossary || req.glossary,
      reviewedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      versions: [...(req.versions || []), newVersion],
      feedbackHistory: [...(req.feedbackHistory || []), newFeedback]
    };

    this.updateRequest(updated);

    // STUDENT NOTIFICATION TRIGGER
    const notifType = params.decision === 'APPROVED' ? 'success' : params.decision === 'NEEDS_CORRECTION' ? 'warning' : 'error';
    const notifTitle = params.decision === 'APPROVED' 
      ? 'Translation Approved & Published! 🎉' 
      : params.decision === 'NEEDS_CORRECTION' 
        ? 'Corrections Requested by Faculty ⚠️' 
        : 'Translation Submission Rejected ❌';

    this.addNotification({
      id: `notif-${Date.now()}`,
      userId: req.studentId,
      title: notifTitle,
      message: `${params.facultyName} reviewed your ${req.targetLanguage} translation for ${req.subject}: "${params.feedbackComments}"`,
      type: notifType,
      isRead: false,
      linkTab: params.decision === 'APPROVED' ? 'approved' : 'submissions',
      createdAt: new Date().toISOString()
    });

    return updated;
  }

  // ==========================================================================
  // APPROVED TRANSLATIONS (Verified Academic Repository)
  // ==========================================================================
  static getApprovedTranslations(): ApprovedTranslationItem[] {
    if (typeof window === 'undefined') return INITIAL_APPROVED_TRANSLATIONS;
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.APPROVED);
      if (stored) return JSON.parse(stored);
    } catch (e) {
      console.error('Error reading approved:', e);
    }
    this.setApprovedTranslations(INITIAL_APPROVED_TRANSLATIONS);
    return INITIAL_APPROVED_TRANSLATIONS;
  }

  static setApprovedTranslations(items: ApprovedTranslationItem[]): void {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(STORAGE_KEYS.APPROVED, JSON.stringify(items));
    } catch (e) {
      console.error('Error saving approved items:', e);
    }
  }

  static syncApprovedTranslation(req: TranslationRequest): void {
    const list = this.getApprovedTranslations();
    const existingIndex = list.findIndex(item => item.requestId === req.id);

    const approvedItem: ApprovedTranslationItem = {
      id: existingIndex >= 0 ? list[existingIndex].id : `appr-${Date.now()}`,
      requestId: req.id,
      verifiedText: req.finalVerifiedText || req.studentDraftText,
      originalText: req.originalText,
      targetLanguage: req.targetLanguage,
      subjectId: req.subjectId,
      subject: req.subject,
      courseCode: req.courseCode,
      documentName: req.documentName,
      pageNumber: req.pageNumber,
      glossary: req.glossary || [],
      facultyId: req.facultyId,
      facultyName: req.facultyName,
      studentId: req.studentId,
      studentName: req.studentName,
      verifiedAt: req.reviewedAt || new Date().toISOString()
    };

    if (existingIndex >= 0) {
      list[existingIndex] = approvedItem;
    } else {
      list.unshift(approvedItem);
    }
    this.setApprovedTranslations(list);
  }

  // ==========================================================================
  // NOTIFICATIONS
  // ==========================================================================
  static getNotifications(userId: string): NotificationItem[] {
    if (typeof window === 'undefined') return INITIAL_NOTIFICATIONS.filter(n => n.userId === userId);
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS);
      if (stored) {
        const all: NotificationItem[] = JSON.parse(stored);
        return all.filter(n => n.userId === userId);
      }
    } catch (e) {
      console.error('Error reading notifications:', e);
    }
    this.setAllNotifications(INITIAL_NOTIFICATIONS);
    return INITIAL_NOTIFICATIONS.filter(n => n.userId === userId);
  }

  static getAllNotifications(): NotificationItem[] {
    if (typeof window === 'undefined') return INITIAL_NOTIFICATIONS;
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS);
      if (stored) return JSON.parse(stored);
    } catch (e) {
      console.error('Error reading all notifications:', e);
    }
    this.setAllNotifications(INITIAL_NOTIFICATIONS);
    return INITIAL_NOTIFICATIONS;
  }

  static setAllNotifications(notifs: NotificationItem[]): void {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(notifs));
    } catch (e) {
      console.error('Error storing notifications:', e);
    }
  }

  static addNotification(notif: NotificationItem): void {
    const all = this.getAllNotifications();
    all.unshift(notif);
    this.setAllNotifications(all);
  }

  static markNotificationAsRead(id: string): void {
    const all = this.getAllNotifications().map(n => n.id === id ? { ...n, isRead: true } : n);
    this.setAllNotifications(all);
  }

  static markAllNotificationsAsRead(userId: string): void {
    const all = this.getAllNotifications().map(n => n.userId === userId ? { ...n, isRead: true } : n);
    this.setAllNotifications(all);
  }

  // ==========================================================================
  // API SETTINGS
  // ==========================================================================
  static getApiSettings(): ApiSettings {
    if (typeof window === 'undefined') {
      return { geminiApiKey: '', supabaseUrl: '', supabaseAnonKey: '' };
    }
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.API_SETTINGS);
      if (stored) return JSON.parse(stored);
    } catch (e) {
      console.error('Error reading API settings:', e);
    }
    return { geminiApiKey: '', supabaseUrl: '', supabaseAnonKey: '' };
  }

  static setApiSettings(settings: ApiSettings): void {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(STORAGE_KEYS.API_SETTINGS, JSON.stringify(settings));
    } catch (e) {
      console.error('Error storing API settings:', e);
    }
  }

  // Reset demo state
  static resetDemoData(): void {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    localStorage.removeItem(STORAGE_KEYS.USERS);
    localStorage.removeItem(STORAGE_KEYS.SUBJECTS);
    localStorage.removeItem(STORAGE_KEYS.DOCUMENTS);
    localStorage.removeItem(STORAGE_KEYS.REQUESTS);
    localStorage.removeItem(STORAGE_KEYS.APPROVED);
    localStorage.removeItem(STORAGE_KEYS.NOTIFICATIONS);
    this.setAllUsers([...DEMO_STUDENTS, ...DEMO_FACULTIES]);
    this.setCurrentUser(DEMO_STUDENT);
    this.setSubjects(DEMO_SUBJECTS);
    this.setDocuments(DEMO_DOCUMENTS);
    this.setRequests(INITIAL_SUBMISSIONS);
    this.setApprovedTranslations(INITIAL_APPROVED_TRANSLATIONS);
    this.setAllNotifications(INITIAL_NOTIFICATIONS);
  }
}
