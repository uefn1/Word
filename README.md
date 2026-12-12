# Word

ブラウザー上で動作する、Microsoft Word風の日本語文書エディターです。静的HTML/CSS/JavaScriptのみで構成しており、ビルド工程なしでGitHub Pagesに公開できます。

## 機能
- リッチテキスト編集（見出し、太字、斜体、下線、配置、リスト）
- リンク・日付・区切り線の挿入
- ブラウザーのローカルストレージへの自動保存
- HTMLダウンロード、印刷／PDF保存
- 表示倍率、集中モード

## GitHub Pagesで公開
1. GitHubリポジトリの **Settings → Pages** を開きます。
2. Build and deployment の Source を **GitHub Actions** に設定します。
3. `main` ブランチへ push すると、ワークフローが自動でデプロイします。
4. Actions の「Deploy to GitHub Pages」が成功したら、Settings → Pages に表示されるURLでアクセスできます。

## 注意
このプロジェクトはWord風の独立したWebエディターです。Microsoft Wordそのものではなく、Microsoft 365との連携や.docx完全互換は提供しません。文書データは利用中のブラウザー内に保存されます。
