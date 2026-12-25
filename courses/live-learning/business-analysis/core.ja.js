/* Business Analysis & Requirements track: Foundations lessons (level 'core').
 * 1. What a business analyst does · 2. Stakeholder mapping · 3. Writing good requirements.
 * Stage is 800 x 450 px. Notes panel (lang: 'notes'); each step finds its note lines by a fixed key (notes().at),
 * so the Japanese copy stays aligned. Every step paints its full end state (stage().paint shows exactly the listed
 * items and draws exactly the listed wires), so a deep link or jump lands on the same picture as playback.
 * Every number on stage comes from the fixed data below, with checks that throw if it drifts.
 * People, companies and figures are fictional examples. Every class and id starts with bza- (CSS: core.css). */
(function () {
  'use strict';
  /* ---------- helpers (the same block opens every level file) ---------- */
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var fmt = function (s) { var args = arguments; return String(s).replace(/\{(\d+)\}/g, function (m, k) { return args[+k + 1]; }); };
  var yen = function (n) { return '¥' + n.toLocaleString('en-US'); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var check = function (ok, name) { if (!ok) throw new Error('bza-data-' + name); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h, c) { return '<div class="bza-li' + (c ? ' ' + c : '') + '">' + h + '</div>'; };
  var notes = function (name, rows) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (i < 0) throw new Error('bza-note-' + name + '-' + arguments[k]);
          out.push(i);
        }
        return out;
      }
    };
  };
  var stage = function (pre) {
    var items = [], wl = [];
    var full = function (s) { return (s || '').split(/\s+/).filter(Boolean).map(function (k) { return pre + k; }); };
    return {
      id: function (k) { return pre + k; },
      I: function (k, x, y, html, o) { o = o || {}; var c = Object.assign({}, o); c.cls = (o.cls || '') + ' hidden'; items.push(pre + k); return I(pre + k, x, y, html, c); },
      W: function (k, d, o) { wl.push(pre + k); return wire(pre + k, d, o || {}); },
      paint: function (a, on, won) {
        var keep = {}, shown = full(on);
        shown.forEach(function (k) { keep[k] = 1; });
        var off = items.filter(function (k) { return !keep[k]; });
        if (off.length) a.hide(off);
        if (shown.length) a.show(shown);
        var wk = {};
        full(won).forEach(function (k) { wk[k] = 1; });
        wl.forEach(function (k) { if (wk[k]) a.draw(k); else a.rm(k, 'drawn'); });
      },
      tone: function (a, k, t) { var i = full(k); a.rm(i, TONES); if (t) a.add(i, t); },
      mark: function (a, all, on, c) {
        var keep = {};
        full(on).forEach(function (k) { keep[k] = 1; });
        full(all).forEach(function (k) { if (keep[k]) a.add(k, c); else a.rm(k, c); });
      }
    };
  };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var names = function (p, n) { return range(n).map(function (k) { return p + k; }).join(' '); };
  var moral = function (X, text) { return X.I('moral', 0, 396, '<span>' + text + '</span>', { w: 800, cls: 'moral bza-moral' }); };

  var S = [];

  /* ======================= 1. What a business analyst does ======================= */
  (function () {
    var X = stage('bza-r-');
    var N = notes('ba-role', [
      ['h1', '# ビジネスアナリストの仕事'],
      ['p1', 'あいまいな依頼を、明確でテストできるニーズに変える'],
      ['p2', '本当の問題が見えるまで「なぜ」を聞く'],
      ['b1', ''],
      ['h2', '# コボ・ベーカリー（3店舗）· 依頼'],
      ['r1', 'オーナー：「アプリが必要なんです！」'],
      ['r2', 'なぜ？ → 注文が届いていないと客が苦情'],
      ['r3', 'なぜ？ → 混雑時に紙の電話注文がなくなる'],
      ['r4', '測定：週18件の注文漏れ × ¥2,400'],
      ['b2', ''],
      ['h3', '# 問題 → ニーズ → 選択肢'],
      ['n1', 'ニーズ：ピーク時も予約注文を確実に受ける'],
      ['n2', '選択肢：アプリ · Webフォーム + 注文ボード · 人を増やす'],
      ['n3', '誰が言ったかではなく、価値・コスト・リスクで選ぶ'],
      ['b3', ''],
      ['h4', '# 要求の5つの種類'],
      ['t1', 'ビジネス · ステークホルダー · ソリューション（機能、'],
      ['t2', '  非機能）· 移行'],
      ['b4', ''],
      ['h5', '# まとめ'],
      ['m1', '求められた解決策ではなく、問題から始める']
    ]);
    /* lost orders per week, average order value (yen) */
    var LOST = 18, AVG = 2400, WEEK = LOST * AVG, YEAR = WEEK * 52;
    /* [option, cost in yen, how the cost falls] */
    var OPTS = [['専用スマホアプリ', 3000000, '一度きりの開発費'], ['Web注文フォーム + 共有の注文ボード', 400000, '一度きりの開発費'], ['ピーク時の電話スタッフ増員', 1000000, '毎年']];
    var PAY_FORM = Math.ceil(OPTS[1][1] / WEEK), PAY_APP = Math.ceil(OPTS[0][1] / WEEK);
    check(WEEK === 43200 && YEAR === 2246400 && PAY_FORM === 10 && PAY_APP === 70, 'ba-role');
    /* the five requirement kinds, each with a Kobo Bakery example */
    var TYPES = [
      ['ビジネス', '3か月以内に注文漏れを週2件未満に', 'purple'],
      ['ステークホルダー', '店頭スタッフが全注文を1画面で見られる', 'blue'],
      ['機能', '客が受け取り時間帯を選ぶ', 'green'],
      ['非機能', '注文ページがスマホで2秒未満で開く', 'amber'],
      ['移行', '開始前に常連客40人のデータを取り込む', 'gray']
    ];
    var html = svg(X.W('wb', 'M 244 300 L 296 300') + X.W('wd', 'M 504 300 L 556 300')) +
      X.I('mika', 26, 40, '<i></i>ミカ<br><small>オーナー</small>', { w: 90, cls: 'bza-who purple' }) +
      X.I('req', 120, 46, '<b>「アプリが必要なんです！」</b><small>解決策であって、まだ問題ではない</small>', { w: 240, cls: 'bza-box bza-bubble purple' }) +
      X.I('w1', 390, 30, '<b>なぜ？</b> 注文の間違いや漏れに客が苦情を言う。', { w: 384, cls: 'bza-box gray' }) +
      X.I('w2', 390, 96, '<b>なぜ？</b> 朝7〜9時の混雑時、電話注文をメモ用紙に書き、なくしてしまう。', { w: 384, cls: 'bza-box gray' }) +
      X.I('root', 390, 176, fmt('根本の問題：<b>週{0}件の注文漏れ</b>', LOST), { w: 384, cls: 'bza-box red' }) +
      X.I('cost', 26, 150, fmt('<div class="bza-big">週{0}<small>{1}件 × 平均{2} · 年間{3}</small></div>', yen(WEEK), LOST, yen(AVG), yen(YEAR)), { w: 340, cls: 'bza-box amber' }) +
      X.I('need', 26, 236, '<b>ニーズ：</b>ピーク時も予約注文を確実に受ける。解決策より先に、解くべき問題を書きます。', { w: 748, cls: 'bza-box blue' }) +
      OPTS.map(function (o, k) {
        return X.I('o' + k, 26 + k * 252, 300, '<b>' + o[0] + '</b>' + fmt('<small>{0} · {1}</small>', yen(o[1]), o[2]), { w: 244, cls: 'bza-box gray' });
      }).join('') +
      X.I('pay', 278, 370, fmt('約{0}週間で元が取れる（アプリは{1}週間）', PAY_FORM, PAY_APP), { w: 244, cls: 'bza-tag green' }) +
      X.I('th', 20, 22, '要求の5つの種類（IIBAのBABOKガイドの分類）', { w: 760, cls: 'bza-cap' }) +
      TYPES.map(function (t, k) {
        return X.I('t' + k, 20 + k * 154, 54, hd(t[0]) + t[1], { w: 146, h: 150, cls: 'bza-box ' + t[2] });
      }).join('') +
      X.I('biz', 40, 270, '<b>ビジネス</b><small>目標、問題、お金</small>', { w: 200, cls: 'bza-box bza-ctr purple' }) +
      X.I('ba', 300, 262, '<b>ビジネスアナリスト</b><small>聞く、モデル化する、書く、確かめる</small>', { w: 200, cls: 'bza-box bza-ctr bza-on blue' }) +
      X.I('dev', 560, 270, '<b>開発チーム</b><small>設計、開発、テスト</small>', { w: 200, cls: 'bza-box bza-ctr green' }) +
      moral(X, '求められた解決策ではなく、問題から始める');
    var A = 'mika req', B = A + ' w1 w2 root', C = B + ' cost', D = C + ' need';
    var OP = D + ' ' + names('o', 3);
    var TY = 'th ' + names('t', 5);
    S.push({
      level: 'core', id: 'ba-role', title: 'ビジネスアナリストの仕事', pillar: '役割', file: 'ba-role.md',
      tag: 'ビジネスアナリストは、依頼の裏にある問題を見つけ、あいまいな依頼を<b>明確でテストできるニーズ</b>に変えます。',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h1', 'p1', 'r1'), say: '<b>「アプリが必要」</b>という依頼は、たいてい解決策が姿を変えたものです。アナリストの最初の仕事は、その裏の問題を見つけることです。', run: function (a) {
          X.paint(a, A); a.flash(X.id('req'));
        }, wait: 3600 },
        { line: N.at('p2', 'r2', 'r3'), say: 'そこでアナリストは<b>なぜ</b>と聞き、さらにもう一度聞きます。答えるたびに本当の原因、朝の混雑時の紙メモに近づきます。', run: function (a) {
          X.paint(a, A + ' w1 w2');
        }, wait: 3800 },
        { line: N.at('r3'), say: '<b>根本の問題</b>がはっきりし、数えられるようになりました。週18件の注文が失われています。', run: function (a) {
          X.paint(a, B); a.flash(X.id('root'));
        }, wait: 3200 },
        { line: N.at('r4'), say: '数字にします。18 × ¥2,400 = <b>週¥43,200</b>、年間220万円以上。これで問題に金額がつきました。', run: function (a) {
          X.paint(a, C); a.flash(X.id('cost'));
        }, wait: 3800 },
        { line: N.at('h3', 'n1'), say: '<b>ニーズ</b>は解決策を書かずに書きます。そうすればすべての選択肢が残ります。', run: function (a) {
          X.paint(a, D); a.flash(X.id('need'));
        }, wait: 3400 },
        { line: N.at('n2'), say: '次に<b>選択肢</b>を比べます。アプリはその1つにすぎず、しかも最も高価です。', run: function (a) {
          X.paint(a, OP); X.mark(a, names('o', 3), '', 'bza-on'); X.mark(a, names('o', 3), '', 'bza-dim'); X.tone(a, 'o1', 'gray');
        }, wait: 3600 },
        { line: N.at('n3'), say: 'Webフォームは¥400,000で、約<b>10週間</b>で元が取れます。アプリは70週間、1年以上かかります。', run: function (a) {
          X.paint(a, OP + ' pay'); X.mark(a, names('o', 3), 'o1', 'bza-on'); X.mark(a, names('o', 3), 'o0 o2', 'bza-dim'); X.tone(a, 'o1', 'green');
        }, wait: 4000 },
        { line: N.at('h4', 't1', 't2'), say: '要求には<b>5つの種類</b>があります。ビジネス目標、ステークホルダーのニーズ、機能と非機能のソリューション要求、そして切り替えに必要なことです。', run: function (a) {
          X.paint(a, TY);
        }, wait: 4200 },
        { line: N.at('h5', 'm1'), say: 'アナリストは<b>橋渡し役</b>です。ビジネスの問題を、正しいものを作れる開発チームへつなぎます。', run: function (a) {
          X.paint(a, TY + ' biz ba dev moral', 'wb wd');
          a.send(X.id('biz'), X.id('ba'), 'ニーズ');
          a.later(700, function () { a.send(X.id('ba'), X.id('dev'), '要求'); });
        }, wait: 4200 }
      ]
    });
  })();

  /* ======================= 2. Stakeholder mapping ======================= */
  (function () {
    var X = stage('bza-s-');
    var N = notes('stakeholders', [
      ['h1', '# ステークホルダーは誰？'],
      ['q1', '影響を受けるのは誰？ 決めるのは誰？ 止められるのは誰？'],
      ['b1', ''],
      ['h2', '# 権力 / 関心グリッド（1〜10で採点）'],
      ['g1', '権力が高く関心も高い → 密に連携する'],
      ['g2', '権力が高く関心は低い → 満足を保つ'],
      ['g3', '権力は低く関心が高い → 情報を伝える'],
      ['g4', '権力も関心も低い → 様子を見る'],
      ['b2', ''],
      ['h3', '# 要注意'],
      ['w1', '日々の利用者：権力は低いが成否を左右する'],
      ['w2', '目立たない規制当局：1つのルールで開始が止まる'],
      ['b3', ''],
      ['h4', '# 関与計画 + RACI'],
      ['e1', '頻度、手段、窓口の担当者'],
      ['e2', 'Rは作業する · Aは承認する（1人だけ）'],
      ['e3', 'Cは事前に相談 · Iは事後に連絡'],
      ['b4', ''],
      ['h5', '# まとめ'],
      ['m1', '要求を書く前に、影響を受ける人を洗い出す']
    ]);
    /* [name, power, interest, tone] */
    var SH = [
      ['オーナー（ミカ）', 9, 9, 'purple'],
      ['店長たち', 7, 8, 'blue'],
      ['市の保健所', 8, 2, 'red'],
      ['店頭スタッフ', 3, 9, 'green'],
      ['常連客', 2, 7, 'amber'],
      ['Web制作会社', 4, 6, 'gray'],
      ['会計士', 4, 2, 'gray']
    ];
    var HI = 5;
    var quad = function (s) { return s[1] > HI ? (s[2] > HI ? 0 : 1) : (s[2] > HI ? 2 : 3); };
    var COUNT = [0, 1, 2, 3].map(function (q) { return SH.filter(function (s) { return quad(s) === q; }).length; });
    check(COUNT.join() === '2,1,3,1' && SH.length === 7, 'stakeholders');
    /* grid: x = interest, y = power */
    var GX = 60, GY = 40, GW = 360, GH = 340;
    var px = function (v) { return GX + v * GW / 10; }, py = function (v) { return GY + GH - v * GH / 10; };
    var DOT = SH.map(function (s) { return { x: Math.round(px(s[2]) - 7), y: Math.round(py(s[1]) - 9) }; });
    var LIST = SH.map(function (s, k) { return { x: 548, y: 64 + k * 34 }; });
    var QD = [
      ['密に連携する', '毎週一緒に進める', 240, 40, 'purple', ' bza-bot'],
      ['満足を保つ', '短い定期報告', 60, 40, 'red', ' bza-bot'],
      ['情報を伝える', 'デモ、ニュースレター', 240, 210, 'green', ' bza-bot'],
      ['様子を見る', 'ときどき確認', 60, 210, 'gray', ' bza-bot']
    ];
    var DOTS = names('d', SH.length);
    var html =
      QD.map(function (q, k) { return X.I('q' + k, q[2], q[3], q[0] + '<small>' + q[1] + '</small>', { w: 180, h: 170, cls: 'bza-quad ' + q[4] + q[5] }); }).join('') +
      X.I('ax', GX, GY + GH, '', { w: GW, h: 2, cls: 'bza-axis bza-h' }) +
      X.I('ay', GX, GY, '', { w: 2, h: GH, cls: 'bza-axis bza-v' }) +
      X.I('axl', 300, 388, '関心 →', { cls: 'bza-axl' }) +
      X.I('ayl', 8, 18, '↑ 権力', { cls: 'bza-axl' }) +
      X.I('lh', 540, 22, '影響を受けるのは誰？ 決めるのは誰？ 止められるのは誰？', { w: 240, cls: 'bza-cap' }) +
      SH.map(function (s, k) { return X.I('d' + k, LIST[k].x, LIST[k].y, '<i></i>' + s[0], { h: 18, cls: 'bza-dot ' + s[3] }); }).join('') +
      X.I('side', 520, 30, '', { w: 262, cls: 'bza-box blue' }) +
      moral(X, '要求を書く前に、影響を受ける人を洗い出す');
    var toList = function (a) { SH.forEach(function (s, k) { a.move(X.id('d' + k), LIST[k].x, LIST[k].y); }); };
    var toGrid = function (a) { SH.forEach(function (s, k) { a.move(X.id('d' + k), DOT[k].x, DOT[k].y); }); };
    var GRID = 'ax ay axl ayl ' + DOTS;
    var QS = names('q', 4);
    var side = function (a, h) { a.text(X.id('side'), h); };
    var hot = function (a, on) { X.mark(a, DOTS, on, 'bza-hot'); };
    S.push({
      level: 'core', id: 'stakeholders', title: 'ステークホルダーを見つけて整理する', pillar: 'ステークホルダー', file: 'stakeholders.md',
      tag: 'すべてのステークホルダーを<b>権力 / 関心グリッド</b>に置き、グループごとに関わり方を決めます。',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h1', 'q1'), say: '<b>ステークホルダー</b>とは、変化の影響を受ける人、または変化を形づくったり止めたりできる人です。まず全員を書き出します。', run: function (a) {
          X.paint(a, 'lh ' + DOTS); toList(a); hot(a, '');
        }, wait: 3600 },
        { line: N.at('h2'), say: '2本の軸を引きます。<b>権力</b>（決めたり止めたりできるか）と<b>関心</b>（日々の仕事がどれだけ変わるか）です。', run: function (a) {
          X.paint(a, 'lh ax ay axl ayl ' + DOTS); toList(a); hot(a, '');
        }, wait: 3400 },
        { line: N.at('h2'), say: 'それぞれを1〜10で採点して置きます。オーナーは<b>9と9</b>、会計士は4と2だけです。', run: function (a) {
          X.paint(a, GRID + ' side'); toGrid(a); hot(a, '');
          side(a, hd('スコア') + SH.map(function (s) { return li(fmt('{0}：権力{1}、関心{2}', s[0], s[1], s[2])); }).slice(0, 3).join('') + li('…ほか4者'));
        }, wait: 3800 },
        { line: N.at('g1', 'g2', 'g3', 'g4'), say: '中央で区切ると<b>4つのグループ</b>になり、それぞれ違う関わり方が必要です。', run: function (a) {
          X.paint(a, GRID + ' side ' + QS); toGrid(a); hot(a, '');
          side(a, hd('グループの人数') + QD.map(function (q, k) { return li(fmt('{0}: <b>{1}</b>', q[0], COUNT[k])); }).join(''));
        }, wait: 3800 },
        { line: N.at('h3', 'w1'), say: '<b>店頭スタッフ</b>は権力が小さいものの、一日中システムを使います。外すと店頭で失敗します。', run: function (a) {
          X.paint(a, GRID + ' side ' + QS); toGrid(a); hot(a, 'd3');
          side(a, hd('注目：店頭スタッフ') + li('権力3、関心9') + li('インタビューと毎回のデモに招く。', 'bza-ok'));
        }, wait: 3800 },
        { line: N.at('w2'), say: '<b>市の保健所</b>はこのプロジェクトにほとんど関心がありません。それでもアレルゲン表示のルール1つで開始が止まりえます。', run: function (a) {
          X.paint(a, GRID + ' side ' + QS); toGrid(a); hot(a, 'd2');
          side(a, hd('注目：保健所') + li('権力8、関心2') + li('表示ルールを早めに確認。連絡は短く。', 'bza-ok'));
        }, wait: 3800 },
        { line: N.at('h4', 'e1'), say: 'グリッドを<b>関与計画</b>に落とし込みます。頻度、手段、そして各窓口の担当者です。', run: function (a) {
          X.paint(a, GRID + ' side ' + QS); toGrid(a); hot(a, '');
          side(a, hd('関与計画') + li('<b>オーナー、店長：</b>週1回の会議') + li('<b>保健所：</b>設計前に1回確認') +
            li('<b>スタッフ、客、制作会社：</b>毎月デモ') + li('<b>会計士：</b>月次報告の写し'));
        }, wait: 4000 },
        { line: N.at('e2', 'e3'), say: '決定ごとに<b>RACI</b>の1行で、誰が作業し、誰が承認し、誰に相談し、誰に伝えるかを示します。', run: function (a) {
          X.paint(a, GRID + ' side ' + QS); toGrid(a); hot(a, 'd0');
          side(a, hd('RACI · 要求の承認') + li('<b>R</b> ビジネスアナリスト') + li('<b>A</b> オーナー（ミカ）、1人だけ') +
            li('<b>C</b> 店長たち') + li('<b>I</b> 店頭スタッフ、Web制作会社'));
        }, wait: 4000 },
        { line: N.at('h5', 'm1'), say: 'ステークホルダーを見落とすと<b>要求も見落とします</b>。最初に洗い出し、プロジェクトの進行に合わせて更新します。', run: function (a) {
          X.paint(a, GRID + ' side moral ' + QS); toGrid(a); hot(a, '');
          side(a, hd('グループの人数') + QD.map(function (q, k) { return li(fmt('{0}: <b>{1}</b>', q[0], COUNT[k])); }).join(''));
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 3. Writing good requirements ======================= */
  (function () {
    var X = stage('bza-g-');
    var N = notes('good-requirements', [
      ['h1', '# 機能か非機能か？'],
      ['f1', '機能：システムが何をするか'],
      ['f2', '非機能：どれだけうまく（速さ、安全、使いやすさ）'],
      ['b1', ''],
      ['h2', '# 弱い要求'],
      ['x1', '「システムは速くて使いやすいこと。」'],
      ['b2', ''],
      ['h3', '# 品質チェック'],
      ['c1', '明確 · テスト可能 · 必要 · 実現可能 · 単一'],
      ['b3', ''],
      ['h4', '# 書き直し'],
      ['g1', '注文ページの95%が4Gで2秒未満で開く'],
      ['g2', '初めての客が3分未満で注文できる'],
      ['t1', 'テスト：200回中193回が2秒未満 = 96.5% → 合格'],
      ['b4', ''],
      ['h5', '# 言葉をそろえる'],
      ['k1', 'must = 必須 · should = 望ましい · may = 任意'],
      ['b5', ''],
      ['h6', '# まとめ'],
      ['m1', 'テストできないなら、まだ要求ではない']
    ]);
    /* [requirement, 1 = functional] */
    var REQ = [
      ['客が受け取り時間帯を選ぶ', 1],
      ['注文ページが4Gで2秒未満で開く', 0],
      ['スタッフが注文を準備完了にする', 1],
      ['スマホとタブレットで使える', 0],
      ['システムが注文確認メールを送る', 1],
      ['カード番号を自社サーバーに保存しない', 0]
    ];
    var LOADS = 200, FAST = 193, TARGET = 95, PCT = Math.round(1000 * FAST / LOADS) / 10;
    check(PCT === 96.5 && PCT >= TARGET && REQ.filter(function (r) { return r[1]; }).length === 3, 'good-requirements');
    var PILE = REQ.map(function (r, k) { return { x: 230 + (k % 2) * 40, y: 60 + k * 50 }; });
    var fi = 0, ni = 0;
    var SORT = REQ.map(function (r) { return r[1] ? { x: 45, y: 92 + 56 * fi++ } : { x: 425, y: 92 + 56 * ni++ }; });
    /* [check, passes?] */
    var CK = [['明確：意味が1つだけ', 0], ['テスト可能：合否が出る', 0], ['必要', 1], ['実現可能', 1], ['単一：1行に1つのニーズ', 0]];
    var CARDS = names('r', REQ.length);
    var html =
      X.I('cf', 30, 40, '機能<small>システムが何をするか</small>', { w: 360, h: 270, cls: 'bza-col green' }) +
      X.I('cn', 410, 40, '非機能<small>どれだけうまくやるか</small>', { w: 360, h: 270, cls: 'bza-col amber' }) +
      REQ.map(function (r, k) { return X.I('r' + k, PILE[k].x, PILE[k].y, r[0], { w: 330, cls: 'bza-box gray' }); }).join('') +
      X.I('bad', 30, 34, '「システムは<span class="bza-mark">速くて</span><span class="bza-mark">使いやすい</span>こと。」<small>コボ・ベーカリー仕様の初稿より</small>', { w: 740, cls: 'bza-box red' }) +
      X.I('ck', 30, 114, hd('品質チェック') + CK.map(function (c) { return li((c[1] ? '✓ ' : '✗ ') + c[0], c[1] ? 'bza-ok' : 'bza-bad'); }).join(''), { w: 330, cls: 'bza-box gray' }) +
      X.I('g1', 380, 114, '注文ページの<span class="bza-good">95%</span>が、4Gのスマホで<span class="bza-good">2秒未満</span>で開く。', { w: 390, cls: 'bza-box green' }) +
      X.I('g2', 380, 182, '初めての客が助けなしで<span class="bza-good">3分未満</span>で注文を終えられる（5人でテスト）。', { w: 390, cls: 'bza-box green' }) +
      X.I('tst', 380, 272, fmt('テスト結果：<b>{1}回中{0}回</b>が2秒未満 = <b>{2}%</b> ≥ {3}% → 合格', FAST, LOADS, PCT, TARGET), { w: 390, cls: 'bza-tag green' }) +
      X.I('kw', 30, 342, '<b>must</b> = 必須 · <b>should</b> = 望ましい · <b>may</b> = 任意。用語集でこの言葉の意味をそろえます。', { w: 740, cls: 'bza-box blue' }) +
      moral(X, 'テストできないなら、まだ要求ではない');
    var toPile = function (a) { REQ.forEach(function (r, k) { a.move(X.id('r' + k), PILE[k].x, PILE[k].y); X.tone(a, 'r' + k, 'gray'); }); };
    var toSort = function (a) { REQ.forEach(function (r, k) { a.move(X.id('r' + k), SORT[k].x, SORT[k].y); X.tone(a, 'r' + k, r[1] ? 'green' : 'amber'); }); };
    var P2 = 'bad ck';
    S.push({
      level: 'core', id: 'good-requirements', title: '良い要求を書く', pillar: '品質', file: 'good-requirements.md',
      tag: '要求を<b>機能</b>と<b>非機能</b>に分け、あいまいなものはテストできるまで書き直します。',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h1'), say: 'インタビューのあと、コボ・ベーカリーのメモには要求が<b>ごちゃ混ぜ</b>に積まれています。', run: function (a) {
          X.paint(a, CARDS); toPile(a);
        }, wait: 3200 },
        { line: N.at('f1', 'f2'), say: '<b>機能</b>要求はシステムが何をするかを書きます。<b>非機能</b>要求はどれだけうまくやるか、つまり速さ、安全、使いやすさです。', run: function (a) {
          X.paint(a, 'cf cn ' + CARDS); toPile(a);
        }, wait: 3800 },
        { line: N.at('f1', 'f2'), say: '仕分けると3つずつ。非機能のニーズは忘れやすく、後から加えると高くつきます。', run: function (a) {
          X.paint(a, 'cf cn ' + CARDS); toSort(a);
        }, wait: 3600 },
        { line: N.at('h2', 'x1'), say: '次は初稿の弱い要求です。<b>「速い」</b>と<b>「使いやすい」</b>は、読む人ごとに意味が違います。', run: function (a) {
          X.paint(a, 'bad'); a.flash(X.id('bad'));
        }, wait: 3600 },
        { line: N.at('h3', 'c1'), say: '<b>品質チェック</b>をかけます。明確でなく、テストできず、1行に2つのニーズが混ざっています。', run: function (a) {
          X.paint(a, P2);
        }, wait: 3800 },
        { line: N.at('h4', 'g1', 'g2'), say: '2つに分け、<b>数字</b>を入れます。表示時間の目標と、実際のテスト付きの作業時間の目標です。', run: function (a) {
          X.paint(a, P2 + ' g1 g2');
        }, wait: 4000 },
        { line: N.at('t1'), say: 'これでテスト担当者が判定できます。200回中193回が2秒未満、つまり<b>96.5%</b>なので、要求は合格です。', run: function (a) {
          X.paint(a, P2 + ' g1 g2 tst'); a.flash(X.id('tst'));
        }, wait: 3800 },
        { line: N.at('h5', 'k1'), say: '<b>must・should・may</b>の意味をそろえ、優先度の言葉を全員が同じように読めるようにします。', run: function (a) {
          X.paint(a, P2 + ' g1 g2 tst kw');
        }, wait: 3600 },
        { line: N.at('h6', 'm1'), say: '良い要求は<b>明確でテストできる</b>ものです。どのテストでも合否が出せないなら、質問を続けます。', run: function (a) {
          X.paint(a, P2 + ' g1 g2 tst kw moral');
        }, wait: 3400 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ba-role': {
      facts: [
        ['ビジネスアナリシス', 'ニーズを見つけ、価値を生む変化を提案すること（IIBAの定義の要約）'],
        ['要求', 'ニーズを使える形で書いたもの：ソリューションが何をするべきか、どうあるべきか'],
        ['なぜなぜ分析（5回のなぜ）', '「なぜ？」を何度も聞き、症状から原因へ進む'],
        ['要求の種類', 'ビジネス、ステークホルダー、ソリューション（機能と非機能）、移行']
      ],
      pitfalls: ['求められた解決策（「アプリ」）をそのまま要求として書く。', '数字を省く：問題を測らなければ選択肢を評価できない。', '問いかけて確かめる代わりに、ただ記録係になる。'],
      uses: ['営業や顧客の依頼をプロジェクト概要にまとめる。', 'お金を使う前に、開発・購入・業務改善の選択肢を比べる。', '予算の判断に必要なビジネスケースを書く。'],
      interview: [
        { q: 'マネージャーが「新しいCRMが必要だ」と言います。まず何をしますか？', a: '何の問題を解くのか、その大きさはどれくらいかを聞きます。誰が困っていて、どのくらいの頻度で、いくらかかっているか。そのうえで製品名を出さずにニーズを書き、選択肢を比べます。' },
        { q: 'ビジネス要求とソリューション要求の違いは何ですか？', a: 'ビジネス要求は組織の目標（注文漏れを週2件未満にする）を表します。ソリューション要求は、それを達成するためにシステムが何をするべきか、どれだけうまくやるべきかを表します。' }
      ]
    },
    'stakeholders': {
      facts: [
        ['ステークホルダー', '変化の影響を受ける人、または変化を形づくったり止めたりできる人'],
        ['権力 / 関心グリッド', '4グループ：密に連携、満足を保つ、情報を伝える、様子を見る'],
        ['RACI', '実行責任（R）、説明責任（A、1人）、相談（C）、報告（I）'],
        ['ステークホルダー登録簿', 'ステークホルダーの一覧：役割、関心、影響力、連絡計画']
      ],
      pitfalls: ['マネージャーとだけ話し、日々の利用者を見落とす。', '規制当局、監査、他チームを後になるまで忘れる。', '1つの決定に「説明責任」を2人置き、誰も本当には決めない。'],
      uses: ['プロジェクト開始時のインタビューやワークショップの計画。', '要求定義書を誰が承認するかの決定。', 'デモやユーザーテストに招く人の洗い出し。'],
      interview: [
        { q: '権力は高いが関心の低いステークホルダーにはどう対応しますか？', a: '短い定期報告で満足を保ち、制約を早めに確認します。そうすれば後になって作業を止められません。' },
        { q: 'なぜ1つの決定に説明責任者は1人だけにするのですか？', a: '2人いると、互いに相手を待ったり、覆したりできるからです。1人なら誰が承認するのかがはっきりします。' }
      ]
    },
    'good-requirements': {
      facts: [
        ['機能要求', 'システムが何をするか（時間帯を選ぶ、メールを送る）'],
        ['非機能要求', 'どれだけうまくやるか：性能、セキュリティ、使いやすさ、可用性'],
        ['テスト可能', 'テスト担当者が作成者に聞かずに合否を言える'],
        ['ISO/IEC/IEEE 29148', '要求工学と良い要求の品質を定める国際規格']
      ],
      pitfalls: ['あいまいな言葉：速い、簡単、柔軟、ユーザーフレンドリー、できるだけ早く。', '1文に2つのニーズがあり、片方だけ合格することがある。', 'ニーズが大事なのに設計（「ドロップダウンを使う」）を書く。'],
      uses: ['承認前の要求定義書のレビュー。', 'インタビューのメモをバックログや仕様書にまとめる。', 'テスト担当者に明確な合否の目標を渡す。'],
      interview: [
        { q: '「レポートは速くなければならない」をどう書き直しますか？', a: '尺度と条件を加えます。たとえば「1年分のデータで、月次レポートが95%の実行で5秒未満に開く」。そのうえで数字を利用者と確認します。' },
        { q: 'なぜ非機能要求はそれほど重要なのですか？', a: 'アーキテクチャとコストを左右するからです。速さ、セキュリティ、可用性を後から加えると、作ったものの手戻りになることがよくあります。' }
      ]
    }
  });
})();
