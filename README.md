# Word

ブラウザー上で動作する、Word風の日本語文書エディターです。HTML・CSS・JavaScriptを分離し、JavaScriptは機能ごとのES Modulesとして管理しています。ビルド工程なしでGitHub Pagesに公開できます。

## ファイル構成

- `index.html` — 画面構造と各アセットの読み込み
- `css/style.css` — デザインとレイアウト
- `js/app.js` — アプリケーション初期化
- `js/editor.js` — 本文編集・書式・挿入操作
- `js/storage.js` — ブラウザー内への保存・復元
- `js/toolbar.js` — ツールバー、表示倍率、印刷、ダウンロード

## 機能

- リッチテキスト編集（見出し、太字、斜体、下線、配置、リスト）
- リンク・日付・区切り線の挿入
- ブラウザーのローカルストレージへの自動保存
- DOCX（Microsoft Word形式）の読み込み・書き出し\n- HTMLダウンロード、印刷／PDF保存
- 表示倍率、集中モード

## GitHub Pages

既存のGitHub Pages設定をそのまま利用できます。ルートの `index.html` がCSSとJavaScriptモジュールを読み込みます。GitHub Pages上のES Modules読み込みには `type="module"` を使用しています。

## 注意

このプロジェクトはWord風の独立したWebエディターです。Microsoft Wordそのものではなく、Microsoft 365との連携や.docx完全互換は提供しません。DOCXの読み書きはブラウザー内の変換ライブラリを使用するため、一部の高度なレイアウト・変更履歴・特殊書式は完全には再現されない場合があります。文書データは利用中のブラウザー内に保存されます。
