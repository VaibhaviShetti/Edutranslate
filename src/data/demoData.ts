import { 
  UserProfile, 
  PDFDocumentItem, 
  TranslationRequest, 
  ApprovedTranslationItem,
  SubjectItem,
  NotificationItem
} from '@/types';

// ==============================================================================
// 1. DEMO FACULTY ACCOUNTS (At least 3 distinct faculty members with subjects)
// ==============================================================================
export const DEMO_FACULTIES: UserProfile[] = [
  {
    id: 'fac-rao-01',
    email: 'faculty.rao@edutranslate.edu',
    password: 'password123',
    full_name: 'Dr. Ananya Rao',
    role: 'faculty',
    department: 'Computer Science & Engineering',
    college_name: 'National Institute of Engineering',
    institution: 'National Institute of Engineering',
    designation: 'Professor & Dean of Academic Review',
    faculty_designation: 'Professor & Dean of Academic Review',
    subjects_taught: ['CS101: Data Structures & Algorithms'],
    is_approved_faculty: true,
    avatar_url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
    created_at: '2025-01-10T08:30:00Z',
  },
  {
    id: 'fac-kumar-02',
    email: 'faculty.kumar@edutranslate.edu',
    password: 'password123',
    full_name: 'Prof. Rajesh Kumar',
    role: 'faculty',
    department: 'Computer Science & Engineering',
    college_name: 'National Institute of Engineering',
    institution: 'National Institute of Engineering',
    designation: 'Associate Professor & Networking Lab Incharge',
    faculty_designation: 'Associate Professor',
    subjects_taught: ['CS102: Computer Networks'],
    is_approved_faculty: true,
    avatar_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    created_at: '2025-02-15T10:00:00Z',
  },
  {
    id: 'fac-sen-03',
    email: 'faculty.sen@edutranslate.edu',
    password: 'password123',
    full_name: 'Dr. Vikramaditya Sen',
    role: 'faculty',
    department: 'Mathematics',
    college_name: 'National Institute of Engineering',
    institution: 'National Institute of Engineering',
    designation: 'Professor of Applied Mathematics',
    faculty_designation: 'Professor',
    subjects_taught: ['MA101: Engineering Mathematics'],
    is_approved_faculty: true,
    avatar_url: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80',
    created_at: '2025-03-01T09:15:00Z',
  },
  {
    id: 'fac-kulkarni-04',
    email: 'faculty.kulkarni@edutranslate.edu',
    password: 'password123',
    full_name: 'Prof. Sneha Kulkarni',
    role: 'faculty',
    department: 'Computer Science & Engineering',
    college_name: 'National Institute of Engineering',
    institution: 'National Institute of Engineering',
    designation: 'Assistant Professor (Senior Scale)',
    faculty_designation: 'Assistant Professor',
    subjects_taught: ['CS103: Database Management Systems'],
    is_approved_faculty: true,
    avatar_url: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80',
    created_at: '2025-04-12T11:20:00Z',
  },
  {
    id: 'fac-sundaram-05',
    email: 'faculty.sundaram@edutranslate.edu',
    password: 'password123',
    full_name: 'Dr. Meenakshi Sundaram',
    role: 'faculty',
    department: 'Electrical Engineering',
    college_name: 'National Institute of Engineering',
    institution: 'National Institute of Engineering',
    designation: 'Professor & Head of Department',
    faculty_designation: 'Professor & HOD',
    subjects_taught: ['EE101: Basic Electrical Engineering'],
    is_approved_faculty: true,
    avatar_url: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80',
    created_at: '2025-01-20T08:00:00Z',
  }
];

// ==============================================================================
// 2. DEMO STUDENT ACCOUNTS (At least 3 distinct students)
// ==============================================================================
export const DEMO_STUDENTS: UserProfile[] = [
  {
    id: 'std-varun-01',
    email: 'varun.sharma@edutranslate.edu',
    password: 'password123',
    full_name: 'Varun Sharma',
    role: 'student',
    department: 'Computer Science & Engineering',
    college_name: 'National Institute of Engineering',
    institution: 'National Institute of Engineering',
    year_of_study: '1st Year',
    semester: 1,
    usn: '1RV24CS108',
    student_roll_no: '1RV24CS108',
    avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    created_at: '2026-08-15T09:00:00Z',
  },
  {
    id: 'std-priya-02',
    email: 'priya.v@edutranslate.edu',
    password: 'password123',
    full_name: 'Priya Venkatesh',
    role: 'student',
    department: 'Computer Science & Engineering',
    college_name: 'National Institute of Engineering',
    institution: 'National Institute of Engineering',
    year_of_study: '1st Year',
    semester: 1,
    usn: '1RV24CS092',
    student_roll_no: '1RV24CS092',
    avatar_url: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80',
    created_at: '2026-08-16T10:30:00Z',
  },
  {
    id: 'std-arjun-03',
    email: 'arjun.patel@edutranslate.edu',
    password: 'password123',
    full_name: 'Arjun Patel',
    role: 'student',
    department: 'Computer Science & Engineering',
    college_name: 'National Institute of Engineering',
    institution: 'National Institute of Engineering',
    year_of_study: '1st Year',
    semester: 1,
    usn: '1RV24CS015',
    student_roll_no: '1RV24CS015',
    avatar_url: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80',
    created_at: '2026-08-18T14:20:00Z',
  }
];

export const DEMO_STUDENT = DEMO_STUDENTS[0];
export const DEMO_FACULTY = DEMO_FACULTIES[0];

// ==============================================================================
// 3. SUBJECT-TO-FACULTY CONFIGURATION
// ==============================================================================
export const DEMO_SUBJECTS: SubjectItem[] = [
  {
    id: 'subj-cn',
    name: 'Computer Networks',
    code: 'CS102',
    department: 'Computer Science & Engineering',
    semester: 1,
    assignedFacultyId: 'fac-kumar-02',
    assignedFacultyName: 'Prof. Rajesh Kumar',
    assignedFacultyEmail: 'faculty.kumar@edutranslate.edu',
    description: 'Data communication architectures, OSI 7-layer model, TCP/IP protocol suite, routing algorithms, packet switching, and error control protocols.',
    enrolledStudentsCount: 64
  },
  {
    id: 'subj-dsa',
    name: 'Data Structures & Algorithms',
    code: 'CS101',
    department: 'Computer Science & Engineering',
    semester: 1,
    assignedFacultyId: 'fac-rao-01',
    assignedFacultyName: 'Dr. Ananya Rao',
    assignedFacultyEmail: 'faculty.rao@edutranslate.edu',
    description: 'Algorithmic time complexity, asymptotic Big-O analysis, linear stacks, queues, linked lists, non-linear binary search trees, and dynamic programming.',
    enrolledStudentsCount: 68
  },
  {
    id: 'subj-math',
    name: 'Engineering Mathematics & Linear Algebra',
    code: 'MA101',
    department: 'Mathematics',
    semester: 1,
    assignedFacultyId: 'fac-sen-03',
    assignedFacultyName: 'Dr. Vikramaditya Sen',
    assignedFacultyEmail: 'faculty.sen@edutranslate.edu',
    description: 'Vector spaces, matrix calculus, characteristic equations, eigenvalues and eigenvectors, singular value decomposition, and differential calculus.',
    enrolledStudentsCount: 72
  },
  {
    id: 'subj-dbms',
    name: 'Database Management Systems',
    code: 'CS103',
    department: 'Computer Science & Engineering',
    semester: 1,
    assignedFacultyId: 'fac-kulkarni-04',
    assignedFacultyName: 'Prof. Sneha Kulkarni',
    assignedFacultyEmail: 'faculty.kulkarni@edutranslate.edu',
    description: 'Relational model, SQL schema design, normalization (1NF to BCNF), ACID transaction management, indexing, and concurrency control.',
    enrolledStudentsCount: 60
  },
  {
    id: 'subj-ee',
    name: 'Basic Electrical Engineering & Network Theorems',
    code: 'EE101',
    department: 'Electrical Engineering',
    semester: 1,
    assignedFacultyId: 'fac-sundaram-05',
    assignedFacultyName: 'Dr. Meenakshi Sundaram',
    assignedFacultyEmail: 'faculty.sundaram@edutranslate.edu',
    description: 'Kirchhoff Current and Voltage Laws, mesh and nodal analysis, Thevenin theorem, semiconductor P-N junction diodes, and single-phase AC circuits.',
    enrolledStudentsCount: 75
  }
];

// ==============================================================================
// 4. ACADEMIC TEXTBOOK DOCUMENTS
// ==============================================================================
export const DEMO_DOCUMENTS: PDFDocumentItem[] = [
  {
    id: 'doc-cn-module1',
    userId: 'std-varun-01',
    subjectId: 'subj-cn',
    title: 'Computer Networks - Module 1: Physical & Data Link Architecture',
    subject: 'Computer Networks',
    courseCode: 'CS102',
    fileName: 'Computer_Networks_Module_1.pdf',
    fileSizeBytes: 3450000,
    totalPages: 3,
    uploadedAt: '2026-11-12T09:30:00Z',
    paragraphs: [
      {
        id: 'p-cn-1',
        pageNumber: 1,
        paragraphIndex: 0,
        heading: '1.1 Network Protocol Architecture & Packet Switching',
        text: 'A computer network is an interconnected collection of autonomous computing nodes that exchange data using standardized communication protocols. In packet-switched networks, data streams are fragmented into discrete formatted units called packets, each carrying destination routing headers alongside payload data.'
      },
      {
        id: 'p-cn-2',
        pageNumber: 1,
        paragraphIndex: 1,
        heading: '1.2 OSI 7-Layer Reference Model',
        text: 'The Open Systems Interconnection (OSI) reference model partitions network communication functions into seven distinct hierarchical layers: Physical, Data Link, Network, Transport, Session, Presentation, and Application. Encapsulation guarantees that each layer appends control headers without modifying lower-layer interfaces.'
      },
      {
        id: 'p-cn-3',
        pageNumber: 2,
        paragraphIndex: 0,
        heading: '2.1 Cyclic Redundancy Check (CRC) Error Detection',
        text: 'Cyclic Redundancy Check (CRC) is an algebraic polynomial error-detecting code commonly employed in digital data transmission. The sender appends a redundant sequence of bits generated by dividing the message polynomial by a predefined generator polynomial G(x) using modulo-2 arithmetic.'
      }
    ]
  },
  {
    id: 'doc-cs101-algo',
    userId: 'std-varun-01',
    subjectId: 'subj-dsa',
    title: 'Data Structures & Algorithms Fundamentals',
    subject: 'Data Structures & Algorithms',
    courseCode: 'CS101',
    fileName: 'CS101_Data_Structures_Algorithms_Unit1.pdf',
    fileSizeBytes: 2450000,
    totalPages: 3,
    uploadedAt: '2026-11-10T10:15:00Z',
    paragraphs: [
      {
        id: 'p-algo-1',
        pageNumber: 1,
        paragraphIndex: 0,
        heading: '1.1 Concept of an Algorithm',
        text: 'An algorithm is a finite sequence of well-defined computer-implementable instructions, typically to solve a class of specific problems or to perform a computation. In computer systems, an algorithm is basically an instance of logic written in software to achieve the intended output from a given input.'
      },
      {
        id: 'p-algo-2',
        pageNumber: 1,
        paragraphIndex: 1,
        heading: '1.2 Time and Space Complexity Analysis',
        text: 'The efficiency of an algorithm is evaluated using asymptotic notations, primarily Big-O notation O(f(n)). Time complexity measures the computation time as a function of the input size n, whereas space complexity accounts for the peak memory memory cells occupied by the data structures during execution.'
      },
      {
        id: 'p-algo-3',
        pageNumber: 2,
        paragraphIndex: 0,
        heading: '2.1 Stack Data Structure & LIFO Principle',
        text: 'A Stack is a linear data structure that follows the Last-In First-Out (LIFO) operational principle. Elements are added via the push() operation and removed via the pop() operation, both occurring exclusively at the top pointer of the stack.'
      }
    ]
  },
  {
    id: 'doc-ma101-linalg',
    userId: 'std-priya-02',
    subjectId: 'subj-math',
    title: 'Engineering Mathematics: Linear Algebra & Matrix Calculus',
    subject: 'Engineering Mathematics & Linear Algebra',
    courseCode: 'MA101',
    fileName: 'MA101_Eigenvalues_Matrices.pdf',
    fileSizeBytes: 1850000,
    totalPages: 2,
    uploadedAt: '2026-11-14T11:20:00Z',
    paragraphs: [
      {
        id: 'p-ma-1',
        pageNumber: 1,
        paragraphIndex: 0,
        heading: '1. Eigenvalues and Eigenvectors',
        text: 'An eigenvector of a square n-by-n matrix A is a non-zero vector v such that linear transformation by A scales v by a scalar multiplier lambda, expressed as A v = lambda v. The scalar lambda is termed the eigenvalue associated with eigenvector v.'
      },
      {
        id: 'p-ma-2',
        pageNumber: 1,
        paragraphIndex: 1,
        heading: '2. Characteristic Polynomial & Matrix Diagonalization',
        text: 'To determine the eigenvalues of matrix A, we solve the characteristic equation det(A - lambda I) = 0, where I is the n-by-n identity matrix. The roots of this characteristic polynomial yield the spectrum of matrix eigenvalues.'
      }
    ]
  },
  {
    id: 'doc-ee101-circuits',
    userId: 'std-arjun-03',
    subjectId: 'subj-ee',
    title: 'Basic Electrical Engineering - Network Theorems',
    subject: 'Basic Electrical Engineering & Network Theorems',
    courseCode: 'EE101',
    fileName: 'EE101_Circuit_Theorems_LectureNotes.pdf',
    fileSizeBytes: 3120000,
    totalPages: 2,
    uploadedAt: '2026-11-12T14:30:00Z',
    paragraphs: [
      {
        id: 'p-ee-1',
        pageNumber: 1,
        paragraphIndex: 0,
        heading: '1. Kirchhoff\'s Current Law (KCL)',
        text: 'Kirchhoff\'s Current Law (KCL) states that the algebraic sum of currents entering a node or junction in an electric circuit is equal to the sum of currents leaving that node. Based on the conservation of electric charge, mathematically: sum of I_entering = sum of I_leaving.'
      },
      {
        id: 'p-ee-2',
        pageNumber: 1,
        paragraphIndex: 1,
        heading: '2. Kirchhoff\'s Voltage Law (KVL)',
        text: 'Kirchhoff\'s Voltage Law (KVL) dictates that the directed sum of electrical potential differences (voltages) around any closed loop or mesh in a circuit equals zero: sum of V_elements = 0.'
      }
    ]
  }
];

// ==============================================================================
// 5. INITIAL TRANSLATION SUBMISSIONS (Partitioned by Faculty for Isolation)
// ==============================================================================
export const INITIAL_SUBMISSIONS: TranslationRequest[] = [
  // Request 1: Computer Networks -> Assigned to Prof. Rajesh Kumar (fac-kumar-02)
  {
    id: 'req-cn-001',
    studentId: 'std-varun-01',
    studentName: 'Varun Sharma',
    studentEmail: 'varun.sharma@edutranslate.edu',
    studentUsn: '1RV24CS108',
    facultyId: 'fac-kumar-02',
    facultyName: 'Prof. Rajesh Kumar',
    facultyEmail: 'faculty.kumar@edutranslate.edu',
    subjectId: 'subj-cn',
    subject: 'Computer Networks',
    courseCode: 'CS102',
    documentId: 'doc-cn-module1',
    documentName: 'Computer_Networks_Module_1.pdf',
    pageNumber: 1,
    originalText: 'A computer network is an interconnected collection of autonomous computing nodes that exchange data using standardized communication protocols. In packet-switched networks, data streams are fragmented into discrete formatted units called packets, each carrying destination routing headers alongside payload data.',
    targetLanguage: 'Kannada',
    aiTranslatedText: 'ಕಂಪ್ಯೂಟರ್ ನೆಟ್‌ವರ್ಕ್ (Computer Network) ಎಂಬುದು ಪ್ರಮಾಣಿತ ಸಂವಹನ ಪ್ರೋಟೋಕಾಲ್‌ಗಳನ್ನು (communication protocols) ಬಳಸಿಕೊಂಡು ಡೇಟಾವನ್ನು ವಿನಿಮಯ ಮಾಡಿಕೊಳ್ಳುವ ಸ್ವಾಯತ್ತ ಕಂಪ್ಯೂಟಿಂಗ್ ನೋಡ್‌ಗಳ ಪರಸ್ಪರ ಸಂಪರ್ಕಿತ ಸಂಗ್ರಹವಾಗಿದೆ. ಪ್ಯಾಕೆಟ್-ಸ್ವಿಚ್ಡ್ ನೆಟ್‌ವರ್ಕ್‌ಗಳಲ್ಲಿ, ಡೇಟಾ ಸ್ಟ್ರೀಮ್‌ಗಳನ್ನು ಪ್ಯಾಕೆಟ್‌ಗಳು (packets) ಎಂದು ಕರೆಯಲಾಗುವ ಪ್ರತ್ಯೇಕ ವಿನ್ಯಾಸಗೊಳಿಸಿದ ಘಟಕಗಳಾಗಿ ವಿಂಗಡಿಸಲಾಗುತ್ತದೆ, ಪ್ರತಿಯೊಂದೂ ಪೇಲೋಡ್ ಡೇಟಾದೊಂದಿಗೆ ಗಮ್ಯಸ್ಥಾನದ ರೂಟಿಂಗ್ ಹೆಡರ್‌ಗಳನ್ನು ಹೊಂದಿರುತ್ತದೆ.',
    studentDraftText: 'ಕಂಪ್ಯೂಟರ್ ನೆಟ್‌ವರ್ಕ್ (Computer Network) ಎಂಬುದು ಪ್ರಮಾಣಿತ ಸಂವಹನ ಪ್ರೋಟೋಕಾಲ್‌ಗಳನ್ನು ಬಳಸಿಕೊಂಡು ಡೇಟಾವನ್ನು ವಿನಿಮಯ ಮಾಡಿಕೊಳ್ಳುವ ಕಂಪ್ಯೂಟಿಂಗ್ ನೋಡ್‌ಗಳ ಪರಸ್ಪರ ಸಂಪರ್ಕಿತ ಸಂಗ್ರಹವಾಗಿದೆ. ಪ್ಯಾಕೆಟ್-ಸ್ವಿಚ್ಡ್ ನೆಟ್‌ವರ್ಕ್‌ಗಳಲ್ಲಿ, ಡೇಟಾವನ್ನು ಪ್ಯಾಕೆಟ್‌ಗಳಾಗಿ (packets) ವಿಂಗಡಿಸಲಾಗುತ್ತದೆ.',
    glossary: [
      { term: 'Computer Network', nativeTerm: 'ಕಂಪ್ಯೂಟರ್ ನೆಟ್‌ವರ್ಕ್', definition: 'Interconnected collection of computing nodes exchanging data.' },
      { term: 'Protocols', nativeTerm: 'ಪ್ರೋಟೋಕಾಲ್‌ಗಳು', definition: 'Standardized communication rules governing data transmission.' },
      { term: 'Packet Switching', nativeTerm: 'ಪ್ಯಾಕೆಟ್ ಸ್ವಿಚಿಂಗ್', definition: 'Routing discrete formatted data packets through network nodes.' },
      { term: 'Payload', nativeTerm: 'ಪೇಲೋಡ್ ಡೇಟಾ', definition: 'The essential cargo data carried by a packet excluding protocol headers.' }
    ],
    status: 'PENDING',
    submittedAt: '2026-11-21T10:15:00Z',
    updatedAt: '2026-11-21T10:15:00Z',
    versions: [
      {
        id: 'ver-cn-1',
        requestId: 'req-cn-001',
        editorId: 'std-varun-01',
        editorName: 'Varun Sharma',
        editorRole: 'student',
        versionNumber: 1,
        translatedText: 'ಕಂಪ್ಯೂಟರ್ ನೆಟ್‌ವರ್ಕ್ (Computer Network) ಎಂಬುದು ಪ್ರಮಾಣಿತ ಸಂವಹನ ಪ್ರೋಟೋಕಾಲ್‌ಗಳನ್ನು ಬಳಸಿಕೊಂಡು...',
        glossary: [],
        changeSummary: 'Initial student submission for Computer Networks Unit 1',
        createdAt: '2026-11-21T10:15:00Z'
      }
    ],
    feedbackHistory: []
  },
  // Request 2: Data Structures -> Assigned to Dr. Ananya Rao (fac-rao-01) - APPROVED
  {
    id: 'req-dsa-001',
    studentId: 'std-varun-01',
    studentName: 'Varun Sharma',
    studentEmail: 'varun.sharma@edutranslate.edu',
    studentUsn: '1RV24CS108',
    facultyId: 'fac-rao-01',
    facultyName: 'Dr. Ananya Rao',
    facultyEmail: 'faculty.rao@edutranslate.edu',
    subjectId: 'subj-dsa',
    subject: 'Data Structures & Algorithms',
    courseCode: 'CS101',
    documentId: 'doc-cs101-algo',
    documentName: 'CS101_Data_Structures_Algorithms_Unit1.pdf',
    pageNumber: 1,
    originalText: 'An algorithm is a finite sequence of well-defined computer-implementable instructions, typically to solve a class of specific problems or to perform a computation. In computer systems, an algorithm is basically an instance of logic written in software to achieve the intended output from a given input.',
    targetLanguage: 'Kannada',
    aiTranslatedText: 'ಅಲ್ಗಾರಿದಮ್ (Algorithm) ಎಂಬುದು ಕಂಪ್ಯೂಟೇಶನಲ್ ಸಮಸ್ಯೆಯನ್ನು ಪರಿಹರಿಸಲು ಅಥವಾ ಲೆಕ್ಕಾಚಾರವನ್ನು ನಿರ್ವಹಿಸಲು ಬಳಸಲಾಗುವ ಸ್ಪಷ್ಟವಾದ ಮತ್ತು ನಿರ್ದಿಷ್ಟ ಸೂಚನೆಗಳ ಒಂದು ಸೀಮಿತ ಅನುಕ್ರಮವಾಗಿದೆ (finite sequence). ಕಂಪ್ಯೂಟರ್ ವ್ಯವಸ್ಥೆಗಳಲ್ಲಿ, ಇನ್‌ಪುಟ್‌ನಿಂದ ನಿರೀಕ್ಷಿತ ಔಟ್‌ಪುಟ್ ಪಡೆಯಲು ಸಾಫ್ಟ್‌ವೇರ್‌ನಲ್ಲಿ ಬರೆಯಲಾದ ತಾರ್ಕಿಕ ರಚನೆಯೇ (logic) ಅಲ್ಗಾರಿದಮ್ ಆಗಿದೆ.',
    studentDraftText: 'ಅಲ್ಗಾರಿದಮ್ (Algorithm) ಎಂಬುದು ಕಂಪ್ಯೂಟೇಶನಲ್ ಸಮಸ್ಯೆಯನ್ನು ಪರಿಹರಿಸಲು ಅಥವಾ ಲೆಕ್ಕಾಚಾರವನ್ನು ನಿರ್ವಹಿಸಲು ಬಳಸಲಾಗುವ ಸ್ಪಷ್ಟವಾದ ಮತ್ತು ನಿರ್ದಿಷ್ಟ ಸೂಚನೆಗಳ ಒಂದು ಸೀಮಿತ ಅನುಕ್ರಮವಾಗಿದೆ (finite sequence). ಕಂಪ್ಯೂಟರ್ ವ್ಯವಸ್ಥೆಗಳಲ್ಲಿ, ಇನ್‌ಪುಟ್‌ನಿಂದ ನಿರೀಕ್ಷಿತ ಔಟ್‌ಪುಟ್ ಪಡೆಯಲು ಸಾಫ್ಟ್‌ವೇರ್‌ನಲ್ಲಿ ಬರೆಯಲಾದ ತಾರ್ಕಿಕ ರಚನೆಯೇ (logic) ಅಲ್ಗಾರಿದಮ್ ಆಗಿದೆ.',
    finalVerifiedText: 'ಅಲ್ಗಾರಿದಮ್ (Algorithm) ಎಂಬುದು ಕಂಪ್ಯೂಟೇಶನಲ್ ಸಮಸ್ಯೆಯನ್ನು ಪರಿಹರಿಸಲು ಅಥವಾ ಲೆಕ್ಕಾಚಾರವನ್ನು ನಿರ್ವಹಿಸಲು ಬಳಸಲಾಗುವ ಸ್ಪಷ್ಟವಾದ ಮತ್ತು ನಿರ್ದಿಷ್ಟ ಸೂಚನೆಗಳ ಒಂದು ಸೀಮಿತ ಅನುಕ್ರಮವಾಗಿದೆ (finite sequence). ಕಂಪ್ಯೂಟರ್ ವ್ಯವಸ್ಥೆಗಳಲ್ಲಿ, ಇನ್‌ಪುಟ್‌ನಿಂದ ನಿರೀಕ್ಷಿತ ಔಟ್‌ಪುಟ್ ಪಡೆಯಲು ಸಾಫ್ಟ್‌ವೇರ್‌ನಲ್ಲಿ ಬರೆಯಲಾದ ತಾರ್ಕಿಕ ರಚನೆಯೇ (logic) ಅಲ್ಗಾರಿದಮ್ ಆಗಿದೆ.',
    glossary: [
      { term: 'Algorithm', nativeTerm: 'ಅಲ್ಗಾರಿದಮ್', definition: 'A finite step-by-step computational procedure.' },
      { term: 'Finite sequence', nativeTerm: 'ಸೀಮಿತ ಅನುಕ್ರಮ', definition: 'Ordered operations with clear termination conditions.' },
      { term: 'Logic', nativeTerm: 'ತಾರ್ಕಿಕ ರಚನೆ', definition: 'Systematic operational reasoning encoded in software.' }
    ],
    status: 'APPROVED',
    facultyComments: 'Rigorously verified. The engineering keyword "Algorithm" is preserved in Roman and Kannada script, formulas are intact, and definition meets academic examination standards.',
    submittedAt: '2026-11-15T09:30:00Z',
    updatedAt: '2026-11-16T11:45:00Z',
    reviewedAt: '2026-11-16T11:45:00Z',
    versions: [
      {
        id: 'ver-dsa-1',
        requestId: 'req-dsa-001',
        editorId: 'std-varun-01',
        editorName: 'Varun Sharma',
        editorRole: 'student',
        versionNumber: 1,
        translatedText: 'ಅಲ್ಗಾರಿದಮ್ (Algorithm) ಎಂಬುದು ಕಂಪ್ಯೂಟೇಶನಲ್ ಸಮಸ್ಯೆಯನ್ನು ಪರಿಹರಿಸಲು...',
        glossary: [],
        changeSummary: 'First student draft submission',
        createdAt: '2026-11-15T09:30:00Z'
      },
      {
        id: 'ver-dsa-2',
        requestId: 'req-dsa-001',
        editorId: 'fac-rao-01',
        editorName: 'Dr. Ananya Rao',
        editorRole: 'faculty',
        versionNumber: 2,
        translatedText: 'ಅಲ್ಗಾರಿದಮ್ (Algorithm) ಎಂಬುದು ಕಂಪ್ಯೂಟೇಶನಲ್ ಸಮಸ್ಯೆಯನ್ನು ಪರಿಹರಿಸಲು ಅಥವಾ ಲೆಕ್ಕಾಚಾರವನ್ನು ನಿರ್ವಹಿಸಲು ಬಳಸಲಾಗುವ ಸ್ಪಷ್ಟವಾದ ಮತ್ತು ನಿರ್ದಿಷ್ಟ ಸೂಚನೆಗಳ ಒಂದು ಸೀಮಿತ ಅನುಕ್ರಮವಾಗಿದೆ (finite sequence)...',
        glossary: [],
        changeSummary: 'Faculty review, verified and approved',
        createdAt: '2026-11-16T11:45:00Z'
      }
    ],
    feedbackHistory: [
      {
        id: 'fb-dsa-1',
        requestId: 'req-dsa-001',
        facultyId: 'fac-rao-01',
        facultyName: 'Dr. Ananya Rao',
        decision: 'APPROVED',
        comments: 'Rigorously verified. The engineering keyword "Algorithm" is preserved in Roman and Kannada script, formulas are intact, and definition meets academic examination standards.',
        createdAt: '2026-11-16T11:45:00Z'
      }
    ]
  },
  // Request 3: Mathematics -> Assigned to Dr. Vikramaditya Sen (fac-sen-03) - NEEDS_CORRECTION
  {
    id: 'req-math-001',
    studentId: 'std-priya-02',
    studentName: 'Priya Venkatesh',
    studentEmail: 'priya.v@edutranslate.edu',
    studentUsn: '1RV24CS092',
    facultyId: 'fac-sen-03',
    facultyName: 'Dr. Vikramaditya Sen',
    facultyEmail: 'faculty.sen@edutranslate.edu',
    subjectId: 'subj-math',
    subject: 'Engineering Mathematics & Linear Algebra',
    courseCode: 'MA101',
    documentId: 'doc-ma101-linalg',
    documentName: 'MA101_Eigenvalues_Matrices.pdf',
    pageNumber: 1,
    originalText: 'An eigenvector of a square n-by-n matrix A is a non-zero vector v such that linear transformation by A scales v by a scalar multiplier lambda, expressed as A v = lambda v. The scalar lambda is termed the eigenvalue associated with eigenvector v.',
    targetLanguage: 'Hindi',
    aiTranslatedText: 'एक वर्ग n-by-n मैट्रिक्स A का आइगेनवेक्टर (Eigenvector) एक गैर-शून्य वेक्टर v है, जिससे A द्वारा रैखिक रूपांतरण v को एक स्केलर गुणक lambda द्वारा स्केल करता है, जिसे A v = lambda v के रूप में व्यक्त किया जाता है। स्केलर lambda को आइगेनवेक्टर v से जुड़ा आइगेनवैल्यू (Eigenvalue) कहा जाता है।',
    studentDraftText: 'एक वर्ग मैट्रिक्स A का आइगेनवेक्टर एक वेक्टर v है जो केवल स्केलर lambda से बदलता है।',
    glossary: [
      { term: 'Eigenvector', nativeTerm: 'आइगेनवेक्टर', definition: 'A non-zero vector whose direction remains unchanged after transformation.' },
      { term: 'Eigenvalue', nativeTerm: 'आइगेनवैल्यू', definition: 'The scalar multiplier factor lambda scaling the eigenvector.' }
    ],
    status: 'NEEDS_CORRECTION',
    facultyComments: 'The draft omitted the mandatory mathematical condition that v MUST be a "non-zero vector" (गैर-शून्य वेक्टर). In linear algebra, zero vectors cannot be eigenvectors. Also preserve the equation $A v = \\lambda v$. Please correct and resubmit.',
    submittedAt: '2026-11-18T14:00:00Z',
    updatedAt: '2026-11-19T10:15:00Z',
    reviewedAt: '2026-11-19T10:15:00Z',
    versions: [
      {
        id: 'ver-math-1',
        requestId: 'req-math-001',
        editorId: 'std-priya-02',
        editorName: 'Priya Venkatesh',
        editorRole: 'student',
        versionNumber: 1,
        translatedText: 'एक वर्ग मैट्रिक्स A का आइगेनवेक्टर एक वेक्टर v है...',
        glossary: [],
        changeSummary: 'First student draft submission',
        createdAt: '2026-11-18T14:00:00Z'
      }
    ],
    feedbackHistory: [
      {
        id: 'fb-math-1',
        requestId: 'req-math-001',
        facultyId: 'fac-sen-03',
        facultyName: 'Dr. Vikramaditya Sen',
        decision: 'NEEDS_CORRECTION',
        comments: 'The draft omitted the mandatory mathematical condition that v MUST be a "non-zero vector" (गैर-शून्य वेक्टर). In linear algebra, zero vectors cannot be eigenvectors. Also preserve the equation $A v = \\lambda v$. Please correct and resubmit.',
        createdAt: '2026-11-19T10:15:00Z'
      }
    ]
  },
  // Request 4: Electrical -> Assigned to Dr. Meenakshi Sundaram (fac-sundaram-05) - REJECTED
  {
    id: 'req-ee-001',
    studentId: 'std-arjun-03',
    studentName: 'Arjun Patel',
    studentEmail: 'arjun.patel@edutranslate.edu',
    studentUsn: '1RV24CS015',
    facultyId: 'fac-sundaram-05',
    facultyName: 'Dr. Meenakshi Sundaram',
    facultyEmail: 'faculty.sundaram@edutranslate.edu',
    subjectId: 'subj-ee',
    subject: 'Basic Electrical Engineering & Network Theorems',
    courseCode: 'EE101',
    pageNumber: 1,
    documentName: 'EE101_Circuit_Theorems_LectureNotes.pdf',
    originalText: 'Kirchhoff\'s Current Law (KCL) states that the algebraic sum of currents entering a node or junction in an electric circuit is equal to the sum of currents leaving that node.',
    targetLanguage: 'Tamil',
    aiTranslatedText: 'கிர்க்காஃபின் மின்னோட்ட விதி (KCL) என்பது ஒரு மின்சுற்றில் ஒரு முனையில் நுழையும் மின்னோட்டங்களின் இயற்கணிதக் கூடுதல், அந்த முனையிலிருந்து வெளியேறும் மின்னோட்டங்களின் கூடுதலுக்குச் சமமாகும் என்பதைக் கூறுகிறது.',
    studentDraftText: 'மின்சாரம் ஒரு சந்திப்பில் நுழையும் போது அது வெளியேறும் அளவுக்கு சமம் என்று சொல்கிறது.',
    glossary: [
      { term: 'Kirchhoff\'s Current Law', nativeTerm: 'கிர்க்காஃபின் மின்னோட்ட விதி', definition: 'Conservation of charge theorem at circuit nodes.' }
    ],
    status: 'REJECTED',
    facultyComments: 'The draft used oversimplified colloquial language instead of rigorous academic engineering terminology (missed "algebraic sum" - இயற்கணிதக் கூடுதல், "node/junction" - முனை அல்லது சந்திப்பு). In examinations, precise technical terms are mandatory. Please re-translate and resubmit.',
    submittedAt: '2026-11-17T11:00:00Z',
    updatedAt: '2026-11-17T15:20:00Z',
    reviewedAt: '2026-11-17T15:20:00Z',
    versions: [],
    feedbackHistory: [
      {
        id: 'fb-ee-1',
        requestId: 'req-ee-001',
        facultyId: 'fac-sundaram-05',
        facultyName: 'Dr. Meenakshi Sundaram',
        decision: 'REJECTED',
        comments: 'The draft used oversimplified colloquial language instead of rigorous academic engineering terminology. Please re-translate and resubmit.',
        createdAt: '2026-11-17T15:20:00Z'
      }
    ]
  }
];

// ==============================================================================
// 6. INITIAL APPROVED TRANSLATIONS (Verified Academic Repository)
// ==============================================================================
export const INITIAL_APPROVED_TRANSLATIONS: ApprovedTranslationItem[] = [
  {
    id: 'appr-001',
    requestId: 'req-dsa-001',
    originalText: 'An algorithm is a finite sequence of well-defined computer-implementable instructions, typically to solve a class of specific problems or to perform a computation. In computer systems, an algorithm is basically an instance of logic written in software to achieve the intended output from a given input.',
    verifiedText: 'ಅಲ್ಗಾರಿದಮ್ (Algorithm) ಎಂಬುದು ಕಂಪ್ಯೂಟೇಶನಲ್ ಸಮಸ್ಯೆಯನ್ನು ಪರಿಹರಿಸಲು ಅಥವಾ ಲೆಕ್ಕಾಚಾರವನ್ನು ನಿರ್ವಹಿಸಲು ಬಳಸಲಾಗುವ ಸ್ಪಷ್ಟವಾದ ಮತ್ತು ನಿರ್ದಿಷ್ಟ ಸೂಚನೆಗಳ ಒಂದು ಸೀಮಿತ ಅನುಕ್ರಮವಾಗಿದೆ (finite sequence). ಕಂಪ್ಯೂಟರ್ ವ್ಯವಸ್ಥೆಗಳಲ್ಲಿ, ಇನ್‌ಪುಟ್‌ನಿಂದ ನಿರೀಕ್ಷಿತ ಔಟ್‌ಪುಟ್ ಪಡೆಯಲು ಸಾಫ್ಟ್‌ವೇರ್‌ನಲ್ಲಿ ಬರೆಯಲಾದ ತಾರ್ಕಿಕ ರಚನೆಯೇ (logic) ಅಲ್ಗಾರಿದಮ್ ಆಗಿದೆ.',
    targetLanguage: 'Kannada',
    subjectId: 'subj-dsa',
    subject: 'Data Structures & Algorithms',
    courseCode: 'CS101',
    documentName: 'CS101_Data_Structures_Algorithms_Unit1.pdf',
    pageNumber: 1,
    glossary: [
      { term: 'Algorithm', nativeTerm: 'ಅಲ್ಗಾರಿದಮ್', definition: 'A finite step-by-step computational procedure.' },
      { term: 'Finite sequence', nativeTerm: 'ಸೀಮಿತ ಅನುಕ್ರಮ', definition: 'Ordered operations with clear termination conditions.' },
      { term: 'Logic', nativeTerm: 'ತಾರ್ಕಿಕ ರಚನೆ', definition: 'Systematic operational reasoning encoded in software.' }
    ],
    facultyId: 'fac-rao-01',
    facultyName: 'Dr. Ananya Rao',
    studentId: 'std-varun-01',
    studentName: 'Varun Sharma',
    verifiedAt: '2026-11-16T11:45:00Z'
  }
];

// ==============================================================================
// 7. INITIAL STUDENT & FACULTY NOTIFICATIONS
// ==============================================================================
export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-001',
    userId: 'std-varun-01',
    title: 'Translation Approved! 🎉',
    message: 'Dr. Ananya Rao verified and approved your Kannada translation of "Concept of an Algorithm". It is now published in the college Verified Translation Library.',
    type: 'success',
    isRead: false,
    linkTab: 'approved',
    createdAt: '2026-11-16T11:46:00Z'
  },
  {
    id: 'notif-002',
    userId: 'std-priya-02',
    title: 'Corrections Requested by Faculty ⚠️',
    message: 'Dr. Vikramaditya Sen reviewed your Hindi translation of "Eigenvalues and Eigenvectors" and requested revisions regarding non-zero vector conditions.',
    type: 'warning',
    isRead: false,
    linkTab: 'submissions',
    createdAt: '2026-11-19T10:16:00Z'
  },
  {
    id: 'notif-003',
    userId: 'fac-kumar-02',
    title: 'New Translation Request Received 📬',
    message: 'Student Varun Sharma submitted a Kannada translation draft for "Computer Networks - Module 1 (p. 1)" for your verification.',
    type: 'info',
    isRead: false,
    linkTab: 'pending',
    createdAt: '2026-11-21T10:16:00Z'
  }
];
