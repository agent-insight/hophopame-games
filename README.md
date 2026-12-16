# HOPHOPAME Games

[公開サイト](https://agent-insight.github.io/hophopame-games/)は GitHub Pages の main ブランチ (ルート) から配信します。ビルドは不要です。

## 作品を追加する

掲載希望を受けたら `games.js` の `memberGames` に作品を追加します。作品カードは一覧、検索、ジャンル、掲載日の並び替えに反映されます。

| 項目 | 内容 |
| --- | --- |
| id | URLや要素IDに使う作品固有の英数字・ハイフン |
| title / subtitle | タイトル / 補足 |
| genre | ジャンル |
| description | ゲーム説明 |
| creator | 作者名 |
| collection | メンバー作品は `members` |
| listed | サイト掲載日。YYYY-MM-DD |
| play | RobloxのプレイURL (HTTPS) |
| image | 掲載許可のある画像URL (HTTPS) |
| color | 画像の背景色 (省略可) |
| article | 作品紹介のnote URL (HTTPS) |
| issue | このリポジトリに作成した公開感想欄のIssue番号。省略時はnote記事に案内 |

コメントはサイト内のUtterancesから投稿し、GitHub Issuesに保存されます。初回投稿には閲覧者によるGitHub認証が必要です。削除とモデレーションはGitHub Issues上で行えます。Utterancesはこの公開リポジトリに設定し、投稿元をutterances.jsonで指定します。

掲載日とRobloxのゲーム公開日は別です。HOPHOPAME作品の画像はHOPHOPAMEのnote記事から読み込みます。

トップのマガジンメンバー作品には、メンバー掲載作品と `magazineStudioIds` で選んだHOPHOPAME作品を表示します。ブックマークは作品IDでブラウザのローカルストレージに保存されます。
