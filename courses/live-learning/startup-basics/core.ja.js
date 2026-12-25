/* Startup Basics track: Foundations lessons (level 'core'): start with a problem, find the customer,
 * size the market, test with an MVP. Stage is 800 x 450 px; the right panel is a NOTES panel.
 * Each lesson lists its notes as [key, line] pairs, and steps point at note keys (never at text), so the
 * Japanese copy stays aligned. Every step paints its full end state: `when` says from which step each item
 * is visible, and draw(a, k) sets the rest for step k, so a jump lands on the same picture as playback.
 * Every class and id starts with stb- (CSS: core.css holds the shared styles).
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var cls = function (a, ids, c, yes) { if (yes) a.add(ids, c); else a.rm(ids, c); };
  var moral = function (id, text) { return I(id, 0, 402, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var S = [];
  /* lesson(o): o.p = id prefix; o.notes = [[key, line]]; o.when = { suffix: fromStep | [from, to) };
     o.steps = [{ l: [note keys], say, w }]; o.draw(a, k) paints everything `when` does not. */
  var lesson = function (o) {
    var keys = o.notes.map(function (r) { return r[0]; });
    var at = function (list) {
      return list.map(function (key) { var i = keys.indexOf(key); if (i < 0) throw new Error(o.id + ': no note ' + key); return i; });
    };
    var ids = Object.keys(o.when), n = o.steps.length;
    S.push({
      level: 'core', id: o.id, title: o.title, pillar: o.pillar, file: o.id + '.md', tag: o.tag,
      code: o.notes.map(function (r) { return r[1]; }).join('\n'),
      html: o.html,
      steps: o.steps.map(function (s, k) {
        return {
          line: s.l ? at(s.l) : undefined, say: s.say, wait: s.w || 3400,
          run: function (a) {
            var on = [], off = [];
            ids.forEach(function (id) {
              var w = o.when[id], f = Array.isArray(w) ? w[0] : w, t = Array.isArray(w) ? w[1] : n;
              (k >= f && k < t ? on : off).push(o.p + id);
            });
            if (off.length) a.hide(off);
            if (on.length) a.show(on);
            if (o.draw) o.draw(a, k);
          }
        };
      })
    });
  };

  /* ======================= 1. Start With a Problem ======================= */
  (function () {
    var P = 'stb-pf-';
    /* idea: [letter, times a month, pain 1-5] */
    var IDEAS = { a: [1, 2], c: [4, 3], b: [20, 4] };
    var score = function (k) { return IDEAS[k][0] * IDEAS[k][1]; };
    var HOURS = 2 * 1 * 20; /* 2 staff x 1 h x 20 working days */
    if (score('a') !== 2 || score('c') !== 12 || score('b') !== 80 || score('b') / score('a') !== 40 || HOURS !== 40) throw new Error('sb-problem-first: data drifted');
    /* plot area: origin (60, 340), 350 px wide for 0-25 a month, 300 px high for pain 0-5 */
    var px = function (k) { return Math.round(60 + IDEAS[k][0] / 25 * 350) - 16; };
    var py = function (k) { return Math.round(340 - IDEAS[k][1] / 5 * 300) - 16; };
    var dot = function (k, t) { return I(P + 'd' + k, px(k), py(k), k.toUpperCase(), { w: 32, h: 32, cls: 'stb-dot ' + t + ' hidden' }); };
    var row = function (k, idea, t) {
      return '<div class="stb-tr" id="' + P + 'r' + k + '"><i class="stb-lt ' + t + '">' + k.toUpperCase() + '</i><span>' + idea + '</span>' +
        '<b>' + IDEAS[k][0] + '</b><b>' + IDEAS[k][1] + '</b><b class="stb-sc" id="' + P + 's' + k + '">' + score(k) + '</b></div>';
    };
    lesson({
      p: P, id: 'sb-problem-first', title: '課題から始める', pillar: '課題',
      tag: '解決策を考える前に、課題を<b>どれくらいの頻度</b>で起き、<b>どれくらい</b>痛いかで採点します。',
      notes: [
        ['h1', '# 課題から始める'],
        ['p1', '多くの創業者は気に入った解決策から始める'],
        ['p2', '顧客がお金を払うのは本当の課題を消すため'],
        ['', ''],
        ['h2', '# 課題を採点する'],
        ['s1', '- どれくらいの頻度で起きる？'],
        ['s2', '- どれくらい痛い？（1〜5）'],
        ['s3', '- 点数 ＝ 頻度 × 痛み'],
        ['', ''],
        ['h3', '# 証拠を探す'],
        ['w1', '- すでに時間やお金を使っている'],
        ['w2', '- 回避策（Excel、追加の人手）は良いサイン'],
        ['', ''],
        ['h4', '# 課題を書き出す'],
        ['t1', '- [誰]が[何をするの]に苦労している'],
        ['t2', '- なぜなら[理由]で、[どれだけ]のコストがかかる']
      ],
      html:
        I(P + 'sol', 450, 40, '<div class="stb-h">アヤの最初のアイデア</div><div class="stb-big">週末の趣味を計画してくれるAIアプリ</div>' +
          '<div class="stb-q">誰に必要？ どれくらいの頻度で？</div>', { w: 330, cls: 'card purple hidden' }) +
        I(P + 'chart', 20, 20, '<div class="stb-plot"></div><span class="stb-ax stb-axx">頻度（月あたりの回数）→</span>' +
          '<span class="stb-ax stb-axy">痛みの大きさ →</span><span class="stb-tk" style="left:36px;top:326px">0</span>' +
          '<span class="stb-tk" style="left:380px;top:326px">25</span><span class="stb-tk" style="left:24px;top:14px">5</span>',
          { w: 410, h: 360, cls: 'stb-chart hidden' }) +
        I(P + 'low', 66, 306, 'まれで軽い：あればうれしい程度', { w: 200, cls: 'stb-sm hidden' }) +
        I(P + 'quad', 236, 41, '<span>頻繁で痛い：<b>火がついている課題</b></span>', { w: 173, h: 149, cls: 'stb-quad hidden' }) +
        dot('a', 'gray') + dot('c', 'amber') + dot('b', 'green') +
        I(P + 'tbl', 450, 20, '<div class="stb-tr stb-th"><i></i><span>課題</span><b>月の回数</b><b>痛み</b><b class="stb-sc" id="' + P + 'sh">点数</b></div>' +
          row('a', '週末の趣味の計画', 'gray') + row('c', '飲食店のシフト交代', 'amber') +
          row('b', 'クリニックの問診票の再入力', 'green'), { w: 330, cls: 'card gray stb-tbl hidden' }) +
        I(P + 'proof', 450, 208, '<div class="stb-h">証拠：回避策にもう時間を使っている</div>' +
          '<div class="stb-eq">スタッフ2人 × 1時間 × 20日 ＝ 月<b>40時間</b></div>', { w: 330, cls: 'card amber hidden' }) +
        I(P + 'stmt', 450, 296, '<div class="stb-h">課題文</div><div class="stb-txt"><b>クリニックの受付スタッフ</b>は、 ' +
          '<b>システムが紙を読めない</b>ため<b>紙の問診票の入力</b>に苦労しており、<b>月40時間</b>を失っています。</div>',
          { w: 330, cls: 'card green hidden' }) +
        moral(P + 'moral', '解決策ではなく、課題に惚れ込もう'),
      when: { sol: [0, 1], chart: 1, low: 2, quad: 4, da: 2, dc: 3, db: 4, tbl: 2, ra: 2, rc: 3, rb: 4, sh: 5, sa: 5, sc: 5, sb: 5, proof: 6, stmt: 7, moral: 8 },
      steps: [
        { l: ['h1', 'p1'], say: 'アヤは<b>AI趣味プランナー</b>を作りたいと考えています。楽しいアイデアですが、誰がどれくらいの頻度で必要とするのか説明できません。' },
        { l: ['p2', 'h2'], say: '一歩下がって、代わりに<b>課題</b>を書き出します。それぞれをグラフに置きます。どれくらい起きるか、どれくらい痛いか。' },
        { l: ['s1'], say: '課題A、週末の計画：<b>月に1回</b>ほどで、痛みは小さい（5段階で2）。左下：あればうれしい程度です。' },
        { l: ['s2'], say: '課題C、チャットでの飲食店のシフト交代：<b>月4回</b>、痛み3。本物ですが、軽めです。' },
        { l: ['s1', 's2'], say: '課題B：クリニックのスタッフが紙の問診票を<b>毎営業日</b>打ち直していて、痛みは4。右上こそスタートアップが勝てる場所です。', w: 3800 },
        { l: ['s3'], say: '掛け算します。A ＝ 1 × 2 ＝ <b>2</b>、C ＝ 4 × 3 ＝ <b>12</b>、B ＝ 20 × 4 ＝ <b>80</b>。BはAの40倍強い課題です。', w: 3800 },
        { l: ['h3', 'w1', 'w2'], say: '証拠：クリニックはすでにBに時間を払っています。<b>スタッフ2人 × 1時間 × 20日 ＝ 月40時間</b>。回避策があるのは痛みが本物だからです。', w: 3800 },
        { l: ['h4', 't1', 't2'], say: 'アヤはそれを一文にまとめます。誰が、何を、なぜ、いくら。これで本物のクリニックで<b>検証</b>できます。', w: 3800 },
        { say: '解決策ではなく、<b>課題</b>に惚れ込みましょう。' }
      ],
      draw: function (a, k) {
        cls(a, P + 'rb', 'stb-win', k >= 5);
        tone(a, P + 'tbl', k >= 5 ? 'green' : 'gray');
        if (k === 2) a.flash(P + 'da'); if (k === 3) a.flash(P + 'dc'); if (k === 4) a.flash(P + 'db ' + P + 'quad');
        if (k === 5) a.flash(P + 'sb'); if (k === 6) a.flash(P + 'proof'); if (k === 7) a.flash(P + 'stmt');
      }
    });
  })();

  /* ======================= 2. Who Is the Customer? ======================= */
  (function () {
    var P = 'stb-cs-';
    var CLINIC = [1, 4, 6, 9, 12, 15, 19, 22, 25, 28, 30, 33, 37, 40, 43, 46];
    var PAPER = [4, 9, 12, 19, 25, 30, 37, 43, 46];
    var TRIED = [9, 25, 37, 46];
    var sub = function (x, y) { return x.every(function (v) { return y.indexOf(v) >= 0; }); };
    var COUNTS = [48, CLINIC.length, PAPER.length, TRIED.length];
    if (COUNTS.join() !== '48,16,9,4' || !sub(PAPER, CLINIC) || !sub(TRIED, PAPER)) throw new Error('sb-customer-segments: data drifted');
    var dots = '';
    for (var i = 0; i < 48; i++) {
      dots += '<i class="stb-pp' + (CLINIC.indexOf(i) >= 0 ? ' stb-isc' : '') + (PAPER.indexOf(i) >= 0 ? ' stb-isp' : '') +
        (TRIED.indexOf(i) >= 0 ? ' stb-ist' : '') + '"></i>';
    }
    var LABELS = ['すべての中小企業： ', 'クリニック： ', 'まだ紙の問診票を使うクリニック： ', 'すでに解決を試した： '];
    var chk = function (n, text) { return '<div class="stb-ck" id="' + P + 'c' + n + '"><b>✓</b>' + text + '</div>'; };
    lesson({
      p: P, id: 'sb-customer-segments', title: '顧客は誰か？', pillar: '顧客',
      tag: '「みんな」を、同じ痛みを持つ<b>セグメント</b>に絞り、その中の<b>アーリーアダプター</b>を見つけます。',
      notes: [
        ['h1', '# 顧客は誰か？'],
        ['p1', '「みんな」は顧客セグメントではない'],
        ['', ''],
        ['h2', '# 絞り込む'],
        ['f1', '- 同じ仕事、同じ痛み'],
        ['f2', '- 1つのチャネルで届く'],
        ['f3', '- 払える予算がある'],
        ['', ''],
        ['h3', '# アーリーアダプター'],
        ['e1', '- 課題を持ち、それに気づいている'],
        ['e2', '- すでに解決を試した'],
        ['e3', '- 未完成のプロダクトでも試す'],
        ['', ''],
        ['h4', '# B2Bでは3つの役割'],
        ['r1', '- ユーザー：毎日それを使う'],
        ['r2', '- 購買決定者：買うと決める'],
        ['r3', '- 支払者：お金が出る予算']
      ],
      html:
        I(P + 'cnt', 20, 18, '', { w: 380, cls: 'stb-cnt hidden' }) +
        I(P + 'grid', 20, 58, dots, { w: 380, h: 280, cls: 'stb-grid hidden' }) +
        I(P + 'path', 20, 352, '', { w: 380, cls: 'stb-path hidden' }) +
        I(P + 'all', 420, 70, '<div class="stb-h">顧客：「みんな」</div><div class="stb-txt">共通の痛みも、1つのメッセージもなく、 ' +
          '全員に届くチャネルもありません。</div>', { w: 360, cls: 'card red hidden' }) +
        I(P + 'list', 420, 18, '<div class="stb-h">アーリーアダプターのチェックリスト</div>' + chk(0, '課題を持っている') + chk(1, '課題だと気づいている') +
          chk(2, 'すでに解決を試した') + chk(3, '払える予算がある'), { w: 360, cls: 'card green hidden' }) +
        I(P + 'who', 420, 18, '<div class="stb-h">ペルソナ：加藤由美</div><div class="stb-txt">医師3人のクリニックの受付リーダー<br>' +
          '1日に約30枚の問診票を打ち直す<br>試したこと：Excelマクロ<br>望み：定時に帰りたい</div>', { w: 360, cls: 'card blue hidden' }) +
        I(P + 'beach', 420, 172, '<div class="stb-h">まず橋頭堡</div><div class="stb-flow"><span class="stb-chip green">アーリーアダプター4院</span>' +
          '<span class="stb-arr">→</span><span class="stb-chip amber">紙を使う9院</span><span class="stb-arr">→</span>' +
          '<span class="stb-chip blue">クリニック16院</span></div>', { w: 360, cls: 'card gray hidden' }) +
        I(P + 'roles', 420, 292, '<div class="stb-h">1つのクリニックの3つの役割</div><div class="stb-roles">' +
          '<div><b>ユーザー</b><span>受付スタッフ</span></div><div><b>決定者</b><span>院長</span></div>' +
          '<div><b>支払者</b><span>クリニックの予算</span></div></div>', { w: 360, cls: 'card purple hidden' }) +
        moral(P + 'moral', '届けられる狭いセグメントは「みんな」に勝つ'),
      when: { cnt: 0, grid: 0, path: 0, all: [0, 1], list: [4, 7], c0: 4, c1: 4, c2: 4, c3: 4, who: 7, beach: 5, roles: 6, moral: 8 },
      steps: [
        { l: ['h1', 'p1'], say: 'アヤは顧客を「すべての中小企業」と言います。それは課題の違う<b>48種類</b>の事業です。' },
        { l: ['h2', 'f1'], say: '課題で絞ります。患者の問診票を打ち直すのは<b>クリニック</b>だけ。48のうち16が残ります。' },
        { l: ['f2', 'f3'], say: '次に、まだ<b>紙の問診票</b>を使うクリニック。同じ痛みを持ち、同じ業者と付き合っています。残りは9。' },
        { l: ['h3', 'e1', 'e2'], say: '4つのクリニックは<b>すでに解決を試して</b>います。Excelマクロや派遣スタッフ。これが彼女のアーリーアダプターです。' },
        { l: ['e3'], say: '痛みが大きいので、アーリーアダプターは粗さを許してくれます。<b>試して、意見をくれ</b>、早めに払ってくれるかもしれません。' },
        { l: ['h2'], say: '<b>橋頭堡</b>から始めます。まず4院、次に9院、そして16院すべて。1つ勝つたびに次が楽になります。' },
        { l: ['h4', 'r1', 'r2', 'r3'], say: 'クリニックでは、受付スタッフが<b>使い</b>、院長が<b>決め</b>、クリニックの予算から<b>払い</b>ます。それぞれに別のメッセージが必要です。', w: 3800 },
        { l: ['e1', 'r1'], say: '実際の会話から、アヤは短い<b>ペルソナ</b>を書きます。医師3人のクリニックの受付リーダー、加藤さんです。' },
        { say: '<b>届けられる</b>狭いセグメントは「みんな」に勝ちます。' }
      ],
      draw: function (a, k) {
        var f = Math.min(k, 3);
        a.text(P + 'cnt', LABELS[f] + '<b>' + COUNTS[f] + '</b>');
        a.text(P + 'path', COUNTS.slice(0, f + 1).join(' → '));
        cls(a, P + 'grid', 'stb-f1', f === 1); cls(a, P + 'grid', 'stb-f2', f === 2); cls(a, P + 'grid', 'stb-f3', f >= 3);
        if (k >= 1 && k <= 3) a.flash(P + 'cnt');
        if (k === 4) a.flash(P + 'list'); if (k === 5) a.flash(P + 'beach'); if (k === 6) a.flash(P + 'roles'); if (k === 7) a.flash(P + 'who');
      }
    });
  })();

  /* ======================= 3. Sizing the Market ======================= */
  (function () {
    var P = 'stb-ms-';
    var PRICE = 120000;               /* yen a year per clinic (¥10,000 a month) */
    var TAM_N = 50000, SAM_N = 12000, SHARE = 0.05, YEARS = 3;
    var SOM_N = Math.round(SAM_N * SHARE);
    var TAM = TAM_N * PRICE, SAM = SAM_N * PRICE, SOM = SOM_N * PRICE;
    var PER_MONTH = Math.round(SOM_N / (YEARS * 12));
    if (TAM !== 6e9 || SAM !== 1.44e9 || SOM_N !== 600 || SOM !== 7.2e7 || PER_MONTH !== 17) throw new Error('sb-market-size: data drifted');
    var ring = function (id, x, y, d, label, t) {
      return I(P + id, x, y, '<div class="stb-rl">' + label + '</div>', { w: d, h: d, cls: 'stb-ring ' + t + ' hidden' });
    };
    var frm = function (id, y, head, eq, t) {
      return I(P + id, 380, y, '<div class="stb-h">' + head + '</div><div class="stb-eq">' + eq + '</div>', { w: 400, cls: 'card ' + t + ' hidden' });
    };
    lesson({
      p: P, id: 'sb-market-size', title: '市場規模を見積もる', pillar: '市場',
      tag: 'TAM・SAM・SOMを<b>ボトムアップ</b>で作ります。顧客を数え、価格を掛け、本当に取れるシェアを取ります。',
      notes: [
        ['h1', '# 市場規模を見積もる'],
        ['p1', '数字は例であり、実際の統計ではありません'],
        ['', ''],
        ['h2', '# TAM：獲得可能な最大市場'],
        ['t1', '- 課題を持つ全員 × 価格'],
        ['', ''],
        ['h3', '# SAM：対象にできる市場'],
        ['s1', '- 今すぐ対応できる部分'],
        ['s2', '- 自分のチャネル、地域、連携先'],
        ['', ''],
        ['h4', '# SOM：獲得できる市場'],
        ['o1', '- 3〜5年で取れる分'],
        ['o2', '- 計画に使う数字'],
        ['', ''],
        ['h5', '# 2つの見積もり方'],
        ['d1', '- トップダウン：大きなレポート × 小さな%'],
        ['d2', '- 確かめにくく、自分をだましやすい'],
        ['b1', '- ボトムアップ：顧客数 × 価格 × シェア'],
        ['b2', '- どの数字も確かめられる'],
        ['c1', '- 確認：営業は本当にそれだけ取れるか？']
      ],
      html:
        ring('tam', 30, 40, 320, '<b>TAM</b> 60億円', 'blue') +
        ring('sam', 90, 160, 200, '<b>SAM</b> 14.4億円', 'purple') +
        ring('som', 150, 280, 80, '<b>SOM</b>', 'green') +
        I(P + 'plan', 238, 300, 'これで計画：年<b>7,200万円</b>', { w: 108, cls: 'stb-tag green hidden' }) +
        frm('ft', 20, 'TAM · 課題を持つすべてのクリニック', '5万院 × 年12万円 ＝ <b>60億円</b>', 'blue') +
        frm('fs', 96, 'SAM · 紙を使い、連携できるシステムを使用', '1.2万院 × 12万円 ＝ <b>14.4億円</b>', 'purple') +
        frm('fo', 172, 'SOM · 3年で取れる分', '1.2万院の5% ＝ 600院 → 年<b>7,200万円</b>', 'green') +
        I(P + 'top', 380, 256, '<div class="stb-h">トップダウン ✗</div><div class="stb-txt stb-strike">「医療ITは巨大。1%取ればいい」</div>',
          { w: 195, cls: 'card red hidden' }) +
        I(P + 'bot', 585, 256, '<div class="stb-h">ボトムアップ ✓</div><div class="stb-txt">顧客数 × 価格 × シェア：どの数字も確かめられる</div>',
          { w: 195, cls: 'card green hidden' }) +
        I(P + 'chk', 380, 364, '確認：600 ÷ 36か月 ≈ <b>月17院の新規</b>', { w: 400, cls: 'stb-note hidden' }) +
        moral(P + 'moral', '市場は顧客数 × 価格から積み上げよう'),
      when: { tam: 1, sam: 2, som: 3, plan: 4, ft: 1, fs: 2, fo: 3, top: 5, bot: 6, chk: 7, moral: 8 },
      steps: [
        { l: ['h1', 'p1'], say: '投資家は聞きます。<b>市場は十分に大きいか？</b> アヤは顧客から積み上げた3つの円で答えます。' },
        { l: ['h2', 't1'], say: 'TAM（獲得可能な最大市場）：問診票を受け取るすべてのクリニック。<b>5万院 × 年12万円</b> ＝ 60億円。', w: 3800 },
        { l: ['h3', 's1', 's2'], say: 'SAM（対象にできる市場）：今すぐ対応できるクリニック。まだ紙を使い、連携できるシステムを使っています。<b>1.2万院</b> ＝ 14.4億円。', w: 4000 },
        { l: ['h4', 'o1'], say: 'SOM（獲得できる市場）：3年で取れる分。SAMの<b>5%</b>のシェア ＝ 600院 ＝ 年7,200万円。', w: 3800 },
        { l: ['o2'], say: 'SOMこそ<b>計画に使う</b>数字です。採用、営業目標、調達額がこれで決まります。' },
        { l: ['d1', 'd2'], say: '<b>トップダウン</b>の罠：「医療ITは巨大、1%取ればいい」。その1%の根拠は誰にも確かめられません。' },
        { l: ['b1', 'b2'], say: '<b>ボトムアップ</b>：数 × 価格 × シェア。どの数字もリストや電話1本で確かめられます。' },
        { l: ['c1'], say: '確認：36か月で600院は、およそ<b>月17院の新規</b>です。彼女の営業チームにできるでしょうか？' },
        { say: '市場は大きなレポートからではなく、<b>顧客数 × 価格</b>から見積もりましょう。' }
      ],
      draw: function (a, k) {
        var hot = ['', 'tam', 'sam', 'som', 'som'][k] || '';
        ['tam', 'sam', 'som'].forEach(function (r) { cls(a, P + r, 'stb-hot', r === hot); });
        if (k === 1) a.flash(P + 'ft'); if (k === 2) a.flash(P + 'fs'); if (k === 3) a.flash(P + 'fo'); if (k === 4) a.flash(P + 'plan');
        if (k === 5) a.flash(P + 'top'); if (k === 6) a.flash(P + 'bot'); if (k === 7) a.flash(P + 'chk');
      }
    });
  })();

  /* ======================= 4. The Minimum Viable Product ======================= */
  (function () {
    var P = 'stb-mv-';
    var FULL_W = 26, MVP_W = 2, LOOPS = FULL_W / MVP_W, TRIED = 3, PAID = 2;
    if (LOOPS !== 13 || PAID > TRIED) throw new Error('sb-mvp: data drifted');
    var blocks = '';
    for (var i = 0; i < LOOPS; i++) blocks += '<i></i>';
    var bar = function (id, label, w, val, t) {
      return '<div class="stb-brow" id="' + P + id + '"><span>' + label + '</span><div class="stb-track"><i class="stb-fill ' + t + '" style="width:' +
        Math.round(w / FULL_W * 100) + '%"></i></div><b>' + val + '</b></div>';
    };
    var type = function (id, y, head, text) {
      return I(P + id, 400, y, '<div class="stb-h">' + head + '</div><div class="stb-txt">' + text + '</div>', { w: 380, cls: 'card gray hidden' });
    };
    lesson({
      p: P, id: 'sb-mvp', title: 'MVP（実用最小限の製品）', pillar: 'MVP',
      tag: 'MVPは、いちばんリスクの高い仮定を確かめる<b>最小の実験</b>です。完成品の小型版ではありません。',
      notes: [
        ['h1', '# MVP（実用最小限の製品）'],
        ['p1', 'まず大きく作る ＝ 学べるまで何か月もかかる'],
        ['', ''],
        ['h2', '# いちばんリスクの高い仮定を見つける'],
        ['r1', '- それが間違いなら、ほかは何も意味がない'],
        ['', ''],
        ['h3', '# MVP ＝ それを確かめる最小のテスト'],
        ['m1', '- 小さな製品ではなく、実験'],
        ['t1', '- ランディングページ：クリックされるか？'],
        ['t2', '- コンシェルジュ：サービスを手作業で提供'],
        ['t3', '- オズの魔法使い：自動に見えて、人がやる'],
        ['', ''],
        ['h4', '# 作る → 測る → 学ぶ'],
        ['b1', '- 短いループは1回の長い開発に勝つ'],
        ['b2', '- 行動を測る：登録、支払い']
      ],
      html:
        svg(wire(P + 'w1', 'M 152 197 L 246 197') + wire(P + 'w2', 'M 300 222 L 252 262') + wire(P + 'w3', 'M 148 262 L 100 222')) +
        I(P + 'time', 20, 20, '<div class="stb-h">最初の学びまでの時間</div>' + bar('bf', '完成品', FULL_W, '26週', 'red') +
          bar('bm', 'MVPテスト', MVP_W, '2週', 'green') + '<div class="stb-blocks" id="' + P + 'blk"><span>26週でできるテスト：<b>13</b></span>' +
          '<div>' + blocks + '</div></div>', { w: 360, cls: 'card gray hidden' }) +
        I(P + 'nb', 42, 178, '作る', { w: 110, cls: 'stb-node blue hidden' }) +
        I(P + 'nm', 248, 178, '測る', { w: 110, cls: 'stb-node amber hidden' }) +
        I(P + 'nl', 145, 264, '学ぶ', { w: 110, cls: 'stb-node purple hidden' }) +
        I(P + 'res', 20, 326, '<div class="stb-h">コンシェルジュテストの結果</div><div class="stb-txt">3院が試し、<b>2院が1か月分1万円を支払い</b> → 続ける</div>',
          { w: 360, cls: 'card green hidden' }) +
        I(P + 'risk', 400, 20, '<div class="stb-h">いちばんリスクの高い仮定</div><div class="stb-txt">クリニックは問診票の打ち直しをやめるために<b>お金を払う</b>。</div>',
          { w: 380, cls: 'card red hidden' }) +
        I(P + 'def', 400, 104, 'MVP ＝ その仮定を確かめる最小のテスト', { w: 380, cls: 'stb-note hidden' }) +
        type('t1', 146, '1 · ランディングページ', 'ページと「デモを予約」ボタン。クリックした人を数える。') +
        type('t2', 226, '2 · コンシェルジュ', 'アヤが3院の問診票を自分で入力。コードはゼロ。') +
        type('t3', 306, '3 · オズの魔法使い', '写真をアップロードするとデータが返る。裏では人が入力。') +
        moral(P + 'moral', 'いちばんリスクの高い仮定を、できるだけ安く先に確かめよう'),
      when: { time: 0, bf: 0, bm: 2, blk: 6, risk: 1, def: 2, t1: 3, t2: 4, t3: 5, nb: 6, nm: 6, nl: 6, w1: 6, w2: 6, w3: 6, res: 7, moral: 8 },
      steps: [
        { l: ['h1', 'p1'], say: 'アヤの最初の計画：問診票アプリを完成まで作ること。1つのクリニックが試すまでに6か月、<b>26週</b>かかります。' },
        { l: ['h2', 'r1'], say: '1つの仮定がすべてを沈めかねません。<b>クリニックはお金を払う</b>、問診票の打ち直しをやめるために。これがいちばんリスクの高い仮定です。' },
        { l: ['h3', 'm1'], say: 'MVPはその仮定を確かめる<b>最小のテスト</b>です。小さな製品ではなく実験です。このテストは2週間です。' },
        { l: ['t1'], say: '<b>ランディングページ</b>：サービスを説明し、「デモを予約」ボタンを置き、クリック数を数えます。1日で作れます。' },
        { l: ['t2'], say: '<b>コンシェルジュ</b>：アヤが3院の問診票を自分で入力します。コードなしで、仕事の細部まで学べます。' },
        { l: ['t3'], say: '<b>オズの魔法使い</b>：写真をアップロードすると入力済みのデータが返ります。自動に見えますが、作業しているのは人です。', w: 3800 },
        { l: ['h4', 'b1'], say: 'テスト1回が1ループ：<b>作る、測る、学ぶ</b>。2週間のテストなら、大きな開発1回分の時間で13ループ回せます。', w: 3800 },
        { l: ['b2'], say: 'コンシェルジュテストのあと、<b>3院のうち2院</b>が1か月分の1万円を払いました。いちばんリスクの高い仮定は生き残りました。' },
        { say: '<b>いちばんリスクの高い仮定</b>を、できるだけ安く先に確かめましょう。' }
      ],
      draw: function (a, k) {
        var on = k === 6 || k === 7;
        a.rm(P + 'w1 ' + P + 'w2 ' + P + 'w3', 'drawn'); if (k >= 6) a.add(P + 'w1 ' + P + 'w2 ' + P + 'w3', 'drawn');
        ['t1', 't2', 't3'].forEach(function (t, j) { tone(a, P + t, k === j + 3 ? 'blue' : 'gray'); });
        cls(a, P + 'nm', 'stb-hot', k === 7);
        if (k === 6 && !a.instant) {
          a.later(500, function () { a.send(P + 'nb', P + 'nm', 'テスト'); });
          a.later(1400, function () { a.send(P + 'nm', P + 'nl', 'データ'); });
          a.later(2300, function () { a.send(P + 'nl', P + 'nb', '気づき'); });
        }
        if (on) a.flash(k === 6 ? P + 'blk' : P + 'res');
        if (k === 1) a.flash(P + 'risk'); if (k === 2) a.flash(P + 'bm');
      }
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'sb-problem-first': {
      facts: [
        ['課題と解決策のフィット', 'ある人たちが課題を持ち、自分のアイデアがそれを消すという証拠がある状態'],
        ['頻度 × 痛み', '簡単な点数：毎日起きる痛い課題は、まれで軽い課題に勝つ'],
        ['回避策', '今あなたなしで人々がしていること：スプレッドシート、追加の人手、コピー＆ペースト。痛みが本物だという証拠'],
        ['課題文', '[誰]が[何をするの]に苦労している。なぜなら[理由]で、[どれだけ]のコストがかかる']
      ],
      pitfalls: [
        '技術（「AIを使う」）から始めて、後から課題を探すこと。',
        '友人にアイデアが良いか聞くこと。正直ではなく、優しく答えてくれます。',
        '誰もが同意するけれど、時間もお金も使っていない課題を選ぶこと。'
      ],
      uses: [
        'スタートアップのアイデア審査やアクセラレーターの応募は、課題のスライドから始まります。',
        '大企業でも、新規事業チームが同じ点数で最初に試すアイデアを選びます。'
      ],
      interview: [
        { q: '課題が解く価値のあるものだと、どう分かりますか？', a: '頻繁に起き、痛く、人々がすでに回避策に時間やお金を使っていることです。頻度 × 痛みで採点し、その証拠を探します。' }
      ]
    },
    'sb-customer-segments': {
      facts: [
        ['セグメント', '同じ仕事、同じ痛みを持ち、まとめて届けられる集団'],
        ['アーリーアダプター', '課題を持ち、気づいていて、解決を試したことがあり、多少の予算がある人'],
        ['橋頭堡（ビーチヘッド）', '次に進む前に、完全に勝ちにいく最初の小さなセグメント'],
        ['ユーザー／決定者／支払者', 'B2Bではこれらが別の人であることが多く、それぞれに違うメッセージが必要']
      ],
      pitfalls: [
        '業界全体や「みんな」をターゲットと呼び、誰にも合うメッセージがなくなること。',
        'ユーザーにだけ売り込み、予算を承認する人を忘れること。',
        '実際の会話ではなく想像でペルソナを書くこと。'
      ],
      uses: [
        '最初に試す展示会、ニュースレター、コミュニティを選ぶ。',
        '院長とスタッフに、それぞれ別の言葉で語る営業メッセージを書く。'
      ],
      interview: [
        { q: 'アーリーアダプターとは誰で、なぜ大切なのですか？', a: '課題を感じ、気づいていて、解決を試した人です。未完成のプロダクトを許し、スタートアップに必要な正直な意見をくれます。' }
      ]
    },
    'sb-market-size': {
      facts: [
        ['TAM', '獲得可能な最大市場（Total Addressable Market）：課題を持つ全顧客 × 価格'],
        ['SAM', '対象にできる市場（Serviceable Available Market）：今のプロダクトとチャネルで届く部分'],
        ['SOM', '獲得できる市場（Serviceable Obtainable Market）：数年で現実的に取れるシェア'],
        ['ボトムアップの見積もり', '顧客数 × 価格 × シェア。どの数字も確かめられる']
      ],
      pitfalls: [
        '巨大なレポートの数字を1つ引用し、「たった1%」を取ると言うこと。',
        '同じ計算の中で年額と月額を混ぜること。',
        'SOMが営業チームの毎月の実力に合っている必要があるのを忘れること。'
      ],
      uses: [
        'ピッチ資料の市場スライドと、売上計画の土台。',
        '2つのセグメントのどちらかを選ぶ。届くSOMが大きいほうが勝つことが多い。'
      ],
      interview: [
        { q: '投資家がボトムアップの市場規模を好むのはなぜですか？', a: '顧客数、価格、シェアのどの数字も確かめられるので、創業者がレポートではなく顧客を理解していることが分かるからです。' }
      ]
    },
    'sb-mvp': {
      facts: [
        ['MVP', '実用最小限の製品（Minimum Viable Product）：実際の人で重要な仮定を確かめる最小のもの'],
        ['いちばんリスクの高い仮定', 'それが間違いなら、計画の残りが無意味になる思い込み'],
        ['コンシェルジュMVP', '少数の顧客に、サービスを手作業で届ける'],
        ['オズの魔法使いMVP', '顧客には自動に見えるが、裏では人が作業している'],
        ['作る・測る・学ぶ', '『リーン・スタートアップ』（エリック・リース、2011年）のループ：試して学ぶ短いサイクル']
      ],
      pitfalls: [
        '「最小」のはずの製品に、まだ6か月かかること。',
        '行動（登録、支払い）ではなく、意見（「使いますか？」）を測ること。',
        '進んでいる気がするので、簡単な仮定から確かめること。'
      ],
      uses: [
        'コードを書く前のランディングページと予約注文。',
        'サービスを自動化する前に、少数の顧客と手作業で試す。'
      ],
      interview: [
        { q: 'ソフトウェアではないMVPの例を挙げてください。', a: 'コンシェルジュテストです。3人の顧客にサービスを手作業で届け、お金を払うか見ます。実際の業務の流れが分かり、コードなしで支払い意欲を確かめられます。' }
      ]
    }
  });
})();
