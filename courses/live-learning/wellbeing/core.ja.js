/* Mindfulness & Wellbeing track — Foundations lessons (level 'core'): the stress response,
 * breathing & attention, sleep basics. General education, not medical advice.
 * Stage is 800 x 450 px; the right-hand panel is a NOTES panel (lang: 'notes'). Each step highlights
 * the note line(s) it illustrates, looked up by text with `at` (throws if a line is missing).
 * Every step sets its end state directly (a.later runs immediately while fast-forwarding),
 * so a deep link lands on the same picture as live playback. Charts are drawn from fixed data
 * with checks that throw if the numbers drift. CSS: core.css (wb1-*). */
(function () {
  'use strict';
  var I = LL.item;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var r1 = function (v) { return Math.round(v * 10) / 10; };

  var finder = function (lines, name) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error(name + ': note line not found');
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };

  /* ---- a person: head, body, eyes, three mouths (ok / happy / sad) ---- */
  var FIG = '<svg class="wb1-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="wb1-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<circle class="wb1-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="wb1-eye" cx="27" cy="18.5" r="1.8"/><circle class="wb1-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="wb1-mo wb1-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="wb1-mo wb1-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="wb1-mo wb1-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b>' + name + '</b><small>' + (role || '') + '</small>', { w: 64, cls: 'wb1-fig ' + (cls || 'gray') });
  };
  var mood = function (a, id, m) { a.rm(id, 'wb1-hap wb1-sad'); if (m) a.add(id, 'wb1-' + m); };
  var bub = function (id, x, y, w, cls) { return I(id, x, y, '', { w: w, cls: 'wb1-bub ' + (cls || 'gray') + ' hidden' }); };
  /* a chart box whose inner SVG is drawn 1:1 in px (item is w x h incl. a 2px border) */
  var chart = function (id, x, y, w, h, inner, cls) {
    return I(id, x, y, '<svg class="wb1-csvg" width="' + (w - 4) + '" height="' + (h - 4) + '" viewBox="0 0 ' + (w - 4) + ' ' + (h - 4) + '" aria-hidden="true">' + inner + '</svg>',
      { w: w, h: h, cls: 'wb1-chart ' + (cls || 'gray') + ' hidden' });
  };
  var pts = function (arr) { return arr.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' '); };
  var txt = function (x, y, s, cls, anchor) { return '<text x="' + x + '" y="' + y + '" class="' + (cls || 'wb1-ax') + '" text-anchor="' + (anchor || 'middle') + '">' + s + '</text>'; };

  var S = [];

  /* ======================= 1. The Stress Response ======================= */
  var srCode = [
    '# ストレス反応',
    'ストレス = 心身が要求に備える反応',
    '本来は短時間の身体的な脅威に対応する仕組み',
    '（締め切りでも同じ仕組みが作動する）',
    '',
    '# 闘争・逃走反応（急性ストレス）',
    '- 脳が脅威を察知（扁桃体）',
    '- アドレナリン：心拍と呼吸が速まる',
    '- コルチゾール：長引く要求に備えて燃料を追加',
    '- 注意が狭まる。消化や落ち着いた思考は後回し',
    '',
    '# 休息と消化',
    '- 要求が終わると、体は回復する',
    '- 心拍数が落ち着き、思考が再び広がる',
    '',
    '# 適度なストレスは役に立つ',
    '- 短く対処できるストレスは集中力を高める',
    '- 少なすぎると退屈、多すぎると圧倒される',
    '（Yerkes–Dodson 曲線：おおよその目安）',
    '',
    '# オフにならないとき',
    '- 慢性ストレス：要求の合間に回復がない',
    '- よくある兆候：睡眠不良、緊張、いらだち、気分の落ち込み',
    '- 回復の時間が大切：休憩、睡眠、運動',
    '',
    '# 助けを求める目安',
    '- 数週間続く、または対処できなくなる',
    '- 医師やメンタルヘルスの専門家に相談',
    '- 教育目的のみ（医療上の助言ではない）'
  ];
  var srAt = finder(srCode, 'stress-response');

  /* body signals: [value, tone] per row (heart rate, breathing, focus, digestion) */
  var BODY = {
    calm: [['68 bpm', 'green'], ['12 / min', 'green'], ['広い', 'green'], ['通常どおり', 'green']],
    alarm: [['112 bpm', 'red'], ['22 / min', 'red'], ['広い', 'amber'], ['通常どおり', 'amber']],
    fuel: [['112 bpm', 'red'], ['22 / min', 'red'], ['狭い', 'red'], ['一時停止', 'red']],
    rest: [['74 bpm', 'green'], ['13 / min', 'green'], ['広い', 'green'], ['通常どおり', 'green']],
    chronic: [['82 bpm', 'amber'], ['浅い', 'amber'], ['散漫', 'red'], ['不調', 'amber']]
  };
  var HR = { calm: 68, alarm: 112, rest: 74, chronic: 82 };
  if (!(HR.alarm > HR.chronic && HR.chronic > HR.rest && HR.rest > HR.calm) ||
      BODY.calm[0][0] !== HR.calm + ' bpm' || BODY.alarm[0][0] !== HR.alarm + ' bpm' ||
      BODY.rest[0][0] !== HR.rest + ' bpm' || BODY.chronic[0][0] !== HR.chronic + ' bpm') throw new Error('stress-response: body data');
  var body = function (a, k) {
    BODY[k].forEach(function (v, i) { a.text('wb1-sr-v' + i, v[0]); tone(a, 'wb1-sr-r' + i, v[1]); });
    if (GAUGE[k]) gauge(a, k);
  };
  /* gauges: [heart rate bpm, breaths per minute, what it feels like]; max 140 bpm / 30 breaths */
  var GAUGE = {
    calm: [68, 12, '落ち着いていて、頭がはっきり', 'green'],
    alarm: [112, 22, 'ドキッ：心臓がバクバク', 'red'],
    fuel: [112, 22, '神経が高ぶり、視野が狭く、食欲がない', 'red'],
    rest: [74, 13, '安心：落ち着いてくる', 'green']
  };
  Object.keys(GAUGE).forEach(function (k) {
    if (BODY[k][0][0] !== GAUGE[k][0] + ' bpm' || BODY[k][1][0] !== GAUGE[k][1] + ' / min') throw new Error('stress-response: gauge data');
  });
  var gauge = function (a, k) {
    var g = GAUGE[k];
    a.css('wb1-sr-gf0', 'width', (100 * g[0] / 140).toFixed(1) + '%'); a.css('wb1-sr-gf1', 'width', (100 * g[1] / 30).toFixed(1) + '%');
    a.text('wb1-sr-gv0', g[0] + ' bpm'); a.text('wb1-sr-gv1', g[1] + ' / min'); a.text('wb1-sr-gfeel', g[2]);
    tone(a, 'wb1-sr-gauge', g[3]);
  };
  var ROWS = ['心拍数', '呼吸', '集中', '消化'];

  /* phases */
  var PH = [['1 · 脅威', '扁桃体の警報', 'red'], ['2 · アドレナリン', '数秒で', 'amber'],
    ['3 · コルチゾール', '数分〜数時間', 'purple'], ['4 · 回復', 'rest-and-digest', 'green']];
  var phase = function (a, n) {
    for (var i = 0; i < PH.length; i++) {
      var id = 'wb1-sr-p' + i;
      a.rm(id, 'glow wb1-dim');
      tone(a, id, i <= n ? PH[i][2] : 'gray');
      if (i > n) a.add(id, 'wb1-dim');
      if (i === n) a.add(id, 'glow');
    }
  };

  /* Yerkes–Dodson inverted U (svg 466 x 231): arousal 0..100 -> x, performance 0..100 -> y */
  var perf = function (x) { return 10 + 85 * (1 - Math.pow((x - 50) / 50, 2)); };
  var cX = function (x) { return 40 + 4 * x; }, cY = function (p) { return 196 - 1.6 * p; };
  var curve = [];
  for (var cx = 0; cx <= 100; cx += 5) curve.push([cX(cx), cY(perf(cx))]);
  var ZONE = [12, 50, 90];  /* bored, sweet spot, overwhelmed */
  if (!(perf(50) > perf(ZONE[0]) && perf(50) > perf(ZONE[2]) && perf(50) === 95)) throw new Error('stress-response: curve data');
  var dotAt = function (a, z) {
    var x = ZONE[z];
    a.css('wb1-sr-dot', 'transform', 'translate(' + cX(x).toFixed(1) + 'px,' + cY(perf(x)).toFixed(1) + 'px)');
    for (var i = 0; i < 3; i++) a.rm('wb1-sr-z' + i, 'wb1-on');
    a.add('wb1-sr-z' + z, 'wb1-on');
  };
  var cvInner =
    '<line class="wb1-axis" x1="40" y1="196" x2="446" y2="196"/><line class="wb1-axis" x1="40" y1="196" x2="40" y2="30"/>' +
    txt(46, 24, 'パフォーマンス', 'wb1-ax', 'start') + txt(446, 229, 'プレッシャー →', 'wb1-ax', 'end') +
    '<polyline class="wb1-line purple" points="' + pts(curve) + '"/>' +
    txt(cX(ZONE[0]), 211, '退屈', 'wb1-zn', 'middle').replace('<text', '<text id="wb1-sr-z0"') +
    txt(cX(ZONE[1]), 211, '集中', 'wb1-zn', 'middle').replace('<text', '<text id="wb1-sr-z1"') +
    txt(cX(ZONE[2]), 211, '過負荷', 'wb1-zn', 'middle').replace('<text', '<text id="wb1-sr-z2"') +
    '<circle id="wb1-sr-dot" class="wb1-dot" cx="0" cy="0" r="9"/>';

  /* a week of stress: 14 points per week (start-of-day level, daytime peak) per day; weekday start levels must recover (healthy) or creep up (chronic) */
  var WEEK = {
    healthy: [30, 75, 30, 80, 32, 70, 30, 78, 30, 72, 28, 40, 25, 35],
    chronic: [30, 75, 50, 82, 62, 85, 70, 88, 75, 90, 78, 80, 76, 78]
  };
  (function () {
    if (WEEK.healthy.length !== 14 || WEEK.chronic.length !== 14) throw new Error('stress-response: week data');
    for (var i = 2; i < 12; i += 2) {
      if (WEEK.healthy[i] > 35) throw new Error('stress-response: healthy week should recover');
      if (WEEK.chronic[i] < WEEK.chronic[i - 2]) throw new Error('stress-response: chronic baseline should rise');
    }
    if (WEEK.chronic[12] <= 70) throw new Error('stress-response: chronic end level');
  })();
  var wX = function (i) { return 40 + i * (400 / 13); }, wY = function (v) { return 166 - 1.36 * v; };
  var wkLine = function (k) { return pts(WEEK[k].map(function (v, i) { return [wX(i), wY(v)]; })); };
  var DAYS = ['月', '火', '水', '木', '金', '土', '日'];
  var wkInner =
    '<rect class="wb1-band" x="40" y="' + wY(35).toFixed(1) + '" width="400" height="' + (wY(0) - wY(35)).toFixed(1) + '"/>' +
    txt(436, wY(0) - 6, '回復ゾーン', 'wb1-ax wb1-gtx', 'end') +
    '<line class="wb1-axis" x1="40" y1="' + wY(0) + '" x2="446" y2="' + wY(0) + '"/>' +
    DAYS.map(function (d, i) { return txt(((wX(2 * i) + wX(2 * i + 1)) / 2).toFixed(1), 184, d); }).join('') +
    '<polyline id="wb1-sr-lc" class="wb1-line red" points="' + wkLine('chronic') + '"/>' +
    '<polyline id="wb1-sr-lh" class="wb1-line green hidden" points="' + wkLine('healthy') + '"/>' +
    txt(46, 22, 'ストレスレベル（1 週間）', 'wb1-ax', 'start') +
    '<text id="wb1-sr-lgc" x="250" y="22" class="wb1-lg wb1-rtx" text-anchor="start">— 回復なし</text>' +
    '<text id="wb1-sr-lgh" x="250" y="40" class="wb1-lg wb1-gtx hidden" text-anchor="start">— 回復の時間あり</text>';

  S.push({
    level: 'core', id: 'stress-response', title: 'ストレス反応', pillar: 'ストレス', file: 'stress-response.md',
    tag: '体の警報は<b>短時間</b>の要求のためのものです。問題は、それがいつまでも<b>オフにならない</b>ときに始まります。',
    code: srCode.join('\n'),
    html:
      bub('wb1-sr-mail', 24, 52, 266, 'amber') +
      fig('wb1-sr-asha', 70, 122, 'Asha', 'プロダクトデザイナー', 'blue') +
      I('wb1-sr-alarm', 150, 140, 'アラーム', { cls: 'wb1-tag red hidden' }) +
      I('wb1-sr-body', 24, 236, '<div class="hd">体のサイン</div>' + ROWS.map(function (r, i) {
        return '<div class="wb1-row green" id="wb1-sr-r' + i + '"><i>' + r + '</i><b id="wb1-sr-v' + i + '">–</b></div>';
      }).join(''), { w: 266, cls: 'card blue' }) +
      PH.map(function (p, i) {
        return I('wb1-sr-p' + i, 310 + i * 118, 64, '<b>' + p[0] + '</b><small>' + p[1] + '</small>', { w: 108, cls: 'wb1-ph gray wb1-dim hidden' });
      }).join('') +
      I('wb1-sr-gauge', 310, 146, '<div class="hd">Asha の体の中</div>' +
        '<div class="wb1-gl">心拍数<b id="wb1-sr-gv0">–</b></div><div class="wb1-gt"><i id="wb1-sr-gf0"></i></div>' +
        '<div class="wb1-gl">呼吸<b id="wb1-sr-gv1">–</b></div><div class="wb1-gt"><i id="wb1-sr-gf1"></i></div>' +
        '<div class="wb1-gl">感じ方<b id="wb1-sr-gfeel">–</b></div>', { w: 470, h: 236, cls: 'card green' }) +
      chart('wb1-sr-cv', 310, 146, 470, 236, cvInner, 'purple') +
      chart('wb1-sr-wk', 310, 146, 470, 236, wkInner, 'gray') +
      I('wb1-sr-signs', 322, 340, '<span class="chip red">睡眠不足</span><span class="chip red">緊張</span><span class="chip red">イライラ</span><span class="chip red">気分の落ち込み</span>',
        { w: 450, cls: 'wb1-chips hidden' }) +
      I('wb1-sr-fix', 322, 340, '<span class="chip green">休憩</span><span class="chip green">睡眠</span><span class="chip green">運動</span><span class="chip green">休暇</span>',
        { w: 450, cls: 'wb1-chips hidden' }) +
      I('wb1-sr-help', 310, 146, '<div class="hd">こんなときは助けを求める</div>' +
        '<div class="wb1-li red"><b>数週間</b>続く、または日常生活に対処できなくなる</div>' +
        '<div class="wb1-li red">睡眠、食欲、気分が大きく変わる</div>' +
        '<div class="wb1-li green"><b>医師</b>や<b>メンタルヘルスの専門家</b>に相談する。多くの職場には秘密が守られる相談窓口もある</div>' +
        '<div class="wb1-note">このレッスンは一般的な教育を目的としたもので、医療上の助言ではありません。</div>',
        { w: 470, h: 236, cls: 'card purple hidden' }) +
      moral('wb1-sr-moral', 'ストレスは短時間の要求のための道具：回復の時間を組み込もう'),
    steps: [
      { line: srAt('# ストレス反応', 'ストレス = 心身', '本来は短時間の', '（締め切り'), say: 'ストレスとは、心と体が要求に<b>備える</b>反応です。この仕組みは本来、短時間の身体的な脅威のためのものですが、締め切りでも作動します。', run: function (a) {
        a.hide('wb1-sr-mail wb1-sr-alarm'); a.show('wb1-sr-gauge'); mood(a, 'wb1-sr-asha', null); body(a, 'calm');
        a.show('wb1-sr-p0 wb1-sr-p1 wb1-sr-p2 wb1-sr-p3'); phase(a, -1);
      }, wait: 3400 },
      { line: srAt('# 闘争・逃走反応', '- 脳が脅威を察知'), say: 'メッセージが届きます。デモが<b>今日</b>に変更になりました。Asha がじっくり考える前に、脳の警報（<b>扁桃体</b>）が脅威だと判断します。', run: function (a) {
        a.text('wb1-sr-mail', '<small>新着メッセージ · 09:02</small>顧客デモが<b>今日の午後 3 時</b>に変更！');
        a.show('wb1-sr-mail wb1-sr-alarm'); a.flash('wb1-sr-alarm');
        tone(a, 'wb1-sr-mail', 'amber'); mood(a, 'wb1-sr-asha', 'sad'); body(a, 'calm'); phase(a, 0);
      }, wait: 3400 },
      { line: srAt('- アドレナリン'), say: '数秒のうちに<b>アドレナリン</b>が働き、心拍数が ' + HR.calm + ' から ' + HR.alarm + ' bpm へ急上昇し、呼吸も速くなります。', run: function (a) {
        a.show('wb1-sr-mail wb1-sr-alarm'); mood(a, 'wb1-sr-asha', 'sad'); tone(a, 'wb1-sr-mail', 'amber'); body(a, 'alarm'); phase(a, 1);
        a.flash('wb1-sr-r0 wb1-sr-r1');
      }, wait: 3400 },
      { line: srAt('- コルチゾール', '- 注意が狭まる'), say: '<b>コルチゾール</b>が、長引く踏ん張りに備えて燃料を追加します。注意は脅威だけに向かい、消化や、落ち着いた広い思考は後回しになります。', run: function (a) {
        a.show('wb1-sr-mail wb1-sr-alarm'); mood(a, 'wb1-sr-asha', 'sad'); tone(a, 'wb1-sr-mail', 'amber'); body(a, 'fuel'); phase(a, 2);
        a.flash('wb1-sr-r2 wb1-sr-r3');
      }, wait: 3600 },
      { line: srAt('# 休息と消化', '- 要求が終わると', '- 心拍数が落ち着き'), say: 'デモはうまくいきました。要求が終わり、体は<b>休息と消化</b>のモードに切り替わります。心拍数が落ち着き、思考も再び広がります。', run: function (a) {
        a.text('wb1-sr-mail', '<small>メッセージ · 15:40</small>素晴らしいデモでした、ありがとう！');
        a.show('wb1-sr-mail'); a.hide('wb1-sr-alarm'); tone(a, 'wb1-sr-mail', 'green');
        mood(a, 'wb1-sr-asha', 'hap'); body(a, 'rest'); phase(a, 3);
      }, wait: 3600 },
      { line: srAt('# 適度なストレスは役に立つ', '- 短く対処できる', '- 少なすぎ', '（Yerkes'), say: '適度なストレスは<b>役に立ちます</b>。少なすぎると退屈し、多すぎると圧倒されます。その中間で集中力が最も高まります。この曲線はおおよその目安として捉えてください。', run: function (a) {
        a.hide('wb1-sr-gauge wb1-sr-mail wb1-sr-alarm wb1-sr-wk wb1-sr-help wb1-sr-signs wb1-sr-fix'); mood(a, 'wb1-sr-asha', null); body(a, 'calm');
        a.show('wb1-sr-cv'); phase(a, -1); dotAt(a, 0);
        a.later(900, function () { dotAt(a, 2); });
        a.later(1900, function () { dotAt(a, 1); a.flash('wb1-sr-cv'); });
      }, wait: 4200 },
      { line: srAt('# オフにならない', '- 慢性ストレス', '- よくある兆候：睡眠不良'), say: '問題は、警報が<b>いつまでもオフにならない</b>ときに始まります。要求の合間に回復がないと、夜のレベルが 1 週間を通じてじわじわ上がっていきます。これが<b>慢性</b>ストレスです。', run: function (a) {
        a.hide('wb1-sr-cv wb1-sr-help wb1-sr-fix wb1-sr-lh wb1-sr-lgh'); a.show('wb1-sr-wk wb1-sr-lc wb1-sr-lgc wb1-sr-signs');
        a.rm('wb1-sr-lc', 'wb1-faint'); phase(a, -1); mood(a, 'wb1-sr-asha', 'sad'); body(a, 'chronic');
      }, wait: 4000 },
      { line: srAt('- 回復の時間が大切'), say: '要求は同じでも、<b>回復の時間</b>（休憩、睡眠、運動、休暇）があれば、毎晩レベルが回復ゾーンまで下がります。', run: function (a) {
        a.hide('wb1-sr-cv wb1-sr-help wb1-sr-signs'); a.show('wb1-sr-wk wb1-sr-lc wb1-sr-lgc wb1-sr-lh wb1-sr-lgh wb1-sr-fix');
        a.add('wb1-sr-lc', 'wb1-faint'); phase(a, -1); mood(a, 'wb1-sr-asha', 'hap'); body(a, 'rest');
      }, wait: 3800 },
      { line: srAt('# 助けを求める目安', '- 数週間続く', '- 医師', '- 教育目的のみ'), say: 'ストレスが<b>数週間</b>続いたり、対処できなくなったりしたら、<b>医師</b>やメンタルヘルスの専門家に相談してください。早めに助けを求めるのは強さです。', run: function (a) {
        a.hide('wb1-sr-cv wb1-sr-wk wb1-sr-signs wb1-sr-fix'); a.show('wb1-sr-help'); phase(a, -1); mood(a, 'wb1-sr-asha', null); body(a, 'rest');
      }, wait: 3800 },
      { say: 'ポイント：ストレスは短時間の要求のための<b>道具</b>です。その後の<b>回復</b>を守りましょう。', run: function (a) {
        a.show('wb1-sr-moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 2. Breathing & Attention ======================= */
  var baCode = [
    '# 呼吸と注意',
    '呼吸：自分で調整できるストレスのサイン',
    '注意：引き戻せるスポットライト',
    '',
    '# ゆっくりした呼吸',
    '- 鼻から吸う：約 4 秒',
    '- ゆっくり吐く：約 6 秒',
    '- 1 分間に約 6 回（1 回 4 + 6 = 10 秒）',
    '- 長めに吐くと落ち着きやすい',
    '',
    '# ボックス呼吸（選択肢の一つ）',
    '- 吸う 4 · 止める 4 · 吐く 4 · 止める 4',
    '- 止めるのがつらければ省略する',
    '',
    '# 注意はそれるもの：それが普通',
    '- アンカーを選ぶ：鼻やお腹の呼吸',
    '- 心がそれたことに気づく（考えごと、通知音）',
    '- 軽く名前をつける：「計画」「心配」',
    '- アンカーに戻る（やさしく）',
    '- 戻るたびに注意トレーニングの「1 回」',
    '',
    '# 仕事中に試す',
    '- 会議や難しいメールの前に 1 分',
    '- ゆっくり 3 回呼吸：緊張に気づいたとき',
    '- めまいやふらつき？ 中止して普段どおり呼吸'
  ];
  var baAt = finder(baCode, 'breathing-attention');

  var PACE = { inS: 4, outS: 6 };
  var BPM = 60 / (PACE.inS + PACE.outS);
  var BOX = [4, 4, 4, 4];
  var BOXS = BOX.reduce(function (s, v) { return s + v; }, 0);
  if (BPM !== 6 || PACE.outS <= PACE.inS || BOXS !== 16) throw new Error('breathing-attention: pace data');

  /* box breathing square in svg (196 x 140): corners top-left, top-right, bottom-right, bottom-left */
  var CORN = [[55, 22], [145, 22], [145, 112], [55, 112]];
  var boxDot = function (a, k) { var c = CORN[k % 4]; a.css('wb1-ba-bd', 'transform', 'translate(' + c[0] + 'px,' + c[1] + 'px)'); };
  var boxSvg =
    '<rect class="wb1-sq" x="55" y="22" width="90" height="90" rx="4"/>' +
    txt(100, 14, '吸う 4') + txt(152, 71, '止める 4', 'wb1-ax', 'start') + txt(100, 132, '吐く 4') + txt(48, 71, '止める 4', 'wb1-ax', 'end') +
    '<circle id="wb1-ba-bd" class="wb1-dot" cx="0" cy="0" r="8"/>';

  /* attention field: anchor + three drifts (stage coordinates, item boxes 170 x 46) */
  var ANC = { x: 460, y: 206, w: 170 };
  var DRIFT = [
    { x: 340, y: 112, t: 'Ken に返信したっけ？', n: '計画', c: 'blue' },
    { x: 592, y: 128, t: 'ピロン！新着メッセージ', n: '音', c: 'amber' },
    { x: 350, y: 300, t: 'あの電話、うまくいかなかった…', n: '心配', c: 'purple' }
  ];
  if (DRIFT.length !== 3) throw new Error('breathing-attention: drift data');
  var spotOn = function (a, k) {   /* k = -1: anchor, else drift index */
    var b = k < 0 ? { x: ANC.x, y: ANC.y, w: ANC.w } : { x: DRIFT[k].x, y: DRIFT[k].y, w: 170 };
    a.move('wb1-ba-spot', b.x + b.w / 2 - 105, b.y + 23 - 40);
  };
  var reps = function (a, n) { a.text('wb1-ba-reps', '戻った回数：<b>' + n + '</b>'); };
  var drift = function (a, k, named) {
    a.show('wb1-ba-t' + k); if (named) a.show('wb1-ba-n' + k); else a.hide('wb1-ba-n' + k);
  };
  var orb = function (a, s, cue) { a.rm('wb1-ba-orb', 'wb1-in wb1-out wb1-live'); if (s) a.add('wb1-ba-orb', 'wb1-' + s); a.text('wb1-ba-cue', cue); };
  var segs = function (a, n) { for (var i = 0; i < PACE.inS + PACE.outS; i++) { if (i < n) a.add('wb1-ba-s' + i, 'wb1-lit'); else a.rm('wb1-ba-s' + i, 'wb1-lit'); } };
  var attOff = function (a) {
    a.hide('wb1-ba-att wb1-ba-anc wb1-ba-spot wb1-ba-reps');
    DRIFT.forEach(function (d, k) { a.hide('wb1-ba-t' + k); });
  };

  S.push({
    level: 'core', id: 'breathing-attention', title: '呼吸と注意', pillar: 'アテンション', file: 'breathing-attention.md',
    tag: '<b>吐く息</b>をゆっくりにして落ち着き、注意がそれるたびに<b>戻る</b>ことで注意力を鍛えます。',
    code: baCode.join('\n'),
    html:
      I('wb1-ba-orb', 40, 70, '<div class="wb1-orbc"></div>', { w: 250, h: 250, cls: 'wb1-orb blue' }) +
      fig('wb1-ba-ravi', 133, 158, 'Ravi', '', 'blue') +
      I('wb1-ba-cue', 40, 334, 'ふだんどおりの呼吸', { w: 250, cls: 'wb1-cue' }) +
      I('wb1-ba-pace', 320, 64, '<div class="hd">ゆっくりした呼吸 1 回 = ' + (PACE.inS + PACE.outS) + ' s</div><div class="wb1-segs">' +
        (function () { var h = ''; for (var i = 0; i < PACE.inS + PACE.outS; i++) h += '<span id="wb1-ba-s' + i + '" class="' + (i < PACE.inS ? 'blue' : 'green') + '">' + (i < PACE.inS ? i + 1 : i - PACE.inS + 1) + '</span>'; return h; })() +
        '</div><div class="wb1-seglab"><b class="wb1-btx">吸う ' + PACE.inS + ' s</b><b class="wb1-gtx">吐く ' + PACE.outS + ' s</b></div>' +
        '<div class="wb1-form" id="wb1-ba-form">60 s ÷ (' + PACE.inS + ' s + ' + PACE.outS + ' s) = <b>' + BPM + '</b> 回 / 分<small>安静時、成人はおよそ 1 分間に 12–20 回呼吸することが多い</small></div>',
        { w: 450, cls: 'card blue hidden' }) +
      I('wb1-ba-box', 320, 236, '<svg class="wb1-csvg wb1-boxsvg" width="196" height="140" viewBox="0 0 196 140" aria-hidden="true">' + boxSvg + '</svg>' +
        '<div class="wb1-boxt"><div class="hd">ボックス呼吸</div><div>4 辺 × 4 秒 = 1 周 <b>' + BOXS + ' 秒</b></div>' +
        '<div class="wb1-note">必須ではなく選択肢の一つです。止めるのがつらければ省略してください。</div></div>',
        { w: 450, h: 150, cls: 'card purple wb1-boxc hidden' }) +
      I('wb1-ba-att', 320, 64, '<div class="hd">注意力のトレーニング</div>', { w: 456, h: 322, cls: 'card gray hidden' }) +
      I('wb1-ba-spot', ANC.x + ANC.w / 2 - 105, ANC.y - 17, '', { w: 210, h: 80, cls: 'wb1-spot hidden' }) +
      I('wb1-ba-anc', ANC.x, ANC.y, 'アンカー：<b>呼吸</b>', { w: ANC.w, cls: 'wb1-anc green hidden' }) +
      DRIFT.map(function (d, k) {
        return I('wb1-ba-t' + k, d.x, d.y, '<span>' + d.t + '</span><b id="wb1-ba-n' + k + '" class="hidden">' + d.n + '</b>', { w: 170, cls: 'wb1-th ' + d.c + ' hidden' });
      }).join('') +
      I('wb1-ba-reps', 618, 344, '戻った回数：<b>0</b>', { w: 140, cls: 'wb1-reps hidden' }) +
      I('wb1-ba-work', 320, 64, '<div class="hd">仕事中に試す</div>' +
        '<div class="wb1-li blue">会議や難しいメールの<b>前</b> → 1 分間ゆっくり呼吸</div>' +
        '<div class="wb1-li green">（あごや肩の）<b>緊張に気づいたら</b> → ゆっくり 3 回呼吸して、作業に戻る</div>' +
        '<div class="wb1-li purple">作業中に<b>心がそれたら</b> → 気づいて、名前をつけて、戻る</div>' +
        '<div class="wb1-li amber hidden" id="wb1-ba-safe"><b>めまいやふらつきがある？</b> 中止して普段どおり呼吸してください。呼吸法は治療ではありません。呼吸や心臓に不安があれば医師の診察を受けてください。</div>',
        { w: 456, cls: 'card blue hidden' }) +
      moral('wb1-ba-moral', '吐く息を長く。アンカーに戻るたびに 1 回のトレーニング'),
    steps: [
      { line: baAt('# 呼吸と注意', '呼吸：自分で調整できる', '注意：'), say: 'ストレスのサインのほとんどは勝手に起こります。<b>呼吸</b>は、その中で自分で調整できるものです。そして<b>注意</b>は、引き戻せるスポットライトです。', run: function (a) {
        orb(a, null, 'ふだんどおりの呼吸'); a.hide('wb1-ba-pace wb1-ba-box wb1-ba-work'); attOff(a);
      }, wait: 3200 },
      { line: baAt('# ゆっくりした呼吸', '- 鼻から吸う'), say: '鼻からやさしく<b>吸います</b>。約 ' + PACE.inS + ' 秒…', run: function (a) {
        a.show('wb1-ba-pace'); a.hide('wb1-ba-form'); segs(a, 0); orb(a, 'in', '吸う · ' + PACE.inS + ' s');
        for (var i = 1; i <= PACE.inS; i++) (function (n) { a.later(n * 450, function () { segs(a, n); }); })(i);
      }, wait: 3000 },
      { line: baAt('- ゆっくり吐く', '- 1 分間に約 6 回', '- 長めに吐く'), say: '…続いて、ゆっくり<b>吐きます</b>。吐く秒数は約 ' + PACE.outS + '。1 回の呼吸は ' + (PACE.inS + PACE.outS) + ' 秒なので、1 分間に約 <b>' + BPM + ' 回</b>の呼吸になります。長めに吐くと体が落ち着きやすくなります。', run: function (a) {
        a.show('wb1-ba-pace'); segs(a, PACE.inS); orb(a, 'out', '吐く · ' + PACE.outS + ' s');
        for (var i = PACE.inS + 1; i <= PACE.inS + PACE.outS; i++) (function (n) { a.later((n - PACE.inS) * 350, function () { segs(a, n); }); })(i);
        a.later(2300, function () { a.show('wb1-ba-form'); orb(a, 'live', '吸う ' + PACE.inS + ' · 吐く ' + PACE.outS); });
      }, wait: 4400 },
      { line: baAt('# ボックス呼吸', '- 吸う 4 · 止める 4', '- 止めるのがつらければ'), say: '<b>ボックス呼吸</b>という方法もあります。4 秒吸う、4 秒止める、4 秒吐く、4 秒止める。止めるのがつらければ省略してください。', run: function (a) {
        a.show('wb1-ba-pace wb1-ba-box wb1-ba-form'); segs(a, PACE.inS + PACE.outS); orb(a, 'live', '吸う ' + PACE.inS + ' · 吐く ' + PACE.outS);
        boxDot(a, 0);
        for (var k = 1; k <= 4; k++) (function (n) { a.later(n * 700, function () { boxDot(a, n); }); })(k);
      }, wait: 4200 },
      { line: baAt('# 注意はそれる', '- アンカーを選ぶ'), say: '次は注意です。鼻やお腹の呼吸など、<b>アンカー</b>（注意を置く場所）を選び、そこにスポットライトを当てます。', run: function (a) {
        a.hide('wb1-ba-pace wb1-ba-box wb1-ba-work'); attOff(a); orb(a, 'live', 'アンカー：呼吸');
        a.show('wb1-ba-att wb1-ba-anc wb1-ba-spot wb1-ba-reps'); spotOn(a, -1); reps(a, 0);
      }, wait: 3200 },
      { line: baAt('- 心がそれたことに気づく', '- 軽く名前をつける'), say: 'やがて考えごとがスポットライトを引き離します。これは失敗ではなく<b>普通</b>のことです。それに気づき、「計画」のように軽く<b>名前をつけます</b>。', run: function (a) {
        a.hide('wb1-ba-pace wb1-ba-box wb1-ba-work'); attOff(a); orb(a, 'live', 'アンカー：呼吸');
        a.show('wb1-ba-att wb1-ba-anc wb1-ba-spot wb1-ba-reps'); reps(a, 0);
        drift(a, 0, false); spotOn(a, 0);
        a.later(1200, function () { drift(a, 0, true); });
      }, wait: 3600 },
      { line: baAt('- アンカーに戻る', '- 戻るたびに'), say: 'そして、やさしく呼吸に<b>戻ります</b>。筋トレでおもりを持ち上げるように、戻るたびに 1 回のトレーニングになります。それる回数が ' + DRIFT.length + ' 回なら ' + DRIFT.length + ' 回のトレーニングです。', run: function (a) {
        a.hide('wb1-ba-pace wb1-ba-box wb1-ba-work'); attOff(a); orb(a, 'live', 'アンカー：呼吸');
        a.show('wb1-ba-att wb1-ba-anc wb1-ba-spot wb1-ba-reps');
        drift(a, 0, true); spotOn(a, -1); reps(a, 1);
        a.later(900, function () { drift(a, 1, false); spotOn(a, 1); });
        a.later(1500, function () { drift(a, 1, true); });
        a.later(2100, function () { spotOn(a, -1); reps(a, 2); });
        a.later(2800, function () { drift(a, 2, false); spotOn(a, 2); });
        a.later(3400, function () { drift(a, 2, true); });
        a.later(4000, function () { spotOn(a, -1); reps(a, DRIFT.length); a.flash('wb1-ba-reps'); });
      }, wait: 5400 },
      { line: baAt('# 仕事中に試す', '- 会議や難しいメールの前に', '- ゆっくり 3 回呼吸'), say: '座布団は必要ありません。会議や難しいメールの前に <b>1 分間</b>、または緊張に気づいたときに<b>ゆっくり 3 回呼吸</b>してみましょう。', run: function (a) {
        attOff(a); a.hide('wb1-ba-pace wb1-ba-box wb1-ba-safe'); a.show('wb1-ba-work'); orb(a, 'live', '会議の前に 1 分');
      }, wait: 3800 },
      { line: baAt('- めまいやふらつき'), say: '無理せず穏やかに行いましょう。<b>めまい</b>やふらつきを感じたら、中止して普段どおり呼吸してください。', run: function (a) {
        attOff(a); a.hide('wb1-ba-pace wb1-ba-box'); a.show('wb1-ba-work wb1-ba-safe'); orb(a, null, 'ふだんどおりの呼吸');
      }, wait: 3400 },
      { say: 'ポイント：<b>吐く息</b>を長くすると落ち着きやすくなり、アンカーに<b>戻る</b>たびに注意力が鍛えられます。', run: function (a) {
        a.show('wb1-ba-moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 3. Sleep Basics ======================= */
  var slCode = [
    '# 睡眠の基本',
    'ほとんどの成人は一晩に約 7–9 時間の睡眠が必要',
    '睡眠中に脳と体が回復する',
    '',
    '# 睡眠圧 + 体内時計',
    '- 睡眠圧は起きている時間が長いほど高まる',
    '- 体内時計（概日リズム）：約 24 時間の周期',
    '- 朝の日光が体内時計を整える',
    '',
    '# 睡眠サイクル',
    '- 1 回約 90 分、一晩に 4–6 回',
    '- 浅い → 深い → REM（夢を見る）',
    '- 深い睡眠は前半に多く、REM は朝方に多い',
    '',
    '# 役立つことが多い習慣',
    '- 起床時刻を一定に（週末も）',
    '- カフェイン：就寝の約 8 時間前までに',
    '- 画面と照明を暗く：寝る前の 1 時間',
    '- 涼しく暗く静かな寝室',
    '- 約 20 分眠れない？ 起きて静かに過ごす',
    '',
    '# 睡眠負債',
    '- 短い睡眠は 1 週間で積み重なる',
    '- 一度の寝だめでは完全には取り戻せない',
    '',
    '# 医師に相談する目安',
    '- 睡眠不良が数週間続き、日中に支障がある',
    '- 大きないびきと呼吸の停止',
    '- 教育目的のみ（医療上の助言ではない）'
  ];
  var slAt = finder(slCode, 'sleep-basics');

  /* Mei's night: 23:00 -> 06:30 */
  var BED = 23, WAKE = 6.5;
  var NIGHT_H = (24 - BED) + WAKE;
  /* five 90-minute cycles: [stage, minutes]; stages: W wake, R REM, L light, D deep */
  var CYC = [
    [['L', 20], ['D', 45], ['L', 15], ['R', 10]],
    [['L', 25], ['D', 35], ['L', 15], ['R', 15]],
    [['L', 40], ['D', 15], ['L', 15], ['R', 20]],
    [['L', 50], ['D', 5], ['L', 10], ['R', 25]],
    [['L', 50], ['R', 35], ['W', 5]]
  ];
  var mins = function (c, st) { return c.reduce(function (s, x) { return s + (st && x[0] !== st ? 0 : x[1]); }, 0); };
  (function () {
    var tot = 0;
    CYC.forEach(function (c) { if (mins(c) !== 90) throw new Error('sleep-basics: cycle length'); tot += mins(c); });
    if (tot !== NIGHT_H * 60 || NIGHT_H !== 7.5) throw new Error('sleep-basics: night length');
    if (!(mins(CYC[0], 'D') > mins(CYC[4], 'D') && mins(CYC[4], 'R') > mins(CYC[0], 'R'))) throw new Error('sleep-basics: deep/REM pattern');
  })();

  /* 24 h chart (svg 472 x 196): h = hours since 07:00 */
  var dX = function (h) { return 36 + h * 17.5; }, dY = function (v) { return 160 - 1.2 * v; };
  var SLEEP0 = BED - 7, SLEEP1 = SLEEP0 + NIGHT_H;          /* 16 .. 23.5 */
  var press = function (h) {
    if (h <= SLEEP0) return 10 + 80 * h / SLEEP0;
    if (h <= SLEEP1) return 90 - 80 * (h - SLEEP0) / NIGHT_H;
    return 10 + 80 * (h - SLEEP1) / SLEEP0;
  };
  var alert = function (h) { return 50 + 35 * Math.sin(2 * Math.PI * (h - 3) / 24); };
  var pPts = [], aPts = [];
  for (var hh = 0; hh <= 24; hh += 0.5) { pPts.push([dX(hh), dY(press(hh))]); aPts.push([dX(hh), dY(alert(hh))]); }
  if (!(press(SLEEP0) === 90 && Math.abs(press(SLEEP1) - 10) < 1e-9 && alert(SLEEP0) < 50 && alert(21) < alert(9))) throw new Error('sleep-basics: day curves');
  var dayInner =
    '<rect class="wb1-sleepband" x="' + dX(SLEEP0) + '" y="34" width="' + (dX(SLEEP1) - dX(SLEEP0)).toFixed(1) + '" height="126"/>' +
    txt(((dX(SLEEP0) + dX(SLEEP1)) / 2).toFixed(1), 50, '睡眠', 'wb1-ax wb1-ptx') +
    '<line class="wb1-axis" x1="36" y1="160" x2="456" y2="160"/>' +
    [[0, '07:00'], [6, '13:00'], [12, '19:00'], [16, '23:00']].map(function (t) { return txt(dX(t[0]), 178, t[1]); }).join('') + txt(dX(24), 178, '07:00', 'wb1-ax', 'end') +
    '<polyline id="wb1-sl-pl" class="wb1-line purple" points="' + pts(pPts) + '"/>' +
    '<polyline id="wb1-sl-al" class="wb1-line amber hidden" points="' + pts(aPts) + '"/>' +
    '<g id="wb1-sl-sun" class="hidden"><circle class="wb1-sun" cx="' + dX(0.6) + '" cy="44" r="9"/>' + txt(dX(0.6) + 16, 48, '日光', 'wb1-ax wb1-atx', 'start') + '</g>' +
    txt(36, 18, '— 睡眠圧', 'wb1-lg wb1-ptx', 'start') +
    '<text id="wb1-sl-lga" x="190" y="18" class="wb1-lg wb1-atx hidden" text-anchor="start">— 体内時計：覚醒度</text>';

  /* hypnogram (svg 472 x 196) */
  var LV = { W: 38, R: 68, L: 102, D: 140 };
  var hX = function (m) { return 70 + m * (386 / 450); };
  var hypInner = (function () {
    var s = '', t = 0, path = [];
    [['W', '覚醒'], ['R', 'REM'], ['L', '浅い睡眠'], ['D', '深い睡眠']].forEach(function (l) { s += txt(62, LV[l[0]] + 4, l[1], 'wb1-ax', 'end'); });
    CYC.forEach(function (c, ci) {
      s += '<line class="wb1-sep" x1="' + hX(ci * 90).toFixed(1) + '" y1="22" x2="' + hX(ci * 90).toFixed(1) + '" y2="156"/>';
      s += txt(hX(ci * 90 + 45).toFixed(1), 18, 'サイクル ' + (ci + 1));
      c.forEach(function (seg) {
        var y = LV[seg[0]], x0 = hX(t), x1 = hX(t + seg[1]);
        path.push([x0, y], [x1, y]);
        if (seg[0] !== 'L') s += '<line class="wb1-seg wb1-k' + seg[0] + '" x1="' + x0.toFixed(1) + '" y1="' + y + '" x2="' + x1.toFixed(1) + '" y2="' + y + '"/>';
        t += seg[1];
      });
    });
    s = '<polyline class="wb1-line gray wb1-thin" points="' + pts(path) + '"/>' + s;
    s += txt(70, 178, '23:00', 'wb1-ax', 'start') + txt(456, 178, '06:30', 'wb1-ax', 'end');
    return s;
  })();

  /* caffeine: half-life about 5 h (varies a lot between people) */
  var CAF = { at: 15, half: 5 };
  var cafLeft = function (h) { return Math.round(100 * Math.pow(0.5, h / CAF.half)); };
  if (cafLeft(CAF.half) !== 50 || cafLeft(BED - CAF.at) !== 33) throw new Error('sleep-basics: caffeine data');

  /* a week of nights vs a 7.5 h need */
  var NEED = 7.5, NIGHTS = [7.5, 6, 6.5, 5.5, 6, 8, 9];
  var DEBT = NIGHTS.slice(0, 5).reduce(function (s, h) { return s + Math.max(0, NEED - h); }, 0);
  var EXTRA = NIGHTS.slice(5).reduce(function (s, h) { return s + Math.max(0, h - NEED); }, 0);
  var OWED = DEBT - EXTRA;
  if (DEBT !== 6 || EXTRA !== 2 || OWED !== 4) throw new Error('sleep-basics: debt data');
  var bY = function (h) { return 214 - 21 * h; };
  var debtInner =
    '<line class="wb1-axis" x1="86" y1="214" x2="452" y2="214"/>' +
    NIGHTS.map(function (h, i) {
      var x = 98 + i * 52, short = h < NEED;
      return '<rect class="wb1-bar ' + (short ? 'red' : 'green') + '" x="' + x + '" y="' + bY(h).toFixed(1) + '" width="36" height="' + (214 - bY(h)).toFixed(1) + '" rx="4"/>' +
        txt(x + 18, bY(h) - 6, h + ' h') + txt(x + 18, 232, DAYS[i]);
    }).join('') +
    '<line class="wb1-need" x1="86" y1="' + bY(NEED) + '" x2="452" y2="' + bY(NEED) + '"/>' +
    txt(8, bY(NEED) + 4, '必要 ' + NEED + ' h', 'wb1-ax wb1-btx', 'start');

  var LEFT = {
    need: '<div class="hd">必要な睡眠時間は？</div><div class="wb1-li blue">ほとんどの成人：一晩に約 <b>7–9 時間</b></div>' +
      '<div class="wb1-li purple">Mei：23:00 → 06:30 = <b>' + NIGHT_H + ' 時間</b></div><div class="wb1-note">必要な睡眠時間には多少の個人差があります。</div>',
    habits2: '<div class="hd">Mei の睡眠習慣</div><div class="wb1-li green"><b>06:30</b> に起床（週末も）</div>' +
      '<div class="wb1-li green">最後のコーヒーは <b>15:00</b> まで</div>',
    habits5: '<div class="hd">Mei の睡眠習慣</div><div class="wb1-li green"><b>06:30</b> に起床（週末も）</div>' +
      '<div class="wb1-li green">最後のコーヒーは <b>15:00</b> まで</div><div class="wb1-li green"><b>22:00</b> から画面と照明を暗く</div>' +
      '<div class="wb1-li green">寝室は涼しく、暗く、静かに</div><div class="wb1-li green">約 20 分眠れない？ 起きて読書し、また寝床へ</div>',
    help: '<div class="hd">医師に相談する目安</div><div class="wb1-li red">睡眠不良が<b>数週間</b>続き、日中に支障がある</div>' +
      '<div class="wb1-li red">大きないびきと呼吸の<b>停止</b>がある</div><div class="wb1-li red">運転中など、日中にとても眠くなる</div>' +
      '<div class="wb1-note">一般的な教育を目的としたもので、医療上の助言ではありません。</div>'
  };
  var left = function (a, k) { a.text('wb1-sl-left', LEFT[k]); };
  var clock = function (a, t, c) { a.text('wb1-sl-clock', t); tone(a, 'wb1-sl-clock', c); };
  var rightOff = function (a, keep) {
    ['wb1-sl-day', 'wb1-sl-hyp', 'wb1-sl-caf', 'wb1-sl-debt'].forEach(function (id) { if ((keep || []).indexOf(id) < 0) a.hide(id); });
  };

  S.push({
    level: 'core', id: 'sleep-basics', title: '睡眠の基本', pillar: '睡眠', file: 'sleep-basics.md',
    tag: '睡眠は<b>睡眠圧</b>と<b>体内時計</b>で決まります。週末の寝だめより、安定した習慣が効果的です。',
    code: slCode.join('\n'),
    html:
      fig('wb1-sl-mei', 54, 70, 'Mei', 'データアナリスト', 'purple') +
      I('wb1-sl-clock', 140, 92, '07:00 · 起床', { w: 140, cls: 'wb1-tag amber' }) +
      I('wb1-sl-left', 24, 182, '', { w: 262, cls: 'card blue' }) +
      chart('wb1-sl-day', 300, 64, 476, 200, dayInner, 'purple') +
      chart('wb1-sl-hyp', 300, 64, 476, 200, hypInner, 'blue') +
      I('wb1-sl-caf', 300, 276, '<div class="hd">15:00 にコーヒー、23:00 に就寝</div><div class="wb1-caf">' +
        '<span class="chip amber">15:00 · 100%</span><i>→</i><span class="chip amber">' + (CAF.at + CAF.half) + ':00 · ' + cafLeft(CAF.half) + '%</span><i>→</i>' +
        '<span class="chip red">23:00 · 約 ' + cafLeft(BED - CAF.at) + '%</span></div>' +
        '<div class="wb1-note">カフェインの半減期は平均で約 ' + CAF.half + ' 時間ですが、個人差が大きくあります。</div>',
        { w: 476, cls: 'card amber hidden' }) +
      I('wb1-sl-debt', 300, 64, '<svg class="wb1-csvg" width="472" height="244" viewBox="0 0 472 244" aria-hidden="true">' + debtInner + '</svg>' +
        '<div class="wb1-caf"><span class="chip red">平日の不足 ' + DEBT + ' h</span><span class="chip green">週末の追加 ' + EXTRA + ' h</span>' +
        '<span class="chip amber" id="wb1-sl-owed">残りの不足 ' + OWED + ' h</span></div>',
        { w: 476, h: 322, cls: 'wb1-chart gray wb1-debtc hidden' }) +
      moral('wb1-sl-moral', '起床時刻を一定に保とう。寝だめより習慣'),
    steps: [
      { line: slAt('# 睡眠の基本', 'ほとんどの成人は', '睡眠中に'), say: 'ほとんどの成人には約 <b>7–9 時間</b>の睡眠が必要です。睡眠中に脳は記憶を整理し、体は修復されます。Mei は 23:00 から 06:30 まで眠るので ' + NIGHT_H + ' 時間です。', run: function (a) {
        rightOff(a); left(a, 'need'); tone(a, 'wb1-sl-left', 'blue'); clock(a, '07:00 · 起床', 'amber'); mood(a, 'wb1-sl-mei', 'hap');
      }, wait: 3600 },
      { line: slAt('# 睡眠圧', '- 睡眠圧は'), say: '<b>睡眠圧</b>は起きている時間が長いほど高まり、眠っている間に解消されていきます。', run: function (a) {
        rightOff(a, ['wb1-sl-day']); a.show('wb1-sl-day'); a.hide('wb1-sl-al wb1-sl-lga wb1-sl-sun');
        left(a, 'need'); tone(a, 'wb1-sl-left', 'blue'); clock(a, '23:00 · 眠い', 'purple'); mood(a, 'wb1-sl-mei', null);
      }, wait: 3400 },
      { line: slAt('- 体内時計', '- 朝の日光'), say: '<b>体内時計</b>は、覚醒度をおよそ 24 時間の周期で刻んでいます。夜には覚醒度が下がります。朝の<b>日光</b>が、時計を正しく保つのに役立ちます。', run: function (a) {
        rightOff(a, ['wb1-sl-day']); a.show('wb1-sl-day wb1-sl-al wb1-sl-lga wb1-sl-sun');
        left(a, 'need'); tone(a, 'wb1-sl-left', 'blue'); clock(a, '07:00 · 日光', 'amber'); mood(a, 'wb1-sl-mei', 'hap');
      }, wait: 3800 },
      { line: slAt('# 睡眠サイクル', '- 1 回約 90 分', '- 浅い → 深い', '- 深い睡眠は前半に多く'), say: '一晩はおよそ <b>' + CYC.length + ' サイクル</b>（各 90 分）で、浅い睡眠、深い睡眠、REM の順に進みます。深い睡眠は主に<b>前半</b>に現れ（' + mins(CYC[0], 'D') + ' 分 / サイクル 1）、REM は<b>朝</b>に向かって増えていきます。', run: function (a) {
        rightOff(a, ['wb1-sl-hyp']); a.show('wb1-sl-hyp');
        left(a, 'need'); tone(a, 'wb1-sl-left', 'blue'); clock(a, '02:00 · 睡眠中', 'blue'); mood(a, 'wb1-sl-mei', null);
      }, wait: 4200 },
      { line: slAt('# 役立つことが多い習慣', '- 起床時刻を一定に', '- カフェイン'), say: '効果の大きい習慣は 2 つ。毎日<b>同じ時刻に起きる</b>ことと、最後のコーヒーを早めにすることです。15:00 のコーヒーは、23:00 の時点でもまだ約 <b>' + cafLeft(BED - CAF.at) + '%</b> が作用しています。', run: function (a) {
        rightOff(a, ['wb1-sl-hyp', 'wb1-sl-caf']); a.show('wb1-sl-hyp wb1-sl-caf');
        left(a, 'habits2'); tone(a, 'wb1-sl-left', 'green'); clock(a, '15:00 · 最後のコーヒー', 'amber'); mood(a, 'wb1-sl-mei', null);
      }, wait: 4000 },
      { line: slAt('- 画面と照明を暗く', '- 涼しく暗く', '- 約 20 分眠れない'), say: '寝る前はクールダウン：最後の 1 時間は画面と照明を<b>暗く</b>し、寝室は涼しく暗く保ちます。約 20 分眠れないときは、一度起きて静かなことをしてから、もう一度寝てみましょう。', run: function (a) {
        rightOff(a, ['wb1-sl-hyp', 'wb1-sl-caf']); a.show('wb1-sl-hyp wb1-sl-caf');
        left(a, 'habits5'); tone(a, 'wb1-sl-left', 'green'); clock(a, '22:00 · 寝る準備', 'purple'); mood(a, 'wb1-sl-mei', 'hap');
      }, wait: 4000 },
      { line: slAt('# 睡眠負債', '- 短い睡眠は', '- 一度の寝だめ'), say: '短い睡眠は<b>積み重なります</b>。金曜日までに ' + DEBT + ' 時間の睡眠負債になります。週末の寝だめで取り戻せるのは ' + EXTRA + ' 時間なので、' + OWED + ' 時間はまだ不足したままです。日曜に遅くまで寝ると、月曜がつらくなります。', run: function (a) {
        rightOff(a, ['wb1-sl-debt']); a.show('wb1-sl-debt'); a.flash('wb1-sl-owed');
        left(a, 'habits5'); tone(a, 'wb1-sl-left', 'green'); clock(a, '日曜 · 寝だめ', 'red'); mood(a, 'wb1-sl-mei', 'sad');
      }, wait: 4200 },
      { line: slAt('# 医師に相談', '- 睡眠不良が', '- 大きないびき', '- 教育目的のみ'), say: '習慣は多くの人に役立ちますが、すべての睡眠の問題を解決できるわけではありません。睡眠不良が<b>数週間</b>続く場合や、呼吸の停止を伴う大きないびきがある場合は、<b>医師</b>に相談してください。', run: function (a) {
        rightOff(a, ['wb1-sl-debt']); a.show('wb1-sl-debt');
        left(a, 'help'); tone(a, 'wb1-sl-left', 'red'); clock(a, '受診を予約', 'red'); mood(a, 'wb1-sl-mei', null);
      }, wait: 4000 },
      { say: 'ポイント：睡眠は<b>睡眠圧</b>と<b>体内時計</b>で決まります。起床時刻を一定に保ちましょう。寝だめより習慣が大切です。', run: function (a) {
        a.show('wb1-sl-moral');
      }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'stress-response': {
      facts: [
        ['闘争・逃走反応', '生理学者 Walter Cannon（1915 年）による用語です。交感神経系が体を行動に備えさせます'],
        ['二つの速さ', 'アドレナリン（副腎から分泌）は数秒で作用します。コルチゾールは HPA 軸を介して数分かけて上昇し、より長く続きます'],
        ['休息と消化', '要求が終わると、副交感神経系が心拍数と呼吸を元に戻します'],
        ['Yerkes–Dodson', '1908 年の研究です。逆 U 字の形はおおまかな理解に役立つ図であり、厳密な法則ではありません。ピークはタスクによって異なります'],
        ['Selye', 'Hans Selye は「ストレス」という概念を広め、長く途切れないストレスが体を消耗させる仕組みを説明しました']
      ],
      pitfalls: [
        'すべてのストレスを悪いものと考えること。短く対処できるストレスは、集中や成長に役立つことがあります。',
        '毎日に小さな回復の時間を組み込まず、週末まで回復を待つこと。',
        '初期のサイン（睡眠不良、いらだち、続く緊張）を、積み重なるまで無視すること。',
        '長引く苦しさを一人で解決しようとすること。医師や専門家が力になれます。'
      ],
      uses: [
        '締め切り前：警報に気づき、次の小さな一歩を計画する。',
        '大変な一日の後：意識的にクールダウンして（散歩、友人に電話）オフに切り替える。',
        'チームの計画：回復の時間がないまま繁忙週を連続させない。',
        '同僚が負荷を抱えすぎているかもしれないと気づき、やさしく声をかける。'
      ],
      interview: [
        { q: 'ストレスのかかるメールで心臓がドキドキするのはなぜですか？', a: '脳の脅威システムは締め切りと身体的な危険を区別できないため、同じ闘争・逃走反応を引き起こします。アドレナリンが心拍数と呼吸を高め、行動に備えさせるのです。' },
        { q: 'ストレスが役に立つものではなく有害なものになるのは、何によってですか？', a: '主に、続く期間と回復です。短いストレスの後に回復があるのは普通のことです。いつまでもオフにならないストレス（慢性ストレス）は、睡眠不良、気分の落ち込み、健康問題と関連しています。' }
      ]
    },
    'breathing-attention': {
      facts: [
        ['ゆっくりした呼吸', '1 分間に約 6 回の呼吸は広く研究されています。落ち着いた調整の指標である心拍変動を高めることが多いとされます'],
        ['長めの呼気', '息を吐くときに心拍数はわずかに下がる傾向があります。そのため、長めに吐くと落ち着きやすく感じられます'],
        ['マインドワンダリング', 'ある大規模な研究では、調べた時点のほぼ半分で人の心がさまよっていました。心がそれるのは普通のことです'],
        ['アンカー', '安定した感覚なら何でも使えます。鼻やお腹の呼吸、床についた足の感覚、音など'],
        ['治療ではない', '呼吸法はセルフケアの道具であり、不安障害や呼吸器の病気の治療ではありません']
      ],
      pitfalls: [
        '無理に大きく深い呼吸をすること。ふらつきの原因になることがあります。穏やかに行いましょう。',
        '心がそれた自分を責めること。トレーニングになるのは静けさではなく、戻ることです。',
        '危機のときだけ試すこと。毎日の短い練習が、プレッシャーの下でも使いやすくします。',
        'つらいのに息を止め続けること。止める部分は省略しましょう。'
      ],
      uses: [
        'プレゼンや面接の前に 1 分間ゆっくり呼吸する。',
        'いらだつメッセージに返信する前に 3 回呼吸する。',
        '会議の合間に 1 分間のリセット。',
        '通知の後、注意を作業に引き戻す。'
      ],
      interview: [
        { q: '4 秒吸って 6 秒吐くパターンでは、1 分間に何回呼吸しますか？', a: '1 回の呼吸に 10 秒かかるので、60 ÷ 10 = 1 分間に 6 回です。' },
        { q: '5 分間の練習で心が 20 回それました。失敗でしょうか？', a: 'いいえ。気づいて戻るたびに、注意トレーニングの 1 回になります。20 回戻れば 20 回のトレーニングです。' }
      ]
    },
    'sleep-basics': {
      facts: [
        ['必要な睡眠時間', '成人向けのガイドライン（米国の睡眠医学団体など）は 7 時間以上を推奨しています。7–9 時間が一般的な範囲です'],
        ['二過程モデル', 'Borbély（1982 年）：睡眠圧（Process S）と概日時計（Process C）が組み合わさって睡眠のタイミングを決めます'],
        ['アデノシン', '起きている間に蓄積し、睡眠圧を高める化学物質です。カフェインはその作用を妨げます'],
        ['サイクル', '1 サイクルはおよそ 90 分（多くは 70–120 分）で、夜の前半は深い睡眠が多く、後半は REM が多くなります'],
        ['不眠への対処', '長く続く不眠には、CBT-I（不眠症に対する認知行動療法）が第一選択の治療として推奨されています']
      ],
      pitfalls: [
        '週末の大幅な寝だめで体内時計がずれ（「社会的時差ぼけ」）、月曜がつらくなること。',
        'もう効いていると「感じない」午後のコーヒーが、それでも睡眠の深さに影響していること。',
        '眠ろうと頑張って何時間も寝床にいること。脳が「寝床 = 起きている場所」と覚えてしまうことがあります。',
        '呼吸の停止を伴う大きないびきを無視すること。睡眠時無呼吸のサインである可能性があります。'
      ],
      uses: [
        '寝る前の 1 時間をクールダウンの時間として計画する。',
        '最後のコーヒーを早めにして、何が変わるかを確かめる。',
        '特に旅行の後や夜更かしの続いた週の後に、朝の光を浴びに外へ出る。',
        '大事な週の前に睡眠負債に気づき、何日か早く寝る夜を確保する。'
      ],
      interview: [
        { q: '一度の寝だめで、1 週間分の睡眠不足を完全に帳消しにできないのはなぜですか？', a: '負債は一度の寝だめで返せる量より大きいことが多く、さらに遅くまで寝ると体内時計がずれて、次の夜に予定どおり眠りにくくなるからです。' },
        { q: '15:00 のコーヒー、半減期は約 5 時間。23:00 にはどれくらい残っていますか？', a: '8 時間は半減期の 1.6 倍です。0.5^1.6 ≈ 0.33 なので、就寝時にもおよそ 3 分の 1 がまだ作用しています（個人差が大きくあります）。' }
      ]
    }
  });
})();
