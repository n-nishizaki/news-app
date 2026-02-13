# NewsGraph - パーソナライズドニュースアプリ

自己理解と目標を基に、情報ギャップを検出し、検索軸を動的に更新しながら有用なニュースを届けるWebアプリ。

## 技術スタック

- **フロントエンド**: React (Vite)
- **バックエンド**: Cloudflare Pages Functions
- **データベース**: Cloudflare KV
- **API**: Claude API (ナレッジグラフ生成・クエリ生成・記事分類), NewsAPI
- **グラフ可視化**: Cytoscape.js

## セットアップ

### 前提条件

- Node.js 18+
- [Claude API Key](https://console.anthropic.com/)
- [NewsAPI Key](https://newsapi.org/)
- Cloudflare アカウント (デプロイ時)

### ローカル開発

```bash
# 依存パッケージのインストール
npm install

# 環境変数の設定
cp .env.example .dev.vars
# .dev.vars を編集して API キーを設定

# フロントエンド開発サーバー起動 (port 5173)
npm run dev

# バックエンド (Cloudflare Pages) 開発サーバー起動 (port 8788)
npx wrangler pages dev dist --kv NEWS_KV
```

開発時は Vite の proxy 設定により `/api/*` リクエストが `localhost:8788` に転送されます。

### ビルド

```bash
npm run build
```

### デプロイ (Cloudflare Pages)

1. Cloudflare Dashboard で KV Namespace を作成
2. `wrangler.toml` の `id` を KV Namespace ID に書き換え
3. シークレットを設定:
   ```bash
   wrangler secret put CLAUDE_API_KEY
   wrangler secret put NEWS_API_KEY
   ```
4. デプロイ:
   ```bash
   wrangler pages deploy dist
   ```

## ディレクトリ構成

```
news-app/
├── functions/api/          # Cloudflare Pages Functions (バックエンド)
│   ├── knowledge-graph.js  # ナレッジグラフ生成 API
│   ├── queries.js          # 検索クエリ生成 API
│   ├── news.js             # ニュース取得・分類 API
│   └── refresh.js          # 一括更新 API
├── src/
│   ├── components/         # 再利用可能なUIコンポーネント
│   │   ├── ArticleCard.*   # ニュース記事カード
│   │   ├── FilterBar.*     # フィルタバー
│   │   ├── KnowledgeGraph.* # グラフ可視化 (Cytoscape.js)
│   │   ├── Layout.*        # アプリレイアウト・ナビゲーション
│   │   └── LoadingSpinner.* # ローディング表示
│   ├── hooks/              # カスタムフック
│   │   ├── useStorage.js   # localStorage 永続化フック
│   │   └── useTheme.jsx    # ダークモード管理
│   ├── pages/              # ページコンポーネント
│   │   ├── SetupPage.*     # 初期設定画面
│   │   ├── FeedPage.*      # ニュースフィード画面
│   │   ├── ReportPage.*    # 探索軸レポート画面
│   │   └── SettingsPage.*  # 設定画面
│   ├── styles/
│   │   └── global.css      # グローバルスタイル・CSS変数
│   ├── utils/
│   │   ├── api.js          # API クライアント
│   │   └── constants.js    # 定数定義
│   ├── App.jsx             # ルーティング
│   └── main.jsx            # エントリーポイント
├── wrangler.toml           # Cloudflare 設定
└── vite.config.js          # Vite 設定
```

## 機能

1. **初期設定**: 現在地・理想・探索方針・除外トピックを入力
2. **ナレッジグラフ生成**: Claude API で現在地→理想の知識マップを自動生成
3. **クエリ自動生成**: グラフから検索クエリを自動生成（既知30%/隣接40%/ブリッジ20%/セレンディピティ10%）
4. **ニュース取得・分類**: NewsAPI で記事取得後、Claude API で新規性・抽象度・時間軸・関連性を分類
5. **構造化フィード**: セクション別の記事表示、フィルタ機能、フィードバックボタン
6. **探索軸レポート**: ナレッジグラフ可視化、クエリ一覧、フィードバック統計
7. **ダークモード**: システム設定連動のダーク/ライトテーマ切替
