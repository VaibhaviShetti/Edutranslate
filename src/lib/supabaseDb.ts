/**
 * supabaseDb.ts — Supabase database operations layer.
 *
 * Every function here tries Supabase first. If Supabase is not configured or
 * the call fails, it returns null so the caller can fall back to localStorage.
 *
 * This keeps the existing demo/offline mode 100% intact while adding real
 * multi-user cloud persistence when Supabase credentials are provided.
 */

import { supabase } from './supabase';
import {
  UserProfile,
  TranslationRequest,
  ApprovedTranslationItem,
  SubjectItem,
  NotificationItem,
  PDFDocumentItem,
  GlossaryItem,
  TranslationStatus,
  UserRole,
} from '@/types';

// ─── Helper ─────────────────────────────────────────────────────────────────
function sb() {
  return supabase; // null when not configured
}

// ═══════════════════════════════════════════════════════════════════════════
// AUTH — sign-up / sign-in via Supabase Auth + profiles table
// ═══════════════════════════════════════════════════════════════════════════

export async function supabaseSignUp(
  email: string,
  password: string,
  profileData: {
    full_name: string;
    role: UserRole;
    department: string;
    college_name: string;
    institution: string;
    year_of_study?: string;
    semester?: number;
    usn?: string;
    designation?: string;
    is_approved_faculty?: boolean;
    subjects_taught?: string[];
  }
): Promise<{ user: UserProfile | null; error: string | null }> {
  const client = sb();
  if (!client) return { user: null, error: 'Supabase not configured' };

  // 1. Create auth user
  const { data: authData, error: authError } = await client.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: profileData.full_name,
        role: profileData.role,
      },
    },
  });

  if (authError) return { user: null, error: authError.message };
  if (!authData.user) return { user: null, error: 'Sign-up succeeded but no user returned.' };

  const uid = authData.user.id;

  // 2. Upsert profile row
  const profileRow = {
    id: uid,
    email: email.toLowerCase().trim(),
    full_name: profileData.full_name.trim(),
    role: profileData.role,
    department: profileData.department,
    college_name: profileData.college_name,
    institution: profileData.institution,
    year_of_study: profileData.year_of_study || null,
    semester: profileData.semester || 1,
    usn: profileData.usn || null,
    designation: profileData.designation || null,
    is_approved_faculty: profileData.is_approved_faculty ?? (profileData.role === 'faculty'),
  };

  const { error: profileError } = await client
    .from('profiles')
    .upsert(profileRow, { onConflict: 'id' });

  if (profileError) {
    console.error('Profile insert error:', profileError);
    // Auth user was created but profile failed — not fatal, we can retry
  }

  const userProfile: UserProfile = {
    id: uid,
    email: profileRow.email,
    full_name: profileRow.full_name,
    role: profileData.role,
    department: profileData.department,
    college_name: profileData.college_name,
    institution: profileData.institution,
    year_of_study: profileData.year_of_study,
    semester: profileData.semester,
    usn: profileData.usn,
    student_roll_no: profileData.usn,
    designation: profileData.designation,
    faculty_designation: profileData.designation,
    subjects_taught: profileData.subjects_taught,
    is_approved_faculty: profileRow.is_approved_faculty,
    created_at: new Date().toISOString(),
  };

  return { user: userProfile, error: null };
}

export async function supabaseSignIn(
  email: string,
  password: string
): Promise<{ user: UserProfile | null; error: string | null }> {
  const client = sb();
  if (!client) return { user: null, error: 'Supabase not configured' };

  const { data, error } = await client.auth.signInWithPassword({
    email,
    password,
  });

  if (error) return { user: null, error: error.message };
  if (!data.user) return { user: null, error: 'Login failed.' };

  // Fetch profile
  const { data: profile } = await client
    .from('profiles')
    .select('*')
    .eq('id', data.user.id)
    .single();

  if (!profile) {
    return { user: null, error: 'Profile not found. Please register first.' };
  }

  const userProfile: UserProfile = {
    id: profile.id,
    email: profile.email,
    full_name: profile.full_name,
    role: profile.role as UserRole,
    department: profile.department,
    college_name: profile.college_name,
    institution: profile.institution,
    year_of_study: profile.year_of_study,
    semester: profile.semester,
    usn: profile.usn,
    student_roll_no: profile.usn,
    designation: profile.designation,
    faculty_designation: profile.designation,
    is_approved_faculty: profile.is_approved_faculty,
    avatar_url: profile.avatar_url,
    created_at: profile.created_at,
  };

  return { user: userProfile, error: null };
}

export async function supabaseSignOut(): Promise<void> {
  const client = sb();
  if (client) await client.auth.signOut();
}

export async function supabaseGetCurrentUser(): Promise<UserProfile | null> {
  const client = sb();
  if (!client) return null;

  const { data: { user } } = await client.auth.getUser();
  if (!user) return null;

  const { data: profile } = await client
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  if (!profile) return null;

  return {
    id: profile.id,
    email: profile.email,
    full_name: profile.full_name,
    role: profile.role as UserRole,
    department: profile.department,
    college_name: profile.college_name,
    institution: profile.institution,
    year_of_study: profile.year_of_study,
    semester: profile.semester,
    usn: profile.usn,
    student_roll_no: profile.usn,
    designation: profile.designation,
    faculty_designation: profile.designation,
    is_approved_faculty: profile.is_approved_faculty,
    avatar_url: profile.avatar_url,
    created_at: profile.created_at,
  };
}

// ═══════════════════════════════════════════════════════════════════════════
// SUBJECTS
// ═══════════════════════════════════════════════════════════════════════════

export async function supabaseFetchSubjects(): Promise<SubjectItem[] | null> {
  const client = sb();
  if (!client) return null;

  const { data: subjects, error } = await client
    .from('subjects')
    .select(`
      id, name, code, semester, description,
      departments ( name ),
      faculty_subjects ( 
        profiles ( id, full_name, email )
      )
    `)
    .order('code');

  if (error || !subjects) return null;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return subjects.map((s: any) => {
    const facultyAssignment = s.faculty_subjects?.[0]?.profiles;
    return {
      id: s.id,
      name: s.name,
      code: s.code,
      department: s.departments?.name || '',
      semester: s.semester,
      description: s.description,
      assignedFacultyId: facultyAssignment?.id || '',
      assignedFacultyName: facultyAssignment?.full_name || 'Unassigned',
      assignedFacultyEmail: facultyAssignment?.email || '',
    };
  });
}

// ═══════════════════════════════════════════════════════════════════════════
// TRANSLATION REQUESTS
// ═══════════════════════════════════════════════════════════════════════════

export async function supabaseFetchRequests(
  userId: string,
  role: UserRole
): Promise<TranslationRequest[] | null> {
  const client = sb();
  if (!client) return null;

  let query = client
    .from('translation_requests')
    .select(`
      *,
      translation_versions ( * ),
      faculty_feedback ( * )
    `)
    .order('submitted_at', { ascending: false });

  if (role === 'student') {
    query = query.eq('student_id', userId);
  } else {
    query = query.eq('faculty_id', userId);
  }

  const { data, error } = await query;
  if (error || !data) return null;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return data.map((r: any) => mapRequestRow(r));
}

export async function supabaseAddRequest(
  request: TranslationRequest
): Promise<boolean> {
  const client = sb();
  if (!client) return false;

  const { error } = await client.from('translation_requests').insert({
    student_id: request.studentId,
    faculty_id: request.facultyId,
    subject_id: request.subjectId || null,
    subject: request.subject,
    course_code: request.courseCode,
    document_id: request.documentId || null,
    document_name: request.documentName,
    page_number: request.pageNumber,
    original_text: request.originalText,
    target_language: request.targetLanguage,
    ai_translated_text: request.aiTranslatedText,
    student_draft_text: request.studentDraftText,
    glossary: request.glossary,
    status: 'PENDING',
  });

  if (error) {
    console.error('Insert request error:', error);
    return false;
  }
  return true;
}

export async function supabaseUpdateRequest(
  requestId: string,
  updates: {
    status?: TranslationStatus;
    faculty_comments?: string;
    final_verified_text?: string;
    student_draft_text?: string;
    glossary?: GlossaryItem[];
  }
): Promise<boolean> {
  const client = sb();
  if (!client) return false;

  const { error } = await client
    .from('translation_requests')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', requestId);

  if (error) {
    console.error('Update request error:', error);
    return false;
  }
  return true;
}

// ═══════════════════════════════════════════════════════════════════════════
// NOTIFICATIONS
// ═══════════════════════════════════════════════════════════════════════════

export async function supabaseFetchNotifications(
  userId: string
): Promise<NotificationItem[] | null> {
  const client = sb();
  if (!client) return null;

  const { data, error } = await client
    .from('notifications')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error || !data) return null;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return data.map((n: any) => ({
    id: n.id,
    userId: n.user_id,
    title: n.title,
    message: n.message,
    type: n.type,
    isRead: n.is_read,
    createdAt: n.created_at,
    linkTab: n.link_tab,
  }));
}

export async function supabaseAddNotification(notif: {
  userId: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  linkTab?: string;
}): Promise<boolean> {
  const client = sb();
  if (!client) return false;

  const { error } = await client.from('notifications').insert({
    user_id: notif.userId,
    title: notif.title,
    message: notif.message,
    type: notif.type,
    is_read: false,
    link_tab: notif.linkTab || null,
  });

  return !error;
}

export async function supabaseMarkNotificationRead(
  notifId: string
): Promise<boolean> {
  const client = sb();
  if (!client) return false;

  const { error } = await client
    .from('notifications')
    .update({ is_read: true })
    .eq('id', notifId);

  return !error;
}

// ═══════════════════════════════════════════════════════════════════════════
// APPROVED TRANSLATIONS
// ═══════════════════════════════════════════════════════════════════════════

export async function supabaseFetchApproved(): Promise<ApprovedTranslationItem[] | null> {
  const client = sb();
  if (!client) return null;

  const { data, error } = await client
    .from('approved_translations')
    .select('*')
    .order('verified_at', { ascending: false });

  if (error || !data) return null;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return data.map((a: any) => ({
    id: a.id,
    requestId: a.request_id,
    verifiedText: a.verified_text,
    originalText: a.original_text,
    targetLanguage: a.target_language,
    subjectId: a.subject_id,
    subject: a.subject,
    courseCode: a.course_code,
    documentName: a.document_name,
    pageNumber: a.page_number,
    glossary: a.glossary || [],
    facultyId: a.faculty_id,
    facultyName: '', // populated via join or client-side
    studentId: a.student_id,
    studentName: '', // populated via join or client-side
    verifiedAt: a.verified_at,
  }));
}

// ═══════════════════════════════════════════════════════════════════════════
// HELPERS
// ═══════════════════════════════════════════════════════════════════════════

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapRequestRow(r: any): TranslationRequest {
  return {
    id: r.id,
    studentId: r.student_id,
    studentName: r.student_name || '',
    studentEmail: r.student_email || '',
    studentUsn: r.student_usn || '',
    facultyId: r.faculty_id,
    facultyName: r.faculty_name || '',
    facultyEmail: r.faculty_email || '',
    subjectId: r.subject_id,
    subject: r.subject,
    courseCode: r.course_code,
    documentId: r.document_id,
    documentName: r.document_name,
    pageNumber: r.page_number,
    originalText: r.original_text,
    targetLanguage: r.target_language,
    aiTranslatedText: r.ai_translated_text,
    studentDraftText: r.student_draft_text,
    finalVerifiedText: r.final_verified_text,
    glossary: r.glossary || [],
    status: r.status,
    facultyComments: r.faculty_comments,
    submittedAt: r.submitted_at,
    updatedAt: r.updated_at,
    reviewedAt: r.reviewed_at,
    versions: (r.translation_versions || []).map(mapVersionRow),
    feedbackHistory: (r.faculty_feedback || []).map(mapFeedbackRow),
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapVersionRow(v: any) {
  return {
    id: v.id,
    requestId: v.request_id,
    editorId: v.editor_id,
    editorName: v.editor_name,
    editorRole: v.editor_role,
    versionNumber: v.version_number,
    translatedText: v.translated_text,
    glossary: v.glossary || [],
    changeSummary: v.change_summary,
    createdAt: v.created_at,
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapFeedbackRow(f: any) {
  return {
    id: f.id,
    requestId: f.request_id,
    facultyId: f.faculty_id,
    facultyName: f.faculty_name,
    decision: f.decision,
    comments: f.comments,
    createdAt: f.created_at,
  };
}
