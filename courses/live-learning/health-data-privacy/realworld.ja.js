/* Healthcare Data & Privacy track: Real-world lessons (level 'pro'):
 * a client case (a hospital group shares data with a pharma company), the Japan market (medical DX and the
 * My Number card), and running a privacy impact assessment (the track's mini project in action).
 * Stage is 800 x 450 px. NOTES panel; steps point at note lines by short keys (notes() below).
 * Every step paints its full end state. Every number on stage comes from the fixed data below, with checks
 * that throw if it drifts. Shared stage kit: core.css (hdp-*); this level: hdp4-* (realworld.css).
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

  /* ======================= 1. Client Case: Hospital Data for a Pharma Study ======================= */
  var N1 = notes('hdp-case-rwd', [
    ['h1', '# 依頼'],
    ['p1', '- ひかり製薬が糖尿病のデータを求める'],
    ['p2', '- さくらメディカルグループ：5病院から'],
    ['', ''],
    ['h2', '# 範囲を絞る'],
    ['p3', '- 研究に必要な項目だけを残す'],
    ['p4', '- 残りは粗くする：年代、都道府県、月'],
    ['', ''],
    ['h3', '# 方法を比べる'],
    ['p5', '- 同意・病院による匿名加工・認定事業者'],
    ['p6', '- 採点：法律、対象の広さ、詳しさ、速さ、信頼'],
    ['', ''],
    ['h4', '# 提供の計画'],
    ['p7', '- 契約、患者への通知、加工'],
    ['', ''],
    ['h5', '# 契約の条件'],
    ['p8', '- 再識別禁止、突き合わせ禁止、削除、監査'],
    ['', ''],
    ['h6', '# 必要なら押し返す'],
    ['p9', '- 「医師の記録ももらえますか？」いいえ。']
  ]);
  /* requested fields: [label, keep 0/1, coarser version or ''] */
  var FLD = [['氏名', 0, ''], ['保険者番号', 0, ''], ['住所', 0, ''], ['生年月日', 1, '年代'], ['性別', 1, ''], ['郵便番号', 1, '都道府県'],
    ['診断コード', 1, ''], ['HbA1cの結果', 1, ''], ['処方', 1, ''], ['受診日', 1, '受診月'], ['医師の記録', 0, ''], ['勤務先', 0, '']];
  var KEEP = FLD.filter(function (f) { return f[1]; }).length;
  var COARSE = FLD.filter(function (f) { return f[2]; }).length;
  /* route scoring: criteria [name, weight]; scores 1-3 per route */
  var CRIT = [['法的な確実さ', 3], ['対象の広さ', 3], ['データの詳しさ', 2], ['速さ', 1], ['患者の信頼', 2]];
  var ROUTES = ['同意', '病院による匿名加工', '認定事業者'];
  var SC = [[3, 2, 3], [1, 3, 3], [3, 1, 2], [1, 2, 2], [3, 2, 2]];
  var TOT = ROUTES.map(function (r, j) { return sum(CRIT.map(function (c, i) { return c[1] * SC[i][j]; })); });
  var WIN = TOT.indexOf(Math.max.apply(null, TOT));
  /* delivery plan in months: [phase, start, length, tone] */
  var PLAN = [['範囲と方法', 0, 1, 'blue'], ['契約', 1, 1, 'purple'], ['患者への通知', 1, 2, 'amber'], ['加工', 3, 1.5, 'green'], ['提供', 4.5, 0.5, 'green']];
  var END = Math.max.apply(null, PLAN.map(function (p) { return p[1] + p[2]; }));
  var MX = 150, MW = 64; /* x of month 0, px per month */
  if (FLD.length !== 12 || KEEP !== 7 || COARSE !== 3 || TOT.join(',') !== '25,23,28' || WIN !== 2 || END !== 5) throw new Error('hdp-case-rwd: data drifted');
  var A_F = range(FLD.length).map(function (k) { return 'hdp4-a-f' + k; });
  var A_P = range(PLAN.length).map(function (k) { return 'hdp4-a-p' + k; });
  var A_PL = range(PLAN.length).map(function (k) { return 'hdp4-a-pl' + k; });
  var A_ALL = A_F.concat(A_P, A_PL, ['hdp4-a-n0', 'hdp4-a-n1', 'hdp4-a-ask', 'hdp4-a-fh', 'hdp4-a-t', 'hdp4-a-win', 'hdp4-a-ax', 'hdp4-a-ct', 'hdp4-a-pb', 'hdp4-a-side', 'hdp4-a-moral']);
  var aSide = function (a, html) { a.text('hdp4-a-side', html); };
  /* fields: mode 0 as requested · 1 dropped/kept · 2 coarsened */
  var aFields = function (a, mode) {
    FLD.forEach(function (f, k) {
      a.text(A_F[k], mode >= 2 && f[2] ? f[2] : f[0]);
      tone(a, A_F[k], mode === 0 ? 'gray' : !f[1] ? 'red' : mode >= 2 && f[2] ? 'amber' : 'green');
      if (mode >= 1 && !f[1]) a.add(A_F[k], 'hdp4-drop'); else a.rm(A_F[k], 'hdp4-drop');
    });
  };
  var TROWS = CRIT.map(function (c, i) { return [fmt('{c} ×{w}', { c: c[0], w: c[1] })].concat(SC[i].map(String)); })
    .concat([['重み付き合計'].concat(TOT.map(String))]);
  var aTable = function (a, win) {
    range(4).forEach(function (j) {
      tone(a, 'hdp4-a-t-h-' + j, win && j === WIN + 1 ? 'green' : '');
      range(TROWS.length).forEach(function (i) { tone(a, 'hdp4-a-t-' + i + '-' + j, win && j === WIN + 1 ? 'green' : ''); });
    });
  };
  S.push({
    level: 'pro', id: 'hdp-case-rwd', title: '顧客事例：製薬研究のための病院データ', pillar: '顧客プロジェクト', file: 'case-rwd.md',
    tag: '実際のプロジェクトの形：データの<b>範囲を絞り</b>、法的な方法を<b>採点し</b>、提供を計画し、制限を契約に書きます。',
    code: N1.code,
    html: svg(wire('hdp4-a-ax', 'M ' + MX + ' 300 L ' + (MX + END * MW) + ' 300', { marker: 'none' })) +
      node('hdp4-a-n0', 16, 60, 170, '🏥', 'さくらメディカルグループ', '5病院', 'blue', 70) +
      node('hdp4-a-n1', 308, 60, 170, '🏭', 'ひかり製薬', '医薬品安全性チーム', 'purple', 70) +
      I('hdp4-a-ask', 16, 160, hd('依頼内容') + li('「当社の薬の実臨床での成績を調べるため、過去5年分の糖尿病患者の全記録がほしい。」') +
        li('あなたの会社は、これを適法かつ安全にするため病院グループに雇われました。'), { w: 462, cls: 'card gray hidden' }) +
      I('hdp4-a-fh', 16, 16, hd(fmt('依頼された項目：{n}', { n: FLD.length })), { w: 462, cls: 'card gray hidden' }) +
      FLD.map(function (f, k) { return I('hdp4-a-f' + k, 16 + (k % 3) * 156, 70 + Math.floor(k / 3) * 52, f[0], { w: 148, cls: 'hdp-tag gray hdp4-fld hidden' }); }).join('') +
      table('hdp4-a-t', 16, 16, [150, 90, 110, 110], ['基準・重み'].concat(ROUTES), TROWS).replace('hdp-tbl', 'hdp-tbl hdp-wrap') +
      tag('hdp4-a-win', 16, 250, fmt('最適：{r}・{s}点', { r: ROUTES[WIN], s: TOT[WIN] }), 'green', 460) +
      PLAN.map(function (p, k) {
        return I('hdp4-a-pl' + k, 16, 40 + k * 48, p[0], { w: 126, h: 36, cls: 'hdp-blab hidden' }) +
          I('hdp4-a-p' + k, MX + p[1] * MW, 40 + k * 48, '', { w: Math.round(p[2] * MW), h: 36, cls: 'hdp-bar ' + p[3] + ' hidden' });
      }).join('') +
      I('hdp4-a-ct', 16, 16, hd('契約の条件') + li('指定された医薬品安全性の研究にだけ使う。') + li('再識別を試みない。承認なしにほかのデータと突き合わせない。') +
        li('安全な保管、利用者の特定、病院グループの監査権。') + li('研究が終わったらデータを削除または返却する。'), { w: 462, cls: 'card purple hidden' }) +
      I('hdp4-a-pb', 16, 16, hd('押し返すべき要望') + li('「医師の記録も入れて、当社のAIなら読める。」自由記述には識別子が含まれる：お断り。', 'hdp-no') +
        li('「正確な受診日をください。」この問いには月で十分。', 'hdp-no') + li('「当社の治験の患者とつなげたい。」別の法務審査で承認された場合だけ。', 'hdp-no'),
        { w: 462, cls: 'card red hidden' }) +
      side('hdp4-a-side', 16, 290) +
      moral('hdp4-a-moral', '少ないデータ、正しい方法、書面の制限：それがデータの取引を長続きさせる'),
    steps: [
      { line: N1.at('h1', 'p1', 'p2'), say: '<b>ひかり製薬</b>が<b>さくらメディカルグループ</b>（どちらも架空）に、自社の薬の実臨床での使われ方を調べるため、5年分の糖尿病の記録を求めます。', run: function (a) {
        aSide(a, hd('あなたの役割') + li('病院グループのプライバシー・コンサルタント。') + li('目標：安全に「はい」と言うか、理由を添えて「いいえ」と言う。'));
        paint(a, A_ALL, 'hdp4-a-n0 hdp4-a-n1 hdp4-a-ask hdp4-a-side'); wires(a, 'hdp4-a-ax', '');
      }, wait: 3800 },
      { line: N1.at('h2'), say: fmt('まず依頼内容を見ます：氏名や医師の記録を含む<b>{n}項目</b>です。', { n: FLD.length }), run: function (a) {
        aFields(a, 0);
        aSide(a, hd('問う：何を明らかにしたい？') + li('1つの薬の実臨床での成績：年齢と性別ごとのHbA1cの推移。') + li('その問いに本当に必要な項目は？'));
        paint(a, A_ALL, A_F.concat(['hdp4-a-fh', 'hdp4-a-side'])); wires(a, 'hdp4-a-ax', '');
      }, wait: 3600 },
      { line: N1.at('p3'), say: fmt('研究に不要なものを<b>外します</b>。{n}項目中{k}項目が残ります。', { k: KEEP, n: FLD.length }), run: function (a) {
        aFields(a, 1);
        aSide(a, hd('最小限のデータ') + li('この問いに識別子は一切不要です。') + li('医師の記録と勤務先は、価値ではなくリスクを足すだけ。', 'hdp-no'));
        paint(a, A_ALL, A_F.concat(['hdp4-a-fh', 'hdp4-a-side'])); wires(a, 'hdp4-a-ax', '');
      }, wait: 3600 },
      { line: N1.at('p4'), say: fmt('さらに{c}項目を<b>粗く</b>します：生年月日は年代に、郵便番号は都道府県に、受診日は月にします。', { c: COARSE }), run: function (a) {
        aFields(a, 2);
        aSide(a, hd('粗くする') + li('これらが準識別子でした。') + li('研究はそれでも成り立ちます：年代と月ごとの傾向。', 'hdp-yes'));
        paint(a, A_ALL, A_F.concat(['hdp4-a-fh', 'hdp4-a-side'])); wires(a, 'hdp4-a-ax', '');
      }, wait: 3800 },
      { line: N1.at('h3', 'p5', 'p6'), say: '次に3つの法的な<b>方法</b>を、重み付きの5つの基準で1〜3点で採点して比べます。', run: function (a) {
        aTable(a, false);
        aSide(a, hd('方法') + li('<b>同意</b>：患者全員に聞く。') + li('<b>病院による匿名加工</b>：各病院が匿名加工情報を作る。') + li('<b>認定事業者</b>：次世代医療基盤法による。'));
        paint(a, A_ALL, 'hdp4-a-t hdp4-a-side'); wires(a, 'hdp4-a-ax', '');
      }, wait: 4000 },
      { line: N1.at('p6'), say: fmt('重み付き合計は{a}、{b}、<b>{c}</b>。<b>認定事業者</b>の方法が最適です：適法で、対象が広く、十分に詳しい。', { a: TOT[0], b: TOT[1], c: TOT[2] }), run: function (a) {
        aTable(a, true);
        aSide(a, hd('同意ではない理由') + li('強いが、過去の患者の多くには連絡できず、対象が狭くなる。') + li('病院による加工ではない理由：5つの病院がそれぞれ同じ水準で加工する必要がある。'));
        paint(a, A_ALL, 'hdp4-a-t hdp4-a-win hdp4-a-side'); wires(a, 'hdp4-a-ax', '');
        a.flash('hdp4-a-win');
      }, wait: 4200 },
      { line: N1.at('h4', 'p7'), say: fmt('提供を計画します：契約、拒否できるよう<b>患者に通知</b>する期間、それから加工。最初のデータまで約<b>{m}か月</b>です。', { m: END }), run: function (a) {
        aSide(a, hd('期待値を合わせる') + li('顧客は数週間でデータが届くと思いがちです。') + li('通知期間は患者とプロジェクトの両方を守ります。'));
        paint(a, A_ALL, A_P.concat(A_PL, ['hdp4-a-side'])); wires(a, 'hdp4-a-ax', 'hdp4-a-ax');
      }, wait: 4000 },
      { line: N1.at('h5', 'p8'), say: '制限を<b>契約</b>に書きます：目的は1つ、再識別禁止、突き合わせ禁止、終了時の削除、そして監査権。', run: function (a) {
        aSide(a, hd('信頼を書面に') + li('再識別はすでに法律で禁止されていますが、契約で確認できるようにします。') + li('患者からの問い合わせ窓口も加えます。'));
        paint(a, A_ALL, 'hdp4-a-ct hdp4-a-side'); wires(a, 'hdp4-a-ax', '');
      }, wait: 3800 },
      { line: N1.at('h6', 'p9'), say: '顧客はもっと求めてきます。理由を添えて<b>押し返し</b>、問いに本当に答えられるものを提案します。', run: function (a) {
        aSide(a, hd('上手に断る') + li('リスクを1行で伝える。') + li('代わりを提案する：日付の代わりに月、コピーの代わりに安全な分析環境。'));
        paint(a, A_ALL, 'hdp4-a-pb hdp4-a-side hdp4-a-moral'); wires(a, 'hdp4-a-ax', '');
      }, wait: 4200 }
    ]
  });

  /* ======================= 2. Japan Market: Medical DX ======================= */
  var N2 = notes('hdp-japan-dx', [
    ['h1', '# 日本の医療DX'],
    ['p1', '- マイナンバーカードが保険証になる'],
    ['p2', '- 従来の保険証の新規発行は2024年12月に終了'],
    ['', ''],
    ['h2', '# 受付で'],
    ['p3', '- 端末でカード＋顔認証'],
    ['p4', '- 共有する内容を患者が選ぶ'],
    ['', ''],
    ['h3', '# 医師に見えるもの'],
    ['p5', '- 同意があれば、過去の薬と健診結果'],
    ['', ''],
    ['h4', '# 電子処方箋'],
    ['p6', '- 2023年1月から、全国のサーバー経由で'],
    ['', ''],
    ['h5', '# 患者は自分のデータを見られる'],
    ['p7', '- マイナポータル'],
    ['', ''],
    ['h6', '# プライバシーの教訓'],
    ['p8', '- 2023年：別人にひも付いた記録'],
    ['p9', '- 受診ごとの同意、ログ、データの品質'],
    ['', ''],
    ['h7', '# 事業者向け'],
    ['p10', '- ガイドライン、標準形式、日本語のUX']
  ]);
  /* [icon, name, sub, x, y, w, tone] */
  var DN = [['🧑', '患者', 'マイナンバーカード', 16, 200, 108, 'blue'], ['📟', '端末', '顔認証', 142, 200, 108, 'blue'],
    ['👩‍⚕️', '医師', '受診歴を見る', 268, 200, 100, 'green'], ['💊', '薬剤部', '電子処方箋', 386, 200, 92, 'green'],
    ['🏛️', '全国の仕組み', '資格確認・電子処方箋', 200, 40, 170, 'purple'], ['📱', 'マイナポータル', '自分の記録', 16, 40, 140, 'amber']];
  var DW = ['M 124 232 L 140 232', 'M 210 198 L 250 106', 'M 300 106 L 316 198', 'M 368 232 L 384 232', 'M 352 106 C 420 120 432 160 432 198', 'M 198 73 L 158 73'];
  /* a fictional clinic's month: visits, card used, consented to share */
  var VIS = 1200, CARD = 840, SHARE = 714;
  var CARD_P = Math.round(100 * CARD / VIS), SHARE_P = Math.round(100 * SHARE / CARD);
  if (CARD_P !== 70 || SHARE_P !== 85 || DN.length !== 6 || DW.length !== 6) throw new Error('hdp-japan-dx: data drifted');
  var B_N = range(DN.length).map(function (k) { return 'hdp4-b-n' + k; });
  var B_W = range(DW.length).map(function (k) { return 'hdp4-b-w' + k; });
  var B_ALL = B_N.concat(['hdp4-b-cons', 'hdp4-b-k0', 'hdp4-b-k1', 'hdp4-b-mis', 'hdp4-b-ven', 'hdp4-b-side', 'hdp4-b-moral']);
  var bSide = function (a, html) { a.text('hdp4-b-side', html); };
  var bOn = function (a, on) { mark(a, B_N, on, 'hdp-on'); };
  S.push({
    level: 'pro', id: 'hdp-japan-dx', title: '日本市場：医療DXとマイナンバーカード', pillar: '日本市場', file: 'japan-dx.md',
    tag: '日本は全国で医療をつなごうとしています：保険証としての<b>マイナンバーカード</b>、端末での同意、そして<b>電子処方箋</b>です。',
    code: N2.code,
    html: svg(DW.map(function (d, k) { return wire('hdp4-b-w' + k, d, { cls: k === 5 ? 'hdp-warn' : 'hdp-ok' }); }).join('')) +
      DN.map(function (n, k) { return node('hdp4-b-n' + k, n[3], n[4], n[5], n[0], n[1], n[2], n[6], 64); }).join('') +
      I('hdp4-b-cons', 16, 290, hd('端末の画面') + '過去のお薬や健診結果を、このクリニックと共有しますか？' +
        '<div class="row hdp4-btns"><span class="chip green">はい、共有する</span><span class="chip">いいえ</span></div>', { w: 330, cls: 'card blue hidden' }) +
      tag('hdp4-b-k0', 16, 300, fmt('あおばクリニック：受診の{p}%がカードを利用', { p: CARD_P }), 'blue', 340) +
      tag('hdp4-b-k1', 16, 340, fmt('そのうち{p}%が共有に同意', { p: SHARE_P }), 'green', 340) +
      I('hdp4-b-mis', 16, 290, hd('2023年：誤ったひも付けが発覚') + '一部の保険の記録が<b>別人の</b>マイナンバーにひも付けられており、医師が他人の薬を見られる状態でした。その後、全国で点検が行われました。',
        { w: 462, cls: 'card red hidden' }) +
      I('hdp4-b-ven', 16, 290, hd('日本で売るには') + '<div class="row hdp4-btns"><span class="chip">3省2ガイドライン</span><span class="chip">HL7 FHIR形式</span>' +
        '<span class="chip">分かりやすい日本語の同意文</span><span class="chip">アクセスログ</span><span class="chip">小さなクリニックでも使える</span></div>', { w: 462, cls: 'card green hidden' }) +
      side('hdp4-b-side', 16, 290) +
      moral('hdp4-b-moral', '全国でのデータ共有は、受診ごとの同意、正しいデータ、見えるログがあってこそ機能する'),
    steps: [
      { line: N2.at('h1', 'p1', 'p2'), say: '日本の<b>医療DX</b>は全国で医療をつなぐ計画です。<b>マイナンバーカード</b>は今や健康保険証として使えます。', run: function (a) {
        bOn(a, B_N[0]);
        bSide(a, hd('切り替え') + li('従来の保険証の新規発行は2024年12月に終了しました。') + li('カードでの準備がない人には、代わりに資格を確認する書類が交付されます。'));
        paint(a, B_ALL, [B_N[0], 'hdp4-b-side']); wires(a, B_W, '');
      }, wait: 3800 },
      { line: N2.at('h2', 'p3'), say: '受付で患者はカードを<b>端末</b>に置き、<b>顔認証</b>か暗証番号で本人確認します。', run: function (a) {
        bOn(a, B_N[1]);
        bSide(a, hd('オンライン資格確認') + li('オンライン資格確認：クリニックが保険の資格をオンラインで確認します。') + li('ほとんどの医療機関で、2023年4月から導入が義務になりました。'));
        paint(a, B_ALL, B_N.slice(0, 2).concat(['hdp4-b-side'])); wires(a, B_W, B_W[0]);
        a.send('hdp4-b-n0', 'hdp4-b-n1', '🪪');
      }, wait: 3600 },
      { line: N2.at('p4'), say: '端末は<b>受診のたびに</b>、過去の薬と健診結果をこのクリニックと共有するかを患者に尋ねます。', run: function (a) {
        bOn(a, B_N[1]);
        bSide(a, hd('その場での同意') + li('診療の場で、はっきりと「はい」か「いいえ」。') + li('「いいえ」でも診療は受けられます。', 'hdp-yes'));
        paint(a, B_ALL, B_N.slice(0, 2).concat(['hdp4-b-cons', 'hdp4-b-side'])); wires(a, B_W, B_W[0]);
      }, wait: 3600 },
      { line: N2.at('h3', 'p5'), say: fmt('「はい」なら、医師は過去の<b>薬</b>と<b>健診結果</b>を見られます。架空のあおばクリニックでは、受診の{c}%がカードを使い、そのうち{s}%が共有しました。', { c: CARD_P, s: SHARE_P }), run: function (a) {
        bOn(a, [B_N[2], B_N[4]]);
        bSide(a, hd('役立つ理由') + li('重複した検査や危険な飲み合わせが減ります。') + li(fmt('今月、カードでの受診{t}件中{n}件がデータを共有。', { n: SHARE, t: CARD })));
        paint(a, B_ALL, [B_N[0], B_N[1], B_N[2], B_N[4], 'hdp4-b-k0', 'hdp4-b-k1', 'hdp4-b-side']); wires(a, B_W, B_W.slice(0, 3));
        a.send('hdp4-b-n4', 'hdp4-b-n2', '📋');
      }, wait: 4000 },
      { line: N2.at('h4', 'p6'), say: '2023年1月に始まった<b>電子処方箋</b>は、全国のサーバーを通じてどの薬局にも届きます。', run: function (a) {
        bOn(a, [B_N[3], B_N[4]]);
        bSide(a, hd('電子処方箋') + li('薬局はほかのクリニックの最近の処方も見られます。') + li('薬局もクリニックも、それぞれ仕組みに参加する必要があります。'));
        paint(a, B_ALL, B_N.slice(0, 5).concat(['hdp4-b-side'])); wires(a, B_W, B_W.slice(0, 5));
        a.send('hdp4-b-n4', 'hdp4-b-n3', '💊');
      }, wait: 3800 },
      { line: N2.at('h5', 'p7'), say: '患者は、国のウェブサイトとアプリである<b>マイナポータル</b>で、自分の薬や健診結果を見られます。', run: function (a) {
        bOn(a, B_N[5]);
        bSide(a, hd('パーソナルヘルスレコード') + li('仕組みが自分について何を持っているかを確認できます。') + li('本人の許可があれば、一部のアプリと連携できます。'));
        paint(a, B_ALL, B_N.concat(['hdp4-b-side'])); wires(a, B_W, B_W);
      }, wait: 3600 },
      { line: N2.at('h6', 'p8'), say: '2023年、一部の保険の記録が<b>別人にひも付いていた</b>ことが分かりました。医師が他人の薬を見られる状態でした。', run: function (a) {
        bOn(a, []);
        bSide(a, hd('データの品質はプライバシー') + li('誤ったひも付けは、ある人の健康データを別の人に見せてしまう。', 'hdp-no') + li('原因の多くは、手作業での登録でした。'));
        paint(a, B_ALL, B_N.concat(['hdp4-b-mis', 'hdp4-b-side'])); wires(a, B_W, B_W);
        a.flash('hdp4-b-mis');
      }, wait: 4000 },
      { line: N2.at('p9'), say: '全国の仕組みに共通する教訓：<b>受診ごとの同意</b>、見える<b>アクセスログ</b>、登録時の<b>データ品質</b>の確認。', run: function (a) {
        bOn(a, [B_N[1], B_N[5]]);
        bSide(a, hd('設計の教訓') + li('複数の項目で記録を照合し、手作業の入力は二重に確認する。') + li('誰が自分のデータを見たかを、本人が確認できるようにする。') + li('新しい機器が苦手な職員や患者への対応を計画する。'));
        paint(a, B_ALL, B_N.concat(['hdp4-b-side'])); wires(a, B_W, B_W);
      }, wait: 3800 },
      { line: N2.at('h7', 'p10'), say: '日本に参入する事業者は：<b>ガイドライン</b>に従い、<b>HL7 FHIR</b>などの標準形式を使い、同意は分かりやすい日本語で書きます。', run: function (a) {
        bOn(a, []);
        bSide(a, hd('市場の特徴') + li('IT担当の少ない小さなクリニックが多い。') + li('機能と同じくらい、簡単な導入と日本語のサポートが大事。'));
        paint(a, B_ALL, B_N.concat(['hdp4-b-ven', 'hdp4-b-side', 'hdp4-b-moral'])); wires(a, B_W, B_W);
      }, wait: 4200 }
    ]
  });

  /* ======================= 3. Running a Privacy Impact Assessment ======================= */
  var N3 = notes('hdp-pia', [
    ['h1', '# プライバシー影響評価（PIA）'],
    ['p1', '- 公開の前に。後ではなく'],
    ['', ''],
    ['h2', '# 1. データを描く'],
    ['p2', '- 何を、どこから、誰へ、どれだけの期間'],
    ['', ''],
    ['h3', '# 2. 法的根拠を確認'],
    ['p3', '- 流れごとに：同意、委託、その他'],
    ['', ''],
    ['h4', '# 3. リスクを挙げて採点'],
    ['p4', '- 点数 = 起こりやすさ × 影響（それぞれ1〜3）'],
    ['p5', '- 6以上 = 高リスク'],
    ['', ''],
    ['h5', '# 4. 対策を加え、再採点'],
    ['p6', '- リスクごとに対策を1つ、担当者つきで'],
    ['p7', '- 残ったリスクは誰かが受け入れる'],
    ['', ''],
    ['h6', '# 5. 承認と見直し'],
    ['p8', '- データ、目的、委託先が変わったら見直す']
  ]);
  /* Tsubame Health (fictional): a diabetes coaching app with Aoba Clinic. [icon, name, sub, x, y, w, tone] */
  var PN = [['📟', '血糖センサー', '15分ごと', 16, 40, 130, 'blue'], ['📱', 'つばめアプリ', 'スマートフォン上', 16, 170, 130, 'blue'],
    ['☁️', 'つばめクラウド', '測定値を保存', 190, 170, 140, 'purple'], ['🤖', 'AIコーチ', '毎日の助言', 190, 40, 140, 'purple'], ['🏥', 'あおばクリニック', 'HbA1cを送る', 362, 170, 116, 'green']];
  var PW = ['M 81 106 L 81 168', 'M 146 202 L 188 202', 'M 260 168 L 260 108', 'M 362 202 L 332 202'];
  /* risks: [risk, likelihood, impact, control, likelihood after, impact after] */
  var RK = [['アプリが広告SDKにデータを送る', 3, 3, '広告SDKを外し、全ライブラリを確認', 1, 3],
    ['クリニックがHbA1cだけでなくカルテ全体を送る', 2, 3, '3項目だけのAPI', 1, 2],
    ['AIコーチが危険な助言をする', 2, 3, '臨床医が承認したルール、助言の確認', 1, 3],
    ['紛失したスマホに測定値が表示される', 2, 2, 'アプリのロック、通知に表示しない', 1, 2],
    ['データを永久に保存', 3, 2, '退会の1年後に削除', 1, 1]];
  var HIGH = 6;
  var before = RK.map(function (r) { return r[1] * r[2]; }), after = RK.map(function (r) { return r[4] * r[5]; });
  var B_TOT = sum(before), A_TOT = sum(after);
  var B_HIGH = before.filter(function (v) { return v >= HIGH; }).length, A_HIGH = after.filter(function (v) { return v >= HIGH; }).length;
  if (B_TOT !== 31 || A_TOT !== 11 || B_HIGH !== 4 || A_HIGH !== 0 || RK.length !== 5) throw new Error('hdp-pia: data drifted');
  var level = function (v) { return v >= HIGH ? 'red' : v >= 3 ? 'amber' : 'green'; };
  var C_N = range(PN.length).map(function (k) { return 'hdp4-c-n' + k; });
  var C_W = range(PW.length).map(function (k) { return 'hdp4-c-w' + k; });
  var C_R = range(RK.length).map(function (i) { return 'hdp4-c-t-r' + i; });
  var C_ALL = C_N.concat(['hdp4-c-inv', 'hdp4-c-law', 'hdp4-c-t', 'hdp4-c-sc', 'hdp4-c-sign', 'hdp4-c-side', 'hdp4-c-moral']);
  var cSide = function (a, html) { a.text('hdp4-c-side', html); };
  /* table mode: 0 risks + L×I · 1 scores toned · 2 controls · 3 after */
  var cTable = function (a, mode) {
    RK.forEach(function (r, i) {
      a.text('hdp4-c-t-' + i + '-2', mode >= 0 ? fmt('{l}×{m}={s}', { l: r[1], m: r[2], s: before[i] }) : '');
      tone(a, 'hdp4-c-t-' + i + '-2', mode >= 1 ? level(before[i]) : '');
      a.text('hdp4-c-t-' + i + '-3', mode >= 2 ? r[3] : '');
      a.text('hdp4-c-t-' + i + '-4', mode >= 3 ? String(after[i]) : '');
      tone(a, 'hdp4-c-t-' + i + '-4', mode >= 3 ? level(after[i]) : '');
    });
    a.text('hdp4-c-sc', mode >= 3 ? fmt('合計{b} → {a}・高リスク{h} → {z}', { b: B_TOT, a: A_TOT, h: B_HIGH, z: A_HIGH }) : fmt('合計{b}・高リスク（6以上）：{h}', { b: B_TOT, h: B_HIGH }));
    tone(a, 'hdp4-c-sc', mode >= 3 ? 'green' : mode >= 1 ? 'red' : 'gray');
  };
  S.push({
    level: 'pro', id: 'hdp-pia', title: 'プライバシー影響評価を行う', pillar: 'PIA', file: 'pia.md',
    tag: '<b>PIA</b>はデータを描き、法的根拠を確認し、リスクを採点し、対策でどれだけ下がるかを<b>公開前に</b>示します。',
    code: N3.code,
    html: svg(PW.map(function (d, k) { return wire('hdp4-c-w' + k, d, {}); }).join('')) +
      PN.map(function (n, k) { return node('hdp4-c-n' + k, n[3], n[4], n[5], n[0], n[1], n[2], n[6], 66); }).join('') +
      I('hdp4-c-inv', 16, 260, hd('データの一覧') + li('血糖値・15分ごと・利用中は保存') + li('クリニックからのHbA1c・毎月') + li('氏名、メール、機種'), { w: 462, cls: 'card gray hidden' }) +
      I('hdp4-c-law', 16, 260, hd('流れごとの法的根拠') + li('利用者 → アプリ：健康データについてアプリ内で平易な言葉の同意', 'hdp-yes') +
        li('クリニック → つばめ：第三者提供なので患者の同意が必要', 'hdp-yes') + li('つばめ → クラウド事業者：委託、契約あり', 'hdp-yes'), { w: 462, cls: 'card blue hidden' }) +
      table('hdp4-c-t', 16, 16, [28, 156, 64, 158, 52], ['#', 'リスク', '対策前', '対策', '対策後'],
        RK.map(function (r, i) { return ['R' + (i + 1), r[0], '', '', '']; })).replace('hdp-tbl', 'hdp-tbl hdp-wrap') +
      tag('hdp4-c-sc', 16, 340, '', 'gray', 461) +
      I('hdp4-c-sign', 16, 40, hd('承認') + li('リスクの責任者が残ったリスクを受け入れる：つばめの製品責任者。') + li('個人情報保護の担当者とクリニックの両方が署名する。') +
        li('見直しのきっかけ：新しいデータの種類、新しい目的、新しい委託先、インシデント。') + li('利用者向けに短い要約を公開する。'), { w: 462, cls: 'card green hidden' }) +
      side('hdp4-c-side', 16, 290) +
      moral('hdp4-c-moral', '正直に採点し、それぞれに対策と担当者を付け、もう一度採点する'),
    steps: [
      { line: N3.at('h1', 'p1'), say: '<b>つばめヘルス</b>（架空）は、あおばクリニックと組んで糖尿病のコーチングアプリを公開しようとしています。あなたは公開前に<b>PIA</b>を行います。', run: function (a) {
        cSide(a, hd('なぜPIAか') + li('直すのが安いうちにプライバシーの問題を見つける。') + li('リスクを検討したことを書面に残す。'));
        paint(a, C_ALL, C_N.concat(['hdp4-c-side'])); wires(a, C_W, '');
      }, wait: 3600 },
      { line: N3.at('h2', 'p2'), say: 'ステップ1、<b>データを描く</b>：センサーからの測定値、クリニックからのHbA1c、AIコーチからの助言。', run: function (a) {
        cSide(a, hd('すべての流れを描く') + li('何のデータを、どこから、誰へ、どれだけの期間。') + li('委託先も含める：クラウド事業者、分析ツール、サポートツール。'));
        paint(a, C_ALL, C_N.concat(['hdp4-c-inv', 'hdp4-c-side'])); wires(a, C_W, C_W);
        a.send('hdp4-c-n0', 'hdp4-c-n1', '▪'); a.later(300, function () { a.send('hdp4-c-n4', 'hdp4-c-n2', '▪'); });
      }, wait: 3800 },
      { line: N3.at('h3', 'p3'), say: 'ステップ2、流れごとの<b>法的根拠</b>を確認します。クリニックがつばめにHbA1cを送るのは第三者提供なので、患者の同意が必要です。', run: function (a) {
        cSide(a, hd('よくある指摘') + li('最初の設計では、クリニックが糖尿病患者全員の結果をアップロードしていた。', 'hdp-no') + li('修正：アプリを連携し、同意した患者だけ。', 'hdp-yes'));
        paint(a, C_ALL, C_N.concat(['hdp4-c-law', 'hdp4-c-side'])); wires(a, C_W, C_W);
      }, wait: 4000 },
      { line: N3.at('h4', 'p4'), say: 'ステップ3、<b>リスク</b>を挙げて、<b>起こりやすさ × 影響</b>でそれぞれ1〜3点で採点します。', run: function (a) {
        cTable(a, 0);
        cSide(a, hd('採点') + li('起こりやすさ：どれだけ簡単に起こりうるか？') + li('影響：患者がどれだけひどく傷つくか？') + li('採点の前に基準を合わせ、点数を比べられるようにする。'));
        paint(a, C_ALL, 'hdp4-c-t hdp4-c-sc hdp4-c-side'); wires(a, C_W, '');
      }, wait: 3800 },
      { line: N3.at('p5'), say: fmt('水準で色分けします：{n}つのうち<b>{h}つ</b>が6点以上です。最悪は広告SDKで、3 × 3 = 9です。', { h: B_HIGH, n: RK.length }), run: function (a) {
        cTable(a, 1);
        cSide(a, hd('広告SDK') + li('無料のライブラリの多くは、端末や利用状況のデータを広告ネットワークに送ります。') + li('健康アプリでは、それが病状を明かしてしまうことがあります。', 'hdp-no'));
        paint(a, C_ALL, 'hdp4-c-t hdp4-c-sc hdp4-c-side'); wires(a, C_W, '');
        a.flash('hdp4-c-t-0-2');
      }, wait: 3800 },
      { line: N3.at('h5', 'p6'), say: 'ステップ4、リスクごとに<b>対策</b>を1つ加え、それぞれに担当者と期日を付けます。', run: function (a) {
        cTable(a, 2);
        cSide(a, hd('よい対策') + li('できるなら原因を取り除く（SDKなし、項目を減らす）。') + li('無理なら、起こる確率か害を減らす。') + li('どの対策にも担当者がいる。'));
        paint(a, C_ALL, 'hdp4-c-t hdp4-c-sc hdp4-c-side'); wires(a, C_W, '');
      }, wait: 3800 },
      { line: N3.at('p6', 'p7'), say: fmt('もう一度採点します。合計は<b>{b}から{a}</b>に下がり、高リスクはもうありません。', { b: B_TOT, a: A_TOT }), run: function (a) {
        cTable(a, 3);
        cSide(a, hd('残留リスク') + li('リスクがゼロになることはまずない：AIコーチはまだ間違えうる。') + li('残ったものは、上位の責任者が書面で受け入れる。'));
        paint(a, C_ALL, 'hdp4-c-t hdp4-c-sc hdp4-c-side'); wires(a, C_W, '');
        a.flash('hdp4-c-sc');
      }, wait: 4000 },
      { line: N3.at('h6', 'p8'), say: 'ステップ5、<b>承認</b>し、データ、目的、委託先が変わったときにPIAを見直すきっかけを決めます。', run: function (a) {
        cSide(a, hd('生きた文書') + li('公開日のPIAは、数か月で古くなる。') + li('リリースの手順にPIAの確認を入れる。'));
        paint(a, C_ALL, 'hdp4-c-sign hdp4-c-side'); wires(a, C_W, '');
      }, wait: 3800 },
      { line: N3.at('h1', 'h4', 'h5'), say: 'これがこのトラックの<b>ミニプロジェクト</b>です：描く、根拠を確認する、採点する、対策する、再採点する、承認する。', run: function (a) {
        cTable(a, 3);
        cSide(a, hd('あなたの番') + li('ミニプロジェクトを開き、自分で選んだクリニックの機能についてPIAを行いましょう。'));
        paint(a, C_ALL, 'hdp4-c-t hdp4-c-sc hdp4-c-side hdp4-c-moral'); wires(a, C_W, '');
      }, wait: 4200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'hdp-case-rwd': {
      facts: [
        ['リアルワールドデータ（RWD）', '日常の診療とレセプトのデータ。治験の外で薬がどう効くかを調べるのに使う'],
        ['データの最小化', '問いに必要な項目だけを集め、共有すること'],
        ['重み付き採点', '基準と重みで選択肢を評価し、選んだ理由を説明できるようにすること'],
        ['認定事業者', '次世代医療基盤法に基づき国が認定した事業者。利用者のために医療データを加工する'],
        ['データ利用契約', '目的、利用者、突き合わせ、保管、削除を制限する契約']
      ],
      pitfalls: [
        '顧客が明らかにしたい問いではなく、依頼された内容から始める。',
        '患者への通知期間を計画する前に提供日を約束する。',
        '監査権なしに「再識別はしません」を受け入れる。',
        '自由記述の記録が公開データに紛れ込む。'
      ],
      uses: [
        '製薬会社や保険会社からのデータ共有の依頼を進める。',
        '病院の理事会向けに選択肢をまとめた資料を書く。',
        '顧客の法務チームとデータの条件を交渉する。'
      ],
      interview: [
        { q: '製薬会社の顧客が糖尿病患者の全記録を求めてきた。まず何をする？', a: '何を明らかにしたいのかを聞き、その問いに必要な項目まで減らし、準識別子を粗くします。そのあとで法的な方法を選びます。' },
        { q: 'ある法的な方法を選んだ理由はどう示す？', a: '法的な確実さ、対象の広さ、詳しさ、速さ、患者の信頼など、合意した重み付きの基準で選択肢を採点し、理由を記録します。理事会にも患者にも決定を説明できるようになります。' }
      ]
    },
    'hdp-japan-dx': {
      facts: [
        ['マイナ保険証', 'マイナンバーカードを健康保険証として使うこと'],
        ['オンライン資格確認', '医療機関での保険資格のオンライン確認。ほとんどの医療機関で2023年4月から義務化'],
        ['電子処方箋', '全国のサーバーを通じた電子的な処方箋。2023年1月に開始'],
        ['マイナポータル', 'マイナポータル。自分の記録を見られる国のサイトとアプリ'],
        ['HL7 FHIR', '健康データをやりとりするための国際標準。日本の記録共有の計画でも使われる']
      ],
      pitfalls: [
        'どのクリニックにもIT担当と最新のシステムがあると考える。',
        '1つの項目だけで患者の記録を照合し、手作業の入力を信じ込む。',
        '患者が読めない法律用語の日本語で同意画面を書く。'
      ],
      uses: [
        '日本市場向けのクリニック用システム製品を企画する。',
        '全国の仕組みとつながる同意画面や患者アプリを設計する。',
        '海外の顧客に日本の医療DXを説明する。'
      ],
      interview: [
        { q: '日本のクリニックは、新しい患者の過去の薬をどうやって見る？', a: '患者が受付の端末でマイナンバーカードを使い、共有に同意します。するとクリニックは全国の仕組みを通じて過去の処方と健診結果を見られます。' },
        { q: '2023年の誤登録の問題から得られたプライバシーの教訓は？', a: 'データの品質はプライバシーです。誤ったひも付けは、ある人の健康データを別の人に見せてしまいます。複数の項目で照合し、手作業の入力を二重に確認し、自分のデータへのアクセスを本人が見られるようにします。' }
      ]
    },
    'hdp-pia': {
      facts: [
        ['PIA', 'プライバシー影響評価。公開前にプロジェクトのデータ、法的根拠、リスクを体系的に確認すること'],
        ['起こりやすさ × 影響', '簡単なリスクの点数。ここではそれぞれ1〜3なので1〜9'],
        ['対策', 'リスクを取り除くか、確率や害を下げる行動。担当者がいる'],
        ['残留リスク', '対策後に残るリスク。上位の責任者が受け入れる必要がある'],
        ['見直しのきっかけ', '新しい委託先や目的など、PIAの更新が必要になる出来事']
      ],
      pitfalls: [
        '公開後に、書類仕事としてPIAを行う。',
        '何も対応しなくて済むよう、すべてのリスクを「中」にする。',
        '担当者も期日もない対策。',
        '製品が変わってもPIAを更新しない。'
      ],
      uses: [
        '新しい健康アプリや機能を公開前に確認する。',
        '病院向けに事業者のAIツールを評価する。',
        '分かりやすいリスクの全体像で、病院の理事会の判断を支える。'
      ],
      interview: [
        { q: 'PIAの流れを説明してください。', a: 'データの流れを描き、それぞれの法的根拠を確認し、リスクを挙げて起こりやすさ × 影響で採点し、それぞれに対策と担当者を付け、再採点し、残留リスクを受け入れてもらい、見直しのきっかけを決めます。' },
        { q: '無料の健康アプリで、まず探すリスクは？', a: '端末や利用状況のデータを外部に送る、広告や分析のライブラリなどの第三者SDKです。健康アプリでは病状を明かしてしまうことがあります。' }
      ]
    }
  });
})();
