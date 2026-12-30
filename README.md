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

抽選項目や設定値はサーバーへ送らず、LocalStorageまたはIndexedDBに保存します。  
Google FontsとBootstrapのスタイルシートは外部から読み込みます。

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
  
## 使用アセット

| 素材名 | ソース |
| --- | --- |
| gotcha_back.png | ChatGPT |
| gotcha_n.png | ChatGPT |
| gotcha_r.png | ChatGPT |
| gotcha_sr.png | ChatGPT |
| gotcha_ur.png | ChatGPT |
| header-icon.png | 自作 |
| panel_close.png | GoogleFonts |
| panel_open.png | GoogleFonts |
| race-house.png | [AdobeStock](https://stock.adobe.com/jp/images/%E3%83%89%E3%83%83%E3%83%88%E7%B5%B5%E3%81%AE%E9%A6%AC%E3%80%81%E7%B5%B5%E6%96%87%E5%AD%97%E3%80%81%E3%83%94%E3%82%AF%E3%82%BB%E3%83%AB%E3%80%81%E3%83%99%E3%82%AF%E3%82%BF%E3%83%BC%E3%80%81%E3%82%A2%E3%82%A4%E3%82%B3%E3%83%B3%E3%80%81%E3%82%A4%E3%83%A9%E3%82%B9%E3%83%88%E3%80%81%E9%80%8F%E9%81%8E%E8%83%8C%E6%99%AF/1752207577) を参考に自作|
| settings.png | GoogleFonts |
| volume_off.png | GoogleFonts |
| volume_up.png | GoogleFonts |
| キュイン.mp4 | [ニコニコモンズ](https://commons.nicovideo.jp/works/nc432552) を必要秒数のみ切り取り |
| ファンファーレ.mp3 | [ニコニコモンズ](https://commons.nicovideo.jp/works/nc248827) |
| 花火大会.mp3 | [効果音ラボ](https://soundeffect-lab.info/sound/environment/) |
| 競馬のレーススタート.mp3 | [効果音ラボ](https://soundeffect-lab.info/sound/various/various3.html) |
| 教会の鐘2.mp3 | [効果音ラボ](https://soundeffect-lab.info/sound/anime/) |
| 馬が走る.mp3 | [効果音ラボ](https://soundeffect-lab.info/sound/animal/) |
