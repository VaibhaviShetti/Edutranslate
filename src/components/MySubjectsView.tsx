'use client';

import React from 'react';
import { 
  BookOpen, 
  User, 
  GraduationCap, 
  ArrowRight, 
  FileText, 
  Layers, 
  ShieldCheck,
  CheckCircle2,
  Users
} from 'lucide-react';
import { SubjectItem, UserProfile } from '@/types';

interface MySubjectsViewProps {
  currentUser: UserProfile;
  subjects: SubjectItem[];
  onSelectSubjectForTranslation?: (subject: SubjectItem) => void;
}

export default function MySubjectsView({
  currentUser,
  subjects,
  onSelectSubjectForTranslation
}: MySubjectsViewProps) {
  const isFaculty = currentUser.role === 'faculty';

  // If faculty, filter subjects assigned to this faculty
  const displayedSubjects = isFaculty
    ? subjects.filter(s => s.assignedFacultyId === currentUser.id)
    : subjects;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <div className={`p-2 rounded-xl ${isFaculty ? 'bg-purple-100 text-purple-700' : 'bg-academic-100 text-academic-700'}`}>
              <BookOpen className="h-5 w-5" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">
              {isFaculty ? 'My Assigned Teaching Subjects' : 'Curriculum Subjects & Faculty Mapping'}
            </h3>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            {isFaculty 
              ? 'Authorized engineering courses assigned to you for verification, review, and academic certification.' 
              : 'Select your subject to view the assigned faculty member responsible for verifying your regional translations.'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold px-3 py-1.5 rounded-xl bg-slate-100 text-slate-700 border border-slate-200">
            Department: <strong>{currentUser.department || 'Computer Science'}</strong>
          </span>
          <span className="text-xs font-semibold px-3 py-1.5 rounded-xl bg-slate-100 text-slate-700 border border-slate-200">
            Semester: <strong>{currentUser.semester || 1}</strong>
          </span>
        </div>
      </div>

      {/* Subjects Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {displayedSubjects.map((subj) => (
          <div 
            key={subj.id}
            className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-4"
          >
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-academic-50 text-academic-700 border border-academic-200">
                  {subj.code}
                </span>
                <span className="text-[11px] font-semibold text-slate-400">
                  Semester {subj.semester}
                </span>
              </div>

              <h4 className="text-base font-bold text-slate-900 mt-3">{subj.name}</h4>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                {subj.description || 'Core engineering foundational coursework.'}
              </p>
            </div>

            {/* Smart Faculty Assignment Box */}
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                {isFaculty ? 'Course Details' : 'Designated Faculty Reviewer'}
              </span>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="h-8 w-8 rounded-full bg-purple-100 text-purple-700 font-bold text-xs flex items-center justify-center">
                    {subj.assignedFacultyName.charAt(0)}
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-900">{subj.assignedFacultyName}</p>
                    <p className="text-[11px] text-slate-500">{subj.assignedFacultyEmail}</p>
                  </div>
                </div>

                {isFaculty ? (
                  <span className="text-xs font-semibold text-purple-700 flex items-center gap-1">
                    <Users className="h-3.5 w-3.5" />
                    {subj.enrolledStudentsCount || 60} Students
                  </span>
                ) : (
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200 flex items-center gap-1">
                    <ShieldCheck className="h-3 w-3" /> Assigned Reviewer
                  </span>
                )}
              </div>
            </div>

            {/* Action */}
            {!isFaculty && onSelectSubjectForTranslation && (
              <button
                type="button"
                onClick={() => onSelectSubjectForTranslation(subj)}
                className="w-full py-2.5 rounded-xl text-xs font-bold text-white bg-academic-600 hover:bg-academic-700 shadow-sm transition-all flex items-center justify-center gap-2"
              >
                <span>Translate PDF for {subj.code}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
