/* Emotional Intelligence track — Advanced lessons (level 'adv'): conflict with EQ, hard feedback,
 * motivation & resilience.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); each step highlights the
 * note line(s) it illustrates, looked up by text with `at(...)` (throws if a line is missing).
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest), so a
 * deep link or fast-forward lands on the same picture as live playback.
 * People are simple schematic SVG figures; all names are fictional.
 * CSS: advanced.css (every class and id prefixed eq3-). */
(function () {
  'use strict';
  var I = LL.item;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 404, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };

  /* note line lookup: at('text a', 'text b') -> index (or array of indexes) of the first line containing each text */
  var finder = function (name, lines) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error(name + ': note line not found: ' + arguments[k]);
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

  /* ---- a person: head, body, eyes, brows (angry), three mouths (ok / happy / sad) ---- */
  var FIG = '<svg class="eq3-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="eq3-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<path class="eq3-tie" d="M32 40 L28.5 46 L32 58 L35.5 46 Z"/>' +
    '<circle class="eq3-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="eq3-eye" cx="27" cy="18.5" r="1.8"/><circle class="eq3-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="eq3-brow" d="M23.5 13 L29.5 15.5 M40.5 13 L34.5 15.5"/>' +
    '<path class="eq3-mo eq3-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="eq3-mo eq3-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="eq3-mo eq3-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b>' + name + '</b>' + (role ? '<small>' + role + '</small>' : ''), { w: 64, cls: 'eq3-fig ' + (cls || 'gray') + ' hidden' });
  };
  /* m: null | 'hap' | 'sad' | 'ang' */
  var mood = function (a, id, m) { a.rm(id, 'eq3-hap eq3-sad eq3-ang'); if (m) a.add(id, 'eq3-' + m); };
  /* speech bubble with a side tail: 'l' points left, 'r' points right; think = dashed thought bubble */
  var bub = function (id, x, y, w, side, cls) { return I(id, x, y, '', { w: w, cls: 'eq3-bub eq3-' + side + ' ' + (cls || 'gray') + ' hidden' }); };
  /* header strip at the top-left of the stage (the top-right corner stays clear for the player badge) */
  var strip = function (id, cls) { return I(id, 30, 16, '', { w: 560, cls: 'eq3-strip ' + (cls || 'blue') + ' hidden' }); };
  var head = function (a, id, title, sub) { a.text(id, '<b>' + title + '</b>' + (sub ? '<span>' + sub + '</span>' : '')); };

  /* heat meter (0-10) above a person */
  var meter = function (id, x, y) {
    return I(id, x, y, '<span class="eq3-ml">熱量</span><span class="eq3-trk"><i id="' + id + '-f"></i></span><b id="' + id + '-v"></b>', { w: 124, cls: 'eq3-meter hidden' });
  };
  var heat = function (a, id, v) {
    a.css(id + '-f', 'width', (v * 10) + '%');
    a.text(id + '-v', v + '/10');
    tone(a, id, v >= 7 ? 'red' : v >= 4 ? 'amber' : 'green');
  };

  var S = [];

  /* ======================= 1. Conflict with emotional intelligence ======================= */
  var cfCode = [
    '# 対立が始まるとき',
    '- 感情の熱は一気に上がる：声、表情、体',
    '- 扁桃体ハイジャック（Goleman）：思考が狭まる',
    '',
    '# 1. 気づいて、間を置く',
    '- 名前を付ける（心の中で）：「自分は怒り始めている」',
    '- 呼吸する。必要なら短い休憩を頼む',
    '',
    '# 2. 人と問題を切り分ける',
    '人には優しく、問題には厳しく（Fisher & Ury）',
    '',
    '# 3. 「あなた」ではなく「私」を主語に話す',
    '✗ 「あなたはいつもデザインを遅れて送ってくる！」',
    '✓ 「ファイルが遅れて届いたとき、焦りを感じました。',
    '   テストには 3 日必要です。日程を決めませんか？」',
    '観察 → 感情 → ニーズ → リクエスト（Rosenberg）',
    '',
    '# 4. 相手のニーズに耳を傾ける',
    '- 言い換える：返答の前に、相手の見方を自分の言葉で確かめる',
    '- 尋ねる：「ここであなたにとって一番大事なことは何ですか？」',
    '',
    '# 5. 共通のゴールを見つける',
    '- 次のステップに合意する：誰が、何を、いつまでに',
    '- 修復：「『いつも』と言ったのは不公平でした。」'
  ];
  var cfAt = finder('conflict-eq', cfCode);
  /* the facts of the case: testing needs 3 days, the file came 2 days late */
  var CF_NEED = 3, CF_LATE = 2, CF_LEFT = CF_NEED - CF_LATE;
  if (CF_LEFT !== 1) throw new Error('conflict-eq: case data');
  /* the agreed plan: handoff on day 2 (Tue) at 17:00, testing Wed..Fri (days 3..5), demo Monday */
  var CF_DAYS = ['日', '月', '火', '水', '木', '金', '土'];
  var CF_HANDOFF = 2, CF_LASTTEST = 5;
  var CF_TEST = CF_LASTTEST - CF_HANDOFF;
  if (CF_TEST < CF_NEED) throw new Error('conflict-eq: plan data');
  /* heat per step: [Priya, Marco]. Once Priya pauses (step 3) her heat never rises; both end calm. */
  var CF_HEAT = [[7, 5], [9, 8], [5, 8], [4, 7], [4, 5], [3, 5], [3, 3], [2, 2], [2, 2]];
  (function () {
    if (CF_HEAT.length !== 9) throw new Error('conflict-eq: heat data');
    for (var k = 3; k < CF_HEAT.length; k++) if (CF_HEAT[k][0] > CF_HEAT[k - 1][0]) throw new Error('conflict-eq: heat data');
    var last = CF_HEAT[CF_HEAT.length - 1];
    if (last[0] > 3 || last[1] > 3) throw new Error('conflict-eq: heat data');
  })();
  var CF_NVC = [
    ['観察', '何が起きたか', '「ファイルが 2 日遅れて届きました。」', 'blue'],
    ['感情', '自分の感情', '「焦りを感じました。」', 'purple'],
    ['ニーズ', '自分にとって大切なこと', '「テストには ' + CF_NEED + ' 日必要です。」', 'amber'],
    ['リクエスト', '明確で実行できるお願い', '「受け渡しの日程を決めませんか？」', 'green']
  ];
  var CF_PAUSE = [
    ['名前を付ける', '「怒りが込み上げてきた。」', 'blue'],
    ['呼吸する', 'ゆっくり吐く：4 秒吸って · 6 秒吐く', 'purple'],
    ['間を置く', '「10 分休憩しませんか？」', 'green']
  ];
  var CF_ALL = ['c1-hd', 'c1-sit', 'c1-brain', 'c1-ptag', 'c1-pp', 'c1-you', 'c1-i', 'c1-nt', 'c1-ice', 'c1-goal',
    'c1-pri', 'c1-mar', 'c1-mp', 'c1-mm', 'c1-bp', 'c1-bm', 'c1-sum', 'c1-moral'].concat(ids('c1-p', 3), ids('c1-n', 4));
  var CF_PEOPLE = 'c1-hd c1-pri c1-mar c1-mp c1-mm';
  var h0 = function (j) { return Math.max.apply(null, CF_HEAT.map(function (h) { return h[j]; })); };
  var cfHeat = function (a, k) { heat(a, 'c1-mp', CF_HEAT[k][0]); heat(a, 'c1-mm', CF_HEAT[k][1]); };
  var cfLit = function (a, pre, n, upto) { range(n).forEach(function (k) { if (k < upto) a.add(pre + k, 'eq3-on'); else a.rm(pre + k, 'eq3-on'); }); };
  S.push({
    level: 'adv', id: 'conflict-eq', title: '感情知性（EQ）で対立に向き合う', pillar: '対立', file: 'conflict.md',
    tag: '熱に気づき、<b>間を置き</b>、「私」を主語に話し、言葉の奥にあるニーズを探します。',
    code: cfCode.join('\n'),
    html: strip('c1-hd', 'blue') +
      I('c1-sit', 120, 76, '<div class="hd">金曜 16:00 · ローンチレビュー</div>' +
        '<div class="eq3-li">新しい画面がテストに回ってきたのは <b>' + CF_LATE + ' 日遅れ</b>でした。</div>' +
        '<div class="eq3-li">テストには ' + CF_NEED + ' 日必要 → 月曜のデモまで残り <b>' + CF_LEFT + ' 日</b>しかありません。</div>' +
        '<div class="eq3-li">Priya（QA リード）は今週ずっと遅くまで働いています。</div>', { w: 560, cls: 'card amber hidden' }) +
      I('c1-brain', 120, 76, '<div class="hd">扁桃体ハイジャック · 警報が主導権を握る</div>' +
        '<div class="eq3-two"><div class="eq3-box red eq3-on"><b>警報システム</b><small>扁桃体 · 速い、感情的</small></div>' +
        '<div class="eq3-box gray eq3-dim"><b>考える脳</b><small>前頭前野 · 遅い、慎重</small></div></div>' +
        '<div class="eq3-row"><span class="chip red">闘争：責め返す</span><span class="chip amber">逃走：席を立つ</span><span class="chip gray">凍結：黙り込む</span></div>',
        { w: 560, cls: 'card red hidden' }) +
      CF_PAUSE.map(function (p, k) {
        return I('c1-p' + k, 120 + k * 195, 76, '<em>' + (k + 1) + '</em><b>' + p[0] + '</b><small>' + p[1] + '</small>', { w: 170, h: 104, cls: 'eq3-tile ' + p[2] + ' hidden' });
      }).join('') +
      I('c1-ptag', 120, 200, '気持ちを言葉にすると、その強さが和らぐことが多い', { w: 560, cls: 'eq3-tag blue hidden' }) +
      I('c1-pp', 120, 76, '<div class="hd">人には優しく · 問題には厳しく</div><div class="eq3-cols">' +
        '<div class="eq3-col green"><b>人</b><div class="eq3-li">Marco · 尊敬する同僚</div><div class="eq3-li">彼もローンチを成功させたい</div></div>' +
        '<div class="eq3-col amber"><b>問題</b><div class="eq3-li">デザインの受け渡しが遅れた</div><div class="eq3-li">テスト期間が圧縮され、残り ' + CF_LEFT + ' 日</div></div></div>',
        { w: 560, cls: 'card gray hidden' }) +
      I('c1-you', 120, 76, '<b>✗</b> 「あなたは<u>いつも</u>デザインを遅れて送ってくる！」<small>非難 · レッテル · 「いつも」— 相手は聞くより身構える</small>', { w: 560, cls: 'eq3-say red hidden' }) +
      I('c1-i', 120, 156, '<b>✓</b> 「ファイルが ' + CF_LATE + ' 日遅れて届いたとき、焦りを感じました。テストには ' + CF_NEED + ' 日必要です。受け渡しの日程を決めませんか？」<small>起きたこと · 感情 · ニーズ · リクエスト</small>', { w: 560, cls: 'eq3-say green hidden' }) +
      CF_NVC.map(function (n, k) {
        return I('c1-n' + k, 30 + k * 186, 76, '<b>' + n[0] + '</b><span>' + n[1] + '</span><small>' + n[2] + '</small>', { w: 172, h: 112, cls: 'eq3-tile ' + n[3] + ' hidden' });
      }).join('') +
      I('c1-nt', 140, 204, '観察 → 感情 → ニーズ → リクエスト · 非暴力コミュニケーション（NVC）', { w: 520, cls: 'eq3-tag purple hidden' }) +
      I('c1-ice', 120, 66, '<div class="eq3-above"><small>Marco の言葉 · 彼の立場</small><b>「テスト計画が厳しすぎる！」</b></div>' +
        '<div class="eq3-below"><small>その下にあるもの · 彼のニーズと不安</small>' +
        '<div>クライアントが火曜日に仕様を変更した</div><div>月曜のデモが失敗しないか心配している</div><div>自分ではどうにもできなかったことで責められていると感じている</div></div>',
        { w: 560, h: 184, cls: 'eq3-ice hidden' }) +
      I('c1-goal', 120, 76, '<div class="hd">共通のゴール：月曜にうまく動くデモ</div>' +
        '<div class="eq3-fld"><i>デザインの受け渡し</i><b>' + CF_DAYS[CF_HANDOFF] + ' 17:00 · Marco</b></div>' +
        '<div class="eq3-fld"><i>テスト</i><b>' + CF_DAYS[CF_HANDOFF + 1] + '–' + CF_DAYS[CF_LASTTEST] + ' · ' + CF_TEST + ' 日間 · Priya</b></div>' +
        '<div class="eq3-fld"><i>仕様変更</i><b>Marco が当日中に Priya へ伝える</b></div>' +
        '<div class="eq3-fld"><i>チェックイン</i><b>毎日 10 分、9:30 · 2 人で</b></div>', { w: 560, cls: 'card green hidden' }) +
      I('c1-sum', 120, 62, '<div class="hd">会話を通じた熱量の推移 · ステップごと</div>' + [['Priya', 0, 'blue'], ['Marco', 1, 'purple']].map(function (r) {
        return '<div class="eq3-hrow ' + r[2] + '"><b>' + r[0] + '</b><span class="eq3-spark">' + CF_HEAT.map(function (h, k) {
          var v = h[r[1]];
          return '<i class="' + (v >= 7 ? 'red' : v >= 4 ? 'amber' : 'green') + '" style="height:' + (v * 3.6) + 'px" title="' + (k + 1) + '"></i>';
        }).join('') + '</span><em>' + h0(r[1]) + ' → ' + CF_HEAT[CF_HEAT.length - 1][r[1]] + '</em></div>';
      }).join('') + '<div class="eq3-hnote">ピークは序盤でした。間を置いたことで流れが変わりました。</div>', { w: 560, cls: 'card gray hidden' }) +
      meter('c1-mp', 20, 262) + meter('c1-mm', 656, 262) +
      fig('c1-pri', 48, 296, 'Priya', 'QA リード · あなた', 'blue') +
      fig('c1-mar', 688, 296, 'Marco', 'デザイナー', 'purple') +
      bub('c1-bp', 140, 284, 250, 'l', 'blue') +
      bub('c1-bm', 410, 284, 250, 'r', 'purple') +
      moral('c1-moral', 'まず自分を落ち着かせ、それから一緒に問題を解決する'),
    steps: [
      { line: cfAt('# 対立が始まるとき', '- 感情の熱は一気に上がる'), say: '金曜日、遅れたデザインファイル、圧縮されたテスト計画。Priya は疲れていて、<b>熱量</b>が一気に上がります。', run: function (a) {
        head(a, 'c1-hd', '対立が始まるとき', '考えるより先に熱が上がる');
        a.text('c1-bp', '「あなたは<b>いつも</b>デザインを遅れて送ってくる！」');
        paint(a, CF_ALL, CF_PEOPLE + ' c1-sit c1-bp');
        mood(a, 'c1-pri', 'ang'); mood(a, 'c1-mar', 'sad');
        cfHeat(a, 0);
      }, wait: 3800 },
      { line: cfAt('- 扁桃体ハイジャック'), say: 'Marco が言い返します。<b>扁桃体ハイジャック</b>では警報システムが主導権を握り、慎重な思考が狭まります。', run: function (a) {
        head(a, 'c1-hd', '扁桃体ハイジャック', '闘争・逃走・凍結');
        a.text('c1-bm', '「<b>そっちの</b>チームこそ、テスト計画をころころ変えるじゃないか！」');
        paint(a, CF_ALL, CF_PEOPLE + ' c1-brain c1-bp c1-bm');
        mood(a, 'c1-pri', 'ang'); mood(a, 'c1-mar', 'ang');
        cfHeat(a, 1);
      }, wait: 4000 },
      { line: cfAt('# 1. 気づいて', '- 名前を付ける', '- 呼吸する'), say: 'Priya は<b>気づきます</b>。自分の気持ちに心の中で名前を付け、ゆっくり息を吐き、短い休憩を頼みます。', run: function (a) {
        head(a, 'c1-hd', '1 · 気づいて、間を置く', '名前を付ける · 呼吸する · 休憩を取る');
        a.text('c1-bp', '「怒りが込み上げてきました。<b>10 分</b>休憩して、それから話し合いませんか？」');
        paint(a, CF_ALL, CF_PEOPLE + ' c1-p0 c1-p1 c1-p2 c1-ptag c1-bp');
        mood(a, 'c1-pri', null); mood(a, 'c1-mar', 'ang');
        cfLit(a, 'c1-p', 3, 1);
        cfHeat(a, 1); heat(a, 'c1-mm', CF_HEAT[2][1]);
        a.later(700, function () { cfLit(a, 'c1-p', 3, 2); });
        a.later(1400, function () { cfLit(a, 'c1-p', 3, 3); heat(a, 'c1-mp', CF_HEAT[2][0]); });
      }, wait: 4200 },
      { line: cfAt('# 2. 人と問題を', '人には優しく'), say: '部屋に戻ると、彼女は<b>人</b>と<b>問題</b>を切り分けます。Marco には敬意を払い、遅れた受け渡しについては毅然とします。', run: function (a) {
        head(a, 'c1-hd', '2 · 人 ≠ 問題', 'Fisher & Ury『ハーバード流交渉術（Getting to Yes）』');
        paint(a, CF_ALL, CF_PEOPLE + ' c1-pp');
        mood(a, 'c1-pri', null); mood(a, 'c1-mar', null);
        cfHeat(a, 3);
      }, wait: 3800 },
      { line: cfAt('# 3. 「あなた」ではなく', '✗ 「あなたはいつも', '✓ 「ファイルが'), say: '「あなたはいつも…」は相手の弁解を招きます。<b>I メッセージ</b>は、レッテルを貼らずに、何が起きたか、自分が何を必要としているかを伝えます。', run: function (a) {
        head(a, 'c1-hd', '3 · 「私」を主語に話す', '責めずに、描写する');
        paint(a, CF_ALL, CF_PEOPLE + ' c1-you c1-i');
        mood(a, 'c1-pri', null); mood(a, 'c1-mar', null);
        cfHeat(a, 4);
      }, wait: 4200 },
      { line: cfAt('観察 → 感情'), say: '4 つの要素：<b>観察</b>、<b>感情</b>、<b>ニーズ</b>、<b>リクエスト</b>。まず事実、次に明確なお願いです。', run: function (a) {
        head(a, 'c1-hd', 'I メッセージの 4 つの要素', 'Marshall Rosenberg のモデル');
        paint(a, CF_ALL, CF_PEOPLE + ' c1-n0 c1-n1 c1-n2 c1-n3 c1-nt');
        mood(a, 'c1-pri', null); mood(a, 'c1-mar', null);
        cfHeat(a, 5);
        cfLit(a, 'c1-n', 4, 1);
        range(3).forEach(function (k) { a.later(500 + k * 500, function () { cfLit(a, 'c1-n', 4, k + 2); }); });
      }, wait: 4000 },
      { line: cfAt('# 4. 相手のニーズに', '- 言い換える', '- 尋ねる：'), say: '次に彼女は<b>耳を傾け</b>、言い換えます。Marco の立場の下にはニーズがあります。クライアントが仕様を変え、彼はデモの失敗を恐れているのです。', run: function (a) {
        head(a, 'c1-hd', '4 · ニーズに耳を傾ける', '氷山：上に立場、下にニーズ');
        a.text('c1-bp', '「つまり、クライアントが火曜日に仕様を変えて、画面を作り直す必要があったんですね？」');
        a.text('c1-bm', '「そうなんです。それに、デモが失敗しないか心配で。」');
        paint(a, CF_ALL, CF_PEOPLE + ' c1-ice c1-bp c1-bm');
        mood(a, 'c1-pri', null); mood(a, 'c1-mar', null);
        cfHeat(a, 6);
      }, wait: 4400 },
      { line: cfAt('# 5. 共通の', '- 次のステップに'), say: 'これで 2 人は 1 つのゴール（うまく動くデモ）を共有し、<b>誰が何をいつまでにやるか</b>に合意します。 ' + CF_TEST + ' 日間のテストが再び収まります。', run: function (a) {
        head(a, 'c1-hd', '5 · 共通のゴールと明確な次のステップ', '誰が · 何を · いつまでに');
        paint(a, CF_ALL, CF_PEOPLE + ' c1-goal');
        mood(a, 'c1-pri', 'hap'); mood(a, 'c1-mar', 'hap');
        cfHeat(a, 7);
      }, wait: 4000 },
      { line: cfAt('- 修復'), say: '最後に小さな<b>修復</b>です。Priya は自分の「いつも」を認めます。修復が、次の対立に備えて関係を強く保ちます。', run: function (a) {
        head(a, 'c1-hd', '修復', '自分の非を、短く認める');
        a.text('c1-bp', '「『いつも』と言ったのは不公平でした。ごめんなさい。」');
        a.text('c1-bm', '「ありがとう。僕ももっと早く知らせるべきでした。」');
        paint(a, CF_ALL, CF_PEOPLE + ' c1-sum c1-bp c1-bm c1-moral');
        mood(a, 'c1-pri', 'hap'); mood(a, 'c1-mar', 'hap');
        cfHeat(a, 8);
      }, wait: 4200 }
    ]
  });

  /* ======================= 2. Giving & receiving hard feedback ======================= */
  var fbCode = [
    '# 伝える前に',
    '- 意図を確認する：助けるためで、うっぷん晴らしのためではない',
    '- 個別に、早めに、具体的に',
    '',
    '# SBI：状況 – 行動 – 影響',
    '状況：「火曜日のクライアントとの電話会議で…」',
    '行動：「…あなたは Ana の話を 3 回遮りました。」',
    '影響：「彼女は懸念を話してくれなくなりました。」',
    '- そのうえで尋ねる：「あなたからはどう見えましたか？」',
    '',
    '# 避けること',
    '✗ 「サンドイッチ」：褒め言葉が本題を隠す',
    '✗ レッテル：「失礼」「いつも」「絶対に〜ない」',
    '',
    '# 思いやり + 率直な指摘',
    '- 相手を心から気にかけ、かつ率直に指摘する',
    '  （Radical Candor、Kim Scott）',
    '',
    '# 厳しいフィードバックを受け取る',
    '- 自分のトリガーに気づく：真実、関係、アイデンティティ',
    '  （Stone & Heen）',
    '- 呼吸し、礼を言い、具体例を求める',
    '',
    '# 最後までフォローする',
    '- 次の一歩を 1 つと、チェックインの日付'
  ];
  var fbAt = finder('hard-feedback', fbCode);
  /* the client call: 30 minutes; Sam interrupted at these minutes — must be exactly three */
  var FB_LEN = 30, FB_INT = [6, 14, 23];
  if (FB_INT.length !== 3 || FB_INT.some(function (m) { return m <= 0 || m >= FB_LEN; })) throw new Error('hard-feedback: call data');
  var FB_SBI = [
    ['S', '状況（Situation）', 'いつ、どこで', '「火曜日のクライアントとの電話会議で…」', 'blue'],
    ['B', '行動（Behaviour）', '見たこと、聞いたこと', '「…あなたは Ana の話を 3 回遮りました。」', 'purple'],
    ['I', '影響（Impact）', 'それが引き起こしたこと', '「彼女は懸念を話してくれなくなりました。」', 'amber']
  ];
  /* care (0/1) x challenge (0/1) */
  var FB_Q = [
    ['破壊的共感', '優しいが、何も変わらない', 1, 0, 'amber'],
    ['徹底的な率直さ', '優しく、明確', 1, 1, 'green'],
    ['操作的な不誠実', 'どちらもない', 0, 0, 'gray'],
    ['不快な攻撃性', '明確だが、人を傷つける', 0, 1, 'red']
  ];
  var FB_GX = 190, FB_GY = 62, FB_CW = 214, FB_CH = 104;  /* grid origin and cell size */
  var fbQ = function (k) { return { x: FB_GX + FB_Q[k][3] * FB_CW, y: FB_GY + (1 - FB_Q[k][2]) * FB_CH }; };
  if (FB_Q[1][2] !== 1 || FB_Q[1][3] !== 1) throw new Error('hard-feedback: quadrant data');
  var FB_DOT = function (k) { var q = fbQ(k); return { x: q.x + FB_CW - 30, y: q.y + 12 }; };
  var FB_TRIG = [
    ['真実', '「そんなことは起きていない。」'],
    ['関係', '「あなたに言われる筋合いはない。」'],
    ['アイデンティティ', '「どうせ私はクライアント対応が苦手なんだ。」']
  ];
  var FB_ALL = ['c2-hd', 'c2-intent', 'c2-tl', 'c2-ask', 'c2-sand', 'c2-dot', 'c2-ax1', 'c2-ax2', 'c2-rcv', 'c2-plan',
    'c2-len', 'c2-sam', 'c2-bl', 'c2-bs', 'c2-moral'].concat(ids('c2-t', 3), ids('c2-q', 4));
  var FB_PEOPLE = 'c2-hd c2-len c2-sam';
  var FB_GRID = 'c2-q0 c2-q1 c2-q2 c2-q3 c2-ax1 c2-ax2 c2-dot';
  var fbDot = function (a, k) { var d = FB_DOT(k); a.move('c2-dot', d.x, d.y); };
  var fbTiles = function (n) { return ids('c2-t', n).join(' '); };
  S.push({
    level: 'adv', id: 'hard-feedback', title: '厳しいフィードバックの伝え方と受け止め方', pillar: 'フィードバック', file: 'feedback.md',
    tag: '<b>SBI</b> で何が起きたか、なぜ重要かを伝えます。そして自分が聞く番になったら、心を開いて受け止めます。',
    code: fbCode.join('\n'),
    html: strip('c2-hd', 'purple') +
      I('c2-intent', 120, 76, '<div class="hd">話す前に：自分の意図を確認する</div>' +
        '<div class="eq3-li eq3-yes">✓ Sam の成長を助け、クライアントとの関係を守るため</div>' +
        '<div class="eq3-li eq3-no">✗ うっぷんを晴らすため、または自分が正しかったと証明するため</div>' +
        '<div class="eq3-row"><span class="chip blue">個別に</span><span class="chip purple">早めに · 1〜2 日以内</span><span class="chip green">具体的に</span></div>',
        { w: 560, cls: 'card purple hidden' }) +
      FB_SBI.map(function (t, k) {
        return I('c2-t' + k, 30 + k * 250, 70, '<b><em>' + t[0] + '</em> ' + t[1] + '</b><span>' + t[2] + '</span><small>' + t[3] + '</small>', { w: 236, h: 104, cls: 'eq3-tile eq3-sbi ' + t[4] + ' hidden' });
      }).join('') +
      I('c2-tl', 120, 182, '<div class="eq3-tlh"><span>クライアントとの電話会議 · ' + FB_LEN + ' 分</span><span>' + FB_INT.length + ' 回の割り込み</span></div>' +
        '<div class="eq3-tlt">' + FB_INT.map(function (m) {
          return '<i style="left:' + (100 * m / FB_LEN).toFixed(1) + '%"><em>' + m + '′</em></i>';
        }).join('') + '</div>' +
        '<div class="eq3-tlf"><span class="eq3-ok">✓ 事実：「Ana の話を ' + FB_INT.length + ' 回遮った」</span><span class="eq3-bad">✗ レッテル：「あなたは失礼だ」</span></div>',
        { w: 560, cls: 'card gray hidden' }) +
      I('c2-ask', 120, 194, 'フィードバックは判決ではなく対話です。結論を出す前に尋ねましょう', { w: 560, cls: 'eq3-tag blue hidden' }) +
      I('c2-sand', 120, 66, '<div class="hd">メッセージをぼやかす 2 つの習慣</div><div class="eq3-cols">' +
        '<div class="eq3-col amber"><b>「サンドイッチ」</b><div class="eq3-sw"><span>称賛</span><span class="eq3-lost">本当のメッセージ</span><span>称賛</span></div>' +
        '<small class="eq3-note">多くの人は称賛しか耳に残りません。</small></div>' +
        '<div class="eq3-col red"><b>レッテル</b><div class="eq3-li eq3-no">✗ 「あなたは失礼だ。」</div><div class="eq3-li eq3-no">✗ 「あなたは<u>いつも</u>こうだ。」</div><div class="eq3-li eq3-no">✗ 「あなたは<u>絶対に</u>話を聞かない。」</div></div></div>',
        { w: 560, cls: 'card gray hidden' }) +
      FB_Q.map(function (q, k) {
        var p = fbQ(k);
        return I('c2-q' + k, p.x, p.y, '<b>' + q[0] + '</b><small>' + q[1] + '</small>', { w: FB_CW - 6, h: FB_CH - 6, cls: 'eq3-quad ' + q[4] + ' hidden' });
      }).join('') +
      I('c2-ax1', FB_GX - 34, FB_GY, '<span>相手を心から気にかける →</span>', { w: 26, h: 2 * FB_CH - 6, cls: 'eq3-axv hidden' }) +
      I('c2-ax2', FB_GX, FB_GY + 2 * FB_CH + 2, '率直に指摘する →', { w: 2 * FB_CW - 6, cls: 'eq3-axh hidden' }) +
      I('c2-dot', FB_DOT(0).x, FB_DOT(0).y, 'Lena', { cls: 'eq3-dot hidden' }) +
      I('c2-rcv', 120, 70, '<div class="hd">今度は聞く番：トリガーに気づく</div>' +
        FB_TRIG.map(function (t) { return '<div class="eq3-li"><b>' + t[0] + '</b> トリガー · ' + t[1] + '</div>'; }).join('') +
        '<div class="eq3-li eq3-yes">呼吸する · 礼を言う · 具体例を求める · 何を活かすかは後で決める</div>',
        { w: 560, cls: 'card blue hidden' }) +
      I('c2-plan', 120, 76, '<div class="hd">合意した次のステップ</div>' +
        '<div class="eq3-fld"><i>次のクライアントとの電話会議</i><b>話す前に 3 秒待つ</b></div>' +
        '<div class="eq3-fld"><i>質問</i><b>書き留めて、最後に尋ねる</b></div>' +
        '<div class="eq3-fld"><i>チェックイン</i><b>金曜 · 15 分</b></div>', { w: 560, cls: 'card green hidden' }) +
      fig('c2-len', 48, 296, 'Lena', 'チームリーダー', 'purple eq3-mgr') +
      fig('c2-sam', 688, 296, 'Sam', 'アナリスト', 'blue') +
      bub('c2-bl', 140, 294, 250, 'l', 'purple') +
      bub('c2-bs', 410, 294, 250, 'r', 'blue') +
      moral('c2-moral', '具体的に、優しく、明確に。そして自分に返ってきたときは心を開いて'),
    steps: [
      { line: fbAt('# 伝える前に', '- 意図を確認する', '- 個別に'), say: 'Lena は Sam に厳しいフィードバックを伝える必要があります。まず自分の<b>意図</b>を確認します。助けるためで、うっぷん晴らしのためではありません。', run: function (a) {
        head(a, 'c2-hd', '伝える前に', '意図 · 個別に · 早めに · 具体的に');
        a.text('c2-bl', '私は十分に落ち着いている？ Sam にどうなってほしい？');
        paint(a, FB_ALL, FB_PEOPLE + ' c2-intent c2-bl');
        a.add('c2-bl', 'eq3-think');
        mood(a, 'c2-len', null); mood(a, 'c2-sam', null);
      }, wait: 3800 },
      { line: fbAt('# SBI', '状況：'), say: '<b>SBI</b> は<b>状況</b>から始めます。いつ、どこでのことかを伝え、Sam がどの場面の話かを正確にわかるようにします。', run: function (a) {
        head(a, 'c2-hd', 'SBI：状況', 'Center for Creative Leadership のモデル');
        a.rm('c2-bl', 'eq3-think');
        a.text('c2-bl', '「Sam、火曜日のクライアントとの電話会議について、少し話してもいい？」');
        paint(a, FB_ALL, FB_PEOPLE + ' ' + fbTiles(1) + ' c2-bl');
        mood(a, 'c2-len', null); mood(a, 'c2-sam', null);
      }, wait: 3600 },
      { line: fbAt('行動：'), say: '<b>行動</b>とは、カメラが記録するものです。3 回の割り込みは事実であり、「失礼」のようなレッテルではありません。', run: function (a) {
        head(a, 'c2-hd', 'SBI：行動', 'カメラが記録するもの');
        a.rm('c2-bl', 'eq3-think');
        a.text('c2-bl', '「…あなたは Ana の話を <b>3 回</b>遮りました。」');
        paint(a, FB_ALL, FB_PEOPLE + ' ' + fbTiles(2) + ' c2-tl c2-bl');
        mood(a, 'c2-len', null); mood(a, 'c2-sam', null);
      }, wait: 4000 },
      { line: fbAt('影響：'), say: '<b>影響</b>は、なぜそれが重要かを伝えます。クライアントは口を閉ざし、チームは彼女の予算の懸念を聞き逃しました。', run: function (a) {
        head(a, 'c2-hd', 'SBI：影響', 'なぜ重要か');
        a.rm('c2-bl', 'eq3-think');
        a.text('c2-bl', '「そのあと、彼女は懸念を話してくれなくなって、予算の心配を聞き逃してしまいました。」');
        paint(a, FB_ALL, FB_PEOPLE + ' ' + fbTiles(3) + ' c2-bl');
        mood(a, 'c2-len', null); mood(a, 'c2-sam', 'sad');
      }, wait: 4000 },
      { line: fbAt('- そのうえで尋ねる'), say: 'そのうえで、彼女は Sam の見方を<b>尋ねます</b>。彼女には見えていない理由があるかもしれません。尋ねることで双方向の対話になります。', run: function (a) {
        head(a, 'c2-hd', 'そのうえで尋ねる', '判決ではなく好奇心');
        a.rm('c2-bl', 'eq3-think');
        a.text('c2-bl', '「あなたからはどう見えましたか？」');
        a.text('c2-bs', '「デモの前に時間が足りなくなるのが心配だったんです。」');
        paint(a, FB_ALL, FB_PEOPLE + ' ' + fbTiles(3) + ' c2-ask c2-bl c2-bs');
        mood(a, 'c2-len', null); mood(a, 'c2-sam', null);
      }, wait: 4200 },
      { line: fbAt('# 避けること', '✗ 「サンドイッチ」', '✗ レッテル'), say: 'メッセージをぼやかす 2 つの習慣：<b>褒め言葉のサンドイッチ</b>は本題を隠し、<b>レッテル</b>は行動ではなく人を攻撃します。', run: function (a) {
        head(a, 'c2-hd', '避けるべきこと', '隠れたメッセージとレッテル');
        paint(a, FB_ALL, FB_PEOPLE + ' c2-sand');
        mood(a, 'c2-len', null); mood(a, 'c2-sam', null);
      }, wait: 4000 },
      { line: fbAt('# 思いやり + 率直な指摘', '- 相手を心から気にかけ', '（Radical Candor'), say: '優しさだけでは何も変わらず、率直さだけでは人を傷つけます。<b>思いやり + 率直な指摘</b>を両立させましょう。', run: function (a) {
        head(a, 'c2-hd', '思いやり + 率直な指摘', 'Radical Candor（徹底的な率直さ）');
        fbDot(a, 0);
        paint(a, FB_ALL, 'c2-hd ' + FB_GRID);
        a.rm(ids('c2-q', 4), 'eq3-on');
        a.add('c2-q0', 'eq3-on');
        a.later(900, function () { fbDot(a, 1); a.rm('c2-q0', 'eq3-on'); a.add('c2-q1', 'eq3-on'); });
      }, wait: 4200 },
      { line: fbAt('# 厳しいフィードバックを受け取る', '- 自分のトリガーに気づく', '（Stone & Heen）', '- 呼吸し、礼を言い'), say: '今度は Sam が<b>受け取る</b>側です。トリガー（真実、関係、アイデンティティ）を見極め、呼吸して、具体例を求めます。', run: function (a) {
        head(a, 'c2-hd', '厳しいフィードバックを受け取る', 'Stone & Heen『Thanks for the Feedback』');
        a.rm('c2-bl', 'eq3-think');
        a.text('c2-bs', '「伝えてくれてありがとうございます。電話会議の中の場面を 1 つ教えてもらえますか？」');
        paint(a, FB_ALL, FB_PEOPLE + ' c2-rcv c2-bs');
        mood(a, 'c2-len', null); mood(a, 'c2-sam', null);
      }, wait: 4400 },
      { line: fbAt('# 最後までフォローする', '- 次の一歩を 1 つ'), say: '2 人は<b>最後までフォローします</b>。小さく具体的な変化を 1 つと、チェックインの日付を決めます。', run: function (a) {
        head(a, 'c2-hd', '最後までフォローする', '次の一歩 1 つ · 日付 1 つ');
        a.rm('c2-bl', 'eq3-think');
        a.text('c2-bl', '「聞いてくれてありがとう。金曜日にまた確認しましょう。」');
        paint(a, FB_ALL, FB_PEOPLE + ' c2-plan c2-bl c2-moral');
        mood(a, 'c2-len', 'hap'); mood(a, 'c2-sam', 'hap');
      }, wait: 4200 }
    ]
  });

  /* ======================= 3. Motivation & resilience ======================= */
  var mrCode = [
    '# 挫折',
    '- Asha、クラウド試験に不合格：61 / 100（合格点：70）',
    '',
    '# 固定マインドセット vs 成長マインドセット（Dweck）',
    '✗ 「自分はそもそも頭が良くないんだ。」',
    '✓ 「まだ届いていないだけ。何を変えられるだろう？」',
    '',
    '# 失敗の説明の仕方：3 つの P（Seligman）',
    '- 個人的：「自分はダメだ」ではなく「ネットワークでつまずいた」',
    '- 全般的：「何もかも」ではなく「この試験」',
    '- 永続的：「いつも」ではなく「今回は」',
    '',
    '# やる気を保つもの（Deci & Ryan）',
    '自律性：学び方を自分で選ぶ',
    '有能感：自分の上達を実感する',
    '関係性：仲間と一緒に学ぶ',
    '- 内なる「なぜ」は報酬より長続きする',
    '',
    '# 小さな成功',
    '- 最も弱い部分から始める',
    '- 進捗を毎週記録する。休息も計画の一部',
    '',
    '# レジリエンス = 落ち込み、回復、成長',
    '- 何週間も落ち込みが続く？ 信頼できる人に相談する、',
    '  または医師やカウンセラーに'
  ];
  var mrAt = finder('resilience-motivation', mrCode);
  var MR_PASS = 70;
  var MR_SEC = [['コンピューティング', 78], ['ストレージ', 72], ['ネットワーク', 38], ['セキュリティ', 56]];
  var MR_TOTAL = MR_SEC.reduce(function (s, r) { return s + r[1]; }, 0) / MR_SEC.length;
  var MR_WEAK = MR_SEC.reduce(function (b, r, k) { return r[1] < MR_SEC[b][1] ? k : b; }, 0);
  if (MR_TOTAL !== 61 || MR_WEAK !== 2) throw new Error('resilience-motivation: exam data');
  /* weekly practice tests after the setback, then the resit; there must be a dip, and the resit must pass */
  var MR_WEEKS = [61, 66, 63, 71, 75], MR_RESIT = 79;
  (function () {
    var dip = MR_WEEKS.some(function (v, k) { return k > 0 && v < MR_WEEKS[k - 1]; });
    if (MR_WEEKS[0] !== MR_TOTAL || !dip || MR_RESIT < MR_PASS) throw new Error('resilience-motivation: progress data');
  })();
  var MR_DIPW = MR_WEEKS.reduce(function (b, v, k) { return k > 0 && v < MR_WEEKS[k - 1] ? k : b; }, -1);
  var MR_PS = [
    ['個人的', '「自分はダメだ。」', '「ネットワークでつまずいた。」'],
    ['全般的', '「何をやっても失敗する。」', '「この試験だけ。」'],
    ['永続的', '「自分はいつも失敗する。」', '「今回は。」']
  ];
  var MR_SDT = [
    ['自律性', '学び方は自分で選ぶ', '動画だけでなくラボも', 'blue'],
    ['有能感', '上達が自分で見える', '毎週の模擬試験', 'purple'],
    ['関係性', '仲間と一緒に学ぶ', 'Mei の勉強会', 'green']
  ];
  var MR_WHY = ['試験に合格する', '壊れないシステムを設計する', '自信を持ち、チームの役に立つ'];
  var mrBars = function () {
    return '<div class="hd">試験結果 · 総合 ' + MR_TOTAL + ' / 100 · 合格点 ' + MR_PASS + '</div><div class="eq3-bars">' +
      '<span class="eq3-pass" style="left:calc(110px + (100% - 160px) * ' + (MR_PASS / 100) + ')"><em>合格 ' + MR_PASS + '</em></span>' +
      MR_SEC.map(function (r, k) {
        return '<div class="eq3-br" id="c3-r' + k + '"><span>' + r[0] + '</span><span class="eq3-trk"><i id="c3-f' + k + '"></i></span><b>' + r[1] + '</b></div>';
      }).join('') + '</div>';
  };
  var mrFill = function (a, on) { MR_SEC.forEach(function (r, k) { a.css('c3-f' + k, 'width', (on ? r[1] : 0) + '%'); tone(a, 'c3-r' + k, r[1] >= MR_PASS ? 'green' : r[1] >= 50 ? 'amber' : 'red'); }); };
  var MR_CH = 1.1;   /* px per point in the weekly chart */
  var mrChart = function () {
    var vals = MR_WEEKS.concat([MR_RESIT]);
    return '<div class="hd">模擬試験 · 毎週</div><div class="eq3-chart" style="height:' + (100 * MR_CH) + 'px">' +
      '<span class="eq3-cpass" style="bottom:' + (MR_PASS * MR_CH) + 'px"><em>合格 ' + MR_PASS + '</em></span>' +
      vals.map(function (v, k) {
        var last = k === vals.length - 1;
        var cls = last ? 'green eq3-resit' : k === MR_DIPW ? 'amber' : v >= MR_PASS ? 'green' : 'blue';
        return '<span class="eq3-col-b ' + cls + '" id="c3-w' + k + '" style="left:' + (k * 14 + 2) + '%"><i style="height:' + (v * MR_CH) + 'px"><b>' + v + '</b></i><em>' + (last ? '再受験' : 'W' + (k + 1)) + '</em></span>';
      }).join('') + '</div>';
  };
  var MR_ALL = ['c3-hd', 'c3-bars', 'c3-mind', 'c3-ps', 'c3-why', 'c3-rew', 'c3-focus', 'c3-chart', 'c3-dipn', 'c3-curve', 'c3-help',
    'c3-asha', 'c3-mei', 'c3-ba', 'c3-bm', 'c3-moral'].concat(ids('c3-s', 3));
  var mrKnobs = function (a, right) { range(3).forEach(function (k) { a.css('c3-k' + k, 'left', right ? 'calc(100% - 16px)' : '0px'); tone(a, 'c3-p' + k, right ? 'green' : 'red'); }); };
  var mrWeeks = function (a, n) { range(MR_WEEKS.length + 1).forEach(function (k) { if (k < n) a.rm('c3-w' + k, 'eq3-off'); else a.add('c3-w' + k, 'eq3-off'); }); };
  S.push({
    level: 'adv', id: 'resilience-motivation', title: '動機づけとレジリエンス', pillar: '動機づけ', file: 'motivation.md',
    tag: '挫折を<b>「まだ」</b>と捉え、自分なりの「なぜ」を見つけ、小さな成功で立て直します。',
    code: mrCode.join('\n'),
    html: strip('c3-hd', 'green') +
      I('c3-bars', 120, 66, mrBars(), { w: 560, cls: 'card gray hidden' }) +
      I('c3-focus', 120, 252, 'まずは <b>' + MR_SEC[MR_WEAK][0] + '</b> (' + MR_SEC[MR_WEAK][1] + '): 1 日 1 回、45 分のラボから始める', { w: 560, cls: 'eq3-tag amber hidden' }) +
      I('c3-mind', 120, 70, '<div class="hd">同じ結果の 2 つの捉え方 · Carol Dweck</div><div class="eq3-cols">' +
        '<div class="eq3-col red" id="c3-fx"><b>固定マインドセット</b><div class="eq3-li">能力は生まれつき決まっている</div><div class="eq3-li">難しいことを避ける</div><div class="eq3-li">挫折 = 「自分はダメだ」</div></div>' +
        '<div class="eq3-col green" id="c3-gr"><b>成長マインドセット</b><div class="eq3-li">能力は練習で伸びる</div><div class="eq3-li">役立つ挑戦を求める</div><div class="eq3-li">挫折 = 情報</div></div></div>',
        { w: 560, cls: 'card gray hidden' }) +
      I('c3-ps', 120, 70, '<div class="hd">3 つの P · 挫折をどう説明するか</div>' + MR_PS.map(function (p, k) {
        return '<div class="eq3-ps red" id="c3-p' + k + '"><b>' + p[0] + '</b><span class="eq3-pl">' + p[1] + '</span><span class="eq3-slide"><i id="c3-k' + k + '"></i></span><span class="eq3-pr">' + p[2] + '</span></div>';
      }).join(''), { w: 560, cls: 'card gray hidden' }) +
      MR_SDT.map(function (t, k) {
        return I('c3-s' + k, 120 + k * 195, 76, '<b>' + t[0] + '</b><span>' + t[1] + '</span><small>' + t[2] + '</small>', { w: 170, h: 112, cls: 'eq3-tile ' + t[3] + ' hidden' });
      }).join('') +
      I('c3-why', 180, 62, '<div class="hd">自分のものになるまで「なぜ？」と問う</div>' + MR_WHY.map(function (w, k) {
        return (k ? '<div class="eq3-wa">↓ なぜ？</div>' : '') + '<div class="eq3-wl" id="c3-y' + k + '">' + w + '</div>';
      }).join(''), { w: 340, cls: 'card green hidden' }) +
      I('c3-rew', 550, 120, '<b>報酬：ボーナス</b><small>報酬は始めるきっかけになり、内なる「なぜ」が続ける力になる</small>', { w: 200, cls: 'eq3-rew hidden' }) +
      I('c3-chart', 120, 56, mrChart(), { w: 560, cls: 'card gray hidden' }) +
      I('c3-dipn', 120, 262, '第 ' + (MR_DIPW + 1) + '週：忙しくてスコアが下がった。休んでから、また続けた', { w: 560, cls: 'eq3-tag amber hidden' }) +
      I('c3-curve', 120, 62, '<div class="hd">レジリエンスとは「決して転ばない」ことではない</div>' +
        '<svg class="eq3-cv" viewBox="0 0 520 110" aria-hidden="true">' +
        '<line class="eq3-cvb" x1="10" y1="52" x2="510" y2="52"/>' +
        '<path class="eq3-cvp" d="M10 52 C70 52 80 100 130 100 C190 100 200 54 270 46 C340 38 400 22 510 10"/>' +
        '<circle cx="130" cy="100" r="5"/><circle cx="270" cy="46" r="5"/><circle cx="510" cy="10" r="5"/></svg>' +
        '<div class="eq3-cvl"><span style="left:6%">挫折</span><span style="left:25%">落ち込み</span><span style="left:52%">回復</span><span style="left:95%">成長</span></div>',
        { w: 560, cls: 'card green hidden' }) +
      I('c3-help', 120, 258, '何週間も落ち込みが続く、またはつらくて対処できない？ 信頼できる人、または医師やカウンセラーに相談しましょう。', { w: 560, cls: 'eq3-tag amber hidden' }) +
      fig('c3-asha', 48, 296, 'Asha', 'クラウドエンジニア', 'blue') +
      fig('c3-mei', 688, 296, 'Mei', '勉強仲間', 'green') +
      bub('c3-ba', 140, 290, 300, 'l', 'blue') +
      bub('c3-bm', 410, 290, 250, 'r', 'green') +
      moral('c3-moral', '「決して転ばない」ではなく、転んで、学んで、助けを借りて立ち上がる'),
    steps: [
      { line: mrAt('# 挫折', '- Asha、クラウド試験に不合格'), say: 'Asha は何週間も勉強して、結果は <b>' + MR_TOTAL + '</b> 点。合格点は ' + MR_PASS + '点です。悔しい結果です。', run: function (a) {
        head(a, 'c3-hd', '挫折', '大切なのはこの後どうするか');
        paint(a, MR_ALL, 'c3-hd c3-bars c3-asha');
        mrFill(a, false); a.rm(ids('c3-r', 4), 'eq3-hi');
        a.later(200, function () { mrFill(a, true); });
        mood(a, 'c3-asha', 'sad');
      }, wait: 3600 },
      { line: mrAt('# 固定マインドセット vs 成長', '✗ 「自分はそもそも'), say: '最初に浮かぶのは<b>固定</b>的な考えです。能力は決まっているから、不合格は「自分は力不足だ」という意味だ、と。', run: function (a) {
        head(a, 'c3-hd', '固定マインドセット', '自然な最初の反応');
        a.text('c3-ba', '自分はそもそも、クラウドをやれるほど頭が良くないんだ。');
        paint(a, MR_ALL, 'c3-hd c3-mind c3-asha c3-ba');
        a.add('c3-ba', 'eq3-think'); a.add('c3-gr', 'eq3-dim'); a.rm('c3-fx', 'eq3-dim');
        mood(a, 'c3-asha', 'sad');
      }, wait: 3800 },
      { line: mrAt('✓ 「まだ届いていないだけ'), say: 'それから彼女は<b>成長</b>マインドセットで捉え直します。「まだ」なのです。点数は判決ではなく、情報になります。', run: function (a) {
        head(a, 'c3-hd', '成長マインドセット', '「まだ」の力');
        a.text('c3-ba', '<b>まだ</b>届いていないだけ。何を変えられるだろう？');
        paint(a, MR_ALL, 'c3-hd c3-mind c3-asha c3-ba');
        a.add('c3-ba', 'eq3-think'); a.add('c3-fx', 'eq3-dim'); a.rm('c3-gr', 'eq3-dim');
        mood(a, 'c3-asha', null);
      }, wait: 3800 },
      { line: mrAt('# 失敗の説明の仕方', '- 個人的：', '- 全般的：', '- 永続的：'), say: '挫折をどう<b>説明する</b>かが重要です。自分という人間の問題にせず、具体的で、範囲が限られた、一時的なものとして捉えます。', run: function (a) {
        head(a, 'c3-hd', '3 つの P', 'Martin Seligman · 説明スタイル');
        paint(a, MR_ALL, 'c3-hd c3-ps c3-asha');
        mrKnobs(a, false);
        a.later(800, function () { mrKnobs(a, true); });
        mood(a, 'c3-asha', null);
      }, wait: 4200 },
      { line: mrAt('# やる気を保つもの', '自律性：', '有能感：', '関係性：'), say: '3 つの欲求が満たされると、モチベーションは長続きします：<b>自律性</b>、<b>有能感</b>、<b>関係性</b>（自己決定理論）。', run: function (a) {
        head(a, 'c3-hd', 'やる気を保つもの', 'Deci & Ryan · 自己決定理論');
        a.text('c3-bm', '「火曜日の勉強会に参加しない？」');
        paint(a, MR_ALL, 'c3-hd c3-s0 c3-s1 c3-s2 c3-asha c3-mei c3-bm');
        a.rm('c3-ba', 'eq3-think');
        mood(a, 'c3-asha', 'hap'); mood(a, 'c3-mei', 'hap');
      }, wait: 4200 },
      { line: mrAt('- 内なる「なぜ」'), say: '報酬は始めるきっかけにはなりますが、つらいときに続ける力になるのは<b>内なる「なぜ」</b>です。', run: function (a) {
        head(a, 'c3-hd', '自分なりの「なぜ」を見つける', '長い目で見れば、内発的動機が外発的動機に勝る');
        paint(a, MR_ALL, 'c3-hd c3-why c3-rew c3-asha');
        a.rm(ids('c3-y', 3), 'eq3-on'); a.add('c3-y2', 'eq3-on');
        mood(a, 'c3-asha', null);
      }, wait: 3800 },
      { line: mrAt('# 小さな成功', '- 最も弱い部分から'), say: '小さな成功：差が最も大きいところから始めます。<b>' + MR_SEC[MR_WEAK][0] + '</b>：' + MR_SEC[MR_WEAK][1] + ' — 1 日 1 回の短いラボで取り組みます。', run: function (a) {
        head(a, 'c3-hd', '小さな成功', '明確な次の一歩をひとつ');
        paint(a, MR_ALL, 'c3-hd c3-bars c3-focus c3-asha');
        mrFill(a, true);
        a.rm(ids('c3-r', 4), 'eq3-hi'); a.add('c3-r' + MR_WEAK, 'eq3-hi');
        mood(a, 'c3-asha', null);
      }, wait: 3800 },
      { line: mrAt('- 進捗を毎週記録'), say: '彼女は毎週、模擬試験で進捗を記録します。ある週は点数が下がりますが、休んでまた続けます。再受験の結果は <b>' + MR_RESIT + '</b> 点で合格です。', run: function (a) {
        head(a, 'c3-hd', '進捗を記録する', '落ち込むのは普通のこと');
        paint(a, MR_ALL, 'c3-hd c3-chart c3-dipn c3-asha');
        mrWeeks(a, 1);
        range(MR_WEEKS.length).forEach(function (k) { a.later(350 + k * 350, function () { mrWeeks(a, k + 2); }); });
        mood(a, 'c3-asha', null);
        a.later(350 * (MR_WEEKS.length + 1), function () { mood(a, 'c3-asha', 'hap'); });
      }, wait: 4600 },
      { line: mrAt('# レジリエンス', '- 何週間も落ち込み', 'または医師'), say: 'レジリエンスとは<b>落ち込み、回復し、成長する</b>ことです。そして助けを求めることは失敗ではなく、その一部です。', run: function (a) {
        head(a, 'c3-hd', 'レジリエンス', 'そして、助けを求めるべきとき');
        paint(a, MR_ALL, 'c3-hd c3-curve c3-help c3-asha c3-moral');
        mood(a, 'c3-asha', 'hap');
      }, wait: 4400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'conflict-eq': {
      facts: [
        ['扁桃体ハイジャック', '強い感情が、慎重な思考が追いつく前に主導権を握る瞬間を指す、Daniel Goleman の呼び名'],
        ['感情のラベリング', '気持ちを言葉にする（「私は怒っている」）と、その強さが和らぐことが多い'],
        ['人と問題の区別', 'Fisher & Ury『ハーバード流交渉術（Getting to Yes）』から：人には優しく、問題には厳しく'],
        ['非暴力コミュニケーション（NVC）', 'Marshall Rosenberg の 4 つの要素：観察、感情、ニーズ、リクエスト'],
        ['修復', '衝突のあとの短い謝罪や軽い一言。強いチームは対立がないのではなく、上手に修復する']
      ],
      pitfalls: [
        'まだ「熱い」うちに問題を解決しようとする。まず間を置きましょう。',
        '「いつも」「絶対に」を使う。相手は例外について反論してきます。',
        '偽の I メッセージ：「あなたは怠けていると感じる」は、やはりレッテルです。',
        'あらゆる対立を避ける。問題は大きくなり、恨みが積もります。',
        '議論には勝っても、仕事上の関係を失う。'
      ],
      uses: [
        '2 つのチーム間での締め切りや優先順位をめぐる衝突。',
        '白熱したレビューコメントやチャットのスレッド：通話に切り替え、まず頭を冷やす。',
        '上司と意見が合わないとき：観察と自分のニーズを伝え、相手にとって何が大事かを尋ねる。'
      ],
      interview: [
        { q: '同僚との対立について教えてください。どのように対処しましたか？', a: '自分の反応にどう気づき、間を置き、人と問題を切り分け、相手のニーズに耳を傾け、具体的な次のステップに合意したかを説明し、その結果を伝えます。' },
        { q: '会議中にチームメイトがあなたにきつく当たってきました。どうしますか？', a: '落ち着いて、言い返さず、会議のあとで話そうと提案します。そして 1:1 で、何が起きたか、どう受け止めたか、お互いに何が必要かを話します。' }
      ]
    },

    'hard-feedback': {
      facts: [
        ['SBI', '状況（Situation）– 行動（Behaviour）– 影響（Impact）。Center for Creative Leadership のモデル'],
        ['行動（Behaviour）', 'カメラが記録するもの。意図や性格の推測ではなく、観察できること'],
        ['Radical Candor（徹底的な率直さ）', 'Kim Scott の考え方：相手を心から気にかけることと、率直に指摘することを同時に行う'],
        ['3 つのトリガー', 'Stone & Heen：真実・関係・アイデンティティのトリガーが、フィードバックを受け止めにくくする'],
        ['タイミング', 'フィードバックは通常、出来事の直後に、個別に伝えるのが最も効果的']
      ],
      pitfalls: [
        '褒め言葉のサンドイッチ：本当のメッセージが埋もれてしまう。',
        'レッテルや一般化（「あなたは失礼だ」「いつも」）。',
        'デリケートな内容をメールや人前で伝える。',
        'フィードバックを受けたとき、すぐに自己弁護する。',
        'フォローアップがない：話し合いはしたが、何も変わらない。'
      ],
      uses: [
        'チームメイトの癖がクライアントとの関係を損ねている。',
        'プロジェクトのふりかえり後のピアフィードバック。',
        '人事評価で厳しいコメントを受けたとき：聞き、感謝し、具体例を求め、あとで振り返る。'
      ],
      interview: [
        { q: '難しいフィードバックはどのように伝えますか？', a: '自分の意図を確認し、個別に早めに伝え、SBI（状況、行動、影響）を使い、相手の見方を尋ね、次の一歩を 1 つとチェックインに合意します。' },
        { q: '受け止めるのが難しかったフィードバックについて教えてください。', a: 'そのフィードバックの内容を挙げ、最初の反応を正直に認め、具体例をどう求めたか、何を変えたか、そしてその結果を説明します。' }
      ]
    },

    'resilience-motivation': {
      facts: [
        ['成長マインドセット', 'Carol Dweck：能力は伸ばせると信じることで、挫折への反応が変わる。効果は人や状況によって異なる'],
        ['3 つの P', 'Martin Seligman：個人的・全般的・永続的。悪い出来事をどう説明するかが、立ち直りの速さを左右する'],
        ['自己決定理論', 'Deci & Ryan：自律性・有能感・関係性が、持続するモチベーションを支える'],
        ['内発的 vs 外発的', '報酬は努力のきっかけになる。内なる理由（興味、意味）のほうが長続きしやすい'],
        ['進捗の法則', 'Amabile & Kramer：小さな進歩を実感することは、日々の最も強力な動機づけの 1 つ']
      ],
      pitfalls: [
        '「成長マインドセット」を、より良い戦略のない空虚な励まし（「もっと頑張れ」）として使う。',
        '有害なポジティブさ：落胆を感じてから前に進むのではなく、落胆そのものを飛ばしてしまう。',
        '何週間も目に見える成果が出ないほど大きな目標を立てる。',
        '休息を弱さとみなす。疲れた脳は学ぶのも回復するのも遅い。',
        '助けを求めず、長く 1 人で抱え込む。'
      ],
      uses: [
        '試験に落ちた、提案が却下された、商談を失ったあと。',
        '「自分は数字に強いタイプじゃない」と言うチームメイトをコーチするとき。',
        '長期目標（資格、語学）を毎週の小さな成功として計画するとき。'
      ],
      interview: [
        { q: '失敗とそこから学んだことについて教えてください。', a: '簡潔に自分の非を認め、具体的に説明し（「私は…が苦手」ではなく）、行った改善、記録した進捗、その結果を伝えます。' },
        { q: '長期のプロジェクトで、どのようにモチベーションを保っていますか？', a: '仕事を自分が大切にしている理由と結び付け、可能な範囲で自分のやり方を選び、小さな成功で進捗を見える化し、周りと協力します。' }
      ]
    }
  });
})();
