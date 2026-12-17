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
| issue | 過去のGitHub感想欄のIssue番号（任意） |

ゲストコメントはGoogle Apps Scriptの専用Webアプリで受け付けます。投稿時のログインは不要で、表示名と感想がサイトに公開されます。公開済みのGitHubコメントは旧コメント欄のリンクから確認できます。

掲載日とRobloxのゲーム公開日は別です。HOPHOPAME作品の画像はHOPHOPAMEのnote記事から読み込みます。

トップのマガジンメンバー作品には、メンバー掲載作品と `magazineStudioIds` で選んだHOPHOPAME作品を表示します。トップの「まずはブックマーク！」から、このサイトをブラウザのお気に入りに登録する手順を確認できます。

管理用の作品登録フォームで登録した作品は、公開用Apps Scriptから一覧に読み込まれ、ゲストコメントも有効になります。同じRoblox作品URLは同一のカードとして扱います。静的ファイルに直接作品を追加する場合は、公開用Apps Scriptの `GAME_IDS` に同じ作品IDを追加し、公開用のデプロイを更新します。

## アクセス解析

`index.html` の Google タグは、HOPHOPAME Games 専用の [Google Analytics 4 プロパティ](https://analytics.google.com/analytics/web/#/a410581296p570349631/reports/intelligenthome) に送信します。ウェブストリームの測定 ID は `G-BPW5LEY24L` です。ページ閲覧と外部リンクのクリックを計測します。
