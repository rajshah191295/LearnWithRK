/* Productivity & Habits track — Real world lessons (level 'pro'): the weekly review, fewer & better meetings,
 * designing your personal system.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); each step highlights the
 * note line(s) it illustrates (0-indexed, looked up by text with `at`; throws if a line is missing).
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest), so a
 * deep link or fast-forward lands on the same picture as live playback.
 * People are simple schematic SVG figures; all names and companies are fictional.
 * CSS: realworld.css (every class and id prefixed pd4-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var hm = function (min) { return min % 60 ? Math.floor(min / 60) + ' h ' + (min % 60) + ' m' : (min / 60) + ' h'; };

  /* step line lookup: at('text a', 'text b') -> index (or array of indexes) of the first note line containing each text */
  var finder = function (lines, name) {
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

  /* ---- a person: head, body, eyes, three mouths (ok / happy / sad) ---- */
  var FIG = '<svg class="pd4-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="pd4-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<circle class="pd4-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="pd4-eye" cx="27" cy="18.5" r="1.8"/><circle class="pd4-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="pd4-mo pd4-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="pd4-mo pd4-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="pd4-mo pd4-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b>' + name + '</b>' + (role ? '<small>' + role + '</small>' : ''), { w: 64, cls: 'pd4-fig ' + (cls || 'gray') + ' hidden' });
  };
  var mood = function (a, id, m) { a.rm(id, 'pd4-hap pd4-sad'); if (m) a.add(id, 'pd4-' + m); };
  var li = function (html, cls) { return '<div class="pd4-li' + (cls ? ' ' + cls : '') + '">' + html + '</div>'; };

  /* ---- a Mon–Fri week grid with time blocks (used by lessons 1 and 2) ---- */
  var DAYS = ['月', '火', '水', '木', '金'];
  var grid = function (h0, h1, rowH, colW) { return { h0: h0, h1: h1, rowH: rowH, colW: colW, x0: 40, y0: 26 }; };
  var gTop = function (g, s) { return g.y0 + (s - g.h0) * g.rowH; };
  var gHt = function (g, min) { return Math.max(min / 60 * g.rowH - 2, 4); };
  var gridHtml = function (g, blocks) {
    var out = DAYS.map(function (d, k) {
      return '<span class="pd4-gd" style="left:' + (g.x0 + k * g.colW) + 'px;width:' + (g.colW - 6) + 'px">' + d + '</span>';
    }).join('');
    for (var h = g.h0; h < g.h1; h++) {
      out += '<span class="pd4-gh" style="top:' + (gTop(g, h) - 6) + 'px">' + h + ':00</span>' +
        '<span class="pd4-gl" style="top:' + gTop(g, h) + 'px;left:' + g.x0 + 'px;width:' + (5 * g.colW - 6) + 'px"></span>';
    }
    return out + blocks.map(function (b) {
      if (b.s < g.h0 || b.s + b.m / 60 > g.h1) throw new Error('productivity realworld: block outside the grid: ' + b.id);
      return '<span id="' + b.id + '" class="pd4-blk ' + (b.cls || 'gray') + (gHt(g, b.m) < 14 ? ' pd4-tiny' : '') + '" style="left:' + (g.x0 + b.d * g.colW) + 'px;top:' + gTop(g, b.s) +
        'px;width:' + (g.colW - 8) + 'px;height:' + gHt(g, b.m) + 'px"><b>' + b.label + '</b></span>';
    }).join('');
  };
  /* check that no two blocks on the same day overlap */
  var noOverlap = function (blocks, name) {
    blocks.forEach(function (p, i) {
      blocks.forEach(function (q, j) {
        if (i < j && p.d === q.d && p.s < q.s + q.m / 60 && q.s < p.s + p.m / 60) throw new Error(name + ': blocks overlap');
      });
    });
  };

  var S = [];

  /* ======================= 1. The weekly review ======================= */
  var wrCode = [
    '# 週次レビュー · 毎週同じ枠で 45 分',
    '理由：見直さないリストは信頼されなくなる',
    'David Allen の Getting Things Done（GTD）より',
    '',
    '# 1. クリアにする（15 分）',
    '- すべてのインボックスをゼロに：メール、メモ、チャット',
    '- 各項目：削除・実行（2 分未満）・委任・保留',
    '- 頭の棚卸し：まだ頭の中にあることを書き出す',
    '',
    '# 2. 最新にする（15 分）',
    '- 振り返る：先週のカレンダー → フォローアップ',
    '- 先を見る：今後 2 週間 → 準備タスク',
    '- どのプロジェクトにも次の行動が 1 つある',
    '- 連絡待ちリストを確認し、遅れていれば催促',
    '',
    '# 3. 創造的になる（10 分）',
    '- いつか／たぶん：今始めるものは？',
    '- 今週のトップ 3 の成果を選ぶ',
    '- カレンダーにそのための時間を確保する',
    '',
    '# 4. 内省する（5 分）',
    '- うまくいったことは？ 妨げになったことは？',
    '- 来週に向けた小さな変更を 1 つ'
  ];
  var wrAt = finder(wrCode, 'weekly-review');
  var WR_PH = [['クリアにする', 15, 'blue'], ['最新にする', 15, 'purple'], ['創造的になる', 10, 'amber'], ['内省する', 5, 'green']];
  if (sum(WR_PH.map(function (p) { return p[1]; })) !== 45) throw new Error('weekly-review: phase minutes');
  var WR_IN = [['メール', 47], ['メモアプリ', 12], ['チャットのメンション', 9]];
  var WR_ROUTE = [['削除 / アーカイブ', 30, 'gray'], ['すぐやる · 2 分未満', 8, 'green'], ['任せる', 5, 'purple'], ['保留 → タスクリスト', 25, 'blue']];
  var WR_INN = sum(WR_IN.map(function (r) { return r[1]; }));
  if (WR_INN !== 68 || sum(WR_ROUTE.map(function (r) { return r[1]; })) !== WR_INN) throw new Error('weekly-review: inbox data');
  var WR_LOOPS = ['車の点検を予約', 'Ken のアイデアに返信', 'パスポート更新？', '母の誕生日プレゼント', '資料のスライド 4 を直す', '研修予算？'];
  var WR_CLOUD = [[24, 84], [190, 76], [14, 130], [200, 124], [30, 176], [206, 170]];
  if (WR_CLOUD.length !== WR_LOOPS.length) throw new Error('weekly-review: loops data');
  var WR_DEFER = WR_ROUTE[3][1];
  var WR_LAST = [['スプリントプランニング', '顧客との電話 · Nova Retail', 'Ken とコードレビュー', 'Ana と 1on1', 'チームのレトロ']];
  var WR_LAST_HIT = [1, 2, 4];
  var WR_FU = ['Nova との電話のメモを送る', 'Ken にお礼、修正 3 件を記録', 'レトロのアクションをタスクにする'];
  var WR_NEXT = [['', '歯医者 9:00', '', '取締役会資料の締め切り', ''], ['採用面接', '', 'Ana の送別会', '', '四半期末']];
  var WR_NEXT_HIT = [3, 5, 7];
  var WR_PREP = ['取締役会資料：火曜までに骨子', '採用面接：先に履歴書を 4 通読む', '送別会：火曜までにカードとプレゼント'];
  if (WR_LAST_HIT.length !== WR_FU.length || WR_NEXT_HIT.length !== WR_PREP.length) throw new Error('weekly-review: calendar data');
  var WR_PRJ = [['Q4 取締役会資料', '主要スライド 5 枚の骨子を作る'], ['エンジニア 2 名の採用', '求人票を書く'], ['オフィス移転', null],
    ['オンボーディングガイド', 'Ken にレビューを依頼'], ['ハーフマラソン', '短いランを 3 回計画']];
  var WR_FIX = 'Lee に見積もり 2 件をメールで依頼';
  var WR_WAIT = [['予算承認', '経理', 6], ['新しいノート PC', 'IT', 2]];
  var WR_LATE = 5;   /* nudge after this many days */
  if (WR_WAIT.filter(function (w) { return w[2] >= WR_LATE; }).length !== 1) throw new Error('weekly-review: waiting-for data');
  var WR_SOME = ['基礎的な日本語を学ぶ', 'チームのオフサイト', 'オンボーディング wiki を書き直す', 'ブログを始める'];
  var WR_PROMO = 1;
  var WR_TOP = [['木曜までに取締役会資料を送付', 'blue', '資料 · 集中'], ['求人票を公開', 'purple', '求人票 · 集中'], ['30 分ランを 3 回', 'green', 'ラン']];
  /* focus blocks for the top 3: [outcome, day, start hour, minutes] */
  var WR_BLK = [[0, 0, 9, 120], [0, 1, 9, 120], [1, 2, 14, 120], [2, 0, 17.5, 30], [2, 2, 17.5, 30], [2, 4, 17.5, 30]];
  var WR_HRS = WR_TOP.map(function (t, k) { return sum(WR_BLK.filter(function (b) { return b[0] === k; }).map(function (b) { return b[3]; })); });
  if (WR_HRS[0] !== 240 || WR_HRS[1] !== 120 || WR_HRS[2] !== 90) throw new Error('weekly-review: focus blocks');
  var WR_MTG = [[0, 13, 60, 'チーム定例'], [1, 14, 60, '顧客との電話'], [3, 10, 60, '1:1'], [4, 15, 60, 'レトロ'], [2, 10, 60, 'デザインレビュー']];
  var WR_G = grid(9, 18, 28, 98);
  var wrBlocks = WR_MTG.map(function (m, k) { return { id: 'pd4-wm' + k, d: m[0], s: m[1], m: m[2], label: m[3], cls: 'gray pd4-mtg' }; })
    .concat(WR_BLK.map(function (b, k) { return { id: 'pd4-wb' + k, d: b[1], s: b[2], m: b[3], label: WR_TOP[b[0]][2], cls: WR_TOP[b[0]][1] + ' pd4-off' }; }));
  noOverlap(wrBlocks, 'weekly-review');
  var WR_REF = [['うまくいったことは？', '毎日インボックスゼロ。資料の下書きを早めに開始'], ['妨げになったことは？', '水曜は会議が連続'], ['来週の変更 1 つ', '水曜 9–11 を集中時間として守る']];

  var calHtml = function (title, weeks, hits) {
    return '<div class="hd">' + title + '</div><div class="pd4-cal pd4-cal' + weeks.length + '">' +
      DAYS.map(function (d) { return '<span class="pd4-dh">' + d + '</span>'; }).join('') +
      weeks.map(function (w, wi) {
        return w.map(function (ev, di) {
          var hit = hits.indexOf(wi * 5 + di) >= 0;
          return '<span class="pd4-cell' + (hit ? ' pd4-hit' : '') + '">' + (ev ? '<i>' + ev + '</i>' : '') + '</span>';
        }).join('');
      }).join('') + '</div>';
  };
  var listCard = function (title, items, cls) {
    return '<div class="hd">' + title + '</div>' + items.map(function (t) { return li(t, cls); }).join('');
  };
  var prjHtml = function (fixed) {
    return '<div class="hd">プロジェクト · それぞれ次の行動を 1 つ</div>' + WR_PRJ.map(function (p) {
      var na = p[1] || (fixed ? WR_FIX : null);
      return '<div class="pd4-prj' + (na ? '' : ' pd4-miss') + (!p[1] && fixed ? ' pd4-fixed' : '') + '"><b>' + p[0] + '</b><span>' +
        (na ? '→ ' + na : '✗ 次の行動なし') + '</span></div>';
    }).join('') + '<div class="pd4-cnt">' + (fixed ? WR_PRJ.length : WR_PRJ.length - 1) + ' / ' + WR_PRJ.length + ' に次の行動あり</div>';
  };
  var WR_ALL = ['pd4-wbar', 'pd4-wmaya', 'pd4-whead', 'pd4-wwhy', 'pd4-wrt', 'pd4-wlist', 'pd4-wcal', 'pd4-wfu', 'pd4-wprj', 'pd4-wwait',
    'pd4-wsome', 'pd4-wtop', 'pd4-wwk', 'pd4-wleg', 'pd4-wref', 'pd4-wnext', 'pd4-wmoral'].concat(ids('pd4-wi', 3), ids('pd4-wl', WR_LOOPS.length));
  var wPhase = function (a, k) {
    WR_PH.forEach(function (p, j) {
      a.rm('pd4-wp' + j, 'pd4-on pd4-done');
      if (j < k) a.add('pd4-wp' + j, 'pd4-done');
      else if (j === k) a.add('pd4-wp' + j, 'pd4-on');
    });
  };
  var wLoopsCloud = function (a) { WR_LOOPS.forEach(function (t, k) { a.move('pd4-wl' + k, WR_CLOUD[k][0], WR_CLOUD[k][1]); a.rm('pd4-wl' + k, 'pd4-filed'); }); };
  var wLoopsList = function (a) { WR_LOOPS.forEach(function (t, k) { a.move('pd4-wl' + k, 396 + (k % 2) * 182, 132 + Math.floor(k / 2) * 56); a.add('pd4-wl' + k, 'pd4-filed'); }); };
  var wHead = function (a, clear) {
    a.text('pd4-whead', clear ? 'Maya の頭の中：<b>0</b> — すべてリストに' : 'Maya の頭の中：<b>' + WR_LOOPS.length + ' 件のオープンループ</b>');
    tone(a, 'pd4-whead', clear ? 'green' : 'amber');
  };
  var wInbox = function (a, empty) {
    WR_IN.forEach(function (r, k) {
      a.text('pd4-wic' + k, empty ? '✓ 0' : String(r[1]));
      if (empty) a.add('pd4-wi' + k, 'pd4-zero'); else a.rm('pd4-wi' + k, 'pd4-zero');
    });
  };
  var wBlocks = function (a, n) { WR_BLK.forEach(function (b, k) { if (k < n) a.rm('pd4-wb' + k, 'pd4-off'); else a.add('pd4-wb' + k, 'pd4-off'); }); };

  S.push({
    level: 'pro', id: 'weekly-review', title: '週次レビュー', pillar: '仕組み', file: 'weekly-review.md',
    tag: '週に 1 度、<b>クリアにし</b>、<b>最新にし</b>、<b>創造的になる</b>。自分のリストをもう一度信頼できるように。',
    code: wrCode.join('\n'),
    html: I('pd4-wbar', 30, 14, WR_PH.map(function (p, k) {
      return '<span id="pd4-wp' + k + '" class="pd4-ph ' + p[2] + '" style="flex:' + (p[1] + 20) + '"><b>' + (k + 1) + '</b> ' + p[0] + ' <small>' + p[1] + ' 分</small></span>';
    }).join(''), { w: 610, cls: 'pd4-bar hidden' }) +
      fig('pd4-wmaya', 130, 236, 'Maya', 'プロダクトリード', 'blue') +
      WR_LOOPS.map(function (t, k) { return I('pd4-wl' + k, WR_CLOUD[k][0], WR_CLOUD[k][1], t, { w: 170, cls: 'pd4-sticky hidden' }); }).join('') +
      I('pd4-whead', 30, 350, '', { w: 300, cls: 'pd4-tag amber hidden' }) +
      I('pd4-wwhy', 380, 80, '<div class="hd">金曜 15:00 · 45 分 · 毎週</div>' +
        li('自分との会議のように守る、固定の枠。') +
        li('やらないと：リストが古くなる → 頭が抱え込む → ストレス。', 'pd4-no') +
        li('やると：すべてが集まり、最新で、選ばれている。', 'pd4-yes'), { w: 380, cls: 'card blue hidden' }) +
      WR_IN.map(function (r, k) {
        return I('pd4-wi' + k, 40, 84 + k * 88, '<span>' + r[0] + '</span><b id="pd4-wic' + k + '">' + r[1] + '</b>', { w: 280, h: 70, cls: 'pd4-inbox blue hidden' });
      }).join('') +
      I('pd4-wrt', 360, 80, '<div class="hd">' + WR_INN + ' 件 · それぞれ 1 つの決定</div>' + WR_ROUTE.map(function (r) {
        return '<div class="pd4-rrow ' + r[2] + '"><span>' + r[0] + '</span><i style="width:' + Math.round(150 * r[1] / WR_ROUTE[0][1]) + 'px"></i><b>' + r[1] + '</b></div>';
      }).join(''), { w: 400, cls: 'card gray hidden' }) +
      I('pd4-wlist', 380, 80, '<div class="hd">タスクリスト · +' + WR_DEFER + ' 件保留、+' + WR_LOOPS.length + ' 件は頭の中から</div>' +
        '<div class="pd4-foot">頭が空っぽ → 心が落ち着く</div>', { w: 380, h: 270, cls: 'card blue hidden' }) +
      I('pd4-wcal', 30, 80, '', { w: 470, cls: 'card purple hidden' }) +
      I('pd4-wfu', 520, 80, '', { w: 250, cls: 'card purple hidden' }) +
      I('pd4-wprj', 30, 80, '', { w: 450, cls: 'card purple hidden' }) +
      I('pd4-wwait', 500, 80, '<div class="hd">連絡待ち</div>' + WR_WAIT.map(function (w) {
        var late = w[2] >= WR_LATE;
        return li('<b>' + w[0] + '</b> · ' + w[1] + '<br><small>依頼 ' + w[2] + ' 日前 → ' + (late ? '今日催促する' : '問題なし、待つ') + '</small>', late ? 'pd4-no' : '');
      }).join(''), { w: 270, cls: 'card amber hidden' }) +
      I('pd4-wsome', 30, 80, '<div class="hd">いつか／たぶん</div>' + WR_SOME.map(function (t, k) {
        return li(t + (k === WR_PROMO ? ' <small>→ 今始める：来月予算が出る</small>' : ''), k === WR_PROMO ? 'pd4-yes' : '');
      }).join(''), { w: 340, cls: 'card amber hidden' }) +
      I('pd4-wtop', 400, 80, '<div class="hd">今週のトップ 3 の成果</div>' + WR_TOP.map(function (t, k) {
        return '<div class="pd4-top ' + t[1] + '"><b>' + (k + 1) + '</b>' + t[0] + '</div>';
      }).join(''), { w: 370, cls: 'card amber hidden' }) +
      I('pd4-wwk', 30, 76, gridHtml(WR_G, wrBlocks), { w: 540, h: 284, cls: 'pd4-wk hidden' }) +
      I('pd4-wleg', 590, 76, '<div class="hd">確保した時間</div>' + WR_TOP.map(function (t, k) {
        return '<div class="pd4-leg ' + t[1] + '"><i></i><span>' + t[0] + '</span><b>' + hm(WR_HRS[k]) + '</b></div>';
      }).join('') + '<div class="pd4-leg gray pd4-mtgk"><i></i><span>既存の会議</span></div>', { w: 180, cls: 'card gray hidden' }) +
      I('pd4-wref', 30, 80, '<div class="hd">内省 · 5 分</div>' + WR_REF.map(function (r) {
        return '<div class="pd4-qa"><b>' + r[0] + '</b><span>' + r[1] + '</span></div>';
      }).join(''), { w: 600, cls: 'card green hidden' }) +
      I('pd4-wnext', 30, 318, '次の週次レビュー：<b>金曜 15:00</b> — すでにカレンダーに登録済み', { w: 600, cls: 'pd4-tag green hidden' }) +
      moral('pd4-wmoral', 'クリア、最新、創造：45 分で信頼できる 1 週間が手に入る'),
    steps: [
      { line: wrAt('# 週次レビュー', '理由：', 'David Allen'), say: 'Maya の頭は<b>やりかけのこと（open loops）</b>でいっぱいです。週次レビューは、すべてのリストを最新にするための固定の枠です。', run: function (a) {
        wPhase(a, -1); wLoopsCloud(a); mood(a, 'pd4-wmaya', 'sad'); wHead(a, false);
        paint(a, WR_ALL, 'pd4-wbar pd4-wmaya pd4-whead pd4-wwhy ' + ids('pd4-wl', WR_LOOPS.length).join(' '));
      }, wait: 3800 },
      { line: wrAt('- すべてのインボックス', '- 各項目'), say: '<b>クリアにする</b>：すべてのインボックスをゼロにします。各項目に決定を 1 つ下します。削除、実行、委任、保留のどれかです。', run: function (a) {
        wPhase(a, 0); wInbox(a, false);
        paint(a, WR_ALL, 'pd4-wbar pd4-wrt ' + ids('pd4-wi', 3).join(' '));
        a.later(900, function () { wInbox(a, true); });
      }, wait: 4000 },
      { line: wrAt('- 頭の棚卸し'), say: '<b>頭の棚卸し</b>：まだ頭の中にあることをすべて書き出し、タスクリストに入れます。', run: function (a) {
        wPhase(a, 0); wLoopsCloud(a); mood(a, 'pd4-wmaya', null); wHead(a, false);
        paint(a, WR_ALL, 'pd4-wbar pd4-wmaya pd4-whead pd4-wlist ' + ids('pd4-wl', WR_LOOPS.length).join(' '));
        a.later(500, function () { wLoopsList(a); mood(a, 'pd4-wmaya', 'hap'); wHead(a, true); });
      }, wait: 3800 },
      { line: wrAt('- 振り返る'), say: '<b>最新にする</b>：先週のカレンダーを振り返ります。会議のあとにはフォローアップが残ります。', run: function (a) {
        wPhase(a, 1);
        a.text('pd4-wcal', calHtml('先週', WR_LAST, WR_LAST_HIT));
        a.text('pd4-wfu', listCard('見つかったフォローアップ', WR_FU));
        paint(a, WR_ALL, 'pd4-wbar pd4-wcal pd4-wfu');
      }, wait: 3800 },
      { line: wrAt('- 先を見る'), say: '2 週間先まで見ます。来週木曜に締め切りがあれば、今週は<b>準備タスク</b>が必要です。', run: function (a) {
        wPhase(a, 1);
        a.text('pd4-wcal', calHtml('今後 2 週間', WR_NEXT, WR_NEXT_HIT));
        a.text('pd4-wfu', listCard('準備タスク', WR_PREP));
        paint(a, WR_ALL, 'pd4-wbar pd4-wcal pd4-wfu');
      }, wait: 3800 },
      { line: wrAt('- どのプロジェクトにも', '- 連絡待ち'), say: 'どのプロジェクトにも<b>次の行動が 1 つ</b>必要です。待ちが長すぎるものには、丁寧に催促します。', run: function (a) {
        wPhase(a, 1);
        a.text('pd4-wprj', prjHtml(false));
        paint(a, WR_ALL, 'pd4-wbar pd4-wprj pd4-wwait');
        a.later(1100, function () { a.text('pd4-wprj', prjHtml(true)); });
      }, wait: 4200 },
      { line: wrAt('- いつか', '- 今週の'), say: '<b>創造的になる</b>：いつか／たぶんリストを見直し、今週の<b>トップ 3 の成果</b>を選びます。', run: function (a) {
        wPhase(a, 2);
        paint(a, WR_ALL, 'pd4-wbar pd4-wsome pd4-wtop');
      }, wait: 3800 },
      { line: wrAt('- カレンダーに'), say: '次に、既存の会議の合間に、トップ 3 のための<b>時間を確保</b>します。時間のない目標はただの願いです。', run: function (a) {
        wPhase(a, 2); wBlocks(a, 0);
        paint(a, WR_ALL, 'pd4-wbar pd4-wwk pd4-wleg');
        WR_BLK.forEach(function (b, k) { a.later(300 + k * 220, function () { wBlocks(a, k + 1); }); });
      }, wait: 4000 },
      { line: wrAt('- うまくいった', '- 来週に向けた小さな変更'), say: '最後に 5 分間<b>内省</b>し、来週に向けた小さな変更を 1 つ決めます。', run: function (a) {
        wPhase(a, 3); wBlocks(a, WR_BLK.length);
        paint(a, WR_ALL, 'pd4-wbar pd4-wref pd4-wnext pd4-wmoral');
      }, wait: 4200 }
    ]
  });

  /* ======================= 2. Fewer, better meetings ======================= */
  var mhCode = [
    '# 1. 本当に会議が必要か？',
    '会議は決める・創る・つなぐためにする',
    '状況報告や FYI → 代わりに書く（ドキュメント、チャット）',
    'コスト：人数 × 時間 = 人時',
    '',
    '# 2. 定例会議を棚卸しする',
    '- 継続 · 短縮 · 非同期化 · 廃止',
    '- 既定は 30 分や 60 分ではなく 25 分か 50 分',
    '',
    '# 3. 残す会議を設計する',
    '目的：1 行で、決定で終わる',
    '- 時間配分付きのアジェンダを 2 日前に送る',
    '- 招待は決める人と貢献する人だけ',
    '- それ以外の人には議事メモを送る',
    '',
    '# 4. 運営する',
    '- 定刻に始め、目指す成果を再確認する',
    '- タイムキーパーとパーキングロット',
    '- 決定・担当者・期日をその場で記録',
    '',
    '# 5. フォロースルー',
    '- 議事メモは 24 時間以内に',
    '- 四半期ごとにカレンダーを再び棚卸し'
  ];
  var mhAt = finder(mhCode, 'meeting-hygiene');
  /* Leo's recurring meetings: name, minutes, people, verdict, new minutes per instance, instances [day, start hour] */
  var MH = [
    ['スタンドアップ', 30, 7, 'shorten', [15, 15, 15, 15, 15], [[0, 9.5], [1, 9.5], [2, 9.5], [3, 9.5], [4, 9.5]]],
    ['週次の進捗報告', 60, 8, 'async', [0], [[0, 10.5]]],
    ['プロジェクト定例', 60, 5, 'shorten', [50, 0], [[1, 14], [3, 14]]],
    ['1:1', 30, 2, 'keep', [30, 30, 30, 30], [[0, 15], [1, 11], [2, 15], [3, 11]]],
    ['デザインレビュー', 60, 6, 'shorten', [50], [[2, 10.5]]],
    ['ベンダーとの電話', 60, 4, 'keep', [60], [[3, 16]]],
    ['部門横断の情報共有', 60, 12, 'drop', [0], [[4, 11]]],
    ['ブレスト', 90, 6, 'shorten', [50], [[4, 14]]]
  ];
  var MH_SHORT = ['スタンドアップ', 'ステータス', '同期', '1:1', 'デザイン', 'ベンダー', 'FYI', 'アイデア'];
  var MH_V = { keep: ['keep', 'green'], shorten: ['shorten', 'amber'], async: ['make async', 'blue'], drop: ['drop', 'red'] };
  var MH_WRITE = [1, 6];   /* status / FYI meetings: write it instead */
  var MH_STATUS = 1, MH_WEEKS = 46;
  MH.forEach(function (m) { if (m[4].length !== m[5].length) throw new Error('meeting-hygiene: meeting data'); });
  var mhInst = [];
  MH.forEach(function (m, i) { m[5].forEach(function (p, j) { mhInst.push({ i: i, j: j, d: p[0], s: p[1], m: m[1], nm: m[4][j], id: 'pd4-mb' + i + '-' + j }); }); });
  var MH_BEFORE = sum(mhInst.map(function (b) { return b.m; }));
  var MH_AFTER = sum(mhInst.map(function (b) { return b.nm; }));
  var MH_PH_B = sum(mhInst.map(function (b) { return b.m * MH[b.i][2]; })) / 60;
  var MH_PH_A = sum(mhInst.map(function (b) { return b.nm * MH[b.i][2]; })) / 60;
  var MH_N_B = mhInst.length, MH_N_A = mhInst.filter(function (b) { return b.nm > 0; }).length;
  if (MH_BEFORE !== 720 || MH_AFTER !== 405 || MH_PH_B !== 70.5 || Math.round(MH_PH_A * 10) !== 309 || MH_N_B !== 16 || MH_N_A !== 13) throw new Error('meeting-hygiene: calendar data');
  var MH_SPH = MH[MH_STATUS][1] / 60 * MH[MH_STATUS][2];
  if (MH_SPH !== 8 || MH_SPH * MH_WEEKS !== 368) throw new Error('meeting-hygiene: cost data');
  var MH_G = grid(9, 17, 36, 86);
  var mhBlocks = mhInst.map(function (b) { return { id: b.id, d: b.d, s: b.s, m: b.m, label: MH_SHORT[b.i], cls: 'gray' }; });
  noOverlap(mhBlocks, 'meeting-hygiene');
  var MH_AG = [['目的 + 2 つの日程案', 5, 'Leo'], ['各日程のリスク', 10, 'Omar'], ['決定', 8, 'Leo'], ['担当者 + 次のステップ', 2, 'Rina']];
  var MH_AGT = sum(MH_AG.map(function (g) { return g[1]; }));
  var MH_REAL = [5, 9, 8, 2];
  if (MH_AGT !== 25 || sum(MH_REAL) > MH_AGT) throw new Error('meeting-hygiene: agenda data');
  var MH_PPL = [['Leo', '決定者 · プロダクト', 1], ['Omar', '日程 · エンジニアリング', 1], ['Rina', 'ローンチ計画', 1], ['Bea', 'サポート準備', 1],
    ['Chen', '営業', 0], ['Dana', '経理', 0], ['Ivo', 'デザイン', 0], ['Kofi', 'QA', 0], ['Mei', 'ドキュメント', 0]];
  var MH_IN = MH_PPL.filter(function (p) { return p[2]; }).length;
  if (MH_IN !== 4 || MH_PPL.length !== 9) throw new Error('meeting-hygiene: invite data');
  var MH_DEC = [['第 42 週にローンチ（日程 B）', 'Leo', '決定済み'], ['まず 50 人にベータ版', 'Omar', '来週金曜まで'], ['ローンチメールの下書き', 'Rina', '水曜まで']];
  var MH_PARK = ['EU の価格は？', '新ロゴの時期'];

  /* blocks: mode 'plain' | 'test' | 'verdict'; after = apply new lengths; focus = meeting index to glow (-1 none) */
  var mhPaint = function (a, mode, after, focus) {
    mhInst.forEach(function (b) {
      var m = MH[b.i], t = 'gray';
      if (mode === 'test') t = MH_WRITE.indexOf(b.i) >= 0 ? 'blue' : 'gray';
      if (mode === 'verdict') t = MH_V[m[3]][1];
      tone(a, b.id, t);
      var mins = after ? b.nm : b.m;
      a.css(b.id, 'height', gHt(MH_G, mins || b.m) + 'px');
      if (after && !b.nm) a.add(b.id, 'pd4-gone'); else a.rm(b.id, 'pd4-gone');
      if (gHt(MH_G, mins || b.m) < 14) a.add(b.id, 'pd4-tiny'); else a.rm(b.id, 'pd4-tiny');
      a.rm(b.id, 'pd4-focus pd4-dim');
      if (focus >= 0) a.add(b.id, b.i === focus ? 'pd4-focus' : 'pd4-dim');
    });
  };
  var mhPpl = function (a, split) {
    var nIn = 0, nOut = 0;
    MH_PPL.forEach(function (p, k) {
      var inside = !split || p[2], n = split ? (inside ? nIn++ : nOut++) : k;
      var x = (inside ? 46 : 426) + (n % 2) * 172, y = 118 + Math.floor(n / 2) * 44;
      a.move('pd4-mp' + k, x, y);
      tone(a, 'pd4-mp' + k, split ? (inside ? 'green' : 'gray') : 'blue');
    });
  };
  /* meeting in progress: n agenda items done; parking-lot chips and decisions appear as the agenda moves on */
  var MH_RUNK = [[], [], [0], [1, 'd0'], ['d1', 'd2']];
  var mhRun = function (a, n) {
    var on = {};
    MH_RUNK.slice(0, n + 1).forEach(function (l) { l.forEach(function (x) { on[x] = 1; }); });
    MH_AG.forEach(function (g, k) { if (k < n) a.rm('pd4-ma' + k, 'pd4-pend'); else a.add('pd4-ma' + k, 'pd4-pend'); });
    MH_PARK.forEach(function (p, k) { if (on[k]) a.rm('pd4-mk' + k, 'pd4-pend'); else a.add('pd4-mk' + k, 'pd4-pend'); });
    MH_DEC.forEach(function (d, k) { if (on['d' + k]) a.rm('pd4-md' + k, 'pd4-pend'); else a.add('pd4-md' + k, 'pd4-pend'); });
  };
  if (MH_RUNK.length !== MH_AG.length + 1) throw new Error('meeting-hygiene: run data');
  var MH_ALL = ['pd4-mcal', 'pd4-mside', 'pd4-mleg', 'pd4-mdes', 'pd4-mwhy', 'pd4-mgin', 'pd4-mgout', 'pd4-msave', 'pd4-mrun', 'pd4-mpark', 'pd4-mlog',
    'pd4-mnote', 'pd4-mbars', 'pd4-mmoral'].concat(ids('pd4-mp', MH_PPL.length));
  var sideHtml = function (title, rows) { return '<div class="hd">' + title + '</div>' + rows.map(function (r) { return li(r[0], r[1]); }).join(''); };
  var barRow = function (label, b, a, unit) {
    var w = function (v) { return Math.round(220 * v / b); };
    return '<div class="pd4-ba"><span>' + label + '</span><div><i class="red" style="width:' + w(b) + 'px"></i><em>' + unit(b) + '</em></div>' +
      '<div><i class="green" style="width:' + w(a) + 'px"></i><em>' + unit(a) + '</em></div></div>';
  };

  S.push({
    level: 'pro', id: 'meeting-hygiene', title: '会議を減らし、質を上げる', pillar: '会議', file: 'meetings.md',
    tag: 'カレンダーを棚卸しし、残す会議はすべて<b>短く、準備万端で、決める場</b>にします。',
    code: mhCode.join('\n'),
    html: I('pd4-mcal', 30, 74, gridHtml(MH_G, mhBlocks), { w: 470, h: 322, cls: 'pd4-wk hidden' }) +
      I('pd4-mside', 520, 74, '', { w: 250, cls: 'card gray hidden' }) +
      I('pd4-mleg', 30, 34, ['keep', 'shorten', 'async', 'drop'].map(function (k) {
        return '<span class="chip ' + MH_V[k][1] + '">' + MH_V[k][0] + '</span>';
      }).join(''), { w: 470, cls: 'pd4-row hidden' }) +
      I('pd4-mdes', 30, 74, '<div class="hd">招待 · ローンチ日を決める</div>' +
        '<div class="pd4-kv"><b>目的</b><span>ローンチを日程 A と日程 B のどちらにするか決める。</span></div>' +
        '<div class="pd4-kv"><b>成果</b><span>日程を 1 つ。次のステップごとに担当者を 1 人。</span></div>' +
        '<div class="pd4-kv"><b>事前資料</b><span>1 ページの選択肢資料、月曜に送付。</span></div>' +
        '<div class="pd4-ag">' + MH_AG.map(function (g) { return '<div><em>' + g[1] + ' 分</em><span>' + g[0] + '</span><small>' + g[2] + '</small></div>'; }).join('') + '</div>' +
        '<div class="pd4-cnt">合計 ' + MH_AGT + ' 分 · 水曜 14:00</div>', { w: 460, cls: 'card green hidden' }) +
      I('pd4-mwhy', 510, 74, sideHtml('なぜ 30 分でなく 25 分？', [
        ['仕事は与えられた時間いっぱいまで膨らみます。', ''],
        ['息をつき、移動し、次に備える 5 分の余裕。', 'pd4-yes'],
        ['30 分会議が連続すると、隙間がまったくない。', 'pd4-no']]), { w: 260, cls: 'card amber hidden' }) +
      I('pd4-mgin', 30, 74, '<div class="hd">招待 · 決める人・貢献する人</div>', { w: 360, h: 280, cls: 'card green hidden' }) +
      I('pd4-mgout', 410, 74, '<div class="hd">共有のみ · 議事メモを受け取る</div>', { w: 360, h: 280, cls: 'card gray hidden' }) +
      I('pd4-msave', 130, 366, '招待 9 人 → <b>' + MH_IN + '</b> 人 · 他の人の時間を ' + (MH_PPL.length - MH_IN) + ' × ' + MH_AGT + ' 分 = <b>' + hm((MH_PPL.length - MH_IN) * MH_AGT) + '</b> 節約', { w: 540, cls: 'pd4-tag green hidden' }) +
      MH_PPL.map(function (p, k) {
        return I('pd4-mp' + k, 46 + (k % 2) * 172, 118 + Math.floor(k / 2) * 44, '<b>' + p[0] + '</b><small>' + p[1] + '</small>', { w: 160, cls: 'pd4-person blue hidden' });
      }).join('') +
      I('pd4-mrun', 30, 74, '<div class="hd">水曜 14:00 · 定刻に開始</div>' +
        '<div class="pd4-kv"><b>成果</b><span>「14:25 までに日程を 1 つ決めます」</span></div>' +
        '<div class="pd4-kv"><b>タイムキーパー</b><span>Rina</span></div>' +
        '<div class="pd4-ag">' + MH_AG.map(function (g, k) { return '<div id="pd4-ma' + k + '" class="pd4-pend"><em>' + MH_REAL[k] + ' / ' + g[1] + ' 分</em><span>' + g[0] + '</span><small>✓</small></div>'; }).join('') + '</div>' +
        '<div class="pd4-cnt">終了 14:' + sum(MH_REAL) + ' · ' + (MH_AGT - sum(MH_REAL)) + ' 分前倒し</div>', { w: 360, cls: 'card blue hidden' }) +
      I('pd4-mpark', 410, 74, '<div class="hd">パーキングロット · 今ではなく後で</div><div class="pd4-row pd4-left">' + MH_PARK.map(function (p, k) {
        return '<span id="pd4-mk' + k + '" class="chip amber pd4-pend">' + p + '</span>';
      }).join('') + '</div>', { w: 360, cls: 'card amber hidden' }) +
      I('pd4-mlog', 410, 180, '<div class="hd">決定 · 担当者 · 期日</div>' + MH_DEC.map(function (d, k) {
        return '<div id="pd4-md' + k + '" class="pd4-dec pd4-pend"><span>' + d[0] + '</span><b>' + d[1] + '</b><em>' + d[2] + '</em></div>';
      }).join(''), { w: 360, cls: 'card green hidden' }) +
      I('pd4-mnote', 30, 74, '<div class="hd">議事メモ · 当日 16:10 に送付</div>' +
        '<div class="pd4-kv"><b>宛先</b><span>招待 4 人 + ' + (MH_PPL.length - MH_IN) + ' 人に共有</span></div>' +
        '<div class="pd4-kv"><b>決定</b><span>' + MH_DEC[0][0] + '</span></div>' +
        '<div class="pd4-kv"><b>アクション</b><span>' + MH_DEC.slice(1).map(function (d) { return d[0] + ' (' + d[1] + ', ' + d[2] + ')'; }).join(' · ') + '</span></div>' +
        '<div class="pd4-kv"><b>保留</b><span>' + MH_PARK.join(' · ') + '</span></div>', { w: 360, cls: 'card green hidden' }) +
      I('pd4-mbars', 410, 74, '<div class="hd">Leo の 1 週間 · 前 → 後</div>' +
        barRow('会議時間', MH_BEFORE, MH_AFTER, hm) +
        barRow('人時', MH_PH_B, MH_PH_A, function (v) { return v.toFixed(1) + ' h'; }) +
        barRow('会議', MH_N_B, MH_N_A, function (v) { return String(v); }) +
        '<div class="pd4-cnt">次の棚卸し：来四半期の第 1 週</div>', { w: 360, cls: 'card blue hidden' }) +
      moral('pd4-mmoral', '会議は減らし、準備は増やし、その場で決めて、書き残す'),
    steps: [
      { line: mhAt('# 1. 本当に会議が必要'), say: 'Leo のカレンダー：<b>' + MH_N_B + ' 件の会議</b>で、合計 ' + hm(MH_BEFORE) + ' を毎週使っています。集中作業のためのまとまった空き時間がありません。', run: function (a) {
        mhPaint(a, 'plain', false, -1);
        a.text('pd4-mside', sideHtml('いつもの 1 週間', [
          [MH_N_B + ' 件の定例会議', ''],
          ['<b>' + hm(MH_BEFORE) + '</b> を会議に', 'pd4-no'],
          ['空き時間は 30–60 分の細切れ', 'pd4-no']]));
        tone(a, 'pd4-mside', 'gray');
        paint(a, MH_ALL, 'pd4-mcal pd4-mside');
      }, wait: 4000 },
      { line: mhAt('コスト：'), say: '<b>コスト</b>を数えます。週次の進捗報告は ' + MH[MH_STATUS][2] + ' 人 × 1 時間 = ' + MH_SPH + ' 人時、毎週です。', run: function (a) {
        mhPaint(a, 'plain', false, MH_STATUS);
        a.text('pd4-mside', sideHtml('「週次の進捗報告」のコスト', [
          [MH[MH_STATUS][2] + ' 人 × 1 h = <b>' + MH_SPH + ' 人時</b>', ''],
          ['× ' + MH_WEEKS + ' 稼働週 = <b>' + (MH_SPH * MH_WEEKS) + ' h（年間）</b>', 'pd4-no'],
          ['≈ ' + Math.round(MH_SPH * MH_WEEKS / 40) + ' 週分（1 人のフルタイム）', 'pd4-no'],
          ['Leo の全会議：<b>' + MH_PH_B.toFixed(1) + ' 人時</b>（週あたり）', '']]));
        tone(a, 'pd4-mside', 'red');
        paint(a, MH_ALL, 'pd4-mcal pd4-mside');
      }, wait: 4400 },
      { line: mhAt('会議は決める', '状況報告や FYI'), say: '判断基準：<b>決める・創る・つなぐ</b>ために会議をします。状況報告や FYI は<b>書いて</b>共有すれば 3 分で読めます。', run: function (a) {
        mhPaint(a, 'test', false, -1);
        a.text('pd4-mside', sideHtml('会議が必要か？', [
          ['決める・創る・つなぐ → <b>会議する</b>', 'pd4-yes'],
          ['状況報告・FYI → <b>書く</b>', ''],
          ['週次の進捗報告 → 書面での更新', ''],
          ['部門横断の情報共有 → 議事メモを読む', '']]));
        tone(a, 'pd4-mside', 'blue');
        paint(a, MH_ALL, 'pd4-mcal pd4-mside');
      }, wait: 4000 },
      { line: mhAt('- 継続 · 短縮', '- 既定は'), say: '定例会議をすべて<b>棚卸し</b>します：継続、短縮、非同期化、廃止のいずれかです。既定の長さは短めの 25 分か 50 分にします。', run: function (a) {
        mhPaint(a, 'verdict', false, -1);
        a.text('pd4-mside', '<div class="hd">棚卸し</div>' + MH.map(function (m) {
          return '<div class="pd4-vrow ' + MH_V[m[3]][1] + '"><span>' + m[0] + '</span><b>' + MH_V[m[3]][0] + '</b></div>';
        }).join(''));
        tone(a, 'pd4-mside', 'gray');
        paint(a, MH_ALL, 'pd4-mcal pd4-mside pd4-mleg');
      }, wait: 4200 },
      { line: mhAt('- 継続 · 短縮'), say: '適用すると： ' + hm(MH_BEFORE) + ' → <b>' + hm(MH_AFTER) + '</b>。チームは週に ' + (MH_PH_B - MH_PH_A).toFixed(1) + ' 人時を取り戻します。', run: function (a) {
        mhPaint(a, 'verdict', false, -1);
        a.text('pd4-mside', sideHtml('棚卸し後', [
          ['会議： ' + MH_N_B + ' → <b>' + MH_N_A + '</b>', 'pd4-yes'],
          ['時間： ' + hm(MH_BEFORE) + ' → <b>' + hm(MH_AFTER) + '</b>', 'pd4-yes'],
          ['人時： ' + MH_PH_B.toFixed(1) + ' → <b>' + MH_PH_A.toFixed(1) + '</b>', 'pd4-yes'],
          ['空いた枠は集中時間に', '']]));
        tone(a, 'pd4-mside', 'green');
        paint(a, MH_ALL, 'pd4-mcal pd4-mside pd4-mleg');
        a.later(500, function () { mhPaint(a, 'verdict', true, -1); });
      }, wait: 4200 },
      { line: mhAt('目的：', '- 時間配分付きのアジェンダ'), say: '残す会議には、決定で終わる 1 行の<b>目的</b>と<b>時間配分付きのアジェンダ</b>を用意し、事前に送ります。', run: function (a) {
        paint(a, MH_ALL, 'pd4-mdes pd4-mwhy');
      }, wait: 4200 },
      { line: mhAt('- 招待は', '- それ以外の人'), say: '招待するのは<b>決める人か貢献する人</b>だけです。それ以外の人には議事メモを送り、時間を返します。', run: function (a) {
        mhPpl(a, false);
        paint(a, MH_ALL, 'pd4-mgin pd4-mgout ' + ids('pd4-mp', MH_PPL.length).join(' '));
        a.later(700, function () { mhPpl(a, true); a.show('pd4-msave'); });
      }, wait: 4000 },
      { line: mhAt('- 定刻に始め', '- タイムキーパー', '- 決定・担当者'), say: '運営：定刻に始め、時間を管理し、脇道の話題は<b>パーキングロット</b>へ。決定・担当者・期日はその場で書き留めます。', run: function (a) {
        mhRun(a, 0);
        paint(a, MH_ALL, 'pd4-mrun pd4-mpark pd4-mlog');
        range(MH_AG.length).forEach(function (k) { a.later(500 + k * 650, function () { mhRun(a, k + 1); }); });
      }, wait: 4400 },
      { line: mhAt('- 議事メモは', '- 四半期ごとに'), say: '議事メモは当日中に送り、四半期ごとにカレンダーを<b>再び棚卸し</b>します。会議はまた増えるからです。', run: function (a) {
        paint(a, MH_ALL, 'pd4-mnote pd4-mbars pd4-mmoral');
      }, wait: 4400 }
    ]
  });

  /* ======================= 3. Designing your personal system ======================= */
  var psCode = [
    '# 個人システム = 信頼できるいくつかの部品',
    '収集：いつも持ち歩くインボックス 1 つ',
    '見極め：これは何か？ 次の行動は？',
    'タスク：次の行動のリスト 1 つ',
    'カレンダー：時刻の決まった予定 + 集中ブロック',
    '資料：あとで検索できるメモ',
    '',
    '# 設計ルール',
    '- どの項目にも置き場所はちょうど 1 つ',
    '- ツールは少ないほうが、機能が多いより勝る',
    '- 正しい行動をいちばん簡単にする',
    '',
    '# リズムが仕組みを動かし続ける',
    '毎日：10 分の計画 + 10 分のシャットダウン',
    '毎週：週次レビュー',
    '四半期：目標と役割の確認',
    '',
    '# 製品のようにテストする',
    '- 1 週間運用し、つまずきを記録する',
    '- うまくいくことは残し、1 つ直して、繰り返す'
  ];
  var psAt = finder(psCode, 'personal-system');
  var PS_SC = [['メールのフラグ', 9], ['付箋', 7], ['ToDo アプリ A', 8], ['ToDo アプリ B', 4], ['チャットの「保存済み」', 5], ['ノート', 6], ['頭の中', 2]];
  var PS_POS = [[50, 92], [250, 80], [458, 92], [540, 178], [480, 262], [70, 262], [30, 178]];
  var PS_N = sum(PS_SC.map(function (s) { return s[1]; }));
  var PS_HOME = [['タスク', 'ToDo アプリ 1 つ', 22, 'blue'], ['カレンダー', '仕事用カレンダー', 6, 'purple'], ['資料', 'メモアプリ', 8, 'amber'], ['ゴミ箱', '削除、罪悪感なし', 5, 'gray']];
  if (PS_N !== 41 || PS_POS.length !== PS_SC.length || sum(PS_HOME.map(function (h) { return h[2]; })) !== PS_N) throw new Error('personal-system: item data');
  var PS_DROP = ['ToDo アプリ B', 'チャットの「保存済み」', '付箋', 'メールのフラグ'];
  if (PS_SC.length - PS_DROP.length - 1 !== 2) throw new Error('personal-system: tool data');   /* 7 places → 1 inbox + 4 homes; notebook & head feed the inbox */
  /* a day, 8:00–18:00: [start, minutes, label, tone] */
  var PS_DAY = [[8.5, 10, 'plan', 'amber'], [9, 120, '集中 · トップ 1', 'blue'], [11, 60, '会議', 'gray'], [12, 60, '昼食', 'gray'],
    [13, 120, '集中 · トップ 2', 'blue'], [15, 90, 'メール + 小さなタスク', 'gray'], [16.5, 50, '会議', 'gray'], [17.33, 10, 'shut down', 'green']];
  var PS_DX = 40, PS_DW = 700, PS_H0 = 8, PS_H1 = 18;
  var psX = function (h) { return Math.round(PS_DX + (h - PS_H0) / (PS_H1 - PS_H0) * PS_DW); };
  PS_DAY.forEach(function (b, k) { if (k && b[0] < PS_DAY[k - 1][0] + PS_DAY[k - 1][1] / 60 - 0.01) throw new Error('personal-system: day overlaps'); });
  var PS_R = [['毎日', '2 × 10 分', '1 日の計画 · 1 日の締めくくり', 20 * 5, 'amber'], ['毎週', '45 分', '週次レビュー', 45, 'blue'], ['四半期ごと', '2 h', '目標と役割 · やめること', 0, 'purple']];
  var PS_WEEK = sum(PS_R.map(function (r) { return r[3]; }));
  if (PS_WEEK !== 145) throw new Error('personal-system: rhythm minutes');
  var PS_EASY = [['収集', '「〜しなきゃ」という思いつき', 'スマホのホーム画面のインボックスウィジェット · 2 タップ', '頭が軽くなる'],
    ['朝の計画', '最初のコーヒー', 'ログイン時にタスクリストが開く', 'トップ 3 を書き出す'],
    ['シャットダウン', '17:20 のアラーム', '4 行のチェックリスト', '「今日はここまで」と言う'],
    ['集中ブロック', 'カレンダーのブロックが始まる', 'チャットを閉じ、スマホは引き出しへ', 'チェックを付ける']];
  var PS_LOG = [['インボックスをゼロに', [1, 1, 1, 1, 1]], ['朝の計画', [1, 1, 0, 1, 0]], ['シャットダウン', [1, 0, 1, 1, 1]]];
  var psRate = PS_LOG.map(function (r) { return Math.round(100 * sum(r[1]) / r[1].length); });
  var PS_ALLD = sum(PS_LOG.map(function (r) { return sum(r[1]); }));
  if (psRate.join() !== '100,60,80' || PS_ALLD !== 12) throw new Error('personal-system: test-week data');
  var PS_FRIC = [['水', '朝の会議 → 朝の計画を飛ばした'], ['木', 'タスクがチャットに残った → また置き場所が 2 つに'], ['金', '計画を飛ばした：金曜は「短すぎる」と感じた']];
  var PS_LOOP = [['残す', 'インボックスウィジェット · シャットダウンのアラーム', 'green'], ['1 つ直す', '翌日の計画をシャットダウン中に立てる', 'amber'], ['繰り返す', '来週のレビューで確認する', 'blue']];

  var PS_ALL = ['pd4-psam', 'pd4-pq', 'pd4-pin', 'pd4-pcl', 'pd4-prule', 'pd4-pday', 'pd4-pplan', 'pd4-pshut', 'pd4-prt', 'pd4-peasy',
    'pd4-ptest', 'pd4-plog', 'pd4-pmoral'].concat(ids('pd4-ps', PS_SC.length), ids('pd4-ph', 4), ids('pd4-pr', 3), ids('pd4-pl', 3));
  var PS_FLOW = 'pd4-pin pd4-pcl ' + ids('pd4-ph', 4).join(' ');
  var psScatter = function (a) { PS_SC.forEach(function (s, k) { a.move('pd4-ps' + k, PS_POS[k][0], PS_POS[k][1]); }); };
  var psHomes = function (a, filled) {
    PS_HOME.forEach(function (h, k) { a.text('pd4-phc' + k, filled ? String(h[2]) : '0'); });
    a.text('pd4-pinc', filled ? '0' : String(PS_N));
  };
  var psWires = function (a, on) { range(5).forEach(function (k) { if (on) a.draw('pd4-pw' + k); else a.rm('pd4-pw' + k, 'drawn'); }); a.rm('pd4-pa0 pd4-pa1 pd4-pa2', 'drawn'); };
  var psOne = function (a, on) { if (on) a.add(ids('pd4-ph', 4).join(' ') + ' pd4-pin', 'pd4-one'); else a.rm(ids('pd4-ph', 4).join(' ') + ' pd4-pin', 'pd4-one'); };

  S.push({
    level: 'pro', id: 'personal-system', title: '個人システムを設計する', pillar: '仕組み', file: 'my-system.md',
    tag: 'インボックス 1 つ、すべての項目に置き場所 1 つ、シンプルな<b>毎日・毎週・四半期のリズム</b>。そして製品のようにテストします。',
    code: psCode.join('\n'),
    html: svg(wire('pd4-pw0', 'M 190 205 L 246 205', {}) +
      PS_HOME.map(function (h, k) { return wire('pd4-pw' + (k + 1), 'M 380 205 C 415 205, 415 ' + (102 + k * 78) + ', 446 ' + (102 + k * 78), {}); }).join('') +
      wire('pd4-pa0', 'M 262 170 L 288 170', {}) + wire('pd4-pa1', 'M 512 170 L 538 170', {}) +
      wire('pd4-pa2', 'M 650 232 C 650 300, 150 300, 150 236', { cls: 'dashed' })) +
      fig('pd4-psam', 368, 168, 'Sam', 'チームリーダー', 'purple') +
      PS_SC.map(function (s, k) { return I('pd4-ps' + k, PS_POS[k][0], PS_POS[k][1], s[0] + ' <b>' + s[1] + '</b>', { w: 150, cls: 'pd4-sticky hidden' }); }).join('') +
      I('pd4-pq', 210, 344, '<b>' + PS_N + ' 件の未完了項目</b>が <b>' + PS_SC.length + ' か所</b>に · 「あれ、どこに置いた？」', { w: 380, cls: 'pd4-tag red hidden' }) +
      I('pd4-pin', 40, 160, '<span>インボックス</span><b id="pd4-pinc">' + PS_N + '</b><small>収集 · スマホ + 紙</small>', { w: 150, h: 92, cls: 'pd4-box blue hidden' }) +
      I('pd4-pcl', 250, 160, '<span>見極め</span><small>これは何？<br>次の行動は？</small>', { w: 130, h: 92, cls: 'pd4-box amber pd4-dia hidden' }) +
      PS_HOME.map(function (h, k) {
        return I('pd4-ph' + k, 450, 72 + k * 78, '<span>' + h[0] + '</span><b id="pd4-phc' + k + '">' + h[2] + '</b><small>' + h[1] + '</small>', { w: 200, h: 62, cls: 'pd4-box pd4-home ' + h[3] + ' hidden' });
      }).join('') +
      I('pd4-prule', 40, 280, '<div class="hd">どの項目にも置き場所は 1 つだけ</div>' +
        li(PS_SC.length + ' か所 → インボックス 1 つ + ' + PS_HOME.length + ' つの置き場所', 'pd4-yes') +
        li(PS_DROP.map(function (t) { return '<s>' + t + '</s>'; }).join(' · '), 'pd4-no'), { w: 330, cls: 'card green hidden' }) +
      I('pd4-pday', 30, 76, '<div class="hd">Sam の 1 日</div><div class="pd4-day">' +
        range(PS_H1 - PS_H0 + 1).map(function (k) { return '<span class="pd4-dt" style="left:' + (psX(PS_H0 + k) - PS_DX) + 'px">' + (PS_H0 + k) + '</span>'; }).join('') +
        PS_DAY.map(function (b) {
          return '<i class="' + b[3] + (b[1] < 30 ? ' pd4-thin' : '') + '" style="left:' + (psX(b[0]) - PS_DX) + 'px;width:' + Math.max(psX(b[0] + b[1] / 60) - psX(b[0]) - 2, 6) + 'px">' + (b[1] >= 50 ? b[2] : '') + '</i>';
        }).join('') + '</div><div class="pd4-dmark"><span class="amber" style="left:' + (psX(PS_DAY[0][0]) - PS_DX - 30) + 'px">↑ 10 分の計画</span>' +
        '<span class="green" style="left:' + (psX(PS_DAY[7][0]) - PS_DX - 90) + 'px">10 分のシャットダウン ↑</span></div>', { w: 740, cls: 'card gray hidden' }) +
      I('pd4-pplan', 30, 230, '<div class="hd">朝の計画 · 8:30</div>' + li('今日のカレンダーを確認') + li('タスクリストからトップ 3 を選ぶ') + li('それらを集中ブロックに入れる'), { w: 360, cls: 'card amber hidden' }) +
      I('pd4-pshut', 410, 230, '<div class="hd">シャットダウン · 17:20</div>' + li('やり残しをインボックスに入れる') + li('明日のカレンダーをざっと見る') + li('「今日はここまで」と言って、やめる'), { w: 360, cls: 'card green hidden' }) +
      PS_R.map(function (r, k) {
        return I('pd4-pr' + k, 30 + k * 250, 80, '<span class="pd4-rk">' + r[0] + '</span><b>' + r[1] + '</b><small>' + r[2] + '</small>', { w: 230, h: 150, cls: 'pd4-box pd4-rh ' + r[4] + ' hidden' });
      }).join('') +
      I('pd4-prt', 130, 260, '≈ <b>' + hm(PS_WEEK) + '</b>／週（+ 四半期ごとに 2 h）で、システム全体を信頼できる状態に保てる', { w: 540, cls: 'pd4-tag green hidden' }) +
      I('pd4-peasy', 30, 76, '<div class="pd4-et"><b>習慣</b><b>きっかけ</b><b>簡単にする工夫</b><b>報酬</b></div>' + PS_EASY.map(function (r) {
        return '<div class="pd4-et"><b>' + r[0] + '</b><span>' + r[1] + '</span><span>' + r[2] + '</span><span>' + r[3] + '</span></div>';
      }).join(''), { w: 740, cls: 'card blue hidden' }) +
      I('pd4-ptest', 30, 76, '<div class="hd">テスト週 · 実行できた？</div><div class="pd4-tt"><span></span>' +
        DAYS.map(function (d) { return '<em>' + d + '</em>'; }).join('') + '<em>達成率</em></div>' +
        PS_LOG.map(function (r, k) {
          return '<div class="pd4-tt"><span>' + r[0] + '</span>' + r[1].map(function (v) { return '<i class="' + (v ? 'pd4-ok' : 'pd4-x') + '">' + (v ? '✓' : '✗') + '</i>'; }).join('') +
            '<b class="' + (psRate[k] >= 80 ? 'pd4-ok' : 'pd4-x') + '">' + psRate[k] + '%</b></div>';
        }).join('') + '<div class="pd4-cnt">' + PS_ALLD + ' / ' + (PS_LOG.length * 5) + ' の習慣を実行 · 最も弱い：朝の計画</div>', { w: 460, cls: 'card gray hidden' }) +
      I('pd4-plog', 510, 76, '<div class="hd">つまずきログ</div>' + PS_FRIC.map(function (f) { return li('<b>' + f[0] + '</b> ' + f[1]); }).join(''), { w: 260, cls: 'card amber hidden' }) +
      PS_LOOP.map(function (l, k) {
        return I('pd4-pl' + k, 40 + k * 250, 110, '<span class="pd4-rk">' + (k + 1) + ' · ' + l[0] + '</span><small>' + l[1] + '</small>', { w: 220, h: 120, cls: 'pd4-box pd4-rh pd4-loop ' + l[2] + ' hidden' });
      }).join('') +
      moral('pd4-pmoral', '続けられるほどシンプルで、頭を空にできるほど信頼できる'),
    steps: [
      { line: psAt('# 個人システム'), say: 'Sam には <b>' + PS_N + ' 件の未完了項目</b>が ' + PS_SC.length + ' か所に散らばっています。だから、どれも完全には信頼できません。', run: function (a) {
        psWires(a, false); psOne(a, false); psScatter(a); psHomes(a, false); mood(a, 'pd4-psam', 'sad'); a.move('pd4-psam', 368, 168);
        paint(a, PS_ALL, 'pd4-psam pd4-pq ' + ids('pd4-ps', PS_SC.length).join(' '));
      }, wait: 3800 },
      { line: psAt('収集：'), say: '<b>収集</b>：いつも持ち歩くインボックスを 1 つ。まずは仕分けせず、すべてそこへ入れます。', run: function (a) {
        psWires(a, false); psOne(a, false); psScatter(a); psHomes(a, false);
        paint(a, PS_ALL, 'pd4-pin ' + ids('pd4-ps', PS_SC.length).join(' '));
        a.later(300, function () { PS_SC.forEach(function (s, k) { a.move('pd4-ps' + k, 40, 186); }); });
        a.later(1100, function () { a.hide(ids('pd4-ps', PS_SC.length)); a.flash('pd4-pin'); });
      }, wait: 3600 },
      { line: psAt('見極め：', 'タスク：', 'カレンダー：', '資料：'), say: '各項目は 1 度だけ<b>見極め</b>、振り分けます：タスク、カレンダーの予定、資料、またはゴミ箱へ。', run: function (a) {
        psOne(a, false); psHomes(a, false);
        paint(a, PS_ALL, PS_FLOW);
        psWires(a, true);
        PS_HOME.forEach(function (h, k) { a.later(400 + k * 250, function () { a.send('pd4-pcl', 'pd4-ph' + k, String(h[2])); }); });
        a.later(1500, function () { psHomes(a, true); });
      }, wait: 4200 },
      { line: psAt('- どの項目にも', '- ツールは少ない'), say: '<b>1 項目に置き場所 1 つ</b>： ' + PS_SC.length + ' か所が、インボックス 1 つと置き場所 ' + PS_HOME.length + ' つにまとまります。ツールが減れば、探す手間も減ります。', run: function (a) {
        psWires(a, true); psHomes(a, true); psOne(a, true);
        paint(a, PS_ALL, PS_FLOW + ' pd4-prule');
      }, wait: 4000 },
      { line: psAt('毎日：'), say: '<b>毎日のリズム</b>：朝 10 分で計画し、夕方 10 分で 1 日を締めくくります。', run: function (a) {
        psWires(a, false);
        paint(a, PS_ALL, 'pd4-pday pd4-pplan pd4-pshut');
      }, wait: 4200 },
      { line: psAt('毎日：', '毎週：', '四半期：'), say: '3 つの<b>リズム</b>がシステムを生かし続けます：毎日、毎週、四半期ごと。合計で週に約 ' + hm(PS_WEEK) + ' です。', run: function (a) {
        psWires(a, false);
        paint(a, PS_ALL, ids('pd4-pr', 3).join(' ') + ' pd4-prt');
      }, wait: 4000 },
      { line: psAt('- 正しい行動を'), say: '<b>習慣のループ</b>を使います：明確なきっかけ、正しい行動への低い手間、そして小さな報酬です。', run: function (a) {
        psWires(a, false);
        paint(a, PS_ALL, 'pd4-peasy');
      }, wait: 4400 },
      { line: psAt('- 1 週間運用し'), say: '1 週間<b>テスト</b>します。何が起きたかを記録し、つまずきをログに残します。責めずに、ただのデータとして。', run: function (a) {
        psWires(a, false);
        paint(a, PS_ALL, 'pd4-ptest pd4-plog');
      }, wait: 4400 },
      { line: psAt('- うまくいくことは残し'), say: 'そして<b>改善を繰り返します</b>：うまくいくことは残し、1 つ直し、翌週にまた確認します。', run: function (a) {
        psWires(a, false);
        mood(a, 'pd4-psam', 'hap'); a.move('pd4-psam', 368, 296);
        paint(a, PS_ALL, ids('pd4-pl', 3).join(' ') + ' pd4-psam pd4-pmoral');
        a.draw('pd4-pa0 pd4-pa1 pd4-pa2');
      }, wait: 4200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'weekly-review': {
      facts: [
        ['起源', '週次レビューは David Allen の Getting Things Done（GTD）手法の中核となる習慣'],
        ['3 つのフェーズ', 'クリアにする（インボックスを空に）、最新にする（カレンダー、プロジェクト、連絡待ち）、創造的になる（いつか／たぶん、新しいアイデア）'],
        ['オープンループ', '書き出していない未完了の約束は、注意を引っ張り続けがち'],
        ['次の行動', 'プロジェクトで次にやる、目に見える具体的な一歩。「オフィス移転」ではなく「Lee に見積もりをメールで依頼」'],
        ['時間', '多くの人は 30–90 分必要。固定の枠（金曜の午後や月曜の朝が多い）にすると定着する']
      ],
      pitfalls: [
        'レビュー中に、何をすべきかを決める代わりに作業そのものをしてしまう。',
        '忙しい週に飛ばす。まさにそういう週こそ最も役立つのに。',
        '次の行動がないプロジェクト：静かに止まってしまう。',
        '「最優先事項」を 10 個選ぶ：3 つでもすでに多い。',
        '成果を計画しても、そのためのカレンダー時間を確保しない。'
      ],
      uses: [
        'チームリーダーが月曜に短いチーム版を実施：成果、障害、チームのトップ 3。',
        'フリーランスが週に 1 回、すべての顧客案件と請求書を確認する。',
        '学生が今後 2 週間の締め切りを確認し、勉強ブロックを計画する。'
      ],
      interview: [
        { q: '多くのプロジェクトを同時にどう管理していますか？', a: '信頼できるリスト 1 つと週次レビューです。インボックスを空にし、先週と来週のカレンダーを確認し、すべてのプロジェクトに次の行動があることを確かめてから、今週のトップ 3 を選んで時間を確保します。' },
        { q: '1 週間の休暇から戻ると、メールが 300 通たまっていました。どうしますか？', a: 'ミニ週次レビューとして扱います。送信者やスレッドごとに並べ、大半は削除かアーカイブし、2 分で済むものはすぐやり、委任できるものは委任し、残りはタスクリストに保留してから、1 週間の計画を立て直します。' }
      ]
    },

    'meeting-hygiene': {
      facts: [
        ['人時', '会議のコスト = 人数 × 時間。8 人で 1 時間の会議は 8 時間分の仕事に相当'],
        ['会議をする正当な理由', '決める、一緒に創る、関係を築く。状況を読み上げるためではない'],
        ['スピーディーミーティング', '多くのカレンダーツールは既定を 25 / 50 分にでき、会議の合間に短い休憩が取れる'],
        ['パーキングロット', '本題から外れた論点を書き留める、見えるリスト。会議を脱線させずに論点を残せる'],
        ['パーキンソンの法則', '仕事は使える時間いっぱいまで膨らむ。会議時間も同じ']
      ],
      pitfalls: [
        '「念のため」に人を招待する。代わりに議事メモを送る。',
        'アジェンダがなく、会議が決定のない議論になる。',
        '決定しても書き残さず、翌週また議論し直す。',
        '進捗報告会議を、書面での更新に置き換えずにやめてしまう。',
        '誰も責任を持たず、見直しもしない定例会議。'
      ],
      uses: [
        '週次の進捗報告の電話を、共有ドキュメントでの短い書面更新に置き換える。',
        '四半期ごとの「カレンダー大掃除」で、各チームリーダーがすべての定例会議を見直す。',
        '意思決定会議を毎回 1 行の目的から始め、担当者と期日で締めくくる。'
      ],
      interview: [
        { q: 'チームが「ディープワークの時間がない」と言っています。まず何を試しますか？', a: '定例会議の棚卸しです。各会議の人時を数え、継続、短縮、非同期化、廃止を 1 つずつ決め、空いた枠は集中時間として守ります。四半期後にもう一度見直します。' },
        { q: '効果的な意思決定会議はどう運営しますか？', a: '1 行の目的と事前資料を前もって送り、招待するのは意思決定者と貢献者だけにします。時間配分付きのアジェンダとパーキングロットを用意し、決定・担当者・期日をその場で記録して当日中に送ります。' }
      ]
    },

    'personal-system': {
      facts: [
        ['収集', '頭の中のものを信頼できるインボックスに出すこと。インボックスはすぐ手が届くものに（スマホのウィジェット、ノート）'],
        ['見極め', '各項目が何を意味し、次の行動は何かを決めること。見るたびにではなく 1 度だけ'],
        ['置き場所', 'タスクリスト、カレンダー（時刻の決まった予定だけ）、資料メモ、ゴミ箱'],
        ['シャットダウンの儀式', '1 日の終わりの短いルーチン（Cal Newport が広めた）。未完了のことを閉じて、休めるようにする'],
        ['習慣のデザイン', 'きっかけ、ルーチン、報酬。そして良い行動は簡単に、悪い行動は難しくする（James Clear の『Atomic Habits』のように）']
      ],
      pitfalls: [
        'シンプルな仕組みを 1 つ使いこなす代わりに、毎月アプリを乗り換える。',
        '「やるべき」タスクをカレンダーに入れる。予定が埋まり、毎日ずれていく。',
        '初日から完璧なシステムを作る。たいていは小さく始めたほうがうまくいく。',
        'タスクをチャット、メール、付箋にも置いておく。置き場所が 2 つなら、置き場所がないのと同じ。',
        '失敗をデータとして扱わず、自分を責める。'
      ],
      uses: [
        '新しい仕事を始める：最初の週にインボックス 1 つ、タスクリスト 1 つ、リズムを整える。',
        '親が仕事と家庭のタスクを、1 つのリストと共有カレンダーでまとめる。',
        'チームでタスクの置き場所（トラッカー 1 つ）と決定の置き場所（ドキュメント 1 つ）を合意する。'
      ],
      interview: [
        { q: '自分の仕事をどう整理しているか説明してください。', a: '収集用のインボックス 1 つ、すばやい見極めのステップ、タスクリスト 1 つ、時刻の決まった予定と集中ブロックだけを入れるカレンダー、そして資料メモです。毎日の計画とシャットダウン、週次レビュー、四半期ごとの目標確認で仕組みを維持しています。' },
        { q: '自分のシステムがすぐに崩れてしまいます。どう直しますか？', a: '製品のように扱います。1 週間運用し、崩れる場所を記録し、うまくいくことは残して、一度に 1 つだけ変えます。多くの場合、正しい行動をより簡単にすることで直ります。' }
      ]
    }
  });
})();
