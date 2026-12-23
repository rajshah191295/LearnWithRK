/* People track — hands-on live labs (one per lesson id). Engine: LL.renderLab in player.js.
 * Decision games and simulators built on the models taught in each scene. */
window.LL_LABS = window.LL_LABS || {};
(function () {
  'use strict';
  var LABS = window.LL_LABS;

  /* ---- small local drawing kit (theme-aware: colours via CSS variables) ---- */
  function kit(L) {
    var k = {};
    k.el = function (tag, a, p, st) { var e = L.svg(tag, a || {}, p == null ? undefined : p); if (st) e.setAttribute('style', st); return e; };
    k.g = function (p) { return L.svg('g', {}, p); };
    k.t = function (x, y, s, o) {
      o = o || {};
      var e = L.svg('text', { x: x, y: y, 'text-anchor': o.a || 'start', 'font-size': o.s || 15, 'font-weight': o.w || 400 }, o.p);
      e.textContent = s;
      if (o.f) e.style.fill = o.f; else if (o.dim) e.style.fill = 'var(--muted)';
      return e;
    };
    k.wrap = function (e, s, max, lh) {
      while (e.firstChild) e.removeChild(e.firstChild);
      var words = String(s).split(' '), line = '', lines = [];
      words.forEach(function (w) { if ((line + ' ' + w).trim().length > max && line) { lines.push(line); line = w; } else line = (line + ' ' + w).trim(); });
      if (line) lines.push(line);
      lines.forEach(function (ln, i) { var ts = L.svg('tspan', { x: e.getAttribute('x'), dy: i ? (lh || 20) : 0 }, e); ts.textContent = ln; });
      return lines.length;
    };
    k.box = function (x, y, w, h, o, p) {
      o = o || {};
      return k.el('rect', { x: x, y: y, width: w, height: h, rx: o.rx === undefined ? 10 : o.rx }, p,
        'fill:' + (o.fill || 'var(--surface)') + ';stroke:' + (o.stroke || 'var(--line)') + ';stroke-width:' + (o.sw || 1.5) + (o.op !== undefined ? ';fill-opacity:' + o.op : ''));
    };
    k.line = function (x1, y1, x2, y2, col, w, p, dash) {
      return k.el('line', { x1: x1, y1: y1, x2: x2, y2: y2, 'stroke-width': w || 2, 'stroke-dasharray': dash || '' }, p, 'stroke:' + (col || 'var(--line-strong)'));
    };
    k.clear = function (g) { while (g.firstChild) g.removeChild(g.firstChild); };
    k.clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
    k.pct = function (v) { return Math.round(v * 100) + '%'; };
    /* simple line chart frame: returns {sx, sy, g} */
    k.chart = function (x, y, w, h, xmax, ymax, xl, yl) {
      var g = k.g();
      k.line(x, y + h, x + w, y + h, 'var(--muted)', 1.5, g);
      k.line(x, y, x, y + h, 'var(--muted)', 1.5, g);
      if (xl) k.t(x + w, y + h + 22, xl, { a: 'end', dim: 1, s: 14, p: g });
      if (yl) k.t(x + 6, y - 8, yl, { dim: 1, s: 14, p: g });
      return { g: g, sx: function (v) { return x + v / xmax * w; }, sy: function (v) { return y + h - v / ymax * h; } };
    };
    return k;
  }
  var C = { red: '#D3261F', blue: '#3B7DD8', amber: '#E8962E', purple: '#9B5FC0', teal: '#0FA38F', green: '#2E9E4F' };
  /* a quiz helper: shuffles items with a seeded rng, tracks score */
  function shuffle(L, arr, seed) {
    var r = L.rand(seed || 1), a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }

  /* ======================= Situational leadership ======================= */
  LABS['situational-leadership'] = {
    title: '人ごとに適切なスタイルを選ぼう',
    goal: '人と業務を見極めてスタイルを選びます。覚えておきたいのは業務ごとだということ。新しい業務はまた最初から始まります。',
    h: 340,
    build: function (L) {
      var k = kit(L);
      var CASES = [
        ['Priya', '新卒で、意欲にあふれています。初めてのクライアント向けレポートです。', 1],
        ['Arun', 'レポート担当になって3か月。まだミスが多く、自信をなくしています。', 2],
        ['Mei', 'このレポートは何度もうまく書いてきましたが、厳しいレビューの後で自分を疑っています。', 3],
        ['Leo', '熟練者で自信があります — 毎週、本番デプロイを担当しています。', 4],
        ['再びLeo', '同じ熟練者が、初めてのカンファレンス講演を頼まれました。やる気はありますが、経験はありません。', 1],
        ['Tom', 'データモデリングを始めて2か月。仕事が難しくなり、やる気が落ちています。', 2],
        ['Sara', '腕の立つアナリストですが、会ったことのない新しいステークホルダーの前では自信がありません。', 3],
        ['Ana', '月次予測を2年間担当しています。有能で自信があります。', 4]
      ];
      var NAMES = { 1: 'S1 指示型', 2: 'S2 コーチ型', 3: 'S3 援助型', 4: 'S4 委任型' };
      var POS = { 1: [0, 0], 2: [1, 0], 3: [1, 1], 4: [0, 1] }; /* col: support low/high, row: directive high/low */
      var order = shuffle(L, CASES, 3), i = 0, pick = null, score = 0, answered = 0;
      var nameT = k.t(30, 60, '', { w: 800, s: 22 });
      var descT = k.t(30, 96, '', { s: 16 });
      var fbT = k.t(30, 230, '', { s: 16, w: 700 });
      k.box(20, 26, 360, 290, { rx: 16, fill: 'transparent' });
      var GX = 440, GY = 40, CW = 160, CHh = 120, cells = {};
      k.t(GX + CW, 330, '支援的行動 →', { a: 'middle', dim: 1, s: 14 });
      var yl = k.t(GX - 14, GY + CHh, '指示的 →', { a: 'middle', dim: 1, s: 14 });
      yl.setAttribute('transform', 'rotate(-90 ' + (GX - 14) + ' ' + (GY + CHh) + ')');
      [1, 2, 3, 4].forEach(function (s) {
        var x = GX + POS[s][0] * CW, y = GY + POS[s][1] * CHh;
        cells[s] = k.box(x + 4, y + 4, CW - 8, CHh - 8, { rx: 12 });
        k.t(x + CW / 2, y + CHh / 2 - 2, NAMES[s].split(' ')[0], { a: 'middle', w: 800, s: 20 });
        k.t(x + CW / 2, y + CHh / 2 + 22, NAMES[s].split(' ')[1], { a: 'middle', s: 15 });
      });
      var btns = [1, 2, 3, 4].map(function (s) { return L.button(NAMES[s], function () { if (pick !== null) return; pick = s; answered++; if (s === order[i][2]) score++; L.update(); }); });
      L.button('次の人 →', function () { i = (i + 1) % order.length; if (i === 0) { score = 0; answered = 0; } pick = null; L.update(); }, { primary: true });
      var oS = L.out('スコア'), oP = L.out('メンバー');
      L.on(function () {
        var c = order[i];
        nameT.textContent = c[0];
        k.wrap(descT, c[1], 36, 22);
        [1, 2, 3, 4].forEach(function (s) {
          var col = pick === null ? 'var(--surface)' : s === c[2] ? C.green : s === pick ? C.red : 'var(--surface)';
          cells[s].style.fill = col; cells[s].style.fillOpacity = pick === null || (s !== c[2] && s !== pick) ? 1 : 0.35;
        });
        btns.forEach(function (b) { b.disabled = pick !== null; });
        var fb = '';
        if (pick !== null) {
          if (pick === c[2]) fb = '✓ ' + NAMES[c[2]] + ' が適切です。';
          else if (pick > c[2] + 1 || (pick === 4 && c[2] <= 2)) fb = '✗ 放任しすぎ：初心者への委任は放置と同じです。';
          else if (pick < c[2] - 1 || (pick === 1 && c[2] >= 3)) fb = '✗ 管理しすぎ：熟練者への指示はマイクロマネジメントです。';
          else fb = '✗ 惜しい — 最適なのは ' + NAMES[c[2]] + '.';
        }
        k.wrap(fbT, fb, 36, 22); fbT.style.fill = pick === c[2] ? C.green : C.red;
        oS.set(score + ' / ' + answered, answered && score === answered ? 'good' : '');
        oP.set((i + 1) + ' / ' + order.length);
        var why = { 1: '新人で意欲的 → 指示は多く、支援は少なく', 2: '学習中だが落ち込み気味 → 指示も支援も', 3: '能力はあるが不安 → 話を聞き、励ます', 4: '能力も自信もある → 任せる' };
        L.say(pick === null ? '指示型 = 何を・どう・いつやるかを伝えること。支援型 = 聞く・励ます・巻き込むこと。<b>' + c[0] + '</b> にはどの組み合わせが必要でしょう？' : '<b>' + c[0] + '</b>: ' + why[c[2]] + '.');
      });
    }
  };

  /* ======================= SBI feedback builder ======================= */
  LABS['feedback-sbi'] = {
    title: '伝わるフィードバックを作ろう：状況・行動・影響',
    goal: '各パートで具体的な表現とあいまいな表現のどちらかを選び、行動に移しやすさと、相手の防衛的な反応がどう変わるかを見ます。',
    h: 320,
    build: function (L) {
      var k = kit(L);
      var T = {
        crit: { S: ['火曜日のクライアントとの電話で、', 'このところ、'], B: ['あなたはクライアントの話を3回さえぎりました。', 'あなたはプロ意識に欠けています。'], I: ['クライアントは詳しい話をしなくなりました。', 'とにかく良くありません。'] },
        praise: { S: ['今日のデモで、', '最近、'], B: ['あなたは手を止めて質問を促しました。', 'すばらしかったです。'], I: ['クライアントはその場で承認しました。', 'よくやりました。'] }
      };
      var mode = L.select({ label: 'フィードバックの種類', options: [['crit', '指摘'], ['praise', '称賛']], value: 'crit' });
      var opt = [['0', '具体的'], ['1', 'あいまい']];
      var sS = L.select({ label: '状況：いつ・どこで', options: opt, value: '1' });
      var sB = L.select({ label: '行動：見聞きしたこと', options: opt, value: '1' });
      var sI = L.select({ label: '影響：与えた効果', options: opt, value: '1' });
      var ask = L.check({ label: 'そのうえで尋ねる：「あなたにはどう見えた？」', value: false });
      var oA = L.out('行動に移しやすさ'), oD = L.out('防衛反応');
      k.box(20, 20, 760, 150, { rx: 18 });
      var lines = ['S', 'B', 'I'].map(function (p, i) {
        k.t(44, 62 + i * 38, p, { w: 800, s: 18, f: [C.teal, C.blue, C.purple][i] });
        return k.t(76, 62 + i * 38, '', { s: 18 });
      });
      var askT = k.t(44, 200, '', { s: 17, w: 700, f: C.teal });
      var meters = k.g();
      L.on(function () {
        var m = T[mode.value], pick = { S: +sS.value, B: +sB.value, I: +sI.value };
        ['S', 'B', 'I'].forEach(function (p, i) { lines[i].textContent = '“' + m[p][pick[p]] + '”'; lines[i].style.fill = pick[p] ? C.red : 'var(--text)'; });
        askT.textContent = ask.value ? 'あなた：「あなたにはどう見えた？」 → 双方向の対話になる' : '';
        var spec = 3 - pick.S - pick.B - pick.I;
        var def = mode.value === 'praise' ? 0 : Math.max(0, Math.min(1, 0.1 + pick.B * 0.45 + pick.I * 0.2 + pick.S * 0.1 - (ask.value ? 0.15 : 0)));
        k.clear(meters);
        [['行動に移しやすさ', spec / 3, C.green], [mode.value === 'praise' ? '再現できる（次に何をすればよいかわかる）' : '防衛反応', mode.value === 'praise' ? spec / 3 : def, mode.value === 'praise' ? C.blue : C.red]].forEach(function (r, i) {
          var y = 236 + i * 40;
          k.t(44, y + 17, r[0], { s: 15, p: meters, w: 700 });
          k.box(360, y, 360, 22, { rx: 11, fill: 'var(--surface-2)' }, meters);
          k.box(360, y, Math.max(22, 360 * r[1]), 22, { rx: 11, fill: r[2], stroke: 'transparent' }, meters);
        });
        oA.set(spec + ' / 3', spec === 3 ? 'good' : spec ? 'warn' : 'bad');
        oD.set(mode.value === 'praise' ? '—' : k.pct(def), def > 0.5 ? 'bad' : def < 0.25 ? 'good' : 'warn');
        L.say(mode.value === 'crit' && pick.B ? '<b>ラベル</b>（「プロ意識がない」）は判断であり、事実も直すべき点もないため、相手は身構えます。見たままの行動を描写しましょう。'
          : spec === 3 && mode.value === 'crit' && !ask.value ? '明確な SBI です。次は双方向にしましょう：相手からどう見えたかを聞き、次の一歩を合意します。'
          : spec === 3 && mode.value === 'praise' ? '具体的な褒め言葉は、何を<b>繰り返せば</b>よいかを正確に伝えます — 「よくやった」ではそうはいきません。'
          : spec === 3 ? '具体的で、事実に基づき、双方向：相手が行動に移せるフィードバックです。早めに伝え、批判は人のいない場所でしましょう。'
          : '各パートを具体的に：いつ・どこで、見聞きしたこと、与えた影響。');
      });
    }
  };

  /* ======================= One-on-ones planner ======================= */
  LABS['one-on-ones'] = {
    title: '30分の1on1を計画しよう',
    goal: '時間を配分し、誰が話すかを決めて、本人のミーティングになっているか、それとも進捗会議の言い換えになっていないかを確認します。',
    h: 330,
    build: function (L) {
      var k = kit(L);
      var TOP = [['状況報告', 10, C.red], ['成果', 3, C.green], ['ブロッカー', 5, C.amber], ['成長とキャリア', 0, C.purple], ['ウェルビーイング', 2, C.teal], ['双方向のフィードバック', 0, C.blue]];
      var sl = TOP.map(function (t) { return L.slider({ label: t[0], min: 0, max: 20, step: 1, value: t[1], fmt: function (v) { return v + ' 分'; } }); });
      var talk = L.slider({ label: 'マネージャーの発言', min: 10, max: 90, step: 5, value: 70, fmt: function (v) { return v + '%'; } });
      var agenda = L.check({ label: '部下が先に話題を追加', value: false });
      var notes = L.check({ label: '共有メモ：担当者と日付', value: false });
      var oT = L.out('使用した時間'), oH = L.out('健全性');
      var g = k.g();
      L.on(function () {
        k.clear(g);
        var X = 30, W = 740, per = W / 30, x = X, used = 0;
        k.t(X, 30, '30分の枠', { dim: 1, s: 14, p: g });
        k.box(X, 40, W, 44, { rx: 10, fill: 'var(--surface-2)' }, g);
        sl.forEach(function (s, i) {
          var m = s.value; if (!m) return;
          var w = m * per;
          k.box(x, 40, w, 44, { rx: 6, fill: TOP[i][2], stroke: 'var(--surface)', sw: 2 }, g);
          if (w > 50) k.t(x + w / 2, 67, m + 'm', { a: 'middle', s: 14, w: 700, f: '#fff', p: g });
          x += w; used += m;
        });
        if (used > 30) { k.line(X + W, 32, X + W, 92, C.red, 3, g); k.t(X + W, 108, '時間オーバー！', { a: 'end', s: 14, w: 700, f: C.red, p: g }); }
        var topics = sl.slice(1).filter(function (s) { return s.value > 0; }).length;
        var checks = [
          ['30分に収まる', used <= 30 && used >= 20],
          ['進捗 ≤ 5分（トラッカーに書くべきもの）', sl[0].value <= 5],
          ['本人のミーティング、本人のアジェンダ', agenda.value],
          ['バランス：成果・ブロッカー・成長・ウェルビーイング・フィードバックのうち4つ以上', topics >= 4],
          ['話の大半は本人', talk.value < 50],
          ['アクション完了：担当者と日付があり、次回確認する', notes.value]
        ];
        var ok = 0;
        checks.forEach(function (c, i) {
          if (c[1]) ok++;
          var y = 140 + i * 30;
          k.t(X, y, c[1] ? '✓' : '✗', { s: 18, w: 800, f: c[1] ? C.green : C.red, p: g });
          k.t(X + 26, y, c[0], { s: 15, p: g });
        });
        oT.set(used + ' / 30', used > 30 ? 'bad' : used < 20 ? 'warn' : 'good');
        oH.set(ok + ' / 6', ok === 6 ? 'good' : ok >= 4 ? 'warn' : 'bad');
        L.say(sl[0].value > 5 ? '「それで…進捗は？」はもう<b>進捗会議</b>です。進捗はトラッカーに移し、時間を本人のために使いましょう。'
          : talk.value >= 50 ? 'あなたが話している割合は ' + talk.value + '% です。オープンな質問をして、間を置きましょう — 相手に話してもらいます。'
          : ok === 6 ? '健全な1on1：相手のアジェンダ、バランスのよい話題、ほぼ聞き役、そして完了するアクション。'
          : 'あと少し — ' + (6 - ok) + '' + (6 - ok > 1 ? '' : '') + ' 件が未完了です。');
      });
    }
  };

  /* ======================= Delegation levels ======================= */
  LABS['delegation'] = {
    title: 'どこまで任せるべきでしょうか？',
    goal: '本人のスキルとタスクのリスクを設定し、権限委譲のレベルを選びます。スキルが低い、またはリスクが高いほど、低いレベルにします。',
    h: 340,
    build: function (L) {
      var k = kit(L);
      var LV = [['指示どおりに実行', '「ベンダー B を使ってください。テンプレートはこちらです。」'], ['調べて報告', '「ベンダーを 3 社比較してください。」'], ['提案', '「あなたならどれを選びますか？決定は私がします。」'], ['決めて知らせる', '「判断は任せます。何を選んだか教えてください。」'], ['完全に任せる', '「ベンダー選定は今後あなたの担当です。」']];
      var skill = L.slider({ label: 'このタスクでの本人のスキル', min: 1, max: 5, step: 1, value: 4, fmt: function (v) { return ['', '新人', '基礎', '安定', '熟練', 'エキスパート'][v]; } });
      var risk = L.slider({ label: '失敗した場合のリスク', min: 1, max: 5, step: 1, value: 2, fmt: function (v) { return ['', '極小', '低', '中', '高', '深刻'][v]; } });
      var pick = 0;
      [1, 2, 3, 4, 5].forEach(function (n) { L.button('レベル ' + n, function () { pick = n; L.update(); }); });
      var oR = L.out('推奨レベル'), oC = L.out('チェックイン');
      var steps = [], texts = [];
      LV.forEach(function (lv, i) {
        var y = 286 - i * 58, x = 30 + i * 40;
        steps.push(k.box(x, y, 400, 48, { rx: 12 }));
        k.t(x + 16, y + 21, (i + 1) + '. ' + lv[0], { w: 800, s: 16 });
        texts.push(k.t(x + 16, y + 40, lv[1], { s: 14, dim: 1 }));
      });
      var fbT = k.t(610, 120, '', { s: 16, w: 700 });
      var fb2 = k.t(610, 210, '', { s: 15 });
      L.on(function () {
        var rec = Math.max(1, Math.min(5, Math.round((skill.value + (6 - risk.value)) / 2)));
        steps.forEach(function (s, i) {
          var n = i + 1;
          s.style.stroke = n === rec ? C.teal : 'var(--line)'; s.style.strokeWidth = n === rec ? 3 : 1.5;
          s.style.strokeDasharray = n === rec ? '7 4' : '';
          s.style.fill = n === pick ? (Math.abs(pick - rec) <= 0 ? C.green : Math.abs(pick - rec) === 1 ? C.amber : C.red) : 'var(--surface)';
          s.style.fillOpacity = n === pick ? 0.28 : 1;
        });
        var cad = rec <= 2 ? '毎日' : rec <= 4 ? '毎週' : '毎月';
        oR.set('レベル ' + rec); oC.set(cad);
        var msg = '', tone = 'var(--text)';
        if (!pick) msg = 'レベルを選ぶ →';
        else if (pick === rec) { msg = '✓ ぴったり。'; tone = C.green; }
        else if (pick > rec + 1) { msg = '✗ 丸投げ：背景のない自律。'; tone = C.red; }
        else if (pick < rec - 1) { msg = '✗ マイクロマネジメント：必要のない管理。'; tone = C.red; }
        else { msg = '≈ 惜しい — レベル ' + rec + ' ほうが適しています。'; tone = C.amber; }
        k.wrap(fbT, msg, 20, 22); fbT.style.fill = tone;
        k.wrap(fb2, '破線 = 推奨。チェックイン： ' + cad + '。信頼が育つにつれて、チェックインは減らしていきます。', 22, 20);
        L.say('スキル <b>' + skill.value + '/5</b>、リスク <b>' + risk.value + '/5</b> → レベル ' + rec + ' (“' + LV[rec - 1][0] + '”). ' + (risk.value >= 4 ? 'リスクが高いと、優秀な人でもレベルは下がります。' : skill.value <= 2 ? 'スキルが低い：背景を伝え、こまめに確認しましょう。' : '実績を示すにつれて、レベルを上げましょう。'));
      });
    }
  };

  /* ======================= Herzberg two-factor ======================= */
  LABS['motivation-herzberg'] = {
    title: '2つの別々の尺度：衛生要因と動機づけ要因',
    goal: '衛生要因を整えると不満が止まります。そのあとで、本当にやる気が出ている人がいるかを確かめます。',
    h: 320,
    build: function (L) {
      var k = kit(L);
      var HY = ['給与と福利厚生', '方針', '労働条件', '監督と雇用の安定'];
      var MO = ['達成', '承認', 'やりがいのある仕事', '成長', '責任'];
      var hy = HY.map(function (h, i) { return L.check({ label: '衛生要因： ' + h, value: i !== 0 }); });
      var mo = MO.map(function (m, i) { return L.check({ label: '動機づけ要因： ' + m, value: i === 1 }); });
      var oD = L.out('不満'), oE = L.out('エンゲージメント');
      var g = k.g();
      L.on(function () {
        k.clear(g);
        var h = hy.filter(function (t) { return t.value; }).length / 4, m = mo.filter(function (t) { return t.value; }).length / 5;
        var scale = function (y, title, left, right, val, col, items, tg) {
          k.t(30, y, title, { w: 800, s: 17, p: g });
          k.box(30, y + 14, 740, 28, { rx: 14, fill: 'var(--surface-2)' }, g);
          k.box(30, y + 14, Math.max(28, 740 * val), 28, { rx: 14, fill: col, stroke: 'transparent' }, g);
          k.t(30, y + 62, left, { s: 14, dim: 1, p: g }); k.t(770, y + 62, right, { a: 'end', s: 14, dim: 1, p: g });
          items.forEach(function (it, i) { k.t(30 + i * 150, y + 88, (tg[i].value ? '● ' : '○ ') + it, { s: 14, p: g, f: tg[i].value ? col : 'var(--muted)', w: 700 }); });
        };
        scale(30, '衛生要因', '不満', '不満なし。やる気ではない', h, h === 1 ? C.teal : C.red, HY, hy);
        scale(180, '動機づけ要因', 'エンゲージメントなし', '意欲的に取り組んでいる', m, C.purple, MO, mo);
        oD.set(k.pct(1 - h), h < 1 ? 'bad' : 'good'); oE.set(k.pct(m), m >= 0.6 ? 'good' : m ? 'warn' : 'bad');
        L.say(h === 1 && m === 0 ? '衛生要因はすべて解決、動機づけ要因はなし：<b>不満はない — でも意欲もない</b>。給与を上げるだけでは、エンゲージメントは生まれません。'
          : h < 1 && m >= 0.6 ? '仕事にはやる気があるのに、衛生要因の不足が不満を生んでいます。2つの尺度は<b>別々に</b>動きます。'
          : h === 1 && m >= 0.6 ? '両方に対応：衛生要因は不満を防ぎ、動機づけ要因はエンゲージメントを育てます。（便利な見方ですが、その後の研究結果はまちまちです。）'
          : '俗説：不満からやる気までの1本の尺度。ハーズバーグ：2つの別々の尺度。衛生要因だけを整えてみましょう。');
      });
    }
  };

  /* ======================= Conflict modes (Thomas–Kilmann) ======================= */
  LABS['handling-conflict'] = {
    title: '状況に合う対立スタイルを選ぼう',
    goal: '点をドラッグ（または2つのスライダーを操作）して、自己主張と協調の度合いを設定します。状況ごとに、最も合うスタイルがあります。',
    h: 340,
    build: function (L) {
      var k = kit(L);
      var X = 60, Y = 20, W = 400, H = 290;
      var STY = { Competing: [0.12, 0.88], Collaborating: [0.88, 0.88], Compromising: [0.5, 0.5], Avoiding: [0.12, 0.12], Accommodating: [0.88, 0.12] };
      var DESC = { Competing: '私が勝ち、あなたが負ける', Collaborating: 'ウィンウィンを探す', Compromising: '中間をとる', Avoiding: '今は避ける', Accommodating: 'あなたが勝ち、私が譲る' };
      /* display names (translated in labs.ja.js); STY / DESC keys stay English ids */
      var NM = { Competing: '競争', Collaborating: '協働', Compromising: '妥協', Avoiding: '回避', Accommodating: '受容' };
      var SIT = [['emerg', '緊急、安全に関わる判断', '競争'], ['them', '相手にとってはるかに重要', '受容'], ['trivial', '些細、または先に頭を冷やす', '回避'], ['time', '時間的な切迫、対等な力関係', '妥協'], ['big', '重要で、話す時間がある', '協働']];
      var sit = L.select({ label: '状況（Situation）', options: SIT.map(function (s) { return [s[0], s[1]]; }), value: 'big' });
      var oS = L.out('あなたのスタイル'), oF = L.out('適合？');
      k.box(X, Y, W, H, { rx: 12, fill: 'transparent' });
      k.t(X + W / 2, Y + H + 26, '協調：相手の関心を満たす →', { a: 'middle', dim: 1, s: 14 });
      var yl = k.t(X - 20, Y + H / 2, '自己主張：自分の関心 →', { a: 'middle', dim: 1, s: 14 });
      yl.setAttribute('transform', 'rotate(-90 ' + (X - 20) + ' ' + (Y + H / 2) + ')');
      var lab = {};
      Object.keys(STY).forEach(function (s) {
        var p = STY[s];
        lab[s] = k.t(X + p[0] * W, Y + (1 - p[1]) * H + (p[1] > 0.5 ? 6 : 4), NM[s], { a: p[0] < 0.3 ? 'start' : p[0] > 0.7 ? 'end' : 'middle', s: 15, w: 700, dim: 1 });
        if (p[0] < 0.3) lab[s].setAttribute('x', X + 10); if (p[0] > 0.7) lab[s].setAttribute('x', X + W - 10);
      });
      var pos = [0.3, 0.7];
      var dot = k.el('circle', { r: 14 }, null, 'fill:' + C.red + ';stroke:var(--surface);stroke-width:3');
      L.drag(dot, function (x, y) { pos = [k.clamp((x - X) / W, 0, 1), k.clamp(1 - (y - Y) / H, 0, 1)]; L.update(); }, { label: 'グリッド上のあなたの位置' });
      /* keyboard path: the same two axes as sliders (drag stays as a shortcut) */
      var pc = function (v) { return Math.round(v) + '%'; };
      var aS = L.slider({ label: '自己主張（自分の関心）', min: 0, max: 100, step: 1, value: 70, fmt: pc });
      var cS = L.slider({ label: '協調（相手の関心）', min: 0, max: 100, step: 1, value: 30, fmt: pc });
      aS.input.addEventListener('input', function () { pos[1] = aS.value / 100; }, true);
      cS.input.addEventListener('input', function () { pos[0] = cS.value / 100; }, true);
      L.on(function () { aS.set(Math.round(pos[1] * 100)); cS.set(Math.round(pos[0] * 100)); });
      var nT = k.t(500, 70, '', { w: 800, s: 24 }), dT = k.t(500, 100, '', { s: 16, dim: 1 }), fT = k.t(500, 160, '', { s: 16, w: 700 });
      L.on(function () {
        var best = null, bd = 9;
        Object.keys(STY).forEach(function (s) { var p = STY[s], d = Math.hypot(p[0] - pos[0], p[1] - pos[1]); if (d < bd) { bd = d; best = s; } });
        dot.setAttribute('cx', X + pos[0] * W); dot.setAttribute('cy', Y + (1 - pos[1]) * H);
        Object.keys(lab).forEach(function (s) { lab[s].style.fill = s === best ? C.red : 'var(--muted)'; });
        var want = SIT.filter(function (s) { return s[0] === sit.value; })[0][2], ok = NM[best] === want;
        nT.textContent = NM[best]; dT.textContent = DESC[best];
        k.wrap(fT, ok ? '✓ 適切： ' + SIT.filter(function (s) { return s[0] === sit.value; })[0][1].toLowerCase() + '.' : '✗ この場合は ' + want + ' ほうが合うことが多い。', 26, 22);
        fT.style.fill = ok ? C.green : C.red;
        oS.set(NM[best]); oF.set(ok ? 'はい' : 'いいえ', ok ? 'good' : 'bad');
        L.say(best === 'Collaborating' && ok ? '協働：人と問題を切り離し、<b>立場の裏にある利害</b>を尋ね、そのうえで選択肢を出します（フィッシャー＆ユーリー）。'
          : ok ? 'どのスタイルも常に正しいわけではありません — <b>' + NM[best] + '</b> がこの状況に合っています。'
          : 'どのスタイルにも出番があります。この状況では <b>' + want + '</b> の方へドラッグしましょう。');
      });
    }
  };

  /* ======================= OKR scoring ======================= */
  LABS['goals-okrs'] = {
    title: '四半期のOKRを採点しよう',
    goal: '目標：「迅速で親切なサポートで顧客を喜ばせる」。各主要な成果を、四半期末の到達点まで動かします。各KRは、ギャップのうち埋めた割合で採点されます。',
    h: 320,
    build: function (L) {
      var k = kit(L);
      var KR = [
        { n: 'KR1 初回返信時間', from: 8, to: 2, unit: 'h', sl: L.slider({ label: 'KR1：初回返信時間（8時間 → 2時間）', min: 1, max: 9, step: 0.5, value: 3.5, fmt: function (v) { return v + ' h'; } }) },
        { n: 'KR2 満足度', from: 80, to: 90, unit: '%', sl: L.slider({ label: 'KR2：満足度（80% → 90%）', min: 75, max: 95, step: 1, value: 87, fmt: function (v) { return v + '%'; } }) },
        { n: 'KR3 公開済みヘルプ記事', from: 40, to: 100, unit: '', sl: L.slider({ label: 'KR3：ヘルプ記事（40 → 100）', min: 30, max: 120, step: 5, value: 80, fmt: function (v) { return v; } }) }
      ];
      var oA = L.out('OKRスコア'), oV = L.out('判定');
      var g = k.g();
      L.on(function () {
        k.clear(g);
        var sum = 0;
        KR.forEach(function (r, i) {
          var sc = k.clamp((r.sl.value - r.from) / (r.to - r.from), 0, 1); sum += sc;
          var y = 30 + i * 80;
          k.t(30, y + 16, r.n + ': ' + r.from + r.unit + ' → ' + r.to + r.unit + '、最終 ' + r.sl.value + r.unit, { s: 15, w: 700, p: g });
          k.box(30, y + 28, 600, 26, { rx: 13, fill: 'var(--surface-2)' }, g);
          k.box(30, y + 28, Math.max(26, 600 * sc), 26, { rx: 13, fill: sc >= 0.7 ? C.green : sc >= 0.4 ? C.amber : C.red, stroke: 'transparent' }, g);
          k.line(30 + 600 * 0.7, y + 22, 30 + 600 * 0.7, y + 60, 'var(--text)', 1.5, g, '3 3');
          k.t(660, y + 48, sc.toFixed(1), { s: 22, w: 800, p: g });
        });
        k.t(30 + 420, 282, '0.7のライン：ストレッチ目標としては良い結果', { a: 'middle', s: 14, dim: 1, p: g });
        var avg = sum / 3;
        oA.set(avg.toFixed(2), avg >= 0.6 && avg < 0.95 ? 'good' : avg >= 0.95 ? 'warn' : 'bad');
        oV.set(avg >= 0.95 ? '安全すぎ？' : avg >= 0.6 ? '良いストレッチ' : avg >= 0.4 ? '部分的' : '未達');
        L.say(avg >= 0.95 ? 'すべて1.0？ 目標が<b>安全すぎた</b>のかもしれません — 次の四半期はもっと高く設定しましょう。'
          : avg >= 0.6 ? 'ストレッチOKRでは約<b>0.7</b>が良い結果です。目標は維持し、週次のチェックインで施策を調整します。'
          : '大きく未達です。KRごとの確信度を毎週チェックインで確認すれば、早めに施策を変えられます。');
      });
    }
  };

  /* ======================= Difficult conversation (branching) ======================= */
  LABS['difficult-conversations'] = {
    title: '話し合ってみよう：納期が遅れ続けている',
    goal: '3つの納期が約1週間ずつ遅れました。各ステップで何を言うかを選び、信頼と防衛反応の変化を見ます。',
    h: 340,
    build: function (L) {
      var k = kit(L);
      var R = [
        { stage: 'オープン', them: null, opts: [['「あなたは頼りにならない」', -25, 40, 'レッテル貼り：アイデンティティの会話を引き起こします — 「私は仕事ができないのか？」'], ['「直近3回の締め切りが、それぞれ約1週間遅れています。話せますか？」', 15, -5, '中立で具体的：判定ではなく事実。'], ['「みんな、あなたが遅れていることに気づいているよ」', -20, 30, '非難に観衆つき — 強く身構えさせます。']] },
        { stage: '聴く', them: '正直、プロジェクトBに毎日引っ張られているんです。', opts: [['「それは大変だね」', 15, -15, '受け止めることは、同意することではありません — 警戒を和らげます。'], ['「みんな忙しいよ」', -15, 20, '相手の言い分を退けると、相手は話さなくなります。'], ['「じゃあ、プロジェクトBのせい？」', -5, 10, '非難に逆戻り。']] },
        { stage: '寄与', them: 'Bのリーダーに断りたくなかったんです。', opts: [['「じゃあ、誰のせいなの？」', -15, 20, '非難は過去しか見ません。'], ['「お互い、何が影響していたかな？ 私もあなたの負荷を確認していなかった」', 20, -15, '影響の分かち合い：共有され、直せるもの。'], ['「その話はもうやめよう」', 0, 0, '避けているだけ — 原因は残ります。']] },
        { stage: '次のステップ', them: 'どうしたらいいでしょう？', opts: [['「もっと頑張って」', -10, 10, '計画も担当者もなし。'], ['「Bは同僚に移して、リスクは1on1で早めに共有して、2週間後に見直そう」', 20, -10, '具体的な手順、担当者、見直し日。'], ['「何か変わったら教えて」', -5, 0, '曖昧 — 繰り返しそう。']] }
      ];
      var step, trust, def, log;
      function reset() { step = 0; trust = 50; def = 20; log = []; }
      reset();
      var choice = function (j) { if (step >= R.length) return; var o = R[step].opts[j]; trust = k.clamp(trust + o[1], 0, 100); def = k.clamp(def + o[2], 0, 100); log.push([step, j]); step++; L.update(); };
      ['A', 'B', 'C'].forEach(function (l, j) { L.button('発言 ' + l, function () { choice(j); }, j === 0 ? { primary: true } : undefined); });
      L.button('やり直す', function () { reset(); L.update(); });
      var oT = L.out('信頼'), oD = L.out('防衛反応');
      var g = k.g();
      L.on(function () {
        k.clear(g);
        k.t(30, 30, step < R.length ? 'ステップ ' + (step + 1) + ' / 4 · ' + R[step].stage : '会話終了', { w: 800, s: 17, p: g });
        var y = 58;
        if (log.length) {
          var l = log[log.length - 1], o = R[l[0]].opts[l[1]];
          var t1 = k.t(30, y + 14, '', { s: 15, p: g, w: 700 }); y += 22 * k.wrap(t1, 'あなた： ' + o[0], 70, 20);
          var t2 = k.t(30, y + 14, '', { s: 14, p: g, f: o[1] > 0 ? C.green : o[1] < 0 ? C.red : C.amber }); y += 20 * k.wrap(t2, '→ ' + o[3], 78, 18) + 8;
        }
        if (step < R.length) {
          if (R[step].them) { var t3 = k.t(30, y + 14, '', { s: 15, p: g, f: C.blue, w: 700 }); y += 22 * k.wrap(t3, '相手：“' + (def > 60 ? 'だから、精一杯やってるんですって。' : R[step].them) + '”', 70, 20) + 6; }
          R[step].opts.forEach(function (o, j) {
            var t = k.t(30, y + 16, '', { s: 15, p: g }); var n = k.wrap(t, ['A', 'B', 'C'][j] + '  ' + o[0], 72, 20);
            y += 20 * n + 10;
          });
        } else {
          k.t(30, y + 20, trust >= 80 && def <= 20 ? '✓ 2人で持つ計画。2週間後に一緒に見直します。' : '終わりはしましたが、信頼は揺らいでいます。事実、傾聴、共有の手順で、もう一度試しましょう。', { s: 16, w: 700, p: g, f: trust >= 80 ? C.green : C.red });
        }
        [['信頼', trust, C.teal], ['防衛反応', def, C.red]].forEach(function (m, i) {
          var x = 560 + i * 110;
          k.t(x + 40, 300 - 200 - 12, m[0], { a: 'middle', s: 13, dim: 1, p: g });
          k.box(x + 20, 100, 40, 200, { rx: 10, fill: 'var(--surface-2)' }, g);
          k.box(x + 20, 300 - 2 * m[1], 40, Math.max(4, 2 * m[1]), { rx: 10, fill: m[2], stroke: 'transparent' }, g);
          k.t(x + 40, 324, m[1] + '', { a: 'middle', s: 15, w: 800, p: g });
        });
        oT.set(trust + '', trust >= 70 ? 'good' : trust < 40 ? 'bad' : 'warn'); oD.set(def + '', def > 50 ? 'bad' : def < 25 ? 'good' : 'warn');
        L.say('1つの中に3つの会話：<b>何が起きたか</b>、<b>感情</b>、<b>アイデンティティ</b>（「自分は仕事ができるのか？」）。 ' + (def > 50 ? '身構えが強くなっています — 相手は自分のアイデンティティを守ろうとしています。' : '事実に基づき、好奇心を持って。'));
      });
    }
  };

  /* ======================= GROW coaching ======================= */
  LABS['coaching-grow'] = {
    title: 'GROWでコーチング：質問を仕分けよう',
    goal: '各コーチングの質問にGROWのステージを割り当てます。または「伝える？ 尋ねる？」で、伝えるべきときと尋ねるべきときを判断します。',
    h: 330,
    build: function (L) {
      var k = kit(L);
      var Q = shuffle(L, [['これで何を得たいですか？', 'G'], ['今、何が起きていますか？', 'R'], ['これまでに何を試しましたか？', 'R'], ['何ができる？', 'O'], ['ほかには？', 'O'], ['どれを、いつまでにやりますか？', 'W'], ['確信度は1〜10でどれくらい？', 'W'], ['成功とはどんな状態ですか？', 'G']], 4);
      var S = shuffle(L, [['火災報知器が鳴っているのに、エレベーターに向かう人がいます。', '教える', '緊急かつ安全の問題：伝える。'], ['入社初日の新人が、デプロイのチェックリストを必要としています。', '教える', 'まったくの新人：伝える（問うのは後で）。'], ['シニアエンジニアが、プレゼンをもっと上達させたい。', '尋ねる', '成長とスキル：問う。'], ['部下が、来週の手強いクライアントへの対応を相談してきました。', '尋ねる', '当事者意識：まず本人に何ができるかを問う。'], ['チームメイトが誤って本番データベースを削除しようとしています。', '教える', '安全かつ緊急：今すぐ伝える。']], 6);
      var mode = L.select({ label: 'モード', options: [['grow', 'GROWの質問を仕分け'], ['tell', '伝える？ 尋ねる？']], value: 'grow' });
      var st = { qi: 0, si: 0, placed: [], score: 0, n: 0, last: null };
      var btn = {};
      ['G', 'R', 'O', 'W', '教える', '尋ねる'].forEach(function (b) {
        btn[b] = L.button(b === 'G' ? 'G · 目標' : b === 'R' ? 'R · 現実' : b === 'O' ? 'O · 選択肢' : b === 'W' ? 'W · 意志' : b, function () { answer(b); });
      });
      L.button('最初から', function () { st = { qi: 0, si: 0, placed: [], score: 0, n: 0, last: null }; L.update(); });
      var oS = L.out('スコア');
      function answer(b) {
        if (mode.value === 'grow') {
          if (st.qi >= Q.length) return;
          var q = Q[st.qi], ok = q[1] === b; st.n++; if (ok) st.score++;
          st.placed.push([q[0], q[1], ok]); st.last = ok ? '✓ 前の回答：正解、 ' + q[1] : '✗ 前の回答：“' + q[0] + '” は ' + q[1]; st.qi++;
        } else {
          if (st.si >= S.length) return;
          var s = S[st.si], ok2 = s[1] === b; st.n++; if (ok2) st.score++;
          st.last = (ok2 ? '✓ ' : '✗ ') + '最後の問題 — ' + s[2]; st.si++;
        }
        L.update();
      }
      var g = k.g(), lastMode = 'grow';
      L.on(function () {
        if (mode.value !== lastMode) { lastMode = mode.value; st.last = null; }
        var grow = mode.value === 'grow';
        ['G', 'R', 'O', 'W'].forEach(function (b) { btn[b].style.display = grow ? '' : 'none'; });
        ['教える', '尋ねる'].forEach(function (b) { btn[b].style.display = grow ? 'none' : ''; });
        k.clear(g);
        if (grow) {
          var cur = Q[st.qi];
          k.t(30, 34, cur ? '質問 ' + (st.qi + 1) + ' / ' + Q.length + ':' : 'すべて分類完了 — GROW の会話が一通りそろいました。', { dim: 1, s: 14, p: g });
          if (cur) k.t(30, 66, '“' + cur[0] + '”', { s: 22, w: 800, p: g });
          if (st.last) k.t(30, 96, st.last, { s: 15, w: 700, f: st.last[0] === '✓' ? C.green : C.red, p: g });
          ['G', 'R', 'O', 'W'].forEach(function (s, i) {
            var x = 30 + i * 188;
            k.box(x, 118, 178, 200, { rx: 12 }, g);
            k.t(x + 12, 142, s + ' · ' + ['目標', '現状', '選択肢', '意志'][i], { s: 15, w: 800, f: [C.blue, C.amber, C.purple, C.teal][i], p: g });
            st.placed.filter(function (p) { return p[1] === s; }).forEach(function (p, j) {
              var t = k.t(x + 12, 170 + j * 44, '', { s: 14, p: g, f: p[2] ? 'var(--text)' : C.red });
              k.wrap(t, p[0], 22, 17);
            });
          });
        } else {
          var sc = S[st.si];
          k.t(30, 40, sc ? '状況 ' + (st.si + 1) + ' / ' + S.length : '完了', { dim: 1, s: 14, p: g });
          if (sc) { var t = k.t(30, 80, '', { s: 21, w: 800, p: g }); k.wrap(t, sc[0], 54, 28); }
          if (st.last) { var f = k.t(30, 190, '', { s: 16, w: 700, f: st.last[0] === '✓' ? C.green : C.red, p: g }); k.wrap(f, st.last, 64, 22); }
          k.line(60, 290, 740, 290, 'var(--line-strong)', 3, g);
          k.t(60, 316, '伝える：緊急、安全、入社したて', { s: 14, p: g, dim: 1 });
          k.t(740, 316, '尋ねる：成長、オーナーシップ、スキル', { a: 'end', s: 14, p: g, dim: 1 });
        }
        oS.set(st.score + ' / ' + st.n, st.n && st.score === st.n ? 'good' : '');
        L.say(grow ? 'GROW（アレクサンダー、ファイン＆ウィットモア、1980年代）：<b>目標</b> → <b>現実</b> → <b>選択肢</b> → <b>意志</b>。「ほかには？」のあとは、黙って待ちます。'
          : '伝えるのは早いですが、それは<b>あなたの</b>答えです。基本は尋ね、緊急、安全、入社したてのときは伝えます。');
      });
    }
  };
})();
