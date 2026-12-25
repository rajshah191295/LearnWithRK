/* Healthcare Data & Privacy track: Intermediate lessons (level 'mid'):
 * consent and purpose of use as a process, measuring re-identification risk (k-anonymity, l-diversity),
 * and a sample privacy-safe data platform with its KPIs.
 * Stage is 800 x 450 px. NOTES panel; steps point at note lines by short keys (notes() below).
 * Every step paints its full end state. Every number on stage comes from the fixed data below, with checks
 * that throw if it drifts. Shared stage kit: core.css (hdp-*); this level: hdp2-* (intermediate.css).
 * People, companies and figures are fictional examples. General education, not legal advice; facts as of 2026. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var o = []; for (var k = 0; k < n; k++) o.push(k); return o; };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  /* fill {name} placeholders, so every sentence stays one translatable string */
  var fmt = function (s, o) { return s.replace(/\{(\w+)\}/g, function (m, k) { return o[k] !== undefined ? o[k] : m; }); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h, c) { return '<div class="hdp-li' + (c ? ' ' + c : '') + '">' + h + '</div>'; };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var side = function (id, y, w) { return I(id, 800 - 16 - (w || 288), y || 16, '', { w: w || 288, cls: 'card gray hdp-side hidden' }); };
  var tag = function (id, x, y, text, t, w) { return I(id, x, y, text, { w: w, cls: 'hdp-tag ' + (t || 'gray') + ' hidden' }); };
  var node = function (id, x, y, w, ico, title, sub, t, h) {
    return I(id, x, y, '<i class="hdp-ico">' + ico + '</i><b id="' + id + '-b">' + title + '</b>' + (sub !== undefined ? '<small id="' + id + '-s">' + sub + '</small>' : ''),
      { w: w, h: h, cls: 'card hdp-node ' + (t || 'gray') + ' hidden' });
  };
  /* a table: widths[] per column, head[] and rows[][]; cell ids <id>-<row>-<col>, header <id>-h-<col>, row <id>-r<row> */
  var table = function (id, x, y, widths, head, rows) {
    var w = sum(widths) + 3;
    var cell = function (rid, k, v) { return '<span id="' + rid + '-' + k + '" style="width:' + widths[k] + 'px">' + v + '</span>'; };
    return I(id, x, y, '<div class="hdp-tr hdp-th" id="' + id + '-rh">' + head.map(function (v, k) { return cell(id + '-h', k, v); }).join('') + '</div>' +
      rows.map(function (r, i) { return '<div class="hdp-tr" id="' + id + '-r' + i + '">' + r.map(function (v, k) { return cell(id + '-' + i, k, v); }).join('') + '</div>'; }).join(''),
      { w: w, cls: 'hdp-tbl hidden' });
  };
  /* notes panel: rows of [key, text]; at('key', ...) -> line index (or array) */
  var notes = function (name, rows) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (i < 0 || !arguments[k]) throw new Error(name + ': note key not found: ' + arguments[k]);
          out.push(i);
        }
        return out.length === 1 ? out[0] : out;
      }
    };
  };
  var list = function (v) { return Array.isArray(v) ? v : v.split(/\s+/).filter(Boolean); };
  /* show exactly the ids in `on` among `all` */
  var paint = function (a, all, on) {
    var keep = {}, o = list(on);
    o.forEach(function (k) { keep[k] = 1; });
    var off = list(all).filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (o.length) a.show(o);
  };
  /* draw exactly the wires in `on` among `all` */
  var wires = function (a, all, on) {
    var keep = {};
    list(on).forEach(function (k) { keep[k] = 1; });
    list(all).forEach(function (k) { if (keep[k]) a.draw(k); else a.rm(k, 'drawn'); });
  };
  /* add class c to exactly the ids in `on` among `all` */
  var mark = function (a, all, on, c) {
    var keep = {};
    list(on).forEach(function (k) { keep[k] = 1; });
    list(all).forEach(function (k) { if (keep[k]) a.add(k, c); else a.rm(k, c); });
  };

  var S = [];

  /* ======================= 1. Consent and Purpose of Use ======================= */
  var N1 = notes('hdp-consent', [
    ['h1', '# まず利用目的'],
    ['p1', '- データを使う理由を伝える：掲示、ウェブサイト'],
    ['', ''],
    ['h2', '# 診療での利用：掲示でカバー'],
    ['p2', '- 治療、請求、紹介状'],
    ['', ''],
    ['h3', '# 新しい目的には別の根拠'],
    ['p3', '- 研究、AI製品、マーケティング'],
    ['p4', '- 同意、匿名加工情報、特別な法律'],
    ['', ''],
    ['h4', '# よい同意とは'],
    ['p5', '- 具体的、十分な説明、自由な意思'],
    ['p6', '- 撤回が同意と同じくらい簡単'],
    ['', ''],
    ['h5', '# 同意はデータ'],
    ['p7', '- 記録：誰が、どの範囲に、いつ、どの版で'],
    ['p8', '- 書き出しのたびに確認'],
    ['', ''],
    ['h6', '# KPI'],
    ['p9', '- 同意の取得率・撤回を反映するまでの日数']
  ]);
  /* purposes on the clinic notice: [text, status]  0 covered · 1 own basis · 2 opt-in or drop */
  var PUR = [['あなたの治療と、医療チーム内での相談', 0], ['公的保険者への請求', 0], ['他の病院への紹介状', 0],
    ['大学の糖尿病研究', 1], ['事業者のAI製品の学習', 1], ['健康食品の広告', 2]];
  var PST = [['掲示でカバーされる', 'green'], ['別の根拠が必要', 'amber'], ['明示の同意、さもなくばやめる', 'red']];
  /* consent records: [patient, form version, research yes?, withdrawn?] */
  var CR = [['P-01', 'v2', 1, 0], ['P-02', 'v2', 0, 0], ['P-03', 'v1', 1, 0], ['P-04', 'v2', 1, 1], ['P-05', 'v2', 1, 0],
    ['P-06', 'v1', 0, 0], ['P-07', 'v2', 1, 0], ['P-08', 'v2', 1, 0], ['P-09', 'v1', 1, 1], ['P-10', 'v2', 0, 0]];
  /* filter stages: a row is dropped at stage s when drop(row) <= s */
  var dropAt = function (r) { return !r[2] ? 1 : r[3] ? 2 : r[1] !== 'v2' ? 3 : 99; };
  var left = function (s) { return CR.filter(function (r) { return dropAt(r) > s; }).length; };
  var N_R = left(1), N_W = left(2), N_V = left(3);
  var WD_DAYS = [2, 5];
  var COVER = Math.round(100 * N_R / CR.length);
  if (CR.length !== 10 || N_R !== 7 || N_W !== 5 || N_V !== 4 || COVER !== 70 || Math.max.apply(null, WD_DAYS) !== 5) throw new Error('hdp-consent: data drifted');
  var A_P = range(PUR.length).map(function (k) { return 'hdp2-a-p' + k; });
  var A_S = range(PUR.length).map(function (k) { return 'hdp2-a-s' + k; });
  var A_ROWS = range(CR.length).map(function (i) { return 'hdp2-a-t-r' + i; });
  var A_ALL = A_P.concat(A_S, ['hdp2-a-nh', 'hdp2-a-form', 'hdp2-a-t', 'hdp2-a-cnt', 'hdp2-a-side', 'hdp2-a-moral']);
  var aSide = function (a, html) { a.text('hdp2-a-side', html); };
  /* stage s: rows dropped at or before s are struck; label of the count tag */
  var CNT = ['研究対象の患者{n}人', '研究に同意した人{n}人', '撤回していない人{n}人', 'AIを含む第2版に署名した人{n}人'];
  var aTable = function (a, s) {
    mark(a, A_ROWS, CR.map(function (r, i) { return dropAt(r) <= s ? A_ROWS[i] : ''; }).filter(Boolean), 'hdp-x');
    var col = s === 1 ? 2 : s === 2 ? 3 : s === 3 ? 1 : -1;
    [1, 2, 3].forEach(function (k) { tone(a, 'hdp2-a-t-h-' + k, k === col ? 'amber' : ''); });
    a.text('hdp2-a-cnt', fmt(CNT[s], { n: [CR.length, N_R, N_W, N_V][s] }));
    tone(a, 'hdp2-a-cnt', s === 3 ? 'green' : 'blue');
  };
  S.push({
    level: 'mid', id: 'hdp-consent', title: '同意と利用目的', pillar: 'プロセス', file: 'consent.md',
    tag: 'どの利用にも<b>目的</b>と<b>根拠</b>が必要です。診療は掲示でカバーされ、新しい利用には別の根拠が必要で、同意は確認すべきデータです。',
    code: N1.code,
    html: I('hdp2-a-nh', 16, 16, hd('あおばクリニック・個人情報の利用目的'), { w: 462, cls: 'card blue hidden' }) +
      PUR.map(function (p, k) {
        return I('hdp2-a-p' + k, 16, 66 + k * 52, p[0], { w: 290, cls: 'card gray hdp2-pur hidden' }) +
          tag('hdp2-a-s' + k, 316, 72 + k * 52, PST[p[1]][0], PST[p[1]][1], 162);
      }).join('') +
      I('hdp2-a-form', 16, 16, hd('研究への同意・第2版') +
        li('☐ AIモデルを含む糖尿病研究に、私の記録を使ってよい') + li('☐ 今後の研究について連絡してよい') +
        li('同意しなくても、診療は一切変わりません。', 'hdp-yes') + li('いつでも変更できます：受付か患者ポータルで。', 'hdp-yes') +
        '<div class="row hdp2-chips"><span class="chip">具体的</span><span class="chip">説明あり</span><span class="chip">自由</span><span class="chip">撤回できる</span></div>',
        { w: 462, cls: 'card purple hidden' }) +
      table('hdp2-a-t', 16, 16, [86, 66, 92, 102], ['患者', '形態', '研究', '撤回'],
        CR.map(function (r) { return [r[0], r[1], r[2] ? 'はい' : 'いいえ', r[3] ? 'はい' : '—']; })) +
      tag('hdp2-a-cnt', 16, 306, '', 'blue', 349) +
      side('hdp2-a-side', 16, 290) +
      moral('hdp2-a-moral', 'まず目的、利用ごとに正しい根拠、書き出しのたびに同意を確認'),
    steps: [
      { line: N1.at('h1', 'p1'), say: '日本の個人情報保護法では、病院は<b>利用目的を特定</b>して患者に伝えます。ふつうは待合室の掲示やウェブサイトで知らせます。', run: function (a) {
        aSide(a, hd('利用目的') + li('目的は一つずつ平易な言葉で書く。') + li('ほかの根拠がない限り、データはこの目的の範囲でしか使えません。'));
        paint(a, A_ALL, ['hdp2-a-nh', 'hdp2-a-side'].concat(A_P));
      }, wait: 3600 },
      { line: N1.at('h2', 'p2'), say: '治療、請求、紹介状など<b>診療</b>の一部である利用は、掲示でカバーされます。', run: function (a) {
        aSide(a, hd('診療での利用') + li('日本の指針では、患者が反対しない限り、日常の診療での共有は院内掲示で足りるとされています。') + li('患者はこうした流れを想定しています。', 'hdp-yes'));
        paint(a, A_ALL, ['hdp2-a-nh', 'hdp2-a-side'].concat(A_P, A_S.slice(0, 3)));
      }, wait: 3800 },
      { line: N1.at('h3', 'p3', 'p4'), say: '研究、AI製品、マーケティングは<b>新しい目的</b>です。別の根拠が必要です：同意、匿名加工情報、または特別な法律。', run: function (a) {
        aSide(a, hd('新しい目的') + li('研究：同意、または倫理審査を経た研究のルール。') + li('事業者自身のAI製品：委託ではないので、別の方法。') + li('広告：明確な同意がある場合のみ。またはやらない。', 'hdp-no'));
        paint(a, A_ALL, ['hdp2-a-nh', 'hdp2-a-side'].concat(A_P, A_S));
        a.flash('hdp2-a-s3 hdp2-a-s4 hdp2-a-s5');
      }, wait: 4000 },
      { line: N1.at('h4', 'p5', 'p6'), say: 'よい同意は<b>具体的</b>で、<b>十分な説明</b>があり、<b>自由な意思</b>によるものです。利用ごとに欄を分け、撤回も同意と同じくらい簡単にします。', run: function (a) {
        aSide(a, hd('避けること') + li('診療と研究をまとめた1つの欄。', 'hdp-no') + li('最初からチェック済みの欄や、「サービス向上のため」のようなあいまいな言葉。', 'hdp-no') + li('同意しないと診療を受けられないようにすること。', 'hdp-no'));
        paint(a, A_ALL, 'hdp2-a-form hdp2-a-side');
      }, wait: 4000 },
      { line: N1.at('h5', 'p7'), say: '同意は<b>データ</b>です：誰が、どの範囲に、いつ、どの<b>版の用紙</b>で同意したかを保存します。', run: function (a) {
        aTable(a, 0);
        aSide(a, hd('同意台帳') + li('研究チームが、AIの糖尿病研究のためにデータの書き出しを求めています。') + li('書き出しの前に、必ず台帳で絞り込みます。'));
        paint(a, A_ALL, 'hdp2-a-t hdp2-a-cnt hdp2-a-side');
      }, wait: 3600 },
      { line: N1.at('p8'), say: fmt('絞り込み1：<b>研究に同意</b>した患者だけを残します。{t}人中{n}人が残ります。', { n: N_R, t: CR.length }), run: function (a) {
        aTable(a, 1);
        aSide(a, hd('絞り込み1・範囲') + li('「いいえ」なら、その記録は外に出ません。') + li(fmt('同意の取得率：依頼した患者の{c}%。', { c: COVER })));
        paint(a, A_ALL, 'hdp2-a-t hdp2-a-cnt hdp2-a-side');
      }, wait: 3600 },
      { line: N1.at('p6', 'p8'), say: fmt('絞り込み2：<b>撤回</b>した人を外します。{n}人が残ります。', { n: N_W }), run: function (a) {
        aTable(a, 2);
        aSide(a, hd('絞り込み2・撤回') + li('撤回すると、その日から以後の利用は止まります。') + li(fmt('ここでは、撤回は最長{d}日で台帳に反映されました。', { d: Math.max.apply(null, WD_DAYS) })));
        paint(a, A_ALL, 'hdp2-a-t hdp2-a-cnt hdp2-a-side');
      }, wait: 3600 },
      { line: N1.at('p7', 'p8'), say: fmt('絞り込み3：第1版の用紙はAIに触れていないので、その患者は外れます。書き出せるのは<b>{t}人中{n}人</b>です。', { n: N_V, t: CR.length }), run: function (a) {
        aTable(a, 3);
        aSide(a, hd('絞り込み3・版') + li('同意の範囲は、そのときの用紙に書かれた内容です。') + li('新しい利用には、以前の患者から同意を取り直す必要があるかもしれません。'));
        paint(a, A_ALL, 'hdp2-a-t hdp2-a-cnt hdp2-a-side');
        a.flash('hdp2-a-cnt');
      }, wait: 3800 },
      { line: N1.at('h6', 'p9'), say: '<b>KPI</b>でプロセスを追います：同意の取得率、撤回を反映するまでの日数、台帳と照合した書き出しの割合。', run: function (a) {
        aTable(a, 3);
        aSide(a, hd('KPI') + li(fmt('<b>取得率</b>：{c}%が研究に同意。', { c: COVER })) +
          li(fmt('<b>撤回の反映</b>：最長{d}日。', { d: Math.max.apply(null, WD_DAYS) })) + li('<b>照合済みの書き出し</b>：目標100%。'));
        paint(a, A_ALL, 'hdp2-a-t hdp2-a-cnt hdp2-a-side hdp2-a-moral');
      }, wait: 4200 }
    ]
  });

  /* ======================= 2. Measuring Re-identification Risk ======================= */
  var N2 = notes('hdp-k-anonymity', [
    ['h1', '# k-匿名性'],
    ['p1', '- どの行も少なくとも k − 1 行と見分けがつかない'],
    ['p2', '- k = いちばん小さいグループの大きさ'],
    ['', ''],
    ['h2', '# ステップ1：一般化'],
    ['p3', '- 正確な年齢 → 年代・郵便番号 → 地域'],
    ['', ''],
    ['h3', '# ステップ2：珍しい行を抑制'],
    ['p4', '- まだ1人だけのものを削除・伏せる'],
    ['', ''],
    ['h4', '# リスク'],
    ['p5', '- 正しい人を当てる確率 ≤ 1 / k'],
    ['', ''],
    ['h5', '# k だけでは足りない'],
    ['p6', '- 1グループに1つの診断：結局漏れる'],
    ['p7', '- l-多様性：グループごとに少なくとも l 種類の値'],
    ['', ''],
    ['h6', '# 測る、直す、また測る'],
    ['p8', '- 粗いデータは安全だが役に立ちにくい']
  ]);
  /* [age, sex, postcode, diagnosis] */
  var KR = [[34, 'F', '160-0023', '糖尿病'], [36, 'F', '160-0011', 'ぜんそく'], [38, 'F', '160-0023', '糖尿病'],
    [41, 'M', '164-0001', '痛風'], [45, 'M', '164-0012', '高血圧'], [47, 'M', '164-0001', '糖尿病'],
    [52, 'F', '160-0011', 'うつ病'], [55, 'F', '160-0023', 'うつ病'], [58, 'F', '160-0011', 'うつ病'],
    [33, 'M', '164-0012', 'ぜんそく'], [37, 'M', '164-0001', '痛風'], [81, 'F', '160-0023', '認知症']];
  var band = function (age) { var d = Math.floor(age / 10) * 10; return d + '–' + (d + 9); };
  var area = function (pc) { return pc.slice(0, 3) + '-****'; };
  var keyRaw = function (r) { return r[0] + '|' + r[1] + '|' + r[2]; };
  var keyGen = function (r) { return band(r[0]) + '|' + r[1] + '|' + area(r[2]); };
  var sizes = function (key, keep) {
    var c = {};
    KR.forEach(function (r, i) { if (keep(i)) c[key(r)] = (c[key(r)] || 0) + 1; });
    return KR.map(function (r, i) { return keep(i) ? c[key(r)] : 0; });
  };
  var all = function () { return true; };
  var SZ_RAW = sizes(keyRaw, all), SZ_GEN = sizes(keyGen, all);
  var SUPP = KR.map(function (r, i) { return SZ_GEN[i] < 2; });
  var SZ_SUP = sizes(keyGen, function (i) { return !SUPP[i]; });
  var kOf = function (sz) { return Math.min.apply(null, sz.filter(function (v) { return v > 0; })); };
  var K_RAW = kOf(SZ_RAW), K_GEN = kOf(SZ_GEN), K_SUP = kOf(SZ_SUP);
  var N_SUPP = SUPP.filter(Boolean).length, UNIQ_RAW = SZ_RAW.filter(function (v) { return v === 1; }).length;
  /* groups after suppression, in order of first appearance: key -> {rows, dx set} */
  var GK = [], GROUP = KR.map(function (r, i) {
    if (SUPP[i]) return -1;
    var k = keyGen(r), g = GK.indexOf(k);
    if (g < 0) { GK.push(k); g = GK.length - 1; }
    return g;
  });
  var LDIV = GK.map(function (k, g) {
    var seen = {};
    KR.forEach(function (r, i) { if (GROUP[i] === g) seen[r[3]] = 1; });
    return Object.keys(seen).length;
  });
  var L_MIN = Math.min.apply(null, LDIV), L_BAD = LDIV.indexOf(L_MIN);
  var RISK_MAX = Math.round(100 / K_SUP), RISK_3 = Math.round(100 / 3);
  if (K_RAW !== 1 || UNIQ_RAW !== 12 || K_GEN !== 1 || N_SUPP !== 1 || K_SUP !== 2 || GK.length !== 4 || L_MIN !== 1 || L_BAD !== 2 || RISK_MAX !== 50)
    throw new Error('hdp-k-anonymity: data drifted');
  var GTONE = ['blue', 'green', 'purple', 'amber'];
  var B_ROWS = range(KR.length).map(function (i) { return 'hdp2-b-t-r' + i; });
  var B_ALL = ['hdp2-b-t', 'hdp2-b-k', 'hdp2-b-side', 'hdp2-b-moral'];
  var bc = function (i, k) { return 'hdp2-b-t-' + i + '-' + k; };
  var bSide = function (a, html) { a.text('hdp2-b-side', html); };
  /* mode: 0 raw · 1 kinds marked · 2 raw sizes · 3 generalised · 4 suppressed · 5 l-diversity */
  var bTable = function (a, mode) {
    var gen = mode >= 3;
    [1, 2, 3].forEach(function (k) { tone(a, 'hdp2-b-t-h-' + k, mode >= 1 ? 'amber' : ''); });
    tone(a, 'hdp2-b-t-h-4', mode >= 1 ? 'purple' : '');
    KR.forEach(function (r, i) {
      var sup = mode >= 4 && SUPP[i];
      a.text(bc(i, 1), sup ? '*' : gen ? band(r[0]) : String(r[0]));
      a.text(bc(i, 3), sup ? '*' : gen ? area(r[2]) : r[2]);
      a.text(bc(i, 5), mode < 2 ? '' : sup ? '—' : String(mode >= 4 ? SZ_SUP[i] : gen ? SZ_GEN[i] : SZ_RAW[i]));
      tone(a, B_ROWS[i], gen && !sup ? (mode >= 4 ? GTONE[GROUP[i]] : (SZ_GEN[i] < 2 ? 'red' : GTONE[GK.indexOf(keyGen(r)) < 0 ? 0 : GK.indexOf(keyGen(r))])) : (mode === 2 ? 'red' : ''));
    });
    mark(a, B_ROWS, mode >= 4 ? B_ROWS.filter(function (id, i) { return SUPP[i]; }) : [], 'hdp-x');
    mark(a, B_ROWS, mode === 5 ? B_ROWS.filter(function (id, i) { return GROUP[i] === L_BAD; }) : [], 'hdp-hot');
  };
  var bK = function (a, text, t) { a.text('hdp2-b-k', text); tone(a, 'hdp2-b-k', t); };
  S.push({
    level: 'mid', id: 'hdp-k-anonymity', title: '再識別リスクを測る', pillar: '非識別化', file: 'k-anonymity.md',
    tag: '<b>k-匿名性</b>は準識別子の組み合わせごとに何人いるかを測り、<b>l-多様性</b>はグループ全員が同じ秘密を持っていないかを確かめます。',
    code: N2.code,
    html: table('hdp2-b-t', 16, 16, [32, 70, 44, 86, 108, 58], ['#', '年齢', '性別', '郵便番号', '診断', 'グループ'],
        KR.map(function (r, i) { return [String(i + 1), String(r[0]), r[1], r[2], r[3], '']; })) +
      tag('hdp2-b-k', 16, 352, '', 'gray', 401) +
      side('hdp2-b-side', 16, 290) +
      moral('hdp2-b-moral', '公開前に k と l を測り、弱いグループを直して、また測る'),
    steps: [
      { line: N2.at('h1'), say: '研究チームがこの表を求めています。公開の前に問いましょう：誰かが1行を<b>特定</b>できる？', run: function (a) {
        bTable(a, 0); bK(a, '12行・まだ測っていない', 'gray');
        bSide(a, hd('k-匿名性') + li('どの行も準識別子が少なくとも k − 1 行と同じなら、その表は<b>k-匿名</b>です。') + li('すると攻撃者は k 人のグループまでは絞れても、1行には絞れません。'));
        paint(a, B_ALL, 'hdp2-b-t hdp2-b-k hdp2-b-side');
      }, wait: 3600 },
      { line: N2.at('p1'), say: '年齢、性別、郵便番号が<b>準識別子</b>（黄）です。診断が<b>機微な属性</b>（紫）です。', run: function (a) {
        bTable(a, 1); bK(a, '12行・まだ測っていない', 'gray');
        bSide(a, hd('準識別子を選ぶ') + li('外部の人が知りうることを考える：近所の人、お知らせ、SNS。') + li('そのリストで、どの列でグループ分けするかが決まります。'));
        paint(a, B_ALL, 'hdp2-b-t hdp2-b-k hdp2-b-side');
      }, wait: 3600 },
      { line: N2.at('p2'), say: fmt('年齢、性別、郵便番号が同じ行をまとめます。どのグループも1行：<b>k = {k}</b>、12行中{u}行が一意です。', { k: K_RAW, u: UNIQ_RAW }), run: function (a) {
        bTable(a, 2); bK(a, fmt('k = {k}・12行中{u}行が一意', { k: K_RAW, u: UNIQ_RAW }), 'red');
        bSide(a, hd('k = 1') + li('どの行も、その組み合わせを持つ唯一の行です。') + li('その3つを知る人なら誰でも診断が分かります。', 'hdp-no'));
        paint(a, B_ALL, 'hdp2-b-t hdp2-b-k hdp2-b-side');
      }, wait: 3800 },
      { line: N2.at('h2', 'p3'), say: 'ステップ1、<b>一般化</b>：年齢は年代に、郵便番号は地域にします。行がグループにまとまります。', run: function (a) {
        bTable(a, 3); bK(a, fmt('k = {k}・まだ1行だけ孤立', { k: K_GEN }), 'red');
        bSide(a, hd('一般化') + li('詳しさを減らすと、同じ値を共有する人が増えます。') + li('80代の女性1人は、まだ同じ組み合わせが彼女だけです。', 'hdp-no'));
        paint(a, B_ALL, 'hdp2-b-t hdp2-b-k hdp2-b-side');
      }, wait: 3800 },
      { line: N2.at('h3', 'p4'), say: fmt('ステップ2、まだ孤立している行を<b>抑制</b>します。いちばん小さいグループは{k}行になり、<b>k = {k}</b>です。', { k: K_SUP }), run: function (a) {
        bTable(a, 4); bK(a, fmt('k = {k}・{n}行を抑制', { k: K_SUP, n: N_SUPP }), 'amber');
        bSide(a, hd('抑制') + li('珍しい行は削除するか * で伏せます。') + li('高齢の患者や珍しい病気の患者がリスクの対象になりやすいので、抑制が研究にどう響くか確認します。'));
        paint(a, B_ALL, 'hdp2-b-t hdp2-b-k hdp2-b-side');
      }, wait: 3800 },
      { line: N2.at('h4', 'p5'), say: fmt('<b>リスク ≤ 1 / k</b>：いちばん小さいグループでは、攻撃者が正しい人を当てる確率は最大{r}%、3人のグループなら約{r3}%です。', { r: RISK_MAX, r3: RISK_3 }), run: function (a) {
        bTable(a, 4); bK(a, fmt('k = {k}・最悪のリスク{r}%', { k: K_SUP, r: RISK_MAX }), 'amber');
        bSide(a, hd('k からリスクへ') + li(fmt('最小グループ：{k}行 → 最大{r}%。', { k: K_SUP, r: RISK_MAX })) +
          li('広く公開するなら、k = 5以上など高めの目標を、始める前に決めるのがふつうです。'));
        paint(a, B_ALL, 'hdp2-b-t hdp2-b-k hdp2-b-side');
      }, wait: 4000 },
      { line: N2.at('h5', 'p6', 'p7'), say: 'でも紫のグループを見てください。50代の女性3人全員が<b>うつ病</b>です。そのグループにいると分かるだけで十分です。', run: function (a) {
        bTable(a, 5); bK(a, fmt('k = {k}、でも1つのグループで l = {l}', { k: K_SUP, l: L_MIN }), 'red');
        bSide(a, hd('l-多様性') + li('どのグループにも、少なくとも <b>l</b> 種類の機微な値が必要です。') + li('ここでは1つのグループに値が1種類しかないので、行を当てなくても診断が漏れます。', 'hdp-no'));
        paint(a, B_ALL, 'hdp2-b-t hdp2-b-k hdp2-b-side');
      }, wait: 4000 },
      { line: N2.at('h6'), say: '弱いグループを直します：さらに<b>粗くする</b>、抑制する、または列を外す。そして<b>もう一度測ります</b>。', run: function (a) {
        bTable(a, 5); bK(a, fmt('k = {k}、でも1つのグループで l = {l}', { k: K_SUP, l: L_MIN }), 'red');
        bSide(a, hd('選択肢') + li('年代をまとめる。たとえば30〜49歳と50〜69歳。') + li('診断はより広い分類でだけ公開する。') + li('あるいは公開せず、安全な分析環境の中でこの表を使う。'));
        paint(a, B_ALL, 'hdp2-b-t hdp2-b-k hdp2-b-side');
      }, wait: 3800 },
      { line: N2.at('h6', 'p8'), say: 'どの対策もデータを<b>安全にするが役に立ちにくく</b>します。先に研究チームと目標を決め、測って、直して、また測ります。', run: function (a) {
        bTable(a, 4); bK(a, fmt('k = {k}・最悪のリスク{r}%', { k: K_SUP, r: RISK_MAX }), 'amber');
        bSide(a, hd('覚えておくこと') + li('k は行を<b>見つけられる</b>ことを防ぐ。') + li('l は、結局秘密を<b>知られる</b>ことを防ぐ。') + li('どちらも新しい外部データとの突き合わせは止められないので、契約と管理も続けます。'));
        paint(a, B_ALL, 'hdp2-b-t hdp2-b-k hdp2-b-side hdp2-b-moral');
      }, wait: 4200 }
    ]
  });

  /* ======================= 3. A Privacy-Safe Data Platform ======================= */
  var N3 = notes('hdp-platform', [
    ['h1', '# プライバシーに配慮したデータ基盤'],
    ['h2', '# 1. データソース'],
    ['p1', '- 電子カルテ、検査、レセプトから流れ込む'],
    ['h3', '# 2. 生データ領域'],
    ['p2', '- 少数のエンジニア、すべてのアクセスを記録'],
    ['h4', '# 3. 仮名化'],
    ['p3', '- 氏名と番号 → トークン'],
    ['p4', '- 鍵は別チームが分けて管理'],
    ['h5', '# 4. 非識別化領域'],
    ['p5', '- 準識別子を粗くし、k を測る'],
    ['h6', '# 5. 安全な分析環境'],
    ['p6', '- コードを入れ、確認済みの結果だけが出る'],
    ['h7', '# 6. アクセス制御と監査'],
    ['p7', '- 役割＋目的でアクセスを決める'],
    ['p8', '- すべての閲覧を記録し、確認する'],
    ['h8', '# 7. KPI'],
    ['p9', '- 仮名化の割合、レビュー、アラート、請求対応']
  ]);
  /* [icon, name, sub, x, y, w, tone] */
  var PN = [['🏥', '電子カルテ', '記録、指示', 16, 30, 96, 'blue'], ['🧪', '検査', '結果', 16, 120, 96, 'blue'], ['🧾', 'レセプト', 'レセプト', 16, 210, 96, 'blue'],
    ['🗃️', '生データ領域', '制限あり', 128, 120, 102, 'red'], ['🔀', '仮名化', '氏名 → トークン', 246, 120, 108, 'amber'],
    ['🔑', '鍵の保管庫', '別チーム', 246, 232, 108, 'purple'], ['🗄️', '非識別化領域', '粗くした', 370, 120, 108, 'green'],
    ['🔒', '分析環境', 'ダウンロード不可', 370, 232, 108, 'green'], ['👩‍💻', '分析者', '結果を受け取る', 370, 336, 108, 'gray']];
  var PW = ['M 112 61 C 120 61 118 151 126 151', 'M 112 151 L 126 151', 'M 112 241 C 120 241 118 151 126 151',
    'M 230 151 L 244 151', 'M 354 151 L 368 151', 'M 300 184 L 300 230', 'M 424 184 L 424 230', 'M 424 296 L 424 334'];
  var PW_CLS = ['', '', '', '', 'hdp-ok', 'dashed', 'hdp-ok', 'hdp-ok'];
  /* KPIs: [name, formula, numerator, denominator, good] ; the last one is a median of days */
  var KPI = [['仮名化済みデータセット', '仮名化済み ÷ データセット', 18, 20, '共有データの100%'], ['期限内のアクセスレビュー', '期限内に実施 ÷ 予定', 46, 50, '95%以上'],
    ['24時間以内に確認したアラート', '確認済み ÷ アラート', 27, 30, '100%']];
  var REQ_DAYS = [4, 6, 9, 12, 21];
  var median = function (v) { var s = v.slice().sort(function (x, y) { return x - y; }); return s[Math.floor(s.length / 2)]; };
  var pct = function (k) { return Math.round(100 * KPI[k][2] / KPI[k][3]); };
  var REQ_MED = median(REQ_DAYS);
  if (pct(0) !== 90 || pct(1) !== 92 || pct(2) !== 90 || REQ_MED !== 9 || PN.length !== 9 || PW.length !== 8) throw new Error('hdp-platform: data drifted');
  var C_N = range(PN.length).map(function (k) { return 'hdp2-c-n' + k; });
  var C_W = range(PW.length).map(function (k) { return 'hdp2-c-w' + k; });
  var C_ALL = C_N.concat(['hdp2-c-tok', 'hdp2-c-log', 'hdp2-c-kpi', 'hdp2-c-side', 'hdp2-c-moral']);
  var cSide = function (a, html) { a.text('hdp2-c-side', html); };
  var cOn = function (a, on) { mark(a, C_N, on, 'hdp-on'); };
  var KROWS = KPI.map(function (k, i) { return [k[0], k[1], fmt('{p}%', { p: pct(i) }), k[4]]; })
    .concat([['開示請求', '回答までの日数の中央値', fmt('{d}日', { d: REQ_MED }), '遅滞なく']]);
  S.push({
    level: 'mid', id: 'hdp-platform', title: 'プライバシーに配慮したデータ基盤', pillar: 'システムとKPI', file: 'platform.md',
    tag: '構成の例：早い段階で<b>仮名化</b>し、鍵は分けて持ち、<b>安全な分析環境</b>で分析し、すべての閲覧を記録します。',
    code: N3.code,
    html: svg(PW.map(function (d, k) { return wire('hdp2-c-w' + k, d, { cls: PW_CLS[k], marker: k === 5 ? 'none' : undefined }); }).join('')) +
      PN.map(function (n, k) { return node('hdp2-c-n' + k, n[3], n[4], n[5], n[0], n[1], n[2], n[6], 62); }).join('') +
      I('hdp2-c-tok', 128, 30, '<b>森 ハナ・0123-4567</b><br>→ <b>PT-4821</b>', { w: 226, cls: 'card amber hdp-c hidden' }) +
      I('hdp2-c-log', 16, 300, hd('監査ログ（例）') +
        li('09:12・阿部医師・PT-0042を閲覧・自分の患者', 'hdp-yes') + li('09:40・事務 小野・PT-0007を閲覧・担当外の病棟', 'hdp-no'),
        { w: 338, cls: 'card gray hidden' }) +
      table('hdp2-c-kpi', 16, 16, [132, 132, 70, 122], ['KPI', '計算式', '現在', 'よい水準'], KROWS).replace('hdp-tbl', 'hdp-tbl hdp-wrap') +
      side('hdp2-c-side', 16, 290) +
      moral('hdp2-c-moral', '早く仮名化し、鍵を分け、その場で分析し、すべての閲覧を記録する'),
    steps: [
      { line: N3.at('h1', 'h2', 'p1'), say: 'データは<b>電子カルテ</b>、<b>検査</b>、<b>レセプト</b>から届きます。どれも個人を特定できる健康データです。', run: function (a) {
        cOn(a, C_N.slice(0, 3));
        cSide(a, hd('データソース') + li('システムごとに患者IDも形式も違います。') + li('HL7 FHIRなどの標準を使うと、データをつなぎやすくなります。'));
        paint(a, C_ALL, C_N.slice(0, 3).concat(['hdp2-c-side'])); wires(a, C_W, '');
      }, wait: 3400 },
      { line: N3.at('h3', 'p2'), say: 'すべてはまず<b>生データ領域</b>に入ります。完全に特定できるデータなので、入れるのは少数のエンジニアだけで、すべてのアクセスを記録します。', run: function (a) {
        cOn(a, C_N[3]);
        cSide(a, hd('生データ領域') + li('最も危険な場所：電子カルテそのものと同じように扱います。') + li('分析者は入れない、書き出し禁止、保存は短期間。', 'hdp-no'));
        paint(a, C_ALL, C_N.slice(0, 4).concat(['hdp2-c-side'])); wires(a, C_W, C_W.slice(0, 3));
        a.send('hdp2-c-n0', 'hdp2-c-n3', '▪'); a.later(300, function () { a.send('hdp2-c-n2', 'hdp2-c-n3', '▪'); });
      }, wait: 3600 },
      { line: N3.at('h4', 'p3'), say: '<b>仮名化</b>は氏名や番号を<b>トークン</b>に置き換えます。分析者は誰かを見ずに、同じ患者の記録をつなげられます。', run: function (a) {
        cOn(a, C_N[4]);
        cSide(a, hd('トークン') + li('同じ患者にはいつも同じトークンが付くので、記録はつながったままです。') + li('日付などの準識別子は、次の領域で扱います。'));
        paint(a, C_ALL, C_N.slice(0, 5).concat(['hdp2-c-tok', 'hdp2-c-side'])); wires(a, C_W, C_W.slice(0, 4));
        a.send('hdp2-c-n3', 'hdp2-c-n4', '▪');
      }, wait: 3800 },
      { line: N3.at('p4'), say: 'トークンを人に戻す鍵は、別のチームが管理する<b>別の保管庫</b>に置きます。', run: function (a) {
        cOn(a, C_N[5]);
        cSide(a, hd('まだ個人情報') + li('鍵を持つ人ならトークンを元に戻せます。') + li('だから仮名化したデータも個人情報のままで、個人情報として守る必要があります。', 'hdp-no'));
        paint(a, C_ALL, C_N.slice(0, 6).concat(['hdp2-c-side'])); wires(a, C_W, C_W.slice(0, 4).concat([C_W[5]]));
      }, wait: 3600 },
      { line: N3.at('h5', 'p5'), say: '<b>非識別化領域</b>では、前のレッスンのように準識別子を粗くし、k を測ります。', run: function (a) {
        cOn(a, C_N[6]);
        cSide(a, hd('非識別化領域') + li('生年月日 → 年、郵便番号 → 地域、珍しい値は抑制。') + li('ここのデータセットは、承認された目的ごとに一つずつ作ります。'));
        paint(a, C_ALL, C_N.slice(0, 7).concat(['hdp2-c-side'])); wires(a, C_W, C_W.slice(0, 6));
        a.send('hdp2-c-n4', 'hdp2-c-n6', '▪');
      }, wait: 3600 },
      { line: N3.at('h6', 'p6'), say: '分析者は<b>安全な分析環境</b>で作業します。コードはデータの隣で動き、外に出るのは<b>確認済みの結果</b>だけです。', run: function (a) {
        cOn(a, [C_N[7], C_N[8]]);
        cSide(a, hd('データは残り、結果だけが出る') + li('ダウンロード禁止、コピー＆ペーストで外へ出すのも禁止。') + li('結果は出す前に確認します。多くのチームは、10未満など決めた数より小さい集計を出しません。'));
        paint(a, C_ALL, C_N.concat(['hdp2-c-side'])); wires(a, C_W, C_W);
        a.send('hdp2-c-n7', 'hdp2-c-n8', '📊');
      }, wait: 3800 },
      { line: N3.at('h7', 'p7', 'p8'), say: '<b>役割と目的</b>で誰が何を見られるかを決め、<b>監査ログ</b>がすべての閲覧を記録するので、不自然なアクセスが目立ちます。', run: function (a) {
        cOn(a, []);
        cSide(a, hd('アクセス制御') + li('医師は電子カルテで自分の患者を見る。分析者は非識別化領域だけを見る。') + li('緊急時の「ブレークグラス」アクセスは認めるが、必ず事後に確認する。') + li('近所の人の記録をのぞく内部者は、よくあるインシデントの原因です。', 'hdp-no'));
        paint(a, C_ALL, C_N.slice(3).concat(['hdp2-c-log', 'hdp2-c-side'])); wires(a, C_W, C_W.slice(3));
        a.flash('hdp2-c-log');
      }, wait: 4000 },
      { line: N3.at('h8', 'p9'), say: '<b>KPI</b>で運用します：どれだけ仮名化されているか、アクセスレビューとアラートが期限内か、患者にどれだけ早く回答できるか。', run: function (a) {
        cOn(a, []);
        cSide(a, hd('KPIの読み方') + li(fmt('データセット{t}件中{n}件が仮名化済み：残り{r}件を探す。', { n: KPI[0][2], t: KPI[0][3], r: KPI[0][3] - KPI[0][2] })) +
          li(fmt('アクセスレビュー{t}件中{n}件が期限内。', { n: KPI[1][2], t: KPI[1][3] })) + li('個人情報保護法では、開示請求には遅滞なく回答します。'));
        paint(a, C_ALL, 'hdp2-c-kpi hdp2-c-side'); wires(a, C_W, '');
      }, wait: 4200 },
      { line: N3.at('h1'), say: '全体像：特定できるデータは<b>左</b>にとどまり、仮名化・確認済みのデータだけが<b>右</b>へ動き、すべての段階が記録されます。', run: function (a) {
        cOn(a, [C_N[4], C_N[5], C_N[7]]);
        cSide(a, hd('設計のルール') + li('できるだけ早く仮名化する。') + li('鍵は分けて持つ。') + li('データを分析者に運ぶのではなく、分析者をデータのところへ。'));
        paint(a, C_ALL, C_N.concat(['hdp2-c-side', 'hdp2-c-moral'])); wires(a, C_W, C_W);
      }, wait: 4200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'hdp-consent': {
      facts: [
        ['利用目的（利用目的）', 'データを何に使うか。個人情報保護法では特定し、通知または公表する必要がある'],
        ['掲示', '利用目的を患者に知らせる掲示、ウェブサイト、リーフレット'],
        ['明示の同意（オプトイン）', '本人が積極的に同意すること。たとえば空欄のチェック欄に自分でチェックする'],
        ['撤回', '本人が同意を取り消すこと。その根拠による以後の利用は止める'],
        ['同意台帳', '誰が、どの範囲に、いつ、どの版の用紙で同意したかの記録']
      ],
      pitfalls: [
        '診療、研究、マーケティングを1つの署名にまとめた用紙。',
        '「サービス向上のため」のようなあいまいな目的。',
        '同意を紙だけで保管し、書き出しの前に誰も確認しない。',
        '古い版の用紙では、AIのような新しい利用をカバーできないことを忘れる。'
      ],
      uses: [
        '患者ポータルや健康アプリの同意画面を設計する。',
        '研究データの依頼に対する書き出しチェックを作る。',
        '新しいプロジェクトの前に、病院が掲示している利用目的を確認する。'
      ],
      interview: [
        { q: '病院の掲示だけでは足りないのはどんなとき？', a: '研究、事業者自身の製品、マーケティングなど、診療を超える利用のときです。それには別の根拠が必要です：同意、匿名加工情報、研究のルール、特別な法律。' },
        { q: '同意を確認できるようにするには？', a: 'データとして保存します：患者、範囲、日付、用紙の版、撤回日。すべての書き出しを自動でそれで絞り込み、取得率と撤回の反映日数を測ります。' }
      ]
    },
    'hdp-k-anonymity': {
      facts: [
        ['k-匿名性', 'どの行も、準識別子の値が少なくとも k − 1 行と同じ'],
        ['同値クラス', '準識別子の値が同じ行のグループ。k はいちばん小さいグループの大きさ'],
        ['一般化', '値をより広いものに置き換えること：年齢 → 年代、郵便番号 → 地域'],
        ['抑制', 'まだ孤立している行や値を削除する、または伏せること'],
        ['l-多様性', 'どのグループにも、機微な属性の値が少なくとも l 種類ある']
      ],
      pitfalls: [
        '間違った準識別子の組で k を測る。',
        'k は高いのに、全員が同じ診断のグループを残す。',
        '抑制しすぎて、研究に必要な珍しい患者が消える。',
        'k を保証と考える：新しい外部データがあれば突き合わせはまだ可能です。'
      ],
      uses: [
        '研究用の抽出データを、病院を出る前に確認する。',
        'データの依頼者と公開の目標（たとえば k = 5）を合意する。',
        '表をそのままでは公開できない理由を顧客に説明する。'
      ],
      interview: [
        { q: 'k-匿名性の k とは何で、どう計算する？', a: '準識別子の値で行をグループ分けし、いちばん小さいグループの大きさが k です。正しい人を当てる最悪の確率は 1 / k 以下です。' },
        { q: 'k-匿名性だけでは足りないのはなぜ？', a: 'グループ全員が同じ機微な値なら、その人がグループにいると分かるだけで値が明らかになります。l-多様性は、グループごとに複数の異なる値を求めます。' }
      ]
    },
    'hdp-platform': {
      facts: [
        ['仮名化', '直接識別子をトークンに置き換えること。鍵を持つ人なら元に戻せる'],
        ['鍵の保管庫', 'トークンと人の対応表を、厳しく管理して別に保管する場所'],
        ['安全な分析環境', '分析者がデータの隣でコードを動かし、確認済みの結果だけが外に出る環境'],
        ['ブレークグラス・アクセス', '通常の権限を超える緊急時のアクセス。必ず記録し、事後に確認する'],
        ['監査ログ', '誰が、どの記録を、いつ、どこから見たか・変えたかの記録']
      ],
      pitfalls: [
        '仮名化データを匿名と呼ぶ：まだ個人情報です。',
        '鍵をトークンと同じデータベースに置く。',
        '「今回だけ」と分析者に抽出データのダウンロードを許す。',
        '誰も確認しない監査ログを集める。'
      ],
      uses: [
        '病院のデータウェアハウス案件で、目標の構成図を描く。',
        '役割と目的ごとのアクセス制御ルールを書く。',
        'データガバナンス委員会向けに、毎月のプライバシーKPIレポートを作る。'
      ],
      interview: [
        { q: '健康データのパイプラインのどこで仮名化する？その理由は？', a: '取り込み直後、できるだけ早くです。そうすれば、特定できるデータを持つのは小さく閉じた生データ領域だけになります。鍵は別チームが管理する保管庫に置きます。' },
        { q: '健康データ基盤のKPIを2つ挙げてください。', a: 'たとえば仮名化済みデータセットの割合、期限内のアクセスレビュー、24時間以内に確認した不自然なアクセスのアラート、開示請求への回答日数です。' }
      ]
    }
  });
})();
