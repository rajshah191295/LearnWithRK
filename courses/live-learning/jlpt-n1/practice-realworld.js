/* JLPT N1 (original practice) track — "Check yourself" quizzes and Try-it tasks for the Real-world lessons.
 * Every item, passage and notice is original practice material (not from any textbook or past paper).
 * Unofficial practice; people and places are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'n1-mock-grammar': {
    quiz: [
      {
        q: '「資格を取った（　）、実務の経験がないので、なかなか採用されない。」 (資格 しかく qualification · 実務 じつむ practical work · 採用 さいよう hiring)',
        o: ['ものの', 'からには', 'とあって', 'だけあって'],
        a: 0,
        why: 'A is a fact (got the qualification) but B falls short (not hired) → ものの. からには = “now that … must”; とあって and だけあって lead to a fitting or natural result, not a let-down.'
      },
      {
        q: '「この地方の祭りは、子ども（　）お年寄りに至るまで、町中の人が参加する。」',
        o: ['につけ', 'から', 'はおろか', 'をよそに'],
        a: 1,
        why: 'X から Y に至るまで = “from X all the way to Y”. The に至るまで later in the sentence is the cue to pair it with から.'
      },
      {
        q: 'Sentence building: 「林さんの努力は、＿＿ ＿＿ ★ ＿＿ 。」 Pieces: 1 ものだ　2 目を見張る　3 周囲が　4 ほどの. Which piece goes in ★? (目を見張る めをみはる = be amazed)',
        o: ['1 ものだ', '2 目を見張る', '3 周囲が', '4 ほどの'],
        a: 3,
        why: 'Order: 周囲が 目を見張る ほどの ものだ (“the kind that makes those around them stare in amazement”). The 3rd slot is ほどの → 4.'
      },
      {
        q: 'In a passage item, the sentence after the blank ends with 「…という。」. What does that suggest for the blank?',
        o: [
          'A conclusion marker such as したがって',
          'A hearsay opener such as 聞くところによると or 報道によると',
          'A contrast such as それにひきかえ',
          'An order such as まず'
        ],
        a: 1,
        why: '〜という at the end reports what others say. Blanks before it are often filled with a source or hearsay phrase.'
      }
    ],
    tryit: {
      task: '<b>Make a mini set.</b> Write <b>three</b> original items of your own: one “choose the form” item, one ★ sentence-building item and one blank in a three-sentence passage. Give four options each, the answer, and one line on why each wrong option fails. Use grammar from this track.',
      hint: 'For the form item, make each wrong option fail for a <i>different</i> reason (meaning, connection, register). For the ★ item, write the full sentence first, then cut it into four pieces that have only one possible order.',
      solution: [
        '# 1 Choose the form',
        '新製品の発売（　）、記者会見が開かれた。',
        '1 に先立ち ✓  2 にひきかえ  3 をよそに',
        '4 ともなると',
        '✓ に先立ち = before (an event), formal',
        '✗ ひきかえ contrast · よそに ignoring ·',
        '  ともなると = once it becomes (level)',
        '',
        '# 2 ★ sentence building',
        '会議の結論は、＿ ＿ ★ ＿ 決められない。',
        '1 待たずに  2 は  3 部長の  4 判断を',
        'Order: 部長の 判断を 待たずに は',
        '★ (3rd) = 待たずに → 1',
        '(V-ずには…ない: cannot without …)',
        '',
        '# 3 Passage blank',
        '町の図書館が改装された。（ ）、',
        '利用者は前年の二倍に増えたそうだ。',
        '1 その結果 ✓  2 それにしても',
        '3 とはいえ  4 にもかかわらず',
        '',
        '# Readings',
        '発売 はつばい · 記者会見 きしゃかいけん',
        '改装 かいそう · 利用者 りようしゃ'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'n1-mock-reading': {
    quiz: [
      {
        q: 'In a reading question you meet 「そうした取り組み」. Where do you look first for what it means?',
        o: ['The title', 'The sentence(s) just before it', 'The last paragraph', 'The first option'],
        a: 1,
        why: 'Pointer words (それ / この / そうした) almost always refer back to something just mentioned. Check that your choice also fits the sentence it sits in.'
      },
      {
        q: 'A passage says 「ミスは目に見えて減った」. Which option is “too strong”?',
        o: ['ミスは少なくなった。', 'ミスは以前より減った。', 'ミスはなくなった。', 'ミスの数に変化が見られた。'],
        a: 2,
        why: '減った = decreased; なくなった = disappeared completely. Absolutes (なくなる, 必ず, すべて, 決して) are a common sign of a too-strong distractor.'
      },
      {
        q: 'Notice: rooms ¥1,000 an hour; weekends +20% on the room fee; projector ¥500 flat (not surcharged). Cost for 2 hours on a Saturday with a projector?',
        o: ['¥2,000', '¥2,400', '¥2,900', '¥3,000'],
        a: 2,
        why: '1,000 × 2 = 2,000 → × 1.2 = 2,400 → + 500 = 2,900. ¥2,400 forgets the projector; ¥3,000 wrongly surcharges it too (2,500 × 1.2).'
      },
      {
        q: 'What is the best first step in an information-search (情報検索) question?',
        o: [
          'Read the whole notice carefully from the top',
          'Read the question and list every condition in it',
          'Look at the options and pick the largest number',
          'Read only the ※ notes'
        ],
        a: 1,
        why: 'The conditions (people, day, time, extras, “cheapest”) tell you which rows and which rules to read. Then scan only for those and apply every ※ rule.'
      }
    ],
    tryit: {
      task: '<b>Write and solve a notice item.</b> Create an original short notice (e.g. a gym, a bike rental or a city sports hall) with a small price table and two ※ rules. Then write one question with several conditions and four options where each wrong option is a <b>skipped rule</b>. Show the sum.',
      hint: 'Use one capacity or size rule (to pick the row), one percentage rule and one flat fee. Make the distractors: no rules applied, percentage forgotten, flat fee forgotten, and the right answer.',
      solution: [
        '# Notice (original)',
        'みどり市民体育館 コートご利用料金',
        'バドミントン 1面 1時間 600円',
        'バスケット  1面 1時間 1,500円',
        '※ 夜間（18時以降）は2割増し',
        '※ ラケット貸出 1本 100円（割増しなし）',
        '',
        '# Question',
        '4人で、19時から2時間、バドミントンを1面',
        '使い、ラケットを4本借りる。料金は？',
        '',
        '# Sum',
        '600 × 2 = 1,200 → × 1.2 = 1,440',
        '+ 100 × 4 = 400 → 1,840円',
        '',
        '# Options',
        '1 1,200円 (no rules)  2 1,600円 (no night)',
        '3 1,440円 (no rackets)  4 1,840円 ✓',
        '',
        '# Readings',
        '体育館 たいいくかん · 夜間 やかん',
        '貸出 かしだし rental'
      ].join('\n'),
      lang: 'notes'
    }
  },

  'n1-plan': {
    quiz: [
      {
        q: 'Why does the plan begin with a timed mock in week 1?',
        o: [
          'To decide whether to take the test at all',
          'To find the weakest section so the most hours go there',
          'Because the first week has no other work',
          'To memorise the answers for later'
        ],
        a: 1,
        why: 'The mock is a measurement. Its weakest section (reading, for Ravi) gets the largest share of the weekly hours.'
      },
      {
        q: 'New words per week: 120 for weeks 1–4, 100 for weeks 5–10, 60 for weeks 11–14, 0 for weeks 15–16. How many in total?',
        o: ['1,080', '1,320', '1,560', '1,200'],
        a: 1,
        why: '4×120 + 6×100 + 4×60 + 2×0 = 480 + 600 + 240 = 1,320.'
      },
      {
        q: 'Your reading speed rises from 300 to 450 characters a minute. How long does a 1,800-character passage take at each speed?',
        o: ['6:00 → 4:00', '6:00 → 4:30', '5:00 → 4:00', '6:00 → 3:00'],
        a: 0,
        why: '1,800 ÷ 300 = 6 minutes; 1,800 ÷ 450 = 4 minutes — two extra minutes for the questions.'
      },
      {
        q: 'What belongs in the last two weeks (仕上げ) of the plan?',
        o: [
          'As many new words as possible',
          'Review of the deck and the error log, one final mock, then a light week',
          'Starting a new textbook',
          'Only listening practice'
        ],
        a: 1,
        why: 'New material late in the plan crowds out review. The polish phase consolidates what you know and rehearses timing.'
      }
    ],
    tryit: {
      task: '<b>Make your own 16-week plan.</b> Using the four phases, write: your week-1 mock scores (or a guess), your weakest section, your weekly hours and how you split them, new-word targets per phase, three reading-speed checkpoints, your mock weeks, and what you will do every Sunday. Fill the template with real numbers.',
      hint: 'Give the weakest section the largest share of hours. Make sure the hour split adds up to your weekly total. Check the official JLPT site for the current test date and format before fixing your weeks.',
      solution: [
        '# Example (Aiko, 8 h a week)',
        'Week-1 mock: 語彙 72% 文法 60%',
        '            読解 58% 聴解 45%',
        'Weakest: 聴解 listening',
        '',
        '# Weekly hours (8)',
        '聴解 3 · 読解 2 · 語彙 1.5 · 文法 1',
        '復習 0.5   (3+2+1.5+1+0.5 = 8)',
        '',
        '# Phases',
        '1–4  基礎固め: 100 words/wk, shadow daily',
        '5–10 拡充: 80 words/wk, 1 essay/day',
        '11–14 実戦: 40 words/wk, timed sections',
        '15–16 仕上げ: 0 new words, review log',
        'Total new: 400+480+160 = 1,040',
        '',
        '# Reading speed checkpoints',
        'w1 320 · w8 380 · w16 430 字/分',
        '',
        '# Mocks: weeks 1, 6, 11, 13, 15',
        '# Sunday: 20 min log review + plan'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
