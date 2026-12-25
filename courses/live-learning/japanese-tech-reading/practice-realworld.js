/* Japanese Through Tech track: "Check yourself" quizzes and Try-it tasks for the Real-world lessons.
 * Every report, spec and notice is original, written for this track. Companies, dates and figures are fictional. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'tjr-incident-report': {
    quiz: [
      { q: 'Which section describes who or what was affected?', o: ['原因', '影響範囲', '暫定対応', '復旧日時'], a: 1,
        why: '影響範囲 (えいきょうはんい) is the scope of impact. 原因 is the cause and 暫定対応 the temporary fix.' },
      { q: '発生 09:40, 復旧 11:05 (JST). How long was the outage?', o: ['85 minutes', '65 minutes', '125 minutes', '95 minutes'], a: 0,
        why: 'From 09:40 to 11:05 is 1 hour 25 minutes, which is 85 minutes.' },
      { q: 'What is the difference between 暫定対応 and 恒久対策?', o: ['They are two words for the same fix', 'Temporary fix vs lasting fix', 'Cause vs impact', 'Detection vs recovery'], a: 1,
        why: '暫定 means provisional and 恒久 means permanent: the quick fix that restored service, and the change that stops it happening again.' },
      { q: 'An outage started at 02:30 JST. What is that in UTC?', o: ['02:30 the same day', '11:30 the same day', '17:30 the previous day', '21:30 the same day'], a: 2,
        why: 'JST is UTC+9. 02:30 minus 9 hours is 17:30 on the previous day.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Your team must report to a Japanese client: the payment API was down from 14:05 to 14:50 JST because a config change had a typo; you rolled it back, and you will add an automatic config check. Draft the five key lines (発生日時, 復旧日時, 原因, 暫定対応, 恒久対策).',
      hint: 'Rollback is 切り戻し. Keep each line short and factual; add the duration as a check.',
      solution: '発生日時：14:05 (JST) / 復旧日時：14:50 (JST)、停止時間45分 / 原因：設定変更時の記述ミス / 暫定対応：設定を変更前に切り戻し / 恒久対策：設定ファイルの自動チェックを導入 (担当と期限を明記)',
      lang: 'notes'
    }
  },
  'tjr-requirements': {
    quiz: [
      { q: 'Which phase defines what users will see, such as screens and outputs?', o: ['要件定義', '詳細設計', '基本設計', '検収'], a: 2,
        why: '基本設計 (basic or external design) covers what users see. 詳細設計 covers how it works inside.' },
      { q: 'Uptime 99.9% in a 30-day month allows about how much downtime?', o: ['43.2 minutes', '4.3 minutes', '7.2 hours', '43.2 hours'], a: 0,
        why: '30 × 24 × 60 = 43,200 minutes; 0.1% of that is 43.2 minutes.' },
      { q: 'What does 計画停止を除く change?', o: ['It makes the SLA stricter', 'It bans all maintenance', 'It shortens the support hours', 'Planned maintenance does not count against the uptime target'], a: 3,
        why: '除く means excluding: planned downtime is left out of the uptime calculation.' },
      { q: 'Which is a non-functional requirement?', o: ['Users can cancel a booking', 'Pages respond within 3 seconds', 'Admins can export a CSV', 'Users can reset a password'], a: 1,
        why: 'Response time is about how well the system works: 非機能要件. The others say what it does: 機能要件.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A spec line says: 「性能：ピーク時でも応答時間は2秒以内とする。稼働率は99.5%以上。」 Work out the monthly downtime for 99.5% (30 days), and write two questions (確認事項) you would send the client in Japanese.',
      hint: '0.5% of 43,200 minutes. Think about what “peak” means and how response time is measured.',
      solution: '99.5% leaves 0.5% × 43,200 = 216 minutes (3.6 hours) a month. Questions: 「ピーク時とは何ユーザー（何リクエスト/秒）を想定していますか。」「応答時間はどこからどこまでを計測しますか。」 Also ask whether planned downtime is excluded.',
      lang: 'notes'
    }
  },
  'tjr-release-notices': {
    quiz: [
      { q: 'Which release-note label can break your integration right away?', o: ['新機能', '改善', '不具合修正', '仕様変更'], a: 3,
        why: '仕様変更 means the behaviour changed. New features, improvements and bug fixes rarely break existing code.' },
      { q: 'What does 非推奨 mean?', o: ['Deprecated: still works but will be removed', 'Removed already', 'A hidden feature', 'A paid feature'], a: 0,
        why: '非推奨 (ひすいしょう) is “not recommended”: deprecated. 廃止 is when it is actually removed.' },
      { q: 'The per-request limit drops from 1,000 to 500. How many requests to fetch 2,300 records now?', o: ['3', '4', '5', '6'], a: 2,
        why: '2,300 ÷ 500 = 4.6, so you need 5 requests (round up). Before, 3 requests were enough.' },
      { q: 'Maintenance is 2:00〜4:00 JST on a Monday. When is that in UTC?', o: ['Monday 2:00〜4:00', 'Sunday 17:00〜19:00', 'Monday 11:00〜13:00', 'Sunday 7:00〜9:00'], a: 1,
        why: 'Subtract 9 hours: 2:00 JST Monday is 17:00 UTC on Sunday, and 4:00 JST is 19:00 UTC.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A vendor notice says: 「【仕様変更】日時はUTCではなくJSTで返却するように変更しました。【非推奨】v2のエンドポイントは2027年9月末で廃止予定です。」 Write the action items for your team.',
      hint: 'One change affects data right now; the other has a deadline. Think about stored timestamps.',
      solution: '1) Now: timestamps come back in JST (UTC+9), not UTC. Update parsing to read the offset or convert, and check data stored since the change. 2) Plan: v2 endpoints are deprecated and will be removed at the end of September 2027; schedule the migration well before then.',
      lang: 'notes'
    }
  }
});
