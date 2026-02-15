'use client';

import { useState, useEffect } from 'react';
import {
    Settings,
    Key,
    MessageSquare,
    Save,
    Send,
    CheckCircle2,
    XCircle,
    Loader2,
    Calendar,
    Target,
    Clock,
    User,
    MapPin,
    Smartphone,
    ExternalLink,
} from 'lucide-react';
import {
    saveChatWorkSettings,
    getChatWorkSettings,
    saveScheduleConfig,
    getScheduleConfig,
    addNotificationLog,
} from '@/lib/storage';
import {
    getDayName,
    DEFAULT_CONFIG,
    type ScheduleConfig,
} from '@/lib/scheduler';

type SaveStatus = 'idle' | 'saving' | 'saved' | 'error';
type TestStatus = 'idle' | 'testing' | 'success' | 'error';

export default function SettingsPage() {
    const [mounted, setMounted] = useState(false);

    // ChatWork settings
    const [token, setToken] = useState('');
    const [roomId, setRoomId] = useState('');
    const [showToken, setShowToken] = useState(false);
    const [chatworkSaveStatus, setChatworkSaveStatus] = useState<SaveStatus>('idle');
    const [testStatus, setTestStatus] = useState<TestStatus>('idle');
    const [testMessage, setTestMessage] = useState('');

    // Schedule settings
    const [config, setConfig] = useState<ScheduleConfig>(DEFAULT_CONFIG);
    const [scheduleSaveStatus, setScheduleSaveStatus] = useState<SaveStatus>('idle');

    useEffect(() => {
        setMounted(true);
        const saved = getChatWorkSettings();
        setToken(saved.token);
        setRoomId(saved.roomId);

        const savedConfig = getScheduleConfig();
        // Merge with default to ensure new properties exist
        setConfig({
            ...DEFAULT_CONFIG,
            ...savedConfig,
            // Ensure segmentTargets exists if loading old config
            segmentTargets: savedConfig.segmentTargets || DEFAULT_CONFIG.segmentTargets
        });
    }, []);

    const handleSaveChatwork = () => {
        setChatworkSaveStatus('saving');
        try {
            saveChatWorkSettings(token, roomId);
            setChatworkSaveStatus('saved');
            setTimeout(() => setChatworkSaveStatus('idle'), 2000);
        } catch {
            setChatworkSaveStatus('error');
        }
    };

    const handleTestNotify = async () => {
        setTestStatus('testing');
        setTestMessage('');

        try {
            const res = await fetch('/api/test-notify', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ token, roomId }),
            });
            const data = await res.json();

            if (data.success) {
                setTestStatus('success');
                setTestMessage('テスト通知を送信しました！ChatWorkを確認してください。');
                addNotificationLog({
                    id: Date.now().toString(),
                    timestamp: new Date().toISOString(),
                    taskType: 'test',
                    title: 'テスト通知送信',
                    status: 'success',
                });
            } else {
                setTestStatus('error');
                setTestMessage(data.error || '送信に失敗しました');
                addNotificationLog({
                    id: Date.now().toString(),
                    timestamp: new Date().toISOString(),
                    taskType: 'test',
                    title: 'テスト通知送信',
                    status: 'error',
                    errorMessage: data.error,
                });
            }
        } catch (err) {
            setTestStatus('error');
            setTestMessage('通信エラーが発生しました');
        }
    };

    const toggleKeywordDay = (day: number) => {
        const newDays = config.keywordDays.includes(day)
            ? config.keywordDays.filter((d) => d !== day)
            : [...config.keywordDays, day].sort();
        setConfig({ ...config, keywordDays: newDays });
    };

    const toggleSegmentTarget = (target: 'region' | 'age' | 'time') => {
        const current = config.segmentTargets || [];
        const newTargets = current.includes(target)
            ? current.filter(t => t !== target)
            : [...current, target];
        setConfig({ ...config, segmentTargets: newTargets });
    };

    const handleSaveSchedule = () => {
        setScheduleSaveStatus('saving');
        try {
            saveScheduleConfig(config);
            setScheduleSaveStatus('saved');
            setTimeout(() => setScheduleSaveStatus('idle'), 2000);
        } catch {
            setScheduleSaveStatus('error');
        }
    };

    if (!mounted) {
        return (
            <div className="space-y-6 animate-pulse">
                <div className="h-20 skeleton rounded-2xl" />
                <div className="h-80 skeleton rounded-2xl" />
                <div className="h-80 skeleton rounded-2xl" />
            </div>
        );
    }

    return (
        <div className="max-w-3xl mx-auto space-y-8">
            {/* Page Header */}
            <div>
                <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-3">
                    <Settings className="h-6 w-6 text-[#F9AB00]" />
                    設定
                </h1>
                <p className="text-slate-500 mt-1">ChatWork連携と通知スケジュールの設定</p>
            </div>

            {/* ChatWork Settings */}
            <div className="card-glass p-6">
                <div className="flex items-center gap-3 mb-6">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#F9AB00] to-[#FBBC04] shadow-md shadow-orange-100">
                        <MessageSquare className="h-5 w-5 text-white" />
                    </div>
                    <div>
                        <h2 className="text-lg font-semibold text-slate-900">ChatWork連携</h2>
                        <p className="text-slate-500 text-xs">API TokenとRoom IDを設定して通知を有効にします</p>
                    </div>
                </div>

                <div className="space-y-5">
                    {/* API Token */}
                    <div>
                        <label className="block text-sm font-medium text-slate-600 mb-2 flex items-center gap-2">
                            <Key className="h-3.5 w-3.5" />
                            ChatWork API Token
                        </label>
                        <div className="relative">
                            <input
                                type={showToken ? 'text' : 'password'}
                                value={token}
                                onChange={(e) => setToken(e.target.value)}
                                placeholder="APIトークンを入力"
                                className="w-full rounded-xl bg-white border border-slate-200 px-4 py-3 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#F9AB00] focus:ring-1 focus:ring-[#F9AB00]/20 transition-all shadow-sm"
                            />
                            <button
                                onClick={() => setShowToken(!showToken)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-600 transition-colors"
                            >
                                {showToken ? '隠す' : '表示'}
                            </button>
                        </div>
                        <p className="text-xs text-slate-400 mt-1.5 flex items-center gap-1">
                            <ExternalLink className="h-3 w-3" />
                            <a
                                href="https://www.chatwork.com/service/packages/chatwork/subpackages/api/token.php"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="hover:text-[#FBBC04] transition-colors underline"
                            >
                                ChatWork API Tokenの取得はこちら
                            </a>
                        </p>
                    </div>

                    {/* Room ID */}
                    <div>
                        <label className="block text-sm font-medium text-slate-600 mb-2 flex items-center gap-2">
                            <MessageSquare className="h-3.5 w-3.5" />
                            Room ID (ルームID)
                        </label>
                        <input
                            type="text"
                            value={roomId}
                            onChange={(e) => setRoomId(e.target.value)}
                            placeholder="例: 123456789"
                            className="w-full rounded-xl bg-white border border-slate-200 px-4 py-3 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#F9AB00] focus:ring-1 focus:ring-[#F9AB00]/20 transition-all shadow-sm"
                        />
                        <p className="text-xs text-slate-400 mt-1.5">
                            ChatWorkのグループチャットURLの末尾の数字がRoom IDです（例: chatwork.com/#!rid<strong>123456789</strong>）
                        </p>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center gap-3 pt-2">
                        <button
                            onClick={handleSaveChatwork}
                            disabled={!token || !roomId}
                            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#F9AB00] to-[#FBBC04] text-white font-medium text-sm shadow-lg shadow-orange-500/20 hover:shadow-orange-500/30 transition-all hover:scale-105 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:scale-100"
                        >
                            {chatworkSaveStatus === 'saving' ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                            ) : chatworkSaveStatus === 'saved' ? (
                                <CheckCircle2 className="h-4 w-4" />
                            ) : (
                                <Save className="h-4 w-4" />
                            )}
                            {chatworkSaveStatus === 'saved' ? '保存完了' : '保存'}
                        </button>

                        <button
                            onClick={handleTestNotify}
                            disabled={!token || !roomId || testStatus === 'testing'}
                            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-600 font-medium text-sm hover:bg-slate-50 hover:text-slate-900 transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-sm"
                        >
                            {testStatus === 'testing' ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                                <Send className="h-4 w-4" />
                            )}
                            テスト送信
                        </button>
                    </div>

                    {/* Test Result */}
                    {testMessage && (
                        <div
                            className={`flex items-center gap-2 px-4 py-3 rounded-xl text-sm animate-slide-in ${testStatus === 'success'
                                ? 'bg-green-50 border border-green-200 text-green-700'
                                : 'bg-red-50 border border-red-200 text-red-700'
                                }`}
                        >
                            {testStatus === 'success' ? (
                                <CheckCircle2 className="h-4 w-4 shrink-0" />
                            ) : (
                                <XCircle className="h-4 w-4 shrink-0" />
                            )}
                            {testMessage}
                        </div>
                    )}
                </div>
            </div>

            {/* Schedule Settings */}
            <div className="card-glass p-6">
                <div className="flex items-center gap-3 mb-6">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 shadow-md shadow-blue-100">
                        <Calendar className="h-5 w-5 text-white" />
                    </div>
                    <div>
                        <h2 className="text-lg font-semibold text-slate-900">通知スケジュール</h2>
                        <p className="text-slate-500 text-xs">各最適化タスクの通知タイミングを設定します</p>
                    </div>
                </div>

                <div className="space-y-8">
                    {/* Keyword Days */}
                    <div>
                        <label className="block text-sm font-medium text-slate-600 mb-3">
                            🔍 キーワード調整の通知曜日（2週間に{config.keywordDays.length}回）
                        </label>
                        <div className="flex gap-2">
                            {[1, 2, 3, 4, 5, 6, 0].map((day) => (
                                <button
                                    key={day}
                                    onClick={() => toggleKeywordDay(day)}
                                    className={`w-12 h-12 rounded-xl text-sm font-medium transition-all shadow-sm ${config.keywordDays.includes(day)
                                        ? 'bg-blue-50 text-blue-600 border-2 border-blue-400'
                                        : 'bg-white border border-slate-200 text-slate-400 hover:bg-slate-50 hover:text-slate-600'
                                        }`}
                                >
                                    {getDayName(day)}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Ad Copy Start Date */}
                    <div>
                        <label className="block text-sm font-medium text-slate-600 mb-2">
                            ✏️ 広告文RSA変更サイクルの開始日
                        </label>
                        <input
                            type="date"
                            value={config.adCopyStartDate}
                            onChange={(e) => setConfig({ ...config, adCopyStartDate: e.target.value })}
                            className="rounded-xl bg-white border border-slate-200 px-4 py-3 text-sm text-slate-800 focus:outline-none focus:border-[#F9AB00] focus:ring-1 focus:ring-[#F9AB00]/20 transition-all shadow-sm"
                        />
                        <p className="text-xs text-slate-400 mt-1.5">
                            この日を基準に14日ごとに通知されます
                        </p>
                    </div>

                    {/* Segment Settings */}
                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-4">
                        <div className="flex items-center gap-2 mb-2">
                            <Target className="h-4 w-4 text-purple-500" />
                            <h3 className="text-sm font-semibold text-slate-900">セグメント分析設定</h3>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-600 mb-3">
                                通知する曜日（週1回）
                            </label>
                            <div className="flex gap-2">
                                {[1, 2, 3, 4, 5, 6, 0].map((day) => (
                                    <button
                                        key={day}
                                        onClick={() => setConfig({ ...config, segmentDay: day })}
                                        className={`w-12 h-12 rounded-xl text-sm font-medium transition-all shadow-sm ${config.segmentDay === day
                                            ? 'bg-purple-50 text-purple-600 border-2 border-purple-400'
                                            : 'bg-white border border-slate-200 text-slate-400 hover:bg-slate-50 hover:text-slate-600'
                                            }`}
                                    >
                                        {getDayName(day)}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-600 mb-3">
                                分析対象の項目
                            </label>
                            <div className="flex flex-wrap gap-3">
                                <button
                                    onClick={() => toggleSegmentTarget('region')}
                                    className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all border shadow-sm ${config.segmentTargets?.includes('region')
                                            ? 'bg-purple-50 border-purple-200 text-purple-700'
                                            : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
                                        }`}
                                >
                                    <MapPin className="h-4 w-4" />
                                    地域
                                </button>
                                <button
                                    onClick={() => toggleSegmentTarget('age')}
                                    className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all border shadow-sm ${config.segmentTargets?.includes('age')
                                            ? 'bg-purple-50 border-purple-200 text-purple-700'
                                            : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
                                        }`}
                                >
                                    <User className="h-4 w-4" />
                                    年齢層
                                </button>
                                <button
                                    onClick={() => toggleSegmentTarget('time')}
                                    className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all border shadow-sm ${config.segmentTargets?.includes('time')
                                            ? 'bg-purple-50 border-purple-200 text-purple-700'
                                            : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
                                        }`}
                                >
                                    <Clock className="h-4 w-4" />
                                    時間帯
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Target CPA */}
                    <div>
                        <label className="block text-sm font-medium text-slate-600 mb-2 flex items-center gap-2">
                            <Target className="h-3.5 w-3.5" />
                            目標CPA（円）
                        </label>
                        <div className="relative w-48">
                            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-sm">¥</span>
                            <input
                                type="number"
                                value={config.targetCPA}
                                onChange={(e) => setConfig({ ...config, targetCPA: parseInt(e.target.value, 10) || 0 })}
                                className="w-full rounded-xl bg-white border border-slate-200 pl-8 pr-4 py-3 text-sm text-slate-800 focus:outline-none focus:border-[#F9AB00] focus:ring-1 focus:ring-[#F9AB00]/20 transition-all shadow-sm"
                            />
                        </div>
                        <p className="text-xs text-slate-400 mt-1.5">
                            この金額の120%（¥{Math.round(config.targetCPA * 1.2).toLocaleString()}）を超えるキーワードが警告対象です
                        </p>
                    </div>

                    {/* Notify Hour */}
                    <div>
                        <label className="block text-sm font-medium text-slate-600 mb-2 flex items-center gap-2">
                            <Clock className="h-3.5 w-3.5" />
                            通知時間（JST）
                        </label>
                        <select
                            value={config.notifyHour}
                            onChange={(e) => setConfig({ ...config, notifyHour: parseInt(e.target.value, 10) })}
                            className="rounded-xl bg-white border border-slate-200 px-4 py-3 text-sm text-slate-800 focus:outline-none focus:border-[#F9AB00] focus:ring-1 focus:ring-[#F9AB00]/20 transition-all shadow-sm"
                        >
                            {Array.from({ length: 24 }, (_, i) => (
                                <option key={i} value={i} className="text-slate-800">
                                    {`${i.toString().padStart(2, '0')}:00`}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Save Schedule */}
                    <div className="pt-2">
                        <button
                            onClick={handleSaveSchedule}
                            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-500 to-cyan-500 text-white font-medium text-sm shadow-lg shadow-blue-500/20 hover:shadow-blue-500/30 transition-all hover:scale-105"
                        >
                            {scheduleSaveStatus === 'saving' ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                            ) : scheduleSaveStatus === 'saved' ? (
                                <CheckCircle2 className="h-4 w-4" />
                            ) : (
                                <Save className="h-4 w-4" />
                            )}
                            {scheduleSaveStatus === 'saved' ? 'スケジュール保存完了' : 'スケジュールを保存'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
