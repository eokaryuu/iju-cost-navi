# 海外移住コスト比較ツール

家族構成・ライフスタイル別に海外移住の生活費と資産推移をシミュレーションする無料ツール。

## 🚀 一番カンタンな公開方法（Vercel・無料）

### 方法A：GitHubを使う（おすすめ・更新がラク）

1. **GitHubにアカウントを作る**（無料）→ https://github.com
2. 新しいリポジトリ（置き場）を作る（「New repository」→名前を入れて作成）
3. このフォルダ（moveworth-app）の中身を全部アップロード
   - GitHubの画面に、ファイルをドラッグ&ドロップでもOK
4. **Vercelにアカウントを作る**（無料）→ https://vercel.com
   - 「Continue with GitHub」でGitHubと連携すると一瞬
5. Vercelで「Add New → Project」→さっき作ったリポジトリを選ぶ
6. 設定はそのまま「Deploy」を押すだけ
7. 1〜2分待つと `https://○○○.vercel.app` というURLが完成！

→ このURLをThreadsに貼ればOK。

### 方法B：パソコンから直接（GitHub不要）

パソコンにNode.jsが入っている場合：

```bash
# このフォルダで
npm install          # 必要な部品をインストール
npm run dev          # 自分のパソコンで動作確認（http://localhost:5173）
npm run build        # 公開用ファイルを作成（distフォルダができる）
```

そのあと：
- Vercel CLIを使う：`npx vercel` を実行して指示に従う
- または Netlify（https://app.netlify.com/drop）に `dist` フォルダをドラッグ&ドロップ

## 📁 ファイル構成

```
moveworth-app/
├── index.html          ← ページの土台（タイトル・SNS表示設定）
├── package.json        ← 必要な部品のリスト
├── vite.config.js      ← ビルド設定
└── src/
    ├── main.jsx        ← 起動ファイル
    └── App.jsx         ← ツール本体（ここを編集すれば中身が変わる）
```

## ✏️ よくある編集

### note記事のリンクを繋ぐ
`src/App.jsx` 内の「完全ガイド（準備中）」ボタンを探して：

```jsx
onClick={()=>{}}
```
↓ こう変える（URLは自分のnote記事に）
```jsx
onClick={()=>window.open("https://note.com/あなたの記事URL")}
```

### サイト名・SNSプレビューを変える
`index.html` の `<title>` と `og:title` を編集。

## ⚠️ 注意
- 数値は2025〜2026年の公開データに基づく概算です
- 正確な税額・移住判断は専門家にご相談ください
