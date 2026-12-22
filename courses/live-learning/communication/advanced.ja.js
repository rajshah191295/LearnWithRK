/* Communication & Influence track — Advanced lessons (level 'adv'): difficult conversations,
 * influence without authority, handling objections.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); each step highlights the
 * note line(s) it illustrates (0-indexed, looked up by text with `at`, which throws if a line is missing).
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest), so a
 * deep link or fast-forward lands on the same picture as live playback.
 * People are simple schematic SVG figures; all names and companies are fictional.
 * CSS: advanced.css (every class and id prefixed cm3-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };

  /* step line lookup: at('text a', 'text b') -> index (or array of indexes) of the first note line containing each text */
  var finder = function (lines) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error('communication advanced: note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };

  /* show exactly the ids in `on` (space separated) among the toggleable ids `all` */
  var paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.trim()) a.show(on.trim());
  };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var sum = function (xs) { return xs.reduce(function (s, v) { return s + v; }, 0); };

  /* ---- a person: head, body, eyes, three mouths (ok / happy / sad) ---- */
  var FIG = '<svg class="cm3-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="cm3-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<circle class="cm3-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="cm3-eye" cx="27" cy="18.5" r="1.8"/><circle class="cm3-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="cm3-mo cm3-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="cm3-mo cm3-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="cm3-mo cm3-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b>' + name + '</b>' + (role ? '<small>' + role + '</small>' : ''), { w: 64, cls: 'cm3-fig ' + (cls || 'gray') + ' hidden' });
  };
  var mood = function (a, id, m) { a.rm(id, 'cm3-hap cm3-sad'); if (m) a.add(id, 'cm3-' + m); };
  /* speech bubble; tail: bl / br (down-left / down-right); 'think' = dashed thought bubble without a tail */
  var bub = function (id, x, y, w, tail, cls) { return I(id, x, y, '', { w: w, cls: 'cm3-bub cm3-' + tail + ' ' + (cls || 'gray') + ' hidden' }); };
  var tag = function (id, x, y, w, cls, html) { return I(id, x, y, html || '', { w: w, cls: 'cm3-tag ' + (cls || 'gray') + ' hidden' }); };
  var li = function (html, cls) { return '<div class="cm3-li' + (cls ? ' ' + cls : '') + '">' + html + '</div>'; };

  var S = [];

  /* ======================= 1. Difficult conversations ======================= */
  var dcCode = [
    '# 難しい対話（Stone, Patton & Heen）',
    '難しい話し合いは、実は 3 つの会話でできている',
    '',
    '# 1. 「何が起きたのか？」の会話',
    '- 「真実」を手放す：お互いに見ているデータが違う',
    '- 意図 ≠ 影響：悪意を決めつけない',
    '- 非難を「寄与」に置き換える：それぞれ何を加えたか？',
    '',
    '# 2. 感情の会話',
    '- 感情は問題の一部であり、雑音ではない',
    '- シンプルに名前を付ける：「もどかしく感じました」',
    '',
    '# 3. アイデンティティの会話',
    '- これは自分について何を意味するのか？（有能？ 善い人？）',
    '- 始める前に自分の足場を固める',
    '',
    '# 話し合いの進め方',
    '- 「第三の物語」（中立的な見方）から始める',
    '- 招き入れる：「あなたの側の事情を理解したいです」',
    '- 聴いて受け止め、それから自分の見方を伝える',
    '- 一緒に解決し、次のステップに合意する'
  ];
  var dcAt = finder(dcCode);
  /* days late per sprint (fixed data) */
  var DC_LATE = [2, 1, 3];
  var DC_TOT = sum(DC_LATE);
  if (DC_LATE.length !== 3 || DC_TOT !== 6) throw new Error('difficult-conversations: data');
  var DC_LAYERS = [
    ['何が起きたのか？', '事実、意図、寄与', 'blue'],
    ['感情', 'それぞれが感じていること', 'amber'],
    ['アイデンティティ', '自分について何を意味するか', 'purple']
  ];
  var DC_FLOW = ['第三の物語', '招き入れる', '聴く', '一緒に解決'];
  var DC_AGREE = [
    '各リリースの 2 日前に仕様を凍結',
    'Leo は日付へのリスクを水曜日までに知らせる',
    'Priya はスプリント開始時に日付を確定する',
    '次のスプリント後に 15 分の振り返り'
  ];
  var DC_ALL = ['cm3-d-sit', 'cm3-d-pri', 'cm3-d-leo', 'cm3-d-ice', 'cm3-d-tp', 'cm3-d-tl', 'cm3-d-tag',
    'cm3-d-flow', 'cm3-d-sp', 'cm3-d-sl', 'cm3-d-agr', 'cm3-d-moral'];
  var DC_BASE = 'cm3-d-pri cm3-d-leo';
  var dcLayer = function (a, k) {
    range(3).forEach(function (j) {
      a.rm('cm3-d-L' + j, 'cm3-on cm3-dim');
      if (k === 'all') return;
      a.add('cm3-d-L' + j, j === k ? 'cm3-on' : 'cm3-dim');
    });
  };
  var dcFlow = function (a, n) {
    range(DC_FLOW.length).forEach(function (j) {
      a.rm('cm3-d-f' + j, 'cm3-on cm3-done');
      if (j < n - 1) a.add('cm3-d-f' + j, 'cm3-done');
      if (j === n - 1) a.add('cm3-d-f' + j, 'cm3-on');
    });
  };
  /* one "inner story" step: layer k, Priya's thought, Leo's thought, tag text + tone, moods */
  var dcInner = function (a, k, tp, tl, tg, tt, mp, ml) {
    dcLayer(a, k);
    a.text('cm3-d-tp', tp); a.text('cm3-d-tl', tl);
    if (tg) { a.text('cm3-d-tag', tg); tone(a, 'cm3-d-tag', tt || 'gray'); }
    mood(a, 'cm3-d-pri', mp); mood(a, 'cm3-d-leo', ml);
    paint(a, DC_ALL, DC_BASE + ' cm3-d-ice cm3-d-tp cm3-d-tl' + (tg ? ' cm3-d-tag' : ''));
  };
  S.push({
    level: 'adv', id: 'difficult-conversations', title: '難しい対話', pillar: '対話', file: 'difficult-talk.md',
    tag: '難しい話し合いの下には <b>3 つの会話</b>があります。何が起きたのか、感情、そしてアイデンティティです。',
    code: dcCode.join('\n'),
    html: I('cm3-d-sit', 30, 14, '<b>状況</b> · Leo のリリースノートが 3 スプリント連続で遅れました： ' +
        DC_LATE.map(function (d, k) { return '<span class="chip red">S' + (k + 1) + ' +' + d + 'd</span>'; }).join(' ') +
        ' <span class="cm3-tot">= ' + DC_TOT + ' 日</span>', { w: 620, cls: 'cm3-sit hidden' }) +
      I('cm3-d-flow', 30, 14, DC_FLOW.map(function (f, k) {
        return '<span id="cm3-d-f' + k + '">' + (k + 1) + ' · ' + f + '</span>';
      }).join('<i>→</i>'), { w: 620, cls: 'cm3-flow hidden' }) +
      fig('cm3-d-pri', 50, 292, 'Priya', 'チームリーダー', 'blue') +
      fig('cm3-d-leo', 686, 292, 'Leo', 'ライター', 'amber') +
      I('cm3-d-ice', 296, 66, '<div class="cm3-icecap">口に出されること</div>' +
        DC_LAYERS.map(function (l, k) {
          return (k === 1 ? '<div class="cm3-water"><span>感じているが、口に出されないこと</span></div>' : '') +
            '<div id="cm3-d-L' + k + '" class="cm3-layer ' + l[2] + (k ? ' cm3-under' : '') + '"><b>' + (k + 1) + ' · ' + l[0] + '</b><small>' + l[1] + '</small></div>';
        }).join(''), { w: 208, cls: 'cm3-ice hidden' }) +
      bub('cm3-d-tp', 26, 120, 252, 'think', 'blue') +
      bub('cm3-d-tl', 522, 120, 252, 'think', 'amber') +
      tag('cm3-d-tag', 214, 318, 372, 'gray') +
      bub('cm3-d-sp', 36, 62, 420, 'bl', 'blue') +
      bub('cm3-d-sl', 352, 178, 420, 'br', 'amber') +
      I('cm3-d-agr', 196, 70, '<div class="hd">合意した次のステップ</div>' + DC_AGREE.map(function (t, k) {
        return li('<b>' + (k + 1) + '</b> ' + t);
      }).join(''), { w: 408, cls: 'card green hidden' }) +
      moral('cm3-d-moral', '自分の話をする前に、相手の物語に関心を持とう'),
    steps: [
      { line: dcAt('# 難しい対話', '難しい話し合いは'), say: 'Priya は、リリースノートの遅れについて Leo と話さなければなりません。難しい話し合いの下には、<b>3 つの会話</b>が同時に存在します。', run: function (a) {
        dcLayer(a, 'all'); mood(a, 'cm3-d-pri cm3-d-leo', null);
        paint(a, DC_ALL, DC_BASE + ' cm3-d-sit cm3-d-ice');
      }, wait: 3800 },
      { line: dcAt('# 1.', '- 「真実」を手放す'), say: '<b>何が起きたのか？</b> それぞれが違う情報を持っています。だから、それぞれ違う物語を持っています。', run: function (a) {
        dcInner(a, 0, '<small>Priya の考え</small>「Leo は締め切りを真剣に考えていない」',
          '<small>Leo の考え</small>「仕様は 2 回変わったし、日付が固定だとは誰も言わなかった」', '違うデータから組み立てられた 2 つの物語', 'blue', 'sad', 'sad');
      }, wait: 4000 },
      { line: dcAt('- 意図'), say: '<b>意図 ≠ 影響。</b>Priya への影響は現実のものです。しかし Leo の意図は見えません。決めつけずに、尋ねましょう。', run: function (a) {
        dcInner(a, 0, '<small>Priya への影響</small>リリースを直すために 2 回残業した。',
          '<small>Leo の意図</small>速さだけでなく、正確なノートにしたかった。', '影響は現実 · 意図は見えない：尋ねよう', 'amber', 'sad', null);
      }, wait: 4000 },
      { line: dcAt('- 非難を'), say: '<b>非難</b>（誰が悪いのか？）を<b>寄与</b>（それぞれが何をこの状況に加えたか？）に置き換えます。', run: function (a) {
        dcInner(a, 0, '<small>Priya の寄与</small>仕様を遅くに変えた。日付が固定だと伝えなかった。',
          '<small>Leo の寄与</small>遅れを知らせなかった。尋ねずに待っていた。', '非難は過去を見る · 寄与は未来を見る', 'green', null, null);
      }, wait: 4000 },
      { line: dcAt('# 2.', '- 感情は', '- シンプルに名前を付ける'), say: '<b>感情</b>は問題の一部です。自分の感情として、シンプルに名前を付けましょう。「もどかしく感じました」。', run: function (a) {
        dcInner(a, 1, '<small>Priya の感情</small>もどかしい · 心配 · 少し報われない',
          '<small>Leo の感情</small>恥ずかしい · 身構えている', '「もどかしく感じました」と言う。「あなたのせいで腹が立った」ではない', 'amber', 'sad', 'sad');
      }, wait: 4000 },
      { line: dcAt('# 3.', '- これは自分', '- 始める前に'), say: '<b>アイデンティティ</b>：お互いに心の中で「これは自分について何を意味するのか？」と問いかけています。始める前に自分の足場を固めましょう。', run: function (a) {
        dcInner(a, 2, '<small>Priya の迷い</small>「これを持ち出したら、厳しいリーダーだと思われる？」',
          '<small>Leo の迷い</small>「これは自分の仕事ぶりがダメだということ？」', '1 つの問題 ≠ あなたという人', 'purple', null, 'sad');
      }, wait: 4000 },
      { line: dcAt('- 「第三の物語」', '- 招き入れる'), say: '<b>第三の物語</b>（中立的な観察者ならどう言うか）から始め、Leo の見方を<b>招き入れ</b>ます。', run: function (a) {
        dcFlow(a, 2); mood(a, 'cm3-d-pri', null); mood(a, 'cm3-d-leo', null);
        a.text('cm3-d-sp', '「リリースノートが 3 スプリント連続で期日より後になっています。あなたの側で何が起きているのかを理解したいですし、私にどう影響したかもお伝えしたいです」');
        paint(a, DC_ALL, DC_BASE + ' cm3-d-flow cm3-d-sp');
      }, wait: 4200 },
      { line: dcAt('- 聴いて受け止め'), say: '反論する前に<b>聴いて受け止め</b>ましょう。聞いたことを言い換えて返します。同意する必要はありません。', run: function (a) {
        dcFlow(a, 3); mood(a, 'cm3-d-pri', null); mood(a, 'cm3-d-leo', null);
        a.text('cm3-d-sl', '「仕様がずっと変わり続けていて、間違ったノートを出したくなかったんです」');
        a.text('cm3-d-sp', '「つまり品質を守ろうとしていて、仕様の変更でそれが難しくなっていたのですね。よくわかります。私にとっては、ノートの遅れで 2 晩残業することになりました」');
        paint(a, DC_ALL, DC_BASE + ' cm3-d-flow cm3-d-sp cm3-d-sl');
      }, wait: 4600 },
      { line: dcAt('- 一緒に解決'), say: 'そして<b>一緒に解決</b>します。お互いが何かを変え、次のステップを書き留めます。', run: function (a) {
        dcFlow(a, 4); mood(a, 'cm3-d-pri cm3-d-leo', 'hap');
        paint(a, DC_ALL, DC_BASE + ' cm3-d-flow cm3-d-agr cm3-d-moral');
      }, wait: 4200 }
    ]
  });

  /* ======================= 2. Influence without authority ======================= */
  var iwCode = [
    '# 権限に頼らない影響力',
    '人に命令はできない。でも「イエス」は勝ち取れる',
    '',
    '# 1. マップ：ステークホルダーを整理する（権力 × 関心度）',
    '- 権力 高・関心度 高 → 密接に関与する',
    '- 権力 高・関心度 低 → 満足を保つ',
    '- 権力 低・関心度 高 → 情報を共有し続ける',
    '- 権力 低・関心度 低 → 様子を見る',
    '',
    '# 2. 知る：それぞれが何を大切にしているか',
    '- 何を大切にしているか？ 何を心配しているか？',
    '',
    '# 3. 返報性（Cohen & Bradford：「通貨」）',
    '- 先に与える：支援、情報、功績、注目度',
    '- 相手の通貨で支払う。自分の通貨ではなく',
    '',
    '# 4. 協力者の輪をつくる',
    '- まず味方から始め、重要なスポンサーを 1 人得る',
    '- 初期の支持者に他の人を巻き込んでもらう',
    '',
    '# 5. 依頼する',
    '- 小さく、具体的で、イエスと言いやすく',
    '- 倫理的に：圧力なし、裏取引なし'
  ];
  var iwAt = finder(iwCode);
  /* stakeholders: [name, role, interest 0-10, power 0-10, cares about, worries, their currency, Maya's offer] */
  var IW = [
    ['Lena', 'プロダクト担当 VP', 8, 9, 'ユーザーに愛されるロードマップ', '会議がまた増える', 'インサイト', '顧客の生の声'],
    ['Dana', 'エンジニアリング部長', 3, 8, 'チームの集中', '開発時間が減る', '時間', '想定外のバグが減る'],
    ['Omar', 'サポートリーダー', 9, 4, '話を聞いてもらうこと', '誰もチケットを読まない', '注目度', '彼のチームが発表する'],
    ['Kai', '営業マネージャー', 6, 2, '成約', '顧客を失う', '情報', '修正情報をいち早く'],
    ['Sam', '経理', 2, 2, '予算', '隠れたコスト', '—', '1 行のメモ：新たな支出なし']
  ];
  var IW_Q = { close: ['密接に関与する', 'purple'], sat: ['満足を保つ', 'blue'], inf: ['情報を共有し続ける', 'green'], mon: ['様子を見る', 'gray'] };
  var iwQuad = function (s) { return s[3] > 5 ? (s[2] > 5 ? 'close' : 'sat') : (s[2] > 5 ? 'inf' : 'mon'); };
  var IW_QS = IW.map(iwQuad);
  if (IW_QS.join(' ') !== 'close sat inf inf mon') throw new Error('influence-without-authority: grid data');
  /* plot area: interest 0..10 → x 70..430, power 0..10 → y 340..40 */
  var iwX = function (s) { return 70 + s[2] * 36; }, iwY = function (s) { return 340 - s[3] * 30; };
  /* supporters by step (indexes into IW) */
  var IW_SUP = { give: [2], allies: [2, 0], wide: [2, 0, 1, 3] };
  if (IW_SUP.wide.length !== 4) throw new Error('influence-without-authority: coalition data');
  var IW_ME = { x: 486, y: 298 };
  var IW_MEC = [IW_ME.x + 32, IW_ME.y + 32];
  var IW_ALL = ['cm3-i-map', 'cm3-i-ax', 'cm3-i-me', 'cm3-i-side', 'cm3-i-ask', 'cm3-i-moral'].concat(ids('cm3-i-q', 4), ids('cm3-i-s', IW.length));
  var IW_DOTS = ids('cm3-i-s', IW.length).join(' ');
  var IW_QLAB = ids('cm3-i-q', 4).join(' ');
  var IW_WIRES = ['cm3-i-w0', 'cm3-i-w1', 'cm3-i-w2', 'cm3-i-w3'];
  /* wires: Maya→Omar, Maya→Lena, Lena→Dana, Omar→Kai */
  var IW_WDEF = [[IW_MEC, 2], [IW_MEC, 0], [0, 1], [2, 3]];
  var iwPt = function (p) { return typeof p === 'number' ? [iwX(IW[p]), iwY(IW[p])] : p; };
  var iwWires = function (a, n) { IW_WIRES.forEach(function (w, k) { if (k < n) a.draw(w); else a.rm(w, 'drawn'); }); };
  /* dot tones: 'gray' all, 'quad' by quadrant, or supporters list */
  var iwDots = function (a, mode, sup) {
    IW.forEach(function (s, k) {
      var t = 'gray';
      if (mode === 'quad') t = IW_Q[IW_QS[k]][1];
      if (mode === 'sup') t = sup.indexOf(k) >= 0 ? 'green' : 'gray';
      tone(a, 'cm3-i-s' + k, t);
      a.rm('cm3-i-s' + k, 'cm3-sponsor');
    });
    if (mode === 'sup' && sup.indexOf(0) >= 0) a.add('cm3-i-s0', 'cm3-sponsor');
  };
  var iwSide = function (a, html, t) { a.text('cm3-i-side', html); tone(a, 'cm3-i-side', t || 'gray'); };
  var iwCount = function (sup) { return '<div class="cm3-count"><b>' + sup.length + ' / ' + IW.length + '</b> 人が支持</div>'; };
  S.push({
    level: 'adv', id: 'influence-without-authority', title: '権限に頼らない影響力', pillar: '影響力', file: 'stakeholders.md',
    tag: '部下がいなくても大丈夫。ステークホルダーを<b>マップ</b>し、相手の通貨で<b>先に与え</b>、<b>協力者の輪</b>を広げましょう。',
    code: iwCode.join('\n'),
    html: svg(
      '<g id="cm3-i-ax" class="cm3-axg hidden"><path class="cm3-axis" d="M 70 340 L 432 340 M 70 340 L 70 36"/>' +
      '<path class="cm3-mid" d="M 250 40 L 250 340 M 70 190 L 430 190"/></g>' +
      IW_WDEF.map(function (w, k) {
        var p = iwPt(w[0]), q = iwPt(w[1]);
        return wire(IW_WIRES[k], 'M ' + p[0] + ' ' + p[1] + ' L ' + q[0] + ' ' + q[1], { cls: 'cm3-wire', marker: 'none' });
      }).join('')) +
      I('cm3-i-map', 30, 14, '<span class="region-l">ステークホルダーマップ</span><span class="cm3-ax cm3-axy">↑ 権力</span><span class="cm3-ax cm3-axx">関心度 →</span>', { w: 430, h: 372, cls: 'region cm3-map hidden' }) +
      [['close', 256, 168], ['sat', 76, 168], ['inf', 256, 318], ['mon', 76, 318]].map(function (q, k) {
        return I('cm3-i-q' + k, q[1], q[2], IW_Q[q[0]][0], { cls: 'cm3-qlab ' + IW_Q[q[0]][1] + ' hidden' });
      }).join('') +
      IW.map(function (s, k) {
        return I('cm3-i-s' + k, iwX(s) - 15, iwY(s) - 15, '<b>' + s[0].charAt(0) + '</b><small>' + s[0] + ' · ' + s[1] + '</small>', { w: 30, h: 30, cls: 'cm3-dot gray hidden' });
      }).join('') +
      fig('cm3-i-me', IW_ME.x, IW_ME.y, 'Maya', 'アナリスト · 部下なし', 'blue') +
      I('cm3-i-side', 484, 64, '', { w: 296, cls: 'card gray hidden' }) +
      bub('cm3-i-ask', 476, 150, 300, 'bl', 'blue') +
      moral('cm3-i-moral', 'マップし、先に与え、味方を増やす。そして小さく誠実に依頼する'),
    steps: [
      { line: iwAt('# 権限に頼らない影響力', '人に命令はできない'), say: 'Maya は毎月の<b>顧客インサイトレビュー</b>を始めたいと考えています。しかし、イエスと言ってもらう必要がある人は誰も彼女の部下ではありません。', run: function (a) {
        iwWires(a, 0); iwDots(a, 'gray'); mood(a, 'cm3-i-me', null);
        iwSide(a, '<div class="hd">Maya の目標</div>' + li('プロダクト、エンジニアリング、サポート、営業と一緒に、顧客フィードバックを毎月 30 分レビューする。') +
          li('彼女はアナリストで、誰に対しても<b>権限がない</b>。'), 'blue');
        paint(a, IW_ALL, 'cm3-i-me cm3-i-side');
      }, wait: 4000 },
      { line: iwAt('# 1. マップ'), say: 'ステップ 1：一人ひとりを権力（止めたり予算を出したりできるか？）と関心度（どれだけ自分に関係するか？）で<b>マップ</b>します。', run: function (a) {
        iwWires(a, 0); iwDots(a, 'gray');
        iwSide(a, '<div class="hd">スコア · 0–10</div><div class="cm3-tbl"><span></span><i>関心度</i><i>権力</i>' +
          IW.map(function (s) { return '<span>' + s[0] + '</span><b>' + s[2] + '</b><b>' + s[3] + '</b>'; }).join('') + '</div>', 'gray');
        paint(a, IW_ALL, 'cm3-i-map cm3-i-ax cm3-i-me cm3-i-side ' + IW_DOTS);
      }, wait: 4000 },
      { line: iwAt('- 権力 高・関心度 高', '- 権力 高・関心度 低', '- 権力 低・関心度 高', '- 権力 低・関心度 低'), say: '象限ごとに接し方を変えます。密接に関与する、満足を保つ、情報を共有し続ける、または様子を見るだけにします。', run: function (a) {
        iwWires(a, 0); iwDots(a, 'quad');
        iwSide(a, '<div class="hd">接し方</div>' + ['close', 'sat', 'inf', 'mon'].map(function (q) {
          var who = IW.filter(function (s, k) { return IW_QS[k] === q; }).map(function (s) { return s[0]; });
          return li('<b class="cm3-q-' + IW_Q[q][1] + '">' + IW_Q[q][0] + '</b> · ' + who.join(', '));
        }).join(''), 'purple');
        paint(a, IW_ALL, 'cm3-i-map cm3-i-ax cm3-i-me cm3-i-side ' + IW_DOTS + ' ' + IW_QLAB);
      }, wait: 4200 },
      { line: iwAt('# 2. 知る', '- 何を大切に'), say: 'ステップ 2：一人ひとりが何を<b>大切にしているか</b>、何を<b>心配しているか</b>を知ります。たいていは尋ねればわかります。', run: function (a) {
        iwWires(a, 0); iwDots(a, 'quad');
        iwSide(a, '<div class="hd">大切にしていること · 心配事</div>' + IW.slice(0, 4).map(function (s) {
          return li('<b>' + s[0] + '</b> ' + s[4] + ' · <em>' + s[5] + '</em>');
        }).join(''), 'amber');
        paint(a, IW_ALL, 'cm3-i-map cm3-i-ax cm3-i-me cm3-i-side ' + IW_DOTS + ' ' + IW_QLAB);
      }, wait: 4200 },
      { line: iwAt('# 3. 返報性', '- 先に与える'), say: 'ステップ 3：<b>先に与えます</b>。Maya は Omar に、上位のサポート課題をまとめたレポートを送ります。見返りを求めない支援です。', run: function (a) {
        iwWires(a, 0); iwDots(a, 'sup', IW_SUP.give); mood(a, 'cm3-i-me', null);
        iwSide(a, '<div class="hd">与えられる通貨</div><div class="cm3-chips"><span class="chip blue">支援</span><span class="chip green">情報</span>' +
          '<span class="chip amber">功績</span><span class="chip purple">注目度</span></div>' + li('Maya → Omar：「チケットのテーマ上位 10 件」レポート') + iwCount(IW_SUP.give), 'green');
        paint(a, IW_ALL, 'cm3-i-map cm3-i-ax cm3-i-me cm3-i-side ' + IW_DOTS);
        a.send('cm3-i-me', 'cm3-i-s2', 'レポート', 'ok');
      }, wait: 4000 },
      { line: iwAt('- 相手の通貨'), say: '<b>相手</b>が価値を置くものを提供します。Dana は開発時間を大切にしているので、Maya は「顧客への共感」ではなく、想定外のバグが減ることを話します。', run: function (a) {
        iwWires(a, 0); iwDots(a, 'sup', IW_SUP.give);
        iwSide(a, '<div class="hd">相手の通貨 → Maya の提供</div>' + IW.slice(0, 4).map(function (s) {
          return li('<b>' + s[0] + '</b> <i class="cm3-cur">' + s[6] + '</i> ' + s[7]);
        }).join(''), 'green');
        paint(a, IW_ALL, 'cm3-i-map cm3-i-ax cm3-i-me cm3-i-side ' + IW_DOTS);
      }, wait: 4400 },
      { line: iwAt('# 4. 協力者の輪', '- まず味方から'), say: 'ステップ 4：味方（Omar）と<b>協力者の輪</b>をつくり、重要な<b>スポンサー</b>（Lena）を 1 人得ます。', run: function (a) {
        iwWires(a, 2); iwDots(a, 'sup', IW_SUP.allies); mood(a, 'cm3-i-me', 'hap');
        iwSide(a, '<div class="hd">協力者の輪</div>' + li('<b>Omar</b> 味方：チームの課題に耳を傾けてもらえる') +
          li('<b>Lena</b> スポンサー ★：ロードマップのために顧客の生の声が欲しい') + iwCount(IW_SUP.allies), 'green');
        paint(a, IW_ALL, 'cm3-i-map cm3-i-ax cm3-i-me cm3-i-side ' + IW_DOTS);
      }, wait: 4000 },
      { line: iwAt('- 初期の支持者'), say: '支持者が他の人を巻き込みます。Lena が Dana を安心させ、Omar が Kai に伝えます。Sam には情報を共有するだけです。', run: function (a) {
        iwWires(a, 4); iwDots(a, 'sup', IW_SUP.wide); mood(a, 'cm3-i-me', 'hap');
        iwSide(a, '<div class="hd">協力者の輪が広がる</div>' + li('Lena → <b>Dana</b>：「バグのトリアージが減るはずよ」') +
          li('Omar → <b>Kai</b>：「君の顧客の課題を最優先にするよ」') + li('<b>Sam</b>：短いメモ。新たな支出なし') + iwCount(IW_SUP.wide), 'green');
        paint(a, IW_ALL, 'cm3-i-map cm3-i-ax cm3-i-me cm3-i-side ' + IW_DOTS);
      }, wait: 4200 },
      { line: iwAt('# 5. 依頼', '- 小さく', '- 倫理的に'), say: 'ステップ 5：<b>小さく具体的な</b>依頼をします。大きな約束ではなく試行として、誠実に伝えます。', run: function (a) {
        iwWires(a, 4); iwDots(a, 'sup', IW_SUP.wide); mood(a, 'cm3-i-me', 'hap');
        a.text('cm3-i-ask', '「来月、30 分のレビューを <b>1 回</b>だけ試して、続けるかどうかを一緒に決めませんか？」');
        paint(a, IW_ALL, 'cm3-i-map cm3-i-ax cm3-i-me cm3-i-ask cm3-i-moral ' + IW_DOTS);
      }, wait: 4200 }
    ]
  });

  /* ======================= 3. Handling objections ======================= */
  var hoCode = [
    '# 反論への対応',
    '反論は関心の表れであり、攻撃ではない',
    '',
    '# ループ',
    '1. 受け止める：聞いたことを示す',
    '   「もっともな懸念です」',
    '2. 探る：答える前に尋ねる',
    '   「何が一番気がかりですか？」',
    '3. 応える：本当の懸念に答える',
    '   - 根拠、選択肢、または小さな試行',
    '4. 確認する：「これで解消できましたか？」',
    '',
    '# 反論の 3 つの種類',
    '- 誤解 → 事実を明確にする',
    '- 本当の欠点 → 認めて、トレードオフを示す',
    '- 隠れた懸念 → 表に出るまで探り続ける',
    '',
    '# 避けること',
    '✗ すぐに言い返す（「いいえ、それは違います」）',
    '✗ 「はい、でも…」（受け止めを打ち消す）',
    '✗ 実際のコストをなかったことにする'
  ];
  var hoAt = finder(hoCode);
  /* licence numbers (fixed data) */
  var HO = { seats: 12, now: 8, next: 11 };
  var HO_NOW = HO.seats * HO.now, HO_NEXT = HO.seats * HO.next, HO_DIFF = HO_NEXT - HO_NOW;
  if (HO_NOW !== 96 || HO_NEXT !== 132 || HO_DIFF !== 36) throw new Error('handling-objections: data');
  var HO_LOOP = ['受け止める', '探索', '応える', 'Check（評価）'];
  var HO_TYPES = [
    ['誤解', 'blue', '「チケット履歴が全部消えてしまう」', '明確にする：履歴は移行され、旧ツールは読み取り専用で残る。'],
    ['本当の欠点', 'amber', '「慣れるまで作業が遅くなる」', '認める。トレードオフと、影響の抑え方を示す。'],
    ['隠れた懸念', 'purple', '「高すぎる」→ 本音：前回の移行がうまくいかなかった', '本当の心配が表に出るまで探り続ける。']
  ];
  var HO_ALL = ['cm3-h-loop', 'cm3-h-alex', 'cm3-h-ben', 'cm3-h-cara', 'cm3-h-ba', 'cm3-h-bb', 'cm3-h-bc', 'cm3-h-tag',
    'cm3-h-resp', 'cm3-h-avoid', 'cm3-h-moral'].concat(ids('cm3-h-t', HO_TYPES.length));
  var HO_PPL = 'cm3-h-loop cm3-h-alex cm3-h-ben cm3-h-cara';
  /* loop state: k = current step (-1 none), done = steps before k marked done ('all' = every step done) */
  var hoLoop = function (a, k) {
    range(4).forEach(function (j) {
      a.rm('cm3-h-l' + j, 'cm3-on cm3-done');
      if (k === 'all' || j < k) a.add('cm3-h-l' + j, 'cm3-done');
      else if (j === k) a.add('cm3-h-l' + j, 'cm3-on');
    });
  };
  var hoSay = function (a, id, html, t) { a.text(id, html); tone(a, id, t); };
  S.push({
    level: 'adv', id: 'handling-objections', title: '反論への対応', pillar: '説得', file: 'objections.md',
    tag: '反論は関心の表れとして扱います。<b>受け止め</b>、<b>探り</b>、<b>応え</b>、そして確認します。',
    code: hoCode.join('\n'),
    html: I('cm3-h-loop', 30, 14, HO_LOOP.map(function (s, k) {
        return '<span id="cm3-h-l' + k + '"><b>' + (k + 1) + '</b> ' + s + '</span>';
      }).join('<i>→</i>') + '<i class="cm3-back">↺</i>', { w: 620, cls: 'cm3-flow cm3-loop hidden' }) +
      fig('cm3-h-alex', 60, 292, 'Alex', '提案者', 'blue') +
      fig('cm3-h-cara', 580, 292, 'Cara', 'チームリーダー', 'green') +
      fig('cm3-h-ben', 690, 292, 'Ben', '経理', 'amber') +
      bub('cm3-h-ba', 36, 80, 350, 'bl', 'blue') +
      bub('cm3-h-bb', 414, 172, 350, 'br', 'amber') +
      bub('cm3-h-bc', 300, 172, 340, 'br', 'green') +
      tag('cm3-h-tag', 196, 318, 340, 'gray') +
      I('cm3-h-resp', 222, 62, '<div class="hd">本当の懸念に応える</div>' +
        '<div class="cm3-sub">コスト · ' + HO.seats + ' 席</div>' +
        '<div class="field"><i>現在 ' + HO.seats + ' × $' + HO.now + '</i><b>$' + HO_NOW + '/月</b></div>' +
        '<div class="field"><i>TrackFlow ' + HO.seats + ' × $' + HO.next + '</i><b>$' + HO_NEXT + '/月</b></div>' +
        '<div class="field cm3-diff"><i>差額</i><b>+$' + HO_DIFF + '/月</b></div>' +
        '<div class="cm3-sub">切り替え</div>' +
        li('まず 1 チームで 2 週間のパイロット') + li('全員が移る前にインポートをテスト') + li('旧ツールは 3 か月間、読み取り専用で残す'),
        { w: 350, cls: 'card green hidden' }) +
      HO_TYPES.map(function (t, k) {
        return I('cm3-h-t' + k, 30 + k * 250, 66, '<div class="hd">' + t[0] + '</div><div class="cm3-q">' + t[2] + '</div><div class="cm3-p">' + t[3] + '</div>',
          { w: 236, h: 196, cls: 'card ' + t[1] + ' hidden' });
      }).join('') +
      I('cm3-h-avoid', 404, 66, '<div class="hd">避けること</div>' +
        li('✗ 「いいえ、それは違います」：相手はさらに身構える', 'cm3-no') +
        li('✗ 「はい、でも…」：「でも」が「はい」を打ち消す', 'cm3-no') +
        li('✗ 実際のコストを隠す：信頼が下がる', 'cm3-no') +
        li('✓ 「もっともですね。詳しく聞かせてください…」', 'cm3-yes'), { w: 370, cls: 'card red hidden' }) +
      moral('cm3-h-moral', '答える前に、反論を理解しよう'),
    steps: [
      { line: hoAt('# 反論への対応', '反論は関心の表れ'), say: 'Alex が新しいチケットツールを提案します。Ben はすぐに反論します。反論は彼が<b>関心を持っている</b>ということであり、攻撃ではありません。', run: function (a) {
        hoLoop(a, -1); mood(a, 'cm3-h-alex cm3-h-cara', null); mood(a, 'cm3-h-ben', 'sad');
        hoSay(a, 'cm3-h-ba', '「来四半期、チームを <b>TrackFlow</b> に移行することを提案します」', 'blue');
        hoSay(a, 'cm3-h-bb', '「高すぎます」', 'amber');
        paint(a, HO_ALL, HO_PPL + ' cm3-h-ba cm3-h-bb');
      }, wait: 3800 },
      { line: hoAt('✗ すぐに言い返す', '✗ 「はい、でも'), say: '反射的に<b>言い返し</b>たくなります。強く見えますが、相手はさらに身構えてしまいます。', run: function (a) {
        hoLoop(a, -1); mood(a, 'cm3-h-alex', null); mood(a, 'cm3-h-ben', 'sad'); mood(a, 'cm3-h-cara', 'sad');
        hoSay(a, 'cm3-h-ba', '「いいえ、実際は安いんです。はい、高くはなりますが、<b>でも</b>要点がわかっていませんよ」', 'red');
        hoSay(a, 'cm3-h-bb', '「それなら反対です」', 'amber');
        a.text('cm3-h-tag', '押す → 押し返される'); tone(a, 'cm3-h-tag', 'red');
        paint(a, HO_ALL, HO_PPL + ' cm3-h-ba cm3-h-bb cm3-h-tag');
      }, wait: 3800 },
      { line: hoAt('1. 受け止める', '「もっともな'), say: '① <b>受け止める</b>：聞いたことを示します。同意ではありませんが、場の温度を下げます。', run: function (a) {
        hoLoop(a, 0); mood(a, 'cm3-h-alex cm3-h-cara', null); mood(a, 'cm3-h-ben', null);
        hoSay(a, 'cm3-h-ba', '「もっともな懸念です。今四半期は予算が厳しいですからね」', 'blue');
        paint(a, HO_ALL, HO_PPL + ' cm3-h-ba');
      }, wait: 3600 },
      { line: hoAt('2. 探る', '「何が一番'), say: '② <b>探る</b>：答える前に尋ねます。最初の反論が本当の理由でないことはよくあります。', run: function (a) {
        hoLoop(a, 1); mood(a, 'cm3-h-alex cm3-h-cara cm3-h-ben', null);
        hoSay(a, 'cm3-h-ba', '「一番気がかりなのはどちらですか？ ライセンス価格ですか、それとも切り替えですか？」', 'blue');
        hoSay(a, 'cm3-h-bb', '「正直に言うと、前回の移行は 3 週間かかって、チケット履歴が消えたんです」', 'amber');
        a.text('cm3-h-tag', '本当の懸念が表に出た'); tone(a, 'cm3-h-tag', 'purple');
        paint(a, HO_ALL, HO_PPL + ' cm3-h-ba cm3-h-bb cm3-h-tag');
      }, wait: 4200 },
      { line: hoAt('3. 応える', '- 根拠'), say: '③ 本当の懸念に<b>応える</b>：コスト（月額 +$' + HO_DIFF + ' の増加）は正直に伝え、切り替えを安全に進めます。', run: function (a) {
        hoLoop(a, 2); mood(a, 'cm3-h-alex cm3-h-cara cm3-h-ben', null);
        paint(a, HO_ALL, HO_PPL + ' cm3-h-resp');
      }, wait: 4400 },
      { line: hoAt('4. 確認する'), say: '④ <b>確認する</b>：懸念が解消したかを尋ねます。解消していなければ、もう一度ループを回します。', run: function (a) {
        hoLoop(a, 3); mood(a, 'cm3-h-alex cm3-h-ben', 'hap'); mood(a, 'cm3-h-cara', null);
        hoSay(a, 'cm3-h-ba', '「これで懸念は解消できましたか？」', 'blue');
        hoSay(a, 'cm3-h-bb', '「おおむね。パイロットでのインポートがうまくいけば賛成です」', 'amber');
        paint(a, HO_ALL, HO_PPL + ' cm3-h-ba cm3-h-bb');
      }, wait: 3800 },
      { line: hoAt('# 反論の 3 つの種類', '- 誤解', '- 隠れた懸念'), say: '反論には 3 つの種類があります。<b>誤解</b>は明確にし、<b>隠れた懸念</b>は探り続けます。', run: function (a) {
        hoLoop(a, 'all'); mood(a, 'cm3-h-alex cm3-h-cara cm3-h-ben', null);
        paint(a, HO_ALL, HO_PPL + ' ' + ids('cm3-h-t', HO_TYPES.length).join(' '));
      }, wait: 4400 },
      { line: hoAt('- 本当の欠点', '✗ 実際のコスト'), say: '<b>本当の欠点</b>には誠実に向き合います。認めたうえで、トレードオフと影響の抑え方を示します。', run: function (a) {
        hoLoop(a, 2); mood(a, 'cm3-h-alex', null); mood(a, 'cm3-h-cara', 'hap'); mood(a, 'cm3-h-ben', null);
        hoSay(a, 'cm3-h-bc', '「全員が慣れるまで作業が遅くなります」', 'green');
        hoSay(a, 'cm3-h-ba', '「そのとおりです。最初の 1 週間は遅くなると見込んでください。1 時間のトレーニングと早見表で助けになります」', 'blue');
        paint(a, HO_ALL, HO_PPL + ' cm3-h-ba cm3-h-bc');
      }, wait: 4200 },
      { line: hoAt('# 避けること', '✗ すぐに言い返す', '✗ 「はい、でも', '✗ 実際のコスト'), say: '言い返すこと、「はい、でも…」、コストを隠すことは避けましょう。まず聴き、それから本当の懸念に答えます。', run: function (a) {
        hoLoop(a, 'all'); mood(a, 'cm3-h-alex cm3-h-cara cm3-h-ben', 'hap');
        hoSay(a, 'cm3-h-ba', '「ありがとうございます。その質問のおかげで計画が良くなりました」', 'blue');
        paint(a, HO_ALL, HO_PPL + ' cm3-h-ba cm3-h-avoid cm3-h-moral');
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'difficult-conversations': {
      facts: [
        ['3 つの対話', 'Stone、Patton & Heen の著書『Difficult Conversations』より：何が起きたのか、感情、アイデンティティ'],
        ['違うデータ', '人は気づくことも覚えていることも違うため、それぞれの物語は本人にとって真実に感じられます'],
        ['意図と影響', '私たちは他人を影響で、自分を意図で判断しがちです。この 2 つを切り分けましょう'],
        ['寄与', 'それぞれが問題に何を加えたのかを問います。非難せずに変化を可能にします'],
        ['第三の物語', '2 つの見方のずれを中立的な観察者ならどう説明するか。落ち着いて始めるための方法です']
      ],
      pitfalls: [
        '相手の人柄についての結論から切り出す（「あなたは気にしていない」）。',
        '感情を隠しすぎて、本当の問題が表に出てこない。',
        '相手の物語を理解する前に、どちらが正しいかを言い争う。',
        '落ち着いた個別の場が必要なのに、人前やチャットで話し合う。',
        '明確な次のステップを決めずに終える。同じ問題が再発します。'
      ],
      uses: [
        '締め切りを何度も守れないチームメイトと話す。',
        '顧客にプロジェクトの遅延を伝える。',
        '会議での振る舞いが気になる同僚と話す。'
      ],
      interview: [
        { q: '同僚との難しい対話をどう始めますか？', a: '3 つの会話を考え抜いて準備し、中立的な「第三の物語」から始めます。相手の見方を招き入れ、聴いて受け止め、自分の見方と感情を伝え、一緒に次のステップに合意します。' },
        { q: '非難と寄与の違いは何ですか？', a: '非難は誰が悪いのかを問い、過去を見ます。寄与はそれぞれが何をしてこの状況に至ったのかを問うため、各自がこれから何かを変えられます。' }
      ]
    },

    'influence-without-authority': {
      facts: [
        ['権力・関心度グリッド', 'よく使われるステークホルダーマップ（Mendelow と結び付けられることが多い）：密接に関与する、満足を保つ、情報を共有し続ける、様子を見る'],
        ['通貨', 'Cohen & Bradford の考え方：人は自分が価値を置くもの（支援、情報、評価、注目度、時間）をやり取りしています'],
        ['返報性', 'Cialdini の原理の 1 つ：人は受けた助けを返そうとします。先に、心から与えましょう'],
        ['スポンサー', '道を開き、アイデアに信頼性を与えてくれる上位の支持者'],
        ['小さく頼む', '期間を区切った試行は恒久的な変更より受け入れやすく、根拠も生まれます']
      ],
      pitfalls: [
        '相手の言葉ではなく自分の言葉で、全員に同じように売り込む。',
        '返報性を裏取引や取り立てる貸しとして扱う。誠実な支援であるべきです。',
        '静かにあなたを止められる、権力が高く関心度が低い人を無視する。',
        'うまくいくところを誰も見ていないうちに、大きな約束を求める。'
      ],
      uses: [
        '他チームに共通のツールやプロセスを採用してもらう。',
        '個人貢献者としてチーム横断の取り組みを始める。',
        '自分では承認できない改善のために予算や時間を獲得する。'
      ],
      interview: [
        { q: '権限のない相手にどのように影響を与えてきましたか？', a: '重要な人を権力と関心度でマップし、それぞれが大切にしていることを知り、相手が価値を置く形で先に支援し、味方とスポンサーを得てから、小さな試行をお願いしました。' },
        { q: '影響力における「通貨」とは何ですか？', a: 'あなたが提供できる、相手が価値を置くもの（支援、情報、功績、注目度、節約できる時間）です。自分の通貨ではなく相手の通貨で支払うとき、最も影響力を発揮できます。' }
      ]
    },

    'handling-objections': {
      facts: [
        ['受け止める', '懸念を聞いたことを示します。同意と同じではありません'],
        ['探索', 'オープンな質問（「何が一番気がかりですか？」）で、別のより深い懸念が見えてくることがよくあります'],
        ['応える', '種類に合わせて応えます。誤解には事実を、本当の欠点には誠実さとトレードオフを'],
        ['Check（評価）', '懸念が解消したことを確かめます。解消していなければ、もう一度ループを回します'],
        ['「はい、そして…」', '受け止めを保ちます。「はい、でも…」は聞き手の耳には受け止めを打ち消すように聞こえがちです']
      ],
      pitfalls: [
        '本当の反論を見つけずに、最初の反論にすぐ答えてしまう。',
        '議論には勝っても、相手の信頼を失う。',
        '実際のコストを否定する。たいてい相手は知っていて、信頼が下がります。',
        'すべての反論を、役立つ情報ではなく抵抗として扱う。'
      ],
      uses: [
        '財務部門や経営陣に提案を説明する。',
        '価格やスケジュールに対する顧客の反発に答える。',
        'チームに新しいプロセスやツールを採用してもらう。'
      ],
      interview: [
        { q: '提案への反発にどう対応しますか？', a: '懸念を受け止め、本当は何が心配なのかを理解するために質問し、根拠、選択肢、または小さな試行で応え、懸念が解消したかを確認します。' },
        { q: '「高すぎる」と言われたら、最初に何をしますか？', a: '受け止めてから探ります。コストについて何が一番気がかりかを尋ねます。本当の問題は価格そのものではなく、リスク、タイミング、過去の苦い経験かもしれません。' }
      ]
    }
  });
})();
