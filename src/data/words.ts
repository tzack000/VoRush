/**
 * VoRush 词库（纯数据）。
 * 动物主题包 + 学校默书包。
 * P.1 2025-2026：00_input/Dict_P1_T1~T3.pdf
 * P.2 2026-2027 Term 1：00_input/2627 P.2 T1 Dictation.pdf
 * 冠词去掉；多词短语保留孩子要默的说法，id 用无空格形式。
 * Fun Spelling 里留空的 “students' own answers” 不收录。段落不是词表，不拆进词包。
 */
export interface WordDef {
  id: string;
  text: string;
  emoji: string;
  audioKey: string;
}

export interface WordPack {
  id: string;
  name: string;
  /** 展示用主 emoji */
  emoji: string;
  words: WordDef[];
}

function w(id: string, emoji: string, text = id): WordDef {
  return { id, text, emoji, audioKey: `word_${id}` };
}

export const WORD_PACKS: WordPack[] = [
  {
    id: 'animals-1',
    name: '动物伙伴',
    emoji: '🐱',
    words: [w('cat', '🐱'), w('dog', '🐶'), w('bird', '🐦'), w('fish', '🐟')],
  },
  {
    id: 't1d1',
    name: 'T1 默书 1 · 新朋友',
    emoji: '👋',
    words: [
      w('monitor', '🙋'),
      w('classmate', '🧑‍🤝‍🧑'),
      w('teacher', '🧑‍🏫'),
      w('goodbye', '👋'),
      w('table', '🍽️'),
      w('tiger', '🐯'),
      w('tree', '🌳'),
      w('toe', '🦶'),
      w('toy', '🧸'),
    ],
  },
  {
    id: 't1d2',
    name: 'T1 默书 2 · 好邻居',
    emoji: '🏠',
    words: [
      w('grandfather', '👴'),
      w('mother', '👩'),
      w('friend', '🫂'),
      w('playmates', '🧒'),
      w('baby', '👶'),
      w('ball', '⚽'),
      w('bed', '🛏️'),
      w('book', '📖'),
      w('boy', '👦'),
    ],
  },
  {
    id: 't1d3',
    name: 'T1 默书 3 · 英语室',
    emoji: '💻',
    words: [
      w('computer', '💻'),
      w('desk', '🗄️'),
      w('chair', '🪑'),
      w('board', '📋'),
      w('one', '1️⃣'),
      w('two', '2️⃣'),
      w('three', '3️⃣'),
      w('four', '4️⃣'),
      w('five', '5️⃣'),
    ],
  },
  {
    id: 't2d1',
    name: 'T2 默书 1 · 身体部位',
    emoji: '👁️',
    words: [
      w('feet', '👣'),
      w('fingers', '🖐️'),
      w('toes', '🦶'),
      w('eye', '👁️'),
      w('angry', '😠'),
      w('ant', '🐜'),
      w('apple', '🍎'),
      w('ask', '🙋'),
      w('aunt', '👩‍🦰'),
    ],
  },
  {
    id: 't2d2',
    name: 'T2 默书 2 · 动物园',
    emoji: '🐼',
    words: [
      w('elephant', '🐘'),
      w('panda', '🐼'),
      w('zebra', '🦓'),
      w('monkey', '🐵'),
      w('tiger', '🐯'),
      w('rabbit', '🐰'),
      w('man', '👨'),
      w('mat', '🧘'),
      w('milk', '🥛'),
      w('moon', '🌙'),
      w('mouse', '🐭'),
    ],
  },
  {
    id: 't2d3',
    name: 'T2 默书 3 · 水果乐园',
    emoji: '🍉',
    words: [
      w('peaches', '🍑'),
      w('mangoes', '🥭'),
      w('blueberries', '🫐'),
      w('cherries', '🍒'),
      w('bananas', '🍌'),
      w('watermelon', '🍉'),
      w('sad', '😢'),
      w('say', '💬'),
      w('ship', '🚢'),
      w('star', '⭐'),
      w('sun', '☀️'),
    ],
  },
  {
    id: 't3d1',
    name: 'T3 默书 1 · 动作故事',
    emoji: '📖',
    words: [
      w('draw', '✏️'),
      w('drink', '🥤'),
      w('laugh', '😄'),
      w('walk', '🚶'),
      w('eat', '🍽️'),
      w('sleep', '😴'),
      w('fast', '🏃'),
      w('feel', '🫶'),
      w('find', '🔍'),
      w('full', '🈵'),
      w('fun', '🎉'),
    ],
  },
  {
    id: 't3d2',
    name: 'T3 默书 2 · 宠物朋友',
    emoji: '🐹',
    words: [
      w('goldfish', '🐠'),
      w('hamster', '🐹'),
      w('parrot', '🦜'),
      w('rabbit', '🐰'),
      w('run', '🏃‍♂️'),
      w('talk', '🗣️'),
      w('date', '📅'),
      w('dish', '🍽️'),
      w('doctor', '👨‍⚕️'),
      w('door', '🚪'),
      w('dress', '👗'),
    ],
  },
  {
    id: 'p2d1',
    name: 'P2 默书 1 · 城市地方',
    emoji: '🏙️',
    words: [
      w('bank', '🏦'),
      w('cinema', '🎬'),
      w('clinic', '🩺'),
      w('firestation', '🚒', 'fire station'),
      w('mtrstation', '🚇', 'MTR station'),
      w('policestation', '👮', 'police station'),
      w('postoffice', '📮', 'post office'),
      w('restaurant', '🍴'),
      w('shoppingcentre', '🛍️', 'shopping centre'),
      w('supermarket', '🛒'),
      w('cakeshop', '🍰', 'cake shop'),
      w('busstop', '🚌', 'bus stop'),
      w('church', '⛪'),
      w('hospital', '🏥'),
      w('hotel', '🏨'),
    ],
  },
  {
    id: 'p2d2',
    name: 'P2 默书 2 · 周末活动',
    emoji: '🚲',
    words: [
      w('chatting', '💬'),
      w('bicycle', '🚲', 'riding a bicycle'),
      w('running', '🏃'),
      w('skipping', '🤸'),
      w('picnic', '🧺', 'having a picnic'),
      w('photos', '📸', 'taking photos'),
      w('dancing', '💃'),
      w('swimming', '🏊'),
      w('camping', '⛺', 'go camping'),
      w('comics', '📕', 'read comics'),
      w('scooter', '🛴', 'ride a scooter'),
      w('barbecue', '🍖', 'have a barbecue'),
      w('buffet', '🍱', 'have a buffet meal'),
      w('ballgame', '⚽', 'play a ball game'),
      w('kite', '🪁', 'fly a kite'),
    ],
  },
  {
    id: 'p2d3',
    name: 'P2 默书 3 · 个人物品',
    emoji: '🎩',
    words: [
      w('belt', '🥋'),
      w('hairband', '🎀'),
      w('hat', '🎩'),
      w('octopuscard', '💳', 'Octopus card'),
      w('tie', '👔'),
      w('towel', '🧻'),
      w('umbrella', '☂️'),
      w('handkerchief', '🤍'),
      w('purse', '👛'),
      w('studentcard', '🪪', 'student card'),
      w('glasses', '👓'),
      w('hairclip', '📎', 'hair clip'),
      w('wallet', '💼'),
      w('watch', '⌚'),
      w('keys', '🔑'),
    ],
  },
];

export function getPack(packId: string): WordPack {
  const p = WORD_PACKS.find((x) => x.id === packId);
  if (!p) throw new Error(`unknown pack: ${packId}`);
  return p;
}

export function getWordIn(pack: WordPack, wordId: string): WordDef {
  const word = pack.words.find((x) => x.id === wordId);
  if (!word) throw new Error(`unknown word ${wordId} in pack ${pack.id}`);
  return word;
}
