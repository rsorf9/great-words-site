# GAS接続手順

## 1. スプレッドシートを作る
`data/quotes.csv` の1行目をヘッダーとして、Googleスプレッドシートに貼り付ける。シート名は `quotes` にする。

必須列:
`id`, `quote`, `author`, `field`, `theme`, `mood`, `morning`, `tone`, `scene`, `display`, `explanation`, `source`, `related_ids`, `profile`

複数タグは `挑戦|希望` のように `|` 区切りで入力する。

## 2. Apps Scriptを作る
スプレッドシートから「拡張機能 > Apps Script」を開き、`gas/Code.gs` の内容を貼り付ける。

別プロジェクトのApps Scriptから接続する場合は、スクリプトプロパティに以下を設定する。

- キー: `SPREADSHEET_ID`
- 値: スプレッドシートURL内のID

## 3. Webアプリとしてデプロイ
Apps Scriptの「デプロイ > 新しいデプロイ」からWebアプリを選ぶ。

- 実行ユーザー: 自分
- アクセスできるユーザー: 全員

デプロイ後に発行されるWebアプリURLをコピーする。

## 4. サイトへURLを設定
`app-config.js` の `gasWebAppUrl` にWebアプリURLを入れる。

```js
window.GREAT_WORDS_CONFIG = {
  gasWebAppUrl: "https://script.google.com/macros/s/xxxxx/exec",
  csvFallbackUrl: "./data/quotes.csv",
};
```

GAS接続に成功すると、検索セクションに「GASから○件を読み込みました。」と表示される。接続に失敗した場合はCSVに自動フォールバックする。
