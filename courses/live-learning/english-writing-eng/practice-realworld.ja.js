/* English Writing for Engineers track: "Check yourself" quizzes and "What would you do?" tasks for the Real world lessons.
 * Numbers match the lessons (realworld.js). Japanese sentences are original. People, companies and figures are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'ewr-incident-update': {
    quiz: [
      { q: '最も役に立つ最初の障害報告はどれ?', o: ['We have some issues. Looking into it.', 'Checkout fails for some card payments. Other pages work. Next update by 10:20 JST.', 'Everything is on fire, sorry!', 'Engineering is aware.'], a: 1,
        why: '影響(何が影響を受け、何が受けていないか)と、タイムゾーンつきの次回更新時刻があります。関係者はそれに合わせて動けます。' },
      { q: '障害は <b>10:05</b> に始まり <b>11:30 JST</b> に解決しました。継続時間は?', o: ['65 分', '75 分', '85 分', '125 分'], a: 2,
        why: '10:05 → 11:05 で 60 分、11:30 までさらに 25 分で 85 分。記憶ではなく、必ずタイムスタンプから計算します。' },
      { q: '<b>ブレームレス</b>に書かれた根本原因はどれ?', o: ['The config tool accepted a production push without a second review.', 'Ana pushed the wrong config.', 'Someone was careless.', 'The intern made a mistake.'], a: 0,
        why: 'ミスを許した仕組みの条件を挙げており、それこそがアクションアイテムで直せる部分です。' },
      { q: '正しい<b>アクションアイテム</b>はどれ?', o: ['Be more careful with configs.', 'Look into config safety someday.', 'Everyone should double-check.', 'Require 2 approvals for prod config · Ana Ruiz · 2027-02-12'], a: 3,
        why: '担当者 1 人と期日がある具体的な変更です。ほかは確認もクローズもできません。' }
    ],
    tryit: {
      task: '<b>更新を 2 つ書く。</b>14:10 JST、アプリの全ユーザーで画像のアップロードが失敗(ほかの機能は動作)。14:35 JST に原因判明: ストレージバケットのアクセスキーが 14:00 JST に失効、新しいキーをデプロイ中。14:10 の更新(ステータス Investigating)と 14:35 の更新(ステータス Identified)を、それぞれ影響・分かっていること・次回更新時刻つきで英語で書いてください。',
      hint: '各更新: ステータス、影響(何が失敗し、何は動いているか)、分かっていること・やっていること、“Next update by HH:MM JST”。',
      solution: [
        '14:10 JST · Investigating: Image uploads fail for all users. Browsing, search and checkout work. We are investigating. Next update by 14:40 JST.',
        '14:35 JST · Identified: Cause found: the storage access key expired at 14:00 JST. We are deploying a new key now. Uploads made since 14:00 need to be retried. Next update by 15:05 JST.'
      ].join('\n'),
      lang: 'notes'
    }
  },
  'ewr-ja-to-en': {
    quiz: [
      { q: 'チームメイトが<b>「対応しました」</b>(taiō shimashita)を英語のチケットで “I handled it.” と書きました。最も良い書き直しは?', o: ['I handled it.', 'It has been handled.', 'I fixed the login timeout in PR #512.', 'Handled, thanks.'], a: 2,
        why: '実際の行動、対象、リンクを書きます。“Handled” だと、直した・返信した・記録した・延期した、のどれか分かりません。' },
      { q: '海外の顧客が “We will consider it”(検討します、kentō shimasu から)を読みました。たぶんどうする?', o: ['やんわりした断りだと理解する', '来ないかもしれない返事を待つ', '依頼を取り消す', 'すぐにエスカレーションする'], a: 1,
        why: '英語の読み手はたいてい文字どおりに受け取って待ちます。決定日を示すか、丁寧にはっきり断りましょう。' },
      { q: '英語のメールで最も良い件名はどれ?', o: ['About the login API matter', 'Regarding the matter', 'Question', 'Login API timeout: decision needed on retry limit'], a: 3,
        why: '良い件名(kenmei)と同じですが、依頼も入れます: 話題と、何が必要か。ほかは曖昧な話題しか書いていません。' },
      { q: '返信が 1 日遅れました。レッスンが勧める書き出しはどれ?', o: ['Thanks for waiting. Here is the test report.', 'I am terribly sorry for my extremely late reply.', 'Sorry sorry, very busy.', 'Late reply, sorry.'], a: 0,
        why: '読み手への感謝は温かく、すぐ本題に入れます。お詫びは本当の問題のときに取っておきましょう。' }
    ],
    tryit: {
      task: '<b>明確な英語に書き直す。</b>オフショアチーム宛てのメッセージを直訳したもの: “Regarding the matter of the release. We handled the bug. Please confirm. Just in case, please do not deploy. We will consider the schedule.” 事実: リリースは v2.4、バグは請求書の日付のタイムゾーンの誤りで PR #618 で修正済み、Thu 12:00 JST までにレビューしてほしい、レビュー前にデプロイすると誤った請求書が送られる恐れ、新しい日付は Fri までに確定する。',
      hint: 'すべての文に「誰が、何を、いつまでに?」のテストをかけます。話題と依頼は 1 行目に。',
      solution: [
        'Subject: v2.4 release: review needed by Thu 12:00 JST',
        '',
        'We fixed the timezone error in invoice dates (PR #618). Could you review it by Thu 12:00 JST?',
        'Please do not deploy before the review: the old code can send invoices with wrong dates.',
        'We will confirm the new release date by Fri.'
      ].join('\n'),
      lang: 'notes'
    }
  },
  'ewr-async-handoff': {
    quiz: [
      { q: '東京は 09:00–18:00 JST(UTC+9)、ベンガルールは 09:30–18:30 IST(UTC+5:30)。勤務時間の重なりは何時間?', o: ['3.5 時間', '5 時間', '6.5 時間', '9 時間'], a: 1,
        why: 'UTC では東京 00:00–09:00、ベンガルール 04:00–13:00。重なりは 04:00–09:00 UTC = 5 時間(13:00–18:00 JST)です。' },
      { q: 'Priya が <b>18:00 IST</b> に質問を送りました。東京は翌日 09:00 JST に始業します。質問はどれだけ待つ?', o: ['3.5 時間', '9 時間', '11.5 時間', '15 時間'], a: 2,
        why: '18:00 IST = 12:30 UTC。09:00 JST = 翌日の 00:00 UTC。12:30 → 24:00 = 11.5 時間。' },
      { q: 'その場の返事がなくても決定を進められる行はどれ?', o: ['Let me know what you think.', 'Ping me if questions.', 'We need to discuss the retry limit.', 'Limit 5 or 8 retries? I suggest 5. No reply by 10:00 JST → I go with 5.'], a: 3,
        why: '選択肢、推奨、時刻つきのデフォルト: 返事がなくても作業が止まりません。' },
      { q: '共通の重なり時間の最も良い使い方は?', o: ['話し合いが必要な決定をライブで話す', '状況報告を読み上げる', '引き継ぎメモを書く', '特になし'], a: 0,
        why: '状況報告や引き継ぎは文章で十分伝わります。少ない共通の時間は、本当に会話が必要な問題に使いましょう。' }
    ],
    tryit: {
      task: '<b>終業時の引き継ぎを書く。</b>あなたは東京にいて、ベンガルールに引き継ぎます。事実: 新しい請求書 PDF のレイアウトが完成(PR #640、マージ済み、17:20 JST からステージングに反映)、PDF に日本語フォントがまだない(次のタスク。フォントファイルは /assets/fonts)、本番デプロイは経理の承認待ち(Sato-san に依頼済み、TCK-3381)、未決事項: A4 のみか、A4 と Letter か? あなたは当面 A4 のみを提案。Done、Next、Blocked、Decision を英語で書いてください。',
      hint: '各行は相手が聞きそうな質問に 1 つずつ答えます。Decision の行には選択肢、あなたの案、時刻とタイムゾーンつきのデフォルトが必要です。',
      solution: [
        'Done: New invoice PDF layout merged (PR #640); on staging since 17:20 JST.',
        'Next: Add the Japanese font to the PDF; the file is in /assets/fonts.',
        'Blocked: Production deploy waits for finance sign-off (asked Sato-san, TCK-3381).',
        'Decision: A4 only, or A4 and Letter? I suggest A4 only for now. No reply by 10:00 JST → I go with A4 only.'
      ].join('\n'),
      lang: 'notes'
    }
  }
});
