'use client';

import { useState, useEffect } from 'react';
import {
  Search,
  PenLine,
  BarChart3,
  Calendar,
  Bell,
  CheckCircle2,
  XCircle,
  Clock,
  ChevronRight,
  Shield,
  Zap,
  TrendingUp,
} from 'lucide-react';
import Link from 'next/link';
import {
  getScheduleConfig,
  getNotificationLogs,
  type NotificationLogEntry,
} from '@/lib/storage';
import {
  getNextScheduledDates,
  generate14DayCalendar,
  getDayName,
  type ScheduleConfig,
  type TaskType,
  type CalendarDay,
  DEFAULT_CONFIG,
} from '@/lib/scheduler';

const TASK_LABELS: Record<TaskType, string> = {
  keyword: 'キーワード調整',
  adcopy: '広告文RSA変更',
  segment: 'セグメント分析',
};

const TASK_ICONS: Record<TaskType, typeof Search> = {
  keyword: Search,
  adcopy: PenLine,
  segment: BarChart3,
};

const TASK_COLORS: Record<TaskType, string> = {
  keyword: 'from-blue-500 to-cyan-500',
  adcopy: 'from-[#F9AB00] to-[#FBBC04]',
  segment: 'from-purple-500 to-pink-500',
};

const TASK_DOT_COLORS: Record<TaskType, string> = {
  keyword: 'bg-blue-400',
  adcopy: 'bg-[#FBBC04]',
  segment: 'bg-purple-400',
};

function formatDate(date: Date): string {
  return `${date.getMonth() + 1}/${date.getDate()}（${getDayName(date.getDay())}）`;
}

function formatDateShort(date: Date): string {
  return `${date.getMonth() + 1}/${date.getDate()}`;
}

function daysUntil(date: Date): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(date);
  target.setHours(0, 0, 0, 0);
  return Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

export default function DashboardPage() {
  const [config, setConfig] = useState<ScheduleConfig>(DEFAULT_CONFIG);
  const [nextDates, setNextDates] = useState<Record<TaskType, Date> | null>(null);
  const [calendar, setCalendar] = useState<CalendarDay[]>([]);
  const [logs, setLogs] = useState<NotificationLogEntry[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const savedConfig = getScheduleConfig();
    setConfig(savedConfig);
    setNextDates(getNextScheduledDates(savedConfig));
    setCalendar(generate14DayCalendar(savedConfig));
    setLogs(getNotificationLogs());
  }, []);

  if (!mounted) {
    return (
      <div className="space-y-8 animate-pulse">
        <div className="h-32 skeleton rounded-2xl" />
        <div className="grid grid-cols-3 gap-4">
          <div className="h-40 skeleton rounded-2xl" />
          <div className="h-40 skeleton rounded-2xl" />
          <div className="h-40 skeleton rounded-2xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <div className="relative overflow-hidden rounded-2xl card-glass p-8">
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-bl from-[#F9AB00]/10 to-transparent rounded-full blur-3xl opacity-50" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-gradient-to-tr from-blue-500/5 to-transparent rounded-full blur-3xl opacity-50" />
        <div className="relative flex items-center justify-between">
          <div>
            <div className="flex items-center gap-3 mb-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-[#F9AB00] to-[#FBBC04] shadow-lg shadow-orange-500/20">
                <Shield className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-slate-900">
                  運用改善ガーディアン
                </h1>
                <p className="text-slate-500 text-sm">こみや式ナレッジベース運用管理</p>
              </div>
            </div>
            <p className="text-slate-600 max-w-xl mt-2 leading-relaxed">
              Google広告の最適化サイクルを自動管理。キーワード調整・広告文変更・セグメント分析の
              タイミングをChatWorkに自動通知します。
            </p>
          </div>
          <div className="hidden lg:flex items-center gap-4">
            <div className="text-center px-6 py-3 rounded-xl bg-white border border-slate-100 shadow-sm">
              <div className="text-2xl font-bold text-gradient-amber">
                {config.keywordDays.length}回
              </div>
              <div className="text-xs text-slate-400 mt-1">KW調整/2週</div>
            </div>
            <div className="text-center px-6 py-3 rounded-xl bg-white border border-slate-100 shadow-sm">
              <div className="text-2xl font-bold text-gradient-amber">1回</div>
              <div className="text-xs text-slate-400 mt-1">RSA変更/2週</div>
            </div>
            <div className="text-center px-6 py-3 rounded-xl bg-white border border-slate-100 shadow-sm">
              <div className="text-2xl font-bold text-gradient-amber">週1回</div>
              <div className="text-xs text-slate-400 mt-1">セグメント分析</div>
            </div>
          </div>
        </div>
      </div>

      {/* Next Scheduled Tasks */}
      <div>
        <h2 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
          <Clock className="h-5 w-5 text-[#F9AB00]" />
          次の最適化予定
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {nextDates && (['keyword', 'adcopy', 'segment'] as TaskType[]).map((type) => {
            const Icon = TASK_ICONS[type];
            const date = nextDates[type];
            const days = daysUntil(date);
            return (
              <div
                key={type}
                className="card-glass p-6 group cursor-default animate-slide-in hover:shadow-md transition-all"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${TASK_COLORS[type]} shadow-lg shadow-black/5`}>
                    <Icon className="h-5 w-5 text-white" />
                  </div>
                  <span
                    className={`text-xs px-3 py-1 rounded-full font-medium ${days === 0
                      ? 'bg-green-50 text-green-600 border border-green-200'
                      : days <= 2
                        ? 'bg-orange-50 text-orange-600 border border-orange-200'
                        : 'bg-slate-50 text-slate-500 border border-slate-200'
                      }`}
                  >
                    {days === 0 ? '今日' : days === 1 ? '明日' : `${days}日後`}
                  </span>
                </div>
                <h3 className="font-semibold text-slate-900 mb-1">
                  {TASK_LABELS[type]}
                </h3>
                <p className="text-slate-500 text-sm">
                  {formatDate(date)}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* 14-Day Calendar */}
      <div>
        <h2 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
          <Calendar className="h-5 w-5 text-[#F9AB00]" />
          14日間スケジュール
        </h2>
        <div className="card-glass p-6">
          <div className="grid grid-cols-7 gap-2">
            {['月', '火', '水', '木', '金', '土', '日'].map((day) => (
              <div key={day} className="text-center text-xs font-medium text-slate-400 pb-2">
                {day}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-2 mt-1">
            {calendar.map((day, index) => {
              const dayOfWeek = day.date.getDay();
              // Place in correct column (Mon=0, Sun=6)
              const col = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
              return (
                <div
                  key={index}
                  className={`calendar-day relative p-3 rounded-xl border text-center min-h-[80px] flex flex-col items-center justify-start gap-1 ${day.isToday
                    ? 'is-today border-[#F9AB00]/40 bg-orange-50'
                    : day.tasks.length > 0
                      ? 'has-tasks border-slate-200 bg-white'
                      : 'border-slate-100 bg-slate-50/30'
                    }`}
                  style={{ gridColumn: index === 0 ? col + 1 : undefined }}
                >
                  <div className={`text-sm font-medium ${day.isToday ? 'text-[#FBBC04]' : 'text-slate-600'}`}>
                    {formatDateShort(day.date)}
                  </div>
                  {day.isToday && (
                    <div className="text-[9px] text-[#FBBC04] font-bold">TODAY</div>
                  )}
                  <div className="flex gap-1 mt-auto">
                    {day.tasks.map((task) => (
                      <div
                        key={task}
                        className={`w-2 h-2 rounded-full ${TASK_DOT_COLORS[task]}`}
                        title={TASK_LABELS[task]}
                      />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
          {/* Legend */}
          <div className="flex items-center gap-6 mt-4 pt-4 border-t border-slate-100">
            {(['keyword', 'adcopy', 'segment'] as TaskType[]).map((type) => (
              <div key={type} className="flex items-center gap-2 text-xs text-slate-500">
                <div className={`w-2 h-2 rounded-full ${TASK_DOT_COLORS[type]}`} />
                {TASK_LABELS[type]}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Knowledge Cards */}
      <div>
        <h2 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
          <Zap className="h-5 w-5 text-[#F9AB00]" />
          こみや式運用ナレッジ
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Keyword Knowledge */}
          <div className="card-glass p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50">
                <Search className="h-4 w-4 text-blue-500" />
              </div>
              <h3 className="font-semibold text-slate-900 text-sm">キーワード調整</h3>
            </div>
            <ul className="space-y-2 text-xs text-slate-600 leading-relaxed">
              <li className="flex items-start gap-2">
                <TrendingUp className="h-3 w-3 text-[#FBBC04] mt-0.5 shrink-0" />
                目標CPA ¥{config.targetCPA.toLocaleString()} × 120% = ¥{Math.round(config.targetCPA * 1.2).toLocaleString()} 超えを警告
              </li>
              <li className="flex items-start gap-2">
                <TrendingUp className="h-3 w-3 text-[#FBBC04] mt-0.5 shrink-0" />
                マッチタイプはフレーズ一致を推奨
              </li>
              <li className="flex items-start gap-2">
                <TrendingUp className="h-3 w-3 text-[#FBBC04] mt-0.5 shrink-0" />
                除外KW: 求人・開業・バイト等
              </li>
            </ul>
          </div>

          {/* Ad Copy Knowledge */}
          <div className="card-glass p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-50">
                <PenLine className="h-4 w-4 text-orange-500" />
              </div>
              <h3 className="font-semibold text-slate-900 text-sm">広告文RSA</h3>
            </div>
            <ul className="space-y-2 text-xs text-slate-600 leading-relaxed">
              <li className="flex items-start gap-2">
                <TrendingUp className="h-3 w-3 text-[#FBBC04] mt-0.5 shrink-0" />
                見出し15個・説明文4個の成果確認
              </li>
              <li className="flex items-start gap-2">
                <TrendingUp className="h-3 w-3 text-[#FBBC04] mt-0.5 shrink-0" />
                KW含有率・数字活用・CTA整合性
              </li>
              <li className="flex items-start gap-2">
                <TrendingUp className="h-3 w-3 text-[#FBBC04] mt-0.5 shrink-0" />
                ベネフィット・差別化を明示
              </li>
            </ul>
          </div>

          {/* Segment Knowledge */}
          <div className="card-glass p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-50">
                <BarChart3 className="h-4 w-4 text-purple-500" />
              </div>
              <h3 className="font-semibold text-slate-900 text-sm">セグメント分析</h3>
            </div>
            <ul className="space-y-2 text-xs text-slate-600 leading-relaxed">
              <li className="flex items-start gap-2">
                <TrendingUp className="h-3 w-3 text-[#FBBC04] mt-0.5 shrink-0" />
                地域・年齢・時間帯のCV偏りチェック
              </li>
              <li className="flex items-start gap-2">
                <TrendingUp className="h-3 w-3 text-[#FBBC04] mt-0.5 shrink-0" />
                入札価格調整比の変更検討
              </li>
              <li className="flex items-start gap-2">
                <TrendingUp className="h-3 w-3 text-[#FBBC04] mt-0.5 shrink-0" />
                30件以上クリックデータで判断
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Notification Log */}
      <div>
        <h2 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
          <Bell className="h-5 w-5 text-[#F9AB00]" />
          通知履歴
        </h2>
        <div className="card-glass overflow-hidden bg-white/50">
          {logs.length === 0 ? (
            <div className="p-12 text-center">
              <Bell className="h-10 w-10 text-slate-200 mx-auto mb-3" />
              <p className="text-slate-400 text-sm">まだ通知履歴がありません</p>
              <p className="text-slate-300 text-xs mt-1">
                ChatWork設定を完了すると、通知履歴がここに表示されます
              </p>
              <Link
                href="/settings"
                className="inline-flex items-center gap-1 mt-4 text-xs text-[#F9AB00] hover:text-[#FBBC04] transition-colors"
              >
                設定ページへ <ChevronRight className="h-3 w-3" />
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {logs.slice(0, 10).map((log) => (
                <div
                  key={log.id}
                  className="flex items-center gap-4 px-6 py-4 hover:bg-slate-50 transition-colors"
                >
                  {log.status === 'success' ? (
                    <CheckCircle2 className="h-4 w-4 text-green-500 shrink-0" />
                  ) : (
                    <XCircle className="h-4 w-4 text-red-500 shrink-0" />
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-slate-700 truncate">{log.title}</p>
                    {log.errorMessage && (
                      <p className="text-xs text-red-400 truncate mt-0.5">{log.errorMessage}</p>
                    )}
                  </div>
                  <span className="text-xs text-slate-400 shrink-0">
                    {new Date(log.timestamp).toLocaleDateString('ja-JP', {
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Quick Setup CTA */}
      <div className="card-glass p-6 glow-amber">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-[#F9AB00] to-[#FBBC04] shadow-lg shadow-orange-500/20">
              <Zap className="h-6 w-6 text-white" />
            </div>
            <div>
              <h3 className="font-semibold text-slate-900">設定を完了しましょう</h3>
              <p className="text-slate-500 text-sm">
                ChatWork APIトークンとRoom IDを設定して、自動通知を有効にしましょう
              </p>
            </div>
          </div>
          <Link
            href="/settings"
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#F9AB00] to-[#FBBC04] text-white font-medium text-sm shadow-lg shadow-orange-500/20 hover:shadow-orange-500/30 transition-all hover:scale-105"
          >
            設定する <ChevronRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
