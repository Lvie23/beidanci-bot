// 背单词 — pure quiz logic, offline-testable.
import { WORDS } from './words.mjs';

export function parseCommand(raw = '') {
  const text = raw.trim();
  const lower = text.toLowerCase();
  if (!text || ['/start', 'start', '开始', '你好', 'hi', 'hello'].includes(lower)) return { type: 'welcome' };
  if (['/help', 'help', '帮助', '菜单', 'menu', '?', '？'].includes(lower)) return { type: 'help' };
  if (['答题', 'quiz', '出题', '来一题', 'next', '下一题', '继续'].includes(lower)) return { type: 'quiz' };
  if (['每日', '每日一词', 'daily', '今日单词'].includes(lower)) return { type: 'daily' };
  if (['成绩', 'score', '我的成绩', '连胜'].includes(lower)) return { type: 'score' };
  if (['复习', 'review', '错题'].includes(lower)) return { type: 'review' };
  if (/^[a-d1-4]$/i.test(text)) {
    const idx = /[1-4]/.test(text) ? Number(text) - 1 : text.toUpperCase().charCodeAt(0) - 65;
    return { type: 'answer', index: idx };
  }
  return { type: 'unknown' };
}

export function seededPick(seed, n, count) {
  let h = 2166136261;
  for (const ch of seed) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619); }
  const picks = [];
  let x = h >>> 0;
  while (picks.length < count) {
    x = (Math.imul(x, 1664525) + 1013904223) >>> 0;
    const v = x % n;
    if (!picks.includes(v)) picks.push(v);
  }
  return picks;
}

export function makeQuiz(seed) {
  const [correct, ...wrong] = seededPick(seed, WORDS.length, 4);
  const order = seededPick(seed + ':order', 4, 4);
  const optionsIdx = order.map((i) => [correct, ...wrong][i]);
  return {
    wordIndex: correct,
    word: WORDS[correct][0],
    meaning: WORDS[correct][1],
    example: WORDS[correct][2],
    options: optionsIdx.map((i) => WORDS[i][1]),
    answerIndex: optionsIdx.indexOf(correct),
  };
}

export function dailyWord(dateStr) {
  const [i] = seededPick('daily:' + dateStr, WORDS.length, 1);
  return { word: WORDS[i][0], meaning: WORDS[i][1], example: WORDS[i][2] };
}

export function todayUTC8(now = new Date()) {
  return new Date(now.getTime() + 8 * 3600_000).toISOString().slice(0, 10);
}

export function helpText() {
  return [
    '背单词 — 每天背一个 Web3 英文词，答题打卡攒连胜。',
    '',
    '发送 答题 — 来一道选择题，回复 A/B/C/D',
    '发送 每日 — 今日单词（中英例句）',
    '发送 成绩 — 我的分数和连续打卡天数',
    '发送 复习 — 看我答错过的词',
    '发送 帮助 — 这份说明',
    '',
    '只保存你的答题成绩和错题，不碰你的钱。',
    '任何 bot 都不会向你要助记词、私钥或密码。这个 bot 也不会。',
  ].join('\n');
}

export function welcomeText() {
  return '你好，我是背单词。每天一个 Web3 英文词，答对攒连胜。\n\n先发 答题 试试，或发 每日 看今日单词。\n\n只保存答题成绩，不托管资金。任何 bot 都不会向你要助记词、私钥或密码。';
}
