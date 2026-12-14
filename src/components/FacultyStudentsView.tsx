'use client';

import React from 'react';
import { 
  Users, 
  GraduationCap, 
  BookOpen, 
  SendHorizontal, 
  CheckCircle2, 
  Mail,
  Award
} from 'lucide-react';
import { DEMO_STUDENTS } from '@/data/demoData';
import { TranslationRequest, UserProfile } from '@/types';

interface FacultyStudentsViewProps {
  facultyUser: UserProfile;
  requests: TranslationRequest[];
}

export default function FacultyStudentsView({
  facultyUser,
  requests
}: FacultyStudentsViewProps) {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-purple-100 text-purple-700">
            <Users className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">Enrolled Students in Your Subject Cohorts</h3>
            <p className="text-xs text-slate-500">
              Students enrolled in coursework under your supervision submitting regional academic translations.
            </p>
          </div>
        </div>

        <span className="text-xs font-semibold px-3 py-1.5 rounded-xl bg-purple-50 text-purple-800 border border-purple-200">
          Supervising Faculty: <strong>{facultyUser.full_name}</strong>
        </span>
      </div>

      {/* Student Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {DEMO_STUDENTS.map((std) => {
          const studentSubs = requests.filter(r => r.studentId === std.id);
          const studentApproved = studentSubs.filter(r => r.status === 'APPROVED');

          return (
            <div
              key={std.id}
              className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 rounded-2xl ring-2 ring-purple-100 overflow-hidden bg-slate-100 flex-shrink-0">
                    {std.avatar_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={std.avatar_url} alt={std.full_name} className="h-full w-full object-cover" />
                    ) : (
                      <div className="h-full w-full flex items-center justify-center font-bold text-purple-700 bg-purple-50">
                        {std.full_name.charAt(0)}
                      </div>
                    )}
                  </div>

                  <div className="min-w-0">
                    <h4 className="text-sm font-bold text-slate-900 truncate">{std.full_name}</h4>
                    <p className="text-xs font-mono font-bold text-academic-700">{std.usn}</p>
                    <p className="text-[11px] text-slate-400">{std.department}</p>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs space-y-1">
                  <div className="flex items-center gap-1.5 text-slate-500">
                    <Mail className="h-3.5 w-3.5" />
                    <span className="truncate">{std.email}</span>
                  </div>
                  <div className="text-slate-500">
                    Cohort: <strong>{std.year_of_study || '1st Year'} • Semester {std.semester || 1}</strong>
                  </div>
                </div>
              </div>

              {/* Translation Metrics */}
              <div className="pt-3 border-t border-slate-100 grid grid-cols-2 gap-2 text-center text-xs">
                <div className="p-2 rounded-xl bg-slate-50 border border-slate-100">
                  <span className="text-[10px] text-slate-400 block">Submissions</span>
                  <span className="font-bold text-slate-800 text-sm">{studentSubs.length}</span>
                </div>
                <div className="p-2 rounded-xl bg-emerald-50 border border-emerald-100">
                  <span className="text-[10px] text-emerald-700 block">Verified</span>
                  <span className="font-bold text-emerald-800 text-sm">{studentApproved.length}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
