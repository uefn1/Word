# Word

ブラウザー上で動作する、Word風の日本語文書エディターです。HTML・CSS・JavaScriptを別ファイルに分離した静的サイトで、ビルド工程なしでGitHub Pagesに公開できます。

## ファイル構成

- `index.html` — 画面構造
- `css/style.css` — デザインとレイアウト
- `js/app.js` — 編集機能と自動保存

## 機能

- リッチテキスト編集（見出し、太字、斜体、下線、配置、リスト）
- リンク・日付・区切り線の挿入
- ブラウザーのローカルストレージへの自動保存
- HTMLダウンロード、印刷／PDF保存
- 表示倍率、集中モード

## GitHub Pages

既存のGitHub Pages設定をそのまま利用できます。ルートの `index.html` が `css/style.css` と `js/app.js` を読み込みます。

## 注意

このプロジェクトはWord風の独立したWebエディターです。Microsoft Wordそのものではなく、Microsoft 365との連携や.docx完全互換は提供しません。文書データは利用中のブラウザー内に保存されます。
