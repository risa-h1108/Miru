//[ログイン・新規登録]フォームの入力フィールドの型定義
export type AuthFormValues = {
  email: string;
  password: string;
};

//お問い合わせフォームの入力フィールドの型定義
export type ContactFormValues = {
  name: string;
  email: string;
  category: string;
  contents: string;
};

//お問い合わせ種別の型定義
// value：プログラムが使う名前(英語。メールの分類や、データの保存に使う)
// label：画面に出す名前(日本語)
export type Category = { value: string; label: string };

//行動選択、理由選択画面にある選択肢カードの型
export type Cards = { id: string; label: string; icon: string };

//TabListで使用する型
export type TabCards = { id: string; label: string; icon: string; url: string };

//result専用の型定義、「良かった/普通/後悔」の3択から選択できるリスト
export type Result = "good" | "neutral" | "regret";

//「良かった/普通/後悔」の3択ボタンを表示させるために必要なデータの型
export type ResultButton = {
  id: Result; //既存のResult型を利用
  label: string;
  icon: string;
  bgBase: string; //未選択時の背景色
  bgSelected: string; //選択時の背景色
  borderColor: string; //枠線の色
  iconColor: string; //アイコンの色
};

//1件分の選択後の記録データの型
export type SaveRecord = {
  selectedAction: string;
  selectedDecision: boolean | null;
  selectedReasons: string[];
  recordedAt: string; //記録が作成された日時（ISO文字列）
  selectedResult: Result | null;
  memo: string;
};

//理由ごとのアドバイス文、1件分の型
export type Advice = {
  reason: string;
  advice: string;
};

//supabaseで管理する未振り返り記録の型
export type SupabaseUnfinishedRecord = {
  decisionId: number;
  selectedAction: string;
  selectedDecision: boolean | null;
  selectedReasons: string[];
  recordedAt: string;
};
