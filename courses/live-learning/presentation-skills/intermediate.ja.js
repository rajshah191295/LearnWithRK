/* Presentation Skills track: Intermediate lessons (level 'mid'): slide design, charts that make the point,
 * rehearsal and Q&A. Stage is 800 x 450 px; NOTES panel lines are found by fixed keys (N.at).
 * Every step paints its full end state; every number on stage comes from the fixed data at the top of
 * each lesson, with a check that throws if it drifts. Classes and ids start with psk (CSS: intermediate.css).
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

  /* ======================= 4. One Idea per Slide ======================= */
  (function () {
    var K = kit('psk2a-'), it = K.it;
    var N = notes('slide-design', [
      ['h', '# 1 枚に 1 つのメッセージ'],
      ['h1', 'スライドは話を支えるもので、台本ではない'],
      ['', ''],
      ['at', '# アクションタイトル'],
      ['at1', '- タイトルは要点を言い切る完全な文に'],
      ['at2', '- 「第 3 四半期の結果」→「Q3 の売上は 12% 増、けん引役はオンライン」'],
      ['', ''],
      ['lt', '# 文字を減らす'],
      ['lt1', '- 1 枚に 1 つのメッセージ。残りは分ける'],
      ['lt2', '- 人は読むと、聞くのをやめる'],
      ['lt3', '- 数字で語る話 → グラフにする'],
      ['', ''],
      ['vh', '# 視覚的な階層'],
      ['vh1', '- 強調色は 1 つ、残りはグレー'],
      ['vh2', '- グリッドに揃え、余白を残す'],
      ['', ''],
      ['rd', '# 読みやすさ'],
      ['rd1', '- 後ろの席から読める文字の大きさ'],
      ['rd2', '- 背景とのはっきりしたコントラスト'],
      ['', ''],
      ['ts', '# ひと目テスト'],
      ['ts1', '- 数秒で要点がわかるか？'],
      ['', ''],
      ['tk', '# まとめ'],
      ['tk1', '- スライドは看板であって、文書ではない']
    ]);
    /* the draft's nine bullets, tagged by topic: s = sales, c = costs, h = hiring, o = office */
    var BUL = [
      ['s', '売上は Q2 の ¥50.0M から Q3 は ¥56.0M に増加'], ['s', 'オンライン売上は ¥18.0M から ¥24.0M に'], ['s', '店舗売上は ¥32.0M で横ばい'],
      ['c', 'マーケティング費はやや計画超過'], ['c', '配送会社の変更で配送費が上昇'],
      ['h', 'オンラインチームに新メンバー 2 人'], ['h', 'カスタマーサポートに欠員 1 人'],
      ['o', '11 月にオフィス移転予定'], ['o', '新しい会議室はオンラインで予約']
    ];
    var TOPICS = BUL.map(function (b) { return b[0]; }).filter(function (t, i, all) { return all.indexOf(t) === i; });
    var ON2 = 18, ST2 = 32, ON3 = 24, ST3 = 32;
    var T2 = ON2 + ST2, T3 = ON3 + ST3;
    var GROW = Math.round((T3 / T2 - 1) * 100), ON_GROW = Math.round((ON3 / ON2 - 1) * 100);
    var COLOURS_BEFORE = 5;
    if (BUL.length !== 9 || TOPICS.length !== 4 || T2 !== 50 || T3 !== 56 || GROW !== 12 || ON_GROW !== 33 || ST3 !== ST2) throw new Error('slide-design: data drifted');
    var PX = 2.6, m = function (v) { return '¥' + v.toFixed(1) + 'M'; };
    var col = function (q, on, st) {
      return '<div class="psk2a-col"><b>' + m(on + st) + '</b>' +
        '<i class="psk2a-on" style="height:' + Math.round(on * PX) + 'px">' + fmt('オンライン {0}', m(on)) + '</i>' +
        '<i class="psk2a-stc" style="height:' + Math.round(st * PX) + 'px">' + fmt('店舗 {0}', m(st)) + '</i><span>' + q + '</span></div>';
    };
    var html =
      it('slide', 20, 26, '<div class="psk-st" id="psk2a-ti">第 3 四半期の結果</div>' +
        '<div id="psk2a-bul">' + BUL.map(function (b, i) { return '<div class="psk-bl psk2a-t' + b[0] + '" id="psk2a-b' + i + '">' + b[1] + '</div>'; }).join('') + '</div>' +
        '<div class="psk2a-chart psk2a-off" id="psk2a-ch">' + col('Q2', ON2, ST2) + col('Q3', ON3, ST3) +
        '<div class="psk2a-note">' + fmt('オンライン <b>+{0}%</b>、店舗は横ばい', ON_GROW) + '</div></div>' +
        '<div class="psk2a-gd psk2a-off" id="psk2a-gd"><i style="left:11px"></i><i style="left:236px"></i><i style="left:461px"></i><u style="top:44px"></u></div>',
        { w: 480, h: 270, cls: 'psk-slide psk2a-busy' }) +
      it('math', 20, 306, fmt('検算：{0} → {1} = <b>+{2}%</b>', m(T2), m(T3), GROW), { w: 230, cls: 'psk-box green' }) +
      it('met', 520, 26, '<div class="hd">下書き → 新しいスライド</div>' +
        '<div class="psk-row"><span>トピック</span><b id="psk2a-m0">' + TOPICS.length + '</b></div>' +
        '<div class="psk-row"><span>箇条書き</span><b id="psk2a-m1">' + BUL.length + '</b></div>' +
        '<div class="psk-row"><span>色の数</span><b id="psk2a-m2">' + COLOURS_BEFORE + '</b></div>' +
        '<div class="psk-row"><span>ひと目で要点がわかる</span><b id="psk2a-m3">✗</b></div>', { w: 260, cls: 'card gray' }) +
      it('th0', 520, 186, '<div class="psk-st">コスト</div><div class="psk-cap">次のスライド</div>', { w: 125, h: 74, cls: 'psk-slide' }) +
      it('th1', 655, 186, '<div class="psk-st">採用</div><div class="psk-cap">チーム報告へ</div>', { w: 125, h: 74, cls: 'psk-slide' }) +
      it('th2', 520, 270, '<div class="psk-st">オフィス移転</div><div class="psk-cap">メールで</div>', { w: 125, h: 74, cls: 'psk-slide' }) +
      it('read', 270, 306, '<b>後ろの席チェック：</b>大きな文字、明るい背景に濃い文字', { w: 230, cls: 'psk-box blue' }) +
      it('gl', 655, 270, '<b>ひと目テスト</b><div class="psk-cap">3 秒見せると、同僚が「オンラインが成長をけん引」と答えます。</div>', { w: 125, cls: 'psk-box green' }) +
      I('psk2a-moral', 0, 398, moralHtml('スライドは看板であって、文書ではない'), { w: 800, cls: 'moral hidden' });
    var notTopic = function (t) { return BUL.map(function (b, i) { return b[0] !== t ? 'psk2a-b' + i : null; }).filter(Boolean).join(' '); };
    /* slide states: 0 draft, 1 action title, 2 split, 3 chart, 4 highlight, 5 grid */
    var slide = function (a, s) {
      a.text('psk2a-ti', s >= 1 ? fmt('Q3 の売上は {0}% 増、けん引役はオンライン', GROW) : '第 3 四半期の結果');
      if (s >= 1) a.rm('psk2a-slide', 'psk2a-busy'); else a.add('psk2a-slide', 'psk2a-busy');
      a.rm(notTopic('s'), 'psk2a-off'); if (s >= 2) a.add(notTopic('s'), 'psk2a-off');
      if (s >= 3) { a.add('psk2a-bul', 'psk2a-off'); a.rm('psk2a-ch', 'psk2a-off'); } else { a.rm('psk2a-bul', 'psk2a-off'); a.add('psk2a-ch', 'psk2a-off'); }
      if (s >= 4) a.add('psk2a-ch', 'psk2a-hl'); else a.rm('psk2a-ch', 'psk2a-hl');
      if (s >= 5) a.rm('psk2a-gd', 'psk2a-off'); else a.add('psk2a-gd', 'psk2a-off');
      a.text('psk2a-m0', s >= 2 ? '1' : String(TOPICS.length));
      a.text('psk2a-m1', s >= 3 ? '0' : s >= 2 ? String(BUL.length - notTopic('s').split(' ').length) : String(BUL.length));
      a.text('psk2a-m2', s >= 4 ? '1 + グレー' : String(COLOURS_BEFORE));
      a.text('psk2a-m3', s >= 6 ? '✓' : '✗');
      a.rm('psk2a-met', TONES); a.add('psk2a-met', s >= 6 ? 'green' : 'gray');
      a.rm('psk2a-slide', 'green'); if (s >= 6) a.add('psk2a-slide', 'green');
    };
    var TH = 'th0 th1 th2';
    S.push({
      level: 'mid', id: 'slide-design', title: '1 枚に 1 つのメッセージ', pillar: 'スライド', file: 'slide-design.md',
      tag: '<b>アクションタイトル</b>、1 つのメッセージ、文章の代わりのグラフ、強調色は 1 つ。ひと目で伝わるスライドです。',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h', 'h1'), say: fmt('よくある最初の下書き：何も言っていないタイトル、<b>{0} 個の箇条書き</b>、{1} 色。会場は聞かずに読んでしまいます。', BUL.length, COLOURS_BEFORE), run: function (a) {
          K.paint(a, 'slide met'); slide(a, 0);
        }, wait: 3800 },
        { line: N.at('at', 'at1', 'at2'), say: 'まず<b>アクションタイトル</b>：要点を言い切る完全な文に。タイトルだけ読んだ人にも要点が伝わります。', run: function (a) {
          K.paint(a, 'slide met'); slide(a, 1); a.flash('psk2a-ti');
        }, wait: 3600 },
        { line: N.at('at2'), say: fmt('スライドに載せる前に主張を検算：{0} から {1} は <b>+{2}%</b>。', m(T2), m(T3), GROW), run: function (a) {
          K.paint(a, 'slide met math'); slide(a, 1);
        }, wait: 3400 },
        { line: N.at('lt', 'lt1'), say: '1 枚に 1 つのメッセージ。コストは別のスライドへ、採用とオフィス移転はチーム報告とメールへ回します。', run: function (a) {
          K.paint(a, 'slide met math ' + TH); slide(a, 2);
        }, wait: 3800 },
        { line: N.at('lt2', 'lt3'), say: '売上の 3 つの箇条書きは数字で語る話なので、読ませる文ではなく<b>グラフ</b>で見せます。', run: function (a) {
          K.paint(a, 'slide met math ' + TH); slide(a, 3);
        }, wait: 3600 },
        { line: N.at('vh', 'vh1'), say: fmt('オンラインの部分に<b>強調色</b>を 1 つ、残りはグレー。目はまっすぐ +{0}% へ向かいます。', ON_GROW), run: function (a) {
          K.paint(a, 'slide met math ' + TH); slide(a, 4);
        }, wait: 3600 },
        { line: N.at('vh2'), say: 'すべてをシンプルな<b>グリッド</b>に揃え、周りに余白を。読む順番が一目瞭然です。', run: function (a) {
          K.paint(a, 'slide met math ' + TH); slide(a, 5);
        }, wait: 3400 },
        { line: N.at('rd', 'rd1', 'rd2'), say: '<b>後ろの席</b>から確認：大きな文字と強いコントラスト。ノート PC で目を細めるなら、壁に映しても読めません。', run: function (a) {
          K.paint(a, 'slide met math read ' + TH); slide(a, 5); a.flash('psk2a-read');
        }, wait: 3600 },
        { line: N.at('ts', 'ts1'), say: '<b>ひと目テスト</b>：スライドを 3 秒見せて、何と書いてあるか聞きます。今度は同僚がすぐに答えられます。', run: function (a) {
          K.paint(a, 'slide met math read gl ' + TH); slide(a, 6); a.flash('psk2a-gl');
        }, wait: 3600 },
        { line: N.at('tk', 'tk1'), say: '詳しいことは声で伝え、スライドは 1 つのメッセージだけを運べばいい。<b>スライドは看板であって、文書ではない。</b>', run: function (a) {
          K.paint(a, 'slide met math read gl moral ' + TH); slide(a, 6);
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 5. Charts That Make the Point ======================= */
  (function () {
    var K = kit('psk2b-'), it = K.it;
    var N = notes('data-charts', [
      ['h', '# 要点が伝わるグラフ'],
      ['h1', 'どのグラフも、一つの問いに答える'],
      ['', ''],
      ['pk', '# 目的に合うグラフを選ぶ'],
      ['pk1', '- 項目の比較 → 棒グラフ、並べ替えて'],
      ['pk2', '- 時間による変化 → 折れ線グラフ'],
      ['pk3', '- 全体の内訳 → 積み上げ棒 1 本、または 2〜3 切れの円グラフ'],
      ['', ''],
      ['cl', '# ノイズを取り除く'],
      ['cl1', '- 3D なし、濃い目盛り線なし、凡例探しなし'],
      ['cl2', '- 棒に直接ラベルをつける'],
      ['', ''],
      ['hl', '# 要点を強調する'],
      ['hl1', '- 話の主役に 1 色、残りはグレー'],
      ['hl2', '- タイトルで発見を言い切る'],
      ['', ''],
      ['ck', '# 正直に見せる'],
      ['ck1', '- 棒グラフの軸はゼロから'],
      ['ck2', '- 単位と出典を示す'],
      ['', ''],
      ['tk', '# まとめ'],
      ['tk1', '- 選ぶ、減らす、強調する、そしてタイトルで言う']
    ]);
    /* Hikari Home support tickets last month, by channel */
    var CH = [['電話', 420], ['メール', 260], ['チャット', 610], ['Web フォーム', 150], ['アプリ', 360]];
    var TOTAL = CH.reduce(function (s, c) { return s + c[1]; }, 0);
    var CHAT = 2, PHONE = 0;
    var SHARE = Math.round(CH[CHAT][1] / TOTAL * 100);
    var TREND = [18, 21, 24, 27, 31, SHARE];
    var BASE = 400;
    var R0 = CH[CHAT][1] / CH[PHONE][1], RB = (CH[CHAT][1] - BASE) / (CH[PHONE][1] - BASE);
    var SORTED = CH.map(function (c, i) { return i; }).sort(function (x, y) { return CH[y][1] - CH[x][1]; });
    if (TOTAL !== 1800 || SHARE !== 34 || R0.toFixed(1) !== '1.5' || RB.toFixed(1) !== '10.5' || SORTED[0] !== CHAT || TREND.length !== 6) throw new Error('data-charts: data drifted');
    var COLS = ['blue', 'amber', 'green', 'purple', 'red'];
    var MAXV = 640, BW = 210, ROW = 30, BY0 = 62;
    /* pie: conic-gradient from the data */
    var acc = 0;
    var stops = CH.map(function (c, i) { var a0 = acc; acc += c[1] / TOTAL * 360; return 'var(--' + COLS[i] + ') ' + a0.toFixed(1) + 'deg ' + acc.toFixed(1) + 'deg'; }).join(', ');
    var html =
      it('pie', 20, 26, '<div class="hd">チャネル別の問い合わせ件数</div><div class="psk2b-pie" style="background:conic-gradient(' + stops + ')"></div>' +
        '<div class="psk2b-leg">' + CH.map(function (c, i) { return '<div><i class="' + COLS[i] + '"></i>' + c[0] + '</div>'; }).join('') + '</div>', { w: 360, h: 220, cls: 'card gray' }) +
      it('bars', 400, 26, '<div class="hd" id="psk2b-bt">チャネル別の問い合わせ件数</div>', { w: 380, h: 200, cls: 'card gray psk2b-grid' });
    CH.forEach(function (c, i) {
      html += it('r' + i, 412, BY0 + i * ROW, '<span class="psk2b-nm">' + c[0] + '</span><i class="psk2b-bar ' + COLS[i] + '" id="psk2b-k' + i + '" style="width:' + Math.round(c[1] / MAXV * BW) + 'px"></i><b class="psk2b-v">' + c[1] + '</b>', { w: 356, cls: 'psk2b-row' });
    });
    var LX = function (k) { return 20 + k * 52; }, LY = function (v) { return 92 - (v - 15) * 3.4; };
    html +=
      it('trend', 20, 258, '<div class="hd">問い合わせに占めるチャットの割合（直近 6 か月）</div>' +
        '<svg class="psk2b-line" viewBox="0 0 320 100" aria-hidden="true"><path id="psk2b-lp" pathLength="1" d="M' + TREND.map(function (v, k) { return LX(k) + ' ' + LY(v).toFixed(1); }).join(' L') + '"/>' +
        TREND.map(function (v, k) { return '<circle cx="' + LX(k) + '" cy="' + LY(v).toFixed(1) + '" r="3.5"/><text x="' + LX(k) + '" y="' + (LY(v) - 8).toFixed(1) + '">' + v + '%</text>'; }).join('') + '</svg>',
        { w: 360, cls: 'card green' }) +
      it('axis', 400, 258, '<div class="hd">チャット対電話：同じデータ、二つの軸</div>' +
        '<div class="psk2b-ax"><span id="psk2b-al">' + fmt('軸の起点 {0}', BASE) + '</span>' +
        '<div class="psk2b-ab"><i class="red" id="psk2b-a0"></i><em>' + fmt('チャット {0}', CH[CHAT][1]) + '</em></div>' +
        '<div class="psk2b-ab"><i class="gray" id="psk2b-a1"></i><em>' + fmt('電話 {0}', CH[PHONE][1]) + '</em></div>' +
        '<b id="psk2b-ar">' + fmt('{0} 倍に見える', RB.toFixed(1)) + '</b></div>', { w: 380, cls: 'card red' }) +
      it('src', 400, 232, '単位：件 · 出典：ヘルプデスクの出力データ（先月）', { w: 380, cls: 'psk-cap psk2b-src' }) +
      I('psk2b-moral', 0, 398, moralHtml('グラフを選び、ノイズを減らし、要点を強調する'), { w: 800, cls: 'moral hidden' });
    var ROWS = CH.map(function (c, i) { return 'r' + i; }).join(' ');
    /* bar states: 0 unsorted colour, 1 sorted, 2 decluttered, 3 highlighted + finding title */
    var bars = function (a, s) {
      CH.forEach(function (c, i) {
        var pos = s >= 1 ? SORTED.indexOf(i) : i;
        a.move('psk2b-r' + i, 412, BY0 + pos * ROW);
        a.rm('psk2b-k' + i, TONES); a.add('psk2b-k' + i, s >= 3 ? (i === CHAT ? 'green' : 'gray') : COLS[i]);
      });
      if (s >= 2) a.rm('psk2b-bars', 'psk2b-grid'); else a.add('psk2b-bars', 'psk2b-grid');
      if (s >= 2) a.add(K.P(ROWS), 'psk2b-lab'); else a.rm(K.P(ROWS), 'psk2b-lab');
      a.text('psk2b-bt', s >= 3 ? fmt('今やチャットが最大の窓口：{0}%', SHARE) : 'チャネル別の問い合わせ件数');
      a.rm('psk2b-bars', TONES); a.add('psk2b-bars', s >= 3 ? 'green' : 'gray');
    };
    var axis = function (a, honest) {
      var w0 = honest ? CH[CHAT][1] / MAXV : (CH[CHAT][1] - BASE) / (MAXV - BASE);
      var w1 = honest ? CH[PHONE][1] / MAXV : (CH[PHONE][1] - BASE) / (MAXV - BASE);
      a.css('psk2b-a0', 'width', Math.round(w0 * 200) + 'px'); a.css('psk2b-a1', 'width', Math.max(2, Math.round(w1 * 200)) + 'px');
      a.text('psk2b-al', honest ? '軸の起点 0' : fmt('軸の起点 {0}', BASE));
      a.text('psk2b-ar', honest ? fmt('実際は {0} 倍', R0.toFixed(1)) : fmt('{0} 倍に見える', RB.toFixed(1)));
      a.rm('psk2b-axis psk2b-a0', TONES); a.add('psk2b-axis psk2b-a0', honest ? 'green' : 'red');
    };
    var drawLine = function (a) { a.add('psk2b-trend', 'psk2b-drawn'); };
    S.push({
      level: 'mid', id: 'data-charts', title: '要点が伝わるグラフ', pillar: 'データ', file: 'data-charts.md',
      tag: '問いに合うグラフを選び、<b>ノイズを減らし</b>、一つを強調し、軸は正直に。',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h', 'h1'), say: fmt('Hikari Home のサポートチームは、先月の {0} 件の問い合わせを円グラフで見せています。電話とアプリ、どちらが多い？ 見分けにくいですね。', TOTAL.toLocaleString('en-US')), run: function (a) {
          K.paint(a, 'pie');
        }, wait: 3800 },
        { line: N.at('pk', 'pk1'), say: '項目を<b>比較</b>するなら棒グラフ。共通の基準線からの長さは、角度よりずっと判断しやすいのです。', run: function (a) {
          K.paint(a, 'pie bars ' + ROWS); bars(a, 0);
        }, wait: 3600 },
        { line: N.at('pk1'), say: '棒を大きい順に並べ替えます。順位が上から下へ、努力なしに読み取れます。', run: function (a) {
          K.paint(a, 'pie bars ' + ROWS); bars(a, 1);
        }, wait: 3400 },
        { line: N.at('cl', 'cl1', 'cl2'), say: 'ノイズを減らします：目盛り線をなくし、数値は<b>棒の上に</b>。円グラフと凡例はもう要りません。', run: function (a) {
          K.paint(a, 'bars ' + ROWS); bars(a, 2);
        }, wait: 3600 },
        { line: N.at('hl', 'hl1', 'hl2'), say: fmt('1 色が話を語ります：チャット、全体の<b>{0}%</b>。タイトルも発見を言い切る形になりました。', SHARE), run: function (a) {
          K.paint(a, 'bars ' + ROWS); bars(a, 3); a.flash('psk2b-r' + CHAT);
        }, wait: 3800 },
        { line: N.at('pk2'), say: fmt('<b>時間による変化</b>には折れ線：チャットの割合は毎月上がり、{0}% から {1}% になりました。', TREND[0], SHARE), run: function (a) {
          K.paint(a, 'bars trend ' + ROWS); bars(a, 3); drawLine(a);
        }, wait: 3800 },
        { line: N.at('ck', 'ck1'), say: fmt('次は軸に注目。棒を {0} から始めると、チャットは電話の<b>{1} 倍</b>に見えます。', BASE, RB.toFixed(1)), run: function (a) {
          K.paint(a, 'bars trend axis ' + ROWS); bars(a, 3); drawLine(a); axis(a, false);
        }, wait: 3800 },
        { line: N.at('ck1'), say: fmt('棒は<b>ゼロ</b>から始めること。正直な絵では、チャットは電話の約 {0} 倍。トップには違いないけれど、10 倍ではありません。', R0.toFixed(1)), run: function (a) {
          K.paint(a, 'bars trend axis ' + ROWS); bars(a, 3); drawLine(a); axis(a, true);
        }, wait: 3800 },
        { line: N.at('ck2'), say: '<b>単位</b>と<b>出典</b>を添えます。多くの会議で最初に出る質問は「この数字はどこから？」です。', run: function (a) {
          K.paint(a, 'bars trend axis src ' + ROWS); bars(a, 3); drawLine(a); axis(a, true); a.flash('psk2b-src');
        }, wait: 3400 },
        { line: N.at('tk', 'tk1'), say: '1 つのグラフ、1 つの問い、タイトルに 1 つの答え。<b>グラフを選び、ノイズを減らし、要点を強調する。</b>', run: function (a) {
          K.paint(a, 'bars trend axis src moral ' + ROWS); bars(a, 3); drawLine(a); axis(a, true);
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 6. Rehearsal and Q&A ======================= */
  (function () {
    var K = kit('psk2c-'), it = K.it;
    var N = notes('rehearsal-qa', [
      ['h', '# リハーサルと質疑応答'],
      ['h1', '声に出して練習し、質問に備える'],
      ['', ''],
      ['rh', '# 声に出してリハーサル'],
      ['rh1', '- 立って、タイマーを使って、何度か'],
      ['rh2', '- 1 回は録画し、ペースとつかえる箇所を見る'],
      ['rh3', '- 最初と最後の 30 秒は暗記する'],
      ['', ''],
      ['fx', '# 毎回、直してから次へ'],
      ['fx1', '- 長すぎる？ ペースではなくポイントを削る'],
      ['fx2', '- スライドでつかえた？ 書き直す'],
      ['', ''],
      ['pq', '# 質問に備える'],
      ['pq1', '- いちばん難しい質問を挙げ、答えを用意する'],
      ['pq2', '- 予備スライドを付録に置く'],
      ['', ''],
      ['an', '# 質問に答える'],
      ['an1', '- 最後まで聞いて、一呼吸おく'],
      ['an2', '- 会場のために短く言い換える'],
      ['an3', '- 1〜2 文で答えて、確認する'],
      ['an4', '- わからない？ そう言って、後日の回答を約束する'],
      ['', ''],
      ['tk', '# まとめ'],
      ['tk1', '- 発表はスライドではなく、リハーサルでつくられる']
    ]);
    var SLOT = 600, SCALE = 800;
    var RUNS = [760, 665, 620, 580];
    var SAVED = [RUNS[0] - RUNS[1], RUNS[1] - RUNS[2], RUNS[2] - RUNS[3]];
    if (SAVED[0] !== 95 || SAVED[1] !== 45 || SAVED[2] !== 40 || SLOT - RUNS[3] !== 20 || RUNS[2] <= SLOT || RUNS[3] > SLOT) throw new Error('rehearsal-qa: data drifted');
    var mmss = function (s) { return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); };
    var pct = function (s) { return Math.round(s / SCALE * 1000) / 10 + '%'; };
    var html =
      it('runs', 20, 26, '<div class="hd">' + fmt('声に出した通し練習と {0} の枠', mmss(SLOT)) + '</div>' +
        RUNS.map(function (s, k) {
          return '<div class="psk2c-run psk2c-off" id="psk2c-u' + k + '"><span>' + fmt('{0} 回目', k + 1) + '</span>' +
            '<div class="psk-meter" style="--at:' + pct(SLOT) + '"><i class="' + (s > SLOT ? 'red' : 'green') + '" style="--w:' + pct(s) + '"></i><em></em></div><b>' + mmss(s) + '</b></div>';
        }).join(''), { w: 440, h: 186, cls: 'card gray' }) +
      it('fix', 480, 26, '<div class="hd">改善の記録</div>' +
        '<div class="psk-row psk2c-off" id="psk2c-f0"><span>' + fmt('{0} 回目の後', 1) + '</span><b>' + fmt('いちばん弱いポイントを削除（−{0} 秒）', SAVED[0]) + '</b></div>' +
        '<div class="psk-row psk2c-off" id="psk2c-f1"><span>' + fmt('{0} 回目の後', 2) + '</span><b>' + fmt('録画を見て、スライド 6 を書き直し（−{0} 秒）', SAVED[1]) + '</b></div>' +
        '<div class="psk-row psk2c-off" id="psk2c-f2"><span>' + fmt('{0} 回目の後', 3) + '</span><b>' + fmt('オープニングを暗記（−{0} 秒）', SAVED[2]) + '</b></div>' +
        '<div class="psk-row psk2c-off" id="psk2c-pr"><span>準備済み</span><b>難しい質問 10 個 · 予備スライド 4 枚</b></div>', { w: 300, cls: 'card blue' }) +
      ['聞く', '言い換える', '答える', '確認する'].map(function (t, k) {
        return it('st' + k, 20 + k * 192, 236, '<div class="hd">' + (k + 1) + '. ' + t + '</div><div class="psk2c-b" id="psk2c-b' + k + '"></div>', { w: 182, h: 140, cls: 'card gray' });
      }).join('') +
      I('psk2c-moral', 0, 398, moralHtml('発表はスライドではなく、リハーサルでつくられる'), { w: 800, cls: 'moral hidden' });
    var Q = [
      '「最初の週、ピッキングが遅くなったらどうするんですか？」',
      'つまり心配なのは<b>最初の週の遅れ</b>ですね？',
      'いちばん落ち着いたラインから始め、紙のルート表も予備として残します。',
      'これでお答えになっていますか？'
    ];
    var DK = ['「2030 年の物量にも耐えられますか？」', '', 'まだわかりません。金曜までにベンダーの負荷試験の結果をお送りします。', ''];
    var prep = function (a, on) { if (on) a.rm('psk2c-pr', 'psk2c-off'); else a.add('psk2c-pr', 'psk2c-off'); };
    var runs = function (a, n) {
      for (var k = 0; k < RUNS.length; k++) { if (k < n) a.rm('psk2c-u' + k, 'psk2c-off'); else a.add('psk2c-u' + k, 'psk2c-off'); }
      for (var j = 0; j < 3; j++) { if (j < n - 1) a.rm('psk2c-f' + j, 'psk2c-off'); else a.add('psk2c-f' + j, 'psk2c-off'); }
    };
    var STG = 'st0 st1 st2 st3';
    /* Q&A cards: k = current stage (-1 = none); body texts fill in up to k */
    var stage = function (a, k, texts, last) {
      for (var j = 0; j < 4; j++) {
        a.rm('psk2c-st' + j, TONES); a.add('psk2c-st' + j, j === k ? (last || 'amber') : j < k ? 'green' : 'gray');
        a.text('psk2c-b' + j, texts && texts[j] && j <= k ? texts[j] : '');
      }
    };
    S.push({
      level: 'mid', id: 'rehearsal-qa', title: 'リハーサルと質疑応答', pillar: '練習', file: 'rehearsal-qa.md',
      tag: 'タイマーを使って声に出してリハーサルし、<b>毎回直してから次へ</b>。質問には「聞く、言い換える、答える、確認する」で応じます。',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h', 'rh', 'rh1'), say: fmt('Kenta の最初の通し練習。声に出し、立って、タイマーで：{1} の枠に対して<b>{0}</b>。黙読では決してわからないことです。', mmss(RUNS[0]), mmss(SLOT)), run: function (a) {
          K.paint(a, 'runs fix'); runs(a, 1); prep(a, false);
        }, wait: 3800 },
        { line: N.at('fx', 'fx1'), say: fmt('早口にする代わりに、いちばん弱いポイントを削ります：{0} 秒短縮。2 回目：<b>{1}</b>。', SAVED[0], mmss(RUNS[1])), run: function (a) {
          K.paint(a, 'runs fix'); runs(a, 2); a.flash('psk2c-f0');
        }, wait: 3800 },
        { line: N.at('rh2', 'fx2'), say: fmt('2 回目を録画すると、スライド 6 で 2 回つかえていました。書き直して {0} 秒短縮。3 回目：<b>{1}</b>。', SAVED[1], mmss(RUNS[2])), run: function (a) {
          K.paint(a, 'runs fix'); runs(a, 3); a.flash('psk2c-f1');
        }, wait: 3800 },
        { line: N.at('rh3'), say: fmt('オープニングを暗記したので、落ち着いて始められます。4 回目：<b>{0}</b>、{1} 秒の余裕。', mmss(RUNS[3]), SLOT - RUNS[3]), run: function (a) {
          K.paint(a, 'runs fix'); runs(a, 4); a.flash('psk2c-u3');
        }, wait: 3600 },
        { line: N.at('pq', 'pq1', 'pq2'), say: '次に、リーダーたちが聞きそうな<b>いちばん難しい質問</b>を挙げ、答えを用意し、予備スライドも準備します。', run: function (a) {
          K.paint(a, 'runs fix'); runs(a, 4); prep(a, true); a.flash('psk2c-pr');
        }, wait: 3600 },
        { line: N.at('an', 'an1'), say: '会議で、リーダーの一人が質問します。ステップ 1：最後まで<b>聞き</b>、答える前に一呼吸おきます。', run: function (a) {
          K.paint(a, 'runs fix ' + STG); runs(a, 4); prep(a, true); stage(a, 0, Q);
        }, wait: 3600 },
        { line: N.at('an2'), say: '短い言葉で<b>言い換え</b>ます。会場全員に質問が伝わり、本当の心配を理解できたかも確かめられます。', run: function (a) {
          K.paint(a, 'runs fix ' + STG); runs(a, 4); prep(a, true); stage(a, 1, Q);
        }, wait: 3600 },
        { line: N.at('an3'), say: '1〜2 文で<b>答え</b>、そして<b>確認</b>：「これでお答えになっていますか？」短い答えなら、次の質問の余地が残ります。', run: function (a) {
          K.paint(a, 'runs fix ' + STG); runs(a, 4); prep(a, true); stage(a, 2, Q); a.later(1600, function () { stage(a, 3, Q, 'green'); });
        }, wait: 4000 },
        { line: N.at('an4'), say: '答えられない質問は？ 正直にそう言い、期日つきで<b>後日の回答</b>を約束します。当て推量は「わかりません」よりずっと信頼を損ないます。', run: function (a) {
          K.paint(a, 'runs fix ' + STG); runs(a, 4); prep(a, true);
          stage(a, 0, DK, 'red'); a.later(1400, function () { stage(a, 2, DK, 'green'); });
        }, wait: 4200 },
        { line: N.at('tk', 'tk1'), say: 'タイマーで計った 4 回の通し練習と、難しい質問のリスト。<b>発表はスライドではなく、リハーサルでつくられる。</b>', run: function (a) {
          K.paint(a, 'runs fix moral'); runs(a, 4); prep(a, true);
        }, wait: 3600 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'slide-design': {
      facts: [
        ['アクションタイトル', 'トピック名ではなく、要点を言い切る完全な文で書いたスライドのタイトル'],
        ['1 枚に 1 つのメッセージ', '各スライドで言うことは 1 つ。ポイントが増えたら箇条書きではなくスライドを増やす'],
        ['視覚的な階層', '大きさ、位置、色で、何を先に読むかを目に伝える'],
        ['強調色', '要点に 1 つのアクセントカラー。他はすべて落ち着いたグレー'],
        ['ひと目テスト', 'スライドを数秒見せ、要点が伝わらなければ簡素化する']
      ],
      pitfalls: [
        'スライドを台本にして読み上げる。',
        '「第 3 四半期の結果」のように何も言っていないトピック名のタイトル。',
        '意味のない多くの色：目がどこへ行けばよいかわからない。',
        'たくさん詰め込むための小さな文字：スライドを分けるべき。',
        '発表用の資料をそのまま報告書として送る：読む資料には発表用スライドより多くの文字が必要。'
      ],
      uses: [
        '月次の業績レビューやプロジェクト報告。',
        '各スライドが一瞬で伝わる必要のある営業資料。',
        'ぎっしり書かれた報告書を発表に変える。'
      ],
      interview: [
        { q: '上司に「資料の文字が多すぎる」と言われました。まず何を変えますか？', a: '各タイトルを要点の文に書き換え、各スライドを 1 つのメッセージに絞り、余ったポイントは別スライドか付録へ移し、数字の多い箇条書きはシンプルなグラフに置き換えます。' },
        { q: '文字の多いスライドが許されるのはどんなときですか？', a: '事前資料や配布資料のように、発表ではなく読まれるための資料のときです。ライブの発表では、詳細は話し手が担います。' }
      ]
    },
    'data-charts': {
      facts: [
        ['棒グラフ', 'カテゴリー間の量を比較する。並べ替え、軸はゼロから'],
        ['折れ線グラフ', '時間による変化を示す。時間は左から右へ'],
        ['円グラフ', '全体の内訳。大きさがはっきり違う少数の切れ目のときだけ読みやすい'],
        ['データインク', 'データを運ばないインクを取り除く：濃い目盛り線、3D、影、余分な凡例'],
        ['切り詰めた軸', 'ゼロから始まらない棒グラフの軸は、差を誇張する']
      ],
      pitfalls: [
        '同じくらいの大きさの切れ目が多い円グラフ。',
        '直接ラベルではなく、聞き手が色で照らし合わせる凡例。',
        'ゼロ以外の値から始まる棒。小さな差が大きく見える。',
        '単位や出典のないグラフ。',
        '1 つのグラフに複数のメッセージ。'
      ],
      uses: [
        'KPI レビュー：1 枚に強調した線か棒を 1 つ。',
        '予算申請：最大項目を強調した、並べ替え済みのコストの棒グラフ。',
        '状況報告：計画に対する進捗の折れ線。'
      ],
      interview: [
        { q: '関係者から「10 切れの 3D 円グラフにしてほしい」と言われました。どう応えますか？', a: 'まず、そのグラフが答えるべき問いを聞きます。たいていは比較なので、直接ラベルつきで重要な項目を強調した並べ替え済みの棒グラフを提案し、全データの表は付録に置きます。' },
        { q: 'なぜ棒グラフはゼロから始めなければならないのですか？', a: '人は棒をその長さで判断します。軸を切ると小さな差が大きく見え、数字が正しくても誤解を招きます。' }
      ]
    },
    'rehearsal-qa': {
      facts: [
        ['声に出したリハーサル', '立って、タイマーを使い、本番の速さで発表を通すこと'],
        ['録画', 'スマートフォンで 1 回分を撮ると、ペース、つなぎ言葉、つかえる箇所がわかる'],
        ['難しい質問リスト', 'いちばん聞かれたくない質問と、それぞれの短い回答案'],
        ['言い換える', '質問を短く繰り返し、会場全員に伝えると同時に自分でも確認すること'],
        ['後日回答の約束', '「まだわかりません。金曜までにお送りします」は、当て推量より信頼を保てる']
      ],
      pitfalls: [
        '頭の中で黙ってリハーサルする：実際に話すより必ず速くなる。',
        '長い発表を早口で解決しようとする。',
        '質問が終わる前に答え始める。',
        '長い回答で、質疑応答が二つ目の発表になる。',
        '後日の回答を約束して、送らない。'
      ],
      uses: [
        '顧客へのピッチやカンファレンスの発表の準備。',
        '質問の多いパネル面接や設計レビュー。',
        '一つの難しい質問で結果が決まるステアリングコミッティ。'
      ],
      interview: [
        { q: '発表中に敵対的な質問をされたら、どう対応しますか？', a: '落ち着いて最後まで聞き、核心の懸念を中立的な言葉で言い換え、事実に基づいて簡潔に答え、必要なら会議の後で詳しく話すことを申し出ます。' },
        { q: '質疑応答にどう備えますか？', a: '同僚と一緒にいちばん難しい質問を洗い出し、1〜2 文の回答案を用意し、出そうな質問には予備スライドを作り、「わかりません、…までに回答します」と言う練習をします。' }
      ]
    }
  });
})();
