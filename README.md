# ピカソの卵杯 〜KQC2026〜 リアルタイム得点同期システム（Vercel＋Upstash Redis）

スマホから操作して、PCに接続したテレビ画面へリアルタイムに得点を投影するためのWebアプリ一式です。
外部npmパッケージを一切使わないゼロ依存設計のため、GitHubに上げてVercelでデプロイするだけで動作します。

## ファイル構成
- `index.html` : スマホ操作用コンソール（1R入力・2R・Final・スプシ連携）
- `tv.html` : PC→テレビ投影専用画面（編集機能なし・1.5秒ごとに自動同期）
- `api/state.js` : Vercel Serverless Function（Upstash Redisとの同期API）

## デプロイ手順
1. このフォルダの中身をGitHubの新しいリポジトリにアップロードします。
2. Vercelでそのリポジトリを選択し、「Deploy」をクリックします（Framework Presetは `Other` のままでOK）。
3. デプロイ完了後、Vercelのプロジェクト画面から「Storage」→「Create Database」→「Upstash Redis（無料枠）」を作成し、このプロジェクトにConnectします。
4. Vercelの「Deployments」から最新のデプロイを「Redeploy」すると環境変数が反映され、同期が開始されます。

## 本番の使い方
- **スマホ**: `https://あなたのURL/` を開いて操作します。
- **PC（テレビ投影）**: `https://あなたのURL/tv.html` を開き、右下の「⛶ 全画面」を押します。
