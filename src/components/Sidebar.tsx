'use client';

import React from 'react';
import { 
  LayoutDashboard, 
  FileText, 
  Languages, 
  SendHorizontal, 
  CheckCircle2, 
  User, 
  Clock, 
  FileCheck2, 
  Users,
  GraduationCap,
  ShieldCheck,
  ChevronRight,
  BookOpen,
  Contact2,
  Upload,
  Bell,
  XCircle,
  LogOut
} from 'lucide-react';
import { UserProfile, UserRole } from '@/types';

export type StudentTab = 
  | 'dashboard' 
  | 'profile'
  | 'my-subjects'
  | 'faculty-details'
  | 'upload-pdf'
  | 'translate' 
  | 'submissions' 
  | 'approved' 
  | 'notifications';

export type FacultyTab = 
  | 'dashboard' 
  | 'profile'
  | 'my-subjects'
  | 'my-students'
  | 'pending' 
  | 'approved' 
  | 'rejected'
  | 'notifications';

export type ActiveTab = StudentTab | FacultyTab;

interface SidebarProps {
  currentUser: UserProfile;
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  onLogout: () => void;
  pendingCount?: number;
  approvedCount?: number;
  rejectedCount?: number;
  unreadNotifsCount?: number;
}

interface NavItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  highlight?: boolean;
  badge?: number;
  alert?: boolean;
}

export default function Sidebar({ 
  currentUser, 
  activeTab, 
  onTabChange,
  onLogout,
  pendingCount = 0,
  approvedCount = 0,
  rejectedCount = 0,
  unreadNotifsCount = 0
}: SidebarProps) {
  const isFaculty = currentUser.role === 'faculty';

  // PART 7 EXACT STUDENT NAVIGATION
  const studentNav: NavItem[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'profile', label: 'My Profile', icon: User },
    { id: 'my-subjects', label: 'My Subjects', icon: BookOpen },
    { id: 'faculty-details', label: 'Faculty Details', icon: Contact2 },
    { id: 'upload-pdf', label: 'Upload PDF', icon: Upload },
    { id: 'translate', label: 'Translate Paragraph', icon: Languages, highlight: true },
    { id: 'submissions', label: 'My Submissions', icon: SendHorizontal },
    { id: 'approved', label: 'Approved Translations', icon: CheckCircle2, badge: approvedCount },
    { id: 'notifications', label: 'Notifications', icon: Bell, badge: unreadNotifsCount, alert: unreadNotifsCount > 0 },
  ];

  // PART 7 EXACT FACULTY NAVIGATION
  const facultyNav: NavItem[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'profile', label: 'My Profile', icon: User },
    { id: 'my-subjects', label: 'My Subjects', icon: BookOpen },
    { id: 'my-students', label: 'My Students', icon: Users },
    { id: 'pending', label: 'Pending Requests', icon: Clock, badge: pendingCount, alert: pendingCount > 0, highlight: true },
    { id: 'approved', label: 'Approved Translations', icon: CheckCircle2, badge: approvedCount },
    { id: 'rejected', label: 'Rejected Requests', icon: XCircle, badge: rejectedCount },
    { id: 'notifications', label: 'Notifications', icon: Bell, badge: unreadNotifsCount, alert: unreadNotifsCount > 0 },
  ];

  const items = isFaculty ? facultyNav : studentNav;

  return (
    <aside className="w-64 border-r border-slate-200 bg-white flex flex-col justify-between min-h-[calc(100vh-4rem)] p-4 select-none">
      <div className="space-y-4">
        {/* Role Banner */}
        <div className={`p-3 rounded-2xl border ${
          isFaculty 
            ? 'bg-purple-50/70 border-purple-100 text-purple-900' 
            : 'bg-academic-50/70 border-academic-100 text-academic-900'
        }`}>
          <div className="flex items-center gap-2">
            {isFaculty ? (
              <ShieldCheck className="h-4 w-4 text-purple-600 flex-shrink-0" />
            ) : (
              <GraduationCap className="h-4 w-4 text-academic-600 flex-shrink-0" />
            )}
            <span className="text-xs font-bold uppercase tracking-wider">
              {isFaculty ? 'Faculty Review Portal' : 'Student Portal'}
            </span>
          </div>
          <p className="text-[11px] text-slate-600 mt-1 leading-snug line-clamp-2">
            {isFaculty 
              ? `${currentUser.full_name} (${currentUser.designation || 'Reviewer'})` 
              : `${currentUser.full_name} (${currentUser.usn || 'Student'})`}
          </p>
        </div>

        {/* Navigation Links */}
        <nav className="space-y-1">
          {items.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onTabChange(item.id as ActiveTab)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all group ${
                  isActive
                    ? isFaculty
                      ? 'bg-purple-600 text-white shadow-sm shadow-purple-500/25'
                      : 'bg-academic-600 text-white shadow-sm shadow-academic-500/25'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Icon className={`h-4 w-4 transition-transform group-hover:scale-110 ${
                    isActive ? 'text-white' : item.highlight ? (isFaculty ? 'text-purple-600' : 'text-academic-500') : 'text-slate-400'
                  }`} />
                  <span className="truncate">{item.label}</span>
                </div>

                <div className="flex items-center gap-1.5 flex-shrink-0">
                  {item.badge !== undefined && item.badge > 0 && (
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      isActive 
                        ? 'bg-white/20 text-white' 
                        : item.alert 
                          ? 'bg-amber-100 text-amber-700' 
                          : 'bg-slate-100 text-slate-700'
                    }`}>
                      {item.badge}
                    </span>
                  )}
                  {isActive && <ChevronRight className="h-3.5 w-3.5 text-white/70" />}
                </div>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Footer: Logout Button */}
      <div className="pt-3 border-t border-slate-100 space-y-2">
        <button
          onClick={onLogout}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-rose-600 hover:bg-rose-50 transition-colors"
        >
          <LogOut className="h-4 w-4 text-rose-500" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
}
