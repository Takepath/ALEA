# ALEA

ALEA は、ブラウザー上で使える抽選アプリです。様々な抽選演出を提供します。

公開サイト: <https://alea-xi.vercel.app/>

## 機能

- ルーレット、レース、ガチャ、おみくじでは、設定した項目から抽選します。
- ビンゴは1から500までのユーザーが設定した番号を重複なしで抽選します。
- ルーレットとビンゴはCanvas 2Dで演出を描画し、レースはPixiJSで描画します。
- ガチャでは項目ごとの画像を設定できます。画像はブラウザーのIndexedDBに保存します。
- ライト・ダークテーマ、サイドバー幅、抽選項目などの設定をブラウザーに保存します。
- 抽選結果はWeb Crypto APIを使って決め、シャッフルにはFisher–Yates法を使います。

抽選項目や設定値はサーバーへ送らず、LocalStorageまたはIndexedDBに保存します。Google FontsとBootstrapのスタイルシートは外部から読み込みます。

## 技術構成

- React、TypeScript、Vite
- React Router
- Jotai
- Tailwind CSS 4、CSS
- Canvas 2D、PixiJS
- Web Crypto API
- Vercel

## 開発

Node.js 24.13.1 以降の 24.x を使用します。

```bash
npm install
npm run dev
```

利用できるコマンド:

| コマンド | 用途 |
| --- | --- |
| `npm run dev` | 開発サーバーを起動 |
| `npm run build` | TypeScriptの確認と本番ビルド |
| `npm run lint` | Oxlintを実行 |
| `npm run preview` | 本番ビルドをローカルでプレビュー |

## 主なディレクトリ

```text
src/
├── app/
│   ├── Component/  # 設定UI、Canvas、共通UI
│   ├── Layout/     # ヘッダー、サイドバー、ルーティング
│   ├── Pages/      # 各抽選ページと設定画面
│   ├── Store/      # 抽選方式の定義、Jotai Atom、保存処理
│   └── Util/       # 抽選処理、Canvas描画、IndexedDB処理
└── assets/         # 画像、音声、ニュースデータ
```

## 抽選方式を追加するとき

`src/app/Store/lotteryConfig.ts` に抽選方式のID、表示名、遅延読み込みするページ、必要な設定コンポーネントを登録します。サイドバー、ルート、項目の初期データはこの定義から生成します。

共通項目を使わない抽選方式では専用設定コンポーネントを登録し、`usesCommonItems` を `false` にします。既存の抽選方式のIDとURLは変更しないでください。

## Vercel

`vercel.json` にReact Router向けのrewriteとHTTPセキュリティヘッダーを定義しています。
