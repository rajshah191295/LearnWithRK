/* Japanese Through Tech track: Real-world lessons (level 'pro'): an incident report for a Japanese client,
 * a requirements document with an SLA, release notes and a maintenance notice.
 * Uses the stage engine window.TJR from core.js. Every report, spec and notice is original, written for this
 * track; companies, services, dates and figures are fictional. Times are JST (UTC+9, no daylight saving).
 * CSS: realworld.css (every class and id starts with tjr-). */
(function () {
  'use strict';
  var T = window.TJR, lesson = T.lesson, fail = T.fail;
  var S = [];
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };
  var hm = function (min) { return Math.floor(min / 60) + ':' + pad(min % 60); };        /* minutes after midnight -> h:mm */
  var utc = function (min) { return hm(((min - 9 * 60) % 1440 + 1440) % 1440); };       /* JST minutes -> UTC h:mm */

  /* ======================= 10. Incident report ======================= */
  /* timeline in minutes after midnight, JST */
  var IN_T = { start: 10 * 60 + 12, detect: 10 * 60 + 25, cause: 10 * 60 + 58, temp: 11 * 60 + 20, end: 11 * 60 + 47 };
  var IN_DUR = IN_T.end - IN_T.start;
  if (IN_DUR !== 95 || hm(IN_T.start) !== '10:12' || hm(IN_T.end) !== '11:47') fail('tjr-incident-report', 'timeline drifted');
  if (utc(IN_T.start) !== '1:12' || utc(IN_T.end) !== '2:47') fail('tjr-incident-report', 'UTC drifted');
  var IN_FROM = 10 * 60, IN_SPAN = 120;
  var pct = function (m) { return Math.round((m - IN_FROM) / IN_SPAN * 1000) / 10; };
  var IN_LINES = [
    [['件名：予約サイトへのアクセス障害について']],
    [['発生日時', 'a'], ['：2026年11月18日 ' + hm(IN_T.start)]],
    [['復旧日時', 'b'], ['：2026年11月18日 ' + hm(IN_T.end)]],
    [['影響範囲', 'c'], ['：予約サイトの全ユーザー']],
    [['原因', 'd'], ['：SSL証明書の有効期限切れ']],
    [['暫定対応', 'e'], ['：証明書を手動で更新']],
    [['恒久対策', 'f'], ['：自動更新と期限アラートを導入']]
  ];
  var IN_KEYS = {
    a: ['発生日時 hassei nichiji', 'red', 'when it started'],
    b: ['復旧日時 fukkyū nichiji', 'green', 'when service came back'],
    c: ['影響範囲 eikyō han’i', 'amber', 'who or what was affected'],
    d: ['原因 gen’in', 'purple', 'the cause'],
    e: ['暫定対応 zantei taiō', 'blue', 'the quick, temporary fix'],
    f: ['恒久対策 kōkyū taisaku', 'green', 'the lasting fix']
  };
  var inDoc = function (on) { return { kind: '障害報告書 · 株式会社ミナモ', title: '予約サイト アクセス障害のご報告', lines: IN_LINES, keys: IN_KEYS, on: on }; };
  S.push(lesson({
    level: 'pro', key: 'p1', id: 'tjr-incident-report', title: 'Reading an Incident Report', pillar: 'Incidents', file: 'incident-report.md',
    tag: 'Japanese clients expect an incident report (障害報告書) in a <b>fixed structure</b>: when, impact, cause, temporary fix, lasting fix. Read one, and check its numbers.',
    moral: 'Read the fixed sections, check the times, and look for a real prevention plan',
    code: [
      '# Incident report · 障害報告書',
      'Japanese clients expect a fixed structure',
      '',
      '# Sections',
      '発生日時 はっせいにちじ = when it started',
      '復旧日時 ふっきゅうにちじ = when it was restored',
      '影響範囲 えいきょうはんい = who was affected',
      '原因 げんいん = cause',
      '暫定対応 ざんていたいおう = temporary fix',
      '恒久対策 こうきゅうたいさく = lasting fix',
      '再発防止策 さいはつぼうしさく = prevention',
      '',
      '# Phrases',
      '〜が判明しました = it became clear that',
      '〜を実施しました = we carried out',
      'ご迷惑をおかけし、申し訳ございません = we apologise for the trouble',
      '',
      '# Check the numbers',
      'Duration = 復旧日時 − 発生日時',
      'Times are JST (UTC+9)'
    ],
    steps: [
      { at: ['# Incident report · 障害報告書', 'Japanese clients expect a fixed structure'], head: ['障害報告書', 'しょうがいほうこくしょ', '', 'an incident report'],
        say: 'The reservation site of a fictional company, Minamo, was down for over an hour. This is the report sent to the client. It always has the <b>same sections</b>.',
        v: 'doc', d: inDoc([]) },
      { at: ['# Sections', '発生日時 はっせいにちじ = when it started', '復旧日時 ふっきゅうにちじ = when it was restored', '影響範囲 えいきょうはんい = who was affected', '原因 げんいん = cause'], head: ['項目を読む', 'こうもくをよむ', '', 'reading the sections'],
        say: 'First the facts: <b>発生日時</b> (start), <b>復旧日時</b> (restored), <b>影響範囲</b> (impact) and <b>原因</b> (cause).',
        v: 'doc', d: inDoc(['a', 'b', 'c', 'd']) },
      { at: ['# Check the numbers', 'Duration = 復旧日時 − 発生日時'], head: ['時系列', 'じけいれつ', '', 'the timeline'],
        say: 'Rebuild the timeline and check the numbers: 10:12 to 11:47 is <b>' + IN_DUR + ' minutes</b>. Note that detection took 13 minutes: a client will ask why.',
        v: 'time', d: { ticks: [[0, '10:00'], [25, '10:30'], [50, '11:00'], [75, '11:30'], [100, '12:00']],
          bars: [[pct(IN_T.start), pct(IN_T.end), 'red', '停止 ' + IN_DUR + '分']],
          dots: [[pct(IN_T.start), 'red', '発生 ' + hm(IN_T.start)], [pct(IN_T.detect), 'amber', '検知 ' + hm(IN_T.detect)], [pct(IN_T.cause), 'purple', '原因特定 ' + hm(IN_T.cause)],
            [pct(IN_T.temp), 'blue', '暫定対応 ' + hm(IN_T.temp)], [pct(IN_T.end), 'green', '復旧 ' + hm(IN_T.end)]],
          note: '検知 = detected · 原因特定 = cause found · 復旧 = restored' } },
      { at: ['原因 げんいん = cause', '〜が判明しました = it became clear that'], head: ['原因の文', 'げんいんのぶん', '', 'the cause sentence'],
        say: 'In the body, the cause comes with <b>〜が判明しました</b>, “it became clear that”. The SSL certificate had expired.',
        v: 'split', d: { src: '原因', segs: [['SSL証明書の', 'えすえすえるしょうめいしょの', 'the SSL certificate’s', 'blue', 'what'], ['有効期限切れが', 'ゆうこうきげんぎれが', 'expiry', 'red', 'problem'],
          ['原因であることが', 'げんいんであることが', 'being the cause', 'purple'], ['判明しました', 'はんめいしました', 'became clear', 'amber', 'finding']], en: 'It became clear that the cause was an expired SSL certificate.' } },
      { at: ['暫定対応 ざんていたいおう = temporary fix', '恒久対策 こうきゅうたいさく = lasting fix', '再発防止策 さいはつぼうしさく = prevention'], head: ['暫定と恒久', 'ざんていとこうきゅう', '', 'temporary and lasting'],
        say: 'Japanese reports always split the fix in two: <b>暫定対応</b> got the site back today; <b>恒久対策</b> stops it happening again.',
        v: 'flow', d: { fh: '暫定対応 · temporary', from: ['証明書を手動で更新', 'しょうめいしょをしゅどうでこうしん', '', 'renewed the certificate by hand'], via: ['then', 'so it never recurs'],
          th: '恒久対策 · lasting', to: ['自動更新と期限アラート', 'じどうこうしんときげんあらーと', '', 'auto-renewal and expiry alerts'], t: 'green',
          chips: ['再発防止策 = prevention plan', '〜を実施しました = we carried out'] } },
      { at: ['ご迷惑をおかけし、申し訳ございません = we apologise for the trouble'], head: ['お詫びの文', 'おわびのぶん', '', 'the apology'],
        say: 'Every report to a Japanese client opens or closes with a formal <b>apology</b>. It is expected, whoever was at fault.',
        v: 'split', d: { segs: [['ご迷惑を', 'ごめいわくを', 'trouble', 'amber'], ['おかけし、', '', 'having caused', 'amber'], ['誠に', 'まことに', 'sincerely', 'purple'], ['申し訳ございません', 'もうしわけございません', 'we apologise', 'red', 'apology']],
          en: 'We sincerely apologise for the trouble we caused.' } },
      { at: ['Times are JST (UTC+9)'], head: ['時刻の変換', 'じこくのへんかん', '', 'converting the times'],
        say: 'Times in Japanese reports are <b>JST</b>, UTC+9, with no daylight saving. For a global team, subtract 9 hours.',
        v: 'rows', d: { cols: ['event', 'JST', 'UTC'], ct: ['purple', 'red', 'blue'], w: '1.3fr 1fr 1fr', rows: [
          [['発生', 'started'], [hm(IN_T.start), ''], [utc(IN_T.start), '']],
          [['検知', 'detected'], [hm(IN_T.detect), ''], [utc(IN_T.detect), '']],
          [['復旧', 'restored'], [hm(IN_T.end), ''], [utc(IN_T.end), '']]],
          note: 'Same day here; a JST time before 9:00 falls on the <b>previous day</b> in UTC.' } },
      { at: ['再発防止策 さいはつぼうしさく = prevention', '影響範囲 えいきょうはんい = who was affected'], head: ['報告書のチェック', 'ほうこくしょのちぇっく', '', 'reviewing the report'],
        say: 'Before it goes to the client, review it the way they will. Two gaps stand out: the impact has no number, and prevention has no owner or date.',
        v: 'check', d: { items: [
          ['所要時間 ' + IN_DUR + '分が時刻と一致', 'green', '✓ OK', '10:12 → 11:47 checks out'],
          ['暫定対応と恒久対策が分かれている', 'green', '✓ OK', 'both fixes are listed'],
          ['影響範囲：「全ユーザー」のみ', 'amber', '△ vague', 'add numbers: how many bookings failed?'],
          ['再発防止策に担当と期限がない', 'red', '✗ missing', 'name an owner and a date']] } }
    ]
  }));

  /* ======================= 11. Requirements and SLA ======================= */
  var MONTH_MIN = 30 * 24 * 60;
  var downMin = function (p) { return Math.round(MONTH_MIN * (100 - p) / 100 * 100) / 100; };
  var SLA = [99, 99.5, 99.9, 99.99];
  var SLA_DOWN = SLA.map(downMin);
  if (SLA_DOWN.join() !== '432,216,43.2,4.32') fail('tjr-requirements', 'uptime math drifted');
  var RQ_LINES = [
    [['可用性', 'a'], ['：稼働率'], ['99.9%以上', 'n1'], ['('], ['計画停止を除く', 'ex'], [')']],
    [['性能', 'b'], ['：通常時の応答時間は'], ['3秒以内', 'n2'], ['とする']],
    [['同時接続数', 'c'], ['：500ユーザー']],
    [['保守', 'd'], ['：平日9:00〜18:00 (JST)']]
  ];
  var RQ_KEYS = {
    a: ['可用性 kayōsei', 'blue', 'availability'],
    b: ['性能 seinō', 'purple', 'performance'],
    c: ['同時接続数 dōji setsuzokusū', 'amber', 'concurrent users'],
    d: ['保守 hoshu', 'gray', 'support hours'],
    n1: ['99.9%以上', 'green', 'uptime of at least 99.9%'],
    n2: ['3秒以内 ibyō inai', 'green', 'within 3 seconds'],
    ex: ['計画停止を除く', 'red', 'planned downtime does not count']
  };
  var rqDoc = function (on) { return { kind: '要件定義書 · 非機能要件', title: '4. 非機能要件 (抜粋)', lines: RQ_LINES, keys: RQ_KEYS, on: on }; };
  var RQ_PHASES = [['要件定義', 'ようけんていぎ', 'requirements', 'purple'], ['基本設計', 'きほんせっけい', 'basic design', 'blue'], ['詳細設計', 'しょうさいせっけい', 'detailed design', 'blue'],
    ['製造', 'せいぞう', 'build', 'green'], ['テスト', '', 'testing', 'amber'], ['検収', 'けんしゅう', 'acceptance', 'red']];
  S.push(lesson({
    level: 'pro', key: 'p2', id: 'tjr-requirements', title: 'Requirements Docs and SLAs', pillar: 'Projects', file: 'requirements-sla.md',
    tag: 'Japanese system projects run on a <b>requirements document</b> (要件定義書) and fixed phases. Read the non-functional part, and do the uptime maths yourself.',
    moral: 'Know the phases, read 非機能要件 closely, turn every % into minutes, and ask about vague words',
    code: [
      '# Requirements doc · 要件定義書',
      'Japanese SI projects run in fixed phases',
      '',
      '# Phases',
      '要件定義 = requirements',
      '基本設計 = basic (external) design',
      '詳細設計 = detailed (internal) design',
      '製造 = build · テスト = testing',
      '検収 けんしゅう = client acceptance',
      '',
      '# Test levels (V-model)',
      '詳細設計 ↔ 単体テスト unit test',
      '基本設計 ↔ 結合テスト integration test',
      '要件定義 ↔ 総合テスト system test',
      '',
      '# Requirement types',
      '機能要件 きのうようけん = functional',
      '非機能要件 ひきのうようけん = non-functional',
      '可用性 · 性能 · 保守 = availability · performance · support',
      '稼働率 かどうりつ = uptime rate',
      '',
      '# Numbers to check',
      '99.9% of 30 days = 43.2 min down',
      '計画停止を除く = planned downtime excluded',
      '「通常時」? = ask what “normal” means'
    ],
    steps: [
      { at: ['# Requirements doc · 要件定義書', 'Japanese SI projects run in fixed phases', '# Phases'], head: ['開発の工程', 'かいはつのこうてい', '', 'project phases'],
        say: 'Many Japanese system projects, often built by an SI company (エスアイヤー), run in <b>fixed phases</b>, waterfall style, ending in the client’s acceptance, 検収.',
        v: 'chain', d: { items: RQ_PHASES, on: 0, sub: 'Each phase ends with a <b>document</b> the client reviews and approves.' } },
      { at: ['要件定義 = requirements', '基本設計 = basic (external) design', '詳細設計 = detailed (internal) design', '製造 = build · テスト = testing', '検収 けんしゅう = client acceptance'], head: ['工程と成果物', 'こうていとせいかぶつ', '', 'phases and deliverables'],
        say: '<b>基本設計</b> is what users see (screens, outputs); <b>詳細設計</b> is how it works inside. <b>検収</b> is the formal acceptance that usually triggers payment.',
        v: 'rows', d: { cols: ['phase', 'meaning', 'document'], ct: ['purple', 'green', 'blue'], w: '1fr 1.2fr 1.2fr', rows: [
          [['要件定義', 'ようけんていぎ'], ['what to build', ''], ['要件定義書', 'requirements doc']],
          [['基本設計', 'きほんせっけい'], ['what users see', ''], ['基本設計書', 'basic design doc']],
          [['詳細設計', 'しょうさいせっけい'], ['how it works inside', ''], ['詳細設計書', 'detailed design doc']],
          [['検収', 'けんしゅう'], ['client acceptance', ''], ['検収書', 'acceptance form']]] } },
      { at: ['# Test levels (V-model)', '詳細設計 ↔ 単体テスト unit test', '基本設計 ↔ 結合テスト integration test', '要件定義 ↔ 総合テスト system test'], head: ['V字モデル', 'ぶいじもでる', '', 'the V-model'],
        say: 'Each design level has a matching test level: <b>単体</b> (unit), <b>結合</b> (integration), <b>総合</b> (system). Teams may name them slightly differently, so check the project’s own list.',
        v: 'rows', d: { cols: ['design', '↔', 'test'], ct: ['blue', 'gray', 'amber'], w: '1.2fr 50px 1.4fr', rows: [
          [['要件定義', 'requirements'], '↔', ['総合テスト', 'system test']],
          [['基本設計', 'basic design'], '↔', ['結合テスト', 'integration test']],
          [['詳細設計', 'detailed design'], '↔', ['単体テスト', 'unit test']]] } },
      { at: ['# Requirement types', '機能要件 きのうようけん = functional', '非機能要件 ひきのうようけん = non-functional'], head: ['機能と非機能', 'きのうとひきのう', '', 'functional and non-functional'],
        say: '<b>機能要件</b> says what the system does; <b>非機能要件</b> says how well: speed, uptime, security, support. Disputes usually start in the second part.',
        v: 'cards', d: { cols: 2, items: [
          { h: '機能要件 · functional', t: 'blue', s: ['予約をキャンセルできること', 'よやくをきゃんせるできること', '', 'users can cancel a booking'] },
          { h: '非機能要件 · non-functional', t: 'purple', s: ['応答時間は3秒以内', 'おうとうじかんはさんびょういない', '', 'response within 3 seconds'] }] } },
      { at: ['可用性 · 性能 · 保守 = availability · performance · support', '稼働率 かどうりつ = uptime rate'], head: ['非機能要件を読む', 'ひきのうようけんをよむ', '', 'reading the non-functional part'],
        say: 'An excerpt from a fictional spec. Mark the numbers and the exception: <b>99.9%以上</b>, <b>3秒以内</b>, and <b>計画停止を除く</b>.',
        v: 'doc', d: rqDoc(['n1', 'n2', 'ex']) },
      { at: ['# Numbers to check', '99.9% of 30 days = 43.2 min down'], head: ['稼働率を分に直す', 'かどうりつをふんになおす', '', 'turning % into minutes'],
        say: 'Turn every percentage into minutes. In a 30-day month, 99.9% leaves only <b>43.2 minutes</b> of downtime; one more 9 leaves about 4 minutes.',
        v: 'rows', d: { cols: ['稼働率 · uptime', 'down per 30 days', 'feels like'], ct: ['blue', 'red', 'gray'], w: '1fr 1.2fr 1.3fr', on: 2,
          rows: SLA.map(function (p, k) { return [[p + '%', ''], [SLA_DOWN[k] + ' min', ''], [k === 0 ? '7.2 h: a bad day' : k === 1 ? '3.6 h' : k === 2 ? 'one short incident' : 'almost none', '']]; }) } },
      { at: ['計画停止を除く = planned downtime excluded'], head: ['除外条件', 'じょがいじょうけん', '', 'the exclusion'],
        say: 'The bracket matters: <b>計画停止を除く</b>, planned maintenance does not count against 99.9%. Without it, every monthly update would eat the budget.',
        v: 'split', d: { src: '可用性', segs: [['稼働率', 'かどうりつ', 'uptime', 'blue', 'what'], ['99.9%以上', 'きゅうじゅうきゅうてんきゅうぱーせんといじょう', '99.9% or more', 'green', 'target'], ['計画停止を', 'けいかくていしを', 'planned downtime', 'amber'], ['除く', 'のぞく', 'excluding', 'red', 'exception']],
          en: 'Uptime of at least 99.9%, excluding planned downtime.' } },
      { at: ['「通常時」? = ask what “normal” means'], head: ['確認事項', 'かくにんじこう', '', 'questions to ask'],
        say: 'Vague words become disputes at 検収. List questions for the client early, in Japanese, as a <b>確認事項</b> list.',
        v: 'check', d: { items: [
          ['「通常時」とは何ユーザーまでですか。', 'amber', 'normal = ?', 'how many users count as normal?'],
          ['応答時間はどこからどこまでですか。', 'amber', 'measured how?', 'server only, or until the page shows?'],
          ['計画停止は月何時間までですか。', 'red', 'no limit', 'cap the planned downtime'],
          ['保守時間外の障害対応は？', 'purple', 'out of hours', 'who responds at night or weekends?']] } }
    ]
  }));

  /* ======================= 12. Release notes and maintenance notices ======================= */
  var RL_N = 3200, RL_OLD = 1000, RL_NEW = 500;
  var calls = function (limit) { return Math.ceil(RL_N / limit); };
  if (calls(RL_OLD) !== 4 || calls(RL_NEW) !== 7) fail('tjr-release-notices', 'paging drifted');
  /* maintenance window: Sunday 27 Dec 2026, 1:00-5:00 JST */
  var MT_Y = 2026, MT_M = 12, MT_D = 27, MT_S = 1 * 60, MT_E = 5 * 60;
  if (new Date(Date.UTC(MT_Y, MT_M - 1, MT_D)).getUTCDay() !== 0) fail('tjr-release-notices', '27 Dec 2026 must be a Sunday');
  var mtUtc = function (min) { var d = new Date(Date.UTC(MT_Y, MT_M - 1, MT_D, 0, min - 9 * 60)); return (d.getUTCMonth() + 1) + '/' + d.getUTCDate() + ' ' + d.getUTCHours() + ':' + pad(d.getUTCMinutes()); };
  if (mtUtc(MT_S) !== '12/26 16:00' || mtUtc(MT_E) !== '12/26 20:00') fail('tjr-release-notices', 'UTC conversion drifted');
  var RN_LINES = [
    [['【新機能】', 'a'], ['請求書のPDF出力に対応しました']],
    [['【改善】', 'b'], ['検索の表示速度を改善しました']],
    [['【不具合修正】', 'c'], ['一部の環境でログインできない問題を修正しました']],
    [['【仕様変更】', 'd'], ['1回あたりの取得上限を1,000件から500件に変更しました']],
    [['【非推奨】', 'e'], ['旧API (v1) は2027年3月末で'], ['廃止', 'f'], ['予定です']]
  ];
  var RN_KEYS = {
    a: ['新機能 shinkinō', 'green', 'new feature'],
    b: ['改善 kaizen', 'blue', 'improvement'],
    c: ['不具合修正 fuguai shūsei', 'purple', 'bug fix'],
    d: ['仕様変更 shiyō henkō', 'red', 'behaviour change: may break you'],
    e: ['非推奨 hisuishō', 'amber', 'deprecated: still works, plan to move'],
    f: ['廃止 haishi', 'red', 'removed on that date']
  };
  var rnDoc = function (on) { return { kind: 'リリースノート · Sorano Cloud', title: 'v3.2.0 リリースノート', lines: RN_LINES, keys: RN_KEYS, on: on }; };
  var MT_LINES = [
    [['【重要】システムメンテナンスのお知らせ']],
    [['日時', 'a'], ['：2026年12月27日(日) 1:00〜5:00'], ['(予定)', 'b']],
    [['メンテナンス中は、全サービスを'], ['ご利用いただけません', 'c'], ['。']],
    [['ご不便をおかけしますが、ご理解のほどよろしくお願いいたします。', 'd']]
  ];
  var MT_KEYS = {
    a: ['日時 nichiji', 'blue', 'date and time (JST)'],
    b: ['予定 yotei', 'amber', 'planned: may end early or run late'],
    c: ['ご利用いただけません', 'red', 'cannot be used: a full outage'],
    d: ['ご不便をおかけします', 'gray', 'sorry for the inconvenience: a set phrase']
  };
  S.push(lesson({
    level: 'pro', key: 'p3', id: 'tjr-release-notices', title: 'Release Notes and Maintenance Notices', pillar: 'Releases', file: 'release-notices.md',
    tag: 'A Japanese vendor’s <b>release notes</b> and <b>maintenance notice</b> decide your team’s week. Find the labels that can break you, and convert the times.',
    moral: 'Hunt for 仕様変更, 非推奨 and 廃止, do the maths, and convert JST before you plan',
    code: [
      '# Notices · お知らせ',
      'Release notes and maintenance notices',
      '',
      '# Release note labels',
      '新機能 しんきのう = new feature',
      '改善 かいぜん = improvement',
      '不具合修正 ふぐあいしゅうせい = bug fix',
      '仕様変更 しようへんこう = behaviour change',
      '非推奨 ひすいしょう = deprecated',
      '廃止 はいし = removed',
      '',
      '# Maintenance notice',
      '日時 · 予定 = date and time · planned',
      '〜をご利用いただけません = cannot be used',
      'ご不便をおかけします = sorry for the trouble',
      '',
      '# Convert the time',
      'JST = UTC+9, no daylight saving',
      'Early-morning JST = the day before in UTC'
    ],
    steps: [
      { at: ['# Notices · お知らせ', 'Release notes and maintenance notices', '# Release note labels'], head: ['リリースノート', 'りりーすのーと', '', 'release notes'],
        say: 'A fictional cloud vendor your team depends on publishes v3.2.0. Each line starts with a <b>label in 【】</b>: read the labels before the sentences.',
        v: 'doc', d: rnDoc([]) },
      { at: ['新機能 しんきのう = new feature', '改善 かいぜん = improvement', '不具合修正 ふぐあいしゅうせい = bug fix', '仕様変更 しようへんこう = behaviour change', '非推奨 ひすいしょう = deprecated'], head: ['ラベルで仕分ける', 'らべるでしわける', '', 'sorting by label'],
        say: 'New features, improvements and bug fixes are good news. <b>仕様変更</b> and <b>非推奨</b> are the ones that can break your code.',
        v: 'doc', d: rnDoc(['d', 'e', 'f']) },
      { at: ['仕様変更 しようへんこう = behaviour change', '非推奨 ひすいしょう = deprecated', '廃止 はいし = removed'], head: ['危ないラベル', 'あぶないらべる', '', 'the risky labels'],
        say: '<b>仕様変更</b> changes behaviour now. <b>非推奨</b> still works but is on its way out. <b>廃止</b> means it stops working on the date given.',
        v: 'cards', d: { items: [
          { h: 'behaviour change', t: 'red', s: ['仕様変更', 'しようへんこう', '', 'act now'] },
          { h: 'deprecated', t: 'amber', s: ['非推奨', 'ひすいしょう', '', 'plan a migration'] },
          { h: 'removed', t: 'red', s: ['廃止', 'はいし', '', 'stops working on the date'] }] } },
      { at: ['仕様変更 しようへんこう = behaviour change'], head: ['仕様変更を読む', 'しようへんこうをよむ', '', 'reading the change'],
        say: 'The 仕様変更 line: the <b>per-request limit</b> drops from 1,000 to 500 records. 1回あたり means “per one time”.',
        v: 'split', d: { src: '【仕様変更】', segs: [['1回あたりの', 'いっかいあたりの', 'per request', 'blue'], ['取得上限を', 'しゅとくじょうげんを', 'the fetch limit', 'purple', 'what'],
          ['1,000件から', 'せんけんから', 'from 1,000', 'gray'], ['500件に', 'ごひゃっけんに', 'to 500', 'red'], ['変更しました', 'へんこうしました', 'changed', 'amber']], en: 'The per-request limit has changed from 1,000 to 500 records.' } },
      { at: ['仕様変更 しようへんこう = behaviour change'], head: ['影響を計算', 'えいきょうをけいさん', '', 'working out the impact'],
        say: 'Your nightly sync pulls ' + RL_N.toLocaleString('en-US') + ' records. Before: <b>' + calls(RL_OLD) + ' requests</b>. After: <b>' + calls(RL_NEW) + '</b>. Code that assumed 1,000 per page now misses records.',
        v: 'cards', d: { items: [
          { h: 'records to sync', t: 'blue', big: RL_N.toLocaleString('en-US') + '件', n: 'every night' },
          { h: 'before · 1,000 / request', t: 'gray', big: calls(RL_OLD) + ' requests', n: 'ceil(3,200 ÷ 1,000)' },
          { h: 'after · 500 / request', t: 'red', big: calls(RL_NEW) + ' requests', n: 'ceil(3,200 ÷ 500)' }],
          note: 'Check the paging loop: does it stop when a page has fewer than <b>500</b> rows, or fewer than 1,000?' } },
      { at: ['# Maintenance notice', '日時 · 予定 = date and time · planned', '〜をご利用いただけません = cannot be used', 'ご不便をおかけします = sorry for the trouble'], head: ['メンテナンスのお知らせ', 'めんてなんすのおしらせ', '', 'a maintenance notice'],
        say: 'Then a maintenance notice. 【重要】 means important. Find the <b>time</b>, the word <b>予定</b> (planned), and what stops: <b>ご利用いただけません</b>.',
        v: 'doc', d: { kind: 'お知らせ · Sorano Cloud', title: 'システムメンテナンスのお知らせ', lines: MT_LINES, keys: MT_KEYS, on: ['a', 'b', 'c', 'd'] } },
      { at: ['# Convert the time', 'JST = UTC+9, no daylight saving', 'Early-morning JST = the day before in UTC'], head: ['時差を計算', 'じさをけいさん', '', 'converting the time zone'],
        say: 'Japanese notices give <b>JST</b>. Subtract 9 hours: Sunday 1:00 to 5:00 JST is <b>Saturday 16:00 to 20:00 UTC</b>, a different day for your team.',
        v: 'rows', d: { cols: ['', 'JST (UTC+9)', 'UTC'], ct: ['gray', 'red', 'blue'], w: '0.8fr 1.2fr 1.2fr', rows: [
          [['開始', 'start'], ['12/27 (日) ' + hm(MT_S), 'Sunday'], [mtUtc(MT_S), 'Saturday']],
          [['終了', 'end'], ['12/27 (日) ' + hm(MT_E), 'Sunday'], [mtUtc(MT_E), 'Saturday']]],
          note: 'Japan has no daylight saving, so the gap to UTC is always <b>9 hours</b>.' } },
      { at: ['廃止 はいし = removed', '〜をご利用いただけません = cannot be used'], head: ['チームの対応', 'ちーむのたいおう', '', 'your team’s actions'],
        say: 'Turn both notices into actions for your team, each with a reason you can point to in the Japanese text.',
        v: 'check', d: { items: [
          ['【仕様変更】取得上限 500件', 'red', 'fix this week', 'update the paging loop and test it'],
          ['【非推奨】旧API (v1) 2027年3月末で廃止', 'amber', 'plan', 'migrate before end of March 2027'],
          ['メンテナンス 12/26 16:00〜20:00 UTC', 'blue', 'schedule', 'pause the sync job in that window'],
          ['【新機能】請求書のPDF出力', 'green', 'optional', 'try it when there is time']] } }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'tjr-incident-report': {
      facts: [['発生日時 · 復旧日時', 'start time · restore time'], ['影響範囲', 'scope of impact'], ['暫定対応 · 恒久対策', 'temporary fix · lasting fix'],
        ['再発防止策', 'prevention plan'], ['JST', 'UTC+9, no daylight saving']],
      pitfalls: ['Writing only 人為的ミス (human error) as the cause: Japanese clients expect why it was possible and how the process changes.', 'Mixing up 暫定対応 and 恒久対策: the client wants both, clearly separated.',
        'Giving times without a zone to a global team: label JST or UTC every time.'],
      uses: ['Writing or reviewing a 障害報告書 for a Japanese client.', 'Reading a Japanese vendor’s incident report about a service you depend on.', 'Explaining an outage to Japanese stakeholders in a meeting.'],
      interview: [{ q: 'A Japanese client asks for 再発防止策 after an outage. What do they expect?', a: 'Concrete prevention steps beyond the immediate fix: what changes in systems or process, who owns each step, and by when, plus how you will confirm it works.' }]
    },
    'tjr-requirements': {
      facts: [['要件定義 · 基本設計 · 詳細設計', 'requirements · basic design · detailed design'], ['単体 · 結合 · 総合テスト', 'unit · integration · system test'],
        ['機能要件 · 非機能要件', 'functional · non-functional requirements'], ['稼働率 99.9%', 'about 43.2 minutes down in a 30-day month'], ['検収', 'formal client acceptance']],
      pitfalls: ['Accepting 「通常時」 or 「高速に」 without numbers: agree what they mean before design starts.', 'Forgetting 計画停止を除く: check whether planned downtime counts toward the SLA.',
        'Assuming every team names test levels the same way: read the project’s own test plan.'],
      uses: ['Working with a Japanese SI partner or client on a fixed-phase project.', 'Checking an SLA in a Japanese contract annex (education only: check the actual contract and your legal team).', 'Preparing a 確認事項 list before design.'],
      interview: [{ q: 'The spec says 稼働率99.9%以上. How much downtime is that per month?', a: 'In a 30-day month, 0.1% of 43,200 minutes is 43.2 minutes. Then check whether planned maintenance is excluded and how uptime is measured.' }]
    },
    'tjr-release-notices': {
      facts: [['新機能 · 改善 · 不具合修正', 'new feature · improvement · bug fix'], ['仕様変更', 'behaviour change'], ['非推奨 · 廃止', 'deprecated · removed'],
        ['ご利用いただけません', 'cannot be used (service unavailable)'], ['(予定)', 'planned: the time may change']],
      pitfalls: ['Skimming past 仕様変更 because the sentence sounds calm.', 'Reading a JST early-morning window as your own local time.',
        'Treating 非推奨 as “nothing to do”: put the 廃止 date in the plan now.'],
      uses: ['Watching a Japanese SaaS or cloud vendor your product depends on.', 'Writing your own Japanese release notes with the standard labels.', 'Scheduling batch jobs around a Japanese maintenance window.'],
      interview: [{ q: 'A notice says メンテナンス 1:00〜5:00 (予定). What do you plan for?', a: 'A full outage in that JST window (9 hours ahead of UTC), with buffer because 予定 means it may run late; pause dependent jobs and tell users.' }]
    }
  });
})();
