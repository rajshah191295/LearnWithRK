/* Presentation Skills track: Foundations lessons (level 'core'): audience and goal, the shape of a talk,
 * voice and pace. Stage is 800 x 450 px. The right panel is a NOTES panel; each step highlights its note
 * lines, looked up by a fixed key with N.at('key') (it throws if a key is missing, so notes and steps
 * cannot drift apart, and the keys survive translation).
 * Every step paints its full end state (paint() shows exactly the listed items; jumps replay the steps),
 * so a deep link lands on the same picture as playback. Every class and id starts with psk (CSS: core.css).
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item;
  var TONES = 'gray blue green red amber purple';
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
  /* kit('psk1a-'): it() places an item (hidden at first) and remembers its id; paint(a, 'x y') shows exactly x and y */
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
  var FIG = '<svg class="psk-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="psk-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/><circle class="psk-hd" cx="32" cy="20" r="14"/></svg>';

  var S = [];

  /* ======================= 1. Audience, Goal, One Message ======================= */
  (function () {
    var K = kit('psk1a-'), it = K.it;
    var N = notes('audience-goal', [
      ['h', '# 聞き手、目的、ひとつのメッセージ'],
      ['h1', 'スライドを開く前に話を設計する'],
      ['', ''],
      ['aud', '# 1. 聞き手'],
      ['aud1', '- 誰がいる？ 何をすでに知っている？'],
      ['aud2', '- 何を大切にしている？ 何が心配？'],
      ['', ''],
      ['goal', '# 2. 目的'],
      ['goal1', '- 終わった後、何を思い、何をしてほしい？'],
      ['goal2', '- 行動の形で書く：承認する、試す、予算をつける'],
      ['', ''],
      ['sw', '# 3. 「だから何？」テスト'],
      ['sw1', '- 各ポイントに問う：彼らにとって、だから何？'],
      ['sw2', '- 答えがない？ 削るか、付録へ'],
      ['', ''],
      ['msg', '# 4. ひとつのメッセージ'],
      ['msg1', '- 会場の誰もが繰り返せる一文'],
      ['msg2', '- それを支えるポイントだけを残す'],
      ['', ''],
      ['tk', '# まとめ'],
      ['tk1', '- 聞き手 → 目的 → メッセージ、それからスライド']
    ]);
    /* fate: c = cut (audience), g = cut (goal), k = key point, s = the ask, x = appendix */
    var IDEAS = [
      ['ルート算出アルゴリズムの歴史', 'c'], ['クラウド構成図', 'c'], ['1 シフトの歩行距離 −20%', 'k'],
      ['追加のデータ入力なし', 'k'], ['B ラインで 2 週間の試行', 's'], ['ベンダー 5 社の比較', 'g'],
      ['チームの組織図', 'c'], ['1 ユーザーあたりのライセンス費', 'x'], ['全画面を一つずつ紹介', 'x'],
      ['地図 API の設定', 'c'], ['通路の横断が減る', 'k'], ['2028 年までの製品ロードマップ', 'g']
    ];
    var count = function (f) { return IDEAS.filter(function (d) { return d[1] === f; }).length; };
    var NC = count('c') + count('g'), NK = count('k'), NS = count('s'), NX = count('x');
    var KM0 = 9.0, KM1 = 7.2, CUT = Math.round((1 - KM1 / KM0) * 100);
    if (IDEAS.length !== 12 || NC !== 6 || NK !== 3 || NS !== 1 || NX !== 2 || NC + NK + NS + NX !== IDEAS.length || CUT !== 20) throw new Error('audience-goal: data drifted');
    var gx = function (i) { return 20 + (i % 3) * 142; }, gy = function (i) { return 40 + Math.floor(i / 3) * 46; };
    var ideaIds = IDEAS.map(function (d, i) { return 'i' + i; });
    var byFate = function (f) { return IDEAS.map(function (d, i) { return d[1] === f ? 'i' + i : null; }).filter(Boolean).join(' '); };
    var html = it('lt', 20, 14, '10 分の発表に向けた Kenta の 12 のアイデア', { cls: 'psk-lab' });
    IDEAS.forEach(function (d, i) { html += it('i' + i, gx(i), gy(i), d[0], { w: 134, cls: 'psk-box psk1a-idea gray' }); });
    html +=
      it('lk', 20, 230, '主なポイント', { cls: 'psk-lab' }) +
      it('ls', 20, 302, '依頼事項', { cls: 'psk-lab' }) +
      it('lx', 162, 302, '付録', { cls: 'psk-lab' }) +
      it('aud', 460, 30, '<div class="hd">聞き手</div>' +
        '<div class="psk-row"><span>誰</span><b>倉庫のリーダー 8 人</b></div>' +
        '<div class="psk-row"><span>知っていること</span><b>現場のこと。ソフトは不得手</b></div>' +
        '<div class="psk-row"><span>大切なこと</span><b>シフト目標、余計な作業なし</b></div>', { w: 320, cls: 'card blue' }) +
      it('goal', 460, 146, '<div class="hd">目的（行動）</div>B ラインでの<b>2 週間の試行</b>に同意してもらう。', { w: 320, cls: 'card amber' }) +
      it('msg', 460, 222, '<div class="hd">ひとつのメッセージ</div><b>B ラインの歩行は 20% 減、余計な入力はなし。2 週間試してみましょう。</b>' +
        '<div class="psk-cap">' + fmt('ピッキング担当 1 人・1 シフトあたり {0} km → {1} km', KM0.toFixed(1), KM1.toFixed(1)) + '</div>', { w: 320, cls: 'card green' }) +
      it('cnt', 460, 338, fmt('アイデア {0} → ポイント {1} + 依頼 {2} + 付録 {3} · 削除 {4}', IDEAS.length, NK, NS, NX, NC), { w: 320, cls: 'psk-box purple' }) +
      I('psk1a-moral', 0, 398, moralHtml('誰に話すかを知り、何をしてほしいかを決め、ひとつだけ伝える'), { w: 800, cls: 'moral hidden' });
    var base = 'lt ' + ideaIds.join(' ');
    var finalPos = function (a) {
      var kj = 0, xj = 0;
      IDEAS.forEach(function (d, i) {
        if (d[1] === 'k') { a.move('psk1a-i' + i, 20 + 142 * kj, 250); kj++; }
        if (d[1] === 's') a.move('psk1a-i' + i, 20, 322);
        if (d[1] === 'x') { a.move('psk1a-i' + i, 162 + 142 * xj, 322); xj++; }
      });
    };
    var kept = [byFate('k'), byFate('s'), byFate('x')].join(' ');
    S.push({
      level: 'core', id: 'audience-goal', title: '聞き手、目的、ひとつのメッセージ', pillar: '企画', file: 'audience-goal.md',
      tag: 'スライドの前に：誰が聞くのか、終わった後に何を<b>してほしい</b>のか、そして覚えてほしい<b>一文</b>は何か。',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h', 'h1'), say: 'Kenta は新しいルート計画ツールを倉庫で紹介するため、<b>10 分</b>の枠をもらいました。話せることは 12 個あります。', run: function (a) {
          K.paint(a, base);
        }, wait: 3400 },
        { line: N.at('aud', 'aud1', 'aud2'), say: 'まず<b>聞き手</b>：倉庫のリーダー 8 人。現場は知っていてもソフトには詳しくなく、余計な作業が増えることを心配しています。', run: function (a) {
          K.paint(a, base + ' aud'); a.flash('psk1a-aud');
        }, wait: 3600 },
        { line: N.at('aud1'), say: 'この聞き手には、深い技術の話はあまり意味がありません。<b>4 つのアイデア</b>が外れます。ここで誰も聞いていない問いへの答えだからです。', run: function (a) {
          K.paint(a, base + ' aud'); a.add(K.P(byFate('c')), 'psk-x');
        }, wait: 3600 },
        { line: N.at('goal', 'goal1', 'goal2'), say: '次に、行動の形で書いた<b>目的</b>：2 週間の試行に同意してもらうこと。ベンダー比較や 2028 年のロードマップはその役に立ちません。', run: function (a) {
          K.paint(a, base + ' aud goal'); a.add(K.P(byFate('c') + ' ' + byFate('g')), 'psk-x'); a.flash('psk1a-goal');
        }, wait: 3800 },
        { line: N.at('sw', 'sw1'), say: '<b>「だから何？」テスト</b>：「通路の横断が減る」は彼らにとって安全なシフトを意味するので残します。ライセンス費は彼らの予算ではないので付録へ。', run: function (a) {
          K.paint(a, base + ' aud goal'); a.add(K.P(byFate('c') + ' ' + byFate('g')), 'psk-x');
          a.rm(K.P(byFate('k') + ' ' + byFate('s')), TONES); a.add(K.P(byFate('k') + ' ' + byFate('s')), 'green');
          a.rm(K.P(byFate('x')), TONES); a.add(K.P(byFate('x')), 'purple');
        }, wait: 4000 },
        { line: N.at('sw2'), say: '削ったアイデアは話から外れます。3 つのポイントが残り、試行は<b>依頼</b>に、2 つは質問に備えて<b>付録</b>で待機します。', run: function (a) {
          K.paint(a, 'lt lk ls lx aud goal ' + kept); finalPos(a);
        }, wait: 3800 },
        { line: N.at('msg', 'msg1'), say: fmt('そして<b>ひとつのメッセージ</b>：1 シフトの歩行が {0} km から {1} km へ、つまり<b>{2}% 減</b>、しかも余計な入力はなし。', KM0.toFixed(1), KM1.toFixed(1), CUT), run: function (a) {
          K.paint(a, 'lt lk ls lx aud goal msg ' + kept); finalPos(a); a.flash('psk1a-msg');
        }, wait: 4000 },
        { line: N.at('msg2'), say: fmt('{0} 個のアイデアが、ポイント {1}、依頼 {2}、付録 {3} になりました。残ったポイントはすべてメッセージを支えています。', IDEAS.length, NK, NS, NX), run: function (a) {
          K.paint(a, 'lt lk ls lx aud goal msg cnt ' + kept); finalPos(a); a.flash('psk1a-cnt');
        }, wait: 3600 },
        { line: N.at('tk', 'tk1'), say: '聞き手、目的、メッセージ。それからスライドツールを開きます。誰に話すかを知り、何をしてほしいかを決め、<b>ひとつだけ</b>伝える。', run: function (a) {
          K.paint(a, 'lt lk ls lx aud goal msg cnt moral ' + kept); finalPos(a);
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 2. Structuring a Talk ======================= */
  (function () {
    var K = kit('psk1b-'), it = K.it;
    var N = notes('talk-structure', [
      ['h', '# 話の組み立て'],
      ['h1', 'はっきりした形があると、ついていきやすく覚えやすい'],
      ['', ''],
      ['op', '# オープニング（約 10%）'],
      ['op1', '- つかみ：事実、問いかけ、短い話'],
      ['op2', '- 彼らにとってなぜ重要か'],
      ['op3', '- 予告：「今日は 3 つ」'],
      ['', ''],
      ['bd', '# 本題（約 75%）'],
      ['bd1', '- 主なポイントを 3 つ、いちばん強いものから'],
      ['bd2', '- 各ポイント：主張 → 根拠 → だから何'],
      ['bd3', '- 道しるべ：「2 つ目は…」「ここまでで…」'],
      ['', ''],
      ['cl', '# クロージング（約 15%）'],
      ['cl1', '- 3 つのポイントをおさらい'],
      ['cl2', '- 依頼：次に何を、誰が、いつまでに'],
      ['cl3', '- 質問を受けてから、メッセージで締める'],
      ['', ''],
      ['tk', '# まとめ'],
      ['tk1', '- 理由から始め、3 つのポイントを示し、依頼で締める']
    ]);
    var SLOT = 600, OPEN = 60, POINT = 150, NPTS = 3, CLOSE = 90;
    var BODY = POINT * NPTS, X0 = 40, PX = 720 / SLOT;
    var pc = function (s) { return Math.round(s / SLOT * 100); };
    if (OPEN + BODY + CLOSE !== SLOT || pc(OPEN) !== 10 || pc(BODY) !== 75 || pc(CLOSE) !== 15) throw new Error('talk-structure: data drifted');
    var xs = function (t) { return Math.round(X0 + t * PX); };
    /* the three points, in first-draft order; the strongest (walking) moves to the front */
    var PTS = ['安全', '余計な入力なし', '歩行 −20%'];
    var ORDER_AFTER = [2, 0, 1];
    var html =
      it('track', X0, 64, '', { w: 720, cls: 'psk1b-track' }) +
      it('slot', X0, 30, fmt('持ち時間：{0} 秒（{1} 分）', SLOT, SLOT / 60), { cls: 'psk-lab' }) +
      it('sop', xs(0), 64, '導入', { w: Math.round(OPEN * PX), cls: 'psk1b-seg amber' });
    PTS.forEach(function (p, i) { html += it('sp' + i, xs(OPEN + POINT * i), 64, p, { w: Math.round(POINT * PX), cls: 'psk1b-seg blue' }); });
    html +=
      it('scl', xs(OPEN + BODY), 64, '締め', { w: Math.round(CLOSE * PX), cls: 'psk1b-seg green' }) +
      [0, OPEN, OPEN + POINT, OPEN + 2 * POINT, OPEN + BODY, SLOT].map(function (t, k) {
        return it('t' + k, xs(t), 110, fmt('{0} 分', (t / 60).toFixed(t % 60 ? 1 : 0)), { cls: 'psk1b-tick' });
      }).join('') +
      ['まず…', '次に…', '最後に…', 'まとめると…'].map(function (p, k) {
        return it('pin' + k, xs(OPEN + POINT * k), 30, p, { cls: 'psk1b-pin psk-tag purple' });
      }).join('') +
      it('open', 20, 140, '<div class="hd">オープニング</div>' +
        '<div class="psk-row"><span>つかみ</span><b>1 シフトで 9 km 歩くピッキング担当</b></div>' +
        '<div class="psk-row"><span>なぜ</span><b>疲れるチーム、遅れる出荷</b></div>' +
        '<div class="psk-row"><span>予告</span><b>今日は 3 つ</b></div>', { w: 210, cls: 'card amber' }) +
      it('point', 245, 140, '<div class="hd">どのポイントも同じ形</div><div class="psk1b-trio">' +
        '<div><b>主張</b>歩行が 20% 減る</div><span>→</span>' +
        '<div><b>根拠</b>A ラインの試行：9.0 → 7.2 km</div><span>→</span>' +
        '<div><b>だから何</b>シフトの疲れが減る</div></div>', { w: 330, cls: 'card blue' }) +
      it('close', 590, 140, '<div class="hd">クロージング</div>' +
        '<div class="psk-row"><span>おさらい</span><b>3 つのポイント</b></div>' +
        '<div class="psk-row"><span>依頼</span><b>6 月 1 日から試行、金曜までにご判断を</b></div>' +
        '<div class="psk-row"><span>最後の一言</span><b>メッセージ</b></div>', { w: 190, cls: 'card green' }) +
      it('qa', 590, 300, 'Q&amp;A は最後の一言の<b>前</b>に。そうすればメッセージで終われます。', { w: 190, cls: 'psk-box purple' }) +
      it('sum', 245, 300, fmt('{0} + {1} + {2} = <b>{3} s</b> · {4}% / {5}% / {6}%', OPEN, BODY, CLOSE, SLOT, pc(OPEN), pc(BODY), pc(CLOSE)), { w: 330, cls: 'psk-box green' }) +
      I('psk1b-moral', 0, 398, moralHtml('理由から始め、3 つのポイントを示し、依頼で締める'), { w: 800, cls: 'moral hidden' });
    var TICKS = 't0 t1 t2 t3 t4 t5', SEGS = 'sop sp0 sp1 sp2', PINS = 'pin0 pin1 pin2 pin3';
    var reorder = function (a) { ORDER_AFTER.forEach(function (src, pos) { a.move('psk1b-sp' + src, xs(OPEN + POINT * pos), 64); }); };
    S.push({
      level: 'core', id: 'talk-structure', title: '話の組み立て', pillar: '構成', file: 'talk-structure.md',
      tag: 'オープニング、3 つのポイント、クロージング。各パートに<b>時間の予算</b>を決めると、わかりやすく時間どおりに終わります。',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h', 'h1'), say: fmt('10 分の話は<b>{0} 秒</b>です。スライドを 1 枚作る前に、各パートの予算を決めましょう。', SLOT), run: function (a) {
          K.paint(a, 'track slot t0 t5');
        }, wait: 3200 },
        { line: N.at('op', 'op1', 'op2', 'op3'), say: fmt('<b>オープニング</b>は約 {0} 秒：つかみ、彼らにとっての重要性、3 つのポイントの予告。', OPEN), run: function (a) {
          K.paint(a, 'track slot t0 t1 t5 sop open'); a.flash('psk1b-open');
        }, wait: 3800 },
        { line: N.at('bd', 'bd1'), say: fmt('<b>本題</b>は 1 つ {0} 秒のポイントが 3 つ：計 {1} 秒、全体の {2}% です。', POINT, BODY, pc(BODY)), run: function (a) {
          K.paint(a, 'track slot ' + TICKS + ' ' + SEGS + ' open');
        }, wait: 3600 },
        { line: N.at('bd2'), say: 'どのポイントも同じ形：<b>主張</b>、<b>根拠</b>、そしてこの聞き手にとっての意味。', run: function (a) {
          K.paint(a, 'track slot ' + TICKS + ' ' + SEGS + ' open point'); a.flash('psk1b-point');
        }, wait: 3600 },
        { line: N.at('bd1'), say: '<b>いちばん強いポイントを最初に</b>。会議が短縮されても、最良の部分はもう伝わっています。', run: function (a) {
          K.paint(a, 'track slot ' + TICKS + ' ' + SEGS + ' open point'); reorder(a); a.flash('psk1b-sp2');
        }, wait: 3600 },
        { line: N.at('bd3'), say: '「2 つ目は…」「まとめると…」のような<b>道しるべ</b>は、本の章タイトルのように、今どこにいるかを聞き手に伝えます。', run: function (a) {
          K.paint(a, 'track ' + TICKS + ' ' + SEGS + ' open point pin0 pin1 pin2'); reorder(a);
        }, wait: 3600 },
        { line: N.at('cl', 'cl1', 'cl2'), say: fmt('<b>クロージング</b>（{0} 秒）でポイントをおさらいし、担当者と期日を添えて依頼します。', CLOSE), run: function (a) {
          K.paint(a, 'track ' + TICKS + ' ' + SEGS + ' scl open point close ' + PINS); reorder(a); a.flash('psk1b-close');
        }, wait: 3600 },
        { line: N.at('cl3'), say: '質問は最後の一言の<b>前</b>に受けます。そうすれば最後の言葉は、気まずい「質問はありますか？」ではなく、あなたのメッセージになります。', run: function (a) {
          K.paint(a, 'track ' + TICKS + ' ' + SEGS + ' scl open point close qa ' + PINS); reorder(a); a.flash('psk1b-qa');
        }, wait: 3600 },
        { line: N.at('op', 'bd', 'cl'), say: fmt('{0} + {1} + {2} = {3} 秒。計画は枠に収まり、最後のスライドを急いで流すこともありません。', OPEN, BODY, CLOSE, SLOT), run: function (a) {
          K.paint(a, 'track ' + TICKS + ' ' + SEGS + ' scl open point close qa sum ' + PINS); reorder(a); a.flash('psk1b-sum');
        }, wait: 3600 },
        { line: N.at('tk', 'tk1'), say: '理由を伝え、3 つのポイントを見せ、そして依頼する。<b>理由から始め、3 つのポイントを示し、依頼で締める。</b>', run: function (a) {
          K.paint(a, 'track ' + TICKS + ' ' + SEGS + ' scl open point close qa sum moral ' + PINS); reorder(a);
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 3. Voice, Pace and Pauses ======================= */
  (function () {
    var K = kit('psk1c-'), it = K.it;
    var N = notes('voice-pace', [
      ['h', '# 声、ペース、間'],
      ['h1', 'どう言うかで、どう聞こえるかが変わる'],
      ['', ''],
      ['pc', '# ペース'],
      ['pc1', '- 多くの話し手は 1 分あたり約 130〜150 語（英語の場合）を目安にする'],
      ['pc2', '- 緊張すると速くなる：原稿は少なめに'],
      ['pc3', '- 原稿の長さ = 分 × ペース'],
      ['', ''],
      ['ps', '# 間'],
      ['ps1', '- 「えー」「あのー」を短い沈黙に置き換える'],
      ['ps2', '- 大事な一文の前後で間を取る'],
      ['', ''],
      ['vo', '# 声'],
      ['vo1', '- 言い切る文は語尾を下げる'],
      ['vo2', '- 意味を担う一語を強調する'],
      ['', ''],
      ['bo', '# 体'],
      ['bo1', '- 足を開いて静かに立つ。動くのは意図があるときだけ'],
      ['bo2', '- 手は開いて、腰の高さあたりに'],
      ['bo3', '- 一文ごとに一人を見る'],
      ['', ''],
      ['tk', '# まとめ'],
      ['tk1', '- ゆっくり、間を取り、大事な一文を届ける']
    ]);
    var SLOT_MIN = 10, PACE = 140, FAST = 170, W0 = 1900, W1 = 1300;
    var min = function (w, p) { return w / p; };
    var m1 = function (v) { return v.toFixed(1); };
    var PAUSE_S = Math.round((SLOT_MIN - min(W1, PACE)) * 60);
    if (m1(min(W0, PACE)) !== '13.6' || m1(min(W0, FAST)) !== '11.2' || m1(min(W1, PACE)) !== '9.3' || PAUSE_S !== 43 || W1 > SLOT_MIN * PACE) throw new Error('voice-pace: data drifted');
    var SCALE = 15; /* meter: 0..15 min */
    var pct = function (v) { return Math.round(v / SCALE * 100) + '%'; };
    var meter = function (id) { return '<div class="psk-meter" style="--at:' + pct(SLOT_MIN) + '"><i id="' + id + '"></i><em></em></div>'; };
    var HEADS = [430, 500, 570, 640, 710];
    var html =
      it('calc', 20, 30, '<div class="hd">原稿の長さと 10 分の枠</div>' +
        '<div class="psk-row"><span>語数</span><b id="psk1c-w">' + W0.toLocaleString('en-US') + '</b></div>' +
        '<div class="psk-row"><span>ペース</span><b id="psk1c-p">' + fmt('毎分 {0} 語', PACE) + '</b></div>' +
        '<div class="psk-row"><span>話す時間</span><b id="psk1c-t">' + fmt('{0} 分', m1(min(W0, PACE))) + '</b></div>' +
        meter('psk1c-bar') + '<div class="psk-cap" id="psk1c-c">黒い線が 10 分の枠です。</div>', { w: 300, cls: 'card gray' }) +
      it('wave', 340, 30, '<div class="hd">同じ一文、二通りの言い方</div>' +
        '<div class="psk1c-line" id="psk1c-l">' +
        '<span class="psk1c-um">えー、あのー、</span>新しいプランナーは<span class="psk1c-um">えー</span>歩く距離を 20% 減らします、<span class="psk1c-um">まあ、その…</span></div>', { w: 440, cls: 'card gray' }) +
      it('pitch', 340, 146, '<div class="hd">言い切る文の語尾</div><div class="psk1c-curves">' +
        '<div class="psk1c-up"><svg viewBox="0 0 200 34" aria-hidden="true"><path d="M4 24 C60 24 120 22 196 6"/></svg><div class="psk-cap">上がる：質問のように聞こえる</div></div>' +
        '<div class="psk1c-down"><svg viewBox="0 0 200 34" aria-hidden="true"><path d="M4 12 C60 12 120 14 196 30"/></svg><div class="psk-cap">下がる：確信して聞こえる</div></div>' +
        '</div>', { w: 440, cls: 'card gray' }) +
      it('tips', 20, 246, '<div class="hd">体</div>' +
        '<div class="psk-row"><span>足</span><b>開いて、静かに</b></div>' +
        '<div class="psk-row"><span>手</span><b>開いて、腰の高さ</b></div>' +
        '<div class="psk-row"><span>移動</span><b>新しいポイントのときだけ</b></div>', { w: 230, cls: 'card blue' }) +
      it('me', 290, 270, FIG + '<b>Kenta</b><small>発表者</small>', { w: 64, cls: 'psk-fig blue' }) +
      HEADS.map(function (x, k) { return it('h' + k, x, 290, FIG, { cls: 'psk-fig psk1c-head gray' }); }).join('') +
      it('look', HEADS[0] - 12, 258, 'ここを見ている', { cls: 'psk-tag green' }) +
      I('psk1c-moral', 0, 398, moralHtml('ゆっくり、間を取り、大事な一文を届ける'), { w: 800, cls: 'moral hidden' });
    var CLEAN = '新しいプランナーは <i class="psk1c-p">‖</i> 歩く距離を <b>20%</b> 減らします。 <i class="psk1c-p">‖</i>';
    var setCalc = function (a, w, p, cls, cap) {
      a.text('psk1c-w', w.toLocaleString('en-US')); a.text('psk1c-p', fmt('毎分 {0} 語', p)); a.text('psk1c-t', fmt('{0} 分', m1(min(w, p))));
      a.css('psk1c-bar', '--w', pct(min(w, p))); a.rm('psk1c-bar psk1c-calc', TONES); a.add('psk1c-bar psk1c-calc', cls); a.text('psk1c-c', cap);
    };
    var HD = HEADS.map(function (x, k) { return 'h' + k; }).join(' ');
    var lookAt = function (a, k) { a.rm(K.P(HD), TONES); a.add(K.P(HD), 'gray'); a.rm('psk1c-h' + k, 'gray'); a.add('psk1c-h' + k, 'green'); a.move('psk1c-look', HEADS[k] - 18, 258); };
    S.push({
      level: 'core', id: 'voice-pace', title: '声、ペース、間', pillar: '話し方', file: 'voice-pace.md',
      tag: '原稿を枠に合わせ、つなぎ言葉を<b>間</b>に置き換え、声と体で大事な一文を運びます。',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h', 'pc', 'pc1', 'pc3'), say: fmt('Kenta の原稿は<b>{0} 語</b>。毎分 {1} 語だと {2} 分。でも枠は 10 分です。', W0.toLocaleString('en-US'), PACE, m1(min(W0, PACE))), run: function (a) {
          K.paint(a, 'calc'); setCalc(a, W0, PACE, 'red', '黒い線が 10 分の枠です。');
        }, wait: 3800 },
        { line: N.at('pc2'), say: fmt('緊張すると人は速く話します。毎分 {0} 語でも時間オーバー（{1} 分）で、聞き手はついていけません。', FAST, m1(min(W0, FAST))), run: function (a) {
          K.paint(a, 'calc'); setCalc(a, W0, FAST, 'red', '速くなっても超過、しかも聞き取りにくい。');
        }, wait: 3800 },
        { line: N.at('pc3'), say: fmt('原稿を<b>{0} 語</b>に削ります：毎分 {2} 語で {1} 分。間のために約 <b>{3} 秒</b>残ります。', W1.toLocaleString('en-US'), m1(min(W1, PACE)), PACE, PAUSE_S), run: function (a) {
          K.paint(a, 'calc'); setCalc(a, W1, PACE, 'green', fmt('収まり、間のために約 {0} 秒の余裕。', PAUSE_S));
        }, wait: 3800 },
        { line: N.at('ps', 'ps1'), say: '緊張した一文を聞いてみましょう：「えー」「あのー」といった<b>つなぎ言葉</b>が、大事な事実を埋もれさせます。', run: function (a) {
          K.paint(a, 'calc wave'); setCalc(a, W1, PACE, 'green', fmt('収まり、間のために約 {0} 秒の余裕。', PAUSE_S));
          a.text('psk1c-l', '<span class="psk1c-um">えー、あのー、</span>新しいプランナーは<span class="psk1c-um">えー</span>歩く距離を 20% 減らします、<span class="psk1c-um">まあ、その…</span>');
          a.rm('psk1c-l', 'psk1c-stress');
        }, wait: 3600 },
        { line: N.at('ps1', 'ps2'), say: 'つなぎ言葉を短い<b>沈黙</b>に置き換えます。大事な一文の前後の間で、会場が顔を上げます。', run: function (a) {
          K.paint(a, 'calc wave'); setCalc(a, W1, PACE, 'green', fmt('収まり、間のために約 {0} 秒の余裕。', PAUSE_S));
          a.set('psk1c-l', CLEAN); a.rm('psk1c-l', 'psk1c-stress');
        }, wait: 3600 },
        { line: N.at('vo', 'vo1'), say: '言い切る文は語尾を<b>下げる</b>。語尾が上がると事実が質問のように聞こえ、迷いが伝わります。', run: function (a) {
          K.paint(a, 'calc wave pitch'); setCalc(a, W1, PACE, 'green', fmt('収まり、間のために約 {0} 秒の余裕。', PAUSE_S));
          a.text('psk1c-l', CLEAN); a.rm('psk1c-l', 'psk1c-stress');
        }, wait: 3600 },
        { line: N.at('vo2'), say: '意味を担う一語を強調します。ここでは<b>20%</b>を、少しゆっくり大きめに。', run: function (a) {
          K.paint(a, 'calc wave pitch'); setCalc(a, W1, PACE, 'green', fmt('収まり、間のために約 {0} 秒の余裕。', PAUSE_S));
          a.text('psk1c-l', CLEAN); a.add('psk1c-l', 'psk1c-stress');
        }, wait: 3400 },
        { line: N.at('bo', 'bo1', 'bo2'), say: '足を開いて静かに立ち、手は開いて。理由なく歩き回ると、視線がメッセージから離れます。', run: function (a) {
          K.paint(a, 'calc wave pitch tips me'); setCalc(a, W1, PACE, 'green', fmt('収まり、間のために約 {0} 秒の余裕。', PAUSE_S));
          a.text('psk1c-l', CLEAN); a.add('psk1c-l', 'psk1c-stress'); a.flash('psk1c-tips');
        }, wait: 3600 },
        { line: N.at('bo3'), say: '<b>一文ごとに一人</b>を見て、次の人へ。聞き手一人ひとりが、見渡されるのではなく話しかけられていると感じます。', run: function (a) {
          K.paint(a, 'calc wave pitch tips me look ' + HD); setCalc(a, W1, PACE, 'green', fmt('収まり、間のために約 {0} 秒の余裕。', PAUSE_S));
          a.text('psk1c-l', CLEAN); a.add('psk1c-l', 'psk1c-stress');
          lookAt(a, 0); a.later(1100, function () { lookAt(a, 2); }); a.later(2200, function () { lookAt(a, 4); });
        }, wait: 3800 },
        { line: N.at('tk', 'tk1'), say: '原稿は少なく、つなぎ言葉は減らし、体は安定。<b>ゆっくり、間を取り、大事な一文を届ける。</b>', run: function (a) {
          K.paint(a, 'calc wave pitch tips me look moral ' + HD); setCalc(a, W1, PACE, 'green', fmt('収まり、間のために約 {0} 秒の余裕。', PAUSE_S));
          a.text('psk1c-l', CLEAN); a.add('psk1c-l', 'psk1c-stress'); lookAt(a, 4);
        }, wait: 3600 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'audience-goal': {
      facts: [
        ['聞き手の分析', '誰が聞くのか、何を知り、何を大切にし、何を恐れているか'],
        ['行動としての目的', '聞き手が後でできる動詞：承認する、試す、予算をつける、変える'],
        ['ひとつのメッセージ', '会議の後で繰り返してほしい、ただ一つの文'],
        ['「だから何？」テスト', '各ポイントに「彼らにとって、だから何？」と問う。答えがなければ削る'],
        ['付録', '質問に備えて用意しておく予備の資料。通常は見せない']
      ],
      pitfalls: [
        'スライドツールから始める：メッセージができる前に資料だけが膨らむ。',
        '丁寧に見せようと知っていることを全部入れる：大事な点が埋もれる。',
        '「情報を伝える」のような目的：話がうまくいったか、後で誰にも判断できない。',
        'どの聞き手にも同じ話：エンジニアと財務の責任者では必要なポイントが違う。'
      ],
      uses: [
        'プロジェクト報告、提案、研修の企画。',
        '上司に「今どうなっている？」と聞かれたときの 2 分の答えを準備する。',
        '技術レポートをビジネス向けの話に変える。'
      ],
      interview: [
        { q: '同じプロジェクトをエンジニアと財務チームに発表します。何を変えますか？', a: 'メッセージと目的は同じでも、ポイントを変えます。エンジニアは仕組みと工数を、財務はコスト、リターン、リスクを気にします。各グループが信頼する根拠を選び、残りは付録へ回します。' },
        { q: '何を省くか、どう決めますか？', a: 'まず聞き手、目的、ひとつのメッセージを書き、すべてのアイデアに「彼らにとって、だから何？」と問います。メッセージを支えないポイントは削るか、予備として残します。' }
      ]
    },
    'talk-structure': {
      facts: [
        ['オープニング・本題・クロージング', '昔ながらの三部構成。オープニングで注意を引き、クロージングで行動を求める'],
        ['3 の法則', 'ポイントが 3 つなら覚えやすく、まとまりも感じられる'],
        ['道しるべ', '話の現在地を示す短い言葉：「まず…」「ここまでで…」「最後に…」'],
        ['時間の予算', '各パートの秒数を書く前に決める。短い話ならおよそ 10% / 75% / 15%'],
        ['おさらい', '最後にポイントを繰り返す。聞き手は読み手のように前へ戻れない']
      ],
      pitfalls: [
        '議題と自己紹介だけの長いオープニング：つかみが失われる。',
        'いちばん良いポイントを最後に取っておき、時間切れになる。',
        '「質問はありますか？」で終える：最後に聞こえるのが脇道の話題になりがち。',
        '依頼がない：皆が賛成しても、何も起きない。'
      ],
      uses: [
        'スプリントのデモ、プロジェクトのキックオフ、営業のピッチ。',
        '勉強会の短い発表や 5 分のライトニングトーク。',
        '録画動画やウェビナーの構成。'
      ],
      interview: [
        { q: '経営層向けの 5 分報告をどう組み立てますか？', a: '一行の状況と重要性で始め（30 秒）、根拠つきのポイントを最大 3 つ（約 3.5 分）、最後におさらいして担当者と期日つきで依頼します（約 1 分）。' },
        { q: 'なぜ最後にポイントを繰り返すのですか？', a: '聞き手は話を一度しか聞けず、読み返せません。短いおさらいと最後のメッセージで、大事な点が記憶に残る可能性が高まります。' }
      ]
    },
    'voice-pace': {
      facts: [
        ['話す速さ', '1 分あたりの語数。多くの発表者は（英語で）約 130〜150 語。複雑な内容や通訳が入るときはもっとゆっくり'],
        ['原稿の長さ', '分 × ペースで語数の予算が出る。間のための余裕を残す'],
        ['つなぎ言葉', '「えー」「あのー」「なんか」：会話では普通だが、発表で多いと気が散る'],
        ['間', '大事な一文を際立たせる、1〜2 秒の意図的な沈黙'],
        ['下降調のイントネーション', '文の終わりで音程が下がる。確信して聞こえる']
      ],
      pitfalls: [
        '普段のペースで枠に合わせて原稿を書き、本番は緊張で早口になる。',
        '会場に背を向けてスライドを読み上げる。',
        '理由なく行ったり来たりする。',
        'つなぎ言葉を一度に全部なくそうとする：代わりに間を取る練習を。'
      ],
      uses: [
        'タイマーと語数を使ったリハーサル。',
        '母語でない聞き手への発表：ゆっくりのペースと明確な間が助けになる。',
        '再生するとペースがよくわかるデモ動画の録画。'
      ],
      interview: [
        { q: '前日になって、発表が 2 分長いとわかりました。どうしますか？', a: 'ペースではなく内容を削ります。いちばん弱いポイントを外すか詳細を付録へ移し、タイマーでもう一度リハーサルします。早口にすると、ついていきにくくなります。' },
        { q: 'つなぎ言葉はどう減らしますか？', a: 'リハーサルを録音して数を数え、スライドの切り替えなど、それが出る場面で黙って間を取る練習をします。少しゆっくり話すのも効果があります。' }
      ]
    }
  });
})();
