import { NextResponse } from 'next/server';

/**
 * 設定情報のAPIエンドポイント
 * 環境変数の設定状態を確認
 */
export async function GET() {
    const hasToken = !!process.env.CHATWORK_API_TOKEN;
    const hasRoomId = !!process.env.CHATWORK_ROOM_ID;
    const hasCronSecret = !!process.env.CRON_SECRET;

    return NextResponse.json({
        chatwork: {
            tokenConfigured: hasToken,
            roomIdConfigured: hasRoomId,
        },
        cron: {
            secretConfigured: hasCronSecret,
        },
        environment: process.env.NODE_ENV,
        scheduleDefaults: {
            keywordDays: process.env.KEYWORD_DAYS || '[2, 5]',
            segmentDay: process.env.SEGMENT_DAY || '3',
            targetCPA: process.env.TARGET_CPA || '10000',
            adCopyStartDate: process.env.ADCOPY_START_DATE || new Date().toISOString().split('T')[0],
        },
    });
}
