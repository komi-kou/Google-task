/**
 * ブラウザ側のlocalStorage管理
 * Vercel Cron実行時は環境変数から読み取る
 */

import { ScheduleConfig, DEFAULT_CONFIG } from './scheduler';

const STORAGE_KEYS = {
    CHATWORK_TOKEN: 'og_chatwork_token',
    CHATWORK_ROOM_ID: 'og_chatwork_room_id',
    SCHEDULE_CONFIG: 'og_schedule_config',
    NOTIFICATION_LOG: 'og_notification_log',
} as const;

export interface NotificationLogEntry {
    id: string;
    timestamp: string;
    taskType: string;
    title: string;
    status: 'success' | 'error';
    errorMessage?: string;
}

// ---- ChatWork Settings ----

export function saveChatWorkSettings(token: string, roomId: string): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem(STORAGE_KEYS.CHATWORK_TOKEN, token);
    localStorage.setItem(STORAGE_KEYS.CHATWORK_ROOM_ID, roomId);
}

export function getChatWorkSettings(): { token: string; roomId: string } {
    if (typeof window === 'undefined') return { token: '', roomId: '' };
    return {
        token: localStorage.getItem(STORAGE_KEYS.CHATWORK_TOKEN) || '',
        roomId: localStorage.getItem(STORAGE_KEYS.CHATWORK_ROOM_ID) || '',
    };
}

// ---- Schedule Config ----

export function saveScheduleConfig(config: ScheduleConfig): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem(STORAGE_KEYS.SCHEDULE_CONFIG, JSON.stringify(config));
}

export function getScheduleConfig(): ScheduleConfig {
    if (typeof window === 'undefined') return DEFAULT_CONFIG;
    const stored = localStorage.getItem(STORAGE_KEYS.SCHEDULE_CONFIG);
    if (!stored) return DEFAULT_CONFIG;
    try {
        return { ...DEFAULT_CONFIG, ...JSON.parse(stored) };
    } catch {
        return DEFAULT_CONFIG;
    }
}

// ---- Notification Log ----

export function addNotificationLog(entry: NotificationLogEntry): void {
    if (typeof window === 'undefined') return;
    const logs = getNotificationLogs();
    logs.unshift(entry);
    // 最新50件まで保持
    const trimmed = logs.slice(0, 50);
    localStorage.setItem(STORAGE_KEYS.NOTIFICATION_LOG, JSON.stringify(trimmed));
}

export function getNotificationLogs(): NotificationLogEntry[] {
    if (typeof window === 'undefined') return [];
    const stored = localStorage.getItem(STORAGE_KEYS.NOTIFICATION_LOG);
    if (!stored) return [];
    try {
        return JSON.parse(stored);
    } catch {
        return [];
    }
}

export function clearNotificationLogs(): void {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(STORAGE_KEYS.NOTIFICATION_LOG);
}
