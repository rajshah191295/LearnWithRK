/* Japanese Job Hunting track: "Check yourself" quiz and "Try it" task for the Intermediate lessons.
 * Numbers match the lesson data. All sentences are original; people and companies are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'jjh-shokumu': {
    quiz: [
      { q: 'What goes at the top of a 職務経歴書?',
        o: ['Your photo', 'Your hobbies', 'A 3–4 line 職務要約 (career summary)', 'Your 学歴 from high school'], a: 2,
        why: 'The 職務要約 comes first: readers skim, and the summary decides if they read on. Photos and education belong on the 履歴書.' },
      { q: 'Which order do most mid-career 職務経歴書 use?',
        o: ['逆編年体: newest job first', '編年体: oldest job first', 'Alphabetical by company', 'By salary'], a: 0,
        why: '逆編年体 puts the current job first, so the reader sees your present level at once. 編年体 is also valid, but less common for mid-career.' },
      { q: 'Anna cut response time from 800ms to 200ms. What improvement does she write?',
        o: ['25%', '400%', '60%', '75%'], a: 3,
        why: '(800 − 200) ÷ 800 = 0.75, so 75%. 25% is the time that is left, not the improvement.' },
      { q: 'What belongs in each job block besides the period and company?',
        o: ['Your salary there', 'Team size, your role, bullets of what you did, a result', 'Your manager’s name and phone', 'Why you left, in detail'], a: 1,
        why: 'Team size and role show scope; bullets show the work; a result shows impact. Salary and reasons for leaving do not belong here.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write the job block for your current (or last) job in 職務経歴書 style: period and company, business / role / team size, two 業務内容 bullets and one 【実績】 line with a number.',
      hint: 'Copy the layout: ■ period company, then a line with ／ between business, role and team size, then ・ bullets.',
      solution: 'Example: ■ 2021年10月〜現在　株式会社モリ物流 ／ 物流管理システムの運用 ／ チーム6名（メンバー） ・在庫データの集計・レポート作成 ・倉庫スタッフ向けマニュアルの作成 【実績】月次レポートの作成時間を8時間→3時間に短縮.',
      lang: 'notes'
    }
  },
  'jjh-numbers': {
    quiz: [
      { q: 'Why is 「頑張りました」 weak in a 職務経歴書?',
        o: ['It is too polite', 'It is grammatically wrong', 'It is a claim the reader cannot check', 'It is too long'], a: 2,
        why: 'Anyone can say they worked hard. A result with a number can be checked and compared.' },
      { q: 'Time per order fell from 40 to 25 minutes. What is the reduction?',
        o: ['37.5%', '15%', '62.5%', '60%'], a: 0,
        why: '(40 − 25) ÷ 40 = 15 ÷ 40 = 0.375, so 37.5%. 62.5% is the share of time that remains.' },
      { q: 'You save 15 minutes on each of 1,200 orders a month. How many hours is that?',
        o: ['180 hours', '300 hours', '1,800 hours', '30 hours'], a: 1,
        why: '15 × 1,200 = 18,000 minutes; 18,000 ÷ 60 = 300 hours a month.' },
      { q: 'Your work has no clear result number. What is the best move?',
        o: ['Invent a likely number', 'Leave the 実績 out completely', 'Write 「たくさん改善しました」', 'Count something real: team size, frequency, clients, people trained'], a: 3,
        why: 'Countable facts (チーム5名, 週2回, 取引先30社) still show scale. Never invent numbers: you will be asked about them.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Rewrite 「問い合わせ対応を頑張りました」 as one 実績 line. Facts: 600 inquiries a month, average reply time 2 days, you made an FAQ page and templates, reply time is now 1 day, inquiries fell to 450.',
      hint: 'One line: 行動 + 結果. Use two numbers: the reply time and the inquiry count. Work out both rates.',
      solution: '「FAQページと回答テンプレートを作成し、平均回答時間を2日→1日（50%短縮）、月の問い合わせ件数を600件→450件（25%削減）にしました。」 (2−1)÷2 = 50%; (600−450)÷600 = 25%.',
      lang: 'notes'
    }
  },
  'jjh-pr': {
    quiz: [
      { q: 'What should the first sentence of a 志望動機 be?',
        o: ['Your life story from university', 'The conclusion: why you want this company', 'Praise for the company’s size', 'Your salary wish'], a: 1,
        why: 'Conclusion first (結論), then reason, experience and contribution.' },
      { q: 'In the interview, how do you say “your company”?',
        o: ['御社 (onsha)', '貴社 (kisha)', '当社 (tōsha)', '弊社 (heisha)'], a: 0,
        why: '御社 is spoken; 貴社 is written. 当社 and 弊社 mean the speaker’s own company.' },
      { q: 'Why is 「勉強させていただきたいです」 weak for a mid-career applicant?',
        o: ['It is rude', 'It uses the wrong keigo', 'It is too short', 'It says what you want to take, not what you will give'], a: 3,
        why: 'Mid-career hiring looks for 即戦力 (people who contribute soon). Lead with your contribution; learning can be a second point.' },
      { q: 'Which is the right order for a 自己PR?',
        o: ['エピソード → 強み → 給与', '活かし方 → 強み', '強み → エピソード → 活かし方', 'Five strengths in a list'], a: 2,
        why: 'One strength, a story that proves it (with a number), then how you will use it at this company.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write a four-sentence 志望動機 for a fictional company that makes a school-lunch ordering app: 結論, 理由, 経験 (with a number) and 貢献.',
      hint: 'Sentence 1 answers “why you?”. Sentence 2 must be true only of this company. Sentence 3 takes a number from your 職務経歴書. Sentence 4 starts with この経験を活かし.',
      solution: '「給食の注文をもっと簡単にする仕組みづくりに携わりたく、貴社を志望しました。保護者と学校の両方が使いやすい画面を重視する貴社の方針に共感しています。現職では注文画面を改善し、入力ミスを30%減らしました。この経験を活かし、誰でも迷わず使えるアプリづくりに貢献したいと考えています。」',
      lang: 'notes'
    }
  }
});
