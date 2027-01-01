# 箱根駅伝2027 選手名鑑・観戦ガイド

第103回箱根駅伝の選手検索・大学別名鑑・比較ができる非公式サイト。
2027年1月1日時点の公開済みバージョン7のソースコードです。

公開URL：https://hippoy15.github.io/hakone-2027-player-guide/（gh-pages ブランチ。dist/ の中身を公開）
旧公開URL（更新しない）：https://hakone-2027-race-guide.blithedhole32.chatgpt.site

## 開発方法
HTML・CSS・JavaScriptの静的サイト。npmやビルドは不要です。

```sh
python3 -m http.server 8000 --directory dist
```

http://localhost:8000 を開いてください。

## ファイル構成

| ファイル | 内容 |
|---|---|
| dist/index.html | 画面構造 |
| dist/style.css | スマホ優先のデザイン・配色 |
| dist/app.js | 選手検索、大学別表示、選手詳細 |
| dist/compare.js | 複数選手の記録比較 |
| dist/changes.js | 当日変更（公式発表で確認したものだけ） |
| dist/history.js | 「戻る」で1つ前の画面に戻す動き |
| dist/data.js | 選手・大学・学年・区間登録・5000m/10000m/ハーフの自己記録 |
| dist/race-results.js | 直近の三大駅伝成績 |
| dist/career.js | 過年度の駅伝成績 |
| dist/families.js | 公表された兄弟・双子関係と出典 |
| dist/portraits.js | 顔写真の参照URL、出典。未取得は空欄 |
| dist/editorial.js | 大学・選手の見どころ |
| .openai/hosting.json | 既存ChatGPT Sitesの静的ホスティング設定 |

## 引き継ぎ時の注意
- スマホからすぐに選手を検索できることを最優先。
- 複数選手の5000m・10000m・ハーフ記録を同じ画面で比較しやすくする。
- 過年度の三大駅伝成績、区間順位・区間賞など、確認できる範囲で大学在学中の成績を掲載。
- 兄弟・双子の情報は公表情報で確認できたものだけを、選手データと紐づける。常設の兄弟コーナーは不要。
- 未確認の記録・選手関係・出走区間を推測で補完しない。出典を維持し、12月29日の区間登録と当日確定オーダーを区別する。
- 顔写真は外部参照であり、画像実体の一括保存はされていません。利用許諾や出典を確認し、リンク切れは代替表示する。
- 画像・個人データの利用条件に配慮。GitHubは2027年1月2日に公開へ変更。

## GitHub / 公開
main にコミットしたあと、次で公開ページを更新します。

```sh
git subtree split --prefix dist -b gh-pages
git push origin main gh-pages
```
