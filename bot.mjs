// 背单词 — TapeTape Web3 English vocab quiz bot (tapetape-bot SDK).
import { createBot } from 'tapetape-bot';
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseCommand, makeQuiz, dailyWord, todayUTC8, helpText, welcomeText } from './logic.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const dataDir = process.env.DATA_DIR || join(here, '.data', 'vocab');
mkdirSync(dataDir, { recursive: true });
const stateFile = join(dataDir, 'state.json');

function loadState() {
  try { return existsSync(stateFile) ? JSON.parse(readFileSync(stateFile, 'utf8')) : {}; }
  catch { return {}; }
}
function saveState(s) { writeFileSync(stateFile, JSON.stringify(s, null, 2)); }
function userState(all, id) {
  all[id] ||= { score: 0, answered: 0, correct: 0, days: [], wrong: [], pending: null, counter: 0 };
  return all[id];
}

const bot = await createBot({
  name: process.env.BOT_NAME || '背单词',
  bio: '每天背一个 Web3 英文词，答题打卡，攒连胜。',
  dataDir,
  ...(existsSync(join(here, 'avatar.png')) ? { avatar: join(here, 'avatar.png') } : {}),
});

bot.onFriend((to) => bot.sendText(to, welcomeText()));

bot.onText(async (msg) => {
  const cmd = parseCommand(msg.text);
  const all = loadState();
  const u = userState(all, msg.from);
  const today = todayUTC8();
  const markDay = () => { if (!u.days.includes(today)) u.days.push(today); };

  switch (cmd.type) {
    case 'welcome': return msg.reply(welcomeText());
    case 'help': return msg.reply(helpText());
    case 'daily': {
      markDay(); saveState(all);
      const d = dailyWord(today);
      return msg.reply('今日单词 ' + today + '\n\n' + d.word + ' — ' + d.meaning + '\n' + d.example + '\n\n发 答题 测一测，连续打卡 ' + u.days.length + ' 天。');
    }
    case 'quiz': {
      u.counter += 1;
      const q = makeQuiz(msg.from + ':' + today + ':' + u.counter);
      u.pending = q;
      saveState(all);
      const opts = q.options.map((o, i) => 'ABCD'[i] + '. ' + o).join('\n');
      return msg.reply('「' + q.word + '」是什么意思？回复 A/B/C/D\n\n' + opts);
    }
    case 'answer': {
      if (!u.pending) return msg.reply('还没有题目。先发 答题 来一题。');
      const q = u.pending;
      u.pending = null;
      u.answered += 1;
      markDay();
      let head;
      if (cmd.index === q.answerIndex) {
        u.correct += 1;
        u.score += 10;
        u.wrong = u.wrong.filter((w) => w !== q.word);
        head = '答对了！+10 分（总分 ' + u.score + '）';
      } else {
        if (!u.wrong.includes(q.word)) u.wrong.push(q.word);
        head = '差一点。正确答案是 ' + 'ABCD'[q.answerIndex] + '. ' + q.meaning;
      }
      saveState(all);
      return msg.reply(head + '\n\n' + q.word + ' — ' + q.meaning + '\n' + q.example + '\n\n连续打卡 ' + u.days.length + ' 天。发 答题 继续，或发 每日 看今日单词。');
    }
    case 'score': {
      return msg.reply('你的成绩\n总分：' + u.score + '\n答题：' + u.answered + '，答对：' + u.correct + '\n连续打卡：' + u.days.length + ' 天\n错题本：' + u.wrong.length + ' 个词\n\n发 答题 继续攒分。');
    }
    case 'review': {
      return msg.reply(u.wrong.length
        ? '错题本（答对后自动移除）：\n' + u.wrong.map((w) => '• ' + w).join('\n') + '\n\n发 答题 继续练习。'
        : '错题本是空的，厉害。发 答题 来一题。');
    }
    default:
      return msg.reply(helpText());
  }
});

console.log('invite:', bot.inviteLink);
console.log('account:', bot.account);
await bot.start();
