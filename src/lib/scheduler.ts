/**
 * こみや式運用ナレッジ - スケジューラーロジック
 * 
 * ① キーワード・検索語句調整（2週間に2回）
 * ② 広告文（RSA）ブラッシュアップ（2週間に1回）
 * ③ セグメント分析（週1回）
 */

export type TaskType = 'keyword' | 'adcopy' | 'segment';

export interface ScheduleConfig {
  // キーワード調整: 2週間のうち通知する曜日（0=日, 1=月, ... 6=土）
  keywordDays: number[];
  // 広告文変更: 2週間に1回のチェック（基準日からの周期）
  adCopyStartDate: string; // ISO date string
  // セグメント分析: 分析対象 ('region' | 'age' | 'time')
  segmentTargets: ('region' | 'age' | 'time')[];
  // セグメント分析: 通知する曜日
  segmentDay: number;
  // 目標CPA（円）
  targetCPA: number;
  // 通知時間 (JST hour, 0-23)
  notifyHour: number;
}

export interface ScheduledTask {
  type: TaskType;
  title: string;
  message: string;
  icon: string;
}

export const DEFAULT_CONFIG: ScheduleConfig = {
  keywordDays: [2, 5], // 火曜・金曜
  adCopyStartDate: new Date().toISOString().split('T')[0],
  segmentDay: 3, // 水曜
  segmentTargets: ['region', 'age', 'time'],
  targetCPA: 10000,
  notifyHour: 9,
};

const DAY_NAMES = ['日', '月', '火', '水', '木', '金', '土'];

export function getDayName(day: number): string {
  return DAY_NAMES[day] || '';
}

/**
 * 今日実行すべきタスクを返す
 */
export function getTodayTasks(config: ScheduleConfig, today: Date = new Date()): ScheduledTask[] {
  const tasks: ScheduledTask[] = [];
  const dayOfWeek = today.getDay();

  // ① キーワード調整（指定した曜日に実行）
  if (config.keywordDays.includes(dayOfWeek)) {
    const threshold = Math.round(config.targetCPA * 1.2);
    tasks.push({
      type: 'keyword',
      title: '🔍 キーワード・検索語句の調整日です',
      message: buildKeywordMessage(config.targetCPA, threshold),
      icon: '🔍',
    });
  }

  // ② 広告文RSA（2週間に1回 = 基準日から14日ごと）
  const startDate = new Date(config.adCopyStartDate);
  const diffDays = Math.floor((today.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays >= 0 && diffDays % 14 === 0) {
    tasks.push({
      type: 'adcopy',
      title: '✏️ 広告文（RSA）ブラッシュアップの日です',
      message: buildAdCopyMessage(),
      icon: '✏️',
    });
  }

  // ③ セグメント分析（指定曜日に実行）
  if (dayOfWeek === config.segmentDay) {
    tasks.push({
      type: 'segment',
      title: '📊 セグメント分析の確認日です',
      message: buildSegmentMessage(config.segmentTargets || ['region', 'age', 'time']),
      icon: '📊',
    });
  }

  return tasks;
}

/**
 * 次のタスク実行予定日を各タイプごとに返す
 */
export function getNextScheduledDates(config: ScheduleConfig, from: Date = new Date()): Record<TaskType, Date> {
  const result: Record<TaskType, Date> = {
    keyword: getNextKeywordDate(config, from),
    adcopy: getNextAdCopyDate(config, from),
    segment: getNextSegmentDate(config, from),
  };
  return result;
}

function getNextKeywordDate(config: ScheduleConfig, from: Date): Date {
  const d = new Date(from);
  for (let i = 0; i <= 14; i++) {
    const check = new Date(d);
    check.setDate(d.getDate() + i);
    if (config.keywordDays.includes(check.getDay()) && i > 0) {
      return check;
    }
  }
  // fallback
  const fallback = new Date(d);
  fallback.setDate(d.getDate() + 7);
  return fallback;
}

function getNextAdCopyDate(config: ScheduleConfig, from: Date): Date {
  const start = new Date(config.adCopyStartDate);
  const diffMs = from.getTime() - start.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  const nextCycle = Math.ceil((diffDays + 1) / 14) * 14;
  const next = new Date(start);
  next.setDate(start.getDate() + nextCycle);
  return next;
}

function getNextSegmentDate(config: ScheduleConfig, from: Date): Date {
  const d = new Date(from);
  for (let i = 1; i <= 7; i++) {
    const check = new Date(d);
    check.setDate(d.getDate() + i);
    if (check.getDay() === config.segmentDay) {
      return check;
    }
  }
  const fallback = new Date(d);
  fallback.setDate(d.getDate() + 7);
  return fallback;
}

function buildKeywordMessage(targetCPA: number, threshold: number): string {
  return `[info][title]🔍 キーワード・検索語句の調整日[/title]
【こみや式ナレッジ】キーワード最適化チェック

■ 確認事項:
1. 目標CPA ¥${targetCPA.toLocaleString()} の120%（¥${threshold.toLocaleString()}）を超えているキーワードを特定
2. 検索語句レポートを確認し、無駄なクリックが発生していないかチェック

■ アクション候補:
・マッチタイプの変更（インテントマッチ → フレーズ一致）
・成果の悪いキーワードの一時停止
・除外キーワードの追加（「求人」「バイト」「開業」等）
・行動につながるキーワードへの入札強化

■ ポイント:
「行動につながる言葉」が入っているキーワードを優先。
例: 「○○ 見積もり」「○○ おすすめ」「○○ 料金」[/info]`;
}

function buildAdCopyMessage(): string {
  return `[info][title]✏️ 広告文（RSA）ブラッシュアップの日[/title]
【こみや式ナレッジ】広告文の最適化チェック

■ 確認事項:
1. 過去2週間の広告文パフォーマンスを確認
2. 見出し（最大15個）・説明文（最大4個）の組み合わせ効果を分析

■ 改善チェックリスト:
□ キーワード含有率: 見出しに主要KWが含まれているか？
□ 数字の活用: 具体的な数値（価格・実績・割引率）を使っているか？
□ CTA整合性: 行動喚起が明確か？（「今すぐ相談」「無料見積」等）
□ ベネフィット訴求: 「何が得られるか」を伝えているか？
□ 差別化ポイント: 競合との違いを明示しているか？

■ 効果的な見出しパターン:
・価格訴求: 【初回50%OFF】
・地域訴求: ○○駅3分｜当日予約OK
・悩み訴求: その△△、根本から改善[/info]`;
}

function buildSegmentMessage(targets: ('region' | 'age' | 'time')[]): string {
  const parts = [];

  if (targets.includes('region')) {
    parts.push('1. 【地域】コンバージョンが集中しているエリアはどこか？');
  }
  if (targets.includes('age')) {
    parts.push('2. 【年齢層】特定の年齢層に成果が偏っていないか？');
  }
  if (targets.includes('time')) {
    parts.push('3. 【時間帯】CVが多い時間帯・曜日はどこか？');
  }

  if (parts.length === 0) {
    parts.push('・分析対象が選択されていません。設定を確認してください。');
  }

  return `[info][title]📊 セグメント分析の確認日[/title]
【こみや式ナレッジ】セグメント別パフォーマンス分析

■ 確認すべきセグメント:
\${parts.join('\\n')}

■ アクション候補:
\${targets.includes('region') ? '・成果の良い地域 → 入札価格調整比を引き上げ（+20%〜+50%）\\n・成果の悪い地域 → 入札価格調整比を引き下げ（-30%〜-50%）' : ''}
\${targets.includes('age') ? '・CVの多い年齢層 → 予算配分を強化' : ''}
\${targets.includes('time') ? '・CVの少ない時間帯 → 配信を抑制' : ''}

■ ポイント:
データの偏りを確認し、入札価格調整比の変更を検討しましょう。
少なくとも30件以上のクリックデータがある状態で判断することが重要です。[/info]`;
}

/**
 * 14日間のカレンダーデータを生成
 */
export interface CalendarDay {
  date: Date;
  tasks: TaskType[];
  isToday: boolean;
}

export function generate14DayCalendar(config: ScheduleConfig, from: Date = new Date()): CalendarDay[] {
  const days: CalendarDay[] = [];
  const today = new Date(from);
  today.setHours(0, 0, 0, 0);

  for (let i = 0; i < 14; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    const tasks: TaskType[] = [];

    if (config.keywordDays.includes(d.getDay())) {
      tasks.push('keyword');
    }

    const startDate = new Date(config.adCopyStartDate);
    const diffDays = Math.floor((d.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
    if (diffDays >= 0 && diffDays % 14 === 0) {
      tasks.push('adcopy');
    }

    if (d.getDay() === config.segmentDay) {
      tasks.push('segment');
    }

    days.push({
      date: d,
      tasks,
      isToday: i === 0,
    });
  }

  return days;
}
