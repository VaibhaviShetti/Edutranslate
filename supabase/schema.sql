-- ====================================================================
-- EDUTRANSLATE DATABASE SCHEMA & SECURITY POLICIES (SUPABASE POSTGRES)
-- MULTI-USER, MULTI-FACULTY, SMART SUBJECT MAPPING & RLS POLICIES
-- ====================================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. DEPARTMENTS TABLE
CREATE TABLE IF NOT EXISTS public.departments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT UNIQUE NOT NULL,
    code TEXT UNIQUE NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. PROFILES TABLE (Multi-role: Student & Faculty with approval requirement)
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT UNIQUE NOT NULL,
    full_name TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('student', 'faculty', 'admin')),
    college_name TEXT DEFAULT 'National Institute of Engineering',
    institution TEXT DEFAULT 'National Institute of Engineering',
    department TEXT NOT NULL,
    year_of_study TEXT, -- '1st Year', '2nd Year', etc.
    semester INT DEFAULT 1,
    usn TEXT, -- Student USN / Registration Number
    designation TEXT, -- Faculty designation (e.g. 'Professor', 'Associate Professor')
    is_approved_faculty BOOLEAN DEFAULT FALSE, -- Requires administrator approval before approving
    avatar_url TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. SUBJECTS TABLE (Configurable Academic Curriculum)
CREATE TABLE IF NOT EXISTS public.subjects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    department_id UUID REFERENCES public.departments(id) ON DELETE SET NULL,
    name TEXT NOT NULL,
    code TEXT UNIQUE NOT NULL, -- e.g. CS101, CS102, MA101, EE101
    semester INT NOT NULL DEFAULT 1,
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. FACULTY_SUBJECTS (Subject-to-Faculty Assignment Table)
CREATE TABLE IF NOT EXISTS public.faculty_subjects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    faculty_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    subject_id UUID NOT NULL REFERENCES public.subjects(id) ON DELETE CASCADE,
    assigned_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(faculty_id, subject_id)
);

-- 5. STUDENT_ENROLLMENTS (Student-to-Subject Enrollment Table)
CREATE TABLE IF NOT EXISTS public.student_enrollments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    subject_id UUID NOT NULL REFERENCES public.subjects(id) ON DELETE CASCADE,
    semester INT NOT NULL DEFAULT 1,
    enrolled_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(student_id, subject_id)
);

-- 6. DOCUMENTS TABLE
CREATE TABLE IF NOT EXISTS public.documents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    subject_id UUID REFERENCES public.subjects(id) ON DELETE SET NULL,
    title TEXT NOT NULL,
    subject TEXT NOT NULL,
    course_code TEXT,
    file_name TEXT NOT NULL,
    file_url TEXT,
    file_size_bytes BIGINT,
    total_pages INT DEFAULT 1,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. TRANSLATION REQUESTS TABLE (Smart Routed Submissions)
CREATE TABLE IF NOT EXISTS public.translation_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    faculty_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
    subject_id UUID REFERENCES public.subjects(id) ON DELETE SET NULL,
    subject TEXT NOT NULL,
    course_code TEXT,
    document_id UUID REFERENCES public.documents(id) ON DELETE SET NULL,
    document_name TEXT NOT NULL,
    page_number INT NOT NULL DEFAULT 1,
    original_text TEXT NOT NULL,
    target_language TEXT NOT NULL CHECK (target_language IN ('English', 'Kannada', 'Hindi', 'Telugu', 'Tamil', 'Malayalam', 'Marathi', 'Bengali')),
    ai_translated_text TEXT NOT NULL,
    student_draft_text TEXT NOT NULL,
    final_verified_text TEXT,
    glossary JSONB DEFAULT '[]'::jsonb,
    status TEXT NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED', 'NEEDS_CORRECTION')),
    faculty_comments TEXT,
    submitted_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    reviewed_at TIMESTAMPTZ
);

-- 8. TRANSLATION VERSIONS TABLE (Audit Trail)
CREATE TABLE IF NOT EXISTS public.translation_versions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    request_id UUID NOT NULL REFERENCES public.translation_requests(id) ON DELETE CASCADE,
    editor_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    editor_name TEXT NOT NULL,
    editor_role TEXT NOT NULL CHECK (editor_role IN ('student', 'faculty')),
    version_number INT NOT NULL,
    translated_text TEXT NOT NULL,
    glossary JSONB DEFAULT '[]'::jsonb,
    change_summary TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. FACULTY FEEDBACK TABLE
CREATE TABLE IF NOT EXISTS public.faculty_feedback (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    request_id UUID NOT NULL REFERENCES public.translation_requests(id) ON DELETE CASCADE,
    faculty_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    faculty_name TEXT NOT NULL,
    decision TEXT NOT NULL CHECK (decision IN ('APPROVED', 'REJECTED', 'NEEDS_CORRECTION')),
    comments TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 10. APPROVED TRANSLATIONS TABLE (College Verified Library)
CREATE TABLE IF NOT EXISTS public.approved_translations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    request_id UUID UNIQUE NOT NULL REFERENCES public.translation_requests(id) ON DELETE CASCADE,
    student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    faculty_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    subject_id UUID REFERENCES public.subjects(id) ON DELETE SET NULL,
    subject TEXT NOT NULL,
    course_code TEXT,
    document_name TEXT NOT NULL,
    page_number INT NOT NULL,
    original_text TEXT NOT NULL,
    verified_text TEXT NOT NULL,
    target_language TEXT NOT NULL,
    glossary JSONB DEFAULT '[]'::jsonb,
    verified_at TIMESTAMPTZ DEFAULT NOW()
);

-- 11. NOTIFICATIONS TABLE (Student & Faculty Alert Pipeline)
CREATE TABLE IF NOT EXISTS public.notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    type TEXT NOT NULL CHECK (type IN ('info', 'success', 'warning', 'error')),
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    link_tab TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ====================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ====================================================================

ALTER TABLE public.departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.faculty_subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.translation_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.translation_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.faculty_feedback ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.approved_translations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- DEPARTMENTS & SUBJECTS: Viewable by all authenticated users
CREATE POLICY "Public subjects viewable" ON public.subjects FOR SELECT TO authenticated USING (true);
CREATE POLICY "Public departments viewable" ON public.departments FOR SELECT TO authenticated USING (true);
CREATE POLICY "Faculty subjects viewable" ON public.faculty_subjects FOR SELECT TO authenticated USING (true);

-- PROFILES
CREATE POLICY "Profiles viewable by all authenticated users" ON public.profiles FOR SELECT TO authenticated USING (true);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE TO authenticated USING (auth.uid() = id);

-- DOCUMENTS: Student private access
CREATE POLICY "Students can view own documents" ON public.documents FOR SELECT TO authenticated USING (
    auth.uid() = user_id OR EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'faculty')
);
CREATE POLICY "Students can create own documents" ON public.documents FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

-- TRANSLATION REQUESTS (FACULTY ISOLATION & STUDENT PRIVACY)
-- Student can see own requests; Faculty can ONLY see requests assigned to them or their assigned subjects!
CREATE POLICY "Translation requests access control"
ON public.translation_requests FOR SELECT TO authenticated
USING (
    student_id = auth.uid() 
    OR faculty_id = auth.uid()
    OR EXISTS (
        SELECT 1 FROM public.faculty_subjects fs 
        WHERE fs.faculty_id = auth.uid() AND fs.subject_id = translation_requests.subject_id
    )
);

CREATE POLICY "Students can submit translation requests"
ON public.translation_requests FOR INSERT TO authenticated
WITH CHECK (student_id = auth.uid());

-- Only assigned faculty with is_approved_faculty = TRUE can approve or review
CREATE POLICY "Faculty review permissions"
ON public.translation_requests FOR UPDATE TO authenticated
USING (
    (student_id = auth.uid() AND status IN ('PENDING', 'NEEDS_CORRECTION'))
    OR (
        faculty_id = auth.uid() 
        AND EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'faculty' AND is_approved_faculty = TRUE)
    )
);

-- NOTIFICATIONS: User sees only their own notifications
CREATE POLICY "Notifications private to user"
ON public.notifications FOR ALL TO authenticated
USING (user_id = auth.uid());

-- APPROVED TRANSLATIONS: Public library viewable by all authenticated students and faculty
CREATE POLICY "Approved translations viewable by all"
ON public.approved_translations FOR SELECT TO authenticated
USING (true);

-- ====================================================================
-- AUTOMATIC TRIGGER: Add to approved_translations when status -> APPROVED
-- ====================================================================
CREATE OR REPLACE FUNCTION public.handle_translation_approval()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.status = 'APPROVED' AND OLD.status != 'APPROVED' THEN
        INSERT INTO public.approved_translations (
            request_id,
            student_id,
            faculty_id,
            subject_id,
            subject,
            course_code,
            document_name,
            page_number,
            original_text,
            verified_text,
            target_language,
            glossary,
            verified_at
        ) VALUES (
            NEW.id,
            NEW.student_id,
            NEW.faculty_id,
            NEW.subject_id,
            NEW.subject,
            NEW.course_code,
            NEW.document_name,
            NEW.page_number,
            NEW.original_text,
            COALESCE(NEW.final_verified_text, NEW.student_draft_text),
            NEW.target_language,
            NEW.glossary,
            NOW()
        )
        ON CONFLICT (request_id) DO UPDATE SET
            verified_text = EXCLUDED.verified_text,
            glossary = EXCLUDED.glossary,
            verified_at = NOW();

        -- Create notification for student
        INSERT INTO public.notifications (
            user_id,
            title,
            message,
            type,
            link_tab
        ) VALUES (
            NEW.student_id,
            'Translation Approved! 🎉',
            'Your translation for ' || NEW.subject || ' was verified and approved by faculty.',
            'success',
            'approved'
        );
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_translation_request_approved
AFTER UPDATE ON public.translation_requests
FOR EACH ROW
EXECUTE FUNCTION public.handle_translation_approval();
