'use client';

import React, { useState } from 'react';
import { 
  BookOpen, 
  GraduationCap, 
  ShieldCheck, 
  Lock, 
  Mail, 
  User, 
  Building, 
  FileText, 
  ArrowRight, 
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff
} from 'lucide-react';
import { UserProfile, UserRole } from '@/types';
import { EduStorage } from '@/lib/storage';
import { isSupabaseConfigured } from '@/lib/supabase';
import { supabaseSignUp, supabaseSignIn } from '@/lib/supabaseDb';
import { DEMO_STUDENTS, DEMO_FACULTIES, DEMO_SUBJECTS } from '@/data/demoData';

interface AuthScreenProps {
  onLoginSuccess: (user: UserProfile) => void;
}

export default function AuthScreen({ onLoginSuccess }: AuthScreenProps) {
  const [selectedRole, setSelectedRole] = useState<UserRole>('student');
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Login inputs
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Student Register inputs
  const [stdName, setStdName] = useState('');
  const [stdEmail, setStdEmail] = useState('');
  const [stdPassword, setStdPassword] = useState('');
  const [stdCollege, setStdCollege] = useState('National Institute of Engineering');
  const [stdDepartment, setStdDepartment] = useState('Computer Science & Engineering');
  const [stdYear, setStdYear] = useState('1st Year');
  const [stdSemester, setStdSemester] = useState(1);
  const [stdUsn, setStdUsn] = useState('');

  // Faculty Register inputs
  const [facName, setFacName] = useState('');
  const [facEmail, setFacEmail] = useState('');
  const [facPassword, setFacPassword] = useState('');
  const [facCollege, setFacCollege] = useState('National Institute of Engineering');
  const [facDepartment, setFacDepartment] = useState('Computer Science & Engineering');
  const [facDesignation, setFacDesignation] = useState('Assistant Professor');
  const [facSubject, setFacSubject] = useState(DEMO_SUBJECTS[0]?.name || 'Computer Networks');

  const useSupabase = isSupabaseConfigured();

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      if (useSupabase) {
        // ── Supabase Auth login ──
        const { user, error: sbError } = await supabaseSignIn(loginEmail, loginPassword);
        if (sbError || !user) {
          setError(sbError || 'Authentication failed.');
          setIsLoading(false);
          return;
        }
        // Check role match
        if (user.role !== selectedRole) {
          setError(`This account is registered as ${user.role}. Please use the ${user.role === 'student' ? 'Student' : 'Faculty'} Portal.`);
          setIsLoading(false);
          return;
        }
        EduStorage.setCurrentUser(user);
        onLoginSuccess(user);
      } else {
        // ── Fallback: localStorage demo mode ──
        const res = EduStorage.loginUser(loginEmail, loginPassword, selectedRole);
        if (res.success && res.user) {
          onLoginSuccess(res.user);
        } else {
          setError(res.error || 'Authentication failed. Please verify your credentials.');
        }
      }
    } catch (err) {
      setError('Login error. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleStudentRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!stdName || !stdEmail || !stdPassword || !stdUsn) {
      setError('Please fill in all required registration fields.');
      return;
    }

    setIsLoading(true);

    try {
      if (useSupabase) {
        const { user, error: sbError } = await supabaseSignUp(stdEmail, stdPassword, {
          full_name: stdName,
          role: 'student',
          department: stdDepartment,
          college_name: stdCollege,
          institution: stdCollege,
          year_of_study: stdYear,
          semester: stdSemester,
          usn: stdUsn.trim().toUpperCase(),
        });
        if (sbError || !user) {
          setError(sbError || 'Registration failed.');
          setIsLoading(false);
          return;
        }
        EduStorage.setCurrentUser(user);
        setSuccessMsg('Student registration successful! Logging you in...');
        setTimeout(() => onLoginSuccess(user), 1000);
      } else {
        const res = EduStorage.registerStudent({
          fullName: stdName,
          email: stdEmail,
          password: stdPassword,
          collegeName: stdCollege,
          department: stdDepartment,
          yearOfStudy: stdYear,
          semester: stdSemester,
          usn: stdUsn
        });
        if (res.success && res.user) {
          setSuccessMsg('Student registration successful! Logging you in...');
          setTimeout(() => onLoginSuccess(res.user!), 1000);
        } else {
          setError(res.error || 'Registration failed.');
        }
      }
    } catch (err) {
      setError('Registration error. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleFacultyRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!facName || !facEmail || !facPassword || !facDesignation) {
      setError('Please fill in all required faculty fields.');
      return;
    }

    setIsLoading(true);

    try {
      if (useSupabase) {
        const { user, error: sbError } = await supabaseSignUp(facEmail, facPassword, {
          full_name: facName,
          role: 'faculty',
          department: facDepartment,
          college_name: facCollege,
          institution: facCollege,
          designation: facDesignation,
          is_approved_faculty: true,
          subjects_taught: [facSubject],
        });
        if (sbError || !user) {
          setError(sbError || 'Faculty registration failed.');
          setIsLoading(false);
          return;
        }
        EduStorage.setCurrentUser(user);
        setSuccessMsg('Faculty registration successful! Portal initialized.');
        setTimeout(() => onLoginSuccess(user), 1000);
      } else {
        const res = EduStorage.registerFaculty({
          fullName: facName,
          officialEmail: facEmail,
          password: facPassword,
          collegeName: facCollege,
          department: facDepartment,
          designation: facDesignation,
          subjectsTaught: [facSubject]
        });
        if (res.success && res.user) {
          setSuccessMsg('Faculty registration successful! Portal initialized.');
          setTimeout(() => onLoginSuccess(res.user!), 1000);
        } else {
          setError(res.error || 'Faculty registration failed.');
        }
      }
    } catch (err) {
      setError('Registration error. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickDemoLogin = (user: UserProfile) => {
    EduStorage.setCurrentUser(user);
    onLoginSuccess(user);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center space-y-3">
        {/* Brand */}
        <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-tr from-academic-600 to-sky-400 text-white shadow-lg shadow-academic-500/25">
          <BookOpen className="h-6 w-6" />
        </div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">
          Edu<span className="text-academic-600">Translate</span> Portal
        </h2>
        <p className="text-xs text-slate-500 max-w-sm mx-auto">
          Academic Engineering Translation & Verified Faculty Peer-Review Platform
        </p>

        {/* Role Toggle Selector */}
        <div className="mt-4 p-1 rounded-2xl bg-slate-200/80 inline-flex shadow-inner">
          <button
            type="button"
            onClick={() => {
              setSelectedRole('student');
              setError('');
            }}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold transition-all ${
              selectedRole === 'student'
                ? 'bg-white text-academic-700 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <GraduationCap className="h-4 w-4 text-academic-600" />
            <span>Student Portal</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setSelectedRole('faculty');
              setError('');
            }}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold transition-all ${
              selectedRole === 'faculty'
                ? 'bg-purple-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <ShieldCheck className="h-4 w-4" />
            <span>Faculty Portal</span>
          </button>
        </div>
      </div>

      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-lg">
        <div className="bg-white py-8 px-6 shadow-xl rounded-3xl sm:px-10 border border-slate-200 space-y-6">
          {/* Form Header */}
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                {selectedRole === 'student' ? 'Student Access' : 'Faculty Access'} • {authMode === 'login' ? 'Sign In' : 'Create Account'}
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                {selectedRole === 'student' 
                  ? 'Access engineering PDFs, regional translations & verified notes' 
                  : 'Review student submissions, edit translations & grant academic verification'}
              </p>
            </div>

            <div className="flex gap-1 bg-slate-100 p-1 rounded-lg text-xs font-semibold">
              <button
                type="button"
                onClick={() => setAuthMode('login')}
                className={`px-3 py-1 rounded-md transition-colors ${authMode === 'login' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'}`}
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => setAuthMode('register')}
                className={`px-3 py-1 rounded-md transition-colors ${authMode === 'register' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'}`}
              >
                Register
              </button>
            </div>
          </div>

          {/* Feedback messages */}
          {error && (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start gap-2.5 animate-in fade-in">
              <AlertCircle className="h-4 w-4 text-rose-600 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {successMsg && (
            <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2.5 animate-in fade-in">
              <CheckCircle2 className="h-4 w-4 text-emerald-600 flex-shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* LOGIN FORM */}
          {authMode === 'login' && (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700">
                  {selectedRole === 'student' ? 'Student Email' : 'Official Faculty Email'}
                </label>
                <div className="mt-1 relative">
                  <Mail className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    type="email"
                    required
                    placeholder={selectedRole === 'student' ? 'varun.sharma@edutranslate.edu' : 'faculty.kumar@edutranslate.edu'}
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-academic-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700">Password</label>
                <div className="mt-1 relative">
                  <Lock className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="Enter password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    className="w-full pl-9 pr-10 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-academic-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className={`w-full py-2.5 rounded-xl text-xs font-bold text-white shadow-md transition-all disabled:opacity-60 ${
                  selectedRole === 'faculty'
                    ? 'bg-purple-600 hover:bg-purple-700 shadow-purple-500/20'
                    : 'bg-academic-600 hover:bg-academic-700 shadow-academic-500/20'
                }`}
              >
                {isLoading ? 'Signing in...' : `Sign In to ${selectedRole === 'student' ? 'Student Portal' : 'Faculty Console'}`}
              </button>
            </form>
          )}

          {/* STUDENT REGISTRATION FORM */}
          {authMode === 'register' && selectedRole === 'student' && (
            <form onSubmit={handleStudentRegister} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-bold text-slate-700">Full Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Varun Sharma"
                    value={stdName}
                    onChange={(e) => setStdName(e.target.value)}
                    className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-academic-500"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-700">Student USN / Reg No. *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 1RV24CS108"
                    value={stdUsn}
                    onChange={(e) => setStdUsn(e.target.value)}
                    className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 uppercase font-mono focus:outline-none focus:ring-2 focus:ring-academic-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-700">Email Address *</label>
                <input
                  type="email"
                  required
                  placeholder="student@college.edu"
                  value={stdEmail}
                  onChange={(e) => setStdEmail(e.target.value)}
                  className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-academic-500"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-700">Password *</label>
                <input
                  type="password"
                  required
                  placeholder="Create secure password"
                  value={stdPassword}
                  onChange={(e) => setStdPassword(e.target.value)}
                  className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-academic-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <div>
                  <label className="text-[11px] font-bold text-slate-700">Department</label>
                  <select
                    value={stdDepartment}
                    onChange={(e) => setStdDepartment(e.target.value)}
                    className="mt-1 w-full px-2.5 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-academic-500"
                  >
                    <option value="Computer Science & Engineering">Computer Science</option>
                    <option value="Information Science">Information Science</option>
                    <option value="Electrical Engineering">Electrical Engg</option>
                    <option value="Mechanical Engineering">Mechanical Engg</option>
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-700">Year of Study</label>
                  <select
                    value={stdYear}
                    onChange={(e) => setStdYear(e.target.value)}
                    className="mt-1 w-full px-2.5 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-academic-500"
                  >
                    <option value="1st Year">1st Year</option>
                    <option value="2nd Year">2nd Year</option>
                    <option value="3rd Year">3rd Year</option>
                    <option value="4th Year">4th Year</option>
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-700">Semester</label>
                  <select
                    value={stdSemester}
                    onChange={(e) => setStdSemester(Number(e.target.value))}
                    className="mt-1 w-full px-2.5 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-academic-500"
                  >
                    <option value={1}>Semester 1</option>
                    <option value={2}>Semester 2</option>
                    <option value={3}>Semester 3</option>
                    <option value={4}>Semester 4</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-700">College / Institution</label>
                <input
                  type="text"
                  required
                  value={stdCollege}
                  onChange={(e) => setStdCollege(e.target.value)}
                  className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-academic-500"
                />
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full mt-3 py-2.5 rounded-xl text-xs font-bold text-white bg-academic-600 hover:bg-academic-700 shadow-md shadow-academic-500/20 transition-all disabled:opacity-60"
              >
                {isLoading ? 'Registering...' : 'Complete Student Registration'}
              </button>
            </form>
          )}

          {/* FACULTY REGISTRATION FORM */}
          {authMode === 'register' && selectedRole === 'faculty' && (
            <form onSubmit={handleFacultyRegister} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-bold text-slate-700">Full Name & Title *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Dr. Rajesh Kumar"
                    value={facName}
                    onChange={(e) => setFacName(e.target.value)}
                    className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-700">Designation *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Associate Professor"
                    value={facDesignation}
                    onChange={(e) => setFacDesignation(e.target.value)}
                    className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-700">Official Institutional Email *</label>
                <input
                  type="email"
                  required
                  placeholder="faculty@college.edu"
                  value={facEmail}
                  onChange={(e) => setFacEmail(e.target.value)}
                  className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-700">Password *</label>
                <input
                  type="password"
                  required
                  placeholder="Create secure faculty password"
                  value={facPassword}
                  onChange={(e) => setFacPassword(e.target.value)}
                  className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-bold text-slate-700">Department</label>
                  <select
                    value={facDepartment}
                    onChange={(e) => setFacDepartment(e.target.value)}
                    className="mt-1 w-full px-2.5 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  >
                    <option value="Computer Science & Engineering">Computer Science & Engg</option>
                    <option value="Information Science">Information Science</option>
                    <option value="Mathematics">Mathematics</option>
                    <option value="Electrical Engineering">Electrical Engg</option>
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-700">Assigned Subject</label>
                  <select
                    value={facSubject}
                    onChange={(e) => setFacSubject(e.target.value)}
                    className="mt-1 w-full px-2.5 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  >
                    {DEMO_SUBJECTS.map((s) => (
                      <option key={s.id} value={s.name}>
                        {s.code}: {s.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-700">College / Institution</label>
                <input
                  type="text"
                  required
                  value={facCollege}
                  onChange={(e) => setFacCollege(e.target.value)}
                  className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full mt-3 py-2.5 rounded-xl text-xs font-bold text-white bg-purple-600 hover:bg-purple-700 shadow-md shadow-purple-500/20 transition-all disabled:opacity-60"
              >
                {isLoading ? 'Registering...' : 'Register Faculty Review Account'}
              </button>
            </form>
          )}

          {/* QUICK 1-CLICK DEMO LOGIN BUTTONS */}
          <div className="pt-4 border-t border-slate-100">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2.5 text-center">
              Instant Testing Accounts (1-Click Login)
            </p>

            {selectedRole === 'student' ? (
              <div className="space-y-1.5">
                <span className="text-[10px] text-slate-400 font-semibold block">Select a demo student:</span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {DEMO_STUDENTS.map((std) => (
                    <button
                      key={std.id}
                      type="button"
                      onClick={() => handleQuickDemoLogin(std)}
                      className="p-2 rounded-xl border border-slate-200 hover:border-academic-400 hover:bg-academic-50/50 text-left transition-all group"
                    >
                      <p className="text-xs font-bold text-slate-800 group-hover:text-academic-700 truncate">{std.full_name}</p>
                      <p className="text-[10px] text-slate-400 font-mono">{std.usn}</p>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-1.5">
                <span className="text-[10px] text-slate-400 font-semibold block">Select a demo faculty member:</span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {DEMO_FACULTIES.slice(0, 3).map((fac) => (
                    <button
                      key={fac.id}
                      type="button"
                      onClick={() => handleQuickDemoLogin(fac)}
                      className="p-2 rounded-xl border border-purple-200 hover:border-purple-400 hover:bg-purple-50/50 text-left transition-all group"
                    >
                      <p className="text-xs font-bold text-purple-950 truncate">{fac.full_name}</p>
                      <p className="text-[10px] text-purple-700 truncate">{fac.subjects_taught?.[0]?.split(':')[0] || 'Subject'}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
