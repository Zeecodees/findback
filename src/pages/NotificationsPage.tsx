// src/pages/NotificationsPage.tsx
import React from 'react';
import { Link } from 'react-router-dom';
import { useNotifications } from '../context/NotificationContext';
import { useAuth } from '../context/AuthContext';
import { Bell, CheckCircle2, ShieldCheck, Sparkles, Flag, ArrowRight, Check, MessageSquare } from 'lucide-react';

export const NotificationsPage: React.FC = () => {
  const { notifications, unreadCount, loading, markAsRead, markAllAsRead } = useNotifications();
  const { user } = useAuth();

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center space-y-4">
        <Bell className="w-12 h-12 text-slate-300 mx-auto" />
        <h2 className="text-xl font-bold text-slate-900">Sign in to View Notifications</h2>
        <Link
          to="/login"
          className="inline-block px-5 py-2.5 bg-blue-600 text-white rounded-xl text-xs font-semibold"
        >
          Sign In
        </Link>
      </div>
    );
  }

  const getIcon = (type: string) => {
    switch (type) {
      case 'match':
        return <Sparkles className="w-5 h-5 text-blue-600" />;
      case 'claim':
        return <ShieldCheck className="w-5 h-5 text-amber-600" />;
      case 'claim_status':
        return <CheckCircle2 className="w-5 h-5 text-emerald-600" />;
      case 'contact':
        return <MessageSquare className="w-5 h-5 text-blue-600" />;
      case 'flag':
        return <Flag className="w-5 h-5 text-red-600" />;
      default:
        return <Bell className="w-5 h-5 text-slate-600" />;
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight flex items-center space-x-2">
            <span>Notifications</span>
            {unreadCount > 0 && (
              <span className="px-2.5 py-0.5 bg-red-100 text-red-700 rounded-full text-xs font-bold">
                {unreadCount} unread
              </span>
            )}
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Real-time updates regarding your reports, claim decisions, and potential item matches.
          </p>
        </div>

        {notifications.length > 0 && (
          <button
            type="button"
            onClick={markAllAsRead}
            className="px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 shadow-2xs flex items-center space-x-1.5 transition-colors"
          >
            <Check className="w-3.5 h-3.5 text-blue-600" />
            <span>Mark All as Read</span>
          </button>
        )}
      </div>

      {loading && notifications.length === 0 ? (
        <div className="text-center py-12 text-xs text-slate-500">
          Loading notifications...
        </div>
      ) : notifications.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-3">
          <Bell className="w-10 h-10 text-slate-300 mx-auto" />
          <h3 className="text-sm font-bold text-slate-800">No notifications yet</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            When someone submits a claim or an item matches your report, you will receive real-time notifications here.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((n) => (
            <div
              key={n.id}
              onClick={() => !n.read && markAsRead(n.id)}
              className={`p-4 sm:p-5 rounded-2xl border transition-all flex items-start space-x-3.5 ${
                n.read
                  ? 'bg-white border-slate-200 text-slate-700'
                  : 'bg-blue-50/70 border-blue-200 text-slate-900 shadow-xs'
              }`}
            >
              <div className="p-2.5 rounded-xl bg-white shadow-2xs border border-slate-100 shrink-0">
                {getIcon(n.type)}
              </div>

              <div className="flex-1 space-y-1">
                <div className="flex items-center justify-between">
                  <h4 className={`text-xs font-bold ${n.read ? 'text-slate-800' : 'text-blue-950'}`}>
                    {n.title}
                  </h4>
                  <span className="text-[10px] text-slate-400">
                    {new Date(n.createdAt).toLocaleString(undefined, {
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </span>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed">
                  {n.message}
                </p>

                <div className="pt-2 flex flex-wrap items-center gap-3">
                  {n.itemId && (
                    <Link
                      to={`/item/${n.itemId}`}
                      className="inline-flex items-center space-x-1 text-xs font-bold text-blue-600 hover:underline"
                    >
                      <span>View Related Item</span>
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                  )}
                  {n.type === 'claim' && (
                    <Link
                      to="/dashboard?tab=received-claims"
                      className="inline-flex items-center space-x-1 text-xs font-bold text-amber-700 hover:underline"
                    >
                      <span>Review Claim in Dashboard</span>
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                  )}
                  {(n.type === 'claim_accepted' || n.type === 'claim_rejected') && (
                    <Link
                      to="/dashboard?tab=my-claims"
                      className="inline-flex items-center space-x-1 text-xs font-bold text-emerald-700 hover:underline"
                    >
                      <span>View My Submitted Claims</span>
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                  )}
                  {n.type === 'match' && (
                    <Link
                      to="/dashboard?tab=matches"
                      className="inline-flex items-center space-x-1 text-xs font-bold text-blue-700 hover:underline"
                    >
                      <span>View Matches</span>
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
