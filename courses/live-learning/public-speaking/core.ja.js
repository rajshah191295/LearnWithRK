/* Public Speaking track: Foundations lessons (level 'core'): why nerves happen, shaping a talk for the ear,
 * stance, gestures and eye contact. Stage is 800 x 450 px. The right panel is a NOTES panel; each step
 * highlights its note lines, looked up by a fixed key with N.at('key') (it throws if a key is missing,
 * so notes and steps cannot drift apart, and the keys survive translation).
 * Every step paints its full end state (K.paint shows exactly the listed items; a jump replays the steps),
 * so a deep link lands on the same picture as playback. Every class and id starts with pbs (CSS: core.css).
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

  /* ======================= 1. Why Nerves Happen ======================= */
  (function () {
    var K = kit('pbs1a-'), it = K.it;
    var N = notes('stage-nerves', [
      ['h', '# 緊張はなぜ起きるか'],
      ['h1', '体は人前で話すことを脅威として扱う'],
      ['', ''],
      ['st', '# ストレス反応'],
      ['st1', '- 心拍と呼吸が速くなる'],
      ['st2', '- アドレナリン：手の震え、口の渇き'],
      ['st3', '- 始まりの頃がピークで、その後下がる'],
      ['', ''],
      ['sp', '# スポットライト効果'],
      ['sp1', '- 細かいところまで見られている気がする'],
      ['sp2', '- 会場が気づくことは思うよりずっと少ない'],
      ['', ''],
      ['ca', '# 体を落ち着かせる'],
      ['ca1', '- ボックス呼吸：吸う 4、止める 4、吐く 4、止める 4'],
      ['ca2', '- 前に出る前にゆっくり呼吸する'],
      ['', ''],
      ['re', '# とらえ直す'],
      ['re1', '- 「落ち着け」ではなく「ワクワクしている」と言う'],
      ['re2', '- 同じエネルギーを話に向ける'],
      ['', ''],
      ['tk', '# まとめ'],
      ['tk1', '- 緊張はエネルギー。闘わずに使う']
    ]);
    /* Aiko's watch (fictional): minutes from the start of the talk, heart rate in bpm */
    var T = [-2, -1, 0, 1, 2, 3, 4, 5];
    var HR1 = [78, 84, 118, 112, 98, 90, 86, 84];   // first talk
    var HR2 = [76, 74, 104, 100, 92, 87, 84, 82];   // next talk, after box breathing
    var peak = function (h) { return Math.max.apply(null, h); };
    var ROOM = 10, GUESS = 8, REAL = 1, BOX = [4, 4, 4, 4], ROUNDS = 3;
    var ROUND_S = BOX.reduce(function (s, v) { return s + v; }, 0), BREATHE_S = ROUND_S * ROUNDS;
    if (peak(HR1) !== 118 || HR1.indexOf(118) !== 2 || peak(HR2) !== 104 || HR1[7] !== 84 || ROUND_S !== 16 || BREATHE_S !== 48 ||
      GUESS > ROOM || REAL >= GUESS) throw new Error('stage-nerves: data drifted');
    var px = function (t) { return 40 + (t + 2) * 64; }, py = function (h) { return Math.round(150 - (h - 60) * 1.6); };
    var path = function (h, upto) {
      return h.slice(0, upto).map(function (v, i) { return (i ? 'L' : 'M') + px(T[i]) + ' ' + py(v); }).join(' ');
    };
    var chart = '<svg class="pbs1a-svg" viewBox="0 0 500 175" aria-hidden="true">' +
      '<path class="pbs1a-ax" d="M40 20 L40 150 L490 150"/>' +
      '<path class="pbs1a-zero" d="M' + px(0) + ' 20 L' + px(0) + ' 150"/>' +
      [60, 90, 120].map(function (v) { return '<text class="pbs1a-yl" x="34" y="' + (py(v) + 4) + '">' + v + '</text>'; }).join('') +
      T.map(function (t) { return '<text class="pbs1a-xl" x="' + px(t) + '" y="166">' + t + '</text>'; }).join('') +
      '<text class="pbs1a-note" x="' + (px(0) + 6) + '" y="144">話し始め</text>' +
      '<path id="pbs1a-l0" class="pbs1a-ln pbs1a-red" pathLength="1" d="' + path(HR1, 3) + '"/>' +
      '<path id="pbs1a-l1" class="pbs1a-ln pbs1a-red" pathLength="1" d="' + path(HR1, 8) + '"/>' +
      '<path id="pbs1a-l2" class="pbs1a-ln pbs1a-green" pathLength="1" d="' + path(HR2, 8) + '"/></svg>';
    var dots = '';
    for (var d = 0; d < ROOM; d++) dots += '<i class="pbs1a-dot" id="pbs1a-d' + d + '"></i>';
    var html =
      it('spk', 60, 112, figHtml('Aiko', '話し手'), { w: 64, cls: 'pbs-fig blue' }) +
      it('th', 140, 40, '手が震えているのを全員に見られている。', { w: 170, cls: 'pbs-bub pbs-bl red' }) +
      it('hr', 20, 220, '<div class="hd">Aiko の腕時計</div><div class="pbs1a-big"><b id="pbs1a-bpm">78</b> bpm</div>', { w: 150, cls: 'card gray' }) +
      it('sym', 20, 320, '<span class="chip red">速い鼓動</span> <span class="chip red">手の震え</span> <span class="chip red">口の渇き</span>', { w: 210, cls: 'pbs-chips' }) +
      it('ch', 250, 16, '<div class="hd">心拍数（bpm）· 開始からの分</div>' + chart, { w: 530, cls: 'card gray' }) +
      it('pk', 262 + px(0) + 12, 66, fmt('ピーク {0}', peak(HR1)), { cls: 'pbs-tag red' }) +
      it('pk2', 262 + px(2) + 20, 112, fmt('次の発表：ピーク {0}', peak(HR2)), { cls: 'pbs-tag green' }) +
      it('aud', 250, 250, '<div class="hd">手の震えに気づいた人は？</div><div class="pbs1a-dots">' + dots + '</div>' +
        '<div class="pbs-cap" id="pbs1a-cap"></div>', { w: 260, cls: 'card amber' }) +
      it('br', 530, 250, '<div class="hd">ボックス呼吸</div><div class="pbs1a-breath"><i class="pbs1a-ball"></i>' +
        '<div class="pbs1a-bt">' + fmt('吸う {0} · 止める {1} · 吐く {2} · 止める {3}', BOX[0], BOX[1], BOX[2], BOX[3]) + '</div></div>' +
        '<div class="pbs-cap">' + fmt('1 回 = {0} 秒 · {1} 回 = {2} 秒', ROUND_S, ROUNDS, BREATHE_S) + '</div>', { w: 250, cls: 'card blue' }) +
      it('rf', 250, 250, '<div class="hd">自分にかける言葉</div>' +
        '<div class="pbs-row bad"><span>✗「落ち着け」</span><b>エネルギーと闘う</b></div>' +
        '<div class="pbs-row good"><span>✓「ワクワクしている」</span><b>エネルギーを使う</b></div>', { w: 260, cls: 'card purple' }) +
      I('pbs1a-moral', 0, 398, moralHtml('緊張はエネルギー。闘わずに使おう'), { w: 800, cls: 'moral hidden' });
    var dotIds = function (from, to) { var o = []; for (var k = from; k < to; k++) o.push('pbs1a-d' + k); return o.join(' '); };
    var setDots = function (a, n, cls) {
      a.rm(dotIds(0, ROOM), 'pbs1a-on pbs1a-guess');
      if (n) a.add(dotIds(0, n), cls);
    };
    var lines = function (a, l0, l1, l2) {
      a[l0 ? 'add' : 'rm']('pbs1a-l0', 'drawn'); a[l1 ? 'add' : 'rm']('pbs1a-l1', 'drawn'); a[l2 ? 'add' : 'rm']('pbs1a-l2', 'drawn');
    };
    S.push({
      level: 'core', id: 'stage-nerves', title: '緊張はなぜ起きるか', pillar: '緊張', file: 'stage-nerves.md',
      tag: '緊張は体の<b>ストレス反応</b>です。始まりがピークで、会場は恐れているほど気づかず、ゆっくりした呼吸が助けになります。',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h', 'h1'), say: 'Aiko は金曜のチームミーティングで初めて発表します。順番を待つ間、腕時計は <b>78 bpm</b> を示しています。', run: function (a) {
          K.paint(a, 'spk hr ch'); a.text('pbs1a-bpm', String(HR1[0])); lines(a, 0, 0, 0); mood(a, 'pbs1a-spk', null);
        }, wait: 3400 },
        { line: N.at('st', 'st1', 'st2'), say: fmt('前に歩み出ると、心拍は <b>{0} bpm</b> に跳ね上がります。アドレナリンで手が震え、口が渇きます。体が脅威に備えているのです。', HR1[2]), run: function (a) {
          K.paint(a, 'spk hr ch sym'); a.set('pbs1a-bpm', String(HR1[2])); lines(a, 1, 0, 0); mood(a, 'pbs1a-spk', 'sad');
        }, wait: 4000 },
        { line: N.at('st3'), say: fmt('この高まりは<b>始まりの頃がピーク</b>で、その後は自然に下がります。5 分後には {0} → {1} bpm。最初の 1 分がいちばんつらいのです。', HR1[2], HR1[7]), run: function (a) {
          K.paint(a, 'spk hr ch sym pk'); a.set('pbs1a-bpm', String(HR1[7])); lines(a, 1, 1, 0); mood(a, 'pbs1a-spk', null);
        }, wait: 4000 },
        { line: N.at('sp', 'sp1'), say: fmt('Aiko は手の震えを全員に見られていると確信しています。気づいた人は <b>{1} 人中 {0} 人</b>だと推測します。', GUESS, ROOM), run: function (a) {
          K.paint(a, 'spk hr ch pk th aud'); lines(a, 1, 1, 0); mood(a, 'pbs1a-spk', 'sad');
          setDots(a, GUESS, 'pbs1a-guess'); a.text('pbs1a-cap', fmt('本人の推測：{1} 人中 {0} 人', GUESS, ROOM));
        }, wait: 3600 },
        { line: N.at('sp2'), say: fmt('でもフィードバック用紙の結果は違いました。触れたのは <b>{1} 人中 {0} 人</b>だけ。これが<b>スポットライト効果</b>です。人は他人の注目を過大評価します。', REAL, ROOM), run: function (a) {
          K.paint(a, 'spk hr ch pk aud'); lines(a, 1, 1, 0); mood(a, 'pbs1a-spk', null);
          setDots(a, REAL, 'pbs1a-on'); a.set('pbs1a-cap', fmt('推測：{0} · 実際：{2} 人中 <b>{1}</b> 人', GUESS, REAL, ROOM));
        }, wait: 4200 },
        { line: N.at('ca', 'ca1'), say: fmt('体を落ち着かせるため、<b>ボックス呼吸</b>を覚えます。4 で吸い、4 止め、4 で吐き、4 止める。1 回は {0} 秒です。', ROUND_S), run: function (a) {
          K.paint(a, 'spk hr ch pk aud br'); lines(a, 1, 1, 0); setDots(a, REAL, 'pbs1a-on');
          a.text('pbs1a-cap', fmt('推測：{0} · 実際：{2} 人中 <b>{1}</b> 人', GUESS, REAL, ROOM));
        }, wait: 4000 },
        { line: N.at('ca2'), say: fmt('次の発表の前に {0} 回、<b>{1} 秒</b>呼吸します。ピークは {3} ではなく <b>{2} bpm</b>。緊張はなくならず、小さくなっただけです。', ROUNDS, BREATHE_S, peak(HR2), peak(HR1)), run: function (a) {
          K.paint(a, 'spk hr ch pk pk2 br'); lines(a, 1, 1, 1); a.set('pbs1a-bpm', String(peak(HR2))); mood(a, 'pbs1a-spk', 'hap');
        }, wait: 4400 },
        { line: N.at('re', 're1', 're2'), say: '高鳴る心臓は、ワクワクしているときと同じ感覚です。「落ち着け」の代わりに<b>「ワクワクしている」</b>と言い、そのエネルギーを話に向けます。', run: function (a) {
          K.paint(a, 'spk hr ch pk pk2 br rf'); lines(a, 1, 1, 1); mood(a, 'pbs1a-spk', 'hap'); a.flash('pbs1a-rf');
        }, wait: 4000 },
        { line: N.at('tk', 'tk1'), say: '緊張は普通のことで、始まりを過ぎれば薄れ、会場は恐れているほど見ていません。<b>エネルギーは使いましょう</b>。闘わないことです。', run: function (a) {
          K.paint(a, 'spk hr ch pk pk2 br rf moral'); lines(a, 1, 1, 1); mood(a, 'pbs1a-spk', 'hap');
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 2. Shaping a Talk for the Ear ======================= */
  (function () {
    var K = kit('pbs1b-'), it = K.it;
    var N = notes('spoken-shape', [
      ['h', '# 耳で聞く話の組み立て'],
      ['h1', '聞き手は読み返せない。だから道案内をする'],
      ['', ''],
      ['op', '# 始め：フック、それから地図'],
      ['op1', '- フック：質問、意外な事実、ストーリー'],
      ['op2', '- 地図：「3 つの習慣と、試してほしいこと 1 つ」'],
      ['', ''],
      ['bd', '# 本題：道しるべ付きの 3 つの要点'],
      ['bd1', '- 要点が 3 つなら覚えやすい'],
      ['bd2', '- 曲がり角ごとに道しるべ：「習慣その 2…」'],
      ['bd3', '- 次へ進む前に 1 行のおさらい'],
      ['', ''],
      ['cl', '# 締め：着地させる'],
      ['cl1', '- 3 つの要点をひと息でおさらい'],
      ['cl2', '- 今日できる次の一歩を 1 つ'],
      ['cl3', '- 最後の一文は意図して。「以上です」で終わらない'],
      ['', ''],
      ['tk', '# まとめ'],
      ['tk1', '- フック、地図、道しるべ、おさらい：構成を声に出して言う']
    ]);
    /* quick poll after each version: how many of the 3 habits could each of 10 colleagues name? (fictional) */
    var V1 = [1, 2, 1, 0, 2, 1, 1, 2, 1, 1], V2 = [3, 3, 2, 3, 2, 3, 3, 2, 3, 2], PTS = 3;
    var avg = function (v) { return v.reduce(function (s, x) { return s + x; }, 0) / v.length; };
    var A1 = avg(V1), A2 = avg(V2), pc = function (x) { return Math.round(x / PTS * 100); };
    if (A1 !== 1.2 || A2 !== 2.6 || pc(A1) !== 40 || pc(A2) !== 87) throw new Error('spoken-shape: data drifted');
    var SX = [60, 230, 400, 570, 740];   // stops on the road: hook, habit 1-3, close
    var html =
      it('ttl', 20, 10, 'Ren · チームミーティングで 5 分 · 「ファイルを守ろう」', { cls: 'pbs-lab' }) +
      it('road', 20, 74, '', { w: 760, h: 34, cls: 'pbs1b-road' }) +
      SX.map(function (x, k) { return it('st' + k, x - 11, 80, '', { w: 22, h: 22, cls: 'pbs1b-stop' }); }).join('') +
      it('walk', SX[0] - 9, 50, '', { w: 18, h: 18, cls: 'pbs1b-walk' }) +
      it('fog', 120, 64, 'この話、どこへ向かってる？', { w: 560, h: 54, cls: 'pbs1b-fog' }) +
      ['地図', '習慣その 1', '習慣その 2', '習慣その 3', 'まとめると'].map(function (t, k) {
        return it('sg' + k, k ? SX[k] - 100 : SX[0] + 16, 40, t, { cls: 'pbs1b-sign' });
      }).join('') +
      [1, 2].map(function (k) { return it('rc' + k, (SX[k] + SX[k + 1]) / 2 - 34, 114, 'おさらい ✓', { w: 68, cls: 'pbs1b-rc' }); }).join('') +
      it('c0', 20, 146, '<div class="hd">フック</div>「今年ファイルをなくした人、手を挙げて」' +
        '<div class="pbs1b-map" id="pbs1b-map">地図：3 つの習慣と、試してほしいこと 1 つ</div>', { w: 150, cls: 'card amber' }) +
      it('c1', 185, 146, '<div class="hd">習慣 1</div>毎日、自動でバックアップ', { w: 140, cls: 'card blue' }) +
      it('c2', 340, 146, '<div class="hd">習慣 2</div>大事なファイルは版を残す', { w: 140, cls: 'card blue' }) +
      it('c3', 495, 146, '<div class="hd">習慣 3</div>コピーではなくリンクで共有', { w: 140, cls: 'card blue' }) +
      it('c4', 650, 146, '<div class="hd">締め</div>3 つの習慣をおさらい<div class="pbs1b-map">今日やる：自動バックアップをオン</div>', { w: 130, cls: 'card green' }) +
      it('poll', 20, 292, '<div class="hd">話のあと会場が挙げられた習慣の数</div>' +
        '<div class="pbs-bar"><span>1 回目</span><i><em id="pbs1b-b1" class="red"></em></i><b>' + fmt('{1} つ中 {0}', A1.toFixed(1), PTS) + '</b></div>' +
        '<div class="pbs-bar" id="pbs1b-r2"><span>地図あり</span><i><em id="pbs1b-b2" class="green"></em></i><b>' + fmt('{1} つ中 {0}', A2.toFixed(1), PTS) + '</b></div>',
        { w: 380, cls: 'card gray' }) +
      it('last', 420, 292, '<div class="hd">最後の一文</div>' +
        '<div class="pbs-row bad"><span>✗</span><b>「えーと…まあ、以上です。」</b></div>' +
        '<div class="pbs-row good"><span>✓</span><b>「3 つの習慣、週 5 分で、もうファイルはなくさない。」</b></div>', { w: 360, cls: 'card purple' }) +
      I('pbs1b-moral', 0, 398, moralHtml('構成を声に出して言おう：フック、地図、道しるべ、おさらい'), { w: 800, cls: 'moral hidden' });
    var STOPS = 'road st0 st1 st2 st3 st4 walk';
    var walkTo = function (a, k) { a.move('pbs1b-walk', SX[k] - 9, 50); };
    var bars = function (a, n) {
      a.css('pbs1b-b1', 'width', pc(A1) + '%'); a.css('pbs1b-b2', 'width', n > 1 ? pc(A2) + '%' : '0%');
      a[n > 1 ? 'rm' : 'add']('pbs1b-r2', 'pbs-dim');
    };
    var stops = function (a, lit) { for (var k = 0; k < 5; k++) tone(a, 'pbs1b-st' + k, k < lit ? (k === 0 ? 'amber' : k === 4 ? 'green' : 'blue') : null); };
    S.push({
      level: 'core', id: 'spoken-shape', title: '耳で聞く話の組み立て', pillar: '構成', file: 'spoken-shape.md',
      tag: '聞き手は読み返せません。だから話す内容には、文章には要らない<b>地図</b>、<b>道しるべ</b>、<b>おさらい</b>が必要です。',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h'), say: 'Ren はチームミーティングで、ファイルを守る方法について <b>5 分</b>話します。話を、会場が彼と一緒に歩く道だと考えてみましょう。', run: function (a) {
          K.paint(a, 'ttl ' + STOPS); walkTo(a, 0); stops(a, 0); a.rm('pbs1b-map', 'pbs-dim');
        }, wait: 3600 },
        { line: N.at('h1'), say: fmt('1 回目は地図も道しるべもありません。読み手ならページを戻れますが、聞き手は戻れません。話のあと、会場が挙げられた習慣は <b>{1} つ中 {0}</b> でした。', A1.toFixed(1), PTS), run: function (a) {
          K.paint(a, 'ttl fog poll ' + STOPS); walkTo(a, 2); stops(a, 0); bars(a, 1);
        }, wait: 4200 },
        { line: N.at('op', 'op1'), say: '2 回目。<b>フック</b>で始めます。「今年ファイルをなくした人、手を挙げて」。半分が手を挙げ、自分ごとになります。', run: function (a) {
          K.paint(a, 'ttl c0 ' + STOPS); walkTo(a, 0); stops(a, 1); a.add('pbs1b-map', 'pbs-dim');
        }, wait: 4000 },
        { line: N.at('op2'), say: '次に<b>地図</b>：「3 つの習慣と、試してほしいこと 1 つ」。会場は道筋と長さがわかります。', run: function (a) {
          K.paint(a, 'ttl c0 sg0 ' + STOPS); walkTo(a, 0); stops(a, 1); a.rm('pbs1b-map', 'pbs-dim'); a.flash('pbs1b-sg0');
        }, wait: 3800 },
        { line: N.at('bd', 'bd1'), say: '<b>要点は 3 つ</b>：毎日バックアップ、版を残す、コピーではなくリンクで共有。3 つなら覚えやすいのです。', run: function (a) {
          K.paint(a, 'ttl c0 c1 c2 c3 sg0 ' + STOPS); walkTo(a, 1); stops(a, 4); a.rm('pbs1b-map', 'pbs-dim');
        }, wait: 3800 },
        { line: N.at('bd2'), say: '曲がり角ごとに、言葉で<b>道しるべ</b>を立てます。「習慣その 2…」。聞き手は道のどこにいるかが常にわかります。', run: function (a) {
          K.paint(a, 'ttl c0 c1 c2 c3 sg0 sg1 sg2 sg3 ' + STOPS); walkTo(a, 2); stops(a, 4); a.rm('pbs1b-map', 'pbs-dim');
        }, wait: 3800 },
        { line: N.at('bd3'), say: '曲がる前に<b>1 行のおさらい</b>。「まず、毎日バックアップ。次は版です」。話し言葉は書き言葉より繰り返しが必要です。', run: function (a) {
          K.paint(a, 'ttl c0 c1 c2 c3 sg0 sg1 sg2 sg3 rc1 rc2 ' + STOPS); walkTo(a, 3); stops(a, 4); a.rm('pbs1b-map', 'pbs-dim');
        }, wait: 4000 },
        { line: N.at('cl', 'cl1', 'cl2'), say: '<b>締め</b>では 3 つの習慣をひと息でおさらいし、今日できる<b>次の一歩</b>を 1 つ示します。自動バックアップをオンにすることです。', run: function (a) {
          K.paint(a, 'ttl c0 c1 c2 c3 c4 sg0 sg1 sg2 sg3 sg4 rc1 rc2 ' + STOPS); walkTo(a, 4); stops(a, 5); a.rm('pbs1b-map', 'pbs-dim');
        }, wait: 4000 },
        { line: N.at('cl3'), say: fmt('最後は「以上です」ではなく、準備した一文で終えます。このあとのアンケートでは、覚えていた習慣は <b>{1} つ中 {0}</b>、前回の {2} から増えました。', A2.toFixed(1), PTS, A1.toFixed(1)), run: function (a) {
          K.paint(a, 'ttl c0 c1 c2 c3 c4 sg0 sg1 sg2 sg3 sg4 rc1 rc2 poll last ' + STOPS); walkTo(a, 4); stops(a, 5); bars(a, 2); a.rm('pbs1b-map', 'pbs-dim');
        }, wait: 4400 },
        { line: N.at('tk', 'tk1'), say: '内容は同じで、形がよくなりました。ステージでは<b>構成を声に出して言いましょう</b>。フック、地図、道しるべ、おさらいです。', run: function (a) {
          K.paint(a, 'ttl c0 c1 c2 c3 c4 sg0 sg1 sg2 sg3 sg4 rc1 rc2 poll last moral ' + STOPS); walkTo(a, 4); stops(a, 5); bars(a, 2); a.rm('pbs1b-map', 'pbs-dim');
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 3. Stance, Gestures and Eye Contact ======================= */
  (function () {
    var K = kit('pbs1c-'), it = K.it;
    var N = notes('body-eyes', [
      ['h', '# 立ち方、ジェスチャー、アイコンタクト'],
      ['h1', '人は言葉より先に体を読む'],
      ['', ''],
      ['st', '# 立ち方'],
      ['st1', '- 揺れや行ったり来たりは目を奪う'],
      ['st2', '- 足は腰幅、体重は均等に'],
      ['', ''],
      ['ge', '# ジェスチャー'],
      ['ge1', '- 手は腰と肩の間、見える位置に'],
      ['ge2', '- 言葉と合わせる：「3 つ」= 指 3 本'],
      ['ge3', '- 合間は手を体の横で休める'],
      ['', ''],
      ['ey', '# アイコンタクト'],
      ['ey1', '- 1 つの考えを 1 人に、そして次へ'],
      ['ey2', '- 会場のすべての場所をカバーする'],
      ['ey3', '- スライドはちらっと見て、人に向き直る'],
      ['', ''],
      ['tk', '# まとめ'],
      ['tk1', '- 静かに立ち、意味のあるジェスチャーで、人に話す']
    ]);
    /* the room: 4 zones x 4 seats; Hana's four thoughts go to one seat in each zone */
    var ZONES = 4, PER = 4, SEATS = ZONES * PER;
    var LOOKS = [1, 6, 13, 10];
    var zoneOf = function (s) { return Math.floor(s / PER); };
    var covered = LOOKS.map(zoneOf).filter(function (z, i, a) { return a.indexOf(z) === i; }).length;
    if (SEATS !== 16 || covered !== ZONES) throw new Error('body-eyes: data drifted');
    /* seat position inside the room svg (480 x 250): zones front-left, front-right, back-left, back-right */
    var seat = function (s) {
      var z = zoneOf(s), k = s % PER;
      return { x: (z % 2 ? 290 : 70) + (k % 2) * 60 + (k > 1 ? 30 : 0), y: (z > 1 ? 180 : 100) + (k > 1 ? 34 : 0) };
    };
    var EYE = { x: 240, y: 26 };
    var room = '<svg class="pbs1c-room" viewBox="0 0 480 250" aria-hidden="true">' +
      '<rect class="pbs1c-stage" x="170" y="6" width="140" height="34" rx="8"/>' +
      '<rect class="pbs1c-zone" x="44" y="80" width="172" height="80" rx="10"/><rect class="pbs1c-zone" x="264" y="80" width="172" height="80" rx="10"/>' +
      '<rect class="pbs1c-zone" x="44" y="168" width="172" height="76" rx="10"/><rect class="pbs1c-zone" x="264" y="168" width="172" height="76" rx="10"/>';
    for (var s = 0; s < SEATS; s++) {
      var p = seat(s);
      room += '<path id="pbs1c-bm' + s + '" class="pbs1c-beam" d="M' + EYE.x + ' ' + EYE.y + ' L' + p.x + ' ' + p.y + '"/>';
    }
    for (s = 0; s < SEATS; s++) { var q = seat(s); room += '<circle id="pbs1c-s' + s + '" class="pbs1c-seat" cx="' + q.x + '" cy="' + q.y + '" r="11"/>'; }
    room += '<circle class="pbs1c-me" cx="' + EYE.x + '" cy="' + EYE.y + '" r="9"/></svg>';
    /* Hana, large: arm poses are separate groups; the figure's class picks one */
    var BIG = '<svg class="pbs1c-big" viewBox="0 0 160 250" aria-hidden="true">' +
      '<rect id="pbs1c-box" class="pbs1c-box" x="22" y="92" width="116" height="68" rx="10"/>' +
      '<path class="pbs1c-leg" d="M68 168 L62 236 M92 168 L98 236"/>' +
      '<path class="pbs1c-feet" d="M50 238 L66 238 M94 238 L110 238"/>' +
      '<path class="pbs1c-body" d="M52 168 L52 96 Q52 78 80 78 Q108 78 108 96 L108 168 Z"/>' +
      '<g class="pbs1c-p pbs1c-p-back"><path d="M54 98 L46 130 L64 150 M106 98 L114 130 L96 150"/></g>' +
      '<g class="pbs1c-p pbs1c-p-down"><path d="M54 98 L44 140 L42 172 M106 98 L116 140 L118 172"/><circle cx="42" cy="176" r="5"/><circle cx="118" cy="176" r="5"/></g>' +
      '<g class="pbs1c-p pbs1c-p-open"><path d="M54 98 L42 132 L26 120 M106 98 L118 132 L134 120"/><circle cx="24" cy="118" r="6"/><circle cx="136" cy="118" r="6"/></g>' +
      '<g class="pbs1c-p pbs1c-p-three"><path d="M54 98 L44 140 L42 172 M106 98 L122 112 L128 92"/><circle cx="42" cy="176" r="5"/>' +
      '<path class="pbs1c-fing" d="M124 88 L120 74 M128 86 L128 71 M132 88 L136 74"/></g>' +
      '<circle class="pbs1c-head" cx="80" cy="48" r="26"/>' +
      '<g class="pbs1c-face"><circle cx="71" cy="45" r="2.6"/><circle cx="89" cy="45" r="2.6"/><path d="M70 58 Q80 65 90 58"/></g></svg>';
    var POSES = 'pbs1c-back pbs1c-down pbs1c-open pbs1c-three';
    var html =
      it('spk', 40, 26, BIG, { w: 160, cls: 'pbs1c-fig' }) +
      it('st', 20, 290, '', { w: 220, cls: 'pbs-tag gray pbs1c-st' }) +
      it('g3', 210, 70, '「3 つのステップ」', { cls: 'pbs-tag purple' }) +
      it('sld', 210, 150, 'スライド', { w: 70, h: 50, cls: 'pbs1c-slide' }) +
      it('room', 300, 20, '<div class="hd">会場 · 4 つのゾーン</div>' + room, { w: 480, cls: 'card gray' }) +
      it('zc', 300, 330, '', { w: 480, cls: 'pbs-box blue' }) +
      I('pbs1c-moral', 0, 398, moralHtml('静かに立ち、意味のあるジェスチャーで、人に話そう'), { w: 800, cls: 'moral hidden' });
    var allBeams = function () { var o = []; for (var k = 0; k < SEATS; k++) o.push('pbs1c-bm' + k); return o.join(' '); };
    var allSeats = function () { var o = []; for (var k = 0; k < SEATS; k++) o.push('pbs1c-s' + k); return o.join(' '); };
    var pose = function (a, p) { a.rm('pbs1c-spk', POSES); a.add('pbs1c-spk', 'pbs1c-' + p); };
    var status = function (a, text, t) { a.text('pbs1c-st', text); tone(a, 'pbs1c-st', t); };
    var look = function (a, n, beam) {
      a.rm(allBeams(), 'pbs1c-on'); a.rm(allSeats(), 'pbs1c-seen pbs1c-now');
      LOOKS.slice(0, n).forEach(function (s) { a.add('pbs1c-s' + s, 'pbs1c-seen'); });
      if (n && beam) { a.add('pbs1c-bm' + LOOKS[n - 1], 'pbs1c-on'); a.add('pbs1c-s' + LOOKS[n - 1], 'pbs1c-now'); }
      var z = LOOKS.slice(0, n).map(zoneOf).filter(function (v, i, arr) { return arr.indexOf(v) === i; }).length;
      a.text('pbs1c-zc', fmt('カバーしたゾーン：<b>{0} / {1}</b> · 考え：{2}', z, ZONES, n));
    };
    S.push({
      level: 'core', id: 'body-eyes', title: '立ち方、ジェスチャー、アイコンタクト', pillar: '体', file: 'body-eyes.md',
      tag: '<b>静かな立ち方</b>、<b>言葉に合ったジェスチャー</b>、<b>1 人に 1 つの考え</b>で、話す内容と同じくらい自信があるように見えます。',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h', 'h1'), say: 'Hana は 16 人の前で発表します。言葉を聞く前に、みんなは彼女の立ち方と視線を<b>見ています</b>。', run: function (a) {
          K.paint(a, 'spk room zc'); pose(a, 'down'); a.rm('pbs1c-spk', 'pbs1c-sway pbs1c-away'); a.rm('pbs1c-box', 'pbs1c-on'); look(a, 0, false);
        }, wait: 3400 },
        { line: N.at('st', 'st1'), say: '緊張で、彼女は左右の足に体重を移して<b>揺れて</b>しまいます。会場は話を聞かずに、その動きを見始めます。', run: function (a) {
          K.paint(a, 'spk room zc st'); pose(a, 'down'); a.add('pbs1c-spk', 'pbs1c-sway'); a.rm('pbs1c-spk', 'pbs1c-away');
          status(a, '✗ 揺れる、行ったり来たり', 'red'); look(a, 0, false);
        }, wait: 3600 },
        { line: N.at('st2'), say: '足を腰幅に開いて<b>しっかり立ち</b>、体重を均等にかけます。動くときは目的を持って、新しい要点のために新しい位置へ。', run: function (a) {
          K.paint(a, 'spk room zc st'); pose(a, 'down'); a.rm('pbs1c-spk', 'pbs1c-sway pbs1c-away'); a.add('pbs1c-spk', 'pbs1c-plant');
          status(a, '✓ しっかり立つ、体重は均等', 'green'); look(a, 0, false);
        }, wait: 3800 },
        { line: N.at('ge', 'ge1'), say: '背中に隠した手は閉じた印象を与えます。手を<b>見える位置</b>に出し、腰と肩の間の枠の中で開きます。', run: function (a) {
          K.paint(a, 'spk room zc st'); pose(a, 'open'); a.add('pbs1c-box', 'pbs1c-on'); a.add('pbs1c-spk', 'pbs1c-plant');
          status(a, '✓ 手を開いて枠の中に', 'green'); look(a, 0, false);
        }, wait: 4000 },
        { line: N.at('ge2'), say: 'ジェスチャーは<b>言葉と合わせます</b>。「3 つのステップ」と言うときは指を 3 本見せます。ジェスチャーがメッセージを繰り返します。', run: function (a) {
          K.paint(a, 'spk room zc st g3'); pose(a, 'three'); a.add('pbs1c-box', 'pbs1c-on'); a.add('pbs1c-spk', 'pbs1c-plant');
          status(a, '✓ ジェスチャー = 言葉', 'green'); look(a, 0, false);
        }, wait: 3800 },
        { line: N.at('ge3'), say: 'ジェスチャーの合間は、手を<b>体の横で休めます</b>。本人には落ち着かなくても、会場には落ち着いて見えます。', run: function (a) {
          K.paint(a, 'spk room zc st'); pose(a, 'down'); a.rm('pbs1c-box', 'pbs1c-on'); a.add('pbs1c-spk', 'pbs1c-plant');
          status(a, '✓ 体の横で休める', 'green'); look(a, 0, false);
        }, wait: 3600 },
        { line: N.at('ey', 'ey1'), say: 'アイコンタクト：<b>1 つの考えをまるごと 1 人に</b>向けます。1 文くらいで、それから次へ。素早く見回すことはしません。', run: function (a) {
          K.paint(a, 'spk room zc st'); pose(a, 'open'); a.add('pbs1c-spk', 'pbs1c-plant');
          status(a, '✓ 1 つの考えを 1 人に', 'green'); look(a, 1, true);
        }, wait: 3800 },
        { line: N.at('ey2'), say: fmt('次の考えはほかのゾーンへ、後ろの列にも向けます。{0} つの考えで、会場の<b>{1} つのゾーンすべて</b>をカバーしました。', LOOKS.length, ZONES), run: function (a) {
          K.paint(a, 'spk room zc st'); pose(a, 'open'); a.add('pbs1c-spk', 'pbs1c-plant'); status(a, '✓ すべてのゾーン', 'green');
          if (a.instant) { look(a, LOOKS.length, true); return; }
          LOOKS.forEach(function (x, k) { a.later(700 * k, function () { look(a, k + 1, true); }); });
        }, wait: 4400 },
        { line: N.at('ey3'), say: '後ろのスライドを読むと壁に向かって話すことになり、会場は離れていきます。スライドは<b>ちらっと見て</b>、話す前に向き直ります。', run: function (a) {
          K.paint(a, 'spk room zc st sld'); pose(a, 'down'); a.add('pbs1c-spk', 'pbs1c-plant pbs1c-away');
          status(a, '✗ スクリーンに話している', 'red'); look(a, 0, false);
        }, wait: 4000 },
        { line: N.at('tk', 'tk1'), say: '静かに立ち、意味のあるジェスチャーをして、<b>人に</b>話しましょう。1 人ずつ、会場のあらゆる場所の人に。', run: function (a) {
          K.paint(a, 'spk room zc st moral'); pose(a, 'open'); a.rm('pbs1c-spk', 'pbs1c-away'); a.add('pbs1c-spk', 'pbs1c-plant');
          a.add('pbs1c-box', 'pbs1c-on'); status(a, '✓ 静か · 開いた手 · 全ゾーン', 'green'); look(a, LOOKS.length, true);
        }, wait: 3600 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'stage-nerves': {
      facts: [
        ['ストレス反応', '「闘争・逃走」反応。アドレナリンが心拍と呼吸を上げ、行動に備える'],
        ['スポットライト効果', '自分の外見や失敗に他人が気づく度合いを過大評価する傾向。よく研究されている'],
        ['ボックス呼吸', '吸う、止める、吐く、止めるを同じカウントで（よく 4 ずつ）。呼吸をゆっくりにする簡単な方法'],
        ['とらえ直し（リアプレイザル）', 'その感覚を抑えようとせず「ワクワク」と呼ぶこと。成果を助ける可能性を示す研究がある'],
        ['始まりのピーク', '多くの話し手は、始める直前と最初の 1 分の不安が最も強く、その後下がる']
      ],
      pitfalls: [
        '落ち着いてから話を引き受けようと待つ：自信は練習のあとに来るもので、前には来ない。',
        '聴衆に「すごく緊張しています」と言う：注意があなたの緊張に向いてしまう。',
        '話の直前にコーヒーを大量に飲む：アドレナリンの上にさらに刺激が加わる。',
        '冒頭の準備が不十分で、いちばんつらい 1 分が、いちばん準備の薄い 1 分になる。'
      ],
      uses: [
        '面接、顧客デモ、チームの報告の前に：廊下でゆっくりした呼吸を 2〜3 回。',
        '最初の 30 秒を自動で出てくるまで練習し、アドレナリンのピークを準備で迎える。',
        '会場にいた友人に実際に何に気づいたか聞き、スポットライト効果を事実で正す。'
      ],
      interview: [
        { q: '発表するとき、緊張にどう対処しますか？', a: '緊張するものと考えて最初の 1 分を準備します。冒頭は暗記し、始める前にゆっくり数回呼吸し、このエネルギーが熱意として伝わると自分に言い聞かせます。' },
        { q: '話の途中で手が震えているのに気づきました。どうしますか？', a: 'そのまま続けます。手を演台か体の横に置き、呼吸をゆっくりにし、好意的な顔の人に 1 文話しかけます。ほとんどの人は気づきません。' }
      ]
    },
    'spoken-shape': {
      facts: [
        ['フック', '会場に聞きたいと思わせる最初の 15〜30 秒：質問、意外な事実、短いストーリー'],
        ['地図（予告）', '道筋を伝えること：いくつのパートがあり、最後に何が得られるか'],
        ['道しるべ', '現在地を示す話し言葉：「まず…」「習慣その 2…」「最後に…」'],
        ['おさらい', '次へ進む前の 1 行の要約と、締めでの全体のおさらい'],
        ['3 の法則', '要点が 3 つなら追いやすく覚えやすい。それ以上には強い理由が要る']
      ],
      pitfalls: [
        'フックの代わりに謝罪や事務連絡（「すみません、手短に…」）から始める。',
        '作文のように話を書く：長い文と繰り返しのなさは紙では通じても、耳では通じない。',
        '5 分で要点が 7 つ：誰も 1 つも覚えていない。',
        '「以上です」や「質問は？」で終わり、会場が最後に聞くことが弱くなる。'
      ],
      uses: [
        '朝会での 2 分の報告：フック（結果）、地図（2 項目）、締め（お願い 1 つ）。',
        '研修：各モジュールの最初に地図、最後におさらい。',
        '結婚式や送別会のスピーチ：ストーリー 1 つ、短い思い出 3 つ、最後にはっきりした乾杯。'
      ],
      interview: [
        { q: 'よく知っているテーマで 5 分の話をどう組み立てますか？', a: 'この聴衆に響くフック、1 行の地図、間に短いおさらいを挟んだ道しるべ付きの 3 つの要点、そして次の一歩と準備した最後の一文での締めです。' },
        { q: '話し言葉は、なぜ書かれた報告より繰り返しが必要なのですか？', a: '聞き手は読み返したり見出しを拾い読みしたりできません。紙では見出しと読み返しが果たす役割を、予告、道しるべ、おさらいが果たします。' }
      ]
    },
    'body-eyes': {
      facts: [
        ['しっかりした立ち方', '足はおよそ腰幅、体重は両足に、ひざは軽くゆるめる。動くのは要点を変えるときだけ'],
        ['ジェスチャーの枠', 'おおよそ腰と肩の間の範囲。ここでのジェスチャーは自然で見やすい'],
        ['説明的なジェスチャー', '内容を示すジェスチャー：数、大きさ、方向、比較'],
        ['1 つの考えを 1 人に', '1 人の聞き手と 1 文ほど目を合わせ、それから会場の別の場所へ移る'],
        ['会場のゾーン', '会場をエリア（前、後ろ、左、右）に分け、それぞれを訪れる']
      ],
      pitfalls: [
        'ポケットに手、背中で組む、リモコンを握りしめる：閉じて緊張した印象になる。',
        '灯台のように会場を見回す：全員を見ているのに、誰も話しかけられたと感じない。',
        'いちばん役職の高い人や、いちばん好意的な顔だけを見る。',
        '会場に背を向けてスライドを読む。'
      ],
      uses: [
        '立って行うプレゼン、カンファレンス講演、営業のピッチ、乾杯のあいさつ。',
        'ビデオ会議：同じ考え方が使え、カメラのレンズが見るべき「人」になる。',
        '就職面接：開いた落ち着いた姿勢と安定した視線は自信として伝わる。'
      ],
      interview: [
        { q: '大きな会場での良いアイコンタクトとは？', a: '会場をゾーンに分け、各ゾーンの 1 人に順番に 1 文ずつ向けます。後ろの列も含め、見回したり前だけを見たりはしません。' },
        { q: '同僚がステージをずっと歩き回っています。何と伝えますか？', a: '足を据えて、目的があるときだけ動くこと。たとえば新しい要点に入るときに新しい位置へ。そうすれば動きは気を散らさず、意味を加えます。' }
      ]
    }
  });
})();
