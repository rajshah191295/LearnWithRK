/* Public Speaking track: Intermediate lessons (level 'mid'): pace, pause and emphasis; rehearsing without a
 * script; handling questions. Stage is 800 x 450 px. NOTES panel lines are looked up by fixed keys (N.at).
 * Every step paints its full end state (K.paint), so a deep link lands on the same picture as playback.
 * Every class and id starts with pbs (CSS: intermediate.css; shared kit in core.css).
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  /* fmt('{0} of {1}', a, b): whole sentences stay one string, so they translate as one */
  var fmt = function (s) { var g = arguments; return s.replace(/\{(\d)\}/g, function (m, i) { return g[+i + 1]; }); };
  var notes = function (name, rows) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var j = keys.indexOf(arguments[k]);
          if (j < 0 || !arguments[k]) throw new Error(name + ': note key not found: ' + arguments[k]);
          out.push(j);
        }
        return out;
      }
    };
  };
  /* kit('pbs1a-'): it() places an item (hidden at first) and remembers its id; paint(a, 'x y') shows exactly x and y */
  var kit = function (pre) {
    var ids = [];
    var P = function (s) { return s.split(' ').filter(Boolean).map(function (x) { return pre + x; }); };
    return {
      it: function (id, x, y, html, o) { o = o || {}; ids.push(pre + id); o.cls = (o.cls || '') + ' hidden'; return I(pre + id, x, y, html, o); },
      P: function (s) { return P(s).join(' '); },
      paint: function (a, shown) {
        var on = P(shown);
        var off = ids.filter(function (id) { return on.indexOf(id) < 0; });
        if (off.length) a.hide(off.join(' '));
        if (on.length) a.show(on.join(' '));
      }
    };
  };
  var moralHtml = function (text) { return '<span>' + text + '</span>'; };
  /* a small person: body, head, eyes and three mouths (ok / happy / sad) */
  var FIG = '<svg class="pbs-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="pbs-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/><circle class="pbs-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="pbs-eye" cx="27" cy="18.5" r="1.8"/><circle class="pbs-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="pbs-mo pbs-mo-ok" d="M27 26.5 L37 26.5"/><path class="pbs-mo pbs-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="pbs-mo pbs-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var figHtml = function (name, role) { return FIG + '<b>' + name + '</b><small>' + role + '</small>'; };
  var mood = function (a, id, m) { a.rm(id, 'pbs-hap pbs-sad'); if (m) a.add(id, 'pbs-' + m); };

  var S = [];

  /* ======================= 1. Your Voice: Pace, Pause, Emphasis ======================= */
  (function () {
    var K = kit('pbs2a-'), it = K.it;
    var N = notes('voice-pace', [
      ['h', '# 声：ペース、間、強調'],
      ['h1', '意味を運ぶのは言葉だけでなく声'],
      ['', ''],
      ['pa', '# ペース'],
      ['pa1', '- 緊張すると急いでしまう'],
      ['pa2', '- 1 分あたり約 130〜150 語を目安に'],
      ['', ''],
      ['pu', '# 間'],
      ['pu1', '- 重要な一文の前後で間をとる'],
      ['pu2', '- 間は聞き手より自分に長く感じられる'],
      ['pu3', '- 「えー」を無音の間に置き換える'],
      ['', ''],
      ['em', '# 強調'],
      ['em1', '- 意味を運ぶ語を強める'],
      ['em2', '- 同じ文でも、強調が変われば意味が変わる'],
      ['', ''],
      ['vo', '# 声量と音程'],
      ['vo1', '- 前列ではなく最後列に向けて話す'],
      ['vo2', '- 言い切る文の最後は音程を下げる'],
      ['', ''],
      ['tk', '# まとめ'],
      ['tk1', '- ゆっくり話し、意図して間をとり、要の語を強める']
    ]);
    var WORDS = 630, SLOT = 300, RUSH = 180, PLAN = 140, PAUSES = 15, PAUSE_S = 2, BAR_S = 10;
    var secs = function (wpm) { return WORDS / wpm * 60; };
    var T_RUSH = secs(RUSH), T_PLAN = secs(PLAN), T_FULL = T_PLAN + PAUSES * PAUSE_S, NB = SLOT / BAR_S;
    var GAPS = [8, 17, 25];   // bars that become pauses (3 bars x 10 s = the 15 pauses of 2 s)
    if (T_RUSH !== 210 || T_PLAN !== 270 || T_FULL !== SLOT || NB !== 30 || GAPS.length * BAR_S !== PAUSES * PAUSE_S) throw new Error('voice-pace: data drifted');
    var H = [22, 34, 28, 40, 18, 30, 38, 26, 20, 36, 30, 24, 42, 28, 18, 32, 36, 22, 30, 40, 26, 34, 20, 38, 28, 24, 36, 30, 22, 32];
    var bars = '';
    for (var b = 0; b < NB; b++) bars += '<i id="pbs2a-b' + b + '" style="--h:' + H[b] + 'px"></i>';
    var WORDS_EM = ['私たちが', '待ち時間を', '半分にしました。'];   // stressed chunks: 0 (who) and 2 (how much)
    var html =
      it('ttl', 20, 10, fmt('Kenji · 5 分のプロジェクト報告 · {0} 語', WORDS), { cls: 'pbs-lab' }) +
      it('wv', 20, 34, '<div class="hd">時間ごとの声 · 1 本 = 10 秒</div><div class="pbs2a-wave">' + bars + '</div>' +
        '<div class="pbs2a-axis"><span>0</span><span>' + fmt('{0} s', SLOT / 2) + '</span><span>' + fmt('{0} s', SLOT) + '</span></div>', { w: 760, cls: 'card gray' }) +
      it('pm', 20, 170, '<div class="hd">ペース</div><div class="pbs2a-big"><b id="pbs2a-wpm">0</b> 語 / 分</div>' +
        '<div class="pbs2a-gauge"><span class="pbs2a-zone"></span><em id="pbs2a-ndl"></em></div>' +
        '<div class="pbs2a-ticks"><span>100</span><span>130–150</span><span>200</span></div>', { w: 240, cls: 'card blue' }) +
      it('tm', 20, 300, '', { w: 240, cls: 'pbs-box gray' }) +
      it('fl', 280, 170, '<div class="hd">つなぎ言葉 → 間</div><div class="pbs2a-say" id="pbs2a-say"></div>', { w: 500, cls: 'card amber' }) +
      it('em', 280, 170, '<div class="hd">同じ言葉、違う強調</div><div class="pbs2a-words">' +
        WORDS_EM.map(function (w, i) { return '<span id="pbs2a-w' + i + '">' + w + '</span>'; }).join(' ') + '</div>' +
        '<div class="pbs-cap" id="pbs2a-mean"></div>', { w: 500, cls: 'card purple' }) +
      it('vo', 280, 300, '<div class="hd">声量：誰まで聞こえる？</div><div class="pbs2a-room"><i class="pbs2a-me"></i>' +
        '<span class="pbs2a-arc a1"></span><span class="pbs2a-arc a2"></span><span class="pbs2a-arc a3"></span>' +
        '<b class="r1">1 列目</b><b class="r2">4 列目</b><b class="r3">8 列目</b></div>', { w: 500, cls: 'card green' }) +
      it('pt', 280, 300, '<div class="hd">言い切る文の最後の音程</div>' +
        '<div class="pbs-row bad"><span>↗「…半分に？」</span><b>自信なさげ</b></div>' +
        '<div class="pbs-row good"><span>↘「…半分に。」</span><b>確かに聞こえる</b></div>', { w: 500, cls: 'card blue' }) +
      I('pbs2a-moral', 0, 398, moralHtml('ゆっくり話し、意図して間をとり、要の語を強めよう'), { w: 800, cls: 'moral hidden' });
    var allBars = function () { var o = []; for (var k = 0; k < NB; k++) o.push('pbs2a-b' + k); return o.join(' '); };
    /* wave(a, n, gaps): first n bars are speech, the bars in gaps are silent pauses */
    var wave = function (a, n, gaps) {
      a.rm(allBars(), 'pbs2a-on pbs2a-gap pbs2a-fast');
      for (var k = 0; k < n; k++) a.add('pbs2a-b' + k, gaps && gaps.indexOf(k) >= 0 ? 'pbs2a-gap' : 'pbs2a-on');
    };
    var pace = function (a, wpm) {
      a.text('pbs2a-wpm', String(wpm));
      a.css('pbs2a-ndl', 'left', wpm ? Math.round((wpm - 100) / 100 * 100) + '%' : '0%');
      tone(a, 'pbs2a-pm', wpm > 150 ? 'red' : wpm ? 'green' : 'blue');
    };
    var time = function (a, s, t) {
      a.text('pbs2a-tm', s === SLOT ? fmt('話した時間：{1} 秒中 <b>{0} 秒</b> ✓', s, SLOT) :
        s ? fmt('話した時間：{1} 秒中 <b>{0} 秒</b> · {2} 秒早い', s, SLOT, SLOT - s) : fmt('枠：<b>{0} 秒</b>', SLOT));
      tone(a, 'pbs2a-tm', t);
    };
    var stress = function (a, k, mean) {
      WORDS_EM.forEach(function (w, i) { a[i === k ? 'add' : 'rm']('pbs2a-w' + i, 'pbs2a-hit'); });
      a.text('pbs2a-mean', mean);
    };
    var UM = 'それで、<s>えー</s>パイロットが<s>えー</s>終わって、<s>あの</s>待ち時間が減りました。';
    var PAUSED = 'それで、<i>‖</i>パイロットが終わりました。<i>‖</i>そして待ち時間が減りました。';
    S.push({
      level: 'mid', id: 'voice-pace', title: '声：ペース、間、強調', pillar: '声', file: 'voice-pace.md',
      tag: 'どう言うかで、どう聞こえるかが変わります。安定した<b>ペース</b>、計画した<b>間</b>、要の語への正しい<b>強調</b>です。',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h', 'h1'), say: fmt('Kenji の枠は {0} 分、報告は {1} 語です。1 本のバーが彼の声の 10 秒分を表します。', SLOT / 60, WORDS), run: function (a) {
          K.paint(a, 'ttl wv pm tm'); wave(a, 0); pace(a, 0); time(a, 0, 'gray');
        }, wait: 3600 },
        { line: N.at('pa', 'pa1'), say: fmt('緊張して、<b>1 分 {0} 語</b>で駆け抜けます。{1} 秒で終わって {2} 秒早く、会場の半分は大事な数字を聞き逃しました。', RUSH, T_RUSH, SLOT - T_RUSH), run: function (a) {
          K.paint(a, 'ttl wv pm tm'); wave(a, T_RUSH / BAR_S); a.add(allBars(), 'pbs2a-fast'); pace(a, RUSH); time(a, T_RUSH, 'red');
        }, wait: 4200 },
        { line: N.at('pa2'), say: fmt('<b>1 分 {0} 語</b>に落とします。ついていきやすいペースです。同じ言葉で {1} 秒かかります。', PLAN, T_PLAN), run: function (a) {
          K.paint(a, 'ttl wv pm tm'); wave(a, T_PLAN / BAR_S); pace(a, PLAN); time(a, T_PLAN, 'amber');
        }, wait: 3800 },
        { line: N.at('pu', 'pu1', 'pu2'), say: fmt('さらに、重要な一文の前後に {1} 秒の<b>間を {0} 回</b>計画します。{2} 秒増えて、ちょうど枠いっぱいになります。', PAUSES, PAUSE_S, PAUSES * PAUSE_S), run: function (a) {
          K.paint(a, 'ttl wv pm tm'); wave(a, NB, GAPS); pace(a, PLAN); time(a, T_FULL, 'green');
        }, wait: 4200 },
        { line: N.at('pu3'), say: '「えー」「あの」は<b>無音の間</b>に変わります。会場には、短い沈黙は自信に、つなぎ言葉は不安に聞こえます。', run: function (a) {
          K.paint(a, 'ttl wv pm tm fl'); wave(a, NB, GAPS); pace(a, PLAN); time(a, T_FULL, 'green');
          a.text('pbs2a-say', UM); a.later(1300, function () { a.set('pbs2a-say', PAUSED); });
        }, wait: 4200 },
        { line: N.at('em', 'em1'), say: '強調で意味が変わります。「<b>私たちが</b>待ち時間を半分にしました」は、ほかの誰かではなく私たちのチームがやった、という意味です。', run: function (a) {
          K.paint(a, 'ttl wv pm tm em'); wave(a, NB, GAPS); pace(a, PLAN); time(a, T_FULL, 'green');
          stress(a, 0, '→ <b>誰が</b>やったか：私たちのチーム');
        }, wait: 4000 },
        { line: N.at('em2'), say: '「<b>半分</b>」を強めると、同じ文が成果の大きさの話になります。<b>あなたの</b>メッセージを運ぶ語を選びましょう。', run: function (a) {
          K.paint(a, 'ttl wv pm tm em'); wave(a, NB, GAPS); pace(a, PLAN); time(a, T_FULL, 'green');
          stress(a, 2, '→ <b>どれだけ</b>：成果の大きさ');
        }, wait: 4000 },
        { line: N.at('vo', 'vo1'), say: '彼は 1 列目ではなく<b>最後列</b>に向けて話します。8 列目に聞こえれば、全員に聞こえます。', run: function (a) {
          K.paint(a, 'ttl wv pm tm em vo'); wave(a, NB, GAPS); pace(a, PLAN); time(a, T_FULL, 'green');
          stress(a, 2, '→ <b>どれだけ</b>：成果の大きさ'); a.flash('pbs2a-vo');
        }, wait: 3800 },
        { line: N.at('vo2'), say: '最後に音程が上がると、事実が質問に聞こえます。彼は最後で音程を<b>下げ</b>、成果を確かなものとして伝えます。', run: function (a) {
          K.paint(a, 'ttl wv pm tm em pt'); wave(a, NB, GAPS); pace(a, PLAN); time(a, T_FULL, 'green');
          stress(a, 2, '→ <b>どれだけ</b>：成果の大きさ');
        }, wait: 4000 },
        { line: N.at('tk', 'tk1'), say: '同じ言葉でも、声がよくなりました。ゆっくり話し、<b>意図して間をとり</b>、大事な語を強めましょう。', run: function (a) {
          K.paint(a, 'ttl wv pm tm em pt moral'); wave(a, NB, GAPS); pace(a, PLAN); time(a, T_FULL, 'green');
          stress(a, 2, '→ <b>どれだけ</b>：成果の大きさ');
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 2. Rehearsing Without a Script ======================= */
  (function () {
    var K = kit('pbs2b-'), it = K.it;
    var N = notes('rehearse', [
      ['h', '# 原稿なしでリハーサル'],
      ['h1', '本番と同じように声に出して練習する'],
      ['', ''],
      ['me', '# 一字一句は覚えない'],
      ['me1', '- 1 語忘れただけで止まってしまう'],
      ['me2', '- 最初と最後の 30 秒は暗記する'],
      ['me3', '- 中盤はキーワードカードで'],
      ['', ''],
      ['la', '# リハーサルのはしご'],
      ['la1', '- 1. 机で話の流れを口に出す'],
      ['la2', '- 2. 立って声に出し、タイマーで計る'],
      ['la3', '- 3. 録画して 1 回見る'],
      ['la4', '- 4. 正直な聞き手 1 人に聞いてもらう'],
      ['', ''],
      ['fx', '# タイマーで直す'],
      ['fx1', '- 長すぎる？ 速く話さず、内容を削る'],
      ['fx2', '- 枠より少し短く終える'],
      ['', ''],
      ['tk', '# まとめ'],
      ['tk1', '- 声に出し、時間を計り、聞き手の前で練習する']
    ]);
    var SLOT = 360;
    var RUNS = [470, 405, 372, 352];
    var CUTS = [65, 33, 20];   // what each round of fixes removed (seconds)
    var ok = RUNS.every(function (r, i) { return !i || RUNS[i - 1] - r === CUTS[i - 1]; });
    if (!ok || RUNS[3] >= SLOT || SLOT - RUNS[3] !== 8 || RUNS[0] - RUNS[3] !== 118) throw new Error('rehearse: data drifted');
    var mmss = function (s) { return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); };
    var SC = 300 / 500;   // px per second on the bars
    var LAD = ['1 · 机で流れを口に出す', '2 · 声に出し、立って、タイマー', '3 · 録画して 1 回見る', '4 · 正直な聞き手 1 人'];
    var rows = RUNS.map(function (r, i) {
      return '<div class="pbs2b-run" id="pbs2b-r' + i + '"><span>' + LAD[i] + '</span><i><em class="' + (r > SLOT ? 'red' : 'green') + '" style="width:' + Math.round(r * SC) + 'px"></em></i><b>' + mmss(r) + '</b></div>';
    }).join('');
    var lines = '';
    for (var l = 0; l < 10; l++) lines += '<i id="pbs2b-l' + l + '" style="width:' + [92, 80, 96, 70, 88, 94, 76, 90, 84, 66][l] + '%"></i>';
    var html =
      it('scr', 20, 40, '<div class="hd">原稿 · 2 ページ</div><div class="pbs2b-lines">' + lines + '</div>', { w: 210, cls: 'card gray' }) +
      it('frz', 140, 120, '…次は何だっけ？', { w: 140, cls: 'pbs-bub pbs-bl red' }) +
      it('kw', 20, 262, '<div class="hd">キーワードカード</div><div class="pbs2b-kw"><span>1 · 待ち時間</span><span>2 · パイロット</span><span>3 · 来月</span></div>', { w: 210, cls: 'card green' }) +
      it('ch', 260, 40, '<div class="hd">' + fmt('各回の時間と {0} 分の枠', SLOT / 60) + '</div><div class="pbs2b-runs">' + rows +
        '<span class="pbs2b-goal" style="left:calc(170px + ' + Math.round(SLOT * SC) + 'px)"></span></div>', { w: 520, cls: 'card blue' }) +
      it('fix', 260, 236, '', { w: 520, cls: 'pbs-box amber' }) +
      it('lis', 600, 300, figHtml('Tomo', '聞き手'), { w: 64, cls: 'pbs-fig purple' }) +
      it('lq', 430, 296, 'SLA ってどういう意味？', { w: 160, cls: 'pbs-bub pbs-br purple' }) +
      it('sum', 260, 300, '', { w: 320, cls: 'pbs-box green' }) +
      I('pbs2b-moral', 0, 398, moralHtml('声に出し、時間を計り、聞き手の前で練習しよう'), { w: 800, cls: 'moral hidden' });
    var runs = function (a, n) { for (var k = 0; k < RUNS.length; k++) a[k < n ? 'rm' : 'add']('pbs2b-r' + k, 'pbs-dim'); };
    var lineState = function (a, mode) {
      for (var k = 0; k < 10; k++) {
        a.rm('pbs2b-l' + k, 'pbs2b-hot pbs2b-lost pbs2b-mid');
        if (mode === 'freeze' && k === 5) a.add('pbs2b-l' + k, 'pbs2b-lost');
        if (mode === 'ends') a.add('pbs2b-l' + k, k < 2 || k > 7 ? 'pbs2b-hot' : 'pbs2b-mid');
      }
    };
    var fix = function (a, html, t) { a.text('pbs2b-fix', html); tone(a, 'pbs2b-fix', t); };
    S.push({
      level: 'mid', id: 'rehearse', title: '原稿なしでリハーサル', pillar: '練習', file: 'rehearse.md',
      tag: '<b>冒頭と締め</b>は暗記し、中盤はキーワードで。タイマーを使って<b>リハーサルのはしご</b>を上りましょう。',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h', 'h1'), say: fmt('Mika は業界の勉強会で <b>{0} 分</b>の枠をもらいました。2 ページの原稿を全部書いています。', SLOT / 60), run: function (a) {
          K.paint(a, 'scr ch'); lineState(a, ''); runs(a, 0);
        }, wait: 3400 },
        { line: N.at('me', 'me1'), say: '彼女は原稿を<b>一字一句</b>覚えようとします。6 行目で 1 語が抜けると、そこから先が全部止まってしまいます。', run: function (a) {
          K.paint(a, 'scr ch frz'); lineState(a, 'freeze'); runs(a, 0);
        }, wait: 3800 },
        { line: N.at('me2', 'me3'), say: '新しい計画：緊張が最も強い<b>最初と最後の 30 秒</b>は暗記。中盤は 3 つの<b>キーワード</b>にします。', run: function (a) {
          K.paint(a, 'scr ch kw'); lineState(a, 'ends'); runs(a, 0);
        }, wait: 4000 },
        { line: N.at('la', 'la1'), say: fmt('1 段目：机で流れを口に出します。所要時間は <b>{0}</b>、{1}:00 の枠を大きく超えています。', mmss(RUNS[0]), SLOT / 60), run: function (a) {
          K.paint(a, 'scr ch kw fix'); lineState(a, 'ends'); runs(a, 1);
          fix(a, fmt('1 回目：<b>{0} 秒オーバー</b>。最初の通しはいつも長くなります。', RUNS[0] - SLOT), 'red');
        }, wait: 3800 },
        { line: N.at('la2', 'fx', 'fx1'), say: fmt('2 段目：立って声に出し、タイマーで計ります。速く話すのではなく、歴史の部分を<b>削ります</b>：{0}。', mmss(RUNS[1])), run: function (a) {
          K.paint(a, 'scr ch kw fix'); lineState(a, 'ends'); runs(a, 2);
          fix(a, fmt('速くせず削る：歴史の部分 <b>−{0} 秒</b>', CUTS[0]), 'amber');
        }, wait: 4000 },
        { line: N.at('la3'), say: fmt('3 段目：スマートフォンで録画して 1 回見ます。2 回繰り返していた例を外します：{0}。', mmss(RUNS[2])), run: function (a) {
          K.paint(a, 'scr ch kw fix'); lineState(a, 'ends'); runs(a, 3);
          fix(a, fmt('動画で気づいた：繰り返しの例 <b>−{0} 秒</b>', CUTS[1]), 'amber');
        }, wait: 4000 },
        { line: N.at('la4'), say: fmt('4 段目：正直な聞き手 1 人。Tomo が「SLA」の意味を聞いたので、説明の一文を加えます。最終回：<b>{0}</b>。', mmss(RUNS[3])), run: function (a) {
          K.paint(a, 'scr ch kw fix lis lq'); lineState(a, 'ends'); runs(a, 4);
          fix(a, fmt('締めを引き締め、つなぎ言葉を減らす <b>−{0} 秒</b>', CUTS[2]), 'green');
        }, wait: 4200 },
        { line: N.at('fx2'), say: fmt('{0} から {1} へ：<b>{2} 秒</b>短くなり、枠より <b>{3} 秒短い</b>。この余裕が、出だしの遅れや笑いを吸収します。', mmss(RUNS[0]), mmss(RUNS[3]), RUNS[0] - RUNS[3], SLOT - RUNS[3]), run: function (a) {
          K.paint(a, 'scr ch kw sum lis'); lineState(a, 'ends'); runs(a, 4);
          a.text('pbs2b-sum', fmt('{0} → {1} · 枠より <b>{2} 秒短い</b> ✓', mmss(RUNS[0]), mmss(RUNS[3]), SLOT - RUNS[3]));
        }, wait: 4200 },
        { line: N.at('tk', 'tk1'), say: '一字一句の原稿なし、時間を計った 4 回のリハーサル、正直な聞き手 1 人。<b>本番と同じやり方で練習しましょう。</b>', run: function (a) {
          K.paint(a, 'scr ch kw sum lis moral'); lineState(a, 'ends'); runs(a, 4);
          a.text('pbs2b-sum', fmt('{0} → {1} · 枠より <b>{2} 秒短い</b> ✓', mmss(RUNS[0]), mmss(RUNS[3]), SLOT - RUNS[3]));
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 3. Handling Questions ======================= */
  (function () {
    var K = kit('pbs2c-'), it = K.it;
    var N = notes('handle-qa', [
      ['h', '# 質問に答える'],
      ['h1', 'Q&A も話の一部。だから計画する'],
      ['', ''],
      ['bf', '# 話の前に'],
      ['bf1', '- 最も恐れている質問を 10 個書き出す'],
      ['bf2', '- それぞれに短い答えを用意する'],
      ['', ''],
      ['an', '# 4 ステップの答え方'],
      ['an1', '- 1. 最後まで聞き、さえぎらない'],
      ['an2', '- 2. 会場全体に聞こえるよう言い直す'],
      ['an3', '- 3. 短く答える：要点と理由 1 つ'],
      ['an4', '- 4. 確認：「お答えになっていますか？」'],
      ['', ''],
      ['hd', '# 難しいケース'],
      ['hd1', '- わからない？ そう言い、いつ返事するか伝える'],
      ['hd2', '- 攻撃的な口調？ 口調ではなく論点に答える'],
      ['hd3', '- 長い話？ お礼を言い、質問を見つける'],
      ['', ''],
      ['cl', '# 最後の質問のあと'],
      ['cl1', '- Q&A ではなく、重要なメッセージで終える'],
      ['', ''],
      ['tk', '# まとめ'],
      ['tk1', '- 聞く、言い直す、短く答える、強く締める']
    ]);
    var PREP = 10, COST = 1.2, SAVE = 0.4, SETUP = 0.48;          // ¥M: yearly cost, yearly saving, one-off setup
    var PAYBACK = Math.round(SETUP / SAVE * 12);                    // months
    var Q = [
      { who: '小野さん · 経理', q: 'で、費用はいくらかかるの？', re: 'ご質問は、年間の費用はいくらか、ですね。',
        ans: fmt('年 ¥{0}M で、今のツールより ¥{1}M 安くなります。内訳は配布資料にあります。', COST.toFixed(1), SAVE.toFixed(1)), list: true },
      { who: '佐藤さん · IT', q: '大阪倉庫のシステムとはつながりますか？', re: '大阪のシステムについてのご質問ですね。',
        ans: 'まだわかりません。ベンダーに確認して、金曜までにメールします。', list: true },
      { who: '森さん · 営業', q: 'これもまたお金の無駄じゃないの？', re: 'ご懸念は、投資を回収できるかどうかですね。',
        ans: fmt('初期費用 ¥{0}M は約 {1} か月で回収できます。', SETUP.toFixed(2), PAYBACK), list: true },
      { who: '工藤さん · サポート', q: '2019 年にもツールを試して、そのときのレポートが…（2 分後）', re: 'ありがとうございます。つまり、古いレポートは残せるか、ですね？',
        ans: 'はい。切り替え後 1 年間は閲覧できます。', list: false }
    ];
    var ON_LIST = Q.filter(function (x) { return x.list; }).length;
    if (PAYBACK !== 14 || ON_LIST !== 3 || Q.length !== 4 || SAVE >= COST) throw new Error('handle-qa: data drifted');
    var STEPS4 = ['聞く', '言い直す', '答える', '確認'];
    var html =
      it('spk', 40, 176, figHtml('Daichi', '話し手'), { w: 64, cls: 'pbs-fig blue' }) +
      it('prep', 20, 20, '<div class="hd">' + fmt('恐れている質問 {0} 個', PREP) + '</div>' +
        '<div class="pbs2c-li">✓ 費用はいくら？</div><div class="pbs2c-li">✓ 今のシステムで使える？</div>' +
        '<div class="pbs2c-li">✓ なぜ今？</div><div class="pbs2c-li pbs2c-more">' + fmt('+ ほか {0} 個、それぞれ短い答え付き', PREP - 3) + '</div>', { w: 230, cls: 'card gray' }) +
      STEPS4.map(function (s, k) { return it('p' + k, 280 + k * 126, 20, (k + 1) + ' · ' + s, { w: 116, cls: 'pbs2c-step' }); }).join('') +
      it('q', 280, 70, '<div class="hd" id="pbs2c-who"></div><div class="pbs2c-q" id="pbs2c-qt"></div>', { w: 500, cls: 'card amber' }) +
      it('re', 280, 160, '', { w: 500, cls: 'pbs-box purple' }) +
      it('ans', 280, 212, '', { w: 500, cls: 'card green' }) +
      it('chk', 600, 300, '「お答えになっていますか？」', { w: 180, cls: 'pbs-bub pbs-br blue' }) +
      it('tal', 280, 300, '', { w: 300, cls: 'pbs-box gray' }) +
      it('end', 130, 300, '最後のひと言：<b>「今日、パイロットを承認してください。」</b>', { w: 140, cls: 'pbs-box green' }) +
      I('pbs2c-moral', 0, 398, moralHtml('聞く、言い直す、短く答える、強く締める'), { w: 800, cls: 'moral hidden' });
    var lit = function (a, n) { for (var k = 0; k < 4; k++) { a.rm('pbs2c-p' + k, 'pbs2c-on pbs2c-done'); if (k < n - 1) a.add('pbs2c-p' + k, 'pbs2c-done'); if (k === n - 1) a.add('pbs2c-p' + k, 'pbs2c-on'); } };
    var ask = function (a, i) { a.text('pbs2c-who', Q[i].who); a.text('pbs2c-qt', '“' + Q[i].q + '”'); };
    var tally = function (a, n) {
      var on = Q.slice(0, n).filter(function (x) { return x.list; }).length;
      a.text('pbs2c-tal', fmt('質問：<b>{0}</b> · 準備リストにあった：<b>{1}</b>', n, on));
    };
    S.push({
      level: 'mid', id: 'handle-qa', title: '質問に答える', pillar: 'Q&A', file: 'handle-qa.md',
      tag: '恐れている質問に備え、<b>4 ステップ</b>で答え、わからないときや口調がきついときも落ち着いて対応します。',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h', 'h1'), say: 'Daichi は管理職に新しい予約ツールを提案します。決定の多くは Q&A で決まるので、話そのものと同じように<b>計画します</b>。', run: function (a) {
          K.paint(a, 'spk'); lit(a, 0); mood(a, 'pbs2c-spk', null);
        }, wait: 3600 },
        { line: N.at('bf', 'bf1', 'bf2'), say: fmt('最も恐れている<b>質問を {0} 個</b>書き出し、それぞれに 2 文の答えを用意します。', PREP), run: function (a) {
          K.paint(a, 'spk prep'); lit(a, 0); a.flash('pbs2c-prep');
        }, wait: 3600 },
        { line: N.at('an', 'an1'), say: '最初の質問は経理から。話の行き先がわかっていても、口を挟まずに<b>最後まで聞きます</b>。', run: function (a) {
          K.paint(a, 'spk prep p0 p1 p2 p3 q tal'); lit(a, 1); ask(a, 0); tally(a, 1);
        }, wait: 3800 },
        { line: N.at('an2'), say: '<b>言い直す</b>と、最後列にも質問が届き、理解できたか確認でき、考える時間が 3 秒できます。', run: function (a) {
          K.paint(a, 'spk prep p0 p1 p2 p3 q re tal'); lit(a, 2); ask(a, 0); a.text('pbs2c-re', Q[0].re); tally(a, 1);
        }, wait: 3800 },
        { line: N.at('an3', 'an4'), say: '要点と理由 1 つで<b>短く</b>答え、質問した人に確認します。', run: function (a) {
          K.paint(a, 'spk prep p0 p1 p2 p3 q re ans chk tal'); lit(a, 4); ask(a, 0); a.text('pbs2c-re', Q[0].re); a.text('pbs2c-ans', Q[0].ans); tally(a, 1);
        }, wait: 4000 },
        { line: N.at('hd', 'hd1'), say: 'IT の質問の答えはわかりません。推測すれば信頼を失うので、<b>そう伝え</b>、期日を約束します。', run: function (a) {
          K.paint(a, 'spk prep p0 p1 p2 p3 q re ans tal'); lit(a, 3); ask(a, 1); a.text('pbs2c-re', Q[1].re); a.text('pbs2c-ans', Q[1].ans); tally(a, 2);
        }, wait: 4000 },
        { line: N.at('hd2'), say: '営業からきつい質問。口調は気にせず、その下にある<b>本当の論点</b>に答えます。投資は回収できるのか、です。', run: function (a) {
          K.paint(a, 'spk prep p0 p1 p2 p3 q re ans tal'); lit(a, 3); ask(a, 2); a.text('pbs2c-re', Q[2].re); a.text('pbs2c-ans', Q[2].ans); tally(a, 3);
        }, wait: 4000 },
        { line: N.at('hd3'), say: '質問の見えない長い話。お礼を言い、その中にある<b>質問を丁寧に見つけます</b>。', run: function (a) {
          K.paint(a, 'spk prep p0 p1 p2 p3 q re ans tal'); lit(a, 3); ask(a, 3); a.text('pbs2c-re', Q[3].re); a.text('pbs2c-ans', Q[3].ans); tally(a, 4);
        }, wait: 4000 },
        { line: N.at('cl', 'cl1'), say: fmt('{1} 個の質問のうち {0} 個は準備リストにありました。「では、ほかに質問は？」ではなく、<b>重要なメッセージ</b>で終えます。', ON_LIST, Q.length), run: function (a) {
          K.paint(a, 'spk prep tal end'); lit(a, 0); tally(a, 4); mood(a, 'pbs2c-spk', 'hap'); a.flash('pbs2c-end');
        }, wait: 4000 },
        { line: N.at('tk', 'tk1'), say: '難しい質問に備え、<b>聞く、言い直す、短く答える、確認する</b>。そしてメッセージで締めましょう。', run: function (a) {
          K.paint(a, 'spk prep tal end p0 p1 p2 p3 moral'); lit(a, 5); tally(a, 4); mood(a, 'pbs2c-spk', 'hap');
        }, wait: 3600 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'voice-pace': {
      facts: [
        ['話す速さ', '1 分あたりの語数（wpm）。プレゼンでは約 130〜150 を勧めるトレーナーが多く、複雑な内容ではもっと遅く'],
        ['計画した間', '重要な一文の前後に意図してとる沈黙。会場に考える時間を与える'],
        ['つなぎ言葉（フィラー）', '「えー」「あの」「なんか」「その」：少しなら普通だが、多いと自信がなく聞こえる'],
        ['強調（ストレス）', '1 語を大きく、長く、または高く言い、それが意味を運ぶことを示す'],
        ['下降イントネーション', '言い切る文の最後で音程が下がること。上がると質問のように聞こえることがある']
      ],
      pitfalls: [
        '内容を削らず、多すぎる内容を枠に詰めるために早口になる。',
        'すべての語を強調して、何も目立たなくなる。',
        '重要な一文の前後ではなく、適当な場所（句の途中）で間をとる。',
        '1 列目に合わせた声量で、後ろの人を失う。'
      ],
      uses: [
        '話の時間を計算する：リハーサルの前に語数を数え、話す速さで割る。',
        'キーワードカードに、間（‖）と強調する語（下線）を書き込む。',
        '通話ではもう少しゆっくり：音声の圧縮と遅れで、早口はさらに聞き取りにくくなる。'
      ],
      interview: [
        { q: '話すのが速すぎるかどうか、どうやってわかりますか？', a: 'リハーサルの時間を計り、語数を分で割ります。約 160 wpm を超えたら内容を削って間を計画し、聞き手に数字を追えたか聞きます。' },
        { q: 'つなぎ言葉をなくすには？', a: '通しを録音してつなぎ言葉を数え、1 つずつ短い無音の間に置き換える練習をします。特に、つなぎ言葉が集まりやすい話の切り替わりで。' }
      ]
    },
    'rehearse': {
      facts: [
        ['キーワードカード', '各セクションを思い出すきっかけになる 3〜6 語を書いたカード。話すのは自分の言葉'],
        ['リハーサルのはしご', '流れの確認 → 声に出して時間を計る → 録画 → 聞き手の前で'],
        ['時間を計った通し', 'ストップウォッチを使った通し。長さを知る唯一の確かな方法'],
        ['余裕（バッファー）', '枠より少し短く終えると、出だしの遅れ、笑い、質問に対応できる'],
        ['暗記した冒頭と締め', '冒頭と締めを暗記する。緊張は始まりがピークで、終わりは着地させる必要があるから']
      ],
      pitfalls: [
        '頭の中で黙ってリハーサルする：声に出すより必ず速くなる。',
        '一字一句覚えて、1 語忘れたときに固まる。',
        'セクションを削らず、早口で収めようとする。',
        '自分の声を一度も聞かない：1 回の録画で、誰も教えてくれない癖がわかる。'
      ],
      uses: [
        '顧客デモの前：時間を計った通しを 2 回、顧客役の同僚の前で 1 回。',
        'カンファレンス講演の前：会場か同じ機材での本番どおりのリハーサル。',
        '面接の前：最も聞かれそうな 5 つの質問への答えを声に出して練習する。'
      ],
      interview: [
        { q: '大事なプレゼンの準備はどうしますか？', a: '原稿ではなくキーワードを書き、冒頭と締めを暗記し、時間を計った声出しの通しを少なくとも 2 回、さらに同僚の前で 1 回行います。少し時間内に収まるまで内容を削ります。' },
        { q: 'リハーサルが 2 分オーバーしました。どうしますか？', a: '速さではなく、セクションか例をまるごと削ります。メインメッセージを最も支える部分を残し、詳細は配布資料か Q&A に回します。' }
      ]
    },
    'handle-qa': {
      facts: [
        ['言い直す', '自分の言葉で質問を繰り返す：全員に聞こえ、理解を確認でき、時間を稼げる'],
        ['短い答え', '要点に理由か数字を 1 つ。もっと知りたければ詳細を補う'],
        ['「わかりません」', '正直で問題ない。どう、いつ調べるかを添えれば'],
        ['ブリッジ', '攻撃的な質問や脱線した質問から、答えられる論点へ移る'],
        ['最後のひと言', 'Q&A のあと、重要なメッセージをもう一度言い、それで話を終える']
      ],
      pitfalls: [
        '質問がわかったつもりでさえぎる。',
        '攻撃的な口調に、防御的な口調で返す。',
        'わからないのに推測し、あとで間違いが判明する。',
        '長い答えで、ほかの質問の時間を食う。'
      ],
      uses: [
        '運営委員会や予算会議。決定の多くが Q&A で起きる。',
        '就職面接：同じ 4 ステップがすべての質問に使える。',
        '社員からの厳しい質問があるタウンホールや全社集会。'
      ],
      interview: [
        { q: '上の立場の管理職から、答えられない質問をされました。どうしますか？', a: 'わからないと言い、わかっていることを説明し、具体的なフォローを約束します。誰に、いつまでに聞くか。そして実際に送ります。' },
        { q: '大勢の前での攻撃的な質問にどう対応しますか？', a: '落ち着いて、中立的に言い直して本当の懸念を見つけ、その懸念に事実で答えます。議論になりそうなら、終わってから 1 対 1 で続けることを提案します。' }
      ]
    }
  });
})();
