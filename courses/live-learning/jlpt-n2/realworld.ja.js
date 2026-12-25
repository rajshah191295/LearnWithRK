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
    '# ビジネスメール · 八つの部分',
    '① 宛名 · 会社、部署、名前 + 様',
    '② 挨拶 · いつもお世話になっております',
    '③ 名乗り · 自分がだれかを言う',
    '④ 用件 · 目的は早めに：〜の件でご連絡いたしました',
    '⑤ お願い · クッション言葉 + やわらかい依頼',
    '⑥ お詫び · 申し訳ございません',
    '⑦ 結び · よろしくお願いいたします',
    '⑧ 署名 · 会社、部署、フルネーム',
    '',
    '# 依頼の丁寧さ · 依頼のやわらかさは？',
    'してください < していただけますか < していただけないでしょうか',
    '',
    '# 会議 · 会議の表現',
    '賛成 · おっしゃるとおりだと思います',
    '反対 · 〜ではないでしょうか（やわらかい）',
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
    ['to', '① 宛名 · 宛名', '① 宛名', '会社 → 部署 → 名前 + <b>様</b>。会社名は 株式会社 も含めて正式に書きます。'],
    ['greet', '② 挨拶 · あいさつ', '② 挨拶', '社外の相手へのビジネスメールは、ほとんど<b>いつもお世話になっております</b>で始まります。'],
    ['name', '③ 名乗り · 自分はだれか', '③ 名乗り', '会社、チーム、名字。本文の前に、だれが書いているかが読み手にわかるようにします。'],
    ['topic', '④ 用件 · 目的', '④ 用件', 'なぜ書いているかを最初の一文で言います：<b>〜の件でご連絡いたしました</b>。'],
    ['ask', '⑤ お願い · 依頼', '⑤ お願い', 'クッション言葉（<b>恐れ入りますが</b>）と、いちばんやわらかい依頼の形<b>〜ていただけないでしょうか</b>。'],
    ['sorry', '⑥ お詫び · お詫び', '⑥ お詫び', '迷惑をかけるので謝ります：<b>申し訳ございません</b>。'],
    ['close', '⑦ 結び · 結び', '⑦ 結び', '<b>よろしくお願いいたします</b>でメールを結びます。ご検討のほど は検討をお願いする言葉です。'],
    ['sign', '⑧ 署名 · 署名', '⑧ 署名', '会社、部署、フルネーム（電話番号やメールアドレスも付けることが多い）。']
  ];
  EM_P.forEach(function (p) { emAt(p[2]); if (!EM.some(function (l) { return l[1] === p[0]; })) fail('n2-work-email: part data'); });
  var EM_L = [['してください', '命令に近い', 'red'], ['していただけますか', 'ていねいな依頼', 'amber'], ['していただけないでしょうか', 'いちばんやわらかい依頼', 'green']];
  var EM_ALL = ['tjlptn2-pro-e-st', 'tjlptn2-pro-e-doc', 'tjlptn2-pro-e-rc', 'tjlptn2-pro-e-lad', 'tjlptn2-pro-e-f0', 'tjlptn2-pro-e-f1', 'tjlptn2-pro-e-f2', 'tjlptn2-pro-e-b0', 'tjlptn2-pro-e-b1', 'tjlptn2-pro-e-moral'];
  var emPart = function (a, roles, k, extra) {
    var p = EM_P[k];
    a.text('tjlptn2-pro-e-st', J(['ビジネスメール', '', '打ち合わせの日程変更のお願い']));
    a.text('tjlptn2-pro-e-rc', '<div class="hd">' + p[1] + '</div><div class="tjlptn2-note" style="margin:0">' + p[3] + '</div>');
    docMark(a, 'tjlptn2-pro-e-l', EM, roles, true);
    paint(a, EM_ALL, 'tjlptn2-pro-e-st tjlptn2-pro-e-doc tjlptn2-pro-e-rc' + (extra || ''));
  };
  var EM_MEET = 'tjlptn2-pro-e-st tjlptn2-pro-e-f0 tjlptn2-pro-e-f1 tjlptn2-pro-e-f2 tjlptn2-pro-e-b0 tjlptn2-pro-e-b1';
  S.push({
    level: 'pro', id: 'n2-work-email', title: 'ビジネスメールと会議', pillar: 'ビジネス', file: 'n2-work-email.md',
    tag: 'ビジネスメールを宛名から署名まで部分ごとに組み立て、会議ではやわらかくていねいな表現で賛成し、反対し、時間をかせぎます。',
    code: emCode.join('\n'),
    html: strip('tjlptn2-pro-e-st') +
      I('tjlptn2-pro-e-doc', 20, 62, '<div class="tjlptn2-pro-mh"><span>件名：打ち合わせ日程変更のお願い</span></div>' + doc('tjlptn2-pro-e-l', EM), { w: 440, cls: 'tjlptn2-pro-doc hidden' }) +
      I('tjlptn2-pro-e-rc', 480, 62, '', { w: 300, cls: 'card purple tjlptn2-box hidden' }) +
      I('tjlptn2-pro-e-lad', 480, 190, '<div class="hd">やわらかい → よりやわらかい → いちばんやわらかい</div>' + EM_L.map(function (l) {
        return '<div class="tjlptn2-pro-step ' + l[2] + '"><b>' + l[0] + '</b><small>' + l[1] + '</small></div>';
      }).join(''), { w: 300, cls: 'card gray hidden' }) +
      fig('tjlptn2-pro-e-f0', 60, 300, 'Aoki', 'ミナト物流', 'blue') +
      fig('tjlptn2-pro-e-f1', 368, 300, 'Mori-sama', '北星商事', 'purple') +
      fig('tjlptn2-pro-e-f2', 676, 300, 'Tamura', '青木の上司', 'blue') +
      bub('tjlptn2-pro-e-b0', 40, 80, 720, 'bl', 'green') +
      bub('tjlptn2-pro-e-b1', 40, 190, 720, 'br', 'amber') +
      moral('tjlptn2-pro-e-moral', '用件を先に、やわらかい依頼、お詫び、結び。そして会議でもやわらかい言葉で'),
    steps: [
      { line: emAt('# ビジネスメール'), say: '日本のビジネスメールには決まった形があります。これは取引先に打ち合わせの変更をお願いするメールです。部分ごとに光らせていきましょう。', run: function (a) {
        a.text('tjlptn2-pro-e-st', J(['ビジネスメール', '', '八つの部分']));
        a.text('tjlptn2-pro-e-rc', '<div class="hd">八つの部分、いつもこの順番</div><div class="tjlptn2-chips" style="justify-content:flex-start">' +
          EM_P.map(function (p) { return '<span class="chip purple">' + p[1].split(' · ')[0] + '</span>'; }).join('') + '</div>');
        docMark(a, 'tjlptn2-pro-e-l', EM, null, false);
        paint(a, EM_ALL, 'tjlptn2-pro-e-st tjlptn2-pro-e-doc tjlptn2-pro-e-rc');
      }, wait: 3800 },
      { line: emAt('① 宛名', '② 挨拶'), say: 'まず<b>宛名</b>（会社、部署、名前 + 様）、次に決まったあいさつ<b>いつもお世話になっております</b>。', run: function (a) {
        emPart(a, ['to', 'greet'], 1);
      }, wait: 4000 },
      { line: emAt('③ 名乗り'), say: '次に<b>自分がだれか</b>を言います：会社、チーム、名字。', run: function (a) {
        emPart(a, ['name'], 2);
      }, wait: 3400 },
      { line: emAt('④ 用件'), say: 'すぐに<b>用件</b>を述べます。日本のメールはていねいですが、要点を隠しません。', run: function (a) {
        emPart(a, ['topic'], 3);
      }, wait: 3800 },
      { line: emAt('⑤ お願い', '# 依頼の丁寧さ', 'してください <'), say: '依頼：クッション言葉<b>恐れ入りますが</b>と、いちばんやわらかい形<b>〜ていただけないでしょうか</b>。取引先にお願いをしているのです。', run: function (a) {
        emPart(a, ['ask'], 4, ' tjlptn2-pro-e-lad');
      }, wait: 4600 },
      { line: emAt('⑥ お詫び', '⑦ 結び', '⑧ 署名'), say: '迷惑をかけることを謝り、<b>よろしくお願いいたします</b>で結び、詳しい署名を付けます。', run: function (a) {
        emPart(a, ['sorry', 'close', 'sign'], 6);
        a.text('tjlptn2-pro-e-rc', '<div class="hd">⑥ お詫び · ⑦ 結び · ⑧ 署名</div><div class="tjlptn2-note" style="margin:0">' + EM_P[5][3] + '<br>' + EM_P[6][3] + '<br>' + EM_P[7][3] + '</div>');
      }, wait: 4400 },
      { line: emAt('# 会議', '賛成 ·', '反対 ·'), say: '会議では、賛成は温かく、反対は<b>やわらかく</b>。「それは違います」ではなく、疑問の文末 〜ではないでしょうか を使います。', run: function (a) {
        a.text('tjlptn2-pro-e-st', J(['会議', 'かいぎ', '賛成と反対']));
        a.text('tjlptn2-pro-e-b0', J(['森様が<mark>おっしゃるとおりだと思います</mark>。', 'もりさまがおっしゃるとおりだとおもいます。', '森様のおっしゃるとおりだと思います。']));
        a.text('tjlptn2-pro-e-b1', J(['ただ、費用の点については、もう少し検討が必要<mark>ではないでしょうか</mark>。', 'ただ、ひようのてんについては、もうすこしけんとうがひつようではないでしょうか。', 'ただ、費用の点については、もう少し話し合いが必要かもしれません。']));
        paint(a, EM_ALL, EM_MEET);
        mood(a, 'tjlptn2-pro-e-f1', 'hap'); mood(a, 'tjlptn2-pro-e-f0', null);
      }, wait: 4600 },
      { line: emAt('確認 ·', '保留 ·'), say: '命綱は二つ：わからないときはていねいに<b>確認</b>し、その場で決めずに<b>時間をかせぐ</b>こと。', run: function (a) {
        a.text('tjlptn2-pro-e-st', J(['確認と保留', 'かくにんとほりゅう', '確認と保留']));
        a.text('tjlptn2-pro-e-b0', J(['<mark>念のため確認させていただきたいのですが</mark>、締め切りは月末でよろしいでしょうか。', 'ねんのためかくにんさせていただきたいのですが、しめきりはげつまつでよろしいでしょうか。', '念のため、締め切りは月末で間違いないか確認したいのですが。']));
        a.text('tjlptn2-pro-e-b1', J(['一度<mark>社内で検討して</mark>、改めてご連絡いたします。', 'いちどしゃないでけんとうして、あらためてごれんらくいたします。', '社内で話し合ってから、またご連絡します。']));
        paint(a, EM_ALL, EM_MEET);
        mood(a, 'tjlptn2-pro-e-f1', null);
      }, wait: 4600 },
      { line: emAt('# ビジネスメール', '# 会議'), say: 'メールでも会議室でもルールは同じ：要点は早く、依頼はやわらかく、そしてぶっきらぼうな「いいえ」は決して言わない。', run: function (a) {
        a.text('tjlptn2-pro-e-st', J(['まとめ', 'まとめ', 'まとめ']));
        a.text('tjlptn2-pro-e-rc', '<div class="hd">チェックリスト</div><div class="tjlptn2-note" style="margin:0">✓ 用件は最初の一文に<br>✓ クッション言葉 + 〜ていただけないでしょうか<br>✓ 迷惑をかけるならお詫び<br>✓ やわらかい反対：〜ではないでしょうか</div>');
        docMark(a, 'tjlptn2-pro-e-l', EM, ['to', 'greet', 'name', 'topic', 'ask', 'sorry', 'close', 'sign'], false, 'purple');
        paint(a, EM_ALL, 'tjlptn2-pro-e-st tjlptn2-pro-e-doc tjlptn2-pro-e-rc tjlptn2-pro-e-moral');
      }, wait: 4000 }
    ]
  });

  /* ======================= 2. Reading an internal notice ======================= */
  var ntCode = [
    '# 社内通知 · 社内通知の読み方',
    '探す · 四つのことを探す：だれ、何、いつ、すべきこと',
    '',
    '# 形式 · 形式',
    '各位 · 皆様へ（社員各位 = 社員全員へ）',
    '下記のとおり · 下に書いてあるとおり',
    '記 … 以上 · 一覧の始まり … お知らせの終わり',
    '',
    '# 書き言葉の指示 · 書き言葉の指示',
    '〜こと · しなければならない（入力すること）',
    '〜を含む · 〜も入る',
    'ただし · しかし（例外が続く）',
    '〜に限り · 〜だけ',
    '',
    '# 答え合わせ · 質問に答える'
  ];
  var ntAt = finder(ntCode, 'n2-internal-notice');
  var NT = [
    ['社員各位', 'head'], ['2026年11月2日　総務部', 'head'], ['勤怠システム停止のお知らせ', 'title'],
    ['下記のとおり、勤怠管理システムのメンテナンスを行います。', 'purpose'], ['期間中はシステムを利用できませんので、ご注意ください。', 'purpose'], ['記', 'frame'],
    ['1. 日時：11月14日（土）9:00〜18:00', 'いつ'], ['2. 対象：全社員（派遣社員を含む）', 'だれ'],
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
    ['派遣社員も勤怠を入力しなければなりませんか。', 'はい：全社員（派遣社員を含む）', 'だれ'],
    ['ほとんどの社員は、今月分の勤怠をいつまでに入力しなければなりませんか。', '11月13日（金）17:00：〜こと = しなければならない', 'do'],
    ['出張中です。締め切りはいつですか。', '11月16日（月）：ただし…に限り', 'except']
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
    level: 'pro', id: 'n2-internal-notice', title: '社内通知を読む', pillar: '読解', file: 'n2-internal-notice.md',
    tag: '会社のお知らせから<b>だれが、何を、いつ</b>、そして<b>しなければならないこと</b>を探し、書き言葉のサインを読み解きます：各位、下記のとおり、〜こと、ただし、〜に限り。',
    code: ntCode.join('\n'),
    html: strip('tjlptn2-pro-n-st') +
      I('tjlptn2-pro-n-doc', 20, 62, doc('tjlptn2-pro-n-l', NT), { w: 480, cls: 'tjlptn2-pro-doc tjlptn2-pro-notice hidden' }) +
      I('tjlptn2-pro-n-rc', 516, 62, '', { w: 264, cls: 'card purple tjlptn2-box hidden' }) +
      I('tjlptn2-pro-n-q4', 516, 220, '<div class="hd">探すもの</div><div class="tjlptn2-chips" style="justify-content:flex-start"><span class="chip blue">だれ？</span><span class="chip blue">何？</span><span class="chip blue">いつ？</span><span class="chip red">すべきこと？</span></div>', { w: 264, cls: 'card gray hidden' }) +
      I('tjlptn2-pro-n-cal', 516, 220, '<div class="hd">2026年11月</div><div class="tjlptn2-pro-cal">' +
        [[13, '金', '締め切り 17:00', 'red'], [14, '土', 'システム停止', 'gray'], [15, '日', '', ''], [16, '月', '出張者の締め切り', 'amber']].map(function (d) {
          return '<div class="' + d[3] + '"><b>' + d[0] + '</b><i>' + d[1] + '</i><small>' + d[2] + '</small></div>';
        }).join('') + '</div>', { w: 264, cls: 'card gray hidden' }) +
      I('tjlptn2-pro-n-qa', 20, 62, '<div class="hd">読めたか確認</div>' + NT_Q.map(function (q, k) {
        return '<div class="tjlptn2-li tjlptn2-q"><b>' + q[0] + '</b><span class="tjlptn2-pro-ans" id="tjlptn2-pro-n-a' + k + '">' + q[1] + '</span></div>';
      }).join(''), { w: 760, cls: 'card gray hidden' }) +
      moral('tjlptn2-pro-n-moral', '全部読まなくていい：だれ、いつ、こと を見つけて、ただし を確認する'),
    steps: [
      { line: ntAt('# 社内通知', '探す ·'), say: '総務部からのお知らせです。小説のように読むのではなく、四つの答えを<b>探し</b>ましょう。', run: function (a) {
        ntShow(a, null, ['社内通知', 'しゃないつうち', '社内通知'], rcard('目的', '<b>自分</b>にとって何が変わるのか、いつまでに何を<b>しなければならない</b>のかを見つけます。'), ' tjlptn2-pro-n-q4');
      }, wait: 3800 },
      { line: ntAt('# 形式', '各位'), say: '<b>社員各位</b> =「社員全員へ」。日付と差出人（総務部）は右上にあります。', run: function (a) {
        ntShow(a, ['head'], ['各位', 'かくい', '皆様へ'], rcard('各位 · 皆様へ', '社員各位 = 社員全員へ。各位 にはすでに敬意が含まれているので、様 は決して付けません。'));
      }, wait: 3800 },
      { line: ntAt('下記のとおり', '記 …'), say: 'タイトルが何のお知らせかを示します（〜のお知らせ）。<b>下記のとおり</b> =「下に書いてあるとおり」：詳細は<b>記</b>のあとに続き、<b>以上</b>で終わります。', run: function (a) {
        ntShow(a, ['title', 'purpose', 'frame'], ['下記のとおり', 'かきのとおり', '下記のとおり'], rcard('何', '勤怠システムがメンテナンスで止まるので、その間は使えません。'));
      }, wait: 4200 },
      { line: ntAt('記 …'), say: '<b>いつ</b>：11月14日（土）、9:00から18:00。頭の中のカレンダーに書き込みましょう。', run: function (a) {
        ntShow(a, ['いつ'], ['日時', 'にちじ', 'いつ'], rcard('いつ', '11月14日（土）9:00〜18:00：システム停止。'), ' tjlptn2-pro-n-cal');
      }, wait: 3800 },
      { line: ntAt('〜を含む'), say: '<b>だれ</b>：全社員。<b>〜を含む</b>なので、派遣社員も含まれます。', run: function (a) {
        ntShow(a, ['だれ'], ['対象', 'たいしょう', 'だれ'], rcard('だれ', '全社員（派遣社員を含む） = 社員全員、派遣社員も<b>含む</b>。'));
      }, wait: 3800 },
      { line: ntAt('〜こと ·'), say: '<b>〜こと</b>で終わる文は指示です：金曜日の17時までに今月分の勤怠を入力<b>しなければなりません</b>。', run: function (a) {
        ntShow(a, ['do'], ['〜こと', 'こと', 'すべきこと'], rcard('must-do', '入力すること = 入力しなければならない。締め切り：<b>11月13日（金）17:00</b>。'), ' tjlptn2-pro-n-cal', 'red');
      }, wait: 4200 },
      { line: ntAt('ただし ·', '〜に限り'), say: '<b>ただし</b>は例外が続くことを知らせ、<b>〜に限り</b> =「〜だけ」。出張中の社員だけが月曜日まで認められます。', run: function (a) {
        ntShow(a, ['except'], ['ただし・〜に限り', 'ただし・にかぎり', '例外'], rcard('例外', '出張中の社員だけ：<b>11月16日（月）</b>まで入力を認める。'), ' tjlptn2-pro-n-cal', 'amber');
      }, wait: 4400 },
      { line: ntAt('# 答え合わせ'), say: '同僚に聞かれそうな三つの質問で確認しましょう。', run: function (a) {
        a.text('tjlptn2-pro-n-st', J(['答え合わせ', 'こたえあわせ', '質問に答える']));
        paint(a, NT_ALL, 'tjlptn2-pro-n-st tjlptn2-pro-n-qa');
        NT_Q.forEach(function (q, k) { a.rm('tjlptn2-pro-n-a' + k, ON); a.later(800 + k * 800, function () { a.add('tjlptn2-pro-n-a' + k, ON); }); });
      }, wait: 4800 },
      { line: ntAt('# 社内通知', '〜こと ·', 'ただし ·'), say: '手順：頭書き → タイトル → 記 のあとの一覧。こと の文に印を付け、それから ただし を探します。', run: function (a) {
        ntShow(a, ['いつ', 'だれ', 'do', 'except'], ['まとめ', 'まとめ', 'まとめ'], rcard('手順', '1. 各位：自分あて？<br>2. 〜のお知らせ：何のこと？<br>3. 記：いつ、だれ<br>4. 〜こと：すべきこと<br>5. ただし：例外'), ' tjlptn2-pro-n-moral');
      }, wait: 4200 }
    ]
  });

  /* ======================= 3. Summarising an article ======================= */
  var smCode = [
    '# 要約 · 記事を要約する',
    '目標 · 自分の言葉で1〜2文',
    '',
    '① 段落の最初の文 · 中心文',
    '② 役割 · データ、例、課題、主張',
    '③ 例を削る · 例と引用を削る',
    '④ キーワード · キーワードを残す',
    '⑤ 言い換え · 写さずに言い換える',
    '',
    '# 型 · 要約の型',
    '〜について述べている',
    '筆者は〜と主張している',
    '',
    '# 仕上げ · 100字以内'
  ];
  var smAt = finder(smCode, 'n2-summary');
  var SM = [
    ['青葉町では、この5年で都市部から移り住んだ人が約300人に増えた。', 'd', 0], ['その多くは、会社に通わず自宅で働く30代から40代である。', 'd', 0],
    ['移住者の一人、木村さんは「通勤がなくなり、家族との時間が増えた」と話す。', 'e', 1], ['町も空き家を改修し、共同の仕事場を作るなど、受け入れに力を入れている。', 'e', 1],
    ['一方で、通信環境の整備や、地元住民との交流の少なさなど、課題も残る。', 'p', 2], ['移住を一時的な流行で終わらせないためには、町と住民が共に暮らしやすさを高めていく必要がある。', 'c', 2]
  ];
  var SM_T = { d: ['データ', 'green'], e: ['例', 'amber'], p: ['課題', 'red'], c: ['主張', 'purple'] };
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
    level: 'pro', id: 'n2-summary', title: '記事を要約する', pillar: '読解', file: 'n2-summary.md',
    tag: '三段落の記事を一文にします：中心文を見つけ、役割のラベルを付け、例を削り、である体で<b>言い換え</b>ます。',
    code: smCode.join('\n'),
    html: strip('tjlptn2-pro-s-st') +
      I('tjlptn2-pro-s-ar', 20, 62, '<div class="hd">地方で広がる在宅勤務 · オリジナル記事</div>' + [0, 1, 2].map(function (p) {
        return '<p class="tjlptn2-pro-par">' + SM.map(function (s, k) {
          return s[2] === p ? '<span class="tjlptn2-pro-sen" id="tjlptn2-pro-s-s' + k + '">' + s[0] + '<i class="tjlptn2-pro-lb ' + SM_T[s[1]][1] + '">' + SM_T[s[1]][0] + '</i></span>' : '';
        }).join('') + '</p>';
      }).join(''), { w: 500, cls: 'card gray tjlptn2-pro-art hidden' }) +
      I('tjlptn2-pro-s-rc', 536, 62, '', { w: 244, cls: 'card purple tjlptn2-box hidden' }) +
      I('tjlptn2-pro-s-kw', 536, 230, '<div class="hd">キーワード</div><div class="tjlptn2-chips" style="justify-content:flex-start">' +
        ['移住者の増加', '在宅勤務', '課題', '町と住民の協力'].map(function (w) { return '<span class="chip green"><b>' + w + '</b></span>'; }).join('') + '</div>', { w: 244, cls: 'card gray hidden' }) +
      I('tjlptn2-pro-s-pr', 40, 62, '<div class="hd">写すか、言い換えるか</div>' + pairs([
        [['移住を一時的な流行で終わらせないためには、町と住民が共に暮らしやすさを高めていく必要がある。', '', '一文をそのまま写している'],
          ['町と住民が協力して、住みやすい町にしていくべきだと筆者は考えている。', '', '同じ考えを自分の言葉で、筆者は を付けて'],
          '要約は筆者の意見を自分の言葉で伝え、だれの意見かを示す']
      ]), { w: 720, cls: 'card gray hidden' }) +
      I('tjlptn2-pro-s-tp', 40, 250, '<div class="hd">型</div><div class="tjlptn2-chips" style="justify-content:flex-start"><span class="chip blue"><b>〜について述べている</b> 内容を示す</span><span class="chip blue"><b>筆者は〜と主張している</b> 筆者の主張</span><span class="chip blue"><b>〜が、〜必要があるという</b> 課題と主張</span></div>', { w: 720, cls: 'card gray hidden' }) +
      I('tjlptn2-pro-s-su', 40, 62, '<div class="hd">要約 ·' + SM_LEN + ' characters</div><div class="tjlptn2-pro-sum">' + SM_SUM.map(function (s, k) {
        return '<span id="tjlptn2-pro-s-u' + k + '">' + s + '</span>';
      }).join('') + '</div><div class="tjlptn2-en">青葉町では在宅で働く人の移住が増えているが、通信環境や地元住民との交流の少なさなどの課題が残っている。筆者は、町と住民が協力して暮らしやすい町にする必要があると述べている。</div>', { w: 720, cls: 'card green tjlptn2-box hidden' }) +
      moral('tjlptn2-pro-s-moral', '中心文 + 主張、例は除いて、自分の言葉で'),
    steps: [
      { line: smAt('# 要約', '目標 ·'), say: '地方の町に移り住む在宅勤務の人々についての、三段落のオリジナル記事です。目標：自分の言葉で<b>一文か二文</b>にまとめること。', run: function (a) {
        a.text('tjlptn2-pro-s-st', J(['要約', 'ようやく', '一、二文で要約する']));
        a.text('tjlptn2-pro-s-rc', '<div class="hd">目標</div><div class="tjlptn2-note" style="margin:0">100字以内 · である体 · だれの意見かを示す（筆者は …）</div>');
        smArt(a, null, null, false);
        paint(a, SM_ALL, 'tjlptn2-pro-s-st tjlptn2-pro-s-ar tjlptn2-pro-s-rc');
      }, wait: 3800 },
      { line: smAt('① 段落'), say: '① <b>各段落の最初の文</b>を読みます。それだけで話の流れがわかります：移住者が増えた、一人の例、しかし課題が残る。', run: function (a) {
        a.text('tjlptn2-pro-s-st', J(['① 段落の最初の文', 'だんらくのさいしょのぶん', '中心文']));
        a.text('tjlptn2-pro-s-rc', '<div class="hd">① 中心文</div><div class="tjlptn2-note" style="margin:0">第1段落：数が増加 · 第2段落：一人の話 · 第3段落：課題と、必要なこと</div>');
        smArt(a, { 0: 'blue', 2: 'blue', 4: 'blue' }, null, false);
        paint(a, SM_ALL, 'tjlptn2-pro-s-st tjlptn2-pro-s-ar tjlptn2-pro-s-rc');
      }, wait: 4200 },
      { line: smAt('② 役割'), say: '② すべての文にラベルを付けます：<b>データ</b>、<b>例</b>、<b>課題</b>、<b>主張</b>。主張は 〜必要がある で終わります。', run: function (a) {
        a.text('tjlptn2-pro-s-st', J(['② 役割', 'やくわり', '各文の役割']));
        a.text('tjlptn2-pro-s-rc', '<div class="hd">② 役割</div><div class="tjlptn2-note" style="margin:0"><b>〜必要がある</b>の付いた最後の文が筆者の主張です。</div>');
        smArt(a, roleMarks(), null, true);
        paint(a, SM_ALL, 'tjlptn2-pro-s-st tjlptn2-pro-s-ar tjlptn2-pro-s-rc');
      }, wait: 4400 },
      { line: smAt('③ 例を削る'), say: '③ <b>例</b>を削ります。木村さんの言葉や町の仕事場の詳細は要点を支えますが、要点そのものではありません。', run: function (a) {
        a.text('tjlptn2-pro-s-st', J(['③ 例を削る', 'れいをけずる', '例を削る']));
        a.text('tjlptn2-pro-s-rc', '<div class="hd">③ 削る</div><div class="tjlptn2-note" style="margin:0">引用「…」や「例えば」の詳細は、要約にはほとんど入りません。</div>');
        smArt(a, roleMarks(), [2, 3], true);
        paint(a, SM_ALL, 'tjlptn2-pro-s-st tjlptn2-pro-s-ar tjlptn2-pro-s-rc');
      }, wait: 4200 },
      { line: smAt('④ キーワード'), say: '④ 残す<b>キーワード</b>を取り出します：移住者の増加、在宅勤務、課題、協力。', run: function (a) {
        a.text('tjlptn2-pro-s-st', J(['④ キーワード', '', 'キーワードを残す']));
        a.text('tjlptn2-pro-s-rc', '<div class="hd">④ 残す</div><div class="tjlptn2-note" style="margin:0">意味を運ぶのは名詞。数字は要点でなければ落とします。</div>');
        smArt(a, { 0: 'green', 1: 'green', 4: 'red', 5: 'purple' }, [2, 3], false);
        paint(a, SM_ALL, 'tjlptn2-pro-s-st tjlptn2-pro-s-ar tjlptn2-pro-s-rc tjlptn2-pro-s-kw');
      }, wait: 4000 },
      { line: smAt('⑤ 言い換え'), say: '⑤ <b>言い換え</b>ます。筆者の文を写すのは要約ではありません。考えを言い直し、だれの意見かを示します。', run: function (a) {
        a.text('tjlptn2-pro-s-st', J(['⑤ 言い換え', 'いいかえ', '自分の言葉で']));
        paint(a, SM_ALL, 'tjlptn2-pro-s-st tjlptn2-pro-s-pr');
      }, wait: 4200 },
      { line: smAt('# 型', '〜について述べている', '筆者は'), say: '型を使うと である体でまとめやすくなります：<b>〜について述べている</b>、<b>筆者は〜と主張している</b>。', run: function (a) {
        a.text('tjlptn2-pro-s-st', J(['型', 'かた', '型']));
        paint(a, SM_ALL, 'tjlptn2-pro-s-st tjlptn2-pro-s-pr tjlptn2-pro-s-tp');
      }, wait: 4000 },
      { line: smAt('# 仕上げ'), say: '三つの手順で組み立てます：傾向、課題、主張。そして長さを確認します。', run: function (a) {
        a.text('tjlptn2-pro-s-st', J(['仕上げ', 'しあげ', '要約を組み立てる']));
        paint(a, SM_ALL, 'tjlptn2-pro-s-st tjlptn2-pro-s-su');
        SM_SUM.forEach(function (s, k) { a.rm('tjlptn2-pro-s-u' + k, ON); a.later(400 + k * 800, function () { a.add('tjlptn2-pro-s-u' + k, ON); }); });
      }, wait: 4800 },
      { line: smAt('# 要約', '③ 例を削る', '⑤ 言い換え'), say: '一文の中に三つの段落がすべて入り、筆者の文は一つも写していません。これが要約です。', run: function (a) {
        a.text('tjlptn2-pro-s-st', J(['まとめ', 'まとめ', 'まとめ']));
        SM_SUM.forEach(function (s, k) { a.add('tjlptn2-pro-s-u' + k, ON); });
        paint(a, SM_ALL, 'tjlptn2-pro-s-st tjlptn2-pro-s-su tjlptn2-pro-s-tp tjlptn2-pro-s-moral');
      }, wait: 4000 }
    ]
  });

  /* ======================= 4. Interview answers ======================= */
  var ivCode = [
    '# 面接 · 面接での答え方',
    '結論 → 理由 → 具体例 → 貢献',
    '',
    '# 志望動機 · なぜこの会社？',
    '① 結論 · 御社を志望した理由は〜からです',
    '② 理由 · 〜を学ぶ中で、〜を強く感じました',
    '③ 具体例 · 実際の具体的なエピソード（数字入り）',
    '④ 貢献 · 〜を生かして、貢献したいと考えております',
    '',
    '# 言葉 · 面接の言葉',
    '御社 · 貴社 · 話し言葉 · 書き言葉',
    '〜と考えております · 〜に携わる · 〜を生かす',
    '',
    '# 強み · 自分の長所',
    '# 注意 · くだけた文末を避ける'
  ];
  var ivAt = finder(ivCode, 'n2-interview');
  /* the four slots: key, label, note key, answer [jp, kana, en], tone */
  var IV = [
    ['concl', '① 結論 · 結論', '① 結論', ['御社を志望した理由は、環境にやさしい製品づくりに携わりたいと考えたからです。', '', '環境にやさしい製品をつくる仕事がしたくて応募しました。'], 'purple'],
    ['reason', '② 理由 · 理由', '② 理由', ['大学で機械工学を学ぶ中で、省エネ技術の大切さを強く感じました。', '', '機械工学を勉強して、省エネがどれだけ大切かを感じるようになりました。'], 'blue'],
    ['ex', '③ 具体例 · 具体例', '③ 具体例', ['研究室では、装置の消費電力を15%減らす改良に取り組みました。', '', '研究室では、装置の消費電力を15%減らすための改良をしました。'], 'green'],
    ['contrib', '④ 貢献 · 貢献', '④ 貢献', ['入社後は、この経験を生かして、製品開発に貢献したいと考えております。', '', '採用されたら、この経験を製品開発に役立てたいです。'], 'amber']
  ];
  IV.forEach(function (s) { ivAt(s[2]); });
  if (IV[2][3][0].indexOf('15%') < 0) fail('n2-interview: number drifted');
  var IV_PR = [
    [['貴社の製品が大好きです。', 'きしゃのせいひんがだいすきです。', '貴社 は書き言葉'], ['御社の製品に魅力を感じております。', 'おんしゃのせいひんにみりょくをかんじております。', '話し言葉：御社 + 落ち着いた動詞'], '話すとき → 御社 · 書くとき（履歴書、メール）→ 貴社'],
    [['頑張りたいって感じです。', 'がんばりたいってかんじです。', 'くだけた言い方：〜って感じ'], ['全力で取り組みたいと考えております。', 'ぜんりょくでとりくみたいとかんがえております。', '改まっていて明確'], '答えは 〜と考えております / 〜です で終え、〜って感じ は決して使わない']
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
    level: 'pro', id: 'n2-interview', title: '面接の質問に答える', pillar: '会話', file: 'n2-interview.md',
    tag: 'あいまいな答えを強い答えに変えます：<b>結論 → 理由 → 具体例 → 貢献</b>。御社、〜に携わる、〜と考えております などの面接の言葉も使います。',
    code: ivCode.join('\n'),
    html: strip('tjlptn2-pro-i-st') +
      fig('tjlptn2-pro-i-fi', 30, 300, 'Sato', '面接官', 'purple') +
      fig('tjlptn2-pro-i-fc', 706, 300, 'Arun', '応募者', 'blue') +
      bub('tjlptn2-pro-i-bq', 110, 150, 420, 'bl', 'purple') +
      bub('tjlptn2-pro-i-ba', 270, 260, 420, 'br', 'blue') +
      IV.map(function (s, k) {
        return I('tjlptn2-pro-i-s' + k, 110 + (k % 2) * 300, 62 + Math.floor(k / 2) * 128, '', { w: 286, h: 116, cls: 'card ' + s[4] + ' tjlptn2-box tjlptn2-hl tjlptn2-pro-slot hidden' });
      }).join('') +
      I('tjlptn2-pro-i-wd', 110, 62, '<div class="hd">面接の言葉</div><div class="tjlptn2-grid" style="grid-template-columns: 200px 1fr">' +
        [['御社 · 貴社', '相手の会社：話すときは 御社、書くときは 貴社'], ['志望動機', '志望の理由'], ['〜に携わる', '関わる、従事する'], ['〜を生かす', '生かす、役立てる（経験や技術を）'], ['〜と考えております', '〜と思います（謙虚で落ち着いた言い方）'], ['強み · 弱み', '長所 · 短所']].map(function (w) {
          return '<div class="tjlptn2-c purple"><b>' + w[0] + '</b></div><div><small>' + w[1] + '</small></div>';
        }).join('') + '</div>', { w: 580, cls: 'card gray hidden' }) +
      I('tjlptn2-pro-i-pr', 110, 62, '<div class="hd">まちがい探し · ✗ 誤り → ✓ 正しい</div>' + pairs(IV_PR), { w: 580, cls: 'card gray hidden' }) +
      moral('tjlptn2-pro-i-moral', 'まず結論、次に理由、数字入りの実例、そして自分が何を提供できるか'),
    steps: [
      { line: ivAt('# 面接', '# 志望動機'), say: '定番の最初の質問：なぜ入社したいのですか。緊張したあいまいな答えでは、面接官は納得しません。', run: function (a) {
        a.text('tjlptn2-pro-i-st', J(['面接', 'めんせつ', 'ミドリ精機の面接']));
        a.text('tjlptn2-pro-i-bq', J(['志望動機を教えてください。', 'しぼうどうきをおしえてください。', '志望動機を教えてください。']));
        a.text('tjlptn2-pro-i-ba', J(['えっと、日本が好きだし、御社の製品もいいなと思って…', '', 'えっと、日本が好きで、御社の製品もいいなと思って…']));
        paint(a, IV_ALL, 'tjlptn2-pro-i-st tjlptn2-pro-i-fi tjlptn2-pro-i-fc tjlptn2-pro-i-bq tjlptn2-pro-i-ba');
        mood(a, 'tjlptn2-pro-i-fi', null);
        a.later(900, function () { mood(a, 'tjlptn2-pro-i-fi', 'sad'); });
      }, wait: 4200 },
      { line: ivAt('結論 → 理由'), say: '四つの枠を、いつもこの順番で使います：<b>結論</b>、<b>理由</b>、<b>具体例</b>、<b>貢献</b>。', run: function (a) {
        ivSlots(a, 0, ['答えの型', 'こたえのかた', '四つの枠'], 'sad');
      }, wait: 3800 },
      { line: ivAt('① 結論'), say: '① <b>まず結論</b>：御社を志望した理由は … からです。面接官は一文で答えがわかります。', run: function (a) {
        ivSlots(a, 1, ['① 結論', 'けつろん', '最初に言う']);
      }, wait: 4200 },
      { line: ivAt('② 理由'), say: '② <b>理由</b>：動機がどこから来たか。ここでは大学での勉強です。', run: function (a) {
        ivSlots(a, 2, ['② 理由', 'りゆう', 'なぜ']);
      }, wait: 4000 },
      { line: ivAt('③ 具体例'), say: '③ <b>具体例</b>。できれば数字入りで：消費電力を15%減らした。これが答えを信じられるものにします。', run: function (a) {
        ivSlots(a, 3, ['③ 具体例', 'ぐたいれい', '証明する']);
      }, wait: 4200 },
      { line: ivAt('④ 貢献'), say: '④ 会社に何を<b>提供できるか</b>で締めくくります：〜を生かして、貢献したいと考えております。', run: function (a) {
        ivSlots(a, 4, ['④ 貢献', 'こうけん', '提供できること'], 'hap');
      }, wait: 4200 },
      { line: ivAt('# 言葉', '御社 · 貴社', '〜と考えております'), say: '面接の言葉：話すときは<b>御社</b>（貴社 は書くときだけ）、〜に携わる、〜を生かす、そして落ち着いた 〜と考えております。', run: function (a) {
        a.text('tjlptn2-pro-i-st', J(['面接の言葉', 'めんせつのことば', '面接の言葉']));
        paint(a, IV_ALL, 'tjlptn2-pro-i-st tjlptn2-pro-i-fi tjlptn2-pro-i-fc tjlptn2-pro-i-wd');
        mood(a, 'tjlptn2-pro-i-fi', null);
      }, wait: 4400 },
      { line: ivAt('# 強み'), say: '「あなたの強みは何ですか」にも同じ形が使えます：まず要点、それから証明。', run: function (a) {
        a.text('tjlptn2-pro-i-st', J(['強み', 'つよみ', '自分の長所']));
        a.text('tjlptn2-pro-i-bq', J(['あなたの強みは何ですか。', 'あなたのつよみはなんですか。', 'あなたの強みは何ですか。']));
        a.text('tjlptn2-pro-i-ba', J(['私の強みは粘り強さです。留学中、アルバイトと研究を両立し、論文を期限内に仕上げました。', '', '私の長所は粘り強さです。留学中、アルバイトと研究を両立させ、論文を期限までに書き上げました。']));
        paint(a, IV_ALL, 'tjlptn2-pro-i-st tjlptn2-pro-i-fi tjlptn2-pro-i-fc tjlptn2-pro-i-bq tjlptn2-pro-i-ba');
        mood(a, 'tjlptn2-pro-i-fi', 'hap');
      }, wait: 4600 },
      { line: ivAt('# 注意', '御社 · 貴社'), say: '最後の確認：話すときは 貴社 ではなく 御社。そして 〜って感じです のようなくだけた文末は使いません。', run: function (a) {
        a.text('tjlptn2-pro-i-st', J(['注意', 'ちゅうい', '二つの間違い']));
        paint(a, IV_ALL, 'tjlptn2-pro-i-st tjlptn2-pro-i-fi tjlptn2-pro-i-fc tjlptn2-pro-i-pr tjlptn2-pro-i-moral');
        mood(a, 'tjlptn2-pro-i-fi', null);
      }, wait: 4400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'n2-work-email': {
      facts: [
        ['順番', '宛名 → 挨拶 → 名乗り → 用件 → 詳細・お願い → お詫び → 結び → 署名'],
        ['お世話になっております', '社外の相手への定番のあいさつ。初めての連絡なら 初めてご連絡いたします がよく使われる'],
        ['クッション言葉', '依頼の前のクッション言葉：恐れ入りますが、お手数ですが、申し訳ございませんが'],
        ['依頼の段階', 'してください < していただけますか < していただけないでしょうか'],
        ['会議', 'やわらかい反対（〜ではないでしょうか）や持ち帰り（社内で検討いたします）は普通のことで、弱さではない']
      ],
      pitfalls: [
        '長いあいさつの最後に用件を埋もれさせること。',
        '取引先に してください と書くこと：命令のように聞こえる。',
        '取引先との会議で 違います や できません とぶっきらぼうに言うこと。',
        '署名を忘れて、取引先が折り返し連絡できないこと。'
      ],
      uses: [
        '日程変更、資料の依頼、遅れのお詫び。',
        '決定に社内の承認が必要な取引先との会議。',
        '社内メール。お疲れさまです のような軽いあいさつで。'
      ],
      interview: [
        { q: '取引先にファイルの再送をていねいに頼むには？', a: 'お手数ですが、資料を再度お送りいただけないでしょうか。クッション言葉といちばんやわらかい依頼の形です。' },
        { q: '承認できない値引きを取引先に求められました。何と言いますか。', a: '一度社内で検討いたしまして、改めてご連絡いたします。断ったりその場で約束したりせず、時間をかせぎます。' }
      ]
    },
    'n2-internal-notice': {
      facts: [
        ['各位', '「皆様へ」。すでに敬意を含むので 各位様 は誤り'],
        ['下記のとおり · 記 · 以上', '詳細は下に続く。記 で一覧が始まり、以上 でお知らせが終わる'],
        ['〜こと', '書き言葉の指示や決まり：提出すること = 提出しなければならない'],
        ['ただし · 〜に限り', '例外が続く / 〜だけ（出張中の社員に限り）'],
        ['〜を含む · 〜を除く', '〜を含む / 〜を除く：対象がだれかを確認する']
      ],
      pitfalls: [
        'ただし の行を見落とし、一般の締め切りを全員に当てはめること。',
        '〜こと を指示ではなく名詞として読むこと。',
        '行事の日付と、行動の締め切りを混同すること。'
      ],
      uses: [
        '事務所の移転、システムのメンテナンス、健康診断、年末調整。',
        'お知らせやチラシを使うN2の情報検索問題。',
        '記 … 以上 を使って自分で短いお知らせを書く。'
      ],
      interview: [
        { q: '「健康診断を受診すること。ただし、育児休業中の者は除く。」はどういう意味ですか。', a: '全員が健康診断を受けなければなりませんが、育児休業中の人は除きます。' },
        { q: 'お知らせをすばやく読むには？', a: '各位（自分あてか）、タイトル、記 のあとの日付と対象、こと の文、そして ただし の例外があるかを確認します。' }
      ]
    },
    'n2-summary': {
      facts: [
        ['中心文', '各段落の最初の文がたいてい要点を運ぶ'],
        ['役割', 'データ、例、課題、主張。要約には傾向と主張を残す'],
        ['型', '〜について述べている · 筆者は〜と主張している · 〜必要があるという'],
        ['文体', '要約は である体で書き、筆者の意見であることを示す（筆者は）'],
        ['長さ', '短い要約は一、二文、だいたい100字以内のことが多い']
      ],
      pitfalls: [
        '記事の文を一字一句写すこと。',
        '印象的な例や引用を残して、主な主張を落とすこと。',
        '要約に自分の意見を加えること。'
      ],
      uses: [
        '記事の内容を上司に一行で報告する。',
        '議事録や研究メモ。',
        'N2読解：「主旨」を問う問題は形を変えた要約問題。'
      ],
      interview: [
        { q: '長い記事をすばやく要約するには？', a: '中心文を読み、各文の役割にラベルを付け、例を削り、キーワードを残し、主張を自分の言葉で言い直します。' },
        { q: '要約で 筆者は〜と述べている と言うのはなぜですか。', a: 'その意見が自分ではなく筆者のものだとはっきりさせるためです。' }
      ]
    },
    'n2-interview': {
      facts: [
        ['構成', '結論 → 理由 → 具体例 → 貢献（PREP法）'],
        ['御社 · 貴社', '話すときは 御社、書くとき（履歴書、応募メール）は 貴社'],
        ['〜と考えております', '意志や考えを述べる、落ち着いた謙虚な言い方'],
        ['具体的な数字', '数字（15%、三か月、20人）があると例が信じられるものになる'],
        ['強み', '長所を言い、一つのエピソードで証明する']
      ],
      pitfalls: [
        '結論の前に長い背景の話から始めること。',
        '話す面接で 貴社 と言うこと。',
        'くだけた文末：〜って感じです、〜みたいな。',
        '〜いたします で十分なところに 〜させていただきます を使いすぎること。'
      ],
      uses: [
        '日本での就職やアルバイトの面接。',
        '新しい職場での自己紹介。',
        '会議での「なぜ？」という質問に答える。'
      ],
      interview: [
        { q: 'あなたの短所は何ですか（弱みは何ですか）。', a: '私の弱みは、慎重になりすぎることです。そのため、今は作業ごとに期限を決めて進めるようにしております。短所を言い、それにどう対処しているかを示します。' },
        { q: 'なぜ当社を選んだのですか。', a: '結論（御社を志望した理由は〜）、理由、具体例、そして自分がどう貢献するか。' }
      ]
    }
  });
})();
