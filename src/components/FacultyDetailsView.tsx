'use client';

import React from 'react';
import { 
  Contact2, 
  ShieldCheck, 
  Mail, 
  BookOpen, 
  Building, 
  Award,
  CheckCircle2
} from 'lucide-react';
import { DEMO_FACULTIES, DEMO_SUBJECTS } from '@/data/demoData';

export default function FacultyDetailsView() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-purple-100 text-purple-700">
            <Contact2 className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900">Faculty Review Board & Subject Incharges</h3>
            <p className="text-xs text-slate-500">
              Department professors authorized to review, verify, and certify regional language translations for your curriculum.
            </p>
          </div>
        </div>
      </div>

      {/* Faculty Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {DEMO_FACULTIES.map((fac) => (
          <div
            key={fac.id}
            className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-4"
          >
            <div className="space-y-4">
              <div className="flex items-center gap-3.5">
                <div className="h-14 w-14 rounded-2xl ring-2 ring-purple-100 overflow-hidden bg-slate-100 flex-shrink-0">
                  {fac.avatar_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={fac.avatar_url} alt={fac.full_name} className="h-full w-full object-cover" />
                  ) : (
                    <div className="h-full w-full flex items-center justify-center font-bold text-purple-700 bg-purple-50">
                      {fac.full_name.charAt(0)}
                    </div>
                  )}
                </div>

                <div className="min-w-0">
                  <h4 className="text-sm font-bold text-slate-900 truncate">{fac.full_name}</h4>
                  <p className="text-xs font-semibold text-purple-700">{fac.designation || 'Faculty Member'}</p>
                  <p className="text-[11px] text-slate-400 truncate">{fac.department}</p>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1.5 text-xs">
                <div className="flex items-center gap-2 text-slate-600">
                  <Mail className="h-3.5 w-3.5 text-slate-400 flex-shrink-0" />
                  <span className="truncate">{fac.email}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-600">
                  <Building className="h-3.5 w-3.5 text-slate-400 flex-shrink-0" />
                  <span className="truncate">{fac.institution || 'Engineering College'}</span>
                </div>
              </div>

              {/* Subjects Taught */}
              <div className="space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                  Assigned Subjects
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {fac.subjects_taught?.map((subj, idx) => (
                    <span 
                      key={idx}
                      className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-purple-50 text-purple-900 border border-purple-200"
                    >
                      {subj}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
              <span className="flex items-center gap-1.5 text-emerald-700 font-semibold bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                <ShieldCheck className="h-3.5 w-3.5" /> Authorized Reviewer
              </span>
              <span className="text-[11px] text-slate-400">Board Member</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
