# EduTranslate 🎓🌐
### AI-Powered Academic Translation & Faculty Verification Platform

EduTranslate is an academic web application designed to bridge the linguistic barrier for first-year engineering students. Reference textbooks, engineering syllabi, and technical lecture PDFs are predominantly authored in English. When students attempt to study or translate these materials into their native languages using generic online translators, technical definitions are frequently distorted, mathematical notation is corrupted, and standard engineering terminology is lost.

EduTranslate solves this problem by combining **Google Gemini AI** (with context-aware engineering prompts and technical glossary extraction) with a rigorous **Human-in-the-Loop Faculty Verification Workflow**. Only translations verified and approved by authorized faculty members are published to the college-wide study repository.

---

## 🌟 Key Features

### 1. Dual Role Architecture
- **Student Module**:
  - Browse authentic first-year engineering textbooks (Data Structures, Electrical Engineering, Linear Algebra).
  - Upload custom course PDFs or lecture notes.
  - Interactive PDF reader with paragraph-level bounding boxes and click-to-select functionality.
  - Multi-language translation support: **Kannada (ಕನ್ನಡ)**, **Hindi (हिन्दी)**, **Telugu (తెలుగు)**, **Tamil (தமிழ்)**, **Malayalam (മലയാളം)**, **Marathi (मराठी)**, and **Bengali (বাংলা)**.
  - Side-by-side comparison of original English text and generated native translation.
  - Automatic extraction of a dedicated **Technical Glossary** preserving English terms and definitions.
  - In-place student draft editing prior to submission.
  - Submission tracking with real-time status badges: `PENDING`, `APPROVED`, `NEEDS_CORRECTION`, and `REJECTED`.
  - Faculty feedback viewer with one-click resubmission for corrected drafts.

- **Faculty Verification Module**:
  - Live review queue displaying student translation requests.
  - Filter requests by Subject, Student, Language, and Status.
  - Comprehensive Verification Console:
    - Side-by-side inspection: Original English text vs AI output vs Student draft.
    - Technical Glossary audit.
    - **Faculty Live Editor**: Faculty members can directly modify or correct any regional phrasing or equations.
    - Constructive feedback notes.
    - One-click decisions: **Approve & Publish**, **Request Corrections**, or **Reject**.
  - Complete version audit trail tracking every draft revision and reviewer comment.

### 2. Verified Academic Translation Library
- College-wide repository of faculty-certified translations.
- Instant search across English terms, native scripts, and subjects.
- Filter by academic course and target language.
- One-click markdown copy to clipboard.
- **Export to Official PDF Study Sheet**: Generates formatted academic flashcards using `jsPDF`.

### 3. Dual Database & Storage Strategy
- Full **Supabase PostgreSQL** schema with Row Level Security (RLS) policies and automated triggers.
- Seamless **Local Persistence & Demo Mode**: When external API keys are not supplied, EduTranslate runs locally with rich seeded engineering curricula and sample workflows.

---

## 🛠️ Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend Framework** | Next.js 14+ (App Router), React 18, TypeScript |
| **Styling & UI** | Tailwind CSS, Lucide Icons, Canvas Confetti |
| **PDF Generation** | jsPDF (Academic Sheet Exporter) |
| **AI Translation** | Google Gemini API (`gemini-1.5-flash` via `@google/generative-ai`) |
| **Database & Auth** | Supabase PostgreSQL, Row Level Security (RLS) |
| **State & Persistence** | Dual-mode EduStorage (Supabase sync + LocalStorage fallback) |

---

## 🚀 Quick Start Guide

### 1. Prerequisites
- Node.js 18+ (tested on Node v24)
- npm 9+

### 2. Installation
```bash
# Clone or navigate to the project directory
cd EduTranslate

# Install dependencies
npm install
```

### 3. Environment Configuration
Copy the sample environment file:
```bash
cp .env.example .env.local
```

Edit `.env.local` with your credentials:
```env
# Google Gemini API Key (Get free key from https://aistudio.google.com/app/apikey)
GEMINI_API_KEY=your_gemini_api_key_here
NEXT_PUBLIC_GEMINI_API_KEY=your_gemini_api_key_here

# Supabase Credentials (Optional - Get from https://supabase.com/dashboard)
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key_here
```
> **Note**: Even if you don't provide API keys immediately, EduTranslate includes an intelligent built-in academic translation engine and seeded engineering datasets for seamless offline demonstrations.

### 4. Supabase Database Setup (Optional for Cloud Sync)
1. Go to your [Supabase Dashboard](https://supabase.com/dashboard).
2. Open the **SQL Editor**.
3. Copy the contents of [`supabase/schema.sql`](supabase/schema.sql) and execute the query.
4. This will create:
   - `profiles`
   - `documents`
   - `translation_requests`
   - `translation_versions`
   - `faculty_feedback`
   - `approved_translations`
   - Automated approval trigger: `on_translation_request_approved`
   - Row Level Security (RLS) policies ensuring students only see their own private drafts while faculty can verify and approve.

### 5. Running the Application
```bash
npm run dev
```
Open your browser and navigate to `http://localhost:3000`.

---

## 🧪 Demonstration & Testing Guide

EduTranslate is pre-loaded with realistic demo profiles and authentic engineering curriculum texts:

### Step 1: Student Translation Workflow
1. Ensure the active profile is set to **Student: Varun Sharma (1st Year CSE)** (selected by default or via the top-right role switcher).
2. Navigate to **Translate Paragraph**.
3. Choose an engineering textbook from the dropdown (e.g. *Data Structures & Algorithms*).
4. Click on any paragraph (e.g., *§ 1.1 Concept of an Algorithm*). The paragraph will highlight with an academic-blue border.
5. Select a target language (e.g. **Kannada** or **Hindi**).
6. Click **Translate with AI**.
7. Observe:
   - The fluent academic translation rendered in the target script.
   - Preserved technical terms (e.g., *Algorithm*, *Finite sequence*, *Logic*).
   - Extracted **Technical Engineering Glossary**.
8. Make a minor refinement to the student draft if desired.
9. Click **Submit Translation to Faculty for Verification**. Confetti will confirm successful submission!

### Step 2: Faculty Verification Workflow
1. Switch roles via the top-right role selector to **Faculty: Dr. Ananya Rao (Dean of Academic Review)**.
2. Notice the top banner and sidebar reflect the **Faculty Review Portal**.
3. Navigate to **Pending Requests**.
4. Click **Open Verification Console** on any pending student submission.
5. In the side-by-side console:
   - Inspect the original English paragraph and source page metadata.
   - Examine the student's regional draft and technical glossary.
   - Use the **Faculty Correction Canvas** to edit or enhance the regional text directly.
   - Add faculty feedback remarks.
   - Click **Approve & Verify Translation** (or test **Request Corrections**).

### Step 3: Verified Library & Student Feedback
1. Navigate to **Approved Translations**.
2. Search for keywords or filter by language (**Kannada**, **Hindi**, etc.).
3. Test **Copy Text** to clipboard.
4. Click **Download PDF Sheet** to generate a certified academic study resource with college header, side-by-side text, and glossary.
5. Switch back to **Student View** and open **My Submissions** to see the updated `APPROVED` status badge and Dr. Ananya Rao's verification comments.

---

## 🔒 Security & Academic Integrity
- **Role Isolation**: Strict segregation between student actions and faculty verification privileges.
- **No Auto-Publishing**: AI translations are never automatically granted verified status; a verified faculty member must review and approve each entry.
- **API Key Safety**: Sensitive keys are loaded server-side through Next.js API routes (`/api/translate`) and never exposed in client bundles.
- **Audit Logging**: Every edit made to a translation is permanently recorded in `translation_versions` with editor identity and timestamp.

---

## 📜 License
EduTranslate is developed for educational advancement and is distributed under the MIT License.
