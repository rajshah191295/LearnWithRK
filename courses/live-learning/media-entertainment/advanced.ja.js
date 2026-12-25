/* Media & Entertainment track: Advanced lessons (level 'adv').
 * Risks, regulation, digital and AI: piracy and forensic watermarks, programmatic ads with consent and
 * privacy rules, and AI recommendations with generative-AI risk controls.
 * The right-hand panel is a NOTES panel; steps find their lines by fixed key with N.at('key').
 * Every step paints its full end state; every number on stage comes from the fixed data below, with checks
 * that throw if it drifts. People, companies and figures are fictional examples.
 * CSS: core.css (shared kit classes mde-) and advanced.css (this level's ids mda-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  /* ---------- kit (the same block opens every level file) ---------- */
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var f = function (s) { var v = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return v[+k + 1]; }); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var num = function (v, d) { var s = (d ? v.toFixed(d) : String(Math.round(v))); return s.replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (html) { return '<div class="mde-li">' + html + '</div>'; };
  var moral = function (id, text) { return I(id, 0, 404, '<span>' + text + '</span>', { w: 800, cls: 'moral mde-moral hidden' }); };
  var side = function (id) { return I(id, 506, 30, '', { w: 274, cls: 'card gray mde-side hidden' }); };
  /* notes panel: rows of [key, text]; N.code for the panel, N.at('k1', 'k2') -> [line indexes] */
  var notes = function (name, rows) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (i < 0) throw new Error('media-entertainment ' + name + ': notes key not found: ' + arguments[k]);
          out.push(i);
        }
        return out;
      }
    };
  };
  /* show exactly the ids in `on` (space separated) among `all` */
  var paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.trim()) a.show(on.trim());
  };
  /* draw exactly the wires in `on` among `all` */
  var wires = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.draw(k); else a.rm(k, 'drawn'); });
  };
  /* add class c to exactly the ids in `on` among `all` */
  var mark = function (a, all, on, c) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.add(k, c); else a.rm(k, c); });
  };
  /* one step: o = { k: [notes keys], say, h: side heading, li: [side lines], on: 'ids', w: 'wire ids', pre(a), fx(a), wait } */
  var scene = function (N, ALL, WALL, sid) {
    return function (o) {
      return {
        line: N.at.apply(null, o.k), say: o.say, wait: o.wait || 3800,
        run: function (a) {
          if (o.pre) o.pre(a);
          a.text(sid, hd(o.h) + o.li.map(li).join(''));
          paint(a, ALL, sid + ' ' + (o.on || ''));
          if (WALL.length) wires(a, WALL, o.w || '');
          if (o.fx) o.fx(a);
        }
      };
    };
  };

  var S = [];

  /* ======================= 1. Piracy, leaks and forensic watermarks ======================= */
  /* screener copies sent before release: [partner, watermark id, tone] (all fictional) */
  var PC = [['吹き替えスタジオ', 'W-1', 'blue'], ['字幕制作会社', 'W-2', 'blue'], ['海外ライセンシー', 'W-3', 'blue'], ['プレス試写', 'W-4', 'blue']];
  var PC_LEAK = 2;                                   /* the leaked file decodes to W-3 */
  /* thousand views of pirate copies per hour if nothing is done */
  var PH = [2, 6, 12, 20, 30, 40, 48, 56, 60, 64, 64, 68];
  var PH_MIRROR = 25;                                /* % of views that survive on mirror sites after a takedown */
  var phTotal = function (hour) { return sum(PH.map(function (v, k) { return k < hour ? v : v * PH_MIRROR / 100; })); };
  var PH_NONE = phTotal(PH.length), PH_MAN = phTotal(6), PH_AUTO = phTotal(1);
  var PH_CONV = 10, PH_PRICE = 400;                  /* own assumption: % of pirate views that were lost sales, ¥ per sale */
  var PH_SAVED = (PH_NONE - PH_AUTO) * 1000 * PH_CONV / 100 * PH_PRICE;
  if (PH_NONE !== 470 || PH_MAN !== 200 || PH_AUTO !== 119 || PH_SAVED !== 14040000 || PC[PC_LEAK][1] !== 'W-3') throw new Error('me-piracy: data');
  var pr = notes('me-piracy', [
    ['h1', '# 第1話が2日前に流出'],
    ['p1', '試写用コピーを4社に送付'],
    ['p2', '各コピーに見えない透かしが入っている'],
    ['p3', '流出ファイルの透かしはW-3 → 海外ライセンシー'],
    ['b1', ''],
    ['h2', '# 海賊版の視聴数（千回）'],
    ['v1', f('対策なし：12時間で{0}k', PH_NONE)],
    ['v2', f('6時間後に削除：{0}k', PH_MAN)],
    ['v3', f('1時間後に自動削除：{0}k', PH_AUTO)],
    ['v4', f('削除後もミラーサイトに視聴の{0}%が残る', PH_MIRROR)],
    ['b2', ''],
    ['h3', '# 多層防御'],
    ['d1', 'DRM・透かし・アクセス管理・監視・法的措置'],
    ['take', '→ 最初の数時間のスピードが最も重要']
  ]);
  var PC_B = ids('mda-pr-c', 4), PH_B = ids('mda-pr-h', 12), PD = ['DRM', '透かし', 'アクセス管理', '監視', '法的措置'], PD_B = ids('mda-pr-d', 5);
  var PR_ALL = PC_B.concat(PH_B, PD_B, ['mda-pr-src', 'mda-pr-leak', 'mda-pr-dec', 'mda-pr-ax', 'mda-pr-tot', 'mda-pr-side', 'mda-pr-moral']);
  var PR_W = ids('mda-pr-w', 4).concat(['mda-pr-wl']);
  var PH_X = 30, PH_BASE = 330, PH_PX = 1.6;
  /* mode: 0 none, else hour of takedown */
  var phPaint = function (a, hour) {
    PH.forEach(function (v, k) {
      var h = Math.round((hour && k >= hour ? v * PH_MIRROR / 100 : v) * PH_PX);
      a.css('mda-pr-h' + k, 'height', Math.max(3, h) + 'px');
      a.css('mda-pr-h' + k, 'top', (PH_BASE - Math.max(3, h)) + 'px');
      tone(a, 'mda-pr-h' + k, hour && k >= hour ? 'gray' : 'red');
    });
    var t = hour === 6 ? PH_MAN : hour === 1 ? PH_AUTO : PH_NONE;
    a.text('mda-pr-tot', hour ? f('{0}時間後に削除 → 視聴<b>{1}k</b>回（対策なしは{2}k）', hour, t, PH_NONE) : f('対策なし → 12時間で視聴<b>{0}k</b>回', PH_NONE));
  };
  var PR_CH = PH_B.join(' ') + ' mda-pr-ax mda-pr-tot';
  var PR_TOP = 'mda-pr-src ' + PC_B.join(' ');
  var prStep = scene(pr, PR_ALL, PR_W, 'mda-pr-side');
  var prMark = function (a, leak) { PC_B.forEach(function (id, k) { tone(a, id, leak && k === PC_LEAK ? 'red' : PC[k][2]); }); };
  S.push({
    level: 'adv', id: 'me-piracy', title: '海賊版・流出・フォレンジック透かし', pillar: 'リスク', file: 'piracy.md',
    tag: '流出したエピソードは1時間ごとに広がります。<b>透かし</b>で流出元を特定し、<b>素早い削除</b>で被害を抑えます。',
    code: pr.code,
    html:
      svg(PC.map(function (r, k) { return wire('mda-pr-w' + k, 'M 80 58 L ' + (16 + k * 120 + 54) + ' 94', {}); }).join('') +
        wire('mda-pr-wl', 'M ' + (16 + PC_LEAK * 120 + 54) + ' 94 L 390 58', {})) +
      I('mda-pr-src', 0, 10, '<b>マスター・第1話</b><small>金曜日に配信開始</small>', { w: 160, h: 48, cls: 'mde-box purple hidden' }) +
      PC.map(function (r, k) { return I('mda-pr-c' + k, 16 + k * 120, 94, '<b>' + r[0] + '</b><small>' + r[1] + '</small>', { w: 108, h: 52, cls: 'mde-box blue hidden' }); }).join('') +
      I('mda-pr-leak', 300, 10, '<b>海賊版サイト</b><small>水曜日にファイルが出現</small>', { w: 180, h: 48, cls: 'mde-box red hidden' }) +
      I('mda-pr-dec', 230, 160, '透かしの解析結果：<b>W-3</b>', { w: 250, cls: 'mde-tag red hidden' }) +
      PH.map(function (v, k) { return I('mda-pr-h' + k, PH_X + k * 36, PH_BASE - 10, '', { w: 28, h: 10, cls: 'mde-bar mde-vbar red hidden' }); }).join('') +
      I('mda-pr-ax', PH_X - 6, PH_BASE, '', { w: 440, h: 2, cls: 'mde-axis hidden' }) +
      I('mda-pr-tot', 0, 344, '', { w: 486, cls: 'mde-tag amber hidden' }) +
      PD.map(function (d, k) { return I('mda-pr-d' + k, k * 98, 176, d, { w: 92, cls: 'mde-tag green hidden' }); }).join('') +
      side('mda-pr-side') +
      moral('mda-pr-moral', '流出元を突き止め、1時間以内に動き、穴をふさぐ'),
    steps: [
      prStep({ k: ['h1', 'p1'], say: '配信前に、Kumo Mediaは第1話の<b>試写用コピー</b>を早く必要とする4社に送ります。吹き替え、字幕、ライセンシー、プレスです。',
        h: '配信前のコピー', li: ['コピーが1つ増えるごとに、流出しうる場所も1つ増えます。', '配信前の流出が最も大きな害になります。正規版がまだ出ていないからです。'],
        on: PR_TOP, w: 'mda-pr-w0 mda-pr-w1 mda-pr-w2 mda-pr-w3', pre: function (a) { prMark(a, false); }, wait: 3800 }),
      prStep({ k: ['p2'], say: '各コピーには異なる見えない<b>フォレンジック透かし</b>が入っています。映像に隠したコードで、多くの場合、画面録画や再エンコードの後も残ります。',
        h: 'フォレンジック透かし', li: ['目に見えるロゴではなく、視聴者には見えません。', 'ストリーミングでは、セッション透かしで視聴者ごとのコピーにも印を付けられます。'],
        on: PR_TOP, w: 'mda-pr-w0 mda-pr-w1 mda-pr-w2 mda-pr-w3', pre: function (a) { prMark(a, false); }, fx: function (a) { a.flash(PC_B.join(' ')); } }),
      prStep({ k: ['p3'], say: '水曜日、エピソードが海賊版サイトに現れます。セキュリティチームがファイルを解析すると、透かしは<b>W-3</b>、海外ライセンシーのコピーでした。',
        h: '流出元の追跡', li: ['ライセンシーは契約のセキュリティ条項に従って調査しなければなりません。', '透かしの証拠が、法的措置や契約上の対応を支えます。'],
        on: PR_TOP + ' mda-pr-leak mda-pr-dec', w: PR_W.join(' '), pre: function (a) { prMark(a, true); }, fx: function (a) { a.flash('mda-pr-dec'); } }),
      prStep({ k: ['h2', 'v1'], say: f('その間にも視聴数は毎時間増えます。<b>対策なし</b>だと、海賊版は12時間で<b>{0}k回</b>視聴されます。', PH_NONE),
        h: '1時間ごとに拡散', li: ['リンクは掲示板、チャットグループ、ミラーサイトにコピーされます。', 'ファイルが長く残るほど、コピーが増えます。'],
        on: PR_TOP + ' mda-pr-leak ' + PR_CH, w: '', pre: function (a) { prMark(a, true); phPaint(a, 0); } }),
      prStep({ k: ['v2', 'v4'], say: f('6時間後に手作業で<b>削除要請</b>を出すと本体のファイルは消えますが、ミラーサイトに視聴の約{0}%が残ります。合計：<b>{1}k</b>。', PH_MIRROR, PH_MAN),
        h: '削除要請', li: ['サイトやそのホスティング会社に、コピーの削除を求める通知です。', '多くのサイトは応じますが、無視するサイトもあるため、検索エンジンやアプリストアにも依頼します。'],
        on: PR_TOP + ' mda-pr-leak ' + PR_CH, pre: function (a) { prMark(a, true); phPaint(a, 6); } }),
      prStep({ k: ['v3'], say: f('<b>自動検知</b>（24時間サイトを巡回するフィンガープリント照合）なら、削除要請は1時間後に出ます。視聴は<b>{0}k</b>回です。', PH_AUTO),
        h: '自動監視', li: ['<b>フィンガープリント</b>は、コピーを見つけるための映像のコンパクトな特徴量です。', '透かし＝誰が流出させたか。フィンガープリント＝コピーがどこにあるか。'],
        on: PR_TOP + ' mda-pr-leak ' + PR_CH, pre: function (a) { prMark(a, true); phPaint(a, 1); }, fx: function (a) { a.flash('mda-pr-tot'); } }),
      prStep({ k: ['v1', 'v3'], say: f('Kumo独自の試算：海賊版視聴の{0}%が¥{1}の販売機会の損失だったとすると、何もしない場合に比べ、1時間で対応したことで約<b>¥{2}</b>を守れました。', PH_CONV, PH_PRICE, num(PH_SAVED)),
        h: '金額で示す', li: [f('({0}k − {1}k) × {2}% × ¥{3} = ¥{4}.', PH_NONE, PH_AUTO, PH_CONV, PH_PRICE, num(PH_SAVED)), '海賊版の視聴者が全員お金を払ったわけではありません。前提をはっきり示しましょう。'],
        on: PR_TOP + ' mda-pr-leak ' + PR_CH, pre: function (a) { prMark(a, true); phPaint(a, 1); } }),
      prStep({ k: ['h3', 'd1'], say: '1つの対策だけでは足りません。スタジオは<b>何層もの対策</b>を組み合わせます。DRM、透かし、試写用コピーの厳格な管理、監視、法的措置です。',
        h: '多層防御', li: ['配信前のコピーを減らし、期限付きの安全な試写リンクと監査ログを使います。', '速く、合法で、見つけやすい正規配信も海賊版を減らします。'],
        on: PR_TOP + ' mda-pr-leak ' + PD_B.join(' ') + ' ' + PR_CH, pre: function (a) { prMark(a, true); phPaint(a, 1); } }),
      prStep({ k: ['take'], say: '教訓：<b>どこから流出したか</b>を知り、<b>最初の1時間</b>で動き、流出を許したプロセスを直すことです。',
        h: 'まとめ', li: ['透かし → 流出元。フィンガープリント → コピー。削除 → スピード。', '事故の後は、パートナーのセキュリティ条項を厳しくします。'],
        on: PR_TOP + ' mda-pr-leak mda-pr-moral ' + PD_B.join(' ') + ' ' + PR_CH, pre: function (a) { prMark(a, true); phPaint(a, 1); }, wait: 4000 })
    ]
  });

  /* ======================= 2. Programmatic ads, consent and privacy ======================= */
  var DSP = ['買い手A', '買い手B', '買い手C'];
  var BID_ID = [2400, 2100, 1800], BID_CTX = [1100, 900, 700];   /* CPM bids ¥: with consent (audience data) / contextual only */
  var AD_CONS = 60, AD_FLOOR = 800, AD_FLOOR2 = 1200;            /* consent rate %, floor prices ¥ CPM */
  var win = function (bids, floor) { var m = Math.max.apply(null, bids); return m >= floor ? m : 0; };
  /* revenue per 1,000 ad requests: consented share × winning CPM ÷ 1,000 + the rest */
  var adRev = function (floor) { return (AD_CONS * 10 * win(BID_ID, floor) + (100 - AD_CONS) * 10 * win(BID_CTX, floor)) / 1000; };
  var AD_R1 = adRev(AD_FLOOR), AD_R2 = adRev(AD_FLOOR2);
  if (win(BID_ID, AD_FLOOR) !== 2400 || win(BID_CTX, AD_FLOOR) !== 1100 || win(BID_CTX, AD_FLOOR2) !== 0 || AD_R1 !== 1880 || AD_R2 !== 1440) throw new Error('me-programmatic-ads: data');
  var pa = notes('me-programmatic-ads', [
    ['h1', '# 1つのCM枠、1つのオークション'],
    ['a1', 'プレーヤー → 広告サーバー → SSPが入札リクエストを送る'],
    ['a2', 'リクエスト：番組、ジャンル、端末、地域（同意があればID）'],
    ['a3', f('入札 ¥{0} / ¥{1} / ¥{2} → 最高額が落札し、その入札額を払う', num(BID_ID[0]), num(BID_ID[1]), num(BID_ID[2]))],
    ['a4', 'インプレッションを記録・フリークエンシーキャップは1日3回'],
    ['b1', ''],
    ['h2', '# 同意がない場合'],
    ['c1', f('コンテキスト入札のみ：¥{0} / ¥{1} / ¥{2}', num(BID_CTX[0]), BID_CTX[1], BID_CTX[2])],
    ['c2', f('同意{0}% → 1,000リクエストあたり¥{1}', AD_CONS, num(AD_R1))],
    ['c3', f('フロア¥{0} → ¥{1}：単価は上がり、販売率は下がる', num(AD_FLOOR2), num(AD_R2))],
    ['b2', ''],
    ['h3', '# プライバシーのルール'],
    ['r1', 'わかりやすく尋ねる・同意を記録する・オプトアウトを守る'],
    ['r2', '日本の個人情報保護法：結び付けられるIDを渡す前に確認'],
    ['take', '→ ファーストパーティデータと文脈が広告を支える']
  ]);
  var PA_BOX = [['view', '視聴者', 'CM枠が始まる', 0, 14, 'green'], ['ssp', '広告サーバー + SSP', '枠を販売', 160, 14, 'purple']];
  var PA_D = ids('mda-pa-d', 3), PA_W = ids('mda-pa-w', 3).concat(['mda-pa-w9']);
  var PA_ALL = ['mda-pa-view', 'mda-pa-ssp', 'mda-pa-req', 'mda-pa-win', 'mda-pa-mix', 'mda-pa-r0', 'mda-pa-r1', 'mda-pa-r2', 'mda-pa-r3', 'mda-pa-side', 'mda-pa-moral'].concat(PA_D);
  var PA_RULE = ['明確な同意、簡単に撤回できる', '個人情報保護法：相手が個人と結び付ける前に同意を確認', '子どものプロフィール：パーソナライズ広告なし', 'センシティブな属性でターゲティングしない'];
  /* bids shown: 0 none, 1 with consent, 2 contextual; floor */
  var paBids = function (a, mode, floor) {
    var B = mode === 2 ? BID_CTX : BID_ID;
    DSP.forEach(function (d, k) {
      var lost = mode && B[k] < floor;
      a.text('mda-pa-d' + k, '<b>' + d + '</b><small>' + (mode ? '¥' + num(B[k]) + (lost ? ' ・フロア未満' : ' CPM') : 'DSP') + '</small>');
      mark(a, ['mda-pa-d' + k], mode && B[k] === win(B, floor) ? 'mda-pa-d' + k : '', 'mde-on');
      mark(a, ['mda-pa-d' + k], lost ? 'mda-pa-d' + k : '', 'mde-dim');
    });
  };
  var paReq = function (a, cons) {
    a.text('mda-pa-req', hd('入札リクエスト') + li('番組：<b>Harbor Lights</b>・ジャンル：ドラマ') + li('端末：テレビ・地域：大阪') +
      li(cons ? 'ユーザーID：<b>a7f3…</b>（同意あり）' : 'ユーザーID：<b>なし</b>（同意なし）'));
    tone(a, 'mda-pa-req', cons ? 'blue' : 'gray');
  };
  var PA_FLOW = 'mda-pa-view mda-pa-ssp mda-pa-req ' + PA_D.join(' ');
  var PA_RULES = 'mda-pa-r0 mda-pa-r1 mda-pa-r2 mda-pa-r3';
  var paStep = scene(pa, PA_ALL, PA_W, 'mda-pa-side');
  S.push({
    level: 'adv', id: 'me-programmatic-ads', title: 'プログラマティック広告・同意・プライバシー', pillar: '規制', file: 'programmatic.md',
    tag: '広告枠は1つずつ<b>一瞬のオークション</b>で売られます。同意によって入札者に見えるデータが決まり、<b>枠の価値</b>も決まります。',
    code: pa.code,
    html:
      svg(DSP.map(function (d, k) { return wire('mda-pa-w' + k, 'M 380 46 L 400 ' + (24 + k * 70), {}); }).join('') + wire('mda-pa-w9', 'M 130 44 L 160 44', {})) +
      PA_BOX.map(function (r) { return I('mda-pa-' + r[0], r[3], r[4], '<b>' + r[1] + '</b><small>' + r[2] + '</small>', { w: r[0] === 'ssp' ? 220 : 130, h: 60, cls: 'mde-box ' + r[5] + ' hidden' }); }).join('') +
      DSP.map(function (d, k) { return I('mda-pa-d' + k, 398, k * 70, '', { w: 92, h: 64, cls: 'mde-box amber hidden' }); }).join('') +
      I('mda-pa-req', 0, 90, '', { w: 380, cls: 'card blue hidden' }) +
      I('mda-pa-win', 0, 234, '', { w: 486, cls: 'mde-tag amber hidden' }) +
      I('mda-pa-mix', 0, 276, '', { w: 486, cls: 'mde-tag purple hidden' }) +
      PA_RULE.map(function (r, k) { return I('mda-pa-r' + k, (k % 2) * 246, 318 + Math.floor(k / 2) * 40, r, { w: 240, cls: 'mde-tag green hidden' }); }).join('') +
      side('mda-pa-side') +
      moral('mda-pa-moral', '同意を尊重し、同意がなくても枠の価値を高める'),
    steps: [
      paStep({ k: ['h1', 'a1'], say: '無料プランの視聴者が<b>CM枠</b>に達します。広告サーバーは<b>SSP</b>（サプライサイド・プラットフォーム）に枠の販売を依頼します。',
        h: 'プログラマティック販売', li: ['<b>プログラマティック</b>＝広告枠をソフトウェアで1つずつ売買すること。', 'プレミアムな枠は、固定価格の直接取引でも売られます。'],
        on: 'mda-pa-view mda-pa-ssp', w: 'mda-pa-w9', pre: function (a) { paBids(a, 0, AD_FLOOR); }, wait: 3600 }),
      paStep({ k: ['a2'], say: 'SSPは買い手のプラットフォーム（<b>DSP</b>）に<b>入札リクエスト</b>を送ります。画面に映っている番組、端末、地域、そして視聴者が同意していればIDです。',
        h: '入札リクエスト', li: ['<b>DSP</b>＝デマンドサイド・プラットフォーム。広告主や代理店が使います。', 'オークション全体は1秒にも満たない時間で終わります。'],
        on: PA_FLOW, w: PA_W.join(' '), pre: function (a) { paReq(a, true); paBids(a, 0, AD_FLOOR); } }),
      paStep({ k: ['a3'], say: f('視聴者層を知る入札者は高く入札します：¥{0}、¥{1}、¥{2} CPM。<b>ファーストプライス</b>方式では、最高額の入札が落札し、入札した額を払います。', num(BID_ID[0]), num(BID_ID[1]), num(BID_ID[2])),
        h: 'オークション', li: ['現在のプログラマティック取引の多くはファーストプライス方式です。', f('<b>フロア価格</b>（ここでは¥{0}）は、売り手が受け入れる最低入札額です。', AD_FLOOR)],
        on: PA_FLOW + ' mda-pa-win', w: PA_W.join(' '), pre: function (a) { paReq(a, true); paBids(a, 1, AD_FLOOR); a.text('mda-pa-win', f('同意あり：落札額<b>¥{0}</b> CPM', num(win(BID_ID, AD_FLOOR)))); }, fx: function (a) { a.flash('mda-pa-d0'); } }),
      paStep({ k: ['a4'], say: '落札した広告が流れ、<b>インプレッション</b>が記録されます。<b>フリークエンシーキャップ</b>により、同じ広告はこの視聴者に1日3回までしか流れません。',
        h: 'オークションの後', li: ['広告主は計測パートナーと配信結果を確認します。', '繰り返しが多すぎると視聴者を困らせ、予算も無駄になります。'],
        on: PA_FLOW + ' mda-pa-win', w: PA_W.join(' '), pre: function (a) { paReq(a, true); paBids(a, 1, AD_FLOOR); a.text('mda-pa-win', f('同意あり：落札額<b>¥{0}</b> CPM', num(win(BID_ID, AD_FLOOR)))); }, fx: function (a) { a.send('mda-pa-d0', 'mda-pa-view', '広告'); } }),
      paStep({ k: ['h2', 'c1'], say: f('別の視聴者はトラッキングを<b>拒否</b>しました。リクエストにIDがないため、買い手は番組とジャンルという<b>文脈</b>だけで入札します。最高入札額：¥{0}。', num(BID_CTX[0])),
        h: 'コンテキスト入札', li: ['文脈にも価値があります。料理番組ならキッチン用品のブランドに合います。', 'ただし、視聴者データがないと入札額は低くなります。'],
        on: PA_FLOW + ' mda-pa-win', w: PA_W.join(' '), pre: function (a) { paReq(a, false); paBids(a, 2, AD_FLOOR); a.text('mda-pa-win', f('同意なし：落札額<b>¥{0}</b> CPM', num(win(BID_CTX, AD_FLOOR)))); } }),
      paStep({ k: ['c2'], say: f('視聴者の{0}%が同意している場合、1,000件の広告リクエストの収益は{0}% × ¥{1} + {2}% × ¥{3}を1,000で割って<b>¥{4}</b>です。', AD_CONS, num(BID_ID[0]), 100 - AD_CONS, num(BID_CTX[0]), num(AD_R1)),
        h: 'ブレンド後のイールド', li: ['<b>イールド</b>＝リクエスト1件（または1,000件）あたりの収益。', '視聴者にとっての価値をはっきり示し、誠実に同意率を上げれば、イールドも上がります。'],
        on: PA_FLOW + ' mda-pa-win mda-pa-mix', w: PA_W.join(' '), pre: function (a) { paReq(a, false); paBids(a, 2, AD_FLOOR); a.text('mda-pa-win', f('同意なし：落札額<b>¥{0}</b> CPM', num(win(BID_CTX, AD_FLOOR)))); a.text('mda-pa-mix', f('フロア¥{0} → 1,000リクエストあたり<b>¥{1}</b>', AD_FLOOR, num(AD_R1))); } }),
      paStep({ k: ['c3'], say: f('営業部門が「単価を守る」ためにフロアを¥{0}に上げます。するとコンテキスト入札はどれも届かず、その枠は<b>売れ残り</b>、イールドは<b>¥{1}</b>に下がります。', num(AD_FLOOR2), num(AD_R2)),
        h: '単価と販売率', li: ['フロアを上げると平均単価は上がりますが、販売率（フィルレート）は下がります。', 'フロアは視聴者層や端末ごとにデータで検証します。'],
        on: PA_FLOW + ' mda-pa-win mda-pa-mix', w: PA_W.join(' '), pre: function (a) { paReq(a, false); paBids(a, 2, AD_FLOOR2); a.text('mda-pa-win', '同意なし：フロアを超える入札なし → <b>売れ残り</b>'); a.text('mda-pa-mix', f('フロア¥{0} → 1,000リクエストあたり<b>¥{1}</b>', num(AD_FLOOR2), num(AD_R2))); }, fx: function (a) { a.flash('mda-pa-mix'); } }),
      paStep({ k: ['h3', 'r1', 'r2'], say: 'こうした仕組みはすべてプライバシー法の影響を受けます。わかりやすく尋ね、同意を記録し、オプトアウトを守ります。日本では<b>個人情報保護法</b>により、相手が個人と結び付けられるIDを渡す前の確認が必要です。',
        h: 'プライバシーのルール', li: ['APPI＝個人情報の保護に関する法律（個人情報保護法）。', 'ルールは国によって違います（たとえばEUのGDPR）。市場ごとに法務と確認しましょう。'],
        on: PA_FLOW + ' mda-pa-mix ' + PA_RULES, w: PA_W.join(' '), pre: function (a) { paReq(a, false); paBids(a, 2, AD_FLOOR2); a.text('mda-pa-mix', f('フロア¥{0} → 1,000リクエストあたり<b>¥{1}</b>', num(AD_FLOOR2), num(AD_R2))); } }),
      paStep({ k: ['take'], say: '配信サービスには強みがあります。ログインした視聴者は同意のうえで<b>ファーストパーティデータ</b>をくれ、番組そのものが<b>文脈</b>になります。どちらも広告の価値を保ちます。',
        h: 'まとめ', li: ['オークション：リクエスト → 入札 → 最高額が落札 → インプレッション。', '同意が入札を変え、フロアは単価と販売率を引き換えにします。'],
        on: PA_FLOW + ' mda-pa-mix mda-pa-moral ' + PA_RULES, w: PA_W.join(' '), pre: function (a) { paReq(a, false); paBids(a, 2, AD_FLOOR); a.text('mda-pa-mix', f('フロア¥{0} → 1,000リクエストあたり<b>¥{1}</b>', AD_FLOOR, num(AD_R1))); }, wait: 4000 })
    ]
  });

  /* ======================= 3. AI recommendations and generative AI risk ======================= */
  var AB_N = 100000, AB_HRS = [18, 20], AB_CH = [50, 45], AB_ARPU = 1200;   /* users per group, hours a month, churn per 1,000 */
  var AB_LOST = AB_CH.map(function (c) { return AB_N * c / 1000; });
  var AB_KEPT = AB_LOST[0] - AB_LOST[1], AB_VAL = AB_KEPT * AB_ARPU;
  if (AB_LOST[0] !== 5000 || AB_LOST[1] !== 4500 || AB_KEPT !== 500 || AB_VAL !== 600000) throw new Error('me-ai-recs: data');
  /* generative AI uses: [label, value 1-3, risk 1-3, tone] */
  var GA = [['字幕の下書き＋人のチェック', 3, 1, 'green'], ['メタデータのタグ付け', 2, 1, 'green'], ['アートワークのバリエーション', 3, 2, 'amber'],
    ['合成音声の吹き替え', 3, 3, 'red'], ['脚本のアイデア', 1, 2, 'amber']];
  var ai = notes('me-ai-recs', [
    ['h1', '# レコメンド'],
    ['r1', 'シグナル：再生、完走、検索、時間帯'],
    ['r2', 'モデルがプロフィールごとに作品を順位付け'],
    ['r3', f('A/Bテスト：1グループ{0}人、1か月', num(AB_N))],
    ['r4', f('視聴時間 {0} → {1}・解約率 {2}% → {3}%', AB_HRS[0], AB_HRS[1], (AB_CH[0] / 10).toFixed(1), (AB_CH[1] / 10).toFixed(1))],
    ['r5', f('継続した会員が{0}人増加 → 月¥{1}', AB_KEPT, num(AB_VAL))],
    ['b1', ''],
    ['h2', '# 生成AI'],
    ['g1', '用途ごとに価値とリスクで配置する'],
    ['g2', '声と肖像には同意と契約が必要'],
    ['g3', '学習データの権利・表示・人によるレビュー'],
    ['take', '→ 実験で検証し、同意で統制する']
  ]);
  var AB_C = ids('mda-ai-g', 2), GA_P = ids('mda-ai-p', 5);
  var AI_ALL = AB_C.concat(GA_P, ['mda-ai-home', 'mda-ai-sig', 'mda-ai-res', 'mda-ai-bias', 'mda-ai-grid', 'mda-ai-gx', 'mda-ai-gy', 'mda-ai-ctl', 'mda-ai-side', 'mda-ai-moral']);
  var GX = 30, GY = 150, GW = 420, GH = 210;           /* value → x, risk → y (high risk at top) */
  var gaPos = function (r, k) { return [GX + (r[1] - 1) * 140 + 7, GY + (3 - r[2]) * 70 + 10]; };
  var abCard = function (a, k, st) {
    var nm = k ? '新モデル' : '現行モデル';
    a.text('mda-ai-g' + k, hd(nm) + '<div class="field"><i>ユーザー</i><b>' + num(AB_N) + '</b></div>' +
      '<div class="field"><i>月の視聴時間</i><b>' + (st >= 1 ? AB_HRS[k] : '?') + '</b></div>' +
      '<div class="field"><i>解約率</i><b>' + (st >= 2 ? (AB_CH[k] / 10).toFixed(1) + '%' : '?') + '</b></div>' +
      '<div class="field"><i>解約数</i><b>' + (st >= 2 ? num(AB_LOST[k]) : '?') + '</b></div>');
  };
  var aiAB = function (a, st) { abCard(a, 0, st); abCard(a, 1, st); };
  var AI_GRID = 'mda-ai-grid mda-ai-gx mda-ai-gy ' + GA_P.join(' ');
  var aiStep = scene(ai, AI_ALL, [], 'mda-ai-side');
  S.push({
    level: 'adv', id: 'me-ai-recs', title: 'AIレコメンドと生成AIのリスク', pillar: 'AI', file: 'ai.md',
    tag: '人が何を見るかの多くはレコメンドで決まります。<b>A/Bテストで効果を証明</b>しましょう。生成AIも役立ちますが、<b>同意と権利</b>が先です。',
    code: ai.code,
    html:
      I('mda-ai-home', 0, 10, '<b>ホーム画面</b><small>プロフィールごとに並べた列</small>', { w: 230, h: 54, cls: 'mde-box purple hidden' }) +
      I('mda-ai-sig', 250, 10, '<b>シグナル</b><small>再生・完走・検索・時間</small>', { w: 236, h: 54, cls: 'mde-box gray hidden' }) +
      AB_C.map(function (id, k) { return I(id, k * 246, 80, '', { w: 236, cls: 'card mdc-sv-card ' + (k ? 'green' : 'gray') + ' hidden' }); }).join('') +
      I('mda-ai-res', 0, 250, '', { w: 486, cls: 'mde-tag green hidden' }) +
      I('mda-ai-bias', 0, 304, '<b>人気バイアス</b>に注意：誰にでも同じヒット作が出て、ロングテールが表示されない', { w: 486, cls: 'mde-tag amber hidden' }) +
      I('mda-ai-grid', GX, GY, '', { w: GW, h: GH, cls: 'mda-ai-grid hidden' }) +
      I('mda-ai-gx', GX, GY + GH + 4, '価値 →', { w: GW, cls: 'mde-tick hidden' }) +
      I('mda-ai-gy', 0, GY - 22, '↑ リスク', { w: 80, cls: 'mde-tick hidden' }) +
      GA.map(function (r, k) { var p = gaPos(r, k); return I('mda-ai-p' + k, p[0], p[1], r[0], { w: 126, cls: 'mde-tag ' + r[3] + ' hidden' }); }).join('') +
      I('mda-ai-ctl', 0, 80, '', { w: 486, cls: 'card amber hidden' }) +
      side('mda-ai-side') +
      moral('mda-ai-moral', 'AIは実験で証明し、同意がある場合だけ使う'),
    steps: [
      aiStep({ k: ['h1', 'r1'], say: '配信サービスでは、視聴の多くが<b>ホーム画面</b>から始まり、その列はすべてレコメンドモデルが順位を付けています。',
        h: 'レコメンドが重要な理由', li: ['少し眺めて気になる作品がなければ、視聴者は離れてしまいます。', '良いモデルは新作のヒットだけでなく、カタログ全体から作品を見つけ出します。'],
        on: 'mda-ai-home', pre: function (a) { aiAB(a, 0); }, wait: 3600 }),
      aiStep({ k: ['r1', 'r2'], say: 'モデルは<b>シグナル</b>から学びます。各プロフィールが何を再生し、最後まで見て、検索したか、そしてそれがいつかです。そのうえでプロフィールごとに作品を順位付けします。',
        h: 'シグナル', li: ['<b>完走</b>はクリックより多くを語ります。シリーズを見終えるのは強い関心の表れです。', 'アートワークや列の並び順もパーソナライズされます。'],
        on: 'mda-ai-home mda-ai-sig', pre: function (a) { aiAB(a, 0); } }),
      aiStep({ k: ['r3'], say: f('データサイエンティストが新しいモデルを作りました。本当に良いのでしょうか。<b>A/Bテスト</b>を行います。ランダムに選んだ{0}人が現行モデルを、別の{0}人が新モデルを見ます。', num(AB_N)),
        h: 'A/Bテスト', li: ['ランダムなグループ：意図した違いはモデルだけです。', '成功の指標はテスト開始前に決めておきます。'],
        on: 'mda-ai-home mda-ai-sig ' + AB_C.join(' '), pre: function (a) { aiAB(a, 0); } }),
      aiStep({ k: ['r4'], say: f('1か月後、1人あたりの月の視聴時間は{0}時間から<b>{1}時間</b>に増えました。良い結果ですが、視聴時間だけが目的ではありません。', AB_HRS[0], AB_HRS[1]),
        h: 'エンゲージメント', li: ['誰も見ていない自動再生のように、悪い理由で視聴時間が増えることもあります。', '<b>ガードレール指標</b>を使います：苦情、子どもの視聴、カタログの多様性。'],
        on: 'mda-ai-home mda-ai-sig ' + AB_C.join(' '), pre: function (a) { aiAB(a, 1); } }),
      aiStep({ k: ['r4', 'r5'], say: f('解約率は{0}%から{1}%に下がりました。{3}人あたり解約が<b>{2}件減り</b>、ARPU ¥{5}で月<b>¥{4}</b>の価値です。', (AB_CH[0] / 10).toFixed(1), (AB_CH[1] / 10).toFixed(1), AB_KEPT, num(AB_N), num(AB_VAL), num(AB_ARPU)),
        h: 'ビジネスの成果', li: ['展開する前に、差がランダムなばらつきより大きいか確認します。', '利益を生むのは継続率です。毎月積み重なっていきます。'],
        on: 'mda-ai-home mda-ai-sig mda-ai-res ' + AB_C.join(' '), pre: function (a) { aiAB(a, 2); a.text('mda-ai-res', f('{0} − {1} = 継続会員<b>{2}</b>人 × ¥{3} = 月<b>¥{4}</b>', num(AB_LOST[0]), num(AB_LOST[1]), AB_KEPT, num(AB_ARPU), num(AB_VAL))); }, fx: function (a) { a.flash('mda-ai-res'); } }),
      aiStep({ k: ['r2', 'r5'], say: 'レコメンドにもリスクがあります。<b>人気バイアス</b>は同じ少数のヒット作ばかりを押し出し、狭いフィードは時間とともに視聴者を飽きさせます。',
        h: '責任あるランキング', li: ['多様な作品や新作を意図的に混ぜます。', '子どものプロフィールでは、レコメンドできる内容をより厳しく制限します。'],
        on: 'mda-ai-home mda-ai-sig mda-ai-res mda-ai-bias ' + AB_C.join(' '), pre: function (a) { aiAB(a, 2); a.text('mda-ai-res', f('{0} − {1} = 継続会員<b>{2}</b>人 × ¥{3} = 月<b>¥{4}</b>', num(AB_LOST[0]), num(AB_LOST[1]), AB_KEPT, num(AB_ARPU), num(AB_VAL))); } }),
      aiStep({ k: ['h2', 'g1'], say: '次は<b>生成AI</b>です。Kumoは各アイデアを<b>価値</b>と<b>リスク</b>で配置します。人がチェックする字幕の下書きは、価値が高くリスクが低い用途です。',
        h: 'ユースケース', li: ['低リスク：公開前に人が確認する作業。', '高リスク：実在の出演者をまねたり、クリエイターのクレジットを置き換えたりするもの。'],
        on: AI_GRID, pre: function (a) { aiAB(a, 2); } }),
      aiStep({ k: ['g2', 'g3'], say: '<b>合成音声の吹き替え</b>は価値もリスクも高い用途です。俳優の<b>同意</b>、報酬と利用範囲を定めた契約、明確な表示が必要です。',
        h: '統制', li: ['学習データの権利を把握します。', 'AIで作ったコンテンツは表示し、人のレビュー担当を置き、生成した内容を記録します。'],
        on: 'mda-ai-ctl', pre: function (a) { aiAB(a, 2); a.text('mda-ai-ctl', hd('生成AIを使う前に') + li('出演者から声と肖像の<b>同意</b>を得て、契約に盛り込む') + li('<b>権利</b>：モデルが何で学習したかを把握する') + li('<b>表示</b>：AIで作ったコンテンツであることを視聴者に伝える') + li('<b>レビュー</b>：公開前に人が承認する')); }, fx: function (a) { a.flash('mda-ai-ctl'); } }),
      aiStep({ k: ['take'], say: '教訓：レコメンドの変更は<b>実験</b>で証明し、生成AIは<b>同意・権利・レビュー</b>がそろっている場合だけ使うことです。',
        h: 'まとめ', li: ['A/Bテスト → ビジネス指標 ＋ ガードレール。', '価値 × リスクの表 → 公開前に統制を決める。'],
        on: AI_GRID + ' mda-ai-moral', pre: function (a) { aiAB(a, 2); }, wait: 4000 })
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'me-piracy': {
      facts: [['フォレンジック透かし', 'どのコピーやセッションから流出したかを特定する、見えない印'], ['フィンガープリント', 'コンテンツの特徴量。ネット上のコピーを見つけるために使う'],
        ['削除要請', 'サイトやホスティング会社に、権利を侵害するコピーの削除を求めること'], ['試写用コピー', '配信前にパートナーやプレスに送るコピー'],
        ['日本', '2021年に施行された著作権法の改正で、海賊版と知りながらダウンロードすることの禁止が、マンガなどの著作物にも広がった']],
      pitfalls: ['配信前のファイルをメールや期限のない公開リンクで送る。',
        'DRMだけに頼る。画面にカメラを向ければ回避できてしまう。',
        '海賊版の視聴をすべて販売機会の損失と数え、損失を大きく見積もりすぎる。'],
      uses: ['吹き替えやライセンスの契約にセキュリティ条項を書き込む。', '海賊版監視ベンダーとその対応時間を選ぶ。'],
      interview: [{ q: '透かしとフィンガープリントの違いは何ですか？', a: '透かしは各コピーに加えるもので、流出元を特定します。フィンガープリントはコンテンツそのものから取るもので、どこに現れたコピーでも見分けます。前者で流出元を、後者でコピーを見つけます。' }]
    },
    'me-programmatic-ads': {
      facts: [['SSP', 'サプライサイド・プラットフォーム：パブリッシャーの広告枠を売る'], ['DSP', 'デマンドサイド・プラットフォーム：広告主のために枠を買う'],
        ['ファーストプライス・オークション', '最高額の入札者が落札し、自分の入札額を払う'], ['フロア価格', '売り手が受け入れる最低入札額'],
        ['個人情報保護法（APPI）', '日本の「個人情報の保護に関する法律」']],
      pitfalls: ['同意の選択肢を隠したり、「いいえ」を見つけにくくしたりする。',
        'あらゆる枠でフロアを上げ、同意のない視聴者の枠が売れなくなる。',
        '子どものプロフィールにパーソナライズ広告を出す。'],
      uses: ['無料プランや広告付きプランの広告事業を運営する。', '同意画面と、各選択の後に起きることを設計する。'],
      interview: [{ q: '新しい法律の後で同意率が下がりました。広告収入をどう守りますか？', a: '同意のお願いをわかりやすく公正にし、ログインによるファーストパーティデータを増やし、ジャンルや番組ごとのコンテキスト型パッケージを売り、プレミアム枠は直接取引を続け、コンテキスト需要でも枠が埋まるようフロア価格を検証し直します。' }]
    },
    'me-ai-recs': {
      facts: [['A/Bテスト', 'ランダムなグループに異なる版を見せ、効果を測れるようにする'], ['ガードレール指標', '主要指標を改善する間、悪化してはいけない指標'],
        ['人気バイアス', 'モデルがカタログの他の作品より、すでに人気の作品をひいきすること'], ['合成音声', 'AIが作る、人の声のように聞こえる音声']],
      pitfalls: ['視聴時間が増えたからといって、解約率やガードレールを確認せずにモデルを公開する。',
        '数字が良く見えた途端にA/Bテストを早く打ち切る。',
        '契約で同意を得ずに、出演者の声や肖像をAIで使う。'],
      uses: ['新しいレコメンドモデルを展開前に証明する。', 'スタジオや配信サービスの生成AIポリシーを書く。'],
      interview: [{ q: '新モデルで視聴時間が10%増えましたが、苦情も増えました。どうしますか？', a: '苦情をガードレールとして扱い、まだ展開しません。自動再生や同じ作品の繰り返しなど、視聴時間を押し上げている原因を調べて直し、解約率を主なビジネス指標にして再テストします。' }]
    }
  });
})();
