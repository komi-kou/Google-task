import { NextResponse } from 'next/server';
import { sendChatWorkMessage } from '@/lib/chatwork';
import { getTodayTasks, DEFAULT_CONFIG, type ScheduleConfig } from '@/lib/scheduler';

/**
 * Vercel Cron Job エンドポイント
 * 毎日JST 9:00（UTC 0:00）に実行
 * 環境変数から設定を読み取り、当日タスクがあればChatWork通知
 */
export async function GET(request: Request) {
    // Vercel Cron認証チェック
    const authHeader = request.headers.get('authorization');
    if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
        // 開発環境では認証スキップ
        if (process.env.NODE_ENV === 'production') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }
    }

    const apiToken = process.env.CHATWORK_API_TOKEN;
    const roomId = process.env.CHATWORK_ROOM_ID;

    if (!apiToken || !roomId) {
        return NextResponse.json(
            {
                error: '環境変数が未設定です',
                required: ['CHATWORK_API_TOKEN', 'CHATWORK_ROOM_ID'],
                hint: 'Vercelのプロジェクト設定 > Environment Variables に設定してください',
            },
            { status: 500 }
        );
    }

    // 環境変数からスケジュール設定を読み取り
    const config: ScheduleConfig = {
        keywordDays: process.env.KEYWORD_DAYS
            ? JSON.parse(process.env.KEYWORD_DAYS)
            : DEFAULT_CONFIG.keywordDays,
        adCopyStartDate: process.env.ADCOPY_START_DATE || DEFAULT_CONFIG.adCopyStartDate,
        segmentDay: process.env.SEGMENT_DAY
            ? parseInt(process.env.SEGMENT_DAY, 10)
            : DEFAULT_CONFIG.segmentDay,
        segmentTargets: DEFAULT_CONFIG.segmentTargets, // 環境変数での設定は省略（デフォルト使用）
        targetCPA: process.env.TARGET_CPA
            ? parseInt(process.env.TARGET_CPA, 10)
            : DEFAULT_CONFIG.targetCPA,
        notifyHour: DEFAULT_CONFIG.notifyHour,
    };

    // JST における今日の日付を取得
    const now = new Date();
    const jstOffset = 9 * 60; // JST = UTC+9
    const jstDate = new Date(now.getTime() + jstOffset * 60 * 1000);

    const tasks = getTodayTasks(config, jstDate);

    if (tasks.length === 0) {
        return NextResponse.json({
            message: '本日の通知タスクはありません',
            date: jstDate.toISOString().split('T')[0],
            nextCheck: '明日再チェックします',
        });
    }

    // 各タスクの通知を送信
    const results = [];
    for (const task of tasks) {
        const result = await sendChatWorkMessage(
            { apiToken, roomId },
            task.message
        );
        results.push({
            taskType: task.type,
            title: task.title,
            ...result,
        });
    }

    const allSuccess = results.every((r) => r.success);

    return NextResponse.json({
        date: jstDate.toISOString().split('T')[0],
        tasksProcessed: tasks.length,
        allSuccess,
        results,
    });
}
