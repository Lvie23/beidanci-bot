# 背单词 (Beidanci) — Web3 English Vocabulary Bot

A TapeTape bot that teaches one Web3/AI English word a day to Chinese-speaking users, with a multiple-choice quiz, score, streaks, and a wrong-word review list.

每天背一个 Web3 英文词，答题打卡，攒连胜。

## Features

- 79 Web3/AI English terms with Chinese meanings and English example sentences
- Multiple-choice quiz, +10 points per correct answer
- Daily word, stable per day (UTC+8)
- Score, answered/correct counts, streak days, wrong-word count
- Wrong-word review list; a word leaves the list after a later correct answer
- Help menu (/help)

## Commands

- 答题 / quiz / 下一题 — start or continue the quiz, answer A/B/C/D or 1-4
- 每日 / 每日一词 / daily — today's word with meaning and example
- 成绩 / score / 连胜 — your score and streak
- 复习 / review / 错题 — your wrong-word list
- /help / 帮助 / 菜单 — help text

## Run it

Requires Node.js >= 22.12.

    npm install
    node bot.mjs

The bot uses the tapetape-bot SDK. On first run it creates its own identity in a local data directory and prints an invite link; keep that data directory private and never commit it.

## Privacy & safety

The bot only stores quiz score, streak, and wrong words per user. It does not custody funds and will never ask for a mnemonic, private key, or password.

## License

MIT
