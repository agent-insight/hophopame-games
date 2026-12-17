const repository = 'agent-insight/hophopame-games';
const guestCommentsUrl = 'https://script.google.com/macros/s/AKfycbzcJmLD2NFqh1ztftQszgTmrg1laYpresdYq8ZIywqdCl8rcPzEXnyR5uBw5fAtjkg/exec';
const messageUrl = 'https://note.com/hophopame/message';
const magazineUrl = 'https://note.com/hophopame/m/m2f0648f9794a';
const select = selector => document.querySelector(selector);
const query = select('#query');
const sort = select('#sort');
const feedback = select('#feedback');
let publishedMemberGames = memberGames;
const collectionTitles = {
  all: 'ゲーム一覧',
  members: 'マガジンメンバー作品',
  studio: 'HOPHOPAME作品'
};
let collection = 'members';
let genre = '';

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function link(text, href, className) {
  const anchor = element('a', className, text);
  anchor.href = href;
  anchor.target = '_blank';
  anchor.rel = 'noopener';
  return anchor;
}

const normalize = value => value.normalize('NFKC').toLocaleLowerCase('ja').trim();
const dateText = date => date.replaceAll('-', '/');
const issueUrl = game => 'https://github.com/' + repository + '/issues/' + game.issue;

function collectionGames() {
  if (collection === 'members') return [...publishedMemberGames, ...magazineStudioGames];
  if (collection === 'studio') return studioGames;
  return [...publishedMemberGames, ...studioGames];
}

function gameCard(game) {
  const card = element('article', 'game-card');
  card.id = 'game-' + game.id;
  const cover = link('', game.play, 'game-cover');
  cover.dataset.playGame = game.id;
  cover.setAttribute('aria-label', game.title + 'をRobloxで遊ぶ');
  cover.style.backgroundColor = game.color || '#223955';
  if (game.image) {
    const image = element('img');
    image.alt = '';
    image.loading = 'lazy';
    image.src = game.image;
    image.addEventListener('error', () => image.remove(), { once: true });
    cover.append(image);
  }
  cover.append(element('span', 'genre-tag', game.genre));
  const body = element('div', 'game-body');
  const title = element('h3');
  const titleLink = link(game.title, game.play);
  titleLink.dataset.playGame = game.id;
  title.append(titleLink);
  const date = element('time', '', '掲載 ' + dateText(game.listed));
  date.dateTime = game.listed;
  const actions = element('div', 'game-actions');
  const play = link('▶ Robloxで遊ぶ', game.play, 'button card-play');
  play.dataset.playGame = game.id;
  play.setAttribute('aria-label', game.title + 'をRobloxで遊ぶ');
  const comment = element('button', 'button comment-button', 'コメント');
  comment.type = 'button';
  comment.setAttribute('aria-label', game.title + 'のコメント');
  comment.addEventListener('click', () => openFeedback(game));
  actions.append(play, comment);
  body.append(title);
  if (game.subtitle) body.append(element('p', 'subtitle', game.subtitle));
  body.append(element('p', 'creator', game.creator));
  if (game.owner) body.append(element('p', 'creator', 'Roblox所有者 ' + game.owner));
  body.append(element('p', 'description', game.description));
  if (game.extra) body.append(element('p', 'extra', game.extra));
  body.append(date, actions);
  if (game.article) body.append(link('noteで作品紹介を読む ↗', game.article, 'article-link'));
  card.append(cover, body);
  return card;
}

function render() {
  const terms = normalize(query.value).split(/\s+/).filter(Boolean);
  const games = collectionGames().filter(game => {
    const searchable = normalize([game.title, game.subtitle, game.creator, game.owner, game.genre, game.description].join(' '));
    return (!genre || genre === game.genre) &&
      terms.every(term => searchable.includes(term));
  });
  if (sort.value === 'new') games.sort((a, b) => b.listed.localeCompare(a.listed));
  if (sort.value === 'old') games.sort((a, b) => a.listed.localeCompare(b.listed));
  select('#count').textContent = games.length + '件のゲーム';
  select('#game-grid').replaceChildren(...games.map(gameCard));
  const empty = select('#empty');
  empty.hidden = games.length > 0;
  empty.replaceChildren();
  if (empty.hidden) return;
  if (collection === 'members' && !publishedMemberGames.length && !magazineStudioGames.length) {
    empty.append(element('h3', '', 'メンバー作品の掲載を受付中'),
      element('p', '', '掲載希望を受け付けた作品を順次追加します。マガジンでは、メンバーの開発日記やテストプレイ募集を読めます。'),
      link('マガジンの記事を見る ↗', magazineUrl, 'button dark'));
    const apply = element('a', 'button comment-button', '掲載を希望する ↓');
    apply.href = '#member-template';
    empty.append(apply);
  } else {
    empty.append(element('h3', '', '条件に合うゲームが見つかりませんでした。'));
    const reset = element('button', 'button comment-button', '検索と絞り込みをクリア');
    reset.type = 'button';
    reset.addEventListener('click', () => {
      query.value = '';
      setCollection(collection);
      query.focus();
    });
    empty.append(reset);
  }
}

function updateGenres() {
  const available = collectionGames();
  const choices = ['', ...new Set(available.map(game => game.genre))];
  select('#genres').replaceChildren(...choices.map(value => {
    const button = element('button', '', value || '全ジャンル');
    button.type = 'button';
    button.setAttribute('aria-pressed', String(value === genre));
    button.addEventListener('click', () => {
      genre = value;
      select('#genres').querySelectorAll('button').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
      render();
    });
    return button;
  }));
}

function setCollection(value) {
  collection = value;
  genre = '';
  select('#games-title').textContent = collectionTitles[collection];
  select('#member-template').hidden = value !== 'members';
  document.querySelectorAll('button[data-collection]').forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.collection === collection));
  });
  updateGenres();
  render();
}

const listingTemplate = [
  '件名：Robloxゲーム掲載希望',
  '',
  'HOPHOPAMEさん、ゲーム広場への掲載を希望します。',
  '',
  'ゲーム名：',
  'RobloxのプレイURL：',
  'ゲーム説明（どんな遊びができるか）：',
  'ジャンル：',
  '所有者名（Robloxのユーザー名／グループ名）：',
  'その他（任意・テストで見てほしい点、対応端末、noteの紹介記事URLなど）：'
].join('\n');

for (const template of document.querySelectorAll('[data-listing-template]')) {
  const field = element('textarea', 'template-text');
  field.readOnly = true;
  field.value = listingTemplate;
  field.setAttribute('aria-label', '掲載希望メッセージのテンプレート');
  const actions = element('div', 'link-row');
  const copy = element('button', 'button dark', 'テンプレートをコピー');
  copy.type = 'button';
  const status = element('span', 'copy-status');
  status.setAttribute('role', 'status');
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(listingTemplate);
      status.textContent = 'コピーしました。noteのメッセージ欄に貼り付けてください。';
    } catch {
      field.focus();
      field.select();
      status.textContent = 'テンプレートを選択しました。コピーしてnoteに貼り付けてください。';
    }
  });
  actions.append(copy, link('noteでメッセージを送る ↗', messageUrl, 'button primary'));
  template.append(field, actions, status);
}

function feedbackUrl(game) {
  const url = new URL(window.location.href);
  url.hash = '';
  url.searchParams.delete('utterances');
  if (game) url.searchParams.set('comment', game.id);
  else url.searchParams.delete('comment');
  return url;
}

const initialFeedbackUrl = new URL(window.location.href);
if (initialFeedbackUrl.searchParams.has('utterances')) {
  initialFeedbackUrl.searchParams.delete('utterances');
  history.replaceState(null, '', initialFeedbackUrl);
}

function openFeedback(game) {
  history.replaceState(null, '', feedbackUrl(game));
  select('#feedback-title').textContent = game.title + 'のコメント';
  select('#feedback-guide').textContent = 'ログイン不要。遊んだ感想をこの欄から投稿できます。コメントと表示名は公開されます。本名や連絡先は書かないでください。';
  const links = select('#feedback-links');
  const source = new URL(guestCommentsUrl);
  source.searchParams.set('game', game.id);
  links.replaceChildren(link('フォームを別タブで開く ↗', source.href));
  if (game.article) links.append(link('noteの作品紹介 ↗', game.article));
  if (game.issue) links.append(link('以前のコメント（GitHub）↗', issueUrl(game)));
  const frame = element('iframe', 'guest-comment-frame');
  frame.title = game.title + 'のログイン不要コメント欄';
  frame.referrerPolicy = 'origin';
  frame.src = source.href;
  select('#feedback-content').replaceChildren(frame);
  if (!feedback.open) feedback.showModal();
}

document.querySelectorAll('[data-collection]').forEach(control => {
  control.addEventListener('click', () => {
    if (control.tagName === 'A') query.value = '';
    setCollection(control.dataset.collection);
  });
});
query.addEventListener('input', render);
sort.addEventListener('change', render);
select('#bookmark-guide-button').addEventListener('click', () => {
  history.replaceState(null, '', new URL('./', window.location.href));
  select('#bookmark-guide').showModal();
});
feedback.addEventListener('close', () => {
  select('#feedback-content').replaceChildren();
  const url = new URL(window.location.href);
  url.searchParams.delete('comment');
  history.replaceState(null, '', url);
  loadCatalog();
});
function requestedGame() {
  const gameId = new URLSearchParams(window.location.search).get('comment');
  return [...studioGames, ...publishedMemberGames].find(game => game.id === gameId);
}

setCollection('members');
const returnGame = requestedGame();
if (returnGame) openFeedback(returnGame);

const activityPanel = select('#site-activity');
const activityDate = new Intl.DateTimeFormat('ja-JP', {
  timeZone: 'Asia/Tokyo', month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false
});
const activityLabels = {
  comment: 'にコメントが付きました',
  play: 'のプレイリンクがクリックされました',
  published: 'が掲載されました'
};
let lastCatalog = '';
let catalogRequest;

function renderActivity(activity) {
  const gamesById = new Map([...studioGames, ...publishedMemberGames].map(game => [game.id, game]));
  const rows = [];
  const dates = [];
  for (const update of activity) {
    const game = gamesById.get(update.game);
    if (!game || !Object.hasOwn(activityLabels, update.kind) || !Number.isFinite(update.at)) continue;
    const date = new Date(update.at);
    if (!Number.isFinite(date.getTime())) continue;
    const row = element('li');
    const time = element('time', '', activityDate.format(date));
    time.dateTime = date.toISOString();
    const action = element('button', 'activity-link', '『' + game.title + '』' + activityLabels[update.kind]);
    action.type = 'button';
    action.addEventListener('click', () => {
      if (update.kind === 'comment') {
        openFeedback(game);
        return;
      }
      query.value = '';
      setCollection('all');
      const card = document.getElementById('game-' + game.id);
      card.querySelector('h3 a').focus({ preventScroll: true });
      card.scrollIntoView({ block: 'center' });
    });
    row.append(time, action);
    rows.push(row);
    dates.push(time.textContent);
  }
  select('#activity-list').replaceChildren(...rows);
  select('#activity-list').hidden = !rows.length;
  select('#activity-status').hidden = !!rows.length;
  select('#activity-status').textContent = rows.length ? '' : '最近の更新はありません。';
  select('#activity-latest').textContent = dates[0] ? dates[0] : '';
}

window.hophopameMemberCatalog = function (entries, activity) {
  if (Array.isArray(entries) && JSON.stringify(entries) !== lastCatalog) {
    lastCatalog = JSON.stringify(entries);
    const registered = new Set(entries.map(game => game.id));
    publishedMemberGames = [...entries, ...memberGames.filter(game => !registered.has(game.id))];
    if (collection !== 'studio') {
      if (!collectionGames().some(game => game.genre === genre)) genre = '';
      updateGenres();
      render();
    }
  }
  if (Array.isArray(activity)) renderActivity(activity);
  const game = requestedGame();
  if (!returnGame && game && !feedback.open) openFeedback(game);
};

function loadCatalog() {
  if (catalogRequest) return;
  const script = document.createElement('script');
  script.src = guestCommentsUrl + '?catalog=members&refresh=' + Date.now();
  catalogRequest = script;
  const finish = () => {
    script.remove();
    catalogRequest = undefined;
  };
  script.addEventListener('load', finish, { once: true });
  script.addEventListener('error', () => {
    if (select('#activity-list').hidden) select('#activity-status').textContent = '更新を読み込めませんでした。';
    finish();
  }, { once: true });
  document.head.append(script);
}

const recentPlay = new Map();
function recordPlay(event) {
  const play = event.target.closest('a[data-play-game]');
  if (!play || event.defaultPrevented || (event.type === 'auxclick' && event.button !== 1)) return;
  const game = play.dataset.playGame;
  const now = Date.now();
  if (now - (recentPlay.get(game) || 0) < 5 * 60 * 1000) return;
  recentPlay.set(game, now);
  fetch(guestCommentsUrl, {
    method: 'POST', mode: 'no-cors', credentials: 'omit', referrerPolicy: 'no-referrer',
    keepalive: true, body: JSON.stringify({ action: 'play', game })
  }).then(() => {
    if (activityPanel.open) loadCatalog();
  }).catch(() => recentPlay.delete(game));
}

document.addEventListener('click', recordPlay);
document.addEventListener('auxclick', recordPlay);
activityPanel.addEventListener('toggle', () => {
  if (activityPanel.open) loadCatalog();
});
loadCatalog();
