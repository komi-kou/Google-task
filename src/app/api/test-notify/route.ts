import { NextResponse } from 'next/server';
import { sendChatWorkMessage, testChatWorkConnection } from '@/lib/chatwork';

/**
 * ChatWork通知テスト送信エンドポイント
 */
export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { token, roomId, testType } = body;

        if (!token || !roomId) {
            return NextResponse.json(
                { error: 'API TokenとRoom IDを入力してください' },
                { status: 400 }
            );
        }

        if (testType === 'connection') {
            // 接続テストのみ
            const result = await testChatWorkConnection(token);
            return NextResponse.json(result);
        }

        // テストメッセージ送信
        const testMessage = `[info][title]🛡️ Google Ads Optimization Guardian - テスト通知[/title]
ChatWork連携のテスト通知です。
この通知が届いていれば、設定は正常に完了しています！

■ 設定済みの機能:
✅ キーワード・検索語句調整の通知
✅ 広告文（RSA）ブラッシュアップの通知
✅ セグメント分析の通知

通知は設定した曜日・周期に自動で送信されます。[/info]`;

        const result = await sendChatWorkMessage(
            { apiToken: token, roomId },
            testMessage
        );

        return NextResponse.json(result);
    } catch (error) {
        return NextResponse.json(
            { error: `リクエスト処理エラー: ${error instanceof Error ? error.message : String(error)}` },
            { status: 500 }
        );
    }
}
