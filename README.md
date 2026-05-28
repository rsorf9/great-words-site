# 世界の偉人の言葉

朝の気分、テーマ、朝の状態から世界の偉人の言葉を探せる静的Webサイトです。

## 構成

- `index.html`: サイト本体
- `styles.css`: デザインとレスポンシブ表示
- `app.js`: 検索、GAS/CSV読み込み、お気に入り、共有、地球アニメーション
- `app-config.js`: GAS WebアプリURL設定
- `data/quotes.csv`: CSVフォールバック用データ
- `gas/Code.gs`: Google Apps Script用コード
- `docs/`: カテゴリ設計、表示ルール、GAS接続手順

## GAS接続

Apps ScriptをWebアプリとしてデプロイし、発行されたURLを `app-config.js` に設定します。

```js
window.GREAT_WORDS_CONFIG = {
  gasWebAppUrl: "https://script.google.com/macros/s/xxxxx/exec",
  csvFallbackUrl: "./data/quotes.csv",
};
```

未設定または接続失敗時は `data/quotes.csv` を表示します。
