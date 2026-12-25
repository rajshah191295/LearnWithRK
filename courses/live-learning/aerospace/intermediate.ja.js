/* Aerospace & Defence Basics track: Intermediate lessons (level 'mid').
 * Core processes, IT systems, data and KPIs: from design to as-built records, the final assembly line and its
 * KPIs, and a sample MRO systems architecture.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; steps find their lines by key with N.at('key').
 * Every step paints its full end state (paint/wires/mark below), so a deep link or a jump looks like playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, companies and figures are fictional examples.
 * CSS: core.css (shared kit classes aes-) and intermediate.css (this level's ids and classes aem-). */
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
  var li = function (html, cls) { return '<div class="aes-li' + (cls ? ' ' + cls : '') + '">' + html + '</div>'; };
  var moral = function (id, x, y, w, text) { return I(id, x, y, '<span>' + text + '</span>', { w: w, cls: 'moral aes-moral hidden' }); };
  var box = function (id, x, y, w, h, title, sub, t) {
    return I(id, x, y, '<b>' + title + '</b>' + (sub ? '<small>' + sub + '</small>' : ''), { w: w, h: h, cls: 'aes-box ' + (t || 'gray') + ' hidden' });
  };
  var side = function (id, x, y, w) { return I(id, x, y, '', { w: w, cls: 'card gray aes-side hidden' }); };
  /* a Japanese term: kanji · reading · English */
  var jp = function (j, r, e) { return '<span class="aes-jp">' + j + '</span> <span class="aes-ro">' + r + '</span>' + (e ? ' <span class="aes-en">· ' + e + '</span>' : ''); };
  /* notes panel: rows of [key, text]; N.code for the panel, N.at('k1', 'k2') -> [line indexes] */
  var notes = function (name, rows) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (i < 0) throw new Error('aerospace ' + name + ': notes key not found: ' + arguments[k]);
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
    on.forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.add(k, c); else a.rm(k, c); });
  };

  var S = [];

  /* ======================= 1. From design to as-built ======================= */
  /* fictional cabin door assembly: [name, part number, quantity] */
  var DT_EBOM = [['ドア構造', 'D100', 1], ['ヒンジセット', 'D210', 2], ['ラッチ機構', 'D320', 1], ['ドアシール', 'D450', 1]];
  var DT_MADD = [['ファスナーキット', 'K900', 1], ['シーラント', 'C050', 1]];
  var DT_UNITS = sum(DT_EBOM.map(function (r) { return r[2]; }));
  var DT_MLINES = DT_EBOM.length + DT_MADD.length;
  /* engineering change: aircraft serial numbers in work, and the first serial with the new latch */
  var DT_MSN0 = 101, DT_N = 10, DT_EFF = 105;
  var DT_RETRO = DT_EFF - DT_MSN0, DT_NEW = DT_N - DT_RETRO;
  if (DT_UNITS !== 5 || DT_MLINES !== 6 || DT_RETRO !== 4 || DT_NEW !== 6) throw new Error('aero-digital-thread: data');
  var dt = notes('aero-digital-thread', [
    ['h1', '# 設計から引き渡しまで'],
    ['plm', 'PLM：3Dモデル、部品番号、改訂'],
    ['ebom', f('eBOM：設計どおりの製品（{0}行）', DT_EBOM.length)],
    ['mbom', f('mBOM：作り方に沿った構成、キットと消耗品を追加（{0}行）', DT_MLINES)],
    ['erp', 'ERP：部品の計画、購買、在庫、原価'],
    ['mes', 'MES：現場の作業指示と押印'],
    ['asb', '製造実績記録：機体ごとのすべてのシリアル番号'],
    ['b1', ''],
    ['h2', '# 設計変更'],
    ['eco', f('ラッチD320 rev B → rev C · MSN {0}から', DT_EFF)],
    ['ret', f('MSN {0}〜{1}は製造済み：改修{2}件', DT_MSN0, DT_EFF - 1, DT_RETRO)],
    ['b2', ''],
    ['h3', '# 構成管理'],
    ['cm', '設計どおり = 製造どおり = 整備後の状態'],
    ['jp', '# 構成管理 kōsei kanri · 設計変更 sekkei henkō']
  ]);
  var DT_FLOW = [['PLM', '設計データ', 'purple'], ['eBOM', '設計どおり', 'blue'], ['mBOM', '製造どおり', 'blue'], ['ERP', '計画 · 購買', 'amber'],
    ['MES', '製造現場', 'green'], ['製造実績', '機体ごと', 'red']];
  var DT_F = ids('aem-dt-f', 6), DT_W = ids('aem-dt-w', 5), DT_M = ids('aem-dt-m', DT_N), DT_C = ids('aem-dt-c', 3);
  var DT_ALL = DT_F.concat(DT_M, DT_C, ['aem-dt-tbl', 'aem-dt-mcap', 'aem-dt-side', 'aem-dt-moral']);
  var dtRow = function (r, cls) { return '<tr' + (cls ? ' class="' + cls + '"' : '') + '><td>' + r[1] + '</td><td>' + r[0] + '</td><td class="n">' + r[2] + '</td></tr>'; };
  /* table: n = number of mBOM extra rows, hl = row index to highlight, rev = latch revision letter */
  var dtTable = function (n, hl, rev) {
    var rows = DT_EBOM.map(function (r, k) { return dtRow(k === 2 ? [r[0] + ' · rev ' + rev, r[1], r[2]] : r, k === hl ? 'aes-hl' : ''); }).join('') +
      DT_MADD.slice(0, n).map(function (r) { return dtRow(r, 'aem-add'); }).join('');
    return '<table><tr><th>部品番号</th><th>品目</th><th class="n">数量</th></tr>' + rows + '</table>';
  };
  var DT_FX = function (k) { return 20 + k * 128; };
  var DT_FLOWALL = DT_F.join(' ');
  S.push({
    level: 'mid', id: 'aero-digital-thread', title: '設計から製造実績へ：PLM、BOM、構成管理', pillar: 'プロセス', file: 'digital-thread.md',
    tag: '1本のシステムの連鎖が、部品を<b>3Dモデル</b>から各機体に取り付けられた<b>シリアル番号</b>まで運びます。',
    code: dt.code,
    html: svg(DT_W.map(function (w, k) { var x = DT_FX(k) + 116; return wire(w, 'M ' + x + ' 56 L ' + (x + 10) + ' 56', {}); }).join('')) +
      DT_FLOW.map(function (r, k) { return box('aem-dt-f' + k, DT_FX(k), 24, 116, 64, r[0], r[1], r[2]); }).join('') +
      I('aem-dt-tbl', 20, 104, '', { w: 360, cls: 'aes-tbl hidden' }) +
      I('aem-dt-mcap', 20, 288, f('製造中の機体 · MSN {0}〜{1}', DT_MSN0, DT_MSN0 + DT_N - 1), { w: 360, cls: 'aes-cap hidden' }) +
      DT_M.map(function (m, k) { return I(m, 20 + k * 36, 310, String(DT_MSN0 + k), { w: 32, cls: 'aes-tag gray hidden' }); }).join('') +
      [['設計どおり', 'purple'], ['製造実績', 'green'], ['整備後の状態', 'amber']].map(function (r, k) {
        return I('aem-dt-c' + k, 20 + k * 140, 354, r[0], { w: 130, cls: 'aes-tag ' + r[1] + ' hidden' });
      }).join('') +
      side('aem-dt-side', 400, 110, 380) +
      moral('aem-dt-moral', 0, 404, 800, 'すべての機体は、その一生を通じて部品単位で承認された設計と一致していなければならない'),
    steps: [
      { line: dt.at('h1', 'plm'), say: '始まりは<b>PLM</b>（製品ライフサイクル管理）です。技術者が3Dモデルを作り、すべての部品に番号と改訂が付きます。', run: function (a) {
        a.text('aem-dt-side', hd('PLM') + li('<b>承認された設計</b>の唯一の置き場所です。モデル、図面、部品番号。') +
          li('部品番号と<b>改訂記号</b>で、どの版のことかが正確にわかります。'));
        paint(a, DT_ALL, 'aem-dt-f0 aem-dt-side');
        wires(a, DT_W, '');
        mark(a, DT_F, [], 'aes-on');
      }, wait: 3800 },
      { line: dt.at('ebom'), say: f('<b>eBOM</b>（設計部品表）は、設計どおりの製品を一覧にしたものです。このドアは{0}行です。', DT_EBOM.length), run: function (a) {
        a.text('aem-dt-tbl', dtTable(0, -1, 'B'));
        a.text('aem-dt-side', hd('eBOM') + li('技術者が製品を考えるとおりの、組立品と部品のツリーです。'));
        paint(a, DT_ALL, 'aem-dt-f0 aem-dt-f1 aem-dt-tbl aem-dt-side');
        wires(a, DT_W, 'aem-dt-w0');
        mark(a, DT_F, ['aem-dt-f1'], 'aes-on');
      }, wait: 3800 },
      { line: dt.at('mbom'), say: f('<b>mBOM</b>（製造部品表）は作り方に沿って並べ直し、キットや消耗品を加えます。これで{0}行です。', DT_MLINES), run: function (a) {
        a.text('aem-dt-tbl', dtTable(2, -1, 'B'));
        a.text('aem-dt-side', hd('mBOM') + li('<b>組立ステーション</b>と作業順でまとめます。') +
          li('工場には必要でも設計には出てこないもの、ファスナーキットやシーラントを加えます。'));
        paint(a, DT_ALL, 'aem-dt-f0 aem-dt-f1 aem-dt-f2 aem-dt-tbl aem-dt-side');
        wires(a, DT_W, 'aem-dt-w0 aem-dt-w1');
        mark(a, DT_F, ['aem-dt-f2'], 'aes-on');
        a.flash('aem-dt-tbl');
      }, wait: 4000 },
      { line: dt.at('erp'), say: '<b>ERP</b>システムはmBOMを使って生産を計画し、サプライヤーに部品を発注し、在庫を持ち、原価を追います。', run: function (a) {
        a.text('aem-dt-tbl', dtTable(2, -1, 'B'));
        a.text('aem-dt-side', hd('ERP') + li('発注書、在庫水準、機体ごとの原価。') +
          li('調達期間の長い部品は、数か月から数年前に発注します。'));
        paint(a, DT_ALL, 'aem-dt-f0 aem-dt-f1 aem-dt-f2 aem-dt-f3 aem-dt-tbl aem-dt-side');
        wires(a, DT_W, 'aem-dt-w0 aem-dt-w1 aem-dt-w2');
        mark(a, DT_F, ['aem-dt-f3'], 'aes-on');
      }, wait: 3800 },
      { line: dt.at('mes'), say: '現場では<b>MES</b>（製造実行システム）が作業手順を1つずつ示し、作業者と検査員が完了の押印をします。', run: function (a) {
        a.text('aem-dt-tbl', dtTable(2, -1, 'B'));
        a.text('aem-dt-side', hd('MES') + li('手順は飛ばせません。未完了の手順があると、機体は次へ進めません。') +
          li('締め付けトルクや検査結果はデータとして記録されます。'));
        paint(a, DT_ALL, 'aem-dt-f0 aem-dt-f1 aem-dt-f2 aem-dt-f3 aem-dt-f4 aem-dt-tbl aem-dt-side');
        wires(a, DT_W, 'aem-dt-w0 aem-dt-w1 aem-dt-w2 aem-dt-w3');
        mark(a, DT_F, ['aem-dt-f4'], 'aes-on');
      }, wait: 3800 },
      { line: dt.at('asb'), say: 'その結果が<b>製造実績記録</b>です。どのシリアル番号の部品が、どの改訂で、どの機体（MSN）に入ったかがわかります。', run: function (a) {
        a.text('aem-dt-tbl', dtTable(2, -1, 'B'));
        a.text('aem-dt-side', hd('製造実績記録') + li('MSN = 機体の製造番号。') +
          li('記録は機体とともに航空会社に渡り、<b>一生</b>保管されます。'));
        paint(a, DT_ALL, DT_FLOWALL + ' aem-dt-tbl aem-dt-mcap ' + DT_M.join(' ') + ' aem-dt-side');
        wires(a, DT_W, DT_W.join(' '));
        mark(a, DT_F, ['aem-dt-f5'], 'aes-on');
        tone(a, DT_M, 'gray');
      }, wait: 4000 },
      { line: dt.at('h2', 'eco'), say: f('ここで<b>設計変更</b>です。ラッチがrev Bからrev Cに変わり、<b>MSN {0}</b>から適用されます。', DT_EFF), run: function (a) {
        a.text('aem-dt-tbl', dtTable(2, 2, 'C'));
        a.text('aem-dt-side', hd('設計変更') + li('変更はPLMで始まり、右側の<b>すべての</b>システムに流れなければなりません。') +
          li('<b>適用範囲（エフェクティビティ）</b>は、どの機体から変更が適用されるかを示します。'));
        paint(a, DT_ALL, DT_FLOWALL + ' aem-dt-tbl aem-dt-mcap ' + DT_M.join(' ') + ' aem-dt-side');
        wires(a, DT_W, DT_W.join(' '));
        mark(a, DT_F, DT_F, 'aes-on');
        DT_M.forEach(function (m, k) { tone(a, m, DT_MSN0 + k >= DT_EFF ? 'green' : 'gray'); });
        a.send('aem-dt-f0', 'aem-dt-f5', 'rev C');
      }, wait: 4000 },
      { line: dt.at('ret'), say: f('MSN {0}〜{1}はrev Bで製造済みなので、<b>{2}件の改修</b>が必要です。残りの{3}機はライン上でrev Cになります。', DT_MSN0, DT_EFF - 1, DT_RETRO, DT_NEW), run: function (a) {
        a.text('aem-dt-tbl', dtTable(2, 2, 'C'));
        a.text('aem-dt-side', hd(f('改修{0}件', DT_RETRO)) + li(f('{0} − {1} = 変更前に製造された機体{2}機', DT_EFF, DT_MSN0, DT_RETRO)) +
          li('改修はどれも追加の作業で、その機体の記録に残さなければなりません。'));
        paint(a, DT_ALL, DT_FLOWALL + ' aem-dt-tbl aem-dt-mcap ' + DT_M.join(' ') + ' aem-dt-side');
        wires(a, DT_W, DT_W.join(' '));
        mark(a, DT_F, [], 'aes-on');
        DT_M.forEach(function (m, k) { tone(a, m, DT_MSN0 + k >= DT_EFF ? 'green' : 'red'); });
      }, wait: 4000 },
      { line: dt.at('h3', 'cm', 'jp'), say: 'これが<b>構成管理</b>です。設計どおり、製造どおり、整備後の状態は常に一致していなければなりません。', run: function (a) {
        a.text('aem-dt-tbl', dtTable(2, 2, 'C'));
        a.text('aem-dt-side', hd('構成管理') + li(jp('構成管理', 'kōsei kanri', '構成管理')) +
          li(jp('設計変更', 'sekkei henkō', '設計変更')) + li('引き渡し後は、航空会社の整備システムが<b>整備後の状態</b>を管理します。'));
        paint(a, DT_ALL, DT_FLOWALL + ' aem-dt-tbl aem-dt-mcap ' + DT_M.join(' ') + ' ' + DT_C.join(' ') + ' aem-dt-side aem-dt-moral');
        wires(a, DT_W, DT_W.join(' '));
        mark(a, DT_F, [], 'aes-on');
        DT_M.forEach(function (m, k) { tone(a, m, DT_MSN0 + k >= DT_EFF ? 'green' : 'red'); });
      }, wait: 4200 }
    ]
  });

  /* ======================= 2. The final assembly line ======================= */
  var FL_DAYS = 20, FL_RATE = 10, FL_ST = 5;
  var FL_TAKT = FL_DAYS / FL_RATE, FL_FLOW = FL_ST * FL_TAKT;
  var FL_DEL = 500, FL_LATE = 40, FL_OTD = Math.round(100 * (FL_DEL - FL_LATE) / FL_DEL);
  var FL_JOBS = 120, FL_TRAV = 3, FL_TPCT = (100 * FL_TRAV / FL_JOBS).toFixed(1);
  var FL_OUT = 10, FL_REW = 1, FL_FPY = Math.round(100 * (FL_OUT - FL_REW) / FL_OUT);
  if (FL_TAKT !== 2 || FL_FLOW !== 10 || FL_OTD !== 92 || FL_TPCT !== '2.5' || FL_FPY !== 90) throw new Error('aero-assembly-line: data');
  var fl = notes('aero-assembly-line', [
    ['h1', '# 最終組立ライン（架空）'],
    ['st', f('{0}ステーション · 機体はタクトごとに1ステーション進む', FL_ST)],
    ['rate', f('レート：{1}稼働日で{0}機', FL_RATE, FL_DAYS)],
    ['takt', f('タクト = {0} ÷ {1} = 1ステーションあたり{2}日', FL_DAYS, FL_RATE, FL_TAKT)],
    ['flow', f('流れ時間 = {0} × {1} = ライン上で{2}日', FL_ST, FL_TAKT, FL_FLOW)],
    ['b1', ''],
    ['h2', '# 部品と問題'],
    ['otd', f('サプライヤーの納期遵守：{1}件中{0}件 = {2}%', FL_DEL - FL_LATE, FL_DEL, FL_OTD)],
    ['trav', f('持ち越し作業：{1}件中{0}件 = {2}%', FL_TRAV, FL_JOBS, FL_TPCT)],
    ['fpy', f('直行率：{1}機中{0}機 = {2}%', FL_OUT - FL_REW, FL_OUT, FL_FPY)],
    ['b2', ''],
    ['jp', '# 組立ライン kumitate rain · 欠品 keppin']
  ]);
  var FL_SX = function (k) { return 20 + k * 154; };
  var FL_S = ids('aem-fl-s', FL_ST), FL_A = ids('aem-fl-a', 4), FL_K = ids('aem-fl-k', 4);
  var FL_ALL = FL_S.concat(FL_A, FL_K, ['aem-fl-sup', 'aem-fl-alert', 'aem-fl-trav', 'aem-fl-note', 'aem-fl-moral']);
  /* aircraft positions (station index, or -1 = not yet on the line) for each "shift" of the line */
  var FL_POS = [[0, -1, -1, -1], [1, 0, -1, -1], [2, 1, 0, -1], [3, 2, 1, 0], [4, 3, 2, 1]];
  var flPlace = function (a, p) {
    FL_A.forEach(function (id, k) {
      var s = FL_POS[p][k];
      a.move(id, s < 0 ? FL_SX(0) + 34 : FL_SX(s) + 34, s < 0 ? -60 : 104);
    });
    var on = FL_A.filter(function (id, k) { return FL_POS[p][k] >= 0; });
    return on.join(' ');
  };
  var FL_KPI = [['レート', FL_RATE + '機/月', '引き渡し機数', 'blue'], ['タクト', FL_TAKT + '日', '1ステーションあたり', 'purple'],
    ['サプライヤー納期遵守', FL_OTD + '%', '納期どおり、数量どおり', 'amber'], ['直行率', FL_FPY + '%', '最後に手直しなし', 'green']];
  var flKpi = function (k) { var r = FL_KPI[k]; return '<small>' + r[0] + '</small><b>' + r[1] + '</b><i>' + r[2] + '</i>'; };
  var FL_BASE = FL_S.join(' ') + ' aem-fl-note';
  S.push({
    level: 'mid', id: 'aero-assembly-line', title: '最終組立ラインとそのKPI', pillar: 'オペレーション', file: 'assembly-line.md',
    tag: 'パルスラインでは、各機体が<b>タクト</b>ごとに1ステーション進みます。部品の遅れや手直しはすぐKPIに表れます。',
    code: fl.code,
    html:
      ['胴体結合', '主翼と脚', 'システム', '客室', '試験と塗装'].map(function (n, k) {
        return box('aem-fl-s' + k, FL_SX(k), 40, 146, 104, n, f('ステーション{0}', k + 1), 'gray');
      }).join('') +
      FL_A.map(function (id, k) { return I(id, FL_SX(0) + 34, -60, 'MSN ' + (201 + k), { w: 78, cls: 'aes-tag blue hidden' }); }).join('') +
      I('aem-fl-sup', FL_SX(1), 160, '部品は各ステーションに届く', { w: 300, cls: 'aes-tag amber hidden' }) +
      I('aem-fl-alert', FL_SX(1) + 4, 4, '部品がない！', { w: 138, h: 30, cls: 'aes-alert hidden' }) +
      I('aem-fl-trav', FL_SX(2), 160, '作業を後のステーションへ持ち越す', { w: 300, cls: 'aes-tag red hidden' }) +
      I('aem-fl-note', 20, 200, '', { w: 760, cls: 'card gray aes-side hidden' }) +
      FL_K.map(function (id, k) { return I(id, 20 + k * 192, 300, flKpi(k), { w: 180, cls: 'aes-kpi ' + FL_KPI[k][3] + ' hidden' }); }).join('') +
      moral('aem-fl-moral', 0, 404, 800, 'リズムを守る：部品は時間どおり、作業はそのステーションで、最初から正しく'),
    steps: [
      { line: fl.at('h1', 'st'), say: f('<b>最終組立ライン</b>には{0}つのステーションがあります。各機体は一斉に1ステーションずつ進みます。', FL_ST), run: function (a) {
        a.text('aem-fl-note', li('このようなラインは<b>パルスライン</b>と呼ばれます。すべての機体が同時に動きます。'));
        paint(a, FL_ALL, FL_BASE + ' ' + flPlace(a, 0));
      }, wait: 3600 },
      { line: fl.at('rate', 'takt'), say: f('{1}稼働日で<b>月{0}機</b>を引き渡すには、ラインは<b>{2}日</b>ごとに動く必要があります。このリズムが<b>タクト</b>タイムです。', FL_RATE, FL_DAYS, FL_TAKT), run: function (a) {
        a.text('aem-fl-note', li(f('タクト = 使える時間 ÷ 需要 = {0} ÷ {1} = {2}日。', FL_DAYS, FL_RATE, FL_TAKT)) +
          li('各ステーションは1タクト以内に作業を終えなければなりません。'));
        paint(a, FL_ALL, FL_BASE + ' aem-fl-k0 aem-fl-k1 ' + flPlace(a, 1));
      }, wait: 4000 },
      { line: fl.at('flow'), say: f('各機体はライン上で{0} × {1} = <b>{2}日</b>過ごし、その間もタクトごとに新しい機体が入ります。', FL_ST, FL_TAKT, FL_FLOW), run: function (a) {
        a.text('aem-fl-note', li('そのためラインには常に段階の違う機体が何機もあります。多額の<b>仕掛品</b>です。'));
        paint(a, FL_ALL, FL_BASE + ' aem-fl-k0 aem-fl-k1 ' + flPlace(a, 3));
      }, wait: 3800 },
      { line: fl.at('h2', 'otd'), say: f('何千もの部品が時間どおりに届かなければなりません。今月は{1}件中{0}件が納期どおりで、<b>OTD {2}%</b>です。', FL_DEL - FL_LATE, FL_DEL, FL_OTD), run: function (a) {
        a.text('aem-fl-note', li('OTD = 納期遵守率。遅れる部品は1つ1つが痛手なので、多くのラインは95%を大きく上回ることを求めます。') +
          li(f('{0}件の遅れは、ステーションを止める{0}回の機会です。', FL_LATE)));
        paint(a, FL_ALL, FL_BASE + ' aem-fl-k0 aem-fl-k1 aem-fl-k2 aem-fl-sup ' + flPlace(a, 3));
      }, wait: 4000 },
      { line: fl.at('otd'), say: 'ステーション2でブラケットが足りません。ほかの機体は進み続けなければならないので、ラインは待てません。', run: function (a) {
        a.text('aem-fl-note', li('1つのステーションを止めれば、<b>ライン全体</b>とその上のすべての機体が止まります。'));
        paint(a, FL_ALL, FL_BASE + ' aem-fl-k0 aem-fl-k1 aem-fl-k2 aem-fl-alert ' + flPlace(a, 3));
        mark(a, FL_S, ['aem-fl-s1'], 'aes-on');
        tone(a, 'aem-fl-s1', 'red');
        a.flash('aem-fl-alert');
      }, wait: 3800 },
      { line: fl.at('trav'), say: f('そこで作業を<b>持ち越し</b>ます。機体は先へ進み、作業は後で行います。今月は{1}件中{0}件の作業が持ち越されました。', FL_TRAV, FL_JOBS), run: function (a) {
        a.text('aem-fl-note', li('持ち越し作業は時間がかかり、リスクも高くなります。ほかの部品がじゃまになり、ほかのチームはそれを避けて作業します。') +
          li(f('持ち越し作業 = {0} ÷ {1} = 作業の{2}%。', FL_TRAV, FL_JOBS, FL_TPCT)));
        paint(a, FL_ALL, FL_BASE + ' aem-fl-k0 aem-fl-k1 aem-fl-k2 aem-fl-trav ' + flPlace(a, 4));
        mark(a, FL_S, ['aem-fl-s2'], 'aes-on');
        tone(a, 'aem-fl-s1', 'gray');
        tone(a, 'aem-fl-s2', 'amber');
      }, wait: 4000 },
      { line: fl.at('fpy'), say: f('最後に、{1}機中{0}機が手直しなしで最終検査に合格しました。<b>直行率{2}%</b>です。', FL_OUT - FL_REW, FL_OUT, FL_FPY), run: function (a) {
        a.text('aem-fl-note', li('直行率は、最後に直したのではなく、各ステーションで品質を作り込めているかを示します。'));
        paint(a, FL_ALL, FL_BASE + ' ' + FL_K.join(' ') + ' ' + flPlace(a, 4));
        mark(a, FL_S, ['aem-fl-s4'], 'aes-on');
        tone(a, 'aem-fl-s1 aem-fl-s2', 'gray');
        tone(a, 'aem-fl-s4', 'green');
      }, wait: 3800 },
      { line: fl.at('h1', 'otd', 'trav', 'fpy'), say: 'KPIはまとめて読みます。OTDが低いと持ち越し作業が生まれ、持ち越し作業は手直しを生み、手直しは<b>レート</b>を危うくします。', run: function (a) {
        a.text('aem-fl-note', li('チームは毎日ラインに集まり、これらの数字と主な問題を確認します。') +
          li('症状だけでなく、上流の原因（サプライヤー、設計、作業指示）を直します。'));
        paint(a, FL_ALL, FL_BASE + ' ' + FL_K.join(' ') + ' ' + flPlace(a, 4));
        mark(a, FL_S, [], 'aes-on');
        tone(a, FL_S, 'gray');
        mark(a, FL_K, [], 'aes-on');
      }, wait: 4000 },
      { line: fl.at('jp'), say: 'まとめ：ラインには<b>リズム</b>があります。部品、作業、品質がそれに遅れ始めたら、KPIが早めに教えてくれます。', run: function (a) {
        a.text('aem-fl-note', li(jp('組立ライン', 'kumitate rain', '組立ライン')) + li(jp('欠品', 'keppin', '部品の欠品')));
        paint(a, FL_ALL, FL_BASE + ' ' + FL_K.join(' ') + ' aem-fl-moral ' + flPlace(a, 4));
        mark(a, FL_S, [], 'aes-on');
        tone(a, FL_S, 'gray');
      }, wait: 4000 }
    ]
  });

  /* ======================= 3. MRO systems and a sample architecture ======================= */
  var MS_FLT = 3000, MS_DEL = 24, MS_DR = (100 * (MS_FLT - MS_DEL) / MS_FLT).toFixed(1);
  var MS_TPLAN = 20, MS_TACT = 23, MS_TOVER = MS_TACT - MS_TPLAN;
  var MS_AOG = [6, 14, 4], MS_AOGT = sum(MS_AOG);
  if (MS_DR !== '99.2' || MS_TOVER !== 3 || MS_AOGT !== 24) throw new Error('aero-mro-systems: data');
  var ms = notes('aero-mro-systems', [
    ['h1', '# 航空会社のMRO：システム（アーキテクチャ例）'],
    ['ahm', '機体の状態監視：飛行中からの故障とセンサーのデータ'],
    ['me', 'M&Eシステム：整備プログラム、期限の来る作業、記録'],
    ['pln', '計画：作業を点検と格納庫の枠にまとめる'],
    ['erp', 'ERP/部品：在庫、シリアル番号、出荷証明書'],
    ['mob', '整備士のタブレット：電子作業カードと署名'],
    ['rec', '技術記録：各機体の法的な履歴'],
    ['ana', '分析：機材全体の信頼性の傾向'],
    ['b1', ''],
    ['h2', '# 今月のKPI（架空）'],
    ['dr', f('定時出発率（技術要因）：({0} − {1}) ÷ {0} = {2}%', num(MS_FLT), MS_DEL, MS_DR)],
    ['tat', f('C整備のTAT：計画{1}日に対し{0}日（+{2}）', MS_TACT, MS_TPLAN, MS_TOVER)],
    ['aog', f('AOG時間：{0} + {1} + {2} = {3}', MS_AOG[0], MS_AOG[1], MS_AOG[2], MS_AOGT)],
    ['b2', ''],
    ['jp', '# 整備記録 seibi kiroku · maintenance records']
  ]);
  /* boxes: [id suffix, x, y, title, sub, tone] */
  var MS_BX = [['ac', 20, 20, '機体', 'センサー · 故障メッセージ', 'blue'], ['ahm', 210, 20, '状態監視', 'リアルタイムの警告', 'purple'],
    ['ana', 400, 20, '分析', '機材の信頼性', 'purple'], ['pln', 20, 130, '計画', '点検 · 格納庫の枠', 'amber'],
    ['me', 210, 130, 'M&Eシステム', 'プログラム · 期限の作業', 'green'], ['erp', 400, 130, 'ERP/部品', '在庫 · 証明書', 'amber'],
    ['mob', 20, 240, '整備士のタブレット', '電子作業カード · 署名', 'blue'], ['rec', 210, 240, '技術記録', '法的な履歴', 'red'],
    ['aud', 400, 240, '当局の監査', '記録を確認する', 'gray']];
  var MS_B = MS_BX.map(function (r) { return 'aem-ms-' + r[0]; });
  /* wires: [id, path] */
  var MS_WR = [['ac', 'M 190 52 L 208 52'], ['ahm', 'M 295 86 L 295 128'], ['pln', 'M 208 162 L 192 162'], ['erp', 'M 382 162 L 398 162'],
    ['mob', 'M 105 238 L 105 196'], ['rec', 'M 295 238 L 295 196'], ['aud', 'M 398 272 L 382 272'], ['ana', 'M 372 128 L 410 88']];
  var MS_W = MS_WR.map(function (r) { return 'aem-ms-w' + r[0]; });
  var MS_K = ids('aem-ms-k', 3);
  var MS_KPI = [['定時出発率', MS_DR + '%', f('{1}便中{0}件の遅延', MS_DEL, num(MS_FLT)), 'green'],
    ['C整備のTAT', f('+{0}日', MS_TOVER), f('計画{1}日に対し{0}日', MS_TACT, MS_TPLAN), 'amber'], ['AOG時間', String(MS_AOGT), f('{0}件', MS_AOG.length), 'red']];
  var msKpi = function (k) { var r = MS_KPI[k]; return '<small>' + r[0] + '</small><b>' + r[1] + '</b><i>' + r[2] + '</i>'; };
  var MS_ALL = MS_B.concat(MS_K, ['aem-ms-side', 'aem-ms-moral']);
  var msB = function (n) { return MS_B.filter(function (b) { return n.split(' ').indexOf(b.replace('aem-ms-', '')) >= 0; }).join(' '); };
  var msW = function (n) { return n.split(' ').filter(Boolean).map(function (k) { return 'aem-ms-w' + k; }).join(' '); };
  var MS_FULL = 'ac ahm ana pln me erp mob rec aud';
  S.push({
    level: 'mid', id: 'aero-mro-systems', title: 'MROのシステム、データ、アーキテクチャ例', pillar: 'システム', file: 'mro-systems.md',
    tag: '航空会社の整備ITの中心には<b>M&amp;Eシステム</b>があり、ほかのシステムはすべてそこへデータを送るか、そこから読み取ります。',
    code: ms.code,
    html: svg(MS_WR.map(function (r) { return wire('aem-ms-w' + r[0], r[1], {}); }).join('')) +
      MS_BX.map(function (r) { return box('aem-ms-' + r[0], r[1], r[2], 170, 64, r[3], r[4], r[5]); }).join('') +
      MS_K.map(function (id, k) { return I(id, 20 + k * 190, 322, msKpi(k), { w: 170, cls: 'aes-kpi ' + MS_KPI[k][3] + ' hidden' }); }).join('') +
      side('aem-ms-side', 590, 20, 194) +
      moral('aem-ms-moral', 0, 404, 800, '記録になければ、作業はしていないのと同じ'),
    steps: [
      { line: ms.at('h1', 'ahm'), say: '飛行中、<b>機体</b>は故障メッセージとセンサーデータを地上へ送ります。それにより<b>状態監視</b>が早めに技術者へ警告できます。', run: function (a) {
        a.text('aem-ms-side', hd('状態監視') + li('技術者は、機体が着陸する<b>前に</b>部品と人を準備できます。'));
        paint(a, MS_ALL, msB('ac ahm') + ' aem-ms-side');
        wires(a, MS_W, msW('ac'));
        mark(a, MS_B, ['aem-ms-ahm'], 'aes-on');
        a.send('aem-ms-ac', 'aem-ms-ahm', '故障');
      }, wait: 3800 },
      { line: ms.at('me'), say: '<b>M&amp;Eシステム</b>（整備・技術）は整備プログラムを持ち、時間、サイクル、日数でどの作業の期限が来るかを把握しています。', run: function (a) {
        a.text('aem-ms-side', hd('M&Eシステム') + li('すべての機体、エンジン、時間限界部品を追跡します。') + li('アーキテクチャ全体の中心です。'));
        paint(a, MS_ALL, msB('ac ahm me') + ' aem-ms-side');
        wires(a, MS_W, msW('ac ahm'));
        mark(a, MS_B, ['aem-ms-me'], 'aes-on');
      }, wait: 3800 },
      { line: ms.at('pln'), say: '<b>計画</b>は期限の来た作業をワークパッケージにまとめます。夜間点検や、格納庫の枠での重整備です。', run: function (a) {
        a.text('aem-ms-side', hd('計画') + li('期限、格納庫のスペース、人、運航スケジュールのバランスを取ります。'));
        paint(a, MS_ALL, msB('ac ahm me pln') + ' aem-ms-side');
        wires(a, MS_W, msW('ac ahm pln'));
        mark(a, MS_B, ['aem-ms-pln'], 'aes-on');
      }, wait: 3600 },
      { line: ms.at('erp'), say: '<b>ERP/部品</b>が部品を引き当てます。各部品には、耐空性を証明する<b>出荷証明書</b>が付いています。', run: function (a) {
        a.text('aem-ms-side', hd('部品') + li('取り付けたすべての部品について、シリアル番号と証明書を追跡します。') +
          li('証明書がなければ、取り付けない。'));
        paint(a, MS_ALL, msB('ac ahm me pln erp') + ' aem-ms-side');
        wires(a, MS_W, msW('ac ahm pln erp'));
        mark(a, MS_B, ['aem-ms-erp'], 'aes-on');
      }, wait: 3800 },
      { line: ms.at('mob'), say: '整備士はタブレットの<b>電子作業カード</b>で作業し、手順が終わるたびに署名します。', run: function (a) {
        a.text('aem-ms-side', hd('整備士のタブレット') + li('手順、図面、注意が画面に出ます。署名は時刻と人とともに記録されます。'));
        paint(a, MS_ALL, msB('ac ahm me pln erp mob') + ' aem-ms-side');
        wires(a, MS_W, msW('ac ahm pln erp mob'));
        mark(a, MS_B, ['aem-ms-mob'], 'aes-on');
      }, wait: 3600 },
      { line: ms.at('rec'), say: 'すべての署名は<b>技術記録</b>に入ります。機体の法的な履歴です。当局はいつでも監査できます。', run: function (a) {
        a.text('aem-ms-side', hd('技術記録') + li('記録は完全で読みやすく、何年も保管しなければなりません。') +
          li('機体を売るときやリースから返すときの価値も、記録で決まります。'));
        paint(a, MS_ALL, msB('ac ahm me pln erp mob rec aud') + ' aem-ms-side');
        wires(a, MS_W, msW('ac ahm pln erp mob rec aud'));
        mark(a, MS_B, ['aem-ms-rec'], 'aes-on');
      }, wait: 4000 },
      { line: ms.at('ana'), say: '<b>分析</b>は機材全体からデータを集め、故障の多すぎる部品や見直せる作業を見つけます。', run: function (a) {
        a.text('aem-ms-side', hd('分析') + li('信頼性レポートは<b>整備プログラム</b>にフィードバックされます。'));
        paint(a, MS_ALL, msB(MS_FULL) + ' aem-ms-side');
        wires(a, MS_W, MS_W.join(' '));
        mark(a, MS_B, ['aem-ms-ana'], 'aes-on');
      }, wait: 3600 },
      { line: ms.at('h2', 'dr', 'tat', 'aog'), say: f('今月のKPIは3つです。定時出発率<b>{0}%</b>、C整備の{1}日遅れ、<b>AOG {2}時間</b>（飛べない機体）。', MS_DR, MS_TOVER, MS_AOGT), run: function (a) {
        a.text('aem-ms-side', hd('KPI') + li('定時出発率：技術的な遅延なしに出発した便。') +
          li('TAT：点検の所要日数。AOG：飛べない状態の機体。'));
        paint(a, MS_ALL, msB(MS_FULL) + ' ' + MS_K.join(' ') + ' aem-ms-side');
        wires(a, MS_W, MS_W.join(' '));
        mark(a, MS_B, [], 'aes-on');
      }, wait: 4200 },
      { line: ms.at('jp'), say: 'まとめ：M&amp;Eシステムが中核で、そこに残る<b>記録</b>は作業そのものと同じくらい重要です。', run: function (a) {
        a.text('aem-ms-side', hd('日本語では') + li(jp('整備記録', 'seibi kiroku', '整備記録')) + li(jp('定時出発率', 'teiji shuppatsu ritsu', '定時出発率')));
        paint(a, MS_ALL, msB(MS_FULL) + ' ' + MS_K.join(' ') + ' aem-ms-side aem-ms-moral');
        wires(a, MS_W, MS_W.join(' '));
        mark(a, MS_B, ['aem-ms-me', 'aem-ms-rec'], 'aes-on');
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'aero-digital-thread': {
      facts: [['PLM', '製品ライフサイクル管理：承認された設計の基幹システム。'],
        ['eBOM / mBOM', '設計部品表（設計どおり）と製造部品表（製造どおり、ステーション別）。'],
        ['MES', '製造実行システム：現場のデジタル作業指示と署名。'],
        ['適用範囲（エフェクティビティ）', '設計変更が適用される機体の製造番号（MSN）。'],
        ['構成管理', '設計どおり、製造どおり、整備後の状態の3つを一致させ続けること。']],
      pitfalls: ['PLMで部品を変えても、変更がERPとMESに届かないこと。ラインは古い改訂で作ってしまいます。',
        'mBOMをeBOMのコピーとして扱うこと。両者はわざと違う並びになっています。',
        '変更前に製造済みの機体の改修を忘れること。'],
      uses: ['PLM、ERP、MESのデータをつなぐデジタルスレッドのプロジェクト。', '各機体に完全な製造実績記録を付けて引き渡すこと。',
        '影響分析：変更がどの機体と在庫に及ぶか。'],
      interview: [{ q: 'eBOMとmBOMの違いは何ですか。', a: 'eBOMは技術者が設計したとおりの製品を示します。mBOMは工場がどう作るかを示し、ステーションと作業順でまとめ、キットや消耗品を加えたものです。' },
        { q: '適用範囲（エフェクティビティ）とは何ですか。', a: '変更が適用されるシリアル番号の範囲です。それより前の機体は古い構成のままか、改修が必要です。' }]
    },
    'aero-assembly-line': {
      facts: [['タクトタイム', '使える稼働時間を、必要な台数で割ったもの。'],
        ['パルスライン', 'すべての機体が同時に次のステーションへ進むライン。'],
        ['OTD', '納期遵守率：サプライヤーの納入のうち、納期どおり（かつ数量どおり）に届いた割合。'],
        ['持ち越し作業', '予定のステーションで終わらず、ラインの後の方で行う作業。'],
        ['直行率', '手直しなしで検査に合格した台数の割合。']],
      pitfalls: ['サプライヤーのOTDが支えられないうちにレートを上げること。',
        '持ち越し作業を数えずに隠すこと。それは早期の警告です。',
        '上流の根本原因ではなく、ラインで症状を直すこと。'],
      uses: ['KPIボードを囲む毎日のライン会議。', 'OTDとラインの問題を結びつけるサプライヤー評価表。',
        '増産前のレート準備状況レビュー。'],
      interview: [{ q: 'タクトタイムはどう計算しますか。', a: '使える時間を需要で割ります。20稼働日で10機なら、タクトは1ステーションあたり2日です。' },
        { q: '持ち越し作業はなぜ悪いのですか。', a: '順番を外れて行うからです。手が届きにくく、ほかの作業を乱し、時間がかかり、ミスのリスクも上がります。' }]
    },
    'aero-mro-systems': {
      facts: [['M&Eシステム', '整備・技術システム：プログラム、期限の来る作業、記録。'],
        ['定時出発率', '技術的な遅延（多くは15分超で数える）や欠航なしに出発した便の割合。'],
        ['TAT', 'ターンアラウンドタイム：点検や修理にかかる時間。'],
        ['AOG', '機体が地上にあり飛べない状態：故障が直るまで飛べない。'],
        ['出荷証明書', '部品が耐空性を満たし、取り付けてよいことを示す書類。']],
      pitfalls: ['記録を事務作業として扱うこと。記録が欠けると、機体が飛べなくなったり価値が下がったりします。',
        '基礎データ（部品、シリアル、作業）がきれいになる前に分析を作ること。',
        '格納庫の弱いWi-Fiを考えずにタブレットを展開すること。'],
      uses: ['紙の作業カードをタブレットに置き換えること。', '状態監視と部品計画を結びつけること。', '機材の信頼性管理プログラム。'],
      interview: [{ q: '定時出発率（ディスパッチ・リライアビリティ）とは何ですか。', a: '予定便のうち、技術的な遅延や欠航なしに出発した割合です。例：(3,000 − 24) ÷ 3,000 = 99.2%。' },
        { q: '技術記録はなぜそれほど重要ですか。', a: '耐空性の法的な証明であり、当局が確認し、売却やリース返却のときの機体の価値も決めるからです。' }]
    }
  });
})();
