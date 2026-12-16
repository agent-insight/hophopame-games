const repository = 'agent-insight/hophopame-games';
const commentOrigin = 'https://utteranc.es';
const messageUrl = 'https://note.com/hophopame/message';
const magazineUrl = 'https://note.com/hophopame/m/m2f0648f9794a';
const select = selector => document.querySelector(selector);
const query = select('#query');
const sort = select('#sort');
const feedback = select('#feedback');
let collection = 'all';
let genre = '';
let commentFrame;
let commentTimer;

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

function gameCard(game) {
  const card = element('article', 'game-card');
  card.id = 'game-' + game.id;
  const cover = link('', game.play, 'game-cover');
  cover.setAttribute('aria-label', game.title + 'をRobloxで遊ぶ');
  cover.style.backgroundColor = game.color || '#223955';
  const image = element('img');
  image.alt = '';
  image.loading = 'lazy';
  image.src = game.image;
  image.addEventListener('error', () => image.remove(), { once: true });
  cover.append(image, element('span', 'genre-tag', game.genre));
  const body = element('div', 'game-body');
  const title = element('h3');
  title.append(link(game.title, game.play));
  const date = element('time', '', '掲載 ' + dateText(game.listed));
  date.dateTime = game.listed;
  const actions = element('div', 'game-actions');
  const play = link('▶ Robloxで遊ぶ', game.play, 'button card-play');
  play.setAttribute('aria-label', game.title + 'をRobloxで遊ぶ');
  const comment = element('button', 'button comment-button', 'コメント');
  comment.type = 'button';
  comment.setAttribute('aria-label', game.title + 'のコメント');
  comment.addEventListener('click', () => openFeedback(game));
  actions.append(play, comment);
  body.append(title, element('p', 'subtitle', game.subtitle), element('p', 'creator', game.creator),
    element('p', 'description', game.description), date, actions);
  if (game.article) body.append(link('noteで作品紹介を読む ↗', game.article, 'article-link'));
  card.append(cover, body);
  return card;
}

function render() {
  const terms = normalize(query.value).split(/\s+/).filter(Boolean);
  const games = gameCatalog.filter(game => {
    const searchable = normalize([game.title, game.subtitle, game.creator, game.genre, game.description].join(' '));
    return (collection === 'all' || collection === game.collection) && (!genre || genre === game.genre) &&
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
  if (collection === 'members' && !memberGames.length) {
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
      setCollection('all');
      query.focus();
    });
    empty.append(reset);
  }
}

function updateGenres() {
  const available = gameCatalog.filter(game => collection === 'all' || game.collection === collection);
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
const returnSession = initialFeedbackUrl.searchParams.get('utterances');
if (returnSession) {
  try {
    localStorage.setItem('utterances-session', returnSession);
  } catch {
    // The current visit can still use the returned session.
  }
  initialFeedbackUrl.searchParams.delete('utterances');
  history.replaceState(null, '', initialFeedbackUrl);
}

function commentSession() {
  try {
    return returnSession || localStorage.getItem('utterances-session') || '';
  } catch {
    return returnSession || '';
  }
}

function openFeedback(game) {
  clearTimeout(commentTimer);
  const url = feedbackUrl(game);
  history.replaceState(null, '', url);
  select('#feedback-title').textContent = game.title + 'のコメント';
  const links = select('#feedback-links');
  links.replaceChildren();
  if (game.article) links.append(link('noteの作品紹介を開く ↗', game.article));
  const content = select('#feedback-content');
  content.replaceChildren();
  const guide = select('#feedback-guide');
  guide.textContent = game.issue
    ? 'ニックネームやRobloxの表示名を添えて、遊んだ感想を一言お願いします♪ コメントは公開されます。初回は「Sign in with GitHub」からGitHubにログインすると、この欄で投稿できます。'
    : 'ニックネームやRobloxの表示名を添えて、noteの作品紹介記事に感想をお寄せください。';
  if (!feedback.open) feedback.showModal();
  if (!game.issue) return;

  // Use a separate thread for each game. The callback URL restores this dialog after sign-in.
  const source = new URL('/utterances.html', commentOrigin);
  source.search = new URLSearchParams({
    repo: repository,
    'issue-number': String(game.issue),
    theme: 'github-light',
    origin: window.location.origin,
    url: url.href,
    title: game.title,
    session: commentSession()
  }).toString();
  const status = element('p', '', 'コメント欄を読み込んでいます…');
  status.setAttribute('role', 'status');
  const frame = element('iframe', 'comment-frame');
  frame.title = game.title + 'の公開コメント入力欄';
  frame.referrerPolicy = 'origin';
  frame.src = source.href;
  commentFrame = frame;
  content.append(status, frame);
  commentTimer = setTimeout(() => {
    status.replaceChildren('コメント欄の読み込みに時間がかかっています。', link('GitHubでコメント欄を開く ↗', issueUrl(game)));
  }, 8000);
}

window.addEventListener('message', event => {
  if (event.origin !== commentOrigin || !commentFrame || event.source !== commentFrame.contentWindow) return;
  const { type, height } = event.data || {};
  if (type !== 'resize' || !Number.isFinite(height) || height < 1) return;
  clearTimeout(commentTimer);
  select('#feedback-content [role="status"]').hidden = true;
  commentFrame.style.height = Math.ceil(height) + 'px';
});

document.querySelectorAll('[data-collection]').forEach(control => {
  control.addEventListener('click', () => {
    if (control.tagName === 'A') query.value = '';
    setCollection(control.dataset.collection);
  });
});
query.addEventListener('input', render);
sort.addEventListener('change', render);
feedback.addEventListener('close', () => {
  clearTimeout(commentTimer);
  commentFrame = undefined;
  select('#feedback-content').replaceChildren();
  const url = new URL(window.location.href);
  url.searchParams.delete('comment');
  history.replaceState(null, '', url);
});
setCollection('all');
const returnGame = gameCatalog.find(game => game.id === initialFeedbackUrl.searchParams.get('comment'));
if (returnGame) openFeedback(returnGame);
