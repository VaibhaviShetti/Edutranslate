'use client';

import React from 'react';
import { 
  Bell, 
  CheckCircle2, 
  AlertTriangle, 
  XCircle, 
  Info, 
  Clock, 
  ArrowRight,
  CheckCheck
} from 'lucide-react';
import { NotificationItem } from '@/types';
import { EduStorage } from '@/lib/storage';
import { ActiveTab } from './Sidebar';

interface NotificationsViewProps {
  userId: string;
  notifications: NotificationItem[];
  onRefresh: () => void;
  onNavigateTab: (tab: ActiveTab) => void;
}

export default function NotificationsView({
  userId,
  notifications,
  onRefresh,
  onNavigateTab
}: NotificationsViewProps) {
  const handleMarkAllRead = () => {
    EduStorage.markAllNotificationsAsRead(userId);
    onRefresh();
  };

  const handleNotificationClick = (notif: NotificationItem) => {
    EduStorage.markNotificationAsRead(notif.id);
    onRefresh();
    if (notif.linkTab) {
      onNavigateTab(notif.linkTab as ActiveTab);
    }
  };

  const getIcon = (type: NotificationItem['type']) => {
    switch (type) {
      case 'success':
        return <CheckCircle2 className="h-5 w-5 text-emerald-600" />;
      case 'warning':
        return <AlertTriangle className="h-5 w-5 text-amber-600" />;
      case 'error':
        return <XCircle className="h-5 w-5 text-rose-600" />;
      case 'info':
      default:
        return <Info className="h-5 w-5 text-academic-600" />;
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-academic-50 text-academic-600">
            <Bell className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">Notifications & Academic Activity Feed</h3>
            <p className="text-xs text-slate-500">
              Live updates on submission statuses, faculty review comments, and verified publications.
            </p>
          </div>
        </div>

        {notifications.length > 0 && (
          <button
            onClick={handleMarkAllRead}
            className="px-3.5 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center gap-1.5 transition-colors"
          >
            <CheckCheck className="h-3.5 w-3.5 text-slate-400" />
            <span>Mark all read</span>
          </button>
        )}
      </div>

      {/* Notifications List */}
      {notifications.length === 0 ? (
        <div className="py-20 text-center bg-white rounded-2xl border border-slate-200 p-8 space-y-2">
          <Bell className="h-10 w-10 mx-auto text-slate-300" />
          <h4 className="text-sm font-bold text-slate-700">No Notifications Yet</h4>
          <p className="text-xs text-slate-400">
            You will receive instant alerts here when faculty review your submitted translations.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((notif) => (
            <div
              key={notif.id}
              onClick={() => handleNotificationClick(notif)}
              className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-start justify-between gap-4 ${
                notif.isRead 
                  ? 'bg-white border-slate-200 opacity-80 hover:opacity-100' 
                  : 'bg-white border-academic-300 shadow-sm ring-2 ring-academic-100'
              }`}
            >
              <div className="flex items-start gap-3.5">
                <div className="mt-0.5 flex-shrink-0">
                  {getIcon(notif.type)}
                </div>

                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h4 className="text-xs font-bold text-slate-900">{notif.title}</h4>
                    {!notif.isRead && (
                      <span className="h-2 w-2 rounded-full bg-academic-600 animate-pulse"></span>
                    )}
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed font-sans">{notif.message}</p>
                  <p className="text-[10px] text-slate-400 flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {new Date(notif.createdAt).toLocaleDateString()} at {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </div>

              {notif.linkTab && (
                <div className="flex items-center gap-1 text-xs font-bold text-academic-600 flex-shrink-0 hover:underline">
                  <span>View</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
