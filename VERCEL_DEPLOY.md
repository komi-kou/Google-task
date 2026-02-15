# Vercelデプロイ・運用ガイド

Google Ads Optimization GuardianをVercelで運用し、通知を永続化するための手順です。

## 1. GitHubへのプッシュ
現在のコードをGitHubリポジトリにプッシュします。

## 2. Vercelプロジェクトの作成
Vercelダッシュボードから「Add New Project」を選択し、GitHubリポジトリをインポートします。
Framework Presetは「Next.js」が自動選択されます。

## 3. 環境変数の設定（重要）
デプロイ前に、以下の環境変数をVercelのプロジェクト設定（Settings > Environment Variables）に追加してください。これが設定されていない場合、Cron通知は動作しません。

| 変数名 | 値の例 | 説明 |
|--------|--------|------|
| `CHATWORK_API_TOKEN` | `c1a2b3...` | ChatWorkのAPIトークン |
| `CHATWORK_ROOM_ID` | `123456789` | 通知先のグループチャットID（URL末尾の数字） |
| `CRON_SECRET` | （自動生成） | **手動設定は不要です**。Vercelがデプロイ時に自動的に追加・管理します。 |

### CRON_SECRETについて
`CRON_SECRET` はVercel側が自動的に生成・管理するセキュリティ用の鍵です。
**ユーザー側で設定・変更は不要です。**
環境変数の一覧に追加する必要もありませんし、追加画面で見かけても空欄やデフォルトのままで問題ありません。

> [!TIP]
> **通知を永続化するポイント**:
> 一度Vercelに環境変数を設定すれば、サーバーが再起動しても設定は保持され、毎日自動的にCronが実行されます。ブラウザのlocalStorage（設定画面での保存）はあくまで「ブラウザでの確認・テスト用」であり、本番のCron通知はこのVercel環境変数を参照します。

## 4. Cron Jobの確認
デプロイ完了後、Vercelダッシュボードの「Cron Jobs」タブを確認してください。
`api/cron` が「Scheduled」ステータスになっていれば成功です。
毎日 日本時間 9:00 に自動実行されます。
