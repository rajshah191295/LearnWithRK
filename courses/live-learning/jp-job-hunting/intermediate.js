/* Japanese Job Hunting track: Intermediate lessons (level 'mid'): the 職務経歴書, achievements with numbers,
 * and 志望動機 / 自己PR. Uses the helpers in window.JJH (core.js). Notes lines are found by Japanese keys.
 * Every step paints its full end state. Every class and id starts with jjh- (CSS: core.css + intermediate.css).
 * All Japanese sentences are original. All people, companies and figures are fictional examples. */
(function () {
  'use strict';
  var J = window.JJH, I = J.I, jp = J.jp, paint = J.paint, check = J.check, hl = J.hl;
  var S = [];

  /* ======================= 5. The 職務経歴書 ======================= */
  var shCode = [
    '# 職務経歴書 shokumu keirekisho · your career, your layout',
    '形式 · free format, usually 1–2 typed A4 pages',
    '職務要約 · 3–4 lines: who you are at work',
    '職務経歴 · company, period, team size, your role',
    '業務内容 · what you did, as short bullets',
    '実績 · results, with numbers',
    'スキル · 活かせる経験・知識・スキル: what fits THIS job',
    '自己PR · one strength and the proof',
    '逆編年体 · newest job first; 編年体 · oldest first',
    '',
    '# まとめ · takeaway',
    '▸ 履歴書 = facts; 職務経歴書 = what you can do for them'
  ];
  var shAt = J.finder(shCode, 'jjh-shokumu');
  var SH_START = [2019, 4], SH_DOC = [2027, 1];
  var shMonths = (SH_DOC[0] - SH_START[0]) * 12 + (SH_DOC[1] - SH_START[1]);
  check(shMonths === 93 && Math.floor(shMonths / 12) === 7, 'shokumu career length');
  var SH_MS = [800, 200];
  var shCut = (SH_MS[0] - SH_MS[1]) / SH_MS[0] * 100;
  check(shCut === 75, 'shokumu result');
  var SH_Y = { a: 106, b: 208, a2: 172, b2: 106 };
  var SH_ALL = ['jjh-sh-pa', 'jjh-sh-s0', 'jjh-sh-s1', 'jjh-sh-s2', 'jjh-sh-s3', 'jjh-sh-s4', 'jjh-sh-ex', 'jjh-sh-moral'];
  var shSet = function (a, o) {
    if (o.bul) a.rm('jjh-sh-bl', 'jjh-hide'); else a.add('jjh-sh-bl', 'jjh-hide');
    if (o.res) a.rm('jjh-sh-rs', 'jjh-hide'); else a.add('jjh-sh-rs', 'jjh-hide');
    a.move('jjh-sh-s1', 34, o.old ? SH_Y.a2 : SH_Y.a);
    a.move('jjh-sh-s2', 34, o.old ? SH_Y.b2 : SH_Y.b);
    hl(a, 'jjh-sh-s', 5, o.on || []);
  };
  var shEx = function (a, hd, body) { a.text('jjh-sh-ex', '<div class="hd">' + hd + '</div>' + body); };
  S.push({
    level: 'mid', id: 'jjh-shokumu', title: 'The 職務経歴書', pillar: 'Documents', file: 'shokumu-keirekisho.md',
    tag: 'The <b>職務経歴書</b> (shokumu keirekisho) is free format: a summary, your jobs newest first, results with numbers, and skills that fit the job.',
    code: shCode.join('\n'),
    html:
      I('jjh-sh-pa', 20, 8, '<div class="jjh-ttl">職務経歴書</div>', { w: 470, h: 384, cls: 'jjh-paper hidden' }) +
      I('jjh-sh-s0', 34, 42, '<div class="jjh-sh">■ 職務要約</div>Webエンジニアとして' + Math.floor(shMonths / 12) + '年以上、予約・決済システムの設計から運用までを担当。現職では5名チームのリーダーを務めています。', { w: 442, h: 58, cls: 'jjh-sec blue hidden' }) +
      I('jjh-sh-s1', 34, SH_Y.a, '<div class="jjh-sh">■ 2022年4月〜現在　株式会社ナギサテック</div>旅行予約サービス ／ バックエンド開発 ／ チーム5名（リーダー）' +
        '<div id="jjh-sh-bl">・予約APIの設計・開発（Java / Spring Boot）<br>・コードレビュー、新人2名の育成</div>' +
        '<div id="jjh-sh-rs" class="jjh-res">【実績】APIの応答時間を ' + SH_MS[0] + 'ms → ' + SH_MS[1] + 'ms に短縮（' + shCut + '%改善）</div>', { w: 442, h: 96, cls: 'jjh-sec purple hidden' }) +
      I('jjh-sh-s2', 34, SH_Y.b, '<div class="jjh-sh">■ 2019年4月〜2022年3月　株式会社コハク情報</div>Web受託開発 ／ チーム8名（メンバー）<br>・ECサイトの決済機能を開発', { w: 442, h: 60, cls: 'jjh-sec purple hidden' }) +
      I('jjh-sh-s3', 34, 276, '<div class="jjh-sh">■ 活かせる経験・知識・スキル</div>Java・Spring Boot（7年）／ SQL（7年）／ Docker（2年）／ 日本語 N2', { w: 442, h: 50, cls: 'jjh-sec green hidden' }) +
      I('jjh-sh-s4', 34, 332, '<div class="jjh-sh">■ 自己PR</div>数字で課題を見つけ、チームで解決する力があります。', { w: 442, h: 50, cls: 'jjh-sec amber hidden' }) +
      I('jjh-sh-ex', 510, 14, '', { w: 270, cls: 'card blue hidden' }) +
      J.moral('jjh-sh-moral', 'The 履歴書 gives facts; the 職務経歴書 shows what you can do for them'),
    steps: [
      { line: shAt('# 職務経歴書', '形式'), say: 'The <b>職務経歴書</b> is free format: you choose the layout. Most are <b>1–2 typed A4 pages</b>, sent with the 履歴書.', run: function (a) {
        shSet(a, {});
        shEx(a, 'two documents, two jobs', '<div class="jjh-li">履歴書 · fixed form · facts and dates</div><div class="jjh-li">職務経歴書 · free form · what you did and can do</div><div class="jjh-li">Mid-career: the 職務経歴書 is read most closely</div>');
        paint(a, SH_ALL, 'jjh-sh-pa jjh-sh-ex');
      }, wait: 3800 },
      { line: shAt('職務要約'), say: 'Start with a <b>職務要約</b>: 3–4 lines on who you are at work. Readers skim, and this decides if they read on.', run: function (a) {
        shSet(a, { on: [0] });
        shEx(a, '職務要約 · summary', '<div class="jjh-li">Years + field + main systems</div><div class="jjh-li">Your current role and level</div><div class="jjh-li">Written last, read first</div>');
        paint(a, SH_ALL, 'jjh-sh-pa jjh-sh-s0 jjh-sh-ex');
      }, wait: 3800 },
      { line: shAt('職務経歴 ·', '逆編年体'), say: 'Then each job: <b>period, company, team size and your role</b>. Mid-career documents usually put the <b>newest job first</b>.', run: function (a) {
        shSet(a, { on: [1, 2] });
        shEx(a, '職務経歴 · each job', '<div class="jjh-li">期間 · period</div><div class="jjh-li">会社 · company and business</div><div class="jjh-li">規模 · team size</div><div class="jjh-li">役割 · your role (メンバー, リーダー)</div>');
        paint(a, SH_ALL, 'jjh-sh-pa jjh-sh-s0 jjh-sh-s1 jjh-sh-s2 jjh-sh-ex');
      }, wait: 4000 },
      { line: shAt('業務内容'), say: 'Under each job, <b>short bullets</b> say what you did: the system, the tools, the people you worked with.', run: function (a) {
        shSet(a, { bul: true, on: [1] });
        shEx(a, '業務内容 · what you did', '<div class="jjh-li">・ + noun phrase, no long sentences</div><div class="jjh-li">Name the tools: Java, Spring Boot</div><div class="jjh-li">Include people work: レビュー, 育成 (training)</div>');
        paint(a, SH_ALL, 'jjh-sh-pa jjh-sh-s0 jjh-sh-s1 jjh-sh-s2 jjh-sh-ex');
      }, wait: 3800 },
      { line: shAt('実績'), say: J.f('Add a <b>実績</b> (result) line with a number: response time {0}ms → {1}ms, a <b>{2}%</b> improvement.', SH_MS[0], SH_MS[1], shCut), run: function (a) {
        shSet(a, { bul: true, res: true, on: [1] });
        shEx(a, '実績 · result', '<div class="jjh-brow"><b>before</b><div class="jjh-bar red"><i style="width:100%"></i><span>' + SH_MS[0] + 'ms</span></div></div>' +
          '<div class="jjh-brow"><b>after</b><div class="jjh-bar green"><i style="width:' + (SH_MS[1] / SH_MS[0] * 100) + '%"></i><span>' + SH_MS[1] + 'ms</span></div></div>' +
          '<div class="jjh-li">(' + SH_MS[0] + ' − ' + SH_MS[1] + ') ÷ ' + SH_MS[0] + ' = <b>' + shCut + '%</b></div>');
        paint(a, SH_ALL, 'jjh-sh-pa jjh-sh-s0 jjh-sh-s1 jjh-sh-s2 jjh-sh-ex');
      }, wait: 4200 },
      { line: shAt('スキル'), say: 'The <b>skills</b> block lists what fits <b>this</b> posting, with years. Anna puts the two 必須 items, Java and N2, in it.', run: function (a) {
        shSet(a, { bul: true, res: true, on: [3] });
        shEx(a, 'match the posting', '<div class="jjh-li jjh-yes">✓ 必須 Java 3+ years → Java 7年</div><div class="jjh-li jjh-yes">✓ 必須 日本語 N2 → 日本語 N2</div><div class="jjh-li">Order: what the posting asks for first</div>');
        paint(a, SH_ALL, 'jjh-sh-pa jjh-sh-s0 jjh-sh-s1 jjh-sh-s2 jjh-sh-s3 jjh-sh-ex');
      }, wait: 4000 },
      { line: shAt('自己PR'), say: 'End with a short <b>自己PR</b>: one strength, backed by the results above. The next lessons show how to write it.', run: function (a) {
        shSet(a, { bul: true, res: true, on: [4] });
        shEx(a, '自己PR · one strength', '<div class="jjh-li">One strength, not five</div><div class="jjh-li">Proof: a result already on the page</div>');
        paint(a, SH_ALL, 'jjh-sh-pa jjh-sh-s0 jjh-sh-s1 jjh-sh-s2 jjh-sh-s3 jjh-sh-s4 jjh-sh-ex');
      }, wait: 3800 },
      { line: shAt('逆編年体'), say: '<b>編年体</b> puts the oldest job first, <b>逆編年体</b> the newest first. Newest first shows your current level at once.', run: function (a) {
        shSet(a, { bul: true, res: true, old: true, on: [1, 2] });
        shEx(a, '編年体 ⇄ 逆編年体', '<div class="jjh-li">編年体 hennentai · oldest first, shows growth</div><div class="jjh-li jjh-yes">逆編年体 gyaku-hennentai · newest first, shows your level now</div><div class="jjh-li">キャリア式 · grouped by skill or project</div>');
        paint(a, SH_ALL, 'jjh-sh-pa jjh-sh-s0 jjh-sh-s1 jjh-sh-s2 jjh-sh-s3 jjh-sh-s4 jjh-sh-ex');
      }, wait: 4400 },
      { line: shAt('# まとめ', '▸'), say: 'So: the 履歴書 gives <b>facts</b>; the 職務経歴書 shows <b>what you can do for them</b>, with numbers.', run: function (a) {
        shSet(a, { bul: true, res: true });
        shEx(a, 'checklist', '<div class="jjh-li jjh-yes">✓ summary first</div><div class="jjh-li jjh-yes">✓ team size and role</div><div class="jjh-li jjh-yes">✓ one number per job</div><div class="jjh-li jjh-yes">✓ skills match the posting</div>');
        paint(a, SH_ALL, 'jjh-sh-pa jjh-sh-s0 jjh-sh-s1 jjh-sh-s2 jjh-sh-s3 jjh-sh-s4 jjh-sh-ex jjh-sh-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 6. Achievements with numbers ======================= */
  var nuCode = [
    '# 実績 jisseki · show, do not claim',
    '✗ 「頑張りました」 · says nothing a reader can check',
    '状況 · the situation',
    '課題 · the problem',
    '行動 · what YOU did',
    '結果 · the result, as a number',
    '計算 · 40分 → 25分: (40 − 25) ÷ 40 = 37.5%',
    '規模 · 15分 × 1,200件 = 18,000分 = 300時間 a month',
    '数字がない? · count people, frequency, scale',
    '',
    '# まとめ · takeaway',
    '▸ One line: 行動 + 結果 (数字)'
  ];
  var nuAt = J.finder(nuCode, 'jjh-numbers');
  var NU_B = 40, NU_A = 25, NU_N = 1200;
  var nuCut = (NU_B - NU_A) / NU_B * 100;
  var nuMin = (NU_B - NU_A) * NU_N, nuHrs = nuMin / 60;
  check(nuCut === 37.5 && nuMin === 18000 && nuHrs === 300, 'numbers data');
  check(nuCode[6].indexOf(nuCut + '%') >= 0 && nuCode[7].indexOf(nuHrs + '時間') >= 0, 'numbers notes');
  /* STAR cards: [key, English, Japanese, English meaning, tone] */
  var NU_C = [
    ['状況', 'situation', '月' + J.yen(NU_N) + '件の受注を手で入力', '1,200 orders a month, typed by hand', 'gray'],
    ['課題', 'problem', '1件' + NU_B + '分かかり、残業が多い', '40 minutes each, lots of overtime', 'red'],
    ['行動', 'action', '入力をPythonで自動化し、チェック表を作成', 'automated input with Python, made a checklist', 'blue'],
    ['結果', 'result', '1件' + NU_A + '分に短縮', 'down to 25 minutes each', 'green']
  ];
  var NU_ALL = ['jjh-nu-vg', 'jjh-nu-c0', 'jjh-nu-c1', 'jjh-nu-c2', 'jjh-nu-c3', 'jjh-nu-br', 'jjh-nu-sc', 'jjh-nu-nn', 'jjh-nu-fs', 'jjh-nu-moral'];
  var nuCards = function (n) { return NU_C.slice(0, n).map(function (c, k) { return 'jjh-nu-c' + k; }).join(' '); };
  var nuBars = function (a, on) {
    a.css('jjh-nu-b0', 'width', on ? '100%' : '0%');
    a.css('jjh-nu-b1', 'width', on ? (NU_A / NU_B * 100) + '%' : '0%');
  };
  S.push({
    level: 'mid', id: 'jjh-numbers', title: 'Achievements With Numbers', pillar: 'Documents', file: 'jisseki.md',
    tag: 'Turn “I worked hard” into a <b>checkable result</b>: situation, problem, action, and a number.',
    code: nuCode.join('\n'),
    html:
      I('jjh-nu-vg', 20, 14, '<div class="hd">✗ a claim, not a result</div>' + jp('受注処理の改善を頑張りました。', 'juchū shori no kaizen o ganbarimashita', '“I worked hard on improving order processing.”'), { w: 760, cls: 'card red hidden' }) +
      NU_C.map(function (c, k) {
        return I('jjh-nu-c' + k, 20 + k * 193, 112, '<div class="hd">' + c[0] + ' · ' + c[1] + '</div>' + jp(c[2], '', c[3]), { w: 182, cls: 'card jjh-star ' + c[4] + ' hidden' });
      }).join('') +
      I('jjh-nu-br', 20, 254, '<div class="hd">time per order</div>' +
        '<div class="jjh-brow"><b>before</b><div class="jjh-bar red"><i id="jjh-nu-b0"></i><span>' + NU_B + '分</span></div></div>' +
        '<div class="jjh-brow"><b>after</b><div class="jjh-bar green"><i id="jjh-nu-b1"></i><span>' + NU_A + '分</span></div></div>' +
        '<div class="jjh-li">(' + NU_B + ' − ' + NU_A + ') ÷ ' + NU_B + ' = <b>' + nuCut + '%</b> less</div>', { w: 370, cls: 'card gray hidden' }) +
      I('jjh-nu-sc', 410, 254, '<div class="hd">scale · per month</div><div class="jjh-li">' + (NU_B - NU_A) + '分 saved × ' + J.yen(NU_N) + '件</div><div class="jjh-li">= ' + J.yen(nuMin) + '分</div><div class="jjh-li jjh-yes"><b>= ' + nuHrs + '時間</b> a month</div>', { w: 370, cls: 'card green hidden' }) +
      I('jjh-nu-nn', 20, 254, '<div class="hd">no clear number? count something</div><div class="row"><span class="chip blue">チーム5名 · team of 5</span><span class="chip blue">週2回 · twice a week</span><span class="chip blue">取引先30社 · 30 clients</span><span class="chip blue">新人3名を指導 · trained 3 new staff</span></div>', { w: 760, cls: 'card blue hidden' }) +
      I('jjh-nu-fs', 20, 254, '<div class="hd">✓ one line for the 職務経歴書</div>' + jp('受注入力を自動化し、1件あたり' + NU_B + '分→' + NU_A + '分（' + nuCut + '%削減）、月' + nuHrs + '時間の作業を削減しました。', '', '“I automated order input: ' + NU_B + ' → ' + NU_A + ' minutes per order (−' + nuCut + '%), saving ' + nuHrs + ' hours of work a month.”'), { w: 760, cls: 'card green hidden' }) +
      J.moral('jjh-nu-moral', 'One line: what you did, plus the result as a number'),
    steps: [
      { line: nuAt('# 実績', '✗'), say: '「頑張りました」 (“I worked hard”) is a <b>claim</b>. The reader cannot check it or compare it with other people.', run: function (a) {
        nuBars(a, false); paint(a, NU_ALL, 'jjh-nu-vg'); a.flash('jjh-nu-vg', 'shake');
      }, wait: 3600 },
      { line: nuAt('状況'), say: 'Rebuild it in four parts. First the <b>状況</b> (situation): 1,200 orders a month were typed by hand.', run: function (a) {
        nuBars(a, false); paint(a, NU_ALL, 'jjh-nu-vg ' + nuCards(1));
      }, wait: 3400 },
      { line: nuAt('課題'), say: J.f('Then the <b>課題</b> (problem): each order took {0} minutes and caused overtime.', NU_B), run: function (a) {
        nuBars(a, false); paint(a, NU_ALL, 'jjh-nu-vg ' + nuCards(2));
      }, wait: 3400 },
      { line: nuAt('行動'), say: 'Then the <b>行動</b> (action): what <b>you</b> did, not what the team did. Anna automated the input and made a checklist.', run: function (a) {
        nuBars(a, false); paint(a, NU_ALL, 'jjh-nu-vg ' + nuCards(3));
      }, wait: 3600 },
      { line: nuAt('結果'), say: J.f('Finally the <b>結果</b> (result), as a number: {0} minutes per order.', NU_A), run: function (a) {
        nuBars(a, false); paint(a, NU_ALL, 'jjh-nu-vg ' + nuCards(4));
      }, wait: 3200 },
      { line: nuAt('計算'), say: J.f('Turn before and after into a <b>rate</b>: ({0} − {1}) ÷ {2} = <b>{3}%</b> less time per order.', NU_B, NU_A, NU_B, nuCut), run: function (a) {
        paint(a, NU_ALL, 'jjh-nu-vg ' + nuCards(4) + ' jjh-nu-br'); nuBars(a, true);
      }, wait: 4000 },
      { line: nuAt('規模'), say: J.f('Then show the <b>scale</b>: {0} minutes × {1} orders = <b>{2} hours</b> of work saved every month.', NU_B - NU_A, J.yen(NU_N), nuHrs), run: function (a) {
        paint(a, NU_ALL, 'jjh-nu-vg ' + nuCards(4) + ' jjh-nu-br jjh-nu-sc'); nuBars(a, true);
      }, wait: 4000 },
      { line: nuAt('数字がない'), say: 'No clear result number? <b>Count something</b>: team size, how often, how many clients, how many people you trained.', run: function (a) {
        nuBars(a, false); paint(a, NU_ALL, 'jjh-nu-vg ' + nuCards(4) + ' jjh-nu-nn');
      }, wait: 3800 },
      { line: nuAt('# まとめ', '▸'), say: 'So the claim becomes <b>one line</b>: what you did, plus the result as a number.', run: function (a) {
        nuBars(a, false); paint(a, NU_ALL, nuCards(4) + ' jjh-nu-fs jjh-nu-moral');
      }, wait: 4200 }
    ]
  });

  /* ======================= 7. Motivation and self-PR ======================= */
  var prCode = [
    '# 志望動機 shibō dōki · why THIS company',
    '結論 · one sentence first',
    '理由 · what draws you: product, users, values',
    '経験 · your matching experience',
    '貢献 · what you will do for them',
    '貴社 · in writing / 御社 · when speaking',
    '✗ 「勉強させていただきたい」 · taking, not giving',
    '# 自己PR jiko PR · one strength',
    '強み → エピソード → 活かし方 · strength → story → use',
    '',
    '# まとめ · takeaway',
    '▸ Conclusion first, then proof, then contribution'
  ];
  var prAt = J.finder(prCode, 'jjh-pr');
  /* slots: [key, English label, sentence, English, tone] */
  var PR_S = [
    ['結論', 'conclusion', '旅行予約を「待たせない」仕組みづくりに挑戦したく、貴社を志望しました。', '“I applied because I want to build booking systems that never keep people waiting.”', 'blue'],
    ['理由', 'reason', '地方の小さな宿でも使えるという貴社の設計方針に共感しています。', '“I share your aim of designing for small inns in the regions too.”', 'purple'],
    ['経験', 'experience', '現職では予約APIの応答時間を75%短縮しました。', '“In my current job I cut booking API response time by 75%.”', 'amber'],
    ['貢献', 'contribution', 'この経験を活かし、繁忙期にも止まらないシステムづくりに貢献したいと考えています。', '“I want to use this to help build systems that stay up in peak season.”', 'green']
  ];
  check(PR_S.length === 4 && PR_S[2][2].indexOf('75%') >= 0, 'pr data');
  var PR_ALL = ['jjh-pr-q', 'jjh-pr-s0', 'jjh-pr-s1', 'jjh-pr-s2', 'jjh-pr-s3', 'jjh-pr-ex', 'jjh-pr-ws', 'jjh-pr-ch', 'jjh-pr-moral'];
  var prFill = function (a, upto, on) {
    PR_S.forEach(function (s, k) {
      a.text('jjh-pr-t' + k, k < upto ? jp(s[2], '', s[3]) : '<span class="jjh-sm">…</span>');
      if (k === on) a.add('jjh-pr-s' + k, 'jjh-on'); else a.rm('jjh-pr-s' + k, 'jjh-on');
    });
  };
  var prEx = function (a, hd, body) { a.text('jjh-pr-ex', '<div class="hd">' + hd + '</div>' + body); };
  var PR_SL = 'jjh-pr-q jjh-pr-s0 jjh-pr-s1 jjh-pr-s2 jjh-pr-s3 jjh-pr-ex';
  S.push({
    level: 'mid', id: 'jjh-pr', title: 'Motivation and Self-PR', pillar: 'Documents', file: 'shibo-doki.md',
    tag: 'A strong <b>志望動機</b> (why us) goes conclusion → reason → experience → contribution; a <b>自己PR</b> is one strength with proof.',
    code: prCode.join('\n'),
    html:
      I('jjh-pr-q', 20, 10, '<div class="hd">面接官 · the question</div>' + jp('なぜ当社を志望されたのですか。', 'naze tōsha o shibō sareta no desu ka', '“Why did you apply to our company?”'), { w: 566, cls: 'card gray hidden' }) +
      PR_S.map(function (s, k) {
        return I('jjh-pr-s' + k, 20, 106 + k * 72, '<b>' + s[0] + '<br><span class="jjh-sm">' + s[1] + '</span></b><div id="jjh-pr-t' + k + '"></div>', { w: 566, cls: 'card jjh-slot ' + s[4] + ' hidden' });
      }).join('') +
      I('jjh-pr-ex', 600, 10, '', { w: 180, cls: 'card blue hidden' }) +
      I('jjh-pr-ws', 20, 106, '<div class="hd">giving, not taking</div>' +
        '<div class="jjh-li jjh-no">✗ ' + jp('貴社で勉強させていただきたいです。', 'kisha de benkyō sasete itadakitai desu', '“I would like to learn at your company.” → sounds like you take') + '</div>' +
        '<div class="jjh-li jjh-yes">✓ ' + jp('現職で培った性能改善の経験で、貴社の予約基盤に貢献したいです。', '', '“I want to contribute to your booking platform with my performance work.” → you give') + '</div>', { w: 520, cls: 'card gray hidden' }) +
      I('jjh-pr-ch', 20, 106, '<div class="hd">自己PR · one strength in three steps</div><div class="jjh-chain">' +
        '<div>' + jp('強み', 'tsuyomi', 'strength') + '<div class="jjh-sm">数字で課題を見つける力</div></div><span>→</span>' +
        '<div>' + jp('エピソード', 'episōdo', 'the story') + '<div class="jjh-sm">応答時間を測り、遅いSQLを特定して75%短縮</div></div><span>→</span>' +
        '<div>' + jp('活かし方', 'ikashikata', 'how you will use it') + '<div class="jjh-sm">貴社でも計測から改善を進めます</div></div></div>', { w: 520, cls: 'card amber hidden' }) +
      J.moral('jjh-pr-moral', 'Conclusion first, then proof, then what you will give'),
    steps: [
      { line: prAt('# 志望動機'), say: 'Every interview asks <b>why us?</b> The answer has four parts, in a fixed order.', run: function (a) {
        prFill(a, 0, -1);
        prEx(a, 'four parts', '<div class="jjh-li">結論 → 理由 → 経験 → 貢献</div><div class="jjh-li">The same text works for the form and the interview</div>');
        paint(a, PR_ALL, PR_SL);
      }, wait: 3400 },
      { line: prAt('結論'), say: 'Start with the <b>結論</b> (conclusion): one sentence that answers the question. Japanese readers expect the point first.', run: function (a) {
        prFill(a, 1, 0);
        prEx(a, '結論 · the point', '<div class="jjh-li">〜したく、貴社を志望しました</div><div class="jjh-li">One sentence, no history yet</div>');
        paint(a, PR_ALL, PR_SL);
      }, wait: 3800 },
      { line: prAt('理由'), say: 'Then the <b>理由</b> (reason): something specific to <b>this</b> company, such as its product, users or way of working.', run: function (a) {
        prFill(a, 2, 1);
        prEx(a, '理由 · why them', '<div class="jjh-li">Specific: could not be said of every company</div><div class="jjh-li">From the website, the posting, the product</div>');
        paint(a, PR_ALL, PR_SL);
      }, wait: 3800 },
      { line: prAt('経験'), say: 'Then the <b>経験</b> (experience) that matches, with a number from your 職務経歴書.', run: function (a) {
        prFill(a, 3, 2);
        prEx(a, '経験 · proof', '<div class="jjh-li">Same number as in your documents</div><div class="jjh-li">現職 = current job · 前職 = previous job</div>');
        paint(a, PR_ALL, PR_SL);
      }, wait: 3600 },
      { line: prAt('貢献'), say: 'End with the <b>貢献</b> (contribution): what you will do for them, using that experience.', run: function (a) {
        prFill(a, 4, 3);
        prEx(a, '貢献 · what you give', '<div class="jjh-li">〜を活かし、〜に貢献したいと考えています</div><div class="jjh-li">Ties your past to their future</div>');
        paint(a, PR_ALL, PR_SL);
      }, wait: 3800 },
      { line: prAt('貴社'), say: 'One detail: write <b>貴社</b> (kisha) on paper, but say <b>御社</b> (onsha) in the interview. Both mean “your company”.', run: function (a) {
        prFill(a, 4, 0);
        prEx(a, '“your company”', '<div class="jjh-li">' + jp('貴社', 'kisha', 'in documents and email') + '</div><div class="jjh-li">' + jp('御社', 'onsha', 'when speaking') + '</div>');
        paint(a, PR_ALL, PR_SL);
      }, wait: 4000 },
      { line: prAt('✗'), say: '「勉強させていただきたい」 sounds humble but says you want to <b>take</b>. Mid-career hiring wants to hear what you will <b>give</b>.', run: function (a) {
        prFill(a, 4, -1);
        prEx(a, 'why it matters', '<div class="jjh-li">Mid-career = 即戦力 (ready to contribute)</div><div class="jjh-li">Learning is fine as a second point</div>');
        paint(a, PR_ALL, 'jjh-pr-q jjh-pr-ws jjh-pr-ex');
      }, wait: 4200 },
      { line: prAt('# 自己PR', '強み'), say: 'A <b>自己PR</b> uses the same idea: one <b>strength</b>, one story that proves it, and how you will use it there.', run: function (a) {
        prFill(a, 4, -1);
        prEx(a, '自己PR', '<div class="jjh-li">強み · one, not five</div><div class="jjh-li">エピソード · with a number</div><div class="jjh-li">活かし方 · at this company</div>');
        paint(a, PR_ALL, 'jjh-pr-q jjh-pr-ch jjh-pr-ex');
      }, wait: 4200 },
      { line: prAt('# まとめ', '▸'), say: 'So: <b>conclusion first</b>, then proof, then what you will give. Keep the same story in documents and interviews.', run: function (a) {
        prFill(a, 4, -1);
        prEx(a, 'checklist', '<div class="jjh-li jjh-yes">✓ point in sentence one</div><div class="jjh-li jjh-yes">✓ specific to them</div><div class="jjh-li jjh-yes">✓ one number</div><div class="jjh-li jjh-yes">✓ ends with 貢献</div>');
        paint(a, PR_ALL, PR_SL + ' jjh-pr-moral');
      }, wait: 3800 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'jjh-shokumu': {
      facts: [['職務経歴書 shokumu keirekisho', 'Free-format career record, usually 1–2 A4 pages'], ['職務要約', 'Career summary, 3–4 lines'],
        ['業務内容 / 実績', 'What you did / the results'], ['活かせる経験・知識・スキル', 'Experience, knowledge and skills you can use in the new job'],
        ['編年体 / 逆編年体 / キャリア式', 'Oldest first / newest first / grouped by skill or project']],
      pitfalls: ['Copying the 履歴書 dates and nothing else: the reader wants what you did and achieved.',
        'Writing team results as your own: say your role and your part.', 'One version for every company: reorder skills to match each posting.',
        'Long paragraphs: use short bullets and blank lines.'],
      uses: ['The main document an agency sends to companies for mid-career roles.', 'The source for your interview answers: interviewers ask about each line.'],
      interview: [{ q: 'Please explain your current work in one minute.', a: 'Use the 職務要約 order: years and field, current company and team, your role, one result with a number, then what you want to do next.' }]
    },
    'jjh-numbers': {
      facts: [['実績 jisseki', 'Achievement, result'], ['状況・課題・行動・結果', 'Situation, problem, action, result (the STAR idea)'],
        ['削減 / 短縮 / 向上', 'Reduce (cost, work) / shorten (time) / improve (rate, quality)'], ['工数', 'Person-hours of work']],
      pitfalls: ['Only a percentage with no base: say 40分→25分 as well as 37.5%.', 'Numbers you cannot explain in the interview: you will be asked how you measured them.',
        'Writing what the team did with no word on your own action.', 'Sharing confidential client figures: round them or use rates.'],
      uses: ['Every job block of the 職務経歴書.', 'Interview answers about strengths and past work.', 'Performance reviews at your current job.'],
      interview: [{ q: 'How did you measure that improvement?', a: 'Say the base, the method and the period: “I took the average time of 100 orders before and after, over one month each.”' }]
    },
    'jjh-pr': {
      facts: [['志望動機 shibō dōki', 'Why you want this company'], ['自己PR', 'Self-promotion: your main strength'],
        ['貴社 / 御社', '“Your company” in writing / in speech'], ['現職 / 前職', 'Current job / previous job'], ['貢献したい', 'Want to contribute']],
      pitfalls: ['A reason that fits any company (“because it is famous”).', 'Starting with your life story instead of the conclusion.',
        'Saying 貴社 out loud, or writing 御社 in a document.', 'Five strengths with no proof instead of one with a story.'],
      uses: ['The 志望動機 box on the 履歴書.', 'The first interview questions.', 'Cover messages on job sites.'],
      interview: [{ q: 'なぜ当社なのですか。他社でもできるのでは？', a: 'Repeat your 結論, then give the one reason that is specific to them (their users, product or approach), and link it to your experience.' }]
    }
  });
})();
