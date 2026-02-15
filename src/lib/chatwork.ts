/**
 * ChatWork API v2 連携モジュール
 */

const CHATWORK_API_BASE = 'https://api.chatwork.com/v2';

export interface ChatWorkConfig {
    apiToken: string;
    roomId: string;
}

export interface ChatWorkResponse {
    success: boolean;
    messageId?: string;
    error?: string;
}

/**
 * ChatWorkにメッセージを送信
 */
export async function sendChatWorkMessage(
    config: ChatWorkConfig,
    body: string
): Promise<ChatWorkResponse> {
    if (!config.apiToken || !config.roomId) {
        return {
            success: false,
            error: 'ChatWork API TokenまたはRoom IDが設定されていません',
        };
    }

    try {
        const response = await fetch(
            `${CHATWORK_API_BASE}/rooms/${config.roomId}/messages`,
            {
                method: 'POST',
                headers: {
                    'X-ChatWorkToken': config.apiToken,
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
                body: new URLSearchParams({ body, self_unread: '1' }),
            }
        );

        if (!response.ok) {
            const errorText = await response.text();
            return {
                success: false,
                error: `ChatWork API Error (${response.status}): ${errorText}`,
            };
        }

        const data = await response.json();
        return {
            success: true,
            messageId: data.message_id?.toString(),
        };
    } catch (error) {
        return {
            success: false,
            error: `通信エラー: ${error instanceof Error ? error.message : String(error)}`,
        };
    }
}

/**
 * ChatWork接続テスト（自分の情報を取得）
 */
export async function testChatWorkConnection(apiToken: string): Promise<ChatWorkResponse> {
    try {
        const response = await fetch(`${CHATWORK_API_BASE}/me`, {
            headers: {
                'X-ChatWorkToken': apiToken,
            },
        });

        if (!response.ok) {
            return {
                success: false,
                error: `認証エラー (${response.status}): APIトークンを確認してください`,
            };
        }

        return { success: true };
    } catch (error) {
        return {
            success: false,
            error: `通信エラー: ${error instanceof Error ? error.message : String(error)}`,
        };
    }
}
