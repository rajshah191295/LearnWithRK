/* How Human Behaviour Works — core lessons as looping, step-synced animations.
 * Stage is 800 x 450 px. The right panel shows plain-language NOTES (lang: 'notes');
 * a step's `line` is the 0-indexed notes line it highlights.
 * Every number on stage is fixed data declared next to its scene, and every step sets its end
 * state directly (a.later runs immediately while fast-forwarding), so a deep link lands on
 * exactly the picture live playback shows. Styles live in track.css (bh-*). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var moral = function (y, text) { return I('moral', 0, y, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var f1 = function (v) { return (Math.round(v * 10) / 10).toString(); };
  var ids = function (pre, list) { return list.map(function (k) { return pre + k; }).join(' '); };
  var off = function (a, s) { a.add(s, 'bh-off'); };
  var on = function (a, s) { a.rm(s, 'bh-off'); };

  /* a simple person: round head + shoulders, coloured by the tone class */
  var FIG = '<svg viewBox="0 0 30 46" aria-hidden="true"><circle cx="15" cy="9" r="8"/><path d="M2 46 V33 a13 13 0 0 1 26 0 V46 Z"/></svg>';
  var person = function (id, x, y, w, cls) { return I(id, x, y, FIG, { w: w, h: Math.round(w * 46 / 30), cls: 'bh-p ' + (cls || 'gray') }); };
  var bubble = function (id, x, y, w, html, cls) { return I(id, x, y, html, { w: w, cls: 'bh-bub ' + (cls || 'gray hidden') }); };
  var emo = function (id, x, y, ch, size, cls) {
    return I(id, x, y, ch, { w: size + 10, h: size + 10, cls: 'bh-emo ' + (cls || ''), style: 'font-size:' + size + 'px;' });
  };
  var zone = function (id, x, y, w, h, label, cls) { return I(id, x, y, '<span class="region-l">' + label + '</span>', { w: w, h: h, cls: 'region bh-zone ' + (cls || '') }); };
  var txt = function (id, x, y, w, html, cls) { return I(id, x, y, html, { w: w, cls: 'bh-txt ' + (cls || '') }); };
  var tip = function (id, x, y, w, text) { return I(id, x, y, '✓ ' + text, { w: w, cls: 'bh-tip hidden' }); };
  var meter = function (label, id, val, pct) {
    return '<div class="bh-meter"><i>' + label + '</i><span class="bh-track"><i id="' + id + '" style="width:' + pct + '%"></i></span><b id="' + id + '-n">' + val + '</b></div>';
  };
  var setMeter = function (a, id, pct, label) { a.css(id, 'width', pct + '%'); a.set(id + '-n', label); };

  var S = [];

  /* ======================= 1. Maslow's Hierarchy of Needs ======================= */
  var MZ = { cx: 260, base: 360, apex: -10, half: 240, lh: 56 };
  var mzHW = function (y) { return MZ.half * (y - MZ.apex) / (MZ.base - MZ.apex); };
  var MZL = [
    ['生理的欲求', '食べ物 · 水 · 睡眠', 'red', '昼食、ぐっすり眠れた夜'],
    ['安全の欲求', '住まい · 収入 · 健康', 'amber', '家賃の支払い、安定した仕事'],
    ['愛と所属の欲求', '友人 · 家族', 'green', '友人、パートナー'],
    ['承認欲求', '尊敬 · 達成', 'blue', '誇りを持てる仕事'],
    ['自己実現欲求', '成長 · 目的', 'purple', '絵を習う']
  ];
  var mzY1 = function (k) { return MZ.base - MZ.lh * k; };
  var mzY0 = function (k) { return mzY1(k) - MZ.lh; };
  var mzPoly = function (k) {
    var y0 = mzY0(k), y1 = mzY1(k), h0 = mzHW(y0), h1 = mzHW(y1);
    var pts = [[MZ.cx - h0, y0], [MZ.cx + h0, y0], [MZ.cx + h1, y1], [MZ.cx - h1, y1]];
    return '<polygon id="mzp' + k + '" class="bh-lay ' + MZL[k][2] + '" points="' + pts.map(function (p) { return f1(p[0]) + ',' + p[1]; }).join(' ') + '"/>';
  };
  var mzLab = function (k) {
    var y0 = mzY0(k), w = Math.round(2 * mzHW(y0 + 12));
    return I('mzl' + k, Math.round(MZ.cx - w / 2), y0, '<b>' + MZL[k][0] + '</b><small>' + MZL[k][1] + '</small>',
      { w: w, h: MZ.lh, cls: 'bh-lab ' + MZL[k][2] });
  };
  var mzMe = function (k) { var y1 = mzY1(k); return [Math.round(MZ.cx + mzHW(y1 - 28) + 8), y1 - 46]; };
  var mzHump = function (k) {
    var c = 26 + 41 * k, top = [16, 22, 12, 26, 34][k];
    return '<path id="mzh' + k + '" class="bh-hump bh-off ' + MZL[k][2] + '" d="M ' + (c - 36) + ' 92 C ' + (c - 14) + ' 92 ' + (c - 16) + ' ' + top + ' ' + c + ' ' + top +
      ' C ' + (c + 16) + ' ' + top + ' ' + (c + 14) + ' 92 ' + (c + 36) + ' 92"/>';
  };
  var mzOn = function (a, k) {
    a.add('mzp' + k + ' mzl' + k, 'bh-on'); a.flash('mzl' + k);
    var p = mzMe(k); a.move('mz-me', p[0], p[1]);
    tone(a, 'mz-card', MZL[k][2]); a.set('mz-need', MZL[k][0]); a.set('mz-mind', MZL[k][3]);
  };
  var mzStart = mzMe(0);

  S.push({
    id: 'maslow-needs', title: 'Maslow の欲求階層説', pillar: '動機づけ', file: 'needs.md',
    tag: '基本的な欲求はまず私たちの注意を引きます。それが満たされて安心できると、人はつながり、尊敬、成長を求めるようになります。',
    code: [
      '# Maslow’s hierarchy of needs (1943)',
      'Needs, from the base up:',
      '1. Physiological: food, water, sleep',
      '2. Safety: home, income, health',
      '3. Love & belonging: friends, family',
      '4. Esteem: respect, achievement',
      '5. Self-actualization: growth, purpose',
      '',
      '# When a lower need is threatened',
      '- Job loss → safety is at risk',
      '- Attention drops back to that level',
      '- Higher goals wait until it feels safe',
      '',
      '# Later research',
      '- Needs overlap; not a strict ladder',
      '- People pursue several at once',
      '(Use it as a lens, not a law)'
    ].join('\n'),
    html: svg(range(5).map(mzPoly).join('')) +
      range(5).map(mzLab).join('') +
      person('mz-me', mzStart[0], mzStart[1], 28, 'blue hidden') +
      I('mz-card', 540, 60, '<div class="hd">Sam の関心</div>' +
        '<div class="bh-kv"><i>注目している欲求</i><b id="mz-need">–</b></div>' +
        '<div class="bh-kv"><i>考えていること</i><b id="mz-mind">–</b></div>', { w: 240, cls: 'card gray' }) +
      I('mz-job', 560, 214, '✉ 解雇のお知らせ', { w: 150, cls: 'bh-letter hidden' }) +
      I('mz-ov', 540, 206, '<div class="hd">その後の研究</div>' +
        '<svg class="bh-mini" viewBox="0 0 216 96" width="216" height="96" aria-hidden="true"><path class="bh-axis" d="M 0 93 L 216 93"/>' + range(5).map(mzHump).join('') + '</svg>' +
        '<div class="bh-cap">欲求は 1 つずつではなく、重なりながら高まる</div>', { w: 240, cls: 'card purple hidden' }) +
      moral(398, '満たされない基本的欲求は注意を奪う。それを満たせば人は成長できる'),
    steps: [
      { line: [0, 1, 2], say: '土台: <b>生理的欲求</b>（食べ物、水、睡眠）が最初に来ます。', run: function (a) {
        a.show('mz-me'); mzOn(a, 0);
        ['food', 'water', 'sleep'].forEach(function (w, i) { a.later(250 + i * 300, function () { a.send('mz-card', 'mzl0', w); }); });
      }, wait: 2600 },
      { line: 3, say: '食べて休めたら、<b>安全</b>が重要になります: 住まい、安定した収入、健康。', run: function (a) {
        mzOn(a, 1);
      }, wait: 2300 },
      { line: 4, say: '次に<b>愛と所属</b>: 友人、家族、コミュニティ。', run: function (a) {
        mzOn(a, 2);
      }, wait: 2300 },
      { line: 5, say: '<b>承認</b>: 他者からの尊敬と達成感。', run: function (a) {
        mzOn(a, 3);
      }, wait: 2300 },
      { line: 6, say: '頂点には<b>自己実現</b>: なり得る自分へと成長すること。', run: function (a) {
        mzOn(a, 4); a.add('mzp4', 'bh-glow');
      }, wait: 2600 },
      { line: [8, 9, 10, 11], say: 'Sam が失業すると、関心はすぐに安全へと<b>下がり</b>ます。', run: function (a) {
        a.rm('mzp4', 'bh-glow');
        a.spawn('mz-job', [790, 240]);
        a.later(700, function () {
          a.add('mzp1', 'bh-alert'); a.flash('mzl1', 'shake');
          a.add('mzp2 mzp3 mzp4 mzl2 mzl3 mzl4', 'bh-dim');
          var p = mzMe(1); a.move('mz-me', p[0], p[1]);
          tone(a, 'mz-card', 'red'); a.set('mz-need', '安全 ⚠'); a.set('mz-mind', '家賃、請求書、仕事探し');
        });
      }, wait: 3000 },
      { line: [13, 14, 15], say: 'その後の研究: 欲求は<b>重なり合います</b>。仕事を探している間も友人は必要です。', run: function (a) {
        a.hide('mz-job'); a.rm('mzp2 mzp3 mzp4 mzl2 mzl3 mzl4', 'bh-dim');
        a.show('mz-ov'); tone(a, 'mz-card', 'purple');
        a.set('mz-need', 'several at once'); a.set('mz-mind', '仕事 + 友人 + スキル');
        range(5).forEach(function (k) { a.later(k * 220, function () { on(a, 'mzh' + k); }); });
      }, wait: 3000 },
      { line: 16, say: 'ピラミッドは<b>レンズ</b>として使います。今満たされていない欲求はどれかを問います。', run: function (a) {
        a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 2. The Habit Loop ======================= */
  var HB = { cx: 230, cy: 214, R: 128, r: 78 };
  var HBN = [
    ['きっかけ', 'phone buzzes', 0, -1, 'amber'],
    ['欲求', '「誰からだろう？」', 1, 0, 'purple'],
    ['反応', 'スマホを確認する', 0, 1, 'blue'],
    ['報酬', 'ニュース · 新しさ', -1, 0, 'green']
  ];
  var HBLAW = ['分かりやすくする', '魅力的にする', '簡単にする', '満足できるようにする'];
  var hbNode = function (k) {
    var n = HBN[k], x = HB.cx + n[2] * HB.R, y = HB.cy + n[3] * HB.R;
    return I('hbn' + k, x - 73, y - 25, '<b>' + n[0] + '</b><small id="hbn' + k + '-s">' + n[1] + '</small>', { w: 146, h: 50, cls: 'bh-node gray hidden' });
  };
  var hbChev = function (deg) {
    var t = deg * Math.PI / 180, px = HB.cx + HB.R * Math.cos(t), py = HB.cy + HB.R * Math.sin(t);
    var tx = -Math.sin(t), ty = Math.cos(t), nx = -ty, ny = tx;
    var b1 = [px - 6 * tx + 7 * nx, py - 6 * ty + 7 * ny], b2 = [px - 6 * tx - 7 * nx, py - 6 * ty - 7 * ny], tip = [px + 6 * tx, py + 6 * ty];
    return '<path class="bh-chev bh-off" d="M ' + f1(b1[0]) + ' ' + f1(b1[1]) + ' L ' + f1(tip[0]) + ' ' + f1(tip[1]) + ' L ' + f1(b2[0]) + ' ' + f1(b2[1]) + '"/>';
  };
  var hbRing = 'M ' + HB.cx + ' ' + (HB.cy - HB.R) + ' A ' + HB.R + ' ' + HB.R + ' 0 0 1 ' + HB.cx + ' ' + (HB.cy + HB.R) +
    ' A ' + HB.R + ' ' + HB.R + ' 0 0 1 ' + HB.cx + ' ' + (HB.cy - HB.R);
  var hbTokD = 'M ' + HB.cx + ' ' + (HB.cy - HB.r) + ' A ' + HB.r + ' ' + HB.r + ' 0 0 1 ' + HB.cx + ' ' + (HB.cy + HB.r) +
    ' A ' + HB.r + ' ' + HB.r + ' 0 0 1 ' + HB.cx + ' ' + (HB.cy - HB.r) + ' Z';
  var hbNodes = ids('hbn', [0, 1, 2, 3]);
  var hbAt = function (a, k, dist) {
    a.rm(hbNodes, 'glow'); tone(a, 'hbn' + k, HBN[k][4]); a.add('hbn' + k, 'glow');
    a.css('hb-tok', 'offset-distance', dist + '%');
  };
  var hbWidth = function (a, w) { a.rm('hb-ring', 'bh-w2 bh-w3'); if (w) a.add('hb-ring', w); };

  S.push({
    id: 'habit-loop', title: '習慣のループ', pillar: '習慣', file: 'habits.md',
    tag: '習慣はループです。<b>きっかけ → 欲求 → 反応 → 報酬</b>が繰り返しによって自動操縦になります。',
    code: [
      '# The habit loop',
      '1. Cue: the phone buzzes',
      '2. Craving: “who is it?”',
      '3. Response: check the phone',
      '4. Reward: news + a bit of novelty',
      '',
      '# Repetition',
      'Each loop strengthens the link',
      '→ less thought, more autopilot',
      '(One study: median ~66 days, wide range)',
      '',
      '# Change a habit',
      'Keep the cue and the reward,',
      'swap the routine:',
      '- buzz → jot it down → check at a break',
      '',
      '# Build a good habit',
      '- Make it obvious (book on the pillow)',
      '- Make it attractive',
      '- Make it easy (just one page)',
      '- Make it satisfying (tick a streak)',
      '(Four-step loop: James Clear)'
    ].join('\n'),
    html: svg(wire('hb-ring', hbRing, { cls: 'bh-ring', marker: 'none' }) + [45, 135, 225, 315].map(hbChev).join('')) +
      range(4).map(hbNode).join('') +
      I('hb-n', 180, 192, '×1<small>ループ</small>', { w: 100, cls: 'bh-big hidden' }) +
      I('hb-tok', 0, 0, '📱', { w: 40, h: 30, cls: 'bh-tok blue hidden', style: "offset-path:path('" + hbTokD + "');offset-distance:0%;" }) +
      I('hb-k0', 312, 70, '続ける ✓', { w: 64, cls: 'bh-keep hidden' }) +
      I('hb-k3', 44, 248, '続ける ✓', { w: 64, cls: 'bh-keep hidden' }) +
      zone('hb-ex', 470, 56, 310, 150, '例') +
      person('hb-me', 494, 118, 40, 'blue') +
      emo('hb-ph', 600, 122, '📱', 30) +
      emo('hb-pad', 650, 122, '📝', 30, 'hidden') +
      emo('hb-book', 600, 122, '📖', 30, 'hidden') +
      bubble('hb-th', 560, 82, 170, '「誰からだろう？」', 'purple hidden') +
      I('hb-rw', 600, 170, '✓ 新着メッセージ', { w: 170, cls: 'bh-keep hidden' }) +
      I('hb-st', 470, 222, '<div class="hd">習慣の強さ</div>' +
        '<div class="field"><i>繰り返し回数</i><b id="hb-reps">0</b></div>' +
        meter('autopilot', 'hb-auto', '0%', 0) +
        '<div class="bh-cap" id="hb-note">必要な思考: 多い</div>', { w: 310, cls: 'card blue' }) +
      moral(398, '習慣はループ。きっかけと報酬はそのままに、ルーチンを設計し直す'),
    steps: [
      { line: 1, say: '<b>きっかけ</b>がループを始めます: スマホが振動します。', run: function (a) {
        a.show(hbNodes + ' hb-tok'); a.draw('hb-ring');
        a.stage.querySelectorAll('.bh-chev').forEach(function (e) { e.classList.remove('bh-off'); });
        hbAt(a, 0, 0); a.flash('hb-ph', 'shake');
      }, wait: 2300 },
      { line: 2, say: '<b>欲求</b>: 脳が報酬を予期し、ドーパミンが上昇します。', run: function (a) {
        hbAt(a, 1, 25); a.show('hb-th');
      }, wait: 2500 },
      { line: 3, say: '<b>反応</b>: スマホを手に取って確認します。', run: function (a) {
        hbAt(a, 2, 50); a.move('hb-ph', 536, 134);
      }, wait: 2300 },
      { line: 4, say: '<b>報酬</b>: 何か新しいもの。そしてループがもう少し強く学習されます。', run: function (a) {
        hbAt(a, 3, 75); a.show('hb-rw hb-n'); a.set('hb-reps', '1'); setMeter(a, 'hb-auto', 5, '5%');
      }, wait: 2500 },
      { line: [6, 7, 8, 9], say: '何百回も繰り返すと経路は<b>太く</b>なり、自動操縦で動くようになります。', run: function (a) {
        a.rm(hbNodes, 'glow');
        var reps = ['×10', '×50', '×200'], pct = [30, 60, 90], w = ['bh-w2', 'bh-w2', 'bh-w3'];
        range(3).forEach(function (i) {
          a.later(i * 750, function () {
            a.css('hb-tok', 'offset-distance', (175 + 100 * i) + '%');
            a.set('hb-n', reps[i] + '<small>loops</small>'); a.set('hb-reps', reps[i].slice(1));
            hbWidth(a, w[i]); setMeter(a, 'hb-auto', pct[i], pct[i] + '%');
          });
        });
        a.set('hb-note', '必要な思考: ほぼなし');
      }, wait: 3200 },
      { line: [11, 12, 13, 14], say: '変えるには、<b>きっかけ</b>と<b>報酬</b>はそのままに、<b>ルーチン</b>だけを入れ替えます。', run: function (a) {
        a.show('hb-k0 hb-k3'); a.css('hb-tok', 'offset-distance', '450%');
        a.rm(hbNodes, 'glow'); tone(a, 'hbn2', 'green'); a.add('hbn2', 'glow'); a.set('hbn2-s', 'メモする · 休憩時に確認');
        a.move('hb-ph', 600, 122); a.add('hb-ph', 'bh-dim'); a.show('hb-pad');
        a.set('hb-th', '後で見るためにメモする'); a.set('hb-rw', '✓ ニュース、休憩時に');
        hbWidth(a, 'bh-w2'); a.set('hb-n', '×1<small>新しいルーチン</small>'); a.set('hb-reps', '1（新規）');
        setMeter(a, 'hb-auto', 10, '10%'); a.set('hb-note', '新しいルーチンを繰り返して定着させる');
      }, wait: 3200 },
      { line: [16, 17, 18, 19, 20], say: '良い習慣も同じ方法で作ります: <b>分かりやすく</b>、<b>魅力的に</b>、<b>簡単に</b>、<b>満足できるように</b>。', run: function (a) {
        a.hide('hb-k0 hb-k3 hb-ph hb-pad'); a.show('hb-book'); a.rm(hbNodes, 'glow');
        range(4).forEach(function (k) { a.later(k * 250, function () { tone(a, 'hbn' + k, 'green'); a.set('hbn' + k + '-s', HBLAW[k]); }); });
        a.set('hb-th', 'just one page'); a.set('hb-rw', '✓ 連続記録: 7 日');
        a.css('hb-tok', 'offset-distance', '475%'); a.text('hb-tok', '📖');
        a.set('hb-n', '×7<small>日</small>'); a.set('hb-reps', '7');
        setMeter(a, 'hb-auto', 25, '25%'); a.set('hb-note', '小さく、簡単に、報酬付きで、毎日');
      }, wait: 3400 },
      { line: 21, say: '<b>きっかけ</b>、<b>ルーチン</b>、<b>報酬</b>を設計し、あとは繰り返しに任せます。', run: function (a) {
        a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 3. Cognitive Biases ======================= */
  var CBN = [1, 0, 1, 0, 1, 0];                 /* 1 = news that fits Mia's belief */
  var cbX = function (k) { return 34 + k * 37; };
  var cbX$ = function (v) { return 300 + 2 * v; };   /* $0..$100 number line */
  var cbRow = function (r, y, first) {
    return I('cb-t' + r, 292, y, '最初に見た値: <b>$' + first + '</b>', { cls: 'chip amber hidden' }) +
      txt('cb-x' + r + '0', 288, y + 70, 24, '$0', 'bh-c') + txt('cb-x' + r + '1', 386, y + 70, 28, '$50', 'bh-c') +
      txt('cb-x' + r + '2', 482, y + 70, 36, '$100', 'bh-c') +
      I('cb-a' + r, cbX$(first) - 8, y + 52, '', { w: 16, h: 16, cls: 'bh-pin amber hidden' }) +
      I('cb-g' + r, cbX$(first) - 8, y + 52, '', { w: 16, h: 16, cls: 'bh-pin blue hidden' }) +
      txt('cb-gl' + r, cbX$(first) - 45, y + 30, 90, '', 'bh-c bh-strong blue hidden');
  };
  var cbGuess = function (a, r, v) {
    var x = cbX$(v);
    a.show('cb-g' + r + ' cb-gl' + r); a.move('cb-g' + r, x - 8, (r ? 212 : 112) + 52); a.move('cb-gl' + r, x - 45, (r ? 212 : 112) + 30);
    a.set('cb-gl' + r, '推測 $' + v);
  };
  var CBB = [['cb-bp1', 568, 96, 'amber'], ['cb-ba1', 598, 5, 'blue'], ['cb-bp2', 678, 34, 'amber'], ['cb-ba2', 708, 100, 'blue']];
  var cbBar = function (a, k) { var b = CBB[k]; a.css(b[0], 'height', b[2] + 'px'); a.move(b[0], b[1], 300 - b[2]); };

  S.push({
    id: 'cognitive-biases', title: '認知バイアス', pillar: '思考', file: 'biases.md',
    tag: '思考の近道は労力を節約しますが、判断を<b>予測可能な</b>方向に偏らせます。つまり、補正できるということです。',
    code: [
      '# Confirmation bias',
      'We notice what fits our belief',
      'and discount what does not.',
      '- Mia lets in 3 “for”, blocks 3 “against”',
      '- Split evidence → stronger belief',
      '',
      '# Anchoring',
      'The first number pulls our estimate.',
      '- Saw $90 → guessed $60; saw $15 → $25',
      '(T&K 1974: wheel 10 → 25%, 65 → 45%)',
      '',
      '# Availability',
      'Vivid, easy-to-recall events feel common.',
      '- Per mile, driving is far riskier',
      '',
      '# Debiasing habits',
      '- Look for the strongest counter-case',
      '- Make your own estimate before others',
      '- Ask: what do the base rates say?'
    ].join('\n'),
    html: svg(
      '<path id="cb-fun" class="bh-funnel bh-off" d="M 62 122 L 222 122 L 154 186 L 154 208 L 130 208 L 130 186 Z"/>' +
      '<path class="bh-axis" d="M 300 172 L 500 172 M 300 166 L 300 178 M 400 166 L 400 178 M 500 166 L 500 178"/>' +
      '<path class="bh-axis" d="M 300 272 L 500 272 M 300 266 L 300 278 M 400 266 L 400 278 M 500 266 L 500 278"/>' +
      '<path class="bh-axis" d="M 552 300 L 768 300"/>') +
      zone('cb-r1', 20, 52, 245, 330, '確証') +
      zone('cb-r2', 278, 52, 245, 330, 'アンカリング') +
      zone('cb-r3', 536, 52, 244, 330, '利用可能性') +
      CBN.map(function (f, k) { return I('cb-n' + k, cbX(k), 80, f ? '✓' : '✗', { w: 34, h: 26, cls: 'bh-news hidden ' + (f ? 'green' : 'red') }); }).join('') +
      person('cb-me', 124, 222, 36, 'purple') +
      I('cb-bel', 32, 284, '💭「コーヒーは体に良い」', { w: 220, cls: 'bh-bub purple' }) +
      I('cb-conf', 32, 316, meter('confidence', 'cb-cv', '60%', 60), { w: 220 }) +
      txt('cb-mug', 290, 76, 222, '☕ <b>このマグカップの価値は？</b>', 'bh-c') +
      cbRow(0, 112, 90) + cbRow(1, 212, 15) +
      txt('cb-ill', 290, 312, 222, '（説明用の価格）', 'bh-c') +
      range(3).map(function (k) { return I('cb-h' + k, 548, 76 + k * 28, '✈ 飛行機墜落！', { w: 128, cls: 'bh-head hidden' }); }).join('') +
      I('cb-car', 686, 76, '<b>🚗 運転</b><small>ニュースにならない</small>', { w: 82, h: 52, cls: 'bh-quiet hidden' }) +
      CBB.map(function (b) { return I(b[0], b[1], 300, '', { w: 26, h: 0, cls: 'bh-bar ' + b[3] }); }).join('') +
      txt('cb-l1', 560, 306, 70, '✈ 飛行機', 'bh-c') + txt('cb-l2', 670, 306, 70, '🚗 自動車', 'bh-c') +
      txt('cb-leg', 548, 328, 228, '<i class="bh-key amber"></i>体感 <i class="bh-key blue"></i>1 マイルあたりの実際のリスク', 'bh-c hidden') +
      tip('cb-k1', 32, 350, 221, '反対側の意見を探す') +
      tip('cb-k2', 290, 350, 221, 'estimate before you look') +
      tip('cb-k3', 548, 350, 220, '実際の数字を確認する') +
      moral(398, 'バイアスは予測できる。それを補正する習慣も同じ'),
    steps: [
      { line: [0, 1, 2], say: '<b>確証バイアス</b>: Mia はすでにコーヒーが体に良いと信じています。', run: function (a) {
        a.add('cb-r1', 'bh-focus'); a.flash('cb-bel');
      }, wait: 2300 },
      { line: 3, say: '考えに<b>合う</b>ニュースは受け入れ、合わないニュースは退けます。', run: function (a) {
        on(a, 'cb-fun'); a.show(ids('cb-n', range(6)));
        var pile = 0;
        CBN.forEach(function (f, k) {
          var id = 'cb-n' + k;
          if (f) {
            a.later(400 + k * 260, function () { a.move(id, 125, 150); });
            a.later(900 + k * 260, function () { a.move(id, 125, 228); });
            a.later(1300 + k * 260, function () { a.add(id, 'hidden'); });
          } else {
            var y = 134 + 32 * pile++;
            a.later(400 + k * 260, function () { a.move(id, 228, y); a.add(id, 'bh-rej'); });
          }
        });
      }, wait: 3200 },
      { line: 4, say: '証拠は <b>3 対 3</b> で割れていたのに、確信は高まっていきます。', run: function (a) {
        setMeter(a, 'cb-cv', 92, '92%'); a.flash('cb-me');
      }, wait: 2400 },
      { line: [6, 7], say: '<b>アンカリング</b>: 先に「$90」を見ると、推測はその近くの <b>$60</b> にとどまります。', run: function (a) {
        a.rm('cb-r1', 'bh-focus'); a.add('cb-r2', 'bh-focus');
        a.show('cb-t0 cb-a0'); a.later(600, function () { cbGuess(a, 0, 60); });
      }, wait: 2600 },
      { line: [8, 9], say: '先に「$15」を見ると、<b>同じマグカップ</b>が $25 の価値にしか見えません。', run: function (a) {
        a.show('cb-t1 cb-a1'); a.later(600, function () { cbGuess(a, 1, 25); });
      }, wait: 2600 },
      { line: [11, 12], say: '<b>利用可能性</b>: 印象的な墜落ニュースで、飛行機がとても危険に<b>感じられます</b>。', run: function (a) {
        a.rm('cb-r2', 'bh-focus'); a.add('cb-r3', 'bh-focus');
        range(3).forEach(function (k) { a.later(k * 300, function () { a.show('cb-h' + k); }); });
        a.show('cb-car cb-leg');
        a.later(900, function () { cbBar(a, 0); cbBar(a, 2); });
      }, wait: 2800 },
      { line: 13, say: '1 マイルあたりでは日常の運転のほうがはるかに危険ですが、めったにニュースになりません。', run: function (a) {
        cbBar(a, 1); cbBar(a, 3);
      }, wait: 2600 },
      { line: [15, 16, 17, 18], say: '簡単な習慣が役立ちます: 反対側の意見を探す、先に見積もる、基準率を確認する。', run: function (a) {
        a.rm('cb-r3', 'bh-focus');
        ['cb-k1', 'cb-k2', 'cb-k3'].forEach(function (id, k) { a.later(k * 280, function () { a.show(id); }); });
      }, wait: 3000 },
      { say: '近道を知ることが、それに<b>気づく</b>ための第一歩です。', run: function (a) {
        a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 4. System 1 vs System 2 ======================= */
  var TS1 = ['2 + 2 = ?', '表情を読む', 'empty road'];
  var TS2 = ['17 × 24 = ?', '税務書類', 'tight parking'];
  var TSW = [
    ['ボール = 10¢ なら → バット = $1.10', ''],
    ['合計 = $1.10 + 10¢ = $1.20 ✗', 'bh-bad'],
    ['ボール = x、 バット = x + $1.00', ''],
    ['x + (x + $1.00) = $1.10', ''],
    ['2x = $0.10  →  x = 5¢ ✓', 'bh-good']
  ];
  var tsCard = function (id, y, icon, name, sub, chips, cls, effort) {
    return I(id, 20, y, '<div class="hd">' + icon + ' ' + name + '</div><div class="bh-sub">' + sub + '</div>' +
      '<div class="row">' + chips.map(function (c, k) { return '<span class="chip hidden" id="' + id + '-c' + k + '">' + c + '</span>'; }).join('') + '</div>' +
      meter('effort', id + '-e', '–', 0), { w: 280, h: 150, cls: 'card ' + cls + ' hidden' });
  };

  S.push({
    id: 'two-systems', title: 'システム 1 とシステム 2', pillar: '思考', file: 'two-systems.md',
    tag: '速く自動的な心が先に答え、遅く労力を要する心がそれを確認できます。私たちがそうさせればですが。',
    code: [
      '# Two ways of thinking (Kahneman)',
      'System 1: fast, automatic, effortless',
      '- 2 + 2, reading a face, an empty road',
      'System 2: slow, deliberate, effortful',
      '- 17 × 24, a tax form, tight parking',
      '',
      '# Bat and ball',
      '“A bat and a ball cost $1.10.',
      'The bat costs $1.00 more than the ball.',
      'How much is the ball?”',
      'Fast answer: 10¢ → total $1.20 ✗',
      'Check: x + (x + 1.00) = 1.10',
      '2x = 0.10 → x = 0.05',
      'Answer: 5¢ (bat $1.05) ✓',
      '(Over half of students at top US',
      'universities said 10¢ — Frederick 2005)',
      '',
      '# When to slow down',
      '- High stakes or hard to undo',
      '- Numbers, odds and probabilities',
      '- Unfamiliar situations',
      '- An answer that feels instantly obvious',
      '(A useful model, not two brain parts)'
    ].join('\n'),
    html: svg('') +
      tsCard('ts-s1', 54, '⚡', 'システム 1', '速い · 自動的 · 労力不要', TS1, 'amber') +
      tsCard('ts-s2', 218, '🐢', 'システム 2', '遅い · 熟慮的 · 労力が必要', TS2, 'blue') +
      I('ts-q', 320, 54, '<div class="hd">パズル</div>' +
        '<p>バットとボールは合計 <b>$1.10</b> です。</p>' +
        '<p>バットはボールより <b>$1.00 高い</b>です。</p>' +
        '<p>ボールはいくらでしょう？</p>', { w: 460, cls: 'card purple bh-q hidden' }) +
      I('ts-a1', 320, 166, '⚡ 速い答え: <b>10¢</b>', { w: 220, cls: 'bh-ans amber hidden' }) +
      I('ts-a2', 560, 166, '🐢 確認後: <b>5¢</b>', { w: 220, cls: 'bh-ans green hidden' }) +
      I('ts-w', 320, 214, '<div class="hd">システム 2 の確認</div>' +
        TSW.map(function (w, k) { return '<div class="bh-wk hidden ' + w[1] + '" id="ts-w' + k + '">' + w[0] + '</div>'; }).join(''),
        { w: 460, cls: 'card blue hidden' }) +
      I('ts-slow', 320, 214, '<div class="hd">ペースを落とすべきとき…</div><div class="row">' +
        ['high stakes', '数字と確率', 'unfamiliar', '明らかすぎると感じる'].map(function (c, k) {
          return '<span class="chip big blue hidden" id="ts-sc' + k + '">' + c + '</span>';
        }).join('') + '</div><div class="bh-cap">（2 つのシステムはモデルであり、脳の 2 つの部位ではありません）</div>',
        { w: 460, cls: 'card blue hidden' }) +
      moral(398, '直感は速い。重要度や数字が増したら確認する'),
    steps: [
      { line: [0, 1, 2], say: '<b>システム 1</b> は速く自動的です: 2 + 2、顔、誰もいない道路。', run: function (a) {
        a.show('ts-s1');
        range(3).forEach(function (k) { a.later(300 + k * 300, function () { a.show('ts-s1-c' + k); }); });
        a.later(900, function () { setMeter(a, 'ts-s1-e', 10, 'low'); });
      }, wait: 2500 },
      { line: [3, 4], say: '<b>システム 2</b> は遅く労力を要します: 17 × 24、税務書類、狭い場所での駐車。', run: function (a) {
        a.show('ts-s2');
        range(3).forEach(function (k) { a.later(400 + k * 500, function () { a.show('ts-s2-c' + k); }); });
        a.later(900, function () { setMeter(a, 'ts-s2-e', 85, 'high'); });
      }, wait: 2900 },
      { line: [6, 7, 8, 9], say: '試してみましょう: バットとボールは合計 <b>$1.10</b>、バットはボールより <b>$1.00 高い</b>。', run: function (a) {
        a.show('ts-q'); a.add('ts-q', 'glow');
      }, wait: 3000 },
      { line: 10, say: 'システム 1 は即座に <b>10¢</b> と答えます。明らかに正しく感じられます。', run: function (a) {
        a.rm('ts-q', 'glow'); a.add('ts-s1', 'glow');
        a.send('ts-s1', 'ts-a1', '10¢', '');
        a.later(500, function () { a.show('ts-a1'); });
      }, wait: 2400 },
      { line: 10, say: '確認: ボールが 10¢ ならバットは $1.10 で、合計は $1.10 ではなく <b>$1.20</b> です。', run: function (a) {
        a.rm('ts-s1', 'glow'); a.add('ts-s2', 'glow'); a.show('ts-w');
        a.later(300, function () { a.show('ts-w0'); });
        a.later(1000, function () { a.show('ts-w1'); tone(a, 'ts-a1', 'red'); a.set('ts-a1', '⚡ 速い答え: <b>10¢ ✗</b>'); a.flash('ts-a1', 'shake'); });
      }, wait: 2900 },
      { line: [11, 12], say: 'システム 2 が代数を解きます: <b>2x = $0.10</b>、つまりボールは 5¢ です。', run: function (a) {
        [2, 3, 4].forEach(function (k, i) { a.later(200 + i * 650, function () { a.show('ts-w' + k); }); });
      }, wait: 2900 },
      { line: [13, 14, 15], say: 'ボール <b>5¢</b> + バット <b>$1.05</b> = $1.10 ✓。それでも多くの人は 10¢ と答えます。', run: function (a) {
        a.send('ts-s2', 'ts-a2', '5¢', 'ok');
        a.later(500, function () { a.show('ts-a2'); a.add('ts-a2', 'glow'); });
      }, wait: 2800 },
      { line: [17, 18, 19, 20, 21, 22], say: '重要度が高いとき、数字が絡むとき、簡単すぎると感じるときはペースを落とします。', run: function (a) {
        a.rm('ts-s2 ts-a2', 'glow'); a.hide('ts-w');
        a.show('ts-slow');
        range(4).forEach(function (k) { a.later(250 + k * 250, function () { a.show('ts-sc' + k); }); });
      }, wait: 3000 },
      { say: '慣れたことはシステム 1 に任せ、重要なときは<b>システム 2 を呼び出します</b>。', run: function (a) {
        a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 5. Learning by Conditioning ======================= */
  var CDF = [3, 7, 11], CDV = [1, 7, 8];           /* rewarded presses: fixed (every 4th) vs variable */
  var cdDot = function (r, k) {
    var win = (r ? CDV : CDF).indexOf(k) >= 0;
    return I('cd-d' + r + '-' + k, 200 + k * 23, r ? 344 : 312, win ? '★' : '', { w: 18, h: 18, cls: 'bh-dot ' + (win ? 'bh-win' : '') + (r ? ' purple' : ' blue') });
  };
  var cdBar = function (a, id, h) { a.css(id, 'height', h + 'px'); a.move(id, id === 'cd-bA' ? 656 : 712, 220 - h); };
  var cdResp = function (a, html, t) { tone(a, 'cd-resp', t); a.set('cd-resp', html); };

  S.push({
    id: 'conditioning', title: '条件づけによる学習', pillar: '学習', file: 'conditioning.md',
    tag: '私たちは良いことを<b>予告する</b>ものを学び（Pavlov）、<b>報酬を得た</b>ことを繰り返します（Skinner）。',
    code: [
      '# Classical conditioning (Pavlov)',
      'Food → salivation (natural reflex)',
      '(unconditioned stimulus → response)',
      'Bell alone → nothing (neutral)',
      'Bell + food, paired many times',
      '- the bell starts to predict food',
      'Bell alone → salivation',
      '(now a conditioned response)',
      '',
      '# Operant conditioning (Skinner)',
      'Behaviour + reward → happens more',
      'Behaviour + punishment → happens less',
      '(Punishment suppresses; reward teaches)',
      '',
      '# Reinforcement schedules',
      '- Fixed: reward every 4th press',
      '- Variable: unpredictable → most persistent',
      '',
      '# Everyday',
      '- Treat when the dog sits',
      '- App streaks, likes (variable rewards)',
      '- Praise a child’s effort'
    ].join('\n'),
    html: svg(
      wire('cd-wb', 'M 88 106 L 196 122', { cls: 'bh-cw' }) +
      wire('cd-wf', 'M 88 176 L 196 146', { cls: 'bh-cw' }) +
      '<path class="bh-axis" d="M 640 220 L 768 220"/>') +
      zone('cd-rc', 20, 52, 370, 206, '古典的 · Pavlov') +
      zone('cd-ro', 410, 52, 370, 206, 'オペラント · Skinner') +
      emo('cd-bell', 40, 82, '🔔', 34) + emo('cd-food', 40, 152, '🍖', 34) +
      emo('cd-dog', 198, 90, '🐕', 64) + emo('cd-drool', 268, 136, '💧', 22, 'hidden') +
      txt('cd-pair', 34, 222, 150, '対提示: <b id="cd-pn">0</b>') +
      I('cd-resp', 190, 216, '–', { w: 186, cls: 'bh-resp gray' }) +
      I('cd-lA', 428, 90, '<b>A</b> → 🟤 エサ', { w: 118, cls: 'bh-lever green' }) +
      I('cd-lB', 428, 166, '<b>B</b> → 🔊 ブザー', { w: 118, cls: 'bh-lever red' }) +
      emo('cd-rat', 568, 122, '🐀', 34) +
      txt('cd-ct', 636, 80, 136, '押す回数 / 分', 'bh-c') +
      I('cd-bA', 656, 196, '', { w: 34, h: 24, cls: 'bh-bar green' }) +
      I('cd-bB', 712, 160, '', { w: 34, h: 60, cls: 'bh-bar red' }) +
      txt('cd-xA', 656, 226, 34, 'A', 'bh-c') + txt('cd-xB', 712, 226, 34, 'B', 'bh-c') +
      I('cd-sch', 20, 272, '<div class="hd">強化スケジュール</div>', { w: 470, h: 108, cls: 'card purple hidden' }) +
      txt('cd-s0', 34, 312, 160, '固定 · 4 回ごと', 'hidden') + txt('cd-s1', 34, 344, 160, '変動 · ランダム', 'hidden') +
      range(12).map(function (k) { return cdDot(0, k) + cdDot(1, k); }).join('') +
      I('cd-ev', 510, 272, '<div class="hd">日常の例</div>' +
        ['🐕 おすわり → おやつ', '📱 連続記録といいね（変動）', '🧒 努力をほめる'].map(function (t, k) {
          return '<div class="bh-line hidden" id="cd-e' + k + '">' + t + '</div>';
        }).join(''), { w: 270, h: 108, cls: 'card green hidden' }) +
      moral(398, '報酬を得た行動は繰り返される。だから報酬は賢く選ぶ'),
    steps: [
      { line: [0, 1, 2], say: '食べ物を見ると犬は<b>自然に</b>よだれを垂らします。学習は不要です。', run: function (a) {
        a.add('cd-ro', 'bh-dim'); a.add('cd-bell', 'bh-dim');
        a.draw('cd-wf'); a.send('cd-food', 'cd-dog', '🍖', '');
        a.later(600, function () { a.show('cd-drool'); cdResp(a, 'よだれ · 自然な反応', 'green'); });
      }, wait: 2500 },
      { line: 3, say: 'ベルだけでは、犬にとってまだ<b>何の意味もありません</b>。', run: function (a) {
        a.rm('cd-wf', 'drawn'); a.hide('cd-drool'); a.rm('cd-bell', 'bh-dim'); a.add('cd-food', 'bh-dim');
        a.draw('cd-wb'); a.flash('cd-bell', 'shake'); cdResp(a, '反応なし', 'gray');
      }, wait: 2300 },
      { line: [4, 5], say: 'ベルを鳴らしてからエサを与えます。<b>何度も繰り返します</b>。', run: function (a) {
        a.rm('cd-food', 'bh-dim'); a.draw('cd-wf'); cdResp(a, '学習中…', 'amber');
        range(10).forEach(function (k) {
          a.later(k * 230, function () { a.set('cd-pn', String(k + 1)); if (k % 3 === 0) { a.flash('cd-bell', 'shake'); a.send('cd-food', 'cd-dog', '🍖', ''); } });
        });
        a.show('cd-drool');
      }, wait: 3200 },
      { line: [6, 7], say: '今では<b>ベルだけで</b>よだれが出ます。条件反応です。', run: function (a) {
        a.rm('cd-wf', 'drawn'); a.add('cd-food', 'bh-dim'); a.hide('cd-drool');
        a.flash('cd-bell', 'shake');
        a.later(500, function () { a.show('cd-drool'); a.flash('cd-drool'); cdResp(a, 'ベルでよだれ！', 'purple'); });
      }, wait: 2800 },
      { line: [9, 10], say: '<b>オペラント</b>: <b>報酬</b>が続く行動は、より頻繁に起こります。', run: function (a) {
        a.rm('cd-ro', 'bh-dim'); a.add('cd-rc', 'bh-dim');
        a.move('cd-rat', 556, 84);
        [0, 1, 2].forEach(function (i) {
          a.later(300 + i * 600, function () { a.flash('cd-lA'); a.send('cd-lA', 'cd-rat', '🟤', 'ok'); cdBar(a, 'cd-bA', [48, 72, 100][i]); });
        });
      }, wait: 2900 },
      { line: [11, 12], say: '不快なことが続く行動は、起こる頻度が<b>減ります</b>。', run: function (a) {
        a.move('cd-rat', 556, 160);
        a.later(400, function () { a.flash('cd-lB', 'shake'); a.send('cd-lB', 'cd-rat', '🔊', 'bad'); });
        a.later(900, function () { cdBar(a, 'cd-bB', 12); a.move('cd-rat', 568, 122); });
      }, wait: 2700 },
      { line: [14, 15, 16], say: '<b>予測できない</b>タイミングで来る報酬は、行動を最も長く続けさせます。', run: function (a) {
        a.rm('cd-rc', 'bh-dim'); a.show('cd-sch cd-s0 cd-s1');
        range(12).forEach(function (k) { a.later(k * 140, function () { a.add('cd-d0-' + k + ' cd-d1-' + k, 'bh-lit'); }); });
      }, wait: 3200 },
      { line: [18, 19, 20, 21], say: '日常: おすわりした犬へのおやつ、アプリの連続記録といいね、努力へのほめ言葉。', run: function (a) {
        a.show('cd-ev');
        range(3).forEach(function (k) { a.later(250 + k * 350, function () { a.show('cd-e' + k); }); });
      }, wait: 3000 },
      { say: '身の回りの報酬に気づきましょう。そして<b>自分が</b>与えている報酬にも。', run: function (a) {
        a.show('moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 6. Social Influence ======================= */
  var SIP = 5;                                       /* the real participant's seat */
  var siX = function (k) { return 206 + k * 38; };
  var siPaper = '<svg viewBox="0 0 156 140" width="156" height="140" aria-hidden="true">' +
    '<text x="78" y="16" text-anchor="middle">X と同じなのは？</text>' +
    '<path class="bh-sep" d="M 48 30 L 48 116"/>' +
    '<path class="bh-ln" d="M 22 46 L 22 110"/>' +
    '<path class="bh-ln" d="M 74 66 L 74 110"/>' +
    '<path id="si-lB" class="bh-ln" d="M 102 46 L 102 110"/>' +
    '<path class="bh-ln" d="M 130 26 L 130 110"/>' +
    [['X', 22], ['A', 74], ['B', 102], ['C', 130]].map(function (l) { return '<text x="' + l[1] + '" y="130" text-anchor="middle">' + l[0] + '</text>'; }).join('') +
    '</svg>';
  var siSay = function (a, k, txt2, t) { tone(a, 'si-q' + k, t); a.show('si-q' + k); a.set('si-q' + k, txt2); };

  S.push({
    id: 'social-influence', title: '社会的影響', pillar: '社会', file: 'social.md',
    tag: '他人は私たちの言動を静かに導いています。その仕組みを知れば、いつ従うかを選べます。',
    code: [
      '# Conformity (Asch, 1950s)',
      'Which line matches X? Clearly B.',
      'Actors in the group all answer “A”.',
      '- About 1/3 of answers went along',
      '- One ally → conformity fell to ~5%',
      '(1950s US students; varies by culture)',
      '',
      '# Social proof',
      '- A busy place “must be good”',
      '# Authority',
      '- Titles and uniforms raise compliance',
      '(Milgram’s studies; methods debated)',
      '# Bystander effect',
      '- Alone: 85% helped; 4 others: 31%',
      '(Darley & Latané 1968. CCTV study, 2019:',
      'someone helped in ~9 of 10 conflicts)',
      '',
      '# Ways to resist',
      '- Find one ally, or be one',
      '- Ask why the crowd is there',
      '- Ask: is this expert right here?',
      '- Point at one person: “You, call for help”'
    ].join('\n'),
    html: svg('') +
      zone('si-r1', 20, 52, 460, 200, '同調 · Asch') +
      zone('si-r2', 496, 52, 284, 200, '社会的証明') +
      zone('si-r3', 20, 264, 460, 120, '傍観者効果') +
      zone('si-r4', 496, 264, 284, 120, '権威') +
      I('si-card', 34, 80, siPaper, { w: 156, h: 140, cls: 'bh-paper' }) +
      range(7).map(function (k) {
        return person('si-p' + k, siX(k), 150, 26, k === SIP ? 'blue' : 'gray') +
          bubble('si-q' + k, siX(k) - 3, 116, 32, 'A', 'gray hidden');
      }).join('') +
      txt('si-you', siX(SIP) - 8, 194, 42, 'you', 'bh-c bh-strong blue') +
      txt('si-stat', 206, 220, 260, '', 'hidden') +
      tip('si-t1', 206, 216, 256, '味方を 1 人見つける、または味方になる') +
      I('si-shA', 510, 82, '<b>🍝 Luigi’s</b><small>外に行列</small>', { w: 124, h: 58, cls: 'bh-shop green dim' }) +
      I('si-shB', 646, 82, '<b>🍜 Mei’s</b><small>がら空き</small>', { w: 124, h: 58, cls: 'bh-shop gray dim' }) +
      range(4).map(function (k) { return person('si-c' + k, 516 + k * 24, 150, 20, 'gray hidden'); }).join('') +
      person('si-nw', 700, 150, 20, 'blue hidden') +
      txt('si-spl', 510, 196, 260, '「混んでいる → きっとおいしい」', 'bh-c hidden') +
      tip('si-t2', 512, 218, 254, 'なぜ混んでいるのかを問う') +
      person('si-boss', 514, 296, 30, 'purple dim') +
      bubble('si-ord', 556, 290, 112, '「今すぐやりなさい」', 'purple hidden') +
      range(3).map(function (k) { return person('si-f' + k, 690 + k * 28, 304, 22, 'gray dim'); }).join('') +
      txt('si-aul', 510, 354, 256, '肩書きと制服 → 服従', 'bh-c hidden') +
      tip('si-t4', 512, 348, 254, 'この専門家はこの場面で正しいか？') +
      person('si-v', 46, 300, 26, 'red bh-lie dim') +
      person('si-y0', 100, 296, 22, 'gray hidden') +
      range(4).map(function (k) { return person('si-y' + (k + 1), 130 + k * 26, 296, 22, 'gray hidden'); }).join('') +
      I('si-br0', 254, 300, '<span>1 人</span><span class="bh-track"><i id="si-bv0" style="width:0%"></i></span><b id="si-bn0">–</b>', { w: 216, cls: 'bh-hrow green hidden' }) +
      I('si-br1', 254, 326, '<span>+4 人</span><span class="bh-track"><i id="si-bv1" style="width:0%"></i></span><b id="si-bn1">–</b>', { w: 216, cls: 'bh-hrow red hidden' }) +
      tip('si-t3', 34, 352, 436, '1 人を指さす:「あなた、助けを呼んで！」') +
      moral(398, '集団は行動を形作る。1 つのはっきりした声が結果を変えられる'),
    steps: [
      { line: [0, 1], say: '<b>Asch</b>: X と同じ線はどれ？ 簡単です。<b>B</b> です。', run: function (a) {
        a.add('si-r1', 'bh-focus'); a.add('si-lB', 'bh-ok');
      }, wait: 2400 },
      { line: 2, say: 'しかし、あなたの前の 5 人が全員、落ち着いて自信満々に <b>A</b> と答えます。', run: function (a) {
        range(5).forEach(function (k) { a.later(k * 330, function () { siSay(a, k, 'A', 'amber'); }); });
      }, wait: 2900 },
      { line: 3, say: '多くの人が従います。回答の約 <b>3 分の 1</b> が誤った集団に合わせていました。', run: function (a) {
        siSay(a, SIP, 'A…', 'amber'); a.flash('si-p' + SIP, 'shake');
        a.show('si-stat'); a.set('si-stat', '約 <b>3 回に 1 回</b>の回答で同調');
      }, wait: 2700 },
      { line: [4, 5], say: '正しい答えを言う<b>味方が 1 人</b>いるだけで、同調は大きく減ります。', run: function (a) {
        tone(a, 'si-p1', 'green'); siSay(a, 1, 'B', 'green');
        a.later(600, function () { siSay(a, SIP, 'B', 'green'); });
        a.set('si-stat', '味方が 1 人: 約 <b>5%</b> が同調');
      }, wait: 2800 },
      { line: [7, 8], say: '<b>社会的証明</b>: 混んでいるレストランは良く見えるので、私たちも行列に並びます。', run: function (a) {
        a.rm('si-r1', 'bh-focus'); a.add('si-r2', 'bh-focus'); a.rm('si-shA si-shB', 'dim');
        range(4).forEach(function (k) { a.later(k * 150, function () { a.show('si-c' + k); }); });
        a.show('si-nw'); a.later(800, function () { a.move('si-nw', 614, 150); a.show('si-spl'); });
      }, wait: 2800 },
      { line: [9, 10, 11], say: '<b>権威</b>: 制服や肩書きがあると、人は従いやすくなります。', run: function (a) {
        a.rm('si-r2', 'bh-focus'); a.add('si-r4', 'bh-focus'); a.rm('si-boss', 'dim'); a.show('si-ord');
        range(3).forEach(function (k) {
          a.later(400 + k * 250, function () { a.send('si-ord', 'si-f' + k, '', 'bh-dotp'); });
          a.later(900 + k * 250, function () { a.rm('si-f' + k, 'dim'); tone(a, 'si-f' + k, 'amber'); });
        });
        a.show('si-aul');
      }, wait: 2900 },
      { line: [12, 13, 14, 15], say: '<b>傍観者効果</b>: 周りに人が多いほど、一人ひとりの責任感が薄れます。', run: function (a) {
        a.rm('si-r4', 'bh-focus'); a.add('si-r3', 'bh-focus'); a.rm('si-v', 'dim'); a.show('si-y0 si-br0');
        a.later(400, function () { a.css('si-bv0', 'width', '85%'); a.set('si-bn0', '85%'); });
        a.later(1300, function () {
          range(4).forEach(function (k) { a.spawn('si-y' + (k + 1), [140 + k * 26, 450]); });
          a.show('si-br1'); a.css('si-bv1', 'width', '31%'); a.set('si-bn1', '31%');
        });
      }, wait: 3400 },
      { line: [17, 18, 19, 20, 21], say: '抵抗する: 味方を見つける、理由を問う、肩書きを疑う、そして<b>1 人</b>の助け手を指名します。', run: function (a) {
        a.rm('si-r3', 'bh-focus'); a.hide('si-stat si-aul');
        ['si-t1', 'si-t2', 'si-t4', 'si-t3'].forEach(function (id, k) { a.later(k * 280, function () { a.show(id); }); });
      }, wait: 3200 },
      { say: '影響を理解すれば、いつ従い、いつ率いるかを<b>選べます</b>。', run: function (a) {
        a.show('moral');
      }, wait: 3400 }
    ]
  });

  window.BEHAV_SCENES = S;
})();
