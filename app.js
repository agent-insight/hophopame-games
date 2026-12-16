const repository = 'agent-insight/hophopame-games';
const magazineUrl = 'https://note.com/hophopame/m/m2f0648f9794a';
const select = selector => document.querySelector(selector);
const query = select('#query');
const sort = select('#sort');
const feedback = select('#feedback');
let collection = 'all';
let genre = '';
let commentRequest;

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
    apply.href = '#submit';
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
  document.querySelectorAll('button[data-collection]').forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.collection === collection));
  });
  updateGenres();
  render();
}

async function openFeedback(game) {
  commentRequest?.abort();
  const controller = new AbortController();
  commentRequest = controller;
  select('#feedback-title').textContent = game.title + 'のコメント';
  const links = select('#feedback-links');
  links.replaceChildren();
  if (game.issue) links.append(link('GitHubでコメントする ↗', issueUrl(game), 'button primary'));
  if (game.article) links.append(link('noteの作品紹介を開く ↗', game.article));
  const content = select('#feedback-content');
  content.textContent = game.issue ? 'コメントを読み込み中…' : '感想はnoteの作品紹介記事からお寄せください。';
  if (!feedback.open) feedback.showModal();
  if (!game.issue) return;
  try {
    const response = await fetch('https://api.github.com/repos/' + repository + '/issues/' + game.issue + '/comments?per_page=100', {
      signal: controller.signal,
      headers: { Accept: 'application/vnd.github+json' }
    });
    if (!response.ok) throw new Error('Comment fetch failed');
    const comments = await response.json();
    if (controller.signal.aborted) return;
    content.replaceChildren();
    if (!comments.length) {
      content.textContent = 'まだコメントはありません。最初の感想をお待ちしています。';
      return;
    }
    const list = element('ul', 'comments');
    for (const comment of comments) {
      const entry = element('li');
      const header = element('div', 'comment-meta');
      const date = element('time', '', new Intl.DateTimeFormat('ja-JP', { timeZone: 'Asia/Tokyo', dateStyle: 'medium' }).format(new Date(comment.created_at)));
      date.dateTime = comment.created_at;
      header.append(element('strong', '', comment.user?.login || 'GitHubユーザー'), date);
      entry.append(header, element('p', '', comment.body));
      list.append(entry);
    }
    content.append(list);
    if (response.headers.get('link')?.includes('rel="next"')) {
      content.append(link('すべてのコメントをGitHubで読む ↗', issueUrl(game), 'article-link'));
    }
  } catch {
    if (!controller.signal.aborted) content.textContent = 'コメントを取得できませんでした。上のGitHubリンクから確認できます。';
  }
}

document.querySelectorAll('[data-collection]').forEach(control => {
  control.addEventListener('click', () => {
    if (control.tagName === 'A') query.value = '';
    setCollection(control.dataset.collection);
  });
});
query.addEventListener('input', render);
sort.addEventListener('change', render);
feedback.addEventListener('close', () => commentRequest?.abort());
setCollection('all');
