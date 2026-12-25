/* JLPT N2 (original) track — Real world (level 'pro'): workplace emails and meetings, reading an internal notice,
 * summarising an article, answering interview questions.
 * Stage is 800 x 450 px. NOTES panel lines are found by text with `at` (throws if missing); finder keys are
 * Japanese / symbols, so the Japanese copy keeps them. Every step paints its full end state (paint()), so a deep
 * link or a jump lands on the same picture as live playback.
 * Every email, notice, article and answer is original, written for this track (people, companies and towns are
 * fictional). Unofficial practice; not JLPT material.
 * CSS: core.css (shared tjlptn2- kit) + realworld.css (tjlptn2-pro- styles). */
(function () {
  'use strict';
  var I = LL.item;

  /* ---------------- shared stage kit (same in every level file) ---------------- */
  var TONES = 'gray blue green red amber purple';
  var ON = 'tjlptn2-on', DIM = 'tjlptn2-dim';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var fail = function (m) { throw new Error('jlpt-n2 ' + m); };
  var finder = function (lines, name) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) fail(name + ': note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };
  var paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.trim()) a.show(on.trim());
  };
  var moral = function (id, text) { return I(id, 0, 400, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  /* [japanese, kana, english]; kana and english optional */
  var J = function (s) {
    return '<span class="tjlptn2-jp">' + s[0] + '</span>' + (s[1] ? '<span class="tjlptn2-ka">' + s[1] + '</span>' : '') +
      (s[2] ? '<span class="tjlptn2-en">' + s[2] + '</span>' : '');
  };
  var strip = function (id) { return I(id, 90, 12, '', { w: 620, cls: 'tjlptn2-strip purple hidden' }); };
  var FIG = '<svg class="tjlptn2-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="tjlptn2-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<circle class="tjlptn2-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="tjlptn2-eye" cx="27" cy="18.5" r="1.8"/><circle class="tjlptn2-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="tjlptn2-mo tjlptn2-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="tjlptn2-mo tjlptn2-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="tjlptn2-mo tjlptn2-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b>' + name + '</b><small>' + (role || '') + '</small>', { w: 64, cls: 'tjlptn2-fig ' + (cls || 'gray') + ' hidden' });
  };
  var mood = function (a, id, m) { a.rm(id, 'tjlptn2-hap tjlptn2-sad'); if (m) a.add(id, 'tjlptn2-' + m); };
  var bub = function (id, x, y, w, tail, cls) { return I(id, x, y, '', { w: w, cls: 'tjlptn2-bub tjlptn2-' + tail + ' ' + (cls || 'gray') + ' hidden' }); };
  /* ✗ / ✓ pairs: [[bad [jp, kana, en]], [good], why] */
  var pairs = function (P) {
    return P.map(function (p) {
      return '<div class="tjlptn2-pair"><div class="tjlptn2-li tjlptn2-no">✗ ' + J(p[0]) + '</div><div class="tjlptn2-li tjlptn2-yes">✓ ' + J(p[1]) + '</div>' +
        '<div class="tjlptn2-why">' + p[2] + '</div></div>';
    }).join('');
  };
  /* fill the gap: Q = [before, after, answer, english, why] */
  var gaps = function (id, Q) {
    return Q.map(function (q, k) {
      return '<div class="tjlptn2-li tjlptn2-q"><span class="tjlptn2-jp">' + q[0] + '<i class="tjlptn2-gap" id="' + id + '-q' + k + '">＿＿</i>' + q[1] +
        '<span class="tjlptn2-why2" id="' + id + '-w' + k + '">' + q[4] + '</span></span><span class="tjlptn2-en">' + q[3] + '</span></div>';
    }).join('');
  };
  var gapsRun = function (a, id, Q, t0, step, after) {
    Q.forEach(function (q, k) { a.text(id + '-q' + k, '＿＿'); a.rm(id + '-q' + k + ' ' + id + '-w' + k, ON); });
    Q.forEach(function (q, k) {
      a.later(t0 + k * step, function () { a.text(id + '-q' + k, q[2]); a.add(id + '-q' + k + ' ' + id + '-w' + k, ON); });
    });
    if (after) a.later(t0 + Q.length * step, after);
  };
  var checkQ = function (Q, name) { if (Q.length !== 3 || Q.some(function (q) { return q.length !== 5 || !q[2]; })) fail(name + ': gap data'); };
  var checkP = function (P, name) { if (!P.length || P.some(function (p) { return p.length !== 3 || p[0].length !== 3 || p[1].length !== 3; })) fail(name + ': pair data'); };

  var S = [];
  /* a document: lines [text, role]; each line gets an id prefix + index */
  var doc = function (pre, lines) {
    return lines.map(function (l, k) { return '<div class="tjlptn2-pro-dl" id="' + pre + k + '">' + (l[0] || '&nbsp;') + '</div>'; }).join('');
  };
  /* light the lines whose role is in `roles` (others dim when dim is true) */
  var docMark = function (a, pre, lines, roles, dim, tn) {
    lines.forEach(function (l, k) {
      var id = pre + k, hit = roles && roles.indexOf(l[1]) >= 0;
      a.rm(id, ON + ' ' + DIM + ' tjlptn2-cut ' + TONES);
      if (hit) { a.add(id, ON); a.add(id, tn || 'blue'); } else if (dim) a.add(id, DIM);
    });
  };

  /* ======================= 1. Workplace email and meetings ======================= */
  var emCode = [
    '# ビジネスメール · the eight parts',
    '① 宛名 · company, department, name + 様',
    '② 挨拶 · いつもお世話になっております',
    '③ 名乗り · say who you are',
    '④ 用件 · the purpose, early: 〜の件でご連絡いたしました',
    '⑤ お願い · cushion word + soft request',
    '⑥ お詫び · 申し訳ございません',
    '⑦ 結び · よろしくお願いいたします',
    '⑧ 署名 · company, department, full name',
    '',
    '# 依頼の丁寧さ · how soft is the request?',
    'してください < していただけますか < していただけないでしょうか',
    '',
    '# 会議 · meeting phrases',
    '賛成 · おっしゃるとおりだと思います',
    '反対 · 〜ではないでしょうか (soft)',
    '確認 · 念のため確認させていただきたいのですが',
    '保留 · 社内で検討して、改めてご連絡いたします'
  ];
  var emAt = finder(emCode, 'n2-work-email');
  var EM = [
    ['北星商事株式会社', 'to'], ['総務部 森様', 'to'], ['', ''], ['いつもお世話になっております。', 'greet'], ['ミナト物流営業部の青木です。', 'name'], ['', ''],
    ['来週の打ち合わせの件でご連絡いたしました。', 'topic'], ['誠に恐れ入りますが、日程を10月15日14時に', 'ask'], ['変更していただけないでしょうか。', 'ask'],
    ['弊社の都合で申し訳ございません。', 'sorry'], ['', ''], ['ご検討のほど、よろしくお願いいたします。', 'close'], ['ミナト物流株式会社 営業部 青木 健', 'sign']
  ];
  if (EM[7][0].indexOf('10月15日14時') < 0) fail('n2-work-email: date drifted');
  /* parts: role, label, note key, explanation */
  var EM_P = [
    ['to', '① 宛名 · addressee', '① 宛名', 'Company → department → name + <b>様</b>. Write the company name in full: 株式会社 too.'],
    ['greet', '② 挨拶 · greeting', '② 挨拶', '<b>いつもお世話になっております</b> opens almost every business email to an outside contact.'],
    ['name', '③ 名乗り · who I am', '③ 名乗り', 'Company, team, family name. The reader should know who is writing before the message starts.'],
    ['topic', '④ 用件 · the purpose', '④ 用件', 'Say why you are writing in the first line: <b>〜の件でご連絡いたしました</b>.'],
    ['ask', '⑤ お願い · the request', '⑤ お願い', 'A cushion word (<b>恐れ入りますが</b>) and the softest request form: <b>〜ていただけないでしょうか</b>.'],
    ['sorry', '⑥ お詫び · apology', '⑥ お詫び', 'You are causing trouble, so apologise: <b>申し訳ございません</b>.'],
    ['close', '⑦ 結び · closing', '⑦ 結び', '<b>よろしくお願いいたします</b> closes the email; ご検討のほど asks them to consider it.'],
    ['sign', '⑧ 署名 · signature', '⑧ 署名', 'Company, department and full name (often with phone and email).']
  ];
  EM_P.forEach(function (p) { emAt(p[2]); if (!EM.some(function (l) { return l[1] === p[0]; })) fail('n2-work-email: part data'); });
  var EM_L = [['してください', 'please do', 'red'], ['していただけますか', 'could you …?', 'amber'], ['していただけないでしょうか', 'would you possibly …?', 'green']];
  var EM_ALL = ['tjlptn2-pro-e-st', 'tjlptn2-pro-e-doc', 'tjlptn2-pro-e-rc', 'tjlptn2-pro-e-lad', 'tjlptn2-pro-e-f0', 'tjlptn2-pro-e-f1', 'tjlptn2-pro-e-f2', 'tjlptn2-pro-e-b0', 'tjlptn2-pro-e-b1', 'tjlptn2-pro-e-moral'];
  var emPart = function (a, roles, k, extra) {
    var p = EM_P[k];
    a.text('tjlptn2-pro-e-st', J(['ビジネスメール', '', 'a request to move a meeting']));
    a.text('tjlptn2-pro-e-rc', '<div class="hd">' + p[1] + '</div><div class="tjlptn2-note" style="margin:0">' + p[3] + '</div>');
    docMark(a, 'tjlptn2-pro-e-l', EM, roles, true);
    paint(a, EM_ALL, 'tjlptn2-pro-e-st tjlptn2-pro-e-doc tjlptn2-pro-e-rc' + (extra || ''));
  };
  var EM_MEET = 'tjlptn2-pro-e-st tjlptn2-pro-e-f0 tjlptn2-pro-e-f1 tjlptn2-pro-e-f2 tjlptn2-pro-e-b0 tjlptn2-pro-e-b1';
  S.push({
    level: 'pro', id: 'n2-work-email', title: 'Workplace Emails and Meetings', pillar: 'Business', file: 'n2-work-email.md',
    tag: 'Build a business email part by part — addressee to signature — then use soft, polite phrases to agree, disagree and buy time in a meeting.',
    code: emCode.join('\n'),
    html: strip('tjlptn2-pro-e-st') +
      I('tjlptn2-pro-e-doc', 20, 62, '<div class="tjlptn2-pro-mh"><span>件名：打ち合わせ日程変更のお願い</span></div>' + doc('tjlptn2-pro-e-l', EM), { w: 440, cls: 'tjlptn2-pro-doc hidden' }) +
      I('tjlptn2-pro-e-rc', 480, 62, '', { w: 300, cls: 'card purple tjlptn2-box hidden' }) +
      I('tjlptn2-pro-e-lad', 480, 190, '<div class="hd">soft → softer → softest</div>' + EM_L.map(function (l) {
        return '<div class="tjlptn2-pro-step ' + l[2] + '"><b>' + l[0] + '</b><small>' + l[1] + '</small></div>';
      }).join(''), { w: 300, cls: 'card gray hidden' }) +
      fig('tjlptn2-pro-e-f0', 60, 300, 'Aoki', 'Minato Logistics', 'blue') +
      fig('tjlptn2-pro-e-f1', 368, 300, 'Mori-sama', 'Hokusei Trading', 'purple') +
      fig('tjlptn2-pro-e-f2', 676, 300, 'Tamura', 'Aoki’s manager', 'blue') +
      bub('tjlptn2-pro-e-b0', 40, 80, 720, 'bl', 'green') +
      bub('tjlptn2-pro-e-b1', 40, 190, 720, 'br', 'amber') +
      moral('tjlptn2-pro-e-moral', 'Purpose first, soft request, apology, closing — and soft words in meetings'),
    steps: [
      { line: emAt('# ビジネスメール'), say: 'A Japanese business email has a fixed shape. Here is one asking a client to move a meeting. Let’s light it up part by part.', run: function (a) {
        a.text('tjlptn2-pro-e-st', J(['ビジネスメール', '', 'eight parts']));
        a.text('tjlptn2-pro-e-rc', '<div class="hd">eight parts, always in this order</div><div class="tjlptn2-chips" style="justify-content:flex-start">' +
          EM_P.map(function (p) { return '<span class="chip purple">' + p[1].split(' · ')[0] + '</span>'; }).join('') + '</div>');
        docMark(a, 'tjlptn2-pro-e-l', EM, null, false);
        paint(a, EM_ALL, 'tjlptn2-pro-e-st tjlptn2-pro-e-doc tjlptn2-pro-e-rc');
      }, wait: 3800 },
      { line: emAt('① 宛名', '② 挨拶'), say: 'Start with the <b>addressee</b> — company, department, name + 様 — then the standard opener <b>いつもお世話になっております</b>.', run: function (a) {
        emPart(a, ['to', 'greet'], 1);
      }, wait: 4000 },
      { line: emAt('③ 名乗り'), say: 'Then say <b>who you are</b>: company, team and family name.', run: function (a) {
        emPart(a, ['name'], 2);
      }, wait: 3400 },
      { line: emAt('④ 用件'), say: 'State the <b>purpose</b> right away. Japanese emails are polite, but they don’t hide the point.', run: function (a) {
        emPart(a, ['topic'], 3);
      }, wait: 3800 },
      { line: emAt('⑤ お願い', '# 依頼の丁寧さ', 'してください <'), say: 'The request: a cushion word, <b>恐れ入りますが</b>, and the softest form, <b>〜ていただけないでしょうか</b>. You are asking a client a favour.', run: function (a) {
        emPart(a, ['ask'], 4, ' tjlptn2-pro-e-lad');
      }, wait: 4600 },
      { line: emAt('⑥ お詫び', '⑦ 結び', '⑧ 署名'), say: 'Apologise for the trouble, close with <b>よろしくお願いいたします</b>, and sign with your full details.', run: function (a) {
        emPart(a, ['sorry', 'close', 'sign'], 6);
        a.text('tjlptn2-pro-e-rc', '<div class="hd">⑥ お詫び · ⑦ 結び · ⑧ 署名</div><div class="tjlptn2-note" style="margin:0">' + EM_P[5][3] + '<br>' + EM_P[6][3] + '<br>' + EM_P[7][3] + '</div>');
      }, wait: 4400 },
      { line: emAt('# 会議', '賛成 ·', '反対 ·'), say: 'In the meeting itself, agree warmly and disagree <b>softly</b>: a question ending, 〜ではないでしょうか, instead of “that’s wrong”.', run: function (a) {
        a.text('tjlptn2-pro-e-st', J(['会議', 'かいぎ', 'agreeing and disagreeing']));
        a.text('tjlptn2-pro-e-b0', J(['森様が<mark>おっしゃるとおりだと思います</mark>。', 'もりさまがおっしゃるとおりだとおもいます。', 'I think it is exactly as you say, Mori-sama.']));
        a.text('tjlptn2-pro-e-b1', J(['ただ、費用の点については、もう少し検討が必要<mark>ではないでしょうか</mark>。', 'ただ、ひようのてんについては、もうすこしけんとうがひつようではないでしょうか。', 'However, on the cost side, might we need a little more discussion?']));
        paint(a, EM_ALL, EM_MEET);
        mood(a, 'tjlptn2-pro-e-f1', 'hap'); mood(a, 'tjlptn2-pro-e-f0', null);
      }, wait: 4600 },
      { line: emAt('確認 ·', '保留 ·'), say: 'Two lifesavers: <b>confirm</b> politely when unsure, and <b>buy time</b> instead of deciding on the spot.', run: function (a) {
        a.text('tjlptn2-pro-e-st', J(['確認と保留', 'かくにんとほりゅう', 'confirm and buy time']));
        a.text('tjlptn2-pro-e-b0', J(['<mark>念のため確認させていただきたいのですが</mark>、締め切りは月末でよろしいでしょうか。', 'ねんのためかくにんさせていただきたいのですが、しめきりはげつまつでよろしいでしょうか。', 'Just to be sure, may I confirm that the deadline is the end of the month?']));
        a.text('tjlptn2-pro-e-b1', J(['一度<mark>社内で検討して</mark>、改めてご連絡いたします。', 'いちどしゃないでけんとうして、あらためてごれんらくいたします。', 'We will discuss it internally and get back to you.']));
        paint(a, EM_ALL, EM_MEET);
        mood(a, 'tjlptn2-pro-e-f1', null);
      }, wait: 4600 },
      { line: emAt('# ビジネスメール', '# 会議'), say: 'Same rules in writing and in the room: the point early, the request soft, and never a blunt “no”.', run: function (a) {
        a.text('tjlptn2-pro-e-st', J(['まとめ', 'まとめ', 'takeaway']));
        a.text('tjlptn2-pro-e-rc', '<div class="hd">checklist</div><div class="tjlptn2-note" style="margin:0">✓ purpose in the first line<br>✓ cushion word + 〜ていただけないでしょうか<br>✓ apology if you cause trouble<br>✓ soft disagreement: 〜ではないでしょうか</div>');
        docMark(a, 'tjlptn2-pro-e-l', EM, ['to', 'greet', 'name', 'topic', 'ask', 'sorry', 'close', 'sign'], false, 'purple');
        paint(a, EM_ALL, 'tjlptn2-pro-e-st tjlptn2-pro-e-doc tjlptn2-pro-e-rc tjlptn2-pro-e-moral');
      }, wait: 4000 }
    ]
  });

  /* ======================= 2. Reading an internal notice ======================= */
  var ntCode = [
    '# 社内通知 · reading an internal notice',
    '探す · scan for four things: who, what, when, must-do',
    '',
    '# 形式 · the frame',
    '各位 · to all (社員各位 = to all staff)',
    '下記のとおり · as listed below',
    '記 … 以上 · the list starts … the notice ends',
    '',
    '# 書き言葉の指示 · written instructions',
    '〜こと · you must (入力すること)',
    '〜を含む · including',
    'ただし · however (an exception follows)',
    '〜に限り · only for',
    '',
    '# 答え合わせ · answer the questions'
  ];
  var ntAt = finder(ntCode, 'n2-internal-notice');
  var NT = [
    ['社員各位', 'head'], ['2026年11月2日　総務部', 'head'], ['勤怠システム停止のお知らせ', 'title'],
    ['下記のとおり、勤怠管理システムのメンテナンスを行います。', 'purpose'], ['期間中はシステムを利用できませんので、ご注意ください。', 'purpose'], ['記', 'frame'],
    ['1. 日時：11月14日（土）9:00〜18:00', 'when'], ['2. 対象：全社員（派遣社員を含む）', 'who'],
    ['3. 対応：11月13日（金）17時までに、今月分の勤怠を入力すること。', 'do'], ['　ただし、出張中の社員に限り、11月16日（月）までの入力を認める。', 'except'],
    ['4. 問い合わせ：総務部　内線2045', 'ask'], ['以上', 'frame']
  ];
  /* the dates in the notice must match the real weekdays (2026): day, weekday index, label */
  var NT_D = [[2, 1, '月'], [13, 5, '金'], [14, 6, '土'], [16, 1, '月']];
  NT_D.forEach(function (d) {
    if (new Date(2026, 10, d[0]).getDay() !== d[1]) fail('n2-internal-notice: weekday drifted for 11/' + d[0]);
    if (d[0] !== 2 && !NT.some(function (l) { return l[0].indexOf('11月' + d[0] + '日（' + d[2] + '）') >= 0; })) fail('n2-internal-notice: date text drifted');
  });
  var NT_Q = [
    ['Do temp staff (派遣社員) have to enter their hours?', 'Yes — 全社員（派遣社員を含む）', 'who'],
    ['By when must most staff enter this month’s hours?', 'Fri 13 Nov, 17:00 — 〜こと = must', 'do'],
    ['You are on a business trip. What is your deadline?', 'Mon 16 Nov — ただし…に限り', 'except']
  ];
  var NT_ALL = ['tjlptn2-pro-n-st', 'tjlptn2-pro-n-doc', 'tjlptn2-pro-n-rc', 'tjlptn2-pro-n-q4', 'tjlptn2-pro-n-cal', 'tjlptn2-pro-n-qa', 'tjlptn2-pro-n-moral'];
  var ntShow = function (a, roles, head, rc, extra, tn) {
    a.text('tjlptn2-pro-n-st', J(head));
    a.text('tjlptn2-pro-n-rc', rc);
    docMark(a, 'tjlptn2-pro-n-l', NT, roles, !!roles, tn);
    paint(a, NT_ALL, 'tjlptn2-pro-n-st tjlptn2-pro-n-doc tjlptn2-pro-n-rc' + (extra || ''));
  };
  var rcard = function (hd, body) { return '<div class="hd">' + hd + '</div><div class="tjlptn2-note" style="margin:0">' + body + '</div>'; };
  S.push({
    level: 'pro', id: 'n2-internal-notice', title: 'Reading an Internal Notice', pillar: 'Reading', file: 'n2-internal-notice.md',
    tag: 'Scan a company notice for <b>who, what, when</b> and <b>must-do</b>, and decode its written signals: 各位, 下記のとおり, 〜こと, ただし, 〜に限り.',
    code: ntCode.join('\n'),
    html: strip('tjlptn2-pro-n-st') +
      I('tjlptn2-pro-n-doc', 20, 62, doc('tjlptn2-pro-n-l', NT), { w: 480, cls: 'tjlptn2-pro-doc tjlptn2-pro-notice hidden' }) +
      I('tjlptn2-pro-n-rc', 516, 62, '', { w: 264, cls: 'card purple tjlptn2-box hidden' }) +
      I('tjlptn2-pro-n-q4', 516, 220, '<div class="hd">scan for</div><div class="tjlptn2-chips" style="justify-content:flex-start"><span class="chip blue">who?</span><span class="chip blue">what?</span><span class="chip blue">when?</span><span class="chip red">must-do?</span></div>', { w: 264, cls: 'card gray hidden' }) +
      I('tjlptn2-pro-n-cal', 516, 220, '<div class="hd">November 2026</div><div class="tjlptn2-pro-cal">' +
        [[13, '金', 'deadline 17:00', 'red'], [14, '土', 'system off', 'gray'], [15, '日', '', ''], [16, '月', 'trip deadline', 'amber']].map(function (d) {
          return '<div class="' + d[3] + '"><b>' + d[0] + '</b><i>' + d[1] + '</i><small>' + d[2] + '</small></div>';
        }).join('') + '</div>', { w: 264, cls: 'card gray hidden' }) +
      I('tjlptn2-pro-n-qa', 20, 62, '<div class="hd">check your reading</div>' + NT_Q.map(function (q, k) {
        return '<div class="tjlptn2-li tjlptn2-q"><b>' + q[0] + '</b><span class="tjlptn2-pro-ans" id="tjlptn2-pro-n-a' + k + '">' + q[1] + '</span></div>';
      }).join(''), { w: 760, cls: 'card gray hidden' }) +
      moral('tjlptn2-pro-n-moral', 'Don’t read every word: find who, when and the こと — then check for ただし'),
    steps: [
      { line: ntAt('# 社内通知', '探す ·'), say: 'A notice from the general affairs team. Don’t read it like a novel — <b>scan</b> for four answers.', run: function (a) {
        ntShow(a, null, ['社内通知', 'しゃないつうち', 'an internal notice'], rcard('the goal', 'Find out what changes for <b>you</b>, and what you <b>must do</b> by when.'), ' tjlptn2-pro-n-q4');
      }, wait: 3800 },
      { line: ntAt('# 形式', '各位'), say: '<b>社員各位</b> = “to all staff”. The date and the sender (総務部) sit at the top right.', run: function (a) {
        ntShow(a, ['head'], ['各位', 'かくい', 'to everyone'], rcard('各位 · to all', '社員各位 = to all employees. 各位 already includes respect: never add 様.'));
      }, wait: 3800 },
      { line: ntAt('下記のとおり', '記 …'), say: 'The title says what it is (〜のお知らせ). <b>下記のとおり</b> = “as listed below”: the details come after <b>記</b> and end at <b>以上</b>.', run: function (a) {
        ntShow(a, ['title', 'purpose', 'frame'], ['下記のとおり', 'かきのとおり', 'as below'], rcard('what', 'The attendance system stops for maintenance, so you can’t use it during that time.'));
      }, wait: 4200 },
      { line: ntAt('記 …'), say: '<b>When</b>: Saturday 14 November, 9:00 to 18:00. Put it on a calendar in your head.', run: function (a) {
        ntShow(a, ['when'], ['日時', 'にちじ', 'when'], rcard('when', 'Sat 14 Nov, 9:00–18:00: the system is off.'), ' tjlptn2-pro-n-cal');
      }, wait: 3800 },
      { line: ntAt('〜を含む'), say: '<b>Who</b>: 全社員, and <b>〜を含む</b> means temp staff are included too.', run: function (a) {
        ntShow(a, ['who'], ['対象', 'たいしょう', 'who'], rcard('who', '全社員（派遣社員を含む） = all staff, <b>including</b> temp staff.'));
      }, wait: 3800 },
      { line: ntAt('〜こと ·'), say: 'A sentence ending in <b>〜こと</b> is an instruction: you <b>must</b> enter this month’s hours by Friday 17:00.', run: function (a) {
        ntShow(a, ['do'], ['〜こと', 'こと', 'must do'], rcard('must-do', '入力すること = you must enter it. Deadline: <b>Fri 13 Nov, 17:00</b>.'), ' tjlptn2-pro-n-cal', 'red');
      }, wait: 4200 },
      { line: ntAt('ただし ·', '〜に限り'), say: '<b>ただし</b> warns that an exception follows; <b>〜に限り</b> = “only for”. Only staff on a business trip get until Monday.', run: function (a) {
        ntShow(a, ['except'], ['ただし・〜に限り', 'ただし・にかぎり', 'the exception'], rcard('exception', 'Only for staff on a business trip: entries accepted until <b>Mon 16 Nov</b>.'), ' tjlptn2-pro-n-cal', 'amber');
      }, wait: 4400 },
      { line: ntAt('# 答え合わせ'), say: 'Check yourself with three questions a colleague might ask you.', run: function (a) {
        a.text('tjlptn2-pro-n-st', J(['答え合わせ', 'こたえあわせ', 'answer the questions']));
        paint(a, NT_ALL, 'tjlptn2-pro-n-st tjlptn2-pro-n-qa');
        NT_Q.forEach(function (q, k) { a.rm('tjlptn2-pro-n-a' + k, ON); a.later(800 + k * 800, function () { a.add('tjlptn2-pro-n-a' + k, ON); }); });
      }, wait: 4800 },
      { line: ntAt('# 社内通知', '〜こと ·', 'ただし ·'), say: 'The routine: header → title → the list after 記. Mark the こと sentence, then look for ただし.', run: function (a) {
        ntShow(a, ['when', 'who', 'do', 'except'], ['まとめ', 'まとめ', 'takeaway'], rcard('the routine', '1. 各位: is it for me?<br>2. 〜のお知らせ: what is it?<br>3. 記: when, who<br>4. 〜こと: must-do<br>5. ただし: exceptions'), ' tjlptn2-pro-n-moral');
      }, wait: 4200 }
    ]
  });

  /* ======================= 3. Summarising an article ======================= */
  var smCode = [
    '# 要約 · summarising an article',
    '目標 · 1–2 sentences, in your own words',
    '',
    '① 段落の最初の文 · topic sentences',
    '② 役割 · data, example, problem, claim',
    '③ 例を削る · cut examples and quotes',
    '④ キーワード · keep the key words',
    '⑤ 言い換え · paraphrase, don’t copy',
    '',
    '# 型 · summary templates',
    '〜について述べている',
    '筆者は〜と主張している',
    '',
    '# 仕上げ · 100 characters or fewer'
  ];
  var smAt = finder(smCode, 'n2-summary');
  var SM = [
    ['青葉町では、この5年で都市部から移り住んだ人が約300人に増えた。', 'd', 0], ['その多くは、会社に通わず自宅で働く30代から40代である。', 'd', 0],
    ['移住者の一人、木村さんは「通勤がなくなり、家族との時間が増えた」と話す。', 'e', 1], ['町も空き家を改修し、共同の仕事場を作るなど、受け入れに力を入れている。', 'e', 1],
    ['一方で、通信環境の整備や、地元住民との交流の少なさなど、課題も残る。', 'p', 2], ['移住を一時的な流行で終わらせないためには、町と住民が共に暮らしやすさを高めていく必要がある。', 'c', 2]
  ];
  var SM_T = { d: ['data', 'green'], e: ['example', 'amber'], p: ['problem', 'red'], c: ['claim', 'purple'] };
  var SM_SUM = ['青葉町では在宅で働く移住者が増えているが、', '通信環境や住民との交流などの課題も残っており、', '町と住民が協力して暮らしやすさを高める必要があると筆者は述べている。'];
  var SM_LEN = SM_SUM.join('').length;
  if (SM_LEN > 100 || SM[0][0].indexOf('約300人') < 0) fail('n2-summary: summary data (' + SM_LEN + ')');
  var SM_ALL = ['tjlptn2-pro-s-st', 'tjlptn2-pro-s-ar', 'tjlptn2-pro-s-rc', 'tjlptn2-pro-s-kw', 'tjlptn2-pro-s-pr', 'tjlptn2-pro-s-tp', 'tjlptn2-pro-s-su', 'tjlptn2-pro-s-moral'];
  /* article view: marks = { index: tone }, cut = indexes struck through, labels on/off */
  var smArt = function (a, marks, cut, labels) {
    SM.forEach(function (s, k) {
      var id = 'tjlptn2-pro-s-s' + k;
      a.rm(id, ON + ' tjlptn2-cut ' + TONES);
      if (marks && marks[k]) { a.add(id, ON); a.add(id, marks[k]); }
      if (cut && cut.indexOf(k) >= 0) a.add(id, 'tjlptn2-cut');
    });
    a.rm('tjlptn2-pro-s-ar', 'tjlptn2-pro-labels'); if (labels) a.add('tjlptn2-pro-s-ar', 'tjlptn2-pro-labels');
  };
  var roleMarks = function () { var m = {}; SM.forEach(function (s, k) { m[k] = SM_T[s[1]][1]; }); return m; };
  S.push({
    level: 'pro', id: 'n2-summary', title: 'Summarising an Article', pillar: 'Reading', file: 'n2-summary.md',
    tag: 'Turn a three-paragraph article into one sentence: find the topic sentences, label the roles, cut the examples and <b>paraphrase</b> into である style.',
    code: smCode.join('\n'),
    html: strip('tjlptn2-pro-s-st') +
      I('tjlptn2-pro-s-ar', 20, 62, '<div class="hd">地方で広がる在宅勤務 · an original article</div>' + [0, 1, 2].map(function (p) {
        return '<p class="tjlptn2-pro-par">' + SM.map(function (s, k) {
          return s[2] === p ? '<span class="tjlptn2-pro-sen" id="tjlptn2-pro-s-s' + k + '">' + s[0] + '<i class="tjlptn2-pro-lb ' + SM_T[s[1]][1] + '">' + SM_T[s[1]][0] + '</i></span>' : '';
        }).join('') + '</p>';
      }).join(''), { w: 500, cls: 'card gray tjlptn2-pro-art hidden' }) +
      I('tjlptn2-pro-s-rc', 536, 62, '', { w: 244, cls: 'card purple tjlptn2-box hidden' }) +
      I('tjlptn2-pro-s-kw', 536, 230, '<div class="hd">key words</div><div class="tjlptn2-chips" style="justify-content:flex-start">' +
        ['移住者の増加', '在宅勤務', '課題', '町と住民の協力'].map(function (w) { return '<span class="chip green"><b>' + w + '</b></span>'; }).join('') + '</div>', { w: 244, cls: 'card gray hidden' }) +
      I('tjlptn2-pro-s-pr', 40, 62, '<div class="hd">copying vs paraphrasing</div>' + pairs([
        [['移住を一時的な流行で終わらせないためには、町と住民が共に暮らしやすさを高めていく必要がある。', '', 'one sentence copied word for word'],
          ['町と住民が協力して、住みやすい町にしていくべきだと筆者は考えている。', '', 'the same idea in my own words, with 筆者は'],
          'A summary reports the writer’s view in your own words — and says whose view it is']
      ]), { w: 720, cls: 'card gray hidden' }) +
      I('tjlptn2-pro-s-tp', 40, 250, '<div class="hd">templates</div><div class="tjlptn2-chips" style="justify-content:flex-start"><span class="chip blue"><b>〜について述べている</b> describes …</span><span class="chip blue"><b>筆者は〜と主張している</b> the writer argues …</span><span class="chip blue"><b>〜が、〜必要があるという</b> … but … is needed</span></div>', { w: 720, cls: 'card gray hidden' }) +
      I('tjlptn2-pro-s-su', 40, 62, '<div class="hd">the summary · ' + SM_LEN + ' characters</div><div class="tjlptn2-pro-sum">' + SM_SUM.map(function (s, k) {
        return '<span id="tjlptn2-pro-s-u' + k + '">' + s + '</span>';
      }).join('') + '</div><div class="tjlptn2-en">In Aoba Town, more people who work from home are moving in, but problems remain, such as internet access and few links with locals; the writer says the town and residents must work together to make it a better place to live.</div>', { w: 720, cls: 'card green tjlptn2-box hidden' }) +
      moral('tjlptn2-pro-s-moral', 'Topic sentences + the claim, minus the examples, in your own words'),
    steps: [
      { line: smAt('# 要約', '目標 ·'), say: 'An original three-paragraph article about remote workers moving to a country town. Goal: <b>one or two sentences</b>, in your own words.', run: function (a) {
        a.text('tjlptn2-pro-s-st', J(['要約', 'ようやく', 'summarise in 1–2 sentences']));
        a.text('tjlptn2-pro-s-rc', '<div class="hd">the goal</div><div class="tjlptn2-note" style="margin:0">≤ 100 characters · である style · say whose view it is (筆者は …)</div>');
        smArt(a, null, null, false);
        paint(a, SM_ALL, 'tjlptn2-pro-s-st tjlptn2-pro-s-ar tjlptn2-pro-s-rc');
      }, wait: 3800 },
      { line: smAt('① 段落'), say: '① Read the <b>first sentence of each paragraph</b>. Together they already tell the story: more movers — one example — but problems remain.', run: function (a) {
        a.text('tjlptn2-pro-s-st', J(['① 段落の最初の文', 'だんらくのさいしょのぶん', 'topic sentences']));
        a.text('tjlptn2-pro-s-rc', '<div class="hd">① topic sentences</div><div class="tjlptn2-note" style="margin:0">P1: numbers rising · P2: one person’s story · P3: problems, then what is needed</div>');
        smArt(a, { 0: 'blue', 2: 'blue', 4: 'blue' }, null, false);
        paint(a, SM_ALL, 'tjlptn2-pro-s-st tjlptn2-pro-s-ar tjlptn2-pro-s-rc');
      }, wait: 4200 },
      { line: smAt('② 役割'), say: '② Label every sentence: <b>data</b>, <b>example</b>, <b>problem</b>, <b>claim</b>. The claim ends in 〜必要がある.', run: function (a) {
        a.text('tjlptn2-pro-s-st', J(['② 役割', 'やくわり', 'what each sentence does']));
        a.text('tjlptn2-pro-s-rc', '<div class="hd">② roles</div><div class="tjlptn2-note" style="margin:0">The last sentence, with <b>〜必要がある</b>, is the writer’s claim.</div>');
        smArt(a, roleMarks(), null, true);
        paint(a, SM_ALL, 'tjlptn2-pro-s-st tjlptn2-pro-s-ar tjlptn2-pro-s-rc');
      }, wait: 4400 },
      { line: smAt('③ 例を削る'), say: '③ Cut the <b>examples</b>: Kimura-san’s quote and the details about the town’s workspace support the point, but they are not the point.', run: function (a) {
        a.text('tjlptn2-pro-s-st', J(['③ 例を削る', 'れいをけずる', 'cut the examples']));
        a.text('tjlptn2-pro-s-rc', '<div class="hd">③ cut</div><div class="tjlptn2-note" style="margin:0">Quotes 「…」 and “for example” details rarely belong in a summary.</div>');
        smArt(a, roleMarks(), [2, 3], true);
        paint(a, SM_ALL, 'tjlptn2-pro-s-st tjlptn2-pro-s-ar tjlptn2-pro-s-rc');
      }, wait: 4200 },
      { line: smAt('④ キーワード'), say: '④ Pull out the <b>key words</b> you will keep: more movers, remote work, problems, working together.', run: function (a) {
        a.text('tjlptn2-pro-s-st', J(['④ キーワード', '', 'keep the key words']));
        a.text('tjlptn2-pro-s-rc', '<div class="hd">④ keep</div><div class="tjlptn2-note" style="margin:0">Nouns carry the meaning; drop numbers unless they are the point.</div>');
        smArt(a, { 0: 'green', 1: 'green', 4: 'red', 5: 'purple' }, [2, 3], false);
        paint(a, SM_ALL, 'tjlptn2-pro-s-st tjlptn2-pro-s-ar tjlptn2-pro-s-rc tjlptn2-pro-s-kw');
      }, wait: 4000 },
      { line: smAt('⑤ 言い換え'), say: '⑤ <b>Paraphrase</b>. Copying the writer’s sentence is not summarising — restate the idea and say whose view it is.', run: function (a) {
        a.text('tjlptn2-pro-s-st', J(['⑤ 言い換え', 'いいかえ', 'own words']));
        paint(a, SM_ALL, 'tjlptn2-pro-s-st tjlptn2-pro-s-pr');
      }, wait: 4200 },
      { line: smAt('# 型', '〜について述べている', '筆者は'), say: 'Templates help you frame it in である style: <b>〜について述べている</b>, <b>筆者は〜と主張している</b>.', run: function (a) {
        a.text('tjlptn2-pro-s-st', J(['型', 'かた', 'templates']));
        paint(a, SM_ALL, 'tjlptn2-pro-s-st tjlptn2-pro-s-pr tjlptn2-pro-s-tp');
      }, wait: 4000 },
      { line: smAt('# 仕上げ'), say: 'Build it in three moves: the trend, the problems, the claim — and check the length.', run: function (a) {
        a.text('tjlptn2-pro-s-st', J(['仕上げ', 'しあげ', 'build the summary']));
        paint(a, SM_ALL, 'tjlptn2-pro-s-st tjlptn2-pro-s-su');
        SM_SUM.forEach(function (s, k) { a.rm('tjlptn2-pro-s-u' + k, ON); a.later(400 + k * 800, function () { a.add('tjlptn2-pro-s-u' + k, ON); }); });
      }, wait: 4800 },
      { line: smAt('# 要約', '③ 例を削る', '⑤ 言い換え'), say: 'One sentence, all three paragraphs inside it, none of the writer’s sentences copied. That is a summary.', run: function (a) {
        a.text('tjlptn2-pro-s-st', J(['まとめ', 'まとめ', 'takeaway']));
        SM_SUM.forEach(function (s, k) { a.add('tjlptn2-pro-s-u' + k, ON); });
        paint(a, SM_ALL, 'tjlptn2-pro-s-st tjlptn2-pro-s-su tjlptn2-pro-s-tp tjlptn2-pro-s-moral');
      }, wait: 4000 }
    ]
  });

  /* ======================= 4. Interview answers ======================= */
  var ivCode = [
    '# 面接 · answering in an interview',
    '結論 → 理由 → 具体例 → 貢献',
    '',
    '# 志望動機 · why this company?',
    '① 結論 · 御社を志望した理由は〜からです',
    '② 理由 · 〜を学ぶ中で、〜を強く感じました',
    '③ 具体例 · a real, concrete episode (with a number)',
    '④ 貢献 · 〜を生かして、貢献したいと考えております',
    '',
    '# 言葉 · interview words',
    '御社 · 貴社 · spoken · written',
    '〜と考えております · 〜に携わる · 〜を生かす',
    '',
    '# 強み · your strong point',
    '# 注意 · avoid casual endings'
  ];
  var ivAt = finder(ivCode, 'n2-interview');
  /* the four slots: key, label, note key, answer [jp, kana, en], tone */
  var IV = [
    ['concl', '① 結論 · conclusion', '① 結論', ['御社を志望した理由は、環境にやさしい製品づくりに携わりたいと考えたからです。', '', 'I applied because I want to be involved in making eco-friendly products.'], 'purple'],
    ['reason', '② 理由 · reason', '② 理由', ['大学で機械工学を学ぶ中で、省エネ技術の大切さを強く感じました。', '', 'Studying mechanical engineering, I came to feel how important energy saving is.'], 'blue'],
    ['ex', '③ 具体例 · example', '③ 具体例', ['研究室では、装置の消費電力を15%減らす改良に取り組みました。', '', 'In my lab I worked on improving a device to cut its power use by 15%.'], 'green'],
    ['contrib', '④ 貢献 · contribution', '④ 貢献', ['入社後は、この経験を生かして、製品開発に貢献したいと考えております。', '', 'If hired, I would like to use this experience to contribute to product development.'], 'amber']
  ];
  IV.forEach(function (s) { ivAt(s[2]); });
  if (IV[2][3][0].indexOf('15%') < 0) fail('n2-interview: number drifted');
  var IV_PR = [
    [['貴社の製品が大好きです。', 'きしゃのせいひんがだいすきです。', '貴社 is the written form'], ['御社の製品に魅力を感じております。', 'おんしゃのせいひんにみりょくをかんじております。', 'spoken: 御社 + a calmer verb'], 'Speaking → 御社 · writing (CV, email) → 貴社'],
    [['頑張りたいって感じです。', 'がんばりたいってかんじです。', 'casual: 〜って感じ'], ['全力で取り組みたいと考えております。', 'ぜんりょくでとりくみたいとかんがえております。', 'formal and clear'], 'End answers with 〜と考えております / 〜です, never 〜って感じ']
  ];
  checkP(IV_PR, 'n2-interview');
  var IV_ALL = ['tjlptn2-pro-i-st', 'tjlptn2-pro-i-fi', 'tjlptn2-pro-i-fc', 'tjlptn2-pro-i-bq', 'tjlptn2-pro-i-ba', 'tjlptn2-pro-i-s0', 'tjlptn2-pro-i-s1', 'tjlptn2-pro-i-s2', 'tjlptn2-pro-i-s3',
    'tjlptn2-pro-i-wd', 'tjlptn2-pro-i-pr', 'tjlptn2-pro-i-moral'];
  /* show the first n slots filled (the rest as empty frames) */
  var ivSlots = function (a, n, head, m) {
    a.text('tjlptn2-pro-i-st', J(head));
    IV.forEach(function (s, k) {
      a.text('tjlptn2-pro-i-s' + k, '<div class="hd">' + s[1] + '</div>' + (k < n ? J(s[3]) : '<div class="tjlptn2-pro-empty">…</div>'));
      a.rm('tjlptn2-pro-i-s' + k, ON); if (k === n - 1) a.add('tjlptn2-pro-i-s' + k, ON);
    });
    paint(a, IV_ALL, 'tjlptn2-pro-i-st tjlptn2-pro-i-fi tjlptn2-pro-i-fc tjlptn2-pro-i-s0 tjlptn2-pro-i-s1 tjlptn2-pro-i-s2 tjlptn2-pro-i-s3');
    mood(a, 'tjlptn2-pro-i-fi', m || null);
  };
  S.push({
    level: 'pro', id: 'n2-interview', title: 'Answering Interview Questions', pillar: 'Speaking', file: 'n2-interview.md',
    tag: 'Turn a vague answer into a strong one: <b>結論 → 理由 → 具体例 → 貢献</b>, with interview words like 御社, 〜に携わる and 〜と考えております.',
    code: ivCode.join('\n'),
    html: strip('tjlptn2-pro-i-st') +
      fig('tjlptn2-pro-i-fi', 30, 300, 'Sato', 'interviewer', 'purple') +
      fig('tjlptn2-pro-i-fc', 706, 300, 'Arun', 'candidate', 'blue') +
      bub('tjlptn2-pro-i-bq', 110, 150, 420, 'bl', 'purple') +
      bub('tjlptn2-pro-i-ba', 270, 260, 420, 'br', 'blue') +
      IV.map(function (s, k) {
        return I('tjlptn2-pro-i-s' + k, 110 + (k % 2) * 300, 62 + Math.floor(k / 2) * 128, '', { w: 286, h: 116, cls: 'card ' + s[4] + ' tjlptn2-box tjlptn2-hl tjlptn2-pro-slot hidden' });
      }).join('') +
      I('tjlptn2-pro-i-wd', 110, 62, '<div class="hd">interview words</div><div class="tjlptn2-grid" style="grid-template-columns: 200px 1fr">' +
        [['御社 · 貴社', 'your company: 御社 when speaking, 貴社 in writing'], ['志望動機', 'reason for applying'], ['〜に携わる', 'to be involved in'], ['〜を生かす', 'to make use of (an experience, a skill)'], ['〜と考えております', 'I believe / I would like to (humble, calm)'], ['強み · 弱み', 'strong point · weak point']].map(function (w) {
          return '<div class="tjlptn2-c purple"><b>' + w[0] + '</b></div><div><small>' + w[1] + '</small></div>';
        }).join('') + '</div>', { w: 580, cls: 'card gray hidden' }) +
      I('tjlptn2-pro-i-pr', 110, 62, '<div class="hd">spot the slip · ✗ wrong → ✓ right</div>' + pairs(IV_PR), { w: 580, cls: 'card gray hidden' }) +
      moral('tjlptn2-pro-i-moral', 'Conclusion first, then reason, a real example with a number, and what you will give'),
    steps: [
      { line: ivAt('# 面接', '# 志望動機'), say: 'The classic first question: why do you want to join? A nervous, vague answer leaves the interviewer unconvinced.', run: function (a) {
        a.text('tjlptn2-pro-i-st', J(['面接', 'めんせつ', 'interview at ミドリ精機']));
        a.text('tjlptn2-pro-i-bq', J(['志望動機を教えてください。', 'しぼうどうきをおしえてください。', 'Please tell us why you applied.']));
        a.text('tjlptn2-pro-i-ba', J(['えっと、日本が好きだし、御社の製品もいいなと思って…', '', 'Um, I like Japan, and I thought your products were nice…']));
        paint(a, IV_ALL, 'tjlptn2-pro-i-st tjlptn2-pro-i-fi tjlptn2-pro-i-fc tjlptn2-pro-i-bq tjlptn2-pro-i-ba');
        mood(a, 'tjlptn2-pro-i-fi', null);
        a.later(900, function () { mood(a, 'tjlptn2-pro-i-fi', 'sad'); });
      }, wait: 4200 },
      { line: ivAt('結論 → 理由'), say: 'Use four slots, always in this order: <b>conclusion</b>, <b>reason</b>, <b>example</b>, <b>contribution</b>.', run: function (a) {
        ivSlots(a, 0, ['答えの型', 'こたえのかた', 'four slots'], 'sad');
      }, wait: 3800 },
      { line: ivAt('① 結論'), say: '① <b>Conclusion first</b>: 御社を志望した理由は … からです. The interviewer knows your answer in one sentence.', run: function (a) {
        ivSlots(a, 1, ['① 結論', 'けつろん', 'say it first']);
      }, wait: 4200 },
      { line: ivAt('② 理由'), say: '② The <b>reason</b>: where the motivation came from — here, university studies.', run: function (a) {
        ivSlots(a, 2, ['② 理由', 'りゆう', 'why']);
      }, wait: 4000 },
      { line: ivAt('③ 具体例'), say: '③ A <b>concrete example</b>, ideally with a number: cutting power use by 15%. This is what makes the answer believable.', run: function (a) {
        ivSlots(a, 3, ['③ 具体例', 'ぐたいれい', 'prove it']);
      }, wait: 4200 },
      { line: ivAt('④ 貢献'), say: '④ Finish with what you will <b>give</b> the company: 〜を生かして、貢献したいと考えております.', run: function (a) {
        ivSlots(a, 4, ['④ 貢献', 'こうけん', 'what you will give'], 'hap');
      }, wait: 4200 },
      { line: ivAt('# 言葉', '御社 · 貴社', '〜と考えております'), say: 'Interview vocabulary: <b>御社</b> when speaking (貴社 only in writing), 〜に携わる, 〜を生かす, and the calm 〜と考えております.', run: function (a) {
        a.text('tjlptn2-pro-i-st', J(['面接の言葉', 'めんせつのことば', 'interview words']));
        paint(a, IV_ALL, 'tjlptn2-pro-i-st tjlptn2-pro-i-fi tjlptn2-pro-i-fc tjlptn2-pro-i-wd');
        mood(a, 'tjlptn2-pro-i-fi', null);
      }, wait: 4400 },
      { line: ivAt('# 強み'), say: 'The same shape works for “What is your strong point?”: the point first, then the proof.', run: function (a) {
        a.text('tjlptn2-pro-i-st', J(['強み', 'つよみ', 'your strong point']));
        a.text('tjlptn2-pro-i-bq', J(['あなたの強みは何ですか。', 'あなたのつよみはなんですか。', 'What is your strong point?']));
        a.text('tjlptn2-pro-i-ba', J(['私の強みは粘り強さです。留学中、アルバイトと研究を両立し、論文を期限内に仕上げました。', '', 'My strength is persistence. While studying abroad I balanced a part-time job and research and finished my thesis on time.']));
        paint(a, IV_ALL, 'tjlptn2-pro-i-st tjlptn2-pro-i-fi tjlptn2-pro-i-fc tjlptn2-pro-i-bq tjlptn2-pro-i-ba');
        mood(a, 'tjlptn2-pro-i-fi', 'hap');
      }, wait: 4600 },
      { line: ivAt('# 注意', '御社 · 貴社'), say: 'Last checks: 御社, not 貴社, when you speak — and no casual endings like 〜って感じです.', run: function (a) {
        a.text('tjlptn2-pro-i-st', J(['注意', 'ちゅうい', 'two slips']));
        paint(a, IV_ALL, 'tjlptn2-pro-i-st tjlptn2-pro-i-fi tjlptn2-pro-i-fc tjlptn2-pro-i-pr tjlptn2-pro-i-moral');
        mood(a, 'tjlptn2-pro-i-fi', null);
      }, wait: 4400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'n2-work-email': {
      facts: [
        ['Order', '宛名 → 挨拶 → 名乗り → 用件 → 詳細・お願い → お詫び → 結び → 署名'],
        ['お世話になっております', 'standard opener to outside contacts; for a first contact, 初めてご連絡いたします is common'],
        ['クッション言葉', 'cushion words before a request: 恐れ入りますが, お手数ですが, 申し訳ございませんが'],
        ['Request ladder', 'してください < していただけますか < していただけないでしょうか'],
        ['Meetings', 'soft disagreement (〜ではないでしょうか) and taking it back to the office (社内で検討いたします) are normal, not weak']
      ],
      pitfalls: [
        'Burying the purpose at the end of a long greeting.',
        'Writing してください to a client: it sounds like an order.',
        'Saying 違います or できません bluntly in a meeting with a client.',
        'Forgetting the signature block, so the client can’t call back.'
      ],
      uses: [
        'Rescheduling, requesting documents, apologising for delays.',
        'Client meetings where a decision needs internal approval.',
        'Internal emails, with lighter openers such as お疲れさまです.'
      ],
      interview: [
        { q: 'How do you ask a client to resend a file politely?', a: 'お手数ですが、資料を再度お送りいただけないでしょうか。 — cushion word plus the softest request form.' },
        { q: 'A client asks for a discount you can’t approve. What do you say?', a: '一度社内で検討いたしまして、改めてご連絡いたします。 — buy time instead of refusing or promising on the spot.' }
      ]
    },
    'n2-internal-notice': {
      facts: [
        ['各位', '“to all of you”; already respectful, so 各位様 is wrong'],
        ['下記のとおり · 記 · 以上', 'the details follow below; 記 opens the list and 以上 closes the notice'],
        ['〜こと', 'a written instruction or rule: 提出すること = must submit'],
        ['ただし · 〜に限り', 'an exception follows / only for (出張中の社員に限り)'],
        ['〜を含む · 〜を除く', 'including / excluding: check who is in scope']
      ],
      pitfalls: [
        'Missing the ただし line and applying the general deadline to everyone.',
        'Reading 〜こと as a noun instead of an instruction.',
        'Mixing up the event date with the action deadline.'
      ],
      uses: [
        'Office moves, system maintenance, health checks, year-end adjustments.',
        'N2 information-retrieval questions (情報検索), which use notices and flyers.',
        'Writing a short notice yourself with 記 … 以上.'
      ],
      interview: [
        { q: 'What does 「健康診断を受診すること。ただし、育児休業中の者は除く。」 mean?', a: 'Everyone must take the health check, except people on childcare leave.' },
        { q: 'How do you scan a notice quickly?', a: 'Check 各位 (is it for me), the title, the dates and 対象 after 記, the こと sentence, and any ただし exception.' }
      ]
    },
    'n2-summary': {
      facts: [
        ['Topic sentences', 'the first sentence of each paragraph usually carries its main point'],
        ['Roles', 'data, example, problem, claim — summaries keep the trend and the claim'],
        ['Templates', '〜について述べている · 筆者は〜と主張している · 〜必要があるという'],
        ['Style', 'summaries are written in である style and name the writer’s view (筆者は)'],
        ['Length', 'a short summary is often 1–2 sentences, about 100 characters or fewer']
      ],
      pitfalls: [
        'Copying a sentence from the article word for word.',
        'Keeping a vivid example or quote and losing the main claim.',
        'Adding your own opinion to a summary.'
      ],
      uses: [
        'Reporting an article to your manager in one line.',
        'Meeting minutes and research memos.',
        'N2 reading: the “main idea” question is a summary in disguise.'
      ],
      interview: [
        { q: 'How do you summarise a long article quickly?', a: 'Read the topic sentences, label each sentence’s role, cut examples, keep key words and restate the claim in my own words.' },
        { q: 'Why say 筆者は〜と述べている in a summary?', a: 'It makes clear the view is the writer’s, not mine.' }
      ]
    },
    'n2-interview': {
      facts: [
        ['Structure', '結論 → 理由 → 具体例 → 貢献 (PREP-style)'],
        ['御社 · 貴社', '御社 in speech, 貴社 in writing (CV, application email)'],
        ['〜と考えております', 'a calm, humble way to state intentions and beliefs'],
        ['Concrete numbers', 'a figure (15%, three months, 20 people) makes an example believable'],
        ['強み', 'name the strength, then prove it with one episode']
      ],
      pitfalls: [
        'Starting with a long background story before the conclusion.',
        'Saying 貴社 in a spoken interview.',
        'Casual endings: 〜って感じです, 〜みたいな.',
        'Over-using 〜させていただきます where 〜いたします is enough.'
      ],
      uses: [
        'Job and part-time interviews in Japan.',
        'Self-introductions at a new workplace.',
        'Answering any “why?” question in a meeting.'
      ],
      interview: [
        { q: 'What is your weak point? (弱みは何ですか)', a: '私の弱みは、慎重になりすぎることです。そのため、今は作業ごとに期限を決めて進めるようにしております。 — name it, then show how you manage it.' },
        { q: 'Why did you choose our company?', a: 'Conclusion (御社を志望した理由は〜), reason, a concrete example, and how I will contribute.' }
      ]
    }
  });
})();
