const studioGames = [
  {
    id: 'jump', title: '＋1ジャンプ！', subtitle: '宇宙まで壁を飛び越えろ', genre: 'アスレチック',
    place: '111099071399142/1-JUMP-CLIMB-TO-SPACE-1', issue: 1, note: 'n05a0866adb6e',
    art: '348421327/rectangle_large_type_2_1b5f51fa7387360c2c83810732e2438c.png', color: '#262762',
    description: '光るキーの上を走ってジャンプ力とスピードを育てよう。壁を越えて宇宙を目指し、タイムアタックや秘密のコースにも挑戦。'
  },
  {
    id: 'poyon', title: 'ぽよんぽよん☆彡', subtitle: '落ちものパズル', genre: 'パズル',
    place: '117763367825500/unnamed', issue: 5, note: 'na865e65240f0',
    art: '350118234/rectangle_large_type_2_a78fb4da9c43b1f5a554bafcd8d8e006.png', color: '#712d6a',
    description: 'カラフルなピースを落として、消し方と組み合わせを考えるパズル。連鎖をつないでみよう。'
  },
  {
    id: 'park', title: 'HOP GAMES STUDIO PARK', subtitle: '夕暮れのスタジオパーク', genre: '交流・探索',
    place: '87682759024798/HOP-GAMES-STUDIO-PARK', issue: 2, note: 'n89b1f37454c7',
    art: '348003909/rectangle_large_type_2_36671b0e3abf33c344ad95b429f66624.jpeg', color: '#754e48',
    description: '海辺の広場を歩きながら、建物ごとに違うゲームを見つけよう。あめとぴっぴの撮影スポットも。'
  },
  {
    id: 'rain', title: 'あと1滴！ 雨わけパズル', subtitle: '水路をつなぐルートパズル', genre: 'パズル',
    place: '138386903202197/1-One-More-Drop-Rain-Route-Puzzle', issue: 4, note: 'nf9529ba1d5aa',
    art: '345532545/rectangle_large_type_2_fb2055b46abbd77672b8658cf769498f.png', color: '#2b6854',
    description: '水の流れを考え、水路をつないで雨粒を届けるパズル。どのルートならうまくいくか、試しながら解いていこう。'
  },
  {
    id: 'tidebell', title: '潮鐘の冒険者', subtitle: 'Tidebell Voyagers', genre: 'RPG',
    place: '120037207862997/Tidebell-Voyagers', issue: 3, note: 'n96d8d5c5d652',
    art: '345002397/rectangle_large_type_2_b938ffe6636844c4efc6153cd574be31.png', color: '#205172',
    description: '海の世界を巡るアクションRPG。冒険に出て、バトルや章ごとの物語を楽しもう。'
  },
  {
    id: 'speed', title: '＋1スピード！', subtitle: '超速ループアスレチック', genre: 'アスレチック',
    place: '134368320153513/unnamed', issue: 6, note: 'nb863e40fabf9',
    art: '344510455/rectangle_large_type_2_e76712b880dc732952df40092950ff43.png', color: '#4c426e',
    description: 'お菓子の世界に並んだ巨大なキーを踏んで加速。動く足場や迫ってくる糖球をかわしてコースを駆け抜けよう。'
  }
].map(game => ({
  ...game,
  creator: 'HOPHOPAME Games',
  collection: 'studio',
  listed: '2026-12-16',
  play: 'https://www.roblox.com/ja/games/' + game.place,
  article: 'https://note.com/hophopame/n/' + game.note,
  image: 'https://assets.st-note.com/production/uploads/images/' + game.art + '?width=680'
}));

// 掲載希望の連絡を受けた作品を追加します。項目の説明はREADMEを参照。
const memberGames = [{
  id: 'roblox-94704608798858', collection: 'members', listed: '2026-12-17',
  title: 'うんちを避けろ！', creator: 'KIKO', owner: 'Robloxians6w7r4a8c',
  genre: 'アスレチック',
  play: 'https://www.roblox.com/ja/games/94704608798858/unnamed',
  image: 'https://tr.rbxcdn.com/180DAY-481e55e418640ea7ed55a9afb88c8aaf/500/280/Image/Jpeg/noFilter',
  description: '飛んでくる、落ちてくるうんちを避けて、1分間逃げ切ったら勝ち！ おならダッシュで勝利数を稼ぎ、集めたコインでうんちの帽子やおならをゲット。',
  extra: '親子でAIを使って制作。noteの紹介記事は後日執筆予定です。'
}];

const magazineStudioGames = ['jump', 'speed', 'poyon'].map(id => studioGames.find(game => game.id === id));
