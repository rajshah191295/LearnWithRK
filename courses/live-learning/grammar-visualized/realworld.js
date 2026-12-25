/* Japanese Grammar Visualized track: Real-world lessons (level 'pro'): a deadline mix-up (まで vs までに),
 * the request ladder at work, and reading conditions in a Japanese spec.
 * Uses the engine in core.js (window.TGV). Every message, spec line and example is original, written for this track.
 * People, companies and figures are fictional examples (Hoshino Trading, Kumo Apps, Ms Ono, Dan, Ms Sato).
 * CSS: core.css (every class and id starts with tgrammarvis-). */
(function () {
  'use strict';
  var T = window.TGV, lesson = T.lesson, fail = T.fail;
  var S = [];

  /* ======================= 1. まで vs までに ======================= */
  /* the working week on the timeline: [pct, label] */
  var WEEK = [[6, 'Mon'], [26, 'Tue'], [46, 'Wed'], [66, 'Thu'], [86, 'Fri']];
  var FRI = WEEK[4][0], MON = WEEK[0][0], WED = WEEK[2][0];
  var DUE = '17'; /* the hour on Friday */
  if (WEEK.length !== 5 || FRI - MON !== 80) fail('gv-deadline-particles', 'week layout drifted');
  var CHAT = { by: ['までに = by', 'amber', 'A deadline: do it once, at any time up to the end of Friday.'],
    ask: ['〜てください', 'blue', 'A polite request from the client.'],
    until: ['まで = until', 'red', 'An action that keeps going up to that day.'],
    fix: ['までに + 結果', 'green', 'The fix: promise a result, by a date.'],
    ok: ['承知しました', 'purple', 'Business “understood”: stronger than わかりました.'],
    time: ['金曜日の' + DUE + '時', 'amber', 'Add the hour when it matters: no room for doubt.'],
    hum: ['お送りします', 'blue', 'Humble form of 送る: you are the one sending.'] };
  S.push(lesson({
    level: 'pro', key: 'p1', id: 'gv-deadline-particles', title: 'まで or までに? The Deadline Mix-up', pillar: 'Work Japanese', file: 'deadline-particles.md',
    tag: 'One small に turns “until” into “by”. On a calendar the difference is obvious: <b>まで</b> is a bar that runs to the date, <b>までに</b> is a dot anywhere before it.',
    moral: 'まで = keep going until · までに = done by · に = on that day',
    code: [
      '# Case: a deadline read two ways',
      'Client chat: 金曜日までに見積もりを送ってください',
      'までに = by (one action, before the deadline)',
      'まで = until (an action that lasts up to then)',
      '',
      '# Picture it on a calendar',
      '金曜日までに送る: send once, any time up to Friday',
      '金曜日まで待つ: keep waiting until Friday',
      '金曜日に送る: send on Friday itself',
      '',
      '# Starting points: から',
      '月曜日から金曜日まで作業します',
      '',
      '# Replying safely',
      'Say the date and the particle back',
      '承知しました。金曜日の17時までにお送りします。',
      'Add the hour when it matters'
    ],
    steps: [
      { at: ['# Case: a deadline read two ways', 'Client chat: 金曜日までに見積もりを送ってください'], head: ['クライアントからのチャット', '', 'kuraianto kara no chatto', 'a message from the client'],
        say: 'Ms Ono at Hoshino Trading writes to Dan at Kumo Apps. The key word is <b>までに</b>: it sets a deadline.',
        v: 'doc', d: { title: 'Chat · Hoshino Trading → Kumo Apps', keys: CHAT, on: ['by', 'ask'], lines: [
          [['ダンさん、お疲れさまです。小野です。']],
          [['新しい画面の見積もりを'], ['金曜日までに', 'by'], ['送って', 'ask'], ['ください。', 'ask']],
          [['よろしくお願いします。']]] } },
      { at: ['までに = by (one action, before the deadline)', '金曜日までに送る: send once, any time up to Friday'], head: ['までに ＝ 期限', 'までに ＝ きげん', 'made ni = kigen', 'までに = a deadline'],
        say: '<b>までに</b> draws a window that closes at the end of Friday. The action is one <b>dot</b> anywhere inside it: Wednesday is fine.',
        v: 'time', d: { ticks: WEEK, now: MON, nowLabel: 'today', bars: [[MON, FRI + 8, 'amber', 'any time in here', 1]], dots: [[WED, 'green', 'send ✓']], t: 'amber',
          s: ['金曜日までに送ります。', 'きんようびまでにおくります。', 'kin’yōbi made ni okurimasu.', 'I’ll send it by Friday.'] } },
      { at: ['まで = until (an action that lasts up to then)', '金曜日まで待つ: keep waiting until Friday'], head: ['まで ＝ ずっと', 'まで ＝ ずっと', 'made = zutto', 'まで = all the way until'],
        say: '<b>まで</b> without に is a solid <b>bar</b>: the action keeps going and stops on Friday. It fits lasting actions: wait, work, stay.',
        v: 'time', d: { ticks: WEEK, now: MON, nowLabel: 'today', bars: [[MON, FRI + 8, 'red', '待つ · waiting the whole time']], t: 'red',
          s: ['金曜日まで待ちます。', 'きんようびまでまちます。', 'kin’yōbi made machimasu.', 'I’ll wait until Friday.'] } },
      { at: ['金曜日に送る: send on Friday itself'], head: ['に ＝ その日', 'に ＝ そのひ', 'ni = sono hi', 'に = on that day'],
        say: 'And plain <b>に</b> is a dot <b>on</b> Friday itself: not before, not after.',
        v: 'time', d: { ticks: WEEK, now: MON, nowLabel: 'today', dots: [[FRI, 'blue', 'send on Friday']], t: 'blue',
          s: ['金曜日に送ります。', 'きんようびにおくります。', 'kin’yōbi ni okurimasu.', 'I’ll send it on Friday.'] } },
      { at: ['までに = by (one action, before the deadline)', 'まで = until (an action that lasts up to then)'], head: ['よくある間違い', 'よくあるまちがい', 'yoku aru machigai', 'common mistakes'],
        say: 'A one-time action needs <b>までに</b>; a lasting action needs <b>まで</b>. Mixing them is a classic mistake in work chat.',
        v: 'pairs', d: { items: [
          [['金曜日まで見積もりを送ります。', 'きんようびまでみつもりをおくります。', 'kin’yōbi made mitsumori o okurimasu.', 'I’ll keep sending until Friday (odd)'], ['金曜日までに見積もりを送ります。', 'きんようびまでにみつもりをおくります。', 'kin’yōbi made ni mitsumori o okurimasu.', 'I’ll send the estimate by Friday.'], 'Sending happens once: it needs a deadline, までに.'],
          [['5時までに会議室を使います。', 'ごじまでにかいぎしつをつかいます。', 'go-ji made ni kaigishitsu o tsukaimasu.', 'I’ll use it by five (odd)'], ['5時まで会議室を使います。', 'ごじまでかいぎしつをつかいます。', 'go-ji made kaigishitsu o tsukaimasu.', 'I’ll use the meeting room until five.'], 'Using a room lasts: it needs まで.']] } },
      { at: ['# Starting points: から', '月曜日から金曜日まで作業します'], head: ['から … まで', 'から … まで', 'kara … made', 'from … until'],
        say: '<b>から</b> adds the start of the bar. Together with まで it gives the full working window.',
        v: 'time', d: { ticks: WEEK, dots: [[MON, 'purple', 'から'], [FRI, 'purple', 'まで']], bars: [[MON, FRI, 'purple', '作業します · working']], t: 'purple',
          s: ['月曜日から金曜日まで作業します。', 'げつようびからきんようびまでさぎょうします。', 'getsuyōbi kara kin’yōbi made sagyō shimasu.', 'We’ll work on it from Monday to Friday.'] } },
      { at: ['まで = until (an action that lasts up to then)'], head: ['実際の行き違い', 'じっさいのいきちがい', 'jissai no ikichigai', 'a real mix-up'],
        say: 'Dan replied 「水曜日まで確認します」: “we will keep checking <b>until</b> Wednesday”. Ms Ono expected <b>results by</b> Wednesday. Nobody was wrong about the words, only about the bar and the dot.',
        v: 'doc', d: { title: 'Chat · Kumo Apps → Hoshino Trading', keys: CHAT, on: ['until', 'fix'], lines: [
          [['小野さん、テスト結果を'], ['水曜日まで', 'until'], ['確認します。']],
          [['<i>(better)</i> 確認結果を'], ['水曜日までに', 'fix'], ['お送りします。', 'fix']]] } },
      { at: ['# Replying safely', 'Say the date and the particle back', '承知しました。金曜日の17時までにお送りします。', 'Add the hour when it matters'], head: ['安全な返信', 'あんぜんなへんしん', 'anzen na henshin', 'a safe reply'],
        say: 'The safe reply <b>repeats the date and the particle</b>, and adds the hour. Now both sides see the same dot on the same calendar.',
        v: 'doc', d: { title: 'Chat · Kumo Apps → Hoshino Trading', keys: CHAT, on: ['ok', 'time', 'hum'], lines: [
          [['小野さん、'], ['承知しました', 'ok'], ['。']],
          [['見積もりは'], ['金曜日の' + DUE + '時', 'time'], ['までに'], ['お送りします', 'hum'], ['。']]] } },
      { at: ['までに = by (one action, before the deadline)', 'まで = until (an action that lasts up to then)', '金曜日に送る: send on Friday itself'], head: ['やってみよう', 'やってみよう', 'yatte miyō', 'your turn'], wait: 5800,
        say: 'Your turn: is it a bar, a dot before, or a dot on the day?',
        v: 'gap', d: { items: [
          ['申込書は月末', 'までに', '出してください。', 'もうしこみしょはげつまつ＿＿だしてください。', 'mōshikomisho wa getsumatsu ___ dashite kudasai.', 'Please submit the form by the end of the month.'],
          ['今日は夜8時', 'まで', 'オフィスにいます。', 'きょうはよるはちじ＿＿オフィスにいます。', 'kyō wa yoru hachi-ji ___ ofisu ni imasu.', 'I’ll be in the office until 8 p.m. today.'],
          ['会議は火曜日の10時', 'に', '始まります。', 'かいぎはかようびのじゅうじ＿＿はじまります。', 'kaigi wa kayōbi no jū-ji ___ hajimarimasu.', 'The meeting starts at 10 on Tuesday.']] } }
    ]
  }));

  /* ======================= 2. The request ladder ======================= */
  var LADDER = [['見て', 'casual', 'green'], ['見てください', 'polite order', 'blue'], ['見てもらえますか', 'asking a favour', 'blue'],
    ['見ていただけますか', 'business default', 'purple'], ['見ていただけないでしょうか', 'very soft', 'purple']];
  if (LADDER.some(function (r) { return r[0].indexOf('見て') !== 0; })) fail('gv-request-ladder', 'every rung starts from 見て');
  var lad = function (on, prev, s, n) { return { stops: LADDER, on: on, prev: prev, axis: ['direct', 'soft'], s: s, note: n }; };
  var MSG = { cush: ['Cushion phrase', 'amber', 'お忙しいところ恐縮ですが = sorry to bother you when you are busy.'],
    req: ['〜ていただけないでしょうか', 'purple', 'The very soft request: a big favour from a manager.'],
    why: ['Reason first', 'blue', 'Japanese requests usually give the reason before the ask.'],
    thx: ['Thanks in advance', 'green', 'よろしくお願いいたします closes almost every request.'] };
  S.push(lesson({
    level: 'pro', key: 'p2', id: 'gv-request-ladder', title: 'The Request Ladder at Work', pillar: 'Work Japanese', file: 'request-ladder.md',
    tag: 'One request, five rungs. Each step up adds grammar that <b>gives the other person more room</b>: a favour verb, a humble verb, a question, a negative.',
    moral: 'Match the rung to the person and the size of the ask',
    code: [
      '# One request, five levels',
      '見て: casual, friends only',
      '見てください: polite, but still an instruction',
      '見てもらえますか: asking a favour',
      '見ていただけますか: humble, the business default',
      '見ていただけないでしょうか: very soft, for big asks',
      '',
      '# The grammar behind the softness',
      'もらう / いただく = I receive the favour',
      'A question lets them say no',
      'A negative question (〜ないでしょうか) is softer still',
      '',
      '# Cushion words before the ask',
      'すみませんが · お忙しいところ恐縮ですが',
      '',
      '# Softer suggestions',
      '〜たらどうですか → 〜てはいかがでしょうか'
    ],
    steps: [
      { at: ['# One request, five levels', '見て: casual, friends only'], head: ['一段目', 'いちだんめ', 'ichi-danme', 'rung one'],
        say: 'The bare <b>て form</b> is a request between friends: 見て, “take a look”. To a colleague it can sound bossy.',
        v: 'scale', d: lad(0, 0, ['これ、見て。', 'これ、みて。', 'kore, mite.', 'Look at this. (casual)']) },
      { at: ['見てください: polite, but still an instruction'], head: ['二段目', 'にだんめ', 'ni-danme', 'rung two'],
        say: '<b>〜てください</b> is polite, but it is still an <b>instruction</b>. Fine for staff to customers about procedures; risky upward.',
        v: 'scale', d: lad(1, 0, ['この資料を見てください。', 'このしりょうをみてください。', 'kono shiryō o mite kudasai.', 'Please look at this document.'], 'Teachers, signs and staff use it a lot: ここに名前を書いてください.') },
      { at: ['見てもらえますか: asking a favour', '# The grammar behind the softness', 'もらう / いただく = I receive the favour', 'A question lets them say no'], head: ['三段目', 'さんだんめ', 'san-danme', 'rung three'],
        say: 'Now the verb becomes <b>もらう</b> (I receive) in the potential, as a <b>question</b>: “could I receive your looking?” That is a favour, not an order.',
        v: 'scale', d: lad(2, 1, ['この資料を見てもらえますか。', 'このしりょうをみてもらえますか。', 'kono shiryō o mite moraemasu ka.', 'Could you look at this document?'], 'Good with colleagues at your level.') },
      { at: ['見ていただけますか: humble, the business default'], head: ['四段目', 'よんだんめ', 'yon-danme', 'rung four'],
        say: 'Swap もらう for its humble twin <b>いただく</b>: 見ていただけますか. This is the everyday business default toward managers and clients.',
        v: 'scale', d: lad(3, 2, ['この資料を見ていただけますか。', 'このしりょうをみていただけますか。', 'kono shiryō o mite itadakemasu ka.', 'Would you be able to look at this document?']) },
      { at: ['見ていただけないでしょうか: very soft, for big asks', 'A negative question (〜ないでしょうか) is softer still'], head: ['五段目', 'ごだんめ', 'go-danme', 'rung five'],
        say: 'The top rung asks in the <b>negative</b> with でしょうか: “wouldn’t you possibly …?”. Keep it for big or unusual favours.',
        v: 'scale', d: lad(4, 3, ['この資料を見ていただけないでしょうか。', 'このしりょうをみていただけないでしょうか。', 'kono shiryō o mite itadakenai deshō ka.', 'I wonder if you could possibly look at this document.'], 'Using it for tiny things sounds distant or sarcastic.') },
      { at: ['もらう / いただく = I receive the favour'], head: ['いただく ＝ 受け取る', 'いただく ＝ うけとる', 'itadaku = uketoru', 'いただく = I receive'],
        say: 'Why is いただく polite? The arrow shows it: the <b>manager gives</b> the favour, and <b>I receive</b> it humbly. The request points the credit at them.',
        v: 'arrows', d: { ppl: [['佐藤課長', 'section chief', 'purple'], ['ダン', 'me', 'blue']], zone: [1], zl: 'my side', ar: [[0, 1, 'checks the deck for me', 'purple'], [0, 1, 'いただく · I receive it', 'blue', 1]], hap: [1],
          s: ['佐藤課長に資料を確認していただきました。', 'さとうかちょうにしりょうをかくにんしていただきました。', 'Satō kachō ni shiryō o kakunin shite itadakimashita.', 'Ms Sato, our section chief, kindly checked the deck for me.'] } },
      { at: ['# Cushion words before the ask', 'すみませんが · お忙しいところ恐縮ですが'], head: ['実際のメッセージ', 'じっさいのメッセージ', 'jissai no messēji', 'a real message'],
        say: 'A real request to the section chief: <b>cushion</b>, <b>reason</b>, then the top-rung ask, then thanks. The grammar and the order both carry the politeness.',
        v: 'doc', d: { title: 'Chat · Dan → Ms Sato (section chief)', keys: MSG, on: ['cush', 'why', 'req', 'thx'], lines: [
          [['佐藤課長、'], ['お忙しいところ恐縮ですが', 'cush'], ['、']],
          [['明日のお客様向けの提案資料が', 'why'], ['できました。', 'why']],
          [['今日中に一度'], ['見ていただけないでしょうか', 'req'], ['。']],
          [['よろしくお願いいたします。', 'thx']]] } },
      { at: ['# Softer suggestions', '〜たらどうですか → 〜てはいかがでしょうか'], head: ['提案も同じ', 'ていあんもおなじ', 'teian mo onaji', 'suggestions work the same way'],
        say: 'Suggestions have a ladder too. 〜たらどうですか is fine with friends; with a client, step up to <b>〜てはいかがでしょうか</b>.',
        v: 'pairs', d: { items: [
          [['（お客様に）A案にしたらどうですか。', '（おきゃくさまに）Aあんにしたらどうですか。', '(okyakusama ni) A-an ni shitara dō desu ka.', 'Why don’t you go with plan A? (too direct for a client)'], ['A案にしてはいかがでしょうか。', 'Aあんにしてはいかがでしょうか。', 'A-an ni shite wa ikaga deshō ka.', 'Might plan A be a good choice?'], 'いかが is the polite どう; でしょうか softens the question.'],
          [['（課長に）手伝ってあげましょうか。', '（かちょうに）てつだってあげましょうか。', '(kachō ni) tetsudatte agemashō ka.', 'Shall I help you (as a favour)? (sounds superior)'], ['何かお手伝いしましょうか。', 'なにかおてつだいしましょうか。', 'nanika otetsudai shimashō ka.', 'Is there anything I can help with?'], 'Offer with お〜しましょうか, never 〜てあげる upward.']] } },
      { at: ['見てもらえますか: asking a favour', '見ていただけますか: humble, the business default', '見ていただけないでしょうか: very soft, for big asks'], head: ['やってみよう', 'やってみよう', 'yatte miyō', 'your turn'], wait: 5800,
        say: 'Your turn: pick the rung that fits the person.',
        v: 'gap', d: { items: [
          ['（同僚に）このメール、ちょっと', '見てもらえる', '？', '（どうりょうに）このメール、ちょっと＿＿？', '(dōryō ni) kono mēru, chotto ___?', 'To a colleague: Could you check this email quickly?'],
          ['（取引先に）来週の会議の日程を変更して', 'いただけますか', '。', '（とりひきさきに）らいしゅうのかいぎのにっていをへんこうして＿＿。', '(torihikisaki ni) raishū no kaigi no nittei o henkō shite ___.', 'To a client: Would it be possible to move next week’s meeting?'],
          ['（部長に）推薦状を書いて', 'いただけないでしょうか', '。', '（ぶちょうに）すいせんじょうをかいて＿＿。', '(buchō ni) suisenjō o kaite ___.', 'To a senior manager: Could you possibly write me a reference letter?']] } }
    ]
  }));

  /* ======================= 3. Reading a spec ======================= */
  var MAX_FAIL = 5, LOCK_MIN = 30, MIN_LEN = 8;
  /* timeline: five failed attempts, then the lock of LOCK_MIN minutes drawn to scale (1 min = 1.5 %) */
  var ATT = [8, 14, 20, 26, 32];
  var LOCK_FROM = ATT[ATT.length - 1], LOCK_TO = LOCK_FROM + LOCK_MIN * 1.5;
  if (ATT.length !== MAX_FAIL || LOCK_TO !== 77) fail('gv-reading-specs', 'lock timeline drifted');
  /* the English labels below spell out 5 tries and 30 minutes: keep them in step with the data */
  if (MAX_FAIL !== 5 || LOCK_MIN !== 30 || MIN_LEN !== 8) fail('gv-reading-specs', 'labels assume 5 tries, 30 minutes, 8 characters');
  var SPEC = { case: ['〜場合は', 'amber', 'In the case that: the formal “if” of specs and manuals.'],
    num: [MAX_FAIL + '回 · ' + LOCK_MIN + '分間', 'gray', 'The numbers: check them against the test plan.'],
    even: ['〜ても', 'red', 'Even if: the result does not change.'],
    must: ['〜なければならない', 'purple', 'Must: literally “if not, it will not do”.'],
    need: ['〜なくてもよい', 'green', 'Need not: optional, not forbidden.'],
    only: ['〜場合のみ', 'blue', 'Only in the case that: everyone else cannot.'] };
  var SPEC_LINES = [
    [['パスワードを' + MAX_FAIL + '回続けて間違えた', 'num'], ['場合は', 'case'], ['、' + LOCK_MIN + '分間ロックする。']],
    [['ロック中は、正しいパスワードを入力し'], ['ても', 'even'], ['、ログインできない。']],
    [['パスワードは' + MIN_LEN + '文字以上で'], ['なければならない', 'must'], ['。']],
    [['記号は入れ'], ['なくてもよい', 'need'], ['。']],
    [['管理者の'], ['場合のみ', 'only'], ['、ロックを解除できる。']]];
  S.push(lesson({
    level: 'pro', key: 'p3', id: 'gv-reading-specs', title: 'Reading a Spec: Conditions and Exceptions', pillar: 'Work Japanese', file: 'reading-specs.md',
    tag: 'Japanese specs pack their logic into endings: <b>場合は</b>, <b>ても</b>, <b>なければならない</b>, <b>なくてもよい</b>, <b>のみ</b>. Turn each one into an arrow before you build or test.',
    moral: 'Turn every ending into an arrow before you build or test',
    code: [
      '# Case: a login spec from a client',
      'Kumo Apps builds the login screen for Hoshino Trading',
      '',
      '# The formal “if”: 〜場合は',
      'パスワードを5回続けて間違えた場合は、30分間ロックする',
      '',
      '# Even if: 〜ても',
      '正しいパスワードを入力しても、ログインできない',
      '',
      '# Must, must not, need not',
      '〜なければならない = must',
      '〜てはいけない = must not',
      '〜なくてもよい = need not (optional)',
      '',
      '# Only: 〜場合のみ',
      '管理者の場合のみ、ロックを解除できる',
      '',
      '# Habit',
      'Draw each condition as an arrow before you code or test'
    ],
    steps: [
      { at: ['# Case: a login spec from a client', 'Kumo Apps builds the login screen for Hoshino Trading'], head: ['ログイン仕様書', 'ログインしようしょ', 'roguin shiyōsho', 'the login spec'],
        say: 'Hoshino Trading sends Kumo Apps a short spec. Five lines, and nearly all the logic lives in the <b>endings</b>.',
        v: 'doc', d: { title: '【ログイン仕様】 Hoshino Trading', keys: SPEC, on: ['case', 'must', 'only'], lines: SPEC_LINES } },
      { at: ['# The formal “if”: 〜場合は', 'パスワードを5回続けて間違えた場合は、30分間ロックする'], head: ['〜場合は', '〜ばあいは', '… baai wa', 'in the case that'],
        say: '<b>場合は</b> is the formal “if” of documents: when the condition is met, the rule fires. Read it as a gated arrow.',
        v: 'cond', d: { a: [MAX_FAIL + '回続けて間違えた', 'wrong 5 times in a row'], b: [LOCK_MIN + '分間ロックする', 'lock for 30 minutes'], p: '場合は', lab: 'in the case that', mode: 'gate', t: 'amber' } },
      { at: ['パスワードを5回続けて間違えた場合は、30分間ロックする'], head: ['数字を確かめる', 'すうじをたしかめる', 'sūji o tashikameru', 'check the numbers'],
        say: 'Put the numbers on a timeline: the <b>5th</b> wrong try starts a <b>30-minute</b> lock. 続けて means in a row: a correct login resets the count.',
        v: 'time', d: { ticks: [[ATT[0], '1st try'], [ATT[4], '5th try'], [LOCK_TO, '+30 min']], dotDelay: 150,
          dots: ATT.map(function (p, k) { return [p, 'red', k === ATT.length - 1 ? '✗ ×' + MAX_FAIL : '']; }), bars: [[LOCK_FROM, LOCK_TO, 'amber', 'locked · 30 min']], t: 'amber',
          s: ['5回続けて間違えると、30分間ロックされる。', 'ごかいつづけてまちがえると、さんじゅっぷんかんロックされる。', 'go-kai tsuzukete machigaeru to, sanjuppun-kan rokku sareru.', 'Five wrong tries in a row lock the account for 30 minutes.'] } },
      { at: ['# Even if: 〜ても', '正しいパスワードを入力しても、ログインできない'], head: ['〜ても', '〜ても', '… te mo', 'even if'],
        say: '<b>ても</b> cuts the arrow: even if A happens, B stays the same. During the lock, even the right password does not get in.',
        v: 'cond', d: { a: ['正しいパスワードを入力する', 'enter the right password'], b: ['ログインできない', 'still cannot log in'], p: 'ても', lab: 'even if', mode: 'even', t: 'red', bh: 'unchanged',
          s: ['ロック中は、正しいパスワードを入力しても、ログインできない。', 'ロックちゅうは、ただしいパスワードをにゅうりょくしても、ログインできない。', 'rokku-chū wa, tadashii pasuwādo o nyūryoku shite mo, roguin dekinai.', 'While locked, you cannot log in even with the right password.'] } },
      { at: ['# Must, must not, need not', '〜なければならない = must'], head: ['〜なければならない', '〜なければならない', '… nakereba naranai', 'must'],
        say: 'Split it into blocks: <b>なければ</b> (if it is not) + <b>ならない</b> (it will not do). “If not 8 or more, no good” = must be 8 or more.',
        v: 'blocks', d: { ch: [[MIN_LEN + '文字以上で', '', 'is 8+ characters', 'gray'], ['なければ', '', 'if not', 'red'], ['ならない', '', 'it won’t do', 'red']], on: [1, 2],
          en: 'パスワードは8文字以上でなければならない。 The password must be at least 8 characters.', note: 'Spoken short forms: 〜なきゃ, 〜なくちゃ.' } },
      { at: ['〜なければならない = must', '〜てはいけない = must not', '〜なくてもよい = need not (optional)'], head: ['義務と許可', 'ぎむときょか', 'gimu to kyoka', 'must and may'],
        say: 'Four endings decide what the code must, must not, need not and may do. Test cases come straight from them.',
        v: 'rows', d: { cols: ['ending', 'means', 'test it as'], ct: ['purple', 'gray', 'blue'], w: '1.3fr 0.9fr 1.4fr', rows: [
          [['〜なければならない', 'nakereba naranai'], 'must (required)', 'reject anything shorter'],
          [['〜てはいけない', 'te wa ikenai'], 'must not', 'reject it if present'],
          [['〜なくてもよい', 'nakute mo yoi'], 'need not', 'accept with or without it'],
          [['〜てもよい', 'te mo yoi'], 'may', 'accept it, never require it']] } },
      { at: ['〜なくてもよい = need not (optional)'], head: ['実際のバグ', 'じっさいのバグ', 'jissai no bagu', 'a real defect'],
        say: 'A tester read <b>なくてもよい</b> as “must not”, and the build rejected passwords with symbols. The spec only said symbols are <b>optional</b>.',
        v: 'pairs', d: { items: [
          [['記号は入れてはいけない。', 'きごうはいれてはいけない。', 'kigō wa irete wa ikenai.', 'Symbols must not be used. (how it was read)'], ['記号は入れなくてもよい。', 'きごうはいれなくてもよい。', 'kigō wa irenakute mo yoi.', 'Symbols are optional. (what it says)'], 'Fix: accept passwords with and without symbols, and add both to the test plan.']] } },
      { at: ['# Only: 〜場合のみ', '管理者の場合のみ、ロックを解除できる'], head: ['〜場合のみ', '〜ばあいのみ', '… baai nomi', 'only in the case that'],
        say: '<b>のみ</b> (written “only”) closes the gate for everyone else: only an administrator can unlock. Test the <b>no</b> path too.',
        v: 'cond', d: { a: ['管理者である', 'the user is an administrator'], b: ['ロックを解除できる', 'can unlock the account'], p: '場合のみ', lab: 'only in that case', mode: 'gate', t: 'blue',
          s: ['管理者の場合のみ、ロックを解除できる。', 'かんりしゃのばあいのみ、ロックをかいじょできる。', 'kanrisha no baai nomi, rokku o kaijo dekiru.', 'Only administrators can unlock an account.'] } },
      { at: ['# Habit', 'Draw each condition as an arrow before you code or test'], head: ['やってみよう', 'やってみよう', 'yatte miyō', 'your turn'], wait: 5800,
        say: 'Your turn: fill in the ending the spec needs.',
        v: 'gap', d: { items: [
          ['エラーが起きた', '場合は', '、管理者にメールを送る。', 'エラーがおきた＿＿、かんりしゃにメールをおくる。', 'erā ga okita ___, kanrisha ni mēru o okuru.', 'If an error occurs, send an email to the administrator.'],
          ['画面を閉じ', 'ても', '、入力したデータは消えない。', 'がめんをとじ＿＿、にゅうりょくしたデータはきえない。', 'gamen o toji___, nyūryoku shita dēta wa kienai.', 'Even if you close the screen, the data you entered is kept.'],
          ['メールアドレスは必ず入力し', 'なければならない', '。', 'メールアドレスはかならずにゅうりょくし＿＿。', 'mēru adoresu wa kanarazu nyūryoku shi___.', 'An email address must be entered.']] } }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'gv-deadline-particles': {
      facts: [['までに', 'By: the latest time for a one-off action'],
        ['まで', 'Until: an action or state that lasts up to then'],
        ['に', 'At or on: one point in time'],
        ['承知しました', 'Business “understood”, safer than わかりました with clients']],
      pitfalls: ['Writing 金曜日まで送ります: sending is one action, so it needs までに.',
        'Leaving out the hour: 金曜日まで can mean the end of the working day or midnight to different readers.',
        'Replying only はい to a deadline message: repeat the date so any mix-up shows at once.'],
      uses: ['Confirming deliverables with a Japanese client: 〇日の〇時までにお送りします.',
        'Booking rooms and resources: 会議室は15時まで使えます.'],
      interview: [{ q: 'What is the difference between 5時まで働く and 5時までに帰る?', a: 'まで: the working lasts until five. までに: the going home happens once, at five at the latest.' },
        { q: 'How would you confirm a deadline in a Japanese work chat?', a: 'Repeat date, time and particle with a humble verb: 承知しました。金曜日の17時までにお送りします。' }]
    },
    'gv-request-ladder': {
      facts: [['〜てください', 'Polite instruction; common for procedures and signs'],
        ['〜てもらえますか', 'Asking a favour (I receive the action)'],
        ['〜ていただけますか', 'Humble favour request; the business default'],
        ['〜ていただけないでしょうか', 'Negative question with でしょうか: the softest everyday rung'],
        ['クッション言葉', 'Cushion words before an ask: 恐れ入りますが, お手数ですが, 恐縮ですが']],
      pitfalls: ['Using 〜てください to a manager for a favour: it sounds like an order.',
        'Using the top rung for tiny things: it sounds distant or sarcastic.',
        'Making the request first and the reason later: Japanese messages usually give the reason first.'],
      uses: ['Asking a manager to review a document before a client meeting.',
        'Asking a client to change a meeting date: 日程を変更していただけますでしょうか.'],
      interview: [{ q: 'Why does 〜ていただけますか sound more polite than 〜てください?', a: 'It turns an instruction into a question about receiving a favour, using the humble いただく, so the other person can decline.' },
        { q: 'What is a cushion word (クッション言葉)?', a: 'A softening phrase before a request, such as お忙しいところ恐縮ですが, that acknowledges the trouble you are causing.' }]
    },
    'gv-reading-specs': {
      facts: [['仕様書 (shiyōsho)', 'Specification document'],
        ['〜場合は', 'In the case that: the formal “if” of documents'],
        ['〜ても', 'Even if: the result stays the same'],
        ['〜なければならない', 'Must'],
        ['〜なくてもよい', 'Need not: optional'],
        ['〜のみ', 'Only: written form of だけ']],
      pitfalls: ['Reading なくてもよい (need not) as てはいけない (must not).',
        'Missing 続けて (in a row): failures that are not consecutive should not lock the account.',
        'Testing only the “yes” path of 場合のみ: also check that non-administrators cannot unlock.'],
      uses: ['Turning a Japanese spec into test cases: one case per condition, one per exception.',
        'Writing questions back to the client: 「記号は必須ではない」という理解でよろしいでしょうか.'],
      interview: [{ q: 'How do you read 〜なければならない?', a: 'なければ (if it is not) + ならない (it will not do): “must”. Spoken forms are 〜なきゃ and 〜なくちゃ.' },
        { q: 'A spec says 管理者の場合のみ削除できる. Which test cases do you write?', a: 'An administrator can delete, and every other role cannot: test both the allowed path and the blocked path.' }]
    }
  });
})();
