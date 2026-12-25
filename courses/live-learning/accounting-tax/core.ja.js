/* Accounting, Audit & Tax for System Builders track: Foundations lessons (level 'core'):
 * double entry as data, journal → ledger → trial balance → statements, the chart of accounts, accruals.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; notes are [key, text] pairs and steps find
 * their lines by key (keys are never translated), so Japanese stays aligned.
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest), so a
 * deep link or jump lands on the same picture as playback.
 * Numbers on stage come from fixed data below, with checks that throw if they drift.
 * People, companies and figures are fictional examples (Kumo Labs K.K., Aoba Clinic ...).
 * General education, not accounting, tax or legal advice.
 * This file also defines window.TACC, the helper kit the other level files of this track reuse
 * (core.js always loads first). CSS: core.css (every class and id prefixed taccounting-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  /* ======================= helper kit (shared by the whole track) ======================= */
  var TONES = 'gray blue green red amber purple';
  var T = window.TACC = {
    I: I, svg: svg, wire: wire, TONES: TONES,
    tone: function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); },
    range: function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; },
    ids: function (p, n) { return T.range(n).map(function (k) { return p + k; }); },
    sum: function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); },
    /* f('Stock {0} → {1}', 50, 30): one translatable sentence with numbered slots */
    f: function (s) { var args = arguments; return s.replace(/\{(\d+)\}/g, function (m, k) { return String(args[+k + 1]); }); },
    num: function (n) { return (n < 0 ? '−' : '') + Math.abs(Math.round(n)).toLocaleString('en-US'); },
    yen: function (n) { return (n < 0 ? '−¥' : '¥') + Math.abs(Math.round(n)).toLocaleString('en-US'); },
    hd: function (t) { return '<div class="hd">' + t + '</div>'; },
    li: function (html, cls) { return '<div class="taccounting-li' + (cls ? ' ' + cls : '') + '">' + html + '</div>'; },
    small: function (html) { return '<div class="taccounting-small">' + html + '</div>'; },
    moral: function (id, x, y, w, text) { return I(id, x, y, '<span>' + text + '</span>', { w: w, cls: 'moral taccounting-moral hidden' }); },
    check: function (ok, name) { if (!ok) throw new Error('accounting-tax ' + name + ': data drifted'); },
    /* the side card: a heading and up to four items; an item is 'html' or ['html', 'taccounting-yes|no|warn'] */
    side: function (a, id, title, items) {
      a.text(id, T.hd(title) + items.map(function (x) { return typeof x === 'string' ? T.li(x) : T.li(x[0], x[1]); }).join(''));
    },
    sideBox: function (id) { return I(id, 490, 20, '', { w: 290, h: 366, cls: 'card gray taccounting-side hidden' }); },
    /* a table: cols = [[label, 'n'|'c'|''], ...]; rows = [[cell, ...], ...]; rcls(k) -> row class */
    tbl: function (cols, rows, rcls) {
      var h = '<table class="taccounting-t"><tr>' + cols.map(function (c) { return '<th class="' + (c[1] || '') + '">' + c[0] + '</th>'; }).join('') + '</tr>';
      rows.forEach(function (r, k) {
        var rc = typeof rcls === 'function' ? rcls(k, r) : (rcls && rcls[k]) || '';
        h += '<tr class="' + rc + '">' + r.map(function (v, j) { return '<td class="' + (cols[j][1] || '') + '">' + v + '</td>'; }).join('') + '</tr>';
      });
      return h + '</table>';
    },
    /* notes panel from [key, text] pairs; at('k1', 'k2') -> line index (or array) by key */
    notes: function (name, pairs) {
      var keys = pairs.map(function (p) { return p[0]; });
      return {
        code: pairs.map(function (p) { return p[1]; }).join('\n'),
        at: function () {
          var out = [];
          for (var k = 0; k < arguments.length; k++) {
            var i = keys.indexOf(arguments[k]);
            if (i < 0) throw new Error('accounting-tax ' + name + ': no note line ' + arguments[k]);
            out.push(i);
          }
          return out.length === 1 ? out[0] : out;
        }
      };
    },
    /* show exactly the ids in `on` (space separated string or array) among `all` */
    paint: function (a, all, on) {
      var list = T.split(on), keep = {};
      list.forEach(function (k) { keep[k] = 1; });
      var off = all.filter(function (k) { return !keep[k]; });
      if (off.length) a.hide(off);
      if (list.length) a.show(list);
    },
    /* draw exactly the wires in `on` among `all` */
    wires: function (a, all, on) {
      var list = T.split(on), keep = {};
      list.forEach(function (k) { keep[k] = 1; });
      all.forEach(function (k) { if (keep[k]) a.draw(k); else a.rm(k, 'drawn'); });
    },
    /* add class c to exactly the ids in `on` among `all` */
    mark: function (a, all, on, c) {
      var list = T.split(on), keep = {};
      list.forEach(function (k) { keep[k] = 1; });
      all.forEach(function (k) { if (keep[k]) a.add(k, c); else a.rm(k, c); });
    },
    split: function (on) { return [].concat(on).join(' ').split(/\s+/).filter(Boolean); },
    line: function (x1, y1, x2, y2) { return 'M ' + x1 + ' ' + y1 + ' L ' + x2 + ' ' + y2; },

    /* ---- accounting helpers ---- */
    /* the track's small chart of accounts: code -> name (codes are keys; names are display only) */
    ACC: {
      '1100': '現金預金', '1200': '売掛金', '1300': '前払費用', '1400': '仮払消費税',
      '1500': '器具備品', '1510': '減価償却累計額',
      '2100': '買掛金', '2200': '未払費用', '2300': '前受金', '2400': '仮受消費税',
      '3100': '資本金', '3200': '利益剰余金',
      '4100': '収益',
      '5100': '地代家賃', '5200': 'サーバー費', '5300': '減価償却費', '5400': '保険料'
    },
    acc: function (code) { return code + ' ' + T.ACC[code]; },
    /* type from the first digit of the code: 1 asset, 2 liability, 3 equity, 4 revenue, 5 expense */
    kind: function (code) { return ['', 'asset', 'liability', 'equity', 'revenue', 'expense'][+code.charAt(0)]; },
    /* lines = [[code, debit, credit], ...] */
    drTotal: function (lines) { return T.sum(lines.map(function (l) { return l[1]; })); },
    crTotal: function (lines) { return T.sum(lines.map(function (l) { return l[2]; })); },
    balanced: function (lines) { return T.drTotal(lines) === T.crTotal(lines); },
    /* code -> debit minus credit, over many entries (each entry = list of lines) */
    ledger: function (entries) {
      var b = {};
      entries.forEach(function (lines) { lines.forEach(function (l) { b[l[0]] = (b[l[0]] || 0) + l[1] - l[2]; }); });
      return b;
    },
    /* Assets = Liabilities + Equity, where Equity includes revenue minus expenses */
    equation: function (bal) {
      var A = 0, L = 0, E = 0;
      Object.keys(bal).forEach(function (c) {
        var k = T.kind(c), v = bal[c];
        if (k === 'asset') A += v; else if (k === 'liability') L -= v; else E -= v;
      });
      return { A: A, L: L, E: E };
    },
    /* an entry as a table: account, debit, credit (+ a total row) */
    entryTbl: function (lines, rcls, noTotal) {
      var rows = lines.map(function (l) { return [T.acc(l[0]), l[1] ? T.num(l[1]) : '', l[2] ? T.num(l[2]) : '']; });
      if (!noTotal) rows.push(['合計', T.num(T.drTotal(lines)), T.num(T.crTotal(lines))]);
      return T.tbl([['勘定科目', ''], ['借方', 'n'], ['貸方', 'n']], rows, function (k) {
        if (!noTotal && k === lines.length) return 'tot';
        return typeof rcls === 'function' ? rcls(k) : (rcls && rcls[k]) || '';
      });
    },
    eqHtml: function (q, ok) {
      return '<div class="taccounting-eq' + (ok ? ' taccounting-okeq' : '') + '">' +
        '<div class="blue"><i>資産</i><b>' + T.num(q.A) + '</b></div><span>=</span>' +
        '<div class="amber"><i>負債</i><b>' + T.num(q.L) + '</b></div><span>+</span>' +
        '<div class="purple"><i>純資産</i><b>' + T.num(q.E) + '</b></div></div>';
    },
    /* vertical bars: items = [[label, value, tone?]], max = value of a full bar */
    bars: function (items, max) {
      return '<div class="taccounting-bars">' + items.map(function (it) {
        var h = Math.max(2, Math.round(100 * it[1] / max));
        return '<div><em>' + (it[1] ? T.num(it[1] / 1000) + 'k' : '0') + '</em><u class="' + (it[2] || '') + '" style="height:' + h + '%"></u><small>' + it[0] + '</small></div>';
      }).join('') + '</div>';
    },
    /* horizontal bars: items = [[label, value, tone?, text?]] */
    hbars: function (items, max, wmax) {
      return '<div class="taccounting-hbar">' + items.map(function (it) {
        var w = Math.max(3, Math.round((wmax || 200) * it[1] / max));
        return '<i>' + it[0] + '</i><span><u class="' + (it[2] || '') + '" style="width:' + w + 'px"></u><b>' + (it[3] !== undefined ? it[3] : T.num(it[1])) + '</b></span>';
      }).join('') + '</div>';
    },
    cell: function (title, body, tone, on) {
      return '<div class="taccounting-cell ' + (tone || '') + (on ? ' taccounting-on' : '') + '"><b>' + title + '</b>' + (body || '') + '</div>';
    }
  };
  var f = T.f, num = T.num, hd = T.hd, paint = T.paint, side = T.side, tbl = T.tbl, acc = T.acc;

  var S = [];

  /* ======================= 1. Double entry as data ======================= */
  var A_N = T.notes('double-entry-data', [
    ['h1', '# データとしての複式簿記'],
    ['d1', '事業のできごとは、すべて1つの仕訳になる'],
    ['d2', '仕訳は2行以上：勘定科目、借方、貸方'],
    ['s0', ''],
    ['h2', '# ルール'],
    ['r1', '- どの仕訳も、借方合計 = 貸方合計'],
    ['r2', '- だから「資産 = 負債 + 純資産」が常に成り立つ'],
    ['s1', ''],
    ['h3', '# どちら側？'],
    ['w1', '- 借方で増える：資産と費用'],
    ['w2', '- 貸方で増える：負債、純資産、収益'],
    ['s2', ''],
    ['h4', '# データベースでは'],
    ['b1', 'journal_entry (id, date, memo)'],
    ['b2', 'journal_line (entry_id, account, debit, credit)'],
    ['b3', '- 行が釣り合わない仕訳は拒否する'],
    ['s3', ''],
    ['h5', '# ポイント'],
    ['t1', '2つの側、1つの合計：チェックはコードに置く']
  ]);
  /* Kumo Labs, April: [entry id, date, memo, lines] */
  var A_E = [
    ['JE-1', '2026-04-01', 'オーナーが現金を出資', [['1100', 3000000, 0], ['3100', 0, 3000000]]],
    ['JE-2', '2026-04-10', '顧客へ請求', [['1200', 800000, 0], ['4100', 0, 800000]]],
    ['JE-3', '2026-04-12', 'サーバー：一部支払、残りは後払い', [['1500', 300000, 0], ['1100', 0, 100000], ['2100', 0, 200000]]]
  ];
  var A_BAD = [['5100', 200000, 0], ['1100', 0, 20000]];
  var A_Q = A_E.map(function (e, k) { return T.equation(T.ledger(A_E.slice(0, k + 1).map(function (x) { return x[3]; }))); });
  A_E.forEach(function (e) { T.check(T.balanced(e[3]), 'double-entry-data'); });
  A_Q.forEach(function (q) { T.check(q.A === q.L + q.E, 'double-entry-data equation'); });
  T.check(A_Q[2].A === 4000000 && A_Q[2].L === 200000 && A_Q[2].E === 3800000 && !T.balanced(A_BAD) &&
    T.drTotal(A_BAD) - T.crTotal(A_BAD) === 180000, 'double-entry-data');
  var A_ALL = ['taccounting-a-eq', 'taccounting-a-je', 'taccounting-a-sides', 'taccounting-a-db', 'taccounting-a-tag', 'taccounting-a-side', 'taccounting-a-moral'];
  var aJe = function (a, k, rcls) {
    var e = A_E[k];
    a.text('taccounting-a-je', hd(e[0] + ' · ' + e[2] + ' · ' + e[1]) + T.entryTbl(e[3], rcls));
  };
  var aDb = function (a, signed) {
    var ent = tbl([['id', ''], ['date', ''], ['memo', '']], A_E.map(function (e) { return [e[0], e[1], e[2]]; }));
    var rows = [], cls = [];
    A_E.forEach(function (e, k) {
      e[3].forEach(function (l) {
        rows.push(signed ? [e[0], acc(l[0]), num(l[1] - l[2])] : [e[0], acc(l[0]), l[1] ? num(l[1]) : '', l[2] ? num(l[2]) : '']);
        cls.push(k % 2 ? 'hi' : '');
      });
    });
    var cols = signed ? [['entry_id', ''], ['account', ''], ['amount', 'n']] : [['entry_id', ''], ['account', ''], ['debit', 'n'], ['credit', 'n']];
    if (signed) { rows.push(['', '全行の合計', num(0)]); cls.push('tot ok'); }
    a.text('taccounting-a-db', hd('journal_entry') + ent + hd('journal_line') + tbl(cols, rows, cls));
  };
  S.push({
    level: 'core', id: 'double-entry-data', title: 'データとしての複式簿記', pillar: '簿記', file: 'double-entry.md',
    tag: '事業のできごとは<b>釣り合う行</b>として記録されます。借方と貸方が等しいので、帳簿の形が崩れることはありません。',
    code: A_N.code,
    html: I('taccounting-a-eq', 20, 20, '', { w: 450, h: 74, cls: 'hidden' }) +
      I('taccounting-a-je', 20, 108, '', { w: 450, cls: 'card blue taccounting-panel hidden' }) +
      I('taccounting-a-sides', 20, 108, '', { w: 450, cls: 'card gray taccounting-panel hidden' }) +
      I('taccounting-a-db', 20, 20, '', { w: 450, h: 366, cls: 'card gray taccounting-panel hidden' }) +
      I('taccounting-a-tag', 20, 318, '', { w: 450, cls: 'taccounting-tag green hidden' }) +
      T.sideBox('taccounting-a-side') +
      T.moral('taccounting-a-moral', 0, 398, 800, '2つの側、1つの合計：チェックはコードに置く'),
    steps: [
      { line: A_N.at('h1', 'd1'), say: '会計は1つのデータの形から始まります。新しいソフトウェア企業<b>Kumo Labs K.K.</b>の帳簿はまだ空なので、等式は 0 = 0 + 0 です。', run: function (a) {
        a.text('taccounting-a-eq', T.eqHtml({ A: 0, L: 0, E: 0 }, true));
        side(a, 'taccounting-a-side', 'Kumo Labs K.K.', ['福岡の小さなソフトウェア会社（架空）。', '事業のできごとは、すべて1つの<b>仕訳</b>になります。',
          '資産 = 負債 + 純資産。どの仕訳もこれを保たなければなりません。']);
        paint(a, A_ALL, 'taccounting-a-eq taccounting-a-side');
      }, wait: 3600 },
      { line: A_N.at('d2', 'r1'), say: 'オーナーが¥3,000,000を出資します。1つの仕訳に2行：<b>借方</b>は現金、<b>貸方</b>は資本金。どちらも合計3,000,000です。', run: function (a) {
        a.text('taccounting-a-eq', T.eqHtml(A_Q[0], true)); aJe(a, 0);
        a.text('taccounting-a-tag', f('借方 {0} = 貸方 {1} · 一致', num(T.drTotal(A_E[0][3])), num(T.crTotal(A_E[0][3]))));
        side(a, 'taccounting-a-side', '1つのできごと、2つの側', ['現金（資産）が増える。', '資本金（純資産、オーナーが出したお金）も同じ額だけ増える。',
          ['等式は成り立ったまま：<b>3,000,000 = 0 + 3,000,000</b>。', 'taccounting-yes']]);
        paint(a, A_ALL, 'taccounting-a-eq taccounting-a-je taccounting-a-tag taccounting-a-side'); a.flash('taccounting-a-je');
      }, wait: 3800 },
      { line: A_N.at('h3', 'w1', 'w2'), say: '「借方」と「貸方」は、ただ<b>左</b>と<b>右</b>という意味です。どちらで増えるかは、勘定の種類で決まります。', run: function (a) {
        a.text('taccounting-a-eq', T.eqHtml(A_Q[0], true));
        a.text('taccounting-a-sides', hd('どちら側で増える？') + tbl([['種類', ''], ['増加', 'c'], ['減少', 'c'], ['例', '']], [
          ['資産', '借方', '貸方', '現金'], ['費用', '借方', '貸方', '家賃'], ['負債', '貸方', '借方', '買掛金'],
          ['純資産', '貸方', '借方', '資本金'], ['収益', '貸方', '借方', '売上']], ['hi', 'hi', '', '', '']));
        side(a, 'taccounting-a-side', '左と右', ['<b>借方</b>側：資産と費用はここで増える。', '<b>貸方</b>側：負債、純資産、収益はここで増える。',
          'だから各仕訳には両方がある：ある勘定は左で、別の勘定は右で増える。']);
        paint(a, A_ALL, 'taccounting-a-eq taccounting-a-sides taccounting-a-side');
      }, wait: 4000 },
      { line: A_N.at('r2'), say: 'Kumo Labsが顧客に¥800,000を請求します。売掛金（資産）が増え、<b>収益</b>が純資産を増やすので、等式は釣り合ったままです。', run: function (a) {
        a.text('taccounting-a-eq', T.eqHtml(A_Q[1], true)); aJe(a, 1);
        a.text('taccounting-a-tag', f('借方 {0} = 貸方 {1} · 一致', num(T.drTotal(A_E[1][3])), num(T.crTotal(A_E[1][3]))));
        side(a, 'taccounting-a-side', '収益は純資産', ['収益はオーナーのものなので、純資産の側に入る。', 'まだ誰も払っていない：資産は現金ではなく<b>売掛金</b>。',
          ['<b>3,800,000 = 0 + 3,800,000</b>', 'taccounting-yes']]);
        paint(a, A_ALL, 'taccounting-a-eq taccounting-a-je taccounting-a-tag taccounting-a-side'); a.flash('taccounting-a-je');
      }, wait: 3800 },
      { line: A_N.at('d2'), say: '<b>複合仕訳</b>は3行以上の仕訳です。¥300,000のサーバーを、¥100,000は今払い、¥200,000は仕入先への未払いにします。', run: function (a) {
        a.text('taccounting-a-eq', T.eqHtml(A_Q[2], true)); aJe(a, 2);
        a.text('taccounting-a-tag', f('借方 {0} = 貸方 {1} · 一致', num(T.drTotal(A_E[2][3])), num(T.crTotal(A_E[2][3]))));
        side(a, 'taccounting-a-side', '3行で1つの仕訳', ['借方：器具備品 300,000。', '貸方：現金 100,000 と 買掛金 200,000。',
          ['合計はやはり1つ：<b>4,000,000 = 200,000 + 3,800,000</b>。', 'taccounting-yes']]);
        paint(a, A_ALL, 'taccounting-a-eq taccounting-a-je taccounting-a-tag taccounting-a-side'); a.flash('taccounting-a-je');
      }, wait: 4000 },
      { line: A_N.at('h4', 'b1', 'b2'), say: 'データベースでは<b>ヘッダー表</b>と<b>明細行の表</b>になります。3つの仕訳で7行です。', run: function (a) {
        aDb(a, false);
        side(a, 'taccounting-a-side', 'ヘッダーと明細行', ['<b>journal_entry</b>：できごとごとに1行（日付、摘要、担当者、発生元）。', '<b>journal_line</b>：使った勘定ごとに1行。',
          '残高を手で保存しない：残高は行の合計。']);
        paint(a, A_ALL, 'taccounting-a-db taccounting-a-side');
      }, wait: 4000 },
      { line: A_N.at('r1', 'b2'), say: '多くのシステムは1行に<b>符号付き金額</b>を1つ持ちます。借方はプラス、貸方はマイナス。すると「釣り合う」とは行の合計が<b>ゼロ</b>になることです。', run: function (a) {
        aDb(a, true);
        side(a, 'taccounting-a-side', '符号付き金額', ['借方 = +、貸方 = −。', '各仕訳の合計は0、だから全行の合計も0。',
          ['1行のSQLで壊れた仕訳を見つけられる：<b>GROUP BY entry_id HAVING SUM(amount) &lt;&gt; 0</b>。', 'taccounting-yes']]);
        paint(a, A_ALL, 'taccounting-a-db taccounting-a-side');
      }, wait: 4200 },
      { line: A_N.at('b3'), say: f('入力ミス：家賃の借方は{0}なのに、現金の貸方は{1}だけ。差は{2}なので、システムはこの仕訳を<b>拒否</b>しなければなりません。', num(A_BAD[0][1]), num(A_BAD[1][2]), num(T.drTotal(A_BAD) - T.crTotal(A_BAD))), run: function (a) {
        a.text('taccounting-a-eq', T.eqHtml(A_Q[2], true));
        a.text('taccounting-a-je', hd('JE-4 · 4月の家賃支払 · 拒否') + T.entryTbl(A_BAD, ['', 'bad']));
        a.text('taccounting-a-tag', f('借方 {0} ≠ 貸方 {1} · <b>拒否</b>', num(T.drTotal(A_BAD)), num(T.crTotal(A_BAD))));
        T.tone(a, 'taccounting-a-tag', 'red'); T.tone(a, 'taccounting-a-je', 'red');
        side(a, 'taccounting-a-side', 'コードで守る', [['釣り合わない仕訳は「あとで直す」としても保存しない。', 'taccounting-no'],
          '転記サービス<b>と</b>データベース（制約かチェックジョブ）の両方で確認する。', '上の等式はそのまま。']);
        paint(a, A_ALL, 'taccounting-a-eq taccounting-a-je taccounting-a-tag taccounting-a-side');
      }, wait: 4200 },
      { line: A_N.at('h5', 't1'), say: '複式簿記は500年続く<b>データ整合性のルール</b>です。あなたの仕事は、それを破れないようにすることです。', run: function (a) {
        a.text('taccounting-a-eq', T.eqHtml(A_Q[2], true));
        T.tone(a, 'taccounting-a-tag', 'green'); T.tone(a, 'taccounting-a-je', 'blue');
        side(a, 'taccounting-a-side', 'まとめ', [['どの仕訳も：借方 = 貸方。', 'taccounting-yes'], ['だから帳簿全体で：資産 = 負債 + 純資産。', 'taccounting-yes'],
          '行を保存し、残高は計算し、釣り合わないものは拒否する。']);
        paint(a, A_ALL, 'taccounting-a-eq taccounting-a-side taccounting-a-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Journal → ledger → trial balance → statements ======================= */
  var B_N = T.notes('journal-to-statements', [
    ['h1', '# 仕訳から財務諸表へ'],
    ['p1', '1. 仕訳帳：すべての仕訳を日付順に'],
    ['p2', '2. 元帳：同じ行を勘定ごとにまとめる'],
    ['p3', '3. 試算表：勘定ごとに1つの残高'],
    ['p4', '4. 財務諸表：損益計算書と貸借対照表'],
    ['s0', ''],
    ['h2', '# 途中のチェック'],
    ['c1', '- 仕訳帳：各仕訳が釣り合う'],
    ['c2', '- 試算表：借方合計 = 貸方合計'],
    ['c3', '- 貸借対照表：資産 = 負債 + 純資産'],
    ['c4', '- 試算表が合っても、勘定の誤りは隠れうる'],
    ['s1', ''],
    ['h3', '# ポイント'],
    ['t1', '財務諸表は仕訳のGROUP BYである']
  ]);
  var B_E = [
    ['JE-1', '04-01', 'オーナー出資', [['1100', 3000000, 0], ['3100', 0, 3000000]]],
    ['JE-2', '04-03', 'ノートPC購入', [['1500', 300000, 0], ['1100', 0, 300000]]],
    ['JE-3', '04-10', '顧客へ請求', [['1200', 800000, 0], ['4100', 0, 800000]]],
    ['JE-4', '04-15', '家賃支払', [['5100', 200000, 0], ['1100', 0, 200000]]],
    ['JE-5', '04-25', '顧客の入金', [['1100', 500000, 0], ['1200', 0, 500000]]],
    ['JE-6', '04-28', 'サーバー費の請求', [['5200', 120000, 0], ['2100', 0, 120000]]]
  ];
  var B_LINES = B_E.map(function (e) { return e[3]; });
  var B_ALLL = [].concat.apply([], B_LINES);
  var B_BAL = T.ledger(B_LINES);
  var B_CODES = Object.keys(B_BAL).sort();
  var B_TBD = T.sum(B_CODES.map(function (c) { return B_BAL[c] > 0 ? B_BAL[c] : 0; }));
  var B_TBC = T.sum(B_CODES.map(function (c) { return B_BAL[c] < 0 ? -B_BAL[c] : 0; }));
  var B_REV = -B_BAL['4100'], B_EXP = B_BAL['5100'] + B_BAL['5200'], B_PROFIT = B_REV - B_EXP;
  var B_ASSETS = B_BAL['1100'] + B_BAL['1200'] + B_BAL['1500'], B_LIAB = -B_BAL['2100'], B_CAP = -B_BAL['3100'];
  var B_CASH = B_ALLL.filter(function (l) { return l[0] === '1100'; });
  B_LINES.forEach(function (l) { T.check(T.balanced(l), 'journal-to-statements'); });
  T.check(T.drTotal(B_ALLL) === 4920000 && B_TBD === 3920000 && B_TBC === 3920000 && B_BAL['1100'] === 3000000 && B_PROFIT === 480000 &&
    B_ASSETS === 3600000 && B_LIAB === 120000 && B_ASSETS === B_LIAB + B_CAP + B_PROFIT && B_CODES.length === 8, 'journal-to-statements');
  var B_STAGE = T.ids('taccounting-b-p', 4);
  var B_ALL = B_STAGE.concat(['taccounting-b-main', 'taccounting-b-tag', 'taccounting-b-side', 'taccounting-b-moral']);
  var B_WIRES = T.ids('taccounting-b-w', 3);
  var B_PLABEL = ['仕訳帳', '元帳', '試算表', '財務諸表'];
  var bJournal = function (upto, hiCode) {
    var rows = [], cls = [];
    B_E.slice(0, upto).forEach(function (e, k) {
      e[3].forEach(function (l, j) {
        rows.push([j ? '' : e[0], j ? '' : e[1], acc(l[0]), l[1] ? num(l[1]) : '', l[2] ? num(l[2]) : '']);
        cls.push(hiCode && l[0] === hiCode ? 'hi' : '');
      });
    });
    if (upto === B_E.length) { rows.push(['', '', '合計', num(T.drTotal(B_ALLL)), num(T.crTotal(B_ALLL))]); cls.push('tot'); }
    return '<div class="taccounting-tight">' + tbl([['JE', ''], ['日付', ''], ['勘定科目', ''], ['借方', 'n'], ['貸方', 'n']], rows, cls) + '</div>';
  };
  var bStage = function (a, k) { T.mark(a, B_STAGE, B_STAGE[k], 'taccounting-on'); T.wires(a, B_WIRES, B_WIRES.slice(0, k)); };
  var bTb = function () {
    var rows = B_CODES.map(function (c) { return [acc(c), B_BAL[c] > 0 ? num(B_BAL[c]) : '', B_BAL[c] < 0 ? num(-B_BAL[c]) : '']; });
    rows.push(['合計', num(B_TBD), num(B_TBC)]);
    return tbl([['勘定科目', ''], ['借方残高', 'n'], ['貸方残高', 'n']], rows, function (k) { return k === B_CODES.length ? 'tot ok' : ''; });
  };
  S.push({
    level: 'core', id: 'journal-to-statements', title: '仕訳から元帳、財務諸表へ', pillar: '簿記', file: 'pipeline.md',
    tag: '4月の6つのできごとが<b>仕訳帳 → 元帳 → 試算表 → 財務諸表</b>と流れ、どの段階でも数字が釣り合います。',
    code: B_N.code,
    html: svg(B_WIRES.map(function (id, k) { return wire(id, T.line(20 + k * 114 + 104, 42, 20 + (k + 1) * 114, 42), {}); }).join('')) +
      B_PLABEL.map(function (p, k) { return I(B_STAGE[k], 20 + k * 114, 20, '<b>' + p + '</b>', { w: 104, h: 44, cls: 'taccounting-node blue hidden' }); }).join('') +
      I('taccounting-b-main', 20, 78, '', { w: 450, h: 308, cls: 'card gray taccounting-panel hidden' }) +
      I('taccounting-b-tag', 20, 345, '', { w: 450, cls: 'taccounting-tag green hidden' }) +
      T.sideBox('taccounting-b-side') +
      T.moral('taccounting-b-moral', 0, 398, 800, '財務諸表は仕訳のGROUP BYである'),
    steps: [
      { line: B_N.at('h1', 'p1'), say: 'Kumo Labsの4月が始まります。<b>仕訳帳</b>は各できごとを日付順に記録します。まず3件です。', run: function (a) {
        bStage(a, 0);
        a.text('taccounting-b-main', hd('仕訳帳 · 4月') + bJournal(3));
        side(a, 'taccounting-b-side', '段階1：仕訳帳', ['最初に記録する帳簿：いつ、何が、どの勘定で起きたか。', '¥3,000,000の出資、ノートPCの購入、顧客への請求。']);
        paint(a, B_ALL, B_STAGE.concat('taccounting-b-main taccounting-b-side'));
      }, wait: 3600 },
      { line: B_N.at('p1', 'c1'), say: f('さらに3件：家賃、顧客の入金、サーバー費の請求。6仕訳12行で、両方の列の合計は<b>{0}</b>です。', num(T.drTotal(B_ALLL))), run: function (a) {
        bStage(a, 0);
        a.text('taccounting-b-main', hd('仕訳帳 · 4月') + bJournal(6));
        side(a, 'taccounting-b-side', 'チェック1', [['各仕訳が釣り合うので、仕訳帳の合計も一致。', 'taccounting-yes'], '並びは日付順で、勘定順ではない。「現金はいくら？」が読みにくい。']);
        paint(a, B_ALL, B_STAGE.concat('taccounting-b-main taccounting-b-side'));
      }, wait: 4000 },
      { line: B_N.at('p2'), say: f('<b>転記</b>は各行をその勘定の元帳に写します。現金の元帳には4行が集まり、残高は<b>{0}</b>になります。', num(B_BAL['1100'])), run: function (a) {
        bStage(a, 1);
        var dr = B_CASH.filter(function (l) { return l[1]; }), cr = B_CASH.filter(function (l) { return l[2]; });
        var cells = '<div class="th">借方</div><div class="th">貸方</div>';
        for (var k = 0; k < Math.max(dr.length, cr.length); k++) cells += '<div class="n">' + (dr[k] ? num(dr[k][1]) : '') + '</div><div class="n">' + (cr[k] ? num(cr[k][2]) : '') + '</div>';
        cells += '<div class="n tot">' + num(T.drTotal(dr)) + '</div><div class="n tot">' + num(T.crTotal(cr)) + '</div>';
        a.text('taccounting-b-main', hd('元帳 · ' + acc('1100')) + '<div class="taccounting-tacct">' + cells + '</div>' +
          T.small(f('残高 = {0} − {1} = <b>{2}</b>（借方）', num(T.drTotal(dr)), num(T.crTotal(cr)), num(B_BAL['1100']))));
        side(a, 'taccounting-b-side', '段階2：元帳', ['同じ行を、今度は<b>勘定ごとに</b>まとめる。', 'この「T字」は紙の時代からの形：借方は左、貸方は右。',
          'SQLならただの WHERE account = 1100。']);
        paint(a, B_ALL, B_STAGE.concat('taccounting-b-main taccounting-b-side'));
        a.send(B_STAGE[0], B_STAGE[1], '1100');
      }, wait: 4200 },
      { line: B_N.at('p3'), say: f('すべての勘定で同じことをして、残高だけを残します。その一覧が<b>試算表</b>です。8勘定で、借方も貸方も<b>{0}</b>です。', num(B_TBD)), run: function (a) {
        bStage(a, 2);
        a.text('taccounting-b-main', hd('試算表 · 4月30日') + bTb());
        side(a, 'taccounting-b-side', '段階3：試算表', ['勘定ごとに1行：残高がある側に正味の残高。', ['チェック2：借方合計 = 貸方合計。', 'taccounting-yes']]);
        paint(a, B_ALL, B_STAGE.concat('taccounting-b-main taccounting-b-side'));
      }, wait: 4200 },
      { line: B_N.at('c2', 'c4'), say: '試算表が釣り合っても、証明できるのは<b>計算</b>であって正しさではありません。家賃を誤ってサーバー費に計上しても釣り合います。', run: function (a) {
        bStage(a, 2);
        a.text('taccounting-b-main', hd('試算表 · 4月30日') + bTb());
        side(a, 'taccounting-b-side', '見つけられないもの', [['誤りの両側で勘定を間違えても、釣り合ってしまう。', 'taccounting-warn'], ['仕訳の漏れ（記録されなかった請求書）も、釣り合ってしまう。', 'taccounting-warn'],
          'これには別のチェックが必要：照合とレビュー（後のレッスン）。']);
        paint(a, B_ALL, B_STAGE.concat('taccounting-b-main taccounting-b-side'));
      }, wait: 4200 },
      { line: B_N.at('p4'), say: f('収益と費用の勘定が<b>損益計算書</b>になります：収益{0} − 費用{1} = <b>利益{2}</b>。', num(B_REV), num(B_EXP), num(B_PROFIT)), run: function (a) {
        bStage(a, 3);
        a.text('taccounting-b-main', hd('損益計算書 · 4月') + tbl([['行', ''], ['金額', 'n']], [
          ['収益', num(B_REV)], ['地代家賃', '−' + num(B_BAL['5100'])], ['サーバー費', '−' + num(B_BAL['5200'])], ['利益', num(B_PROFIT)]], ['', '', '', 'tot ok']));
        side(a, 'taccounting-b-side', '段階4a：損益計算書', ['4xxxと5xxxの勘定：その月の<b>あいだに</b>起きたこと。', '利益は現金ではない：顧客はまだ300,000を払っていない。']);
        paint(a, B_ALL, B_STAGE.concat('taccounting-b-main taccounting-b-side'));
      }, wait: 4000 },
      { line: B_N.at('p4', 'c3'), say: f('残りが<b>貸借対照表</b>になります。利益は純資産に加わり、資産{0} = 負債{1} + 純資産{2}です。', num(B_ASSETS), num(B_LIAB), num(B_CAP + B_PROFIT)), run: function (a) {
        bStage(a, 3);
        a.text('taccounting-b-main', hd('貸借対照表 · 4月30日') + tbl([['行', ''], ['金額', 'n']], [
          [T.ACC['1100'], num(B_BAL['1100'])], [T.ACC['1200'], num(B_BAL['1200'])], [T.ACC['1500'], num(B_BAL['1500'])], ['資産合計', num(B_ASSETS)],
          [T.ACC['2100'], num(B_LIAB)], [T.ACC['3100'], num(B_CAP)], ['4月の利益', num(B_PROFIT)], ['負債 + 純資産', num(B_LIAB + B_CAP + B_PROFIT)]],
          ['', '', '', 'tot', '', '', '', 'tot ok']));
        side(a, 'taccounting-b-side', '段階4b：貸借対照表', ['1xxx〜3xxxの勘定：ある<b>時点で</b>会社が持つものと負うもの。', ['チェック3：両方の合計は3,600,000。', 'taccounting-yes']]);
        paint(a, B_ALL, B_STAGE.concat('taccounting-b-main taccounting-b-side'));
      }, wait: 4200 },
      { line: B_N.at('h2', 'c1', 'c2', 'c3'), say: '3つの自動チェックがこの流れを守ります。コードではどれも<b>一致すべき合計</b>で、1つでも失敗したらレポートを止めるべきです。', run: function (a) {
        bStage(a, 3);
        a.text('taccounting-b-main', hd('システムで実行できるチェック') + tbl([['チェック', ''], ['左', 'n'], ['右', 'n']], [
          ['仕訳帳：借方 = 貸方', num(T.drTotal(B_ALLL)), num(T.crTotal(B_ALLL))], ['試算表：借方残高 = 貸方残高', num(B_TBD), num(B_TBC)],
          ['貸借対照表：資産 = 負債 + 純資産', num(B_ASSETS), num(B_LIAB + B_CAP + B_PROFIT)]], ['ok', 'ok', 'ok']));
        a.text('taccounting-b-tag', '3つとも一致 → レポートを公開できる');
        side(a, 'taccounting-b-side', '組み込む', ['月末だけでなく、転記のたびにチェックを実行する。', ['はっきり失敗させる：チェックが壊れたレポートは、レポートがないより悪い。', 'taccounting-no']]);
        paint(a, B_ALL, B_STAGE.concat('taccounting-b-main taccounting-b-tag taccounting-b-side'));
      }, wait: 4200 },
      { line: B_N.at('h3', 't1'), say: '流れ全体は<b>勘定ごとにまとめて合計し、勘定を財務諸表の行に対応づける</b>だけです。二度入力するものはありません。', run: function (a) {
        bStage(a, 3); T.mark(a, B_STAGE, B_STAGE, 'taccounting-on');
        side(a, 'taccounting-b-side', 'まとめ', ['仕訳帳 = 日付順の事実。', '元帳と試算表 = 同じ事実を勘定ごとに合計したもの。', ['財務諸表 = 勘定を行に対応づけたもの。各段階にチェックあり。', 'taccounting-yes']]);
        paint(a, B_ALL, B_STAGE.concat('taccounting-b-side taccounting-b-moral'));
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. The chart of accounts ======================= */
  var C_N = T.notes('chart-of-accounts', [
    ['h1', '# 勘定科目表'],
    ['d1', '会社が計上できる勘定の一覧'],
    ['s0', ''],
    ['h2', '# 各勘定が持つもの'],
    ['a1', '- コード：範囲で種類がわかる（1xxx = 資産 …）'],
    ['a2', '- 種類と正常残高（借方か貸方か）'],
    ['a3', '- 集計先の財務諸表の行'],
    ['a4', '- 計上可能か見出しか、既定の税区分'],
    ['s1', ''],
    ['h3', '# 設計ルール'],
    ['r1', '- 勘定は少なく、詳細はディメンションで'],
    ['r2', '- 事業所、プロジェクト、製品：新しい勘定ではなく項目にする'],
    ['r3', '- コードを別の意味に再利用しない'],
    ['s2', ''],
    ['h4', '# ポイント'],
    ['t1', '勘定科目表はマスターデータ：スキーマのように設計する']
  ]);
  /* [range, type, normal balance, tone, examples] */
  var C_R = [['1000–1999', '資産', '借方', 'blue', '現金、売掛金、器具備品'], ['2000–2999', '負債', '貸方', 'amber', '買掛金、未払費用、未払税金'],
    ['3000–3999', '純資産', '貸方', 'purple', '資本金、利益剰余金'], ['4000–4999', '収益', '貸方', 'green', 'サブスクリプションとサービスの収益'],
    ['5000–6999', '費用', '借方', 'red', '家賃、サーバー費、給与、減価償却費']];
  var C_EXP = 40, C_OFF = 4, C_EXPLODED = C_EXP * C_OFF, C_DIM = C_EXP + C_OFF;
  T.check(C_EXPLODED === 160 && C_DIM === 44 && C_R.length === 5, 'chart-of-accounts');
  var C_ALL = ['taccounting-c-main', 'taccounting-c-tag', 'taccounting-c-side', 'taccounting-c-moral'];
  var cRanges = function (on) {
    return '<div class="taccounting-grid">' + C_R.map(function (r, k) {
      return T.cell(r[0] + ' · ' + r[1], on === 'nb' ? '<span>' + f('正常残高：{0}', r[2]) + '</span>' : '<span>' + r[4] + '</span>', r[3], on === k);
    }).join('') + '</div>';
  };
  S.push({
    level: 'core', id: 'chart-of-accounts', title: '勘定科目表', pillar: 'マスターデータ', file: 'chart.md',
    tag: '勘定科目表は帳簿の<b>スキーマ</b>です。少数のよく整理された勘定とディメンションの組み合わせは、似たような何百もの勘定に勝ります。',
    code: C_N.code,
    html: I('taccounting-c-main', 20, 20, '', { w: 450, h: 366, cls: 'card gray taccounting-panel hidden' }) +
      I('taccounting-c-tag', 20, 340, '', { w: 450, cls: 'taccounting-tag green hidden' }) +
      T.sideBox('taccounting-c-side') +
      T.moral('taccounting-c-moral', 0, 398, 800, '勘定科目表はマスターデータ：スキーマのように設計する'),
    steps: [
      { line: C_N.at('h1', 'd1'), say: '<b>勘定科目表</b>は、会社が計上できるすべての勘定の一覧です。仕訳のどの行も、そのどれかを指さなければなりません。', run: function (a) {
        a.text('taccounting-c-main', hd('Kumo Labs · 勘定科目表（抜粋）') + tbl([['コード', ''], ['名称', ''], ['種類', '']],
          ['1100', '1200', '1500', '2100', '2300', '3100', '4100', '5100', '5200'].map(function (c) { return [c, T.ACC[c], T.kind(c) === 'asset' ? '資産' : T.kind(c) === 'liability' ? '負債' : T.kind(c) === 'equity' ? '純資産' : T.kind(c) === 'revenue' ? '収益' : '費用']; })));
        side(a, 'taccounting-c-side', 'ルールのある一覧', ['日本語では<b>勘定科目表</b>。1つ1つの勘定が勘定科目。', '小さな会社なら50〜100勘定ほど。大きなグループはもっと多く、連結用のグループ科目表を持つ。']);
        paint(a, C_ALL, 'taccounting-c-main taccounting-c-side');
      }, wait: 3800 },
      { line: C_N.at('a1'), say: '<b>コードの範囲</b>で種類がひと目でわかります。多くの科目表は 1 = 資産、2 = 負債、3 = 純資産、4 = 収益、5–6 = 費用 です。', run: function (a) {
        a.text('taccounting-c-main', hd('コードの範囲') + cRanges(-1));
        side(a, 'taccounting-c-side', 'コードに意味を持たせる', ['レポートやチェックは範囲で選べる。例：費用はすべて5xxx-6xxx。', '間をあける（1100、1200 …）と、新しい勘定を順番どおりに入れられる。',
          '番号の付け方は会社の選択で、法律ではない。一貫させる。']);
        paint(a, C_ALL, 'taccounting-c-main taccounting-c-side');
      }, wait: 4000 },
      { line: C_N.at('a2'), say: '種類ごとに<b>正常残高</b>、つまり残高がふつうある側があります。貸方残高の現金勘定は、アラートに値する危険信号です。', run: function (a) {
        a.text('taccounting-c-main', hd('種類ごとの正常残高') + cRanges('nb'));
        side(a, 'taccounting-c-side', 'チェックに使う', ['正常残高 = その勘定が増える側。', ['現金がマイナス、買掛金が借方残高なら、たいてい誤りか仕訳漏れ。', 'taccounting-warn']]);
        paint(a, C_ALL, 'taccounting-c-main taccounting-c-side');
      }, wait: 4000 },
      { line: C_N.at('h2', 'a3', 'a4'), say: 'システムの中で勘定は<b>マスターレコード</b>で、その項目が転記、税、レポートを動かします。', run: function (a) {
        a.text('taccounting-c-main', hd('勘定マスターのレコード') + tbl([['項目', ''], ['値', '']], [
          ['code', '5200'], ['名称（英 / 日）', 'Hosting expense / サーバー費'], ['種類 · 正常残高', '費用 · 借方'], ['statement line', '損益計算書 · 販売費及び一般管理費'],
          ['postable', 'はい（見出しではない）'], ['default tax code', '課税仕入 10%'], ['dimensions required', '事業所'], ['active from', '2026-04-01']], ['hi', '', '', '', '', '', '', '']));
        side(a, 'taccounting-c-side', '働く項目', ['<b>見出し</b>勘定（例：5000 費用）は他をまとめるだけで、計上はできない。', '既定の税区分が各行の消費税を自動で入れる。',
          '名称は翻訳してよい。コードは翻訳しない。']);
        paint(a, C_ALL, 'taccounting-c-main taccounting-c-side');
      }, wait: 4200 },
      { line: C_N.at('a3'), say: '勘定は対応表を通じて財務諸表の行に<b>集計</b>されます。レポートの形が変わったら、履歴ではなく対応表を変えます。', run: function (a) {
        a.text('taccounting-c-main', hd('勘定を財務諸表の行に対応づける') + tbl([['勘定科目', ''], ['財務諸表', ''], ['行', '']], [
          [acc('1100'), '貸借対照表', '流動資産'], [acc('1200'), '貸借対照表', '流動資産'], [acc('1500'), '貸借対照表', '固定資産'],
          [acc('2100'), '貸借対照表', '流動負債'], [acc('4100'), 'P&amp;L', '売上高'], [acc('5100'), 'P&amp;L', '販売費及び一般管理費'], [acc('5200'), 'P&amp;L', '販売費及び一般管理費']]));
        side(a, 'taccounting-c-side', 'もう1つの表', ['複数の勘定 → 1つの行。', 'レポートごと（税務、管理、グループ）に、同じ勘定へ別の対応表を使える。']);
        paint(a, C_ALL, 'taccounting-c-main taccounting-c-side');
      }, wait: 4000 },
      { line: C_N.at('h3', 'r1'), say: f('事業所ごとの家賃を見たい？「家賃 – 東京」「家賃 – 大阪」…を費用{0}勘定 × {1}事業所で作ると<b>{2}勘定</b>になります。', C_EXP, C_OFF, C_EXPLODED), run: function (a) {
        a.text('taccounting-c-main', hd('勘定の爆発') + T.hbars([['事業所ごとに勘定を作る', C_EXPLODED, 'red'], ['勘定 + 事業所の項目', C_DIM, 'green']], C_EXPLODED, 220) +
          T.small(f('{0} × {1} = {2}勘定 vs {0}勘定 + {1}事業所の値 = 管理対象{3}個', C_EXP, C_OFF, C_EXPLODED, C_DIM)));
        side(a, 'taccounting-c-side', '勘定が多すぎる', [['事業所が1つ増えるたびに、40の勘定、対応表、予算が増える。', 'taccounting-no'], 'よく似た勘定の中から、間違ったものを選んでしまう。']);
        paint(a, C_ALL, 'taccounting-c-main taccounting-c-side');
      }, wait: 4200 },
      { line: C_N.at('r2'), say: '代わりに家賃勘定は1つにして、事業所を<b>ディメンション</b>として行に持たせます。「事業所別の家賃」はただのGROUP BYになります。', run: function (a) {
        a.text('taccounting-c-main', hd('ディメンション付きの仕訳行') + tbl([['account', ''], ['office', ''], ['project', ''], ['debit', 'n']], [
          [acc('5100'), '東京', '—', num(150000)], [acc('5100'), '大阪', '—', num(50000)], [acc('5200'), '東京', 'PRJ-7', num(120000)]], ['ok', 'ok', '']) +
          T.small('GROUP BY 勘定, 事業所 → 事業所別の家賃。マスターは160ではなく44個。'));
        a.text('taccounting-c-tag', '勘定 = どんな種類のお金か · ディメンション = どこで / 何のために');
        side(a, 'taccounting-c-side', 'ディメンション', ['よくあるもの：事業所や部門、プロジェクト、製品、顧客区分。', ['事業所が増えても、ディメンションの値が1つ増えるだけ。科目表は変わらない。', 'taccounting-yes']]);
        paint(a, C_ALL, 'taccounting-c-main taccounting-c-tag taccounting-c-side');
      }, wait: 4200 },
      { line: C_N.at('r3'), say: '<b>コードを再利用</b>してはいけません。5250が昨年は「ソフトウェア」、今年は「旅費」なら、前年比較のレポートはすべて、黙って違うものを比べてしまいます。', run: function (a) {
        a.text('taccounting-c-main', hd('コード5250の再利用') + tbl([['年度', ''], ['コード', ''], ['意味', ''], ['金額', 'n']], [
          ['FY2025', '5250', 'ソフトウェアライセンス', num(900000)], ['FY2026', '5250', '旅費交通費', num(240000)]], ['', 'bad']) +
          T.small('レポートは「5250が73%減」。本当は：2つの別の費用。'));
        a.text('taccounting-c-tag', '正しくは：5250を閉じ、新しいコードを作る · 「有効開始 / 終了」日を持つ');
        T.tone(a, 'taccounting-c-tag', 'amber');
        side(a, 'taccounting-c-side', 'コードは永久', [['勘定は終了日で廃止し、新しい意味には新しいコードを作る。', 'taccounting-yes'], '古い仕訳は古いコードを指したままなので、履歴は正しいまま。']);
        paint(a, C_ALL, 'taccounting-c-main taccounting-c-tag taccounting-c-side');
      }, wait: 4200 },
      { line: C_N.at('h4', 't1'), say: '勘定科目表は<b>データベースのスキーマ</b>のように扱います。バージョン管理し、変更をレビューし、コードは何年も安定させます。', run: function (a) {
        T.tone(a, 'taccounting-c-tag', 'green');
        a.text('taccounting-c-main', hd('コードの範囲') + cRanges(-1));
        side(a, 'taccounting-c-side', 'まとめ', ['コードの範囲が種類を表し、正常残高がチェックを動かす。', '勘定は少なく、詳細はディメンションで。', ['安定したコード、形は対応表で、廃止は終了日で。', 'taccounting-yes']]);
        paint(a, C_ALL, 'taccounting-c-main taccounting-c-side taccounting-c-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 4. Accruals vs cash ======================= */
  var D_N = T.notes('accruals', [
    ['h1', '# 発生主義'],
    ['d1', '収益は稼いだときに記録し、'],
    ['d2', '費用は発生したときに記録する。現金が動いたときではない'],
    ['s0', ''],
    ['h2', '# 4つのタイミング'],
    ['k1', '- 前受金：先に現金、後で稼ぐ（負債）'],
    ['k2', '- 未収収益：先に稼ぎ、後で請求（資産）'],
    ['k3', '- 前払費用：先に払い、後で使う（資産）'],
    ['k4', '- 未払費用：先に使い、後で請求される（負債）'],
    ['s1', ''],
    ['h3', '# システムでは'],
    ['y1', '- 契約ごとのスケジュールが毎月の仕訳を作る'],
    ['y2', '- チェック：スケジュールの合計が契約金額と一致する'],
    ['s2', ''],
    ['h4', '# ポイント'],
    ['t1', '現金はお金が動いた時を、発生主義は価値が動いた時を示す']
  ]);
  var D_CONTRACT = 1200000, D_MONTHS = 12, D_MONTHLY = D_CONTRACT / D_MONTHS;
  var D_INS = 240000, D_INS_M = D_INS / D_MONTHS, D_HOST = 120000;
  var D_MLAB = ['4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月', '1月', '2月', '3月'];
  var D_SCHED = T.range(D_MONTHS).map(function () { return D_MONTHLY; });
  T.check(D_MONTHLY === 100000 && T.sum(D_SCHED) === D_CONTRACT && D_INS_M === 20000 && D_MLAB.length === D_MONTHS, 'accruals');
  var D_ALL = ['taccounting-d-chart', 'taccounting-d-je', 'taccounting-d-grid', 'taccounting-d-tag', 'taccounting-d-side', 'taccounting-d-moral'];
  var dBars = function (mode) {
    var items = D_MLAB.map(function (m, k) {
      var v = mode === 'cash' ? (k === 0 ? D_CONTRACT : 0) : mode === 'def' ? D_CONTRACT - D_MONTHLY * (k + 1) : D_MONTHLY;
      return [m, v, mode === 'cash' ? 'amber' : mode === 'def' ? 'purple' : 'green'];
    });
    var title = mode === 'cash' ? '現金主義：月別の収益' : mode === 'def' ? '各月末に残る前受金' : '発生主義：月別の収益';
    return hd(title) + '<div style="height:150px">' + T.bars(items, D_CONTRACT) + '</div>';
  };
  var dGrid = function (on) {
    var g = [['前受金', '4月に入金、サービスは12か月。稼ぐまでは負債。', 'purple'],
      ['未収収益', '4月に作業、5月に請求。資産（未請求の売掛金）。', 'green'],
      ['前払費用', '4月に1年分の保険料を支払う。毎月使っていく資産。', 'blue'],
      ['未払費用', '4月にサーバーを使い、請求は5月。負債。', 'amber']];
    return hd('4つのタイミング') + '<div class="taccounting-grid" style="grid-template-columns:1fr 1fr">' + g.map(function (x, k) { return T.cell(x[0], x[1], x[2], on === k); }).join('') + '</div>';
  };
  S.push({
    level: 'core', id: 'accruals', title: '発生主義：価値が動くとき', pillar: '簿記', file: 'accruals.md',
    tag: '前払いの¥1,200,000の年間契約は、4月の収益では<b>ありません</b>。発生主義では、稼いだ月々に分けて計上します。',
    code: D_N.code,
    html: I('taccounting-d-chart', 20, 20, '', { w: 450, h: 205, cls: 'card gray taccounting-panel hidden' }) +
      I('taccounting-d-je', 20, 238, '', { w: 450, cls: 'card blue taccounting-panel hidden' }) +
      I('taccounting-d-grid', 20, 20, '', { w: 450, h: 300, cls: 'card gray taccounting-panel hidden' }) +
      I('taccounting-d-tag', 20, 340, '', { w: 450, cls: 'taccounting-tag green hidden' }) +
      T.sideBox('taccounting-d-side') +
      T.moral('taccounting-d-moral', 0, 398, 800, '現金はお金が動いた時を、発生主義は価値が動いた時を示す'),
    steps: [
      { line: D_N.at('h1'), say: f('4月1日、Aoba ClinicがKumo Labsに1年分のサポート代<b>{0}</b>を払います。<b>現金主義</b>では4月に全額が入り、ほかの月はゼロです。', T.yen(D_CONTRACT)), run: function (a) {
        a.text('taccounting-d-chart', dBars('cash'));
        side(a, 'taccounting-d-side', '現金主義', ['収益 = その月に受け取った現金。', ['4月は好調に見え、5月から3月は顧客のいない会社に見える。', 'taccounting-no']]);
        paint(a, D_ALL, 'taccounting-d-chart taccounting-d-side');
      }, wait: 3800 },
      { line: D_N.at('d1', 'd2'), say: f('<b>発生主義</b>では、収益はサービスに合わせます：{0} ÷ {1}か月 = 毎月<b>{2}</b>。', num(D_CONTRACT), D_MONTHS, num(D_MONTHLY)), run: function (a) {
        a.text('taccounting-d-chart', dBars('accrual'));
        side(a, 'taccounting-d-side', '発生主義', ['収益は<b>稼いだとき</b>、費用は<b>発生したとき</b>。', ['各月に本当に起きたことが見える。', 'taccounting-yes'],
          '日本の会計基準やIFRSで報告する会社は発生主義を使う。']);
        paint(a, D_ALL, 'taccounting-d-chart taccounting-d-side');
      }, wait: 4000 },
      { line: D_N.at('k1'), say: '4月1日に現金は入りますが、まだ何も稼いでいません。貸方は<b>前受金</b>（負債）です。Kumo Labsは1年分のサービスを提供する義務を負っています。', run: function (a) {
        a.text('taccounting-d-chart', dBars('accrual'));
        a.text('taccounting-d-je', hd('4月1日 · 入金') + T.entryTbl([['1100', D_CONTRACT, 0], ['2300', 0, D_CONTRACT]], null, true));
        side(a, 'taccounting-d-side', '先に現金、後で稼ぐ', ['日本語では前受金または前受収益（収益認識基準では契約負債）。', '負債とは、まだ果たしていない約束。']);
        paint(a, D_ALL, 'taccounting-d-chart taccounting-d-je taccounting-d-side');
      }, wait: 4000 },
      { line: D_N.at('k1'), say: f('毎月末、{0}が負債から収益に移ります。前受金の残高は毎月{0}ずつ減り、3月に<b>0</b>になります。', num(D_MONTHLY)), run: function (a) {
        a.text('taccounting-d-chart', dBars('def'));
        a.text('taccounting-d-je', hd('4月30日 · 1か月分を計上') + T.entryTbl([['2300', D_MONTHLY, 0], ['4100', 0, D_MONTHLY]], null, true));
        side(a, 'taccounting-d-side', '毎月取り崩す', [f('4月末の残り：{0}。', num(D_CONTRACT - D_MONTHLY)), ['3月末の残り：0。1,200,000をすべて稼いだ。', 'taccounting-yes']]);
        paint(a, D_ALL, 'taccounting-d-chart taccounting-d-je taccounting-d-side');
      }, wait: 4000 },
      { line: D_N.at('k4'), say: f('逆のケース：Kumo Labsは4月に約{0}のサーバーを使いましたが、請求は5月に来ます。それでも費用は4月のもの。<b>未払費用</b>です。', num(D_HOST)), run: function (a) {
        a.text('taccounting-d-chart', dBars('accrual'));
        a.text('taccounting-d-je', hd('4月30日 · サーバー費を計上') + T.entryTbl([['5200', D_HOST, 0], ['2200', 0, D_HOST]], null, true));
        T.tone(a, 'taccounting-d-je', 'amber');
        side(a, 'taccounting-d-side', '先に使い、後で請求', ['日本語では未払費用。', '金額がまだわからなければ、妥当な<b>見積り</b>で計上し、実際の請求書で翌月に修正する。']);
        paint(a, D_ALL, 'taccounting-d-chart taccounting-d-je taccounting-d-side');
      }, wait: 4000 },
      { line: D_N.at('k3'), say: f('そして<b>前払費用</b>：4月に1年分払った保険料{0}は資産で、毎月{1}ずつ使っていきます。', num(D_INS), num(D_INS_M)), run: function (a) {
        a.text('taccounting-d-chart', dBars('accrual'));
        a.text('taccounting-d-je', hd('4月 · 1年分を払い、1か月分を使う') + T.entryTbl([['1300', D_INS, 0], ['1100', 0, D_INS], ['5400', D_INS_M, 0], ['1300', 0, D_INS_M]], null, true));
        T.tone(a, 'taccounting-d-je', 'blue');
        side(a, 'taccounting-d-side', '先に払い、後で使う', ['日本語では前払費用。', f('仕訳は2つ：{0}を前払費用に入れ、月末に{1}を費用に移す。', num(D_INS), num(D_INS_M))]);
        paint(a, D_ALL, 'taccounting-d-chart taccounting-d-je taccounting-d-side');
      }, wait: 4200 },
      { line: D_N.at('h2', 'k1', 'k2', 'k3', 'k4'), say: '4つのケース、考え方は1つ。<b>現金</b>と<b>価値</b>が別の月に動くとき、その差を貸借対照表の勘定が持ちます。', run: function (a) {
        a.text('taccounting-d-grid', dGrid(-1));
        side(a, 'taccounting-d-side', 'どちら側？', ['価値より先に現金：前受金（負債）か前払費用（資産）。', '現金より先に価値：未収収益（資産）か未払費用（負債）。']);
        paint(a, D_ALL, 'taccounting-d-grid taccounting-d-side');
      }, wait: 4200 },
      { line: D_N.at('h3', 'y1', 'y2'), say: f('システムは<b>スケジュール</b>でこれを行います。契約の開始、終了、金額から{0}の仕訳を12本作り、合計が{1}になることをチェックで証明します。', num(D_MONTHLY), num(D_CONTRACT)), run: function (a) {
        a.text('taccounting-d-chart', dBars('accrual'));
        a.text('taccounting-d-je', hd('スケジュールの行') + tbl([['contract', ''], ['start', ''], ['end', ''], ['amount', 'n'], ['月額', 'n']], [['AOBA-01', '2026-04', '2027-03', num(D_CONTRACT), num(D_MONTHLY)]]) +
          T.small(f('チェック：{0} × {1} = {2}。端数は最終月に入れる。', D_MONTHS, num(D_MONTHLY), num(T.sum(D_SCHED)))));
        T.tone(a, 'taccounting-d-je', 'green');
        side(a, 'taccounting-d-side', '自動化する', ['月次ジョブが各スケジュールのとおりに計上する。', ['契約が変わったらスケジュールを変える。過去の月を手で直さない。', 'taccounting-yes']]);
        paint(a, D_ALL, 'taccounting-d-chart taccounting-d-je taccounting-d-side');
      }, wait: 4200 },
      { line: D_N.at('h4', 't1'), say: f('4月の収益は<b>{0}</b>、4月の入金は{1}。どちらの数字も正しく、答えている問いが違うだけです。', num(D_MONTHLY), num(D_CONTRACT)), run: function (a) {
        a.text('taccounting-d-chart', dBars('accrual'));
        a.text('taccounting-d-tag', f('4月 · 収益 {0} · 入金 {1}', num(D_MONTHLY), num(D_CONTRACT)));
        side(a, 'taccounting-d-side', 'まとめ', ['収益は稼いだとき、費用は発生したとき。', 'タイミングの差は貸借対照表が持つ。', ['スケジュール + チェックで発生主義を再現可能にする。', 'taccounting-yes']]);
        paint(a, D_ALL, 'taccounting-d-chart taccounting-d-tag taccounting-d-side taccounting-d-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'double-entry-data': {
      facts: [['仕訳 (journal entry)', '1つのできごとを、借方と貸方が等しい2行以上で表したもの'], ['借方 / 貸方 (debit / credit)', '勘定の左 / 右。どちらで増えるかは勘定の種類による'],
        ['会計等式', '資産 = 負債 + 純資産。収益と費用は締めるまで純資産の一部'], ['複合仕訳', '3行以上の仕訳。例：一部は現金、一部は未払い']],
      pitfalls: ['残高を計算せず、編集できる数字として保存する。', '釣り合わない仕訳を「あとで直す」つもりで保存する。後のレポートがすべて壊れる。',
        'お金に浮動小数点を使う。円は整数（または10進型）で保存する。', '同じ行に借方と貸方の両方を入れられるようにして、合計があいまいになる。'],
      uses: ['会計システムやERPの転記サービスは、確定前に貸借一致を検証する。', '決済やウォレットのシステムは複式の元帳を使い、お金が勝手に増えたり消えたりしないようにする。'],
      interview: [{ q: '仕訳をリレーショナルデータベースでどう設計しますか？', a: 'ヘッダー表（id、日付、摘要、発生元、作成者）と明細行の表（entry_id、勘定、符号付き金額または借方/貸方、ディメンション）。残高は行の合計。各仕訳の合計がゼロであることを、サービスとデータベースのチェックの両方で強制します。' },
        { q: '1行をマイナスの金額にすることが、取消（逆仕訳）と同じでないのはなぜですか？', a: '逆仕訳は借方と貸方を入れ替えた新しい仕訳なので、元の仕訳が見えたまま残ります。行をマイナスに書き換えると履歴が書き換わり、監査証跡が壊れます。' }]
    },
    'journal-to-statements': {
      facts: [['仕訳帳 (journal)', 'すべての仕訳を日付順に'], ['総勘定元帳 (general ledger)', '行を勘定ごとにまとめたもの'], ['試算表 (trial balance)', '勘定ごとに1つの残高。借方合計 = 貸方合計'],
        ['損益計算書 (profit and loss)', 'ある期間の収益と費用'], ['貸借対照表 (balance sheet)', 'ある日の資産、負債、純資産']],
      pitfalls: ['試算表が合えば帳簿は正しいと思い込む。勘定の誤りや仕訳漏れでも釣り合う。', '元帳ではなく別のデータのコピーから財務諸表を作り、数字がずれていく。',
        '当期の利益が貸借対照表の純資産に入ることを忘れる。'],
      uses: ['月次のレポートは、試算表と財務諸表の行への対応表から作られる。', '監査人は基本的なデータチェックとして、仕訳帳から試算表を作り直す。'],
      interview: [{ q: '試算表は合っているのに貸借対照表が合いません。どこを見ますか？', a: '勘定から財務諸表の行への対応表（二重に対応づけられた勘定、または漏れた勘定）と、当期の利益が純資産に入っているかを見ます。' }]
    },
    'chart-of-accounts': {
      facts: [['勘定科目表 (chart of accounts)', '会社が計上できる勘定の一覧'], ['正常残高', '勘定の残高がふつうある側（借方か貸方か）'],
        ['見出し勘定', '計上できない、まとめるための勘定'], ['ディメンション', '事業所、プロジェクト、製品など、分析に使う行の追加項目']],
      pitfalls: ['事業所、製品、顧客ごとに勘定を作る：科目表が爆発し、誤りが増える。', '廃止したコードを新しい意味に再利用し、前年比較を壊す。',
        '履歴を残さずに勘定名を書き換え、古いレポートを作り直すと見た目が変わる。'],
      uses: ['ERP導入では科目表に何週間もかける。転記ルール、税区分、レポートがすべてそこにぶら下がるから。', 'グループ会社は、各社の科目表を連結用のグループ科目表に対応づける。'],
      interview: [{ q: '営業部が製品別の売上を見たいと言います。製品ごとに勘定を作りますか？', a: 'ふつうは作りません。収益勘定は1つか少数にして、製品を行のディメンションにします。レポートはディメンションで集計し、科目表は小さく安定したままです。' }]
    },
    'accruals': {
      facts: [['発生主義 (accrual basis)', '収益は稼いだときに、費用は発生したときに記録する'], ['前受金 / 契約負債 (deferred revenue)', 'まだ提供していないサービスの代金を受け取ったもの：負債'],
        ['未払費用 (accrued expense)', '発生したがまだ請求されていない費用：負債'], ['前払費用 (prepaid expense)', 'まだ使っていないサービスに支払ったもの：資産']],
      pitfalls: ['年間の前払いを、入金した月の収益にしてしまう。', '毎月の取り崩し仕訳をスケジュールから作らず、手で入力する。',
        '端数を処理せず、スケジュールの合計が契約金額と合わない。'],
      uses: ['サブスクリプション事業は、請求スケジュールから前受金を毎月取り崩す。', '月次決算では、受けたがまだ請求されていないサービスの未払費用を計上する。'],
      interview: [{ q: '顧客が1年分の¥1,200,000を前払いしました。4月には何が起きますか？', a: '入金時に借方 現金、貸方 前受金 ¥1,200,000。月末に前受金から収益へ¥100,000を移します。4月の収益は¥100,000です。' }]
    }
  });
})();
