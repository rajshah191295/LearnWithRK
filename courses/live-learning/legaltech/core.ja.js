/* Legal & LegalTech track: Foundations lessons (level 'core'): who buys legal work, how law firms charge
 * (billable hours vs fixed fees), and the legal value chain with the LegalTech tools that serve each step.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; each note line has a fixed key and steps find
 * their lines by key (at() throws if a key is missing), so translations never break the lookup.
 * Every step paints its full end state (paint() shows exactly the listed items), so a deep link or a jump
 * lands on the same picture as playback. Every number on stage comes from the fixed data below, with checks
 * that throw if it drifts. Every class and id starts with lgt1- (CSS: core.css).
 * People, companies and figures are fictional examples. General education, not legal advice. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  /* f('text {0} and {1}', x, y): one translatable string with numbers filled in */
  var f = function (s) { var g = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return g[+k + 1]; }); };
  var num = function (n) { return n.toLocaleString('en-US'); };
  var yen = function (n) { return '¥' + num(n); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h) { return '<div class="lgt1-li">' + h + '</div>'; };
  var moral = function (id, x, y, w, text) { return I(id, x, y, '<span>' + text + '</span>', { w: w, cls: 'moral lgt1-moral hidden' }); };
  /* notes(name, [[key, line], ...]) -> { code, at(key, ...) }: lines are found by key, never by text */
  var notes = function (name, pairs) {
    var keys = pairs.map(function (p) { return p[0]; });
    return {
      code: pairs.map(function (p) { return p[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var hit = keys.indexOf(arguments[k]);
          if (hit < 0) throw new Error('legaltech core ' + name + ': note key not found: ' + arguments[k]);
          out.push(hit);
        }
        return out;
      }
    };
  };
  var paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.trim()) a.show(on.trim());
  };
  var wires = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.draw(k); else a.rm(k, 'drawn'); });
  };
  var mark = function (a, all, on, c) {
    var keep = {};
    on.forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.add(k, c); else a.rm(k, c); });
  };
  var side = function (a, id, title, items) { a.text(id, hd(title) + items.map(li).join('')); };
  /* a horizontal bar row inside a card: label, bar (width in px), value */
  var brow = function (label, w, val, t) {
    return '<div class="lgt1-brow ' + t + '"><span>' + label + '</span><i style="width:' + w + 'px"></i><b>' + val + '</b></div>';
  };

  var S = [];

  /* ======================= 1. Who buys legal work ======================= */
  var wb = notes('legal-buyers', [
    ['h1', '# 法務の仕事を買うのは誰か'],
    ['l1', '- どの企業にも法務の仕事が生まれる'],
    ['l2', '- 契約、相談、紛争'],
    ['', ''],
    ['h2', '# 社内の法務部'],
    ['l3', '- 会社に雇われている'],
    ['l4', '- 日々の依頼の大半を処理する'],
    ['l5', '- 法務予算を持つ'],
    ['', ''],
    ['h3', '# 法律事務所（外部弁護士）'],
    ['l6', '- 大型案件、紛争、専門分野'],
    ['l7', '- 弁護士の時間か固定報酬を売る'],
    ['', ''],
    ['h4', '# 法務予算'],
    ['l8', '- 人件費 ＋ 外部弁護士費用 ＋ ツール'],
    ['l9', '- 外部弁護士：案件は少なく、支出は大きい'],
    ['', ''],
    ['h5', '# LegalTech の売り先'],
    ['l10', '- 社内法務：CLM、電子署名、コンプライアンス'],
    ['l11', '- 法律事務所：リサーチ、eディスカバリー、請求'],
    ['', ''],
    ['h6', '# 日本では'],
    ['l12', '- 法務部員は弁護士資格を持たないことが多い'],
    ['l13', '- 企業内弁護士の数は急増している'],
    ['', ''],
    ['h7', '# まとめ'],
    ['l14', '- 企業が法務の仕事を買い、ツールは両方に役立つ']
  ]);
  /* Kitsune Foods: legal requests in one year */
  var WB_REQ = [['契約', 840, 'blue'], ['相談', 240, 'purple'], ['紛争', 120, 'red']];
  var WB_TOTAL = sum(WB_REQ.map(function (r) { return r[1]; }));
  var WB_OUT = 60, WB_IN = WB_TOTAL - WB_OUT, WB_OUTPCT = Math.round(100 * WB_OUT / WB_TOTAL);
  /* legal budget in ¥ million */
  var WB_BUD = [['社内人件費', 120, 'blue'], ['外部弁護士', 150, 'amber'], ['ツールとデータ', 30, 'green']];
  var WB_BT = sum(WB_BUD.map(function (b) { return b[1]; }));
  var WB_OCPCT = Math.round(100 * WB_BUD[1][1] / WB_BT), WB_TOOLPCT = Math.round(100 * WB_BUD[2][1] / WB_BT);
  if (WB_TOTAL !== 1200 || WB_IN !== 1140 || WB_OUTPCT !== 5 || WB_BT !== 300 || WB_OCPCT !== 50 || WB_TOOLPCT !== 10) throw new Error('legal-buyers: data');
  var WB_PX = 0.2, WB_BPX = 1.5;
  var WB_W = ['lgt1-a-w0', 'lgt1-a-w1', 'lgt1-a-w2', 'lgt1-a-w3'];
  var WB_ALL = ['lgt1-a-co', 'lgt1-a-mix', 'lgt1-a-in', 'lgt1-a-lf', 'lgt1-a-bud', 'lgt1-a-vend', 'lgt1-a-tin', 'lgt1-a-tlf', 'lgt1-a-jp', 'lgt1-a-side', 'lgt1-a-moral'];
  var wbMix = function () {
    return hd(f('1 年間の法務依頼 · {0} 件', num(WB_TOTAL))) + WB_REQ.map(function (r) { return brow(r[0], Math.round(r[1] * WB_PX), num(r[1]), r[2]); }).join('');
  };
  var wbBud = function () {
    return hd(f('法務予算 · 年 ¥{0}M', WB_BT)) + '<div class="lgt1-stack">' + WB_BUD.map(function (b) {
      return '<span class="' + b[2] + '" style="width:' + Math.round(b[1] * WB_BPX) + 'px">¥' + b[1] + 'M</span>';
    }).join('') + '</div><div class="lgt1-keys">' + WB_BUD.map(function (b) { return '<em class="' + b[2] + '">' + b[0] + '</em>'; }).join('') + '</div>';
  };
  var wbIn = function (sub) { return '<b>' + '社内の法務部' + '</b><small>' + sub + '</small>'; };
  var wbLf = function (sub) { return '<b>' + '法律事務所 · 青葉法律事務所' + '</b><small>' + sub + '</small>'; };
  S.push({
    level: 'core', id: 'legal-buyers', title: '法務の仕事を買うのは誰か', pillar: 'ビジネス', file: 'buyers.md',
    tag: '法務の仕事を買うのは<b>企業</b>です。社内の法務部が大半をこなし、残りを<b>法律事務所</b>から買います。',
    code: wb.code,
    html: svg(
      wire('lgt1-a-w0', 'M 130 128 L 130 196', {}) + wire('lgt1-a-w1', 'M 244 236 L 296 236', {}) +
      wire('lgt1-a-w2', 'M 230 112 L 150 196', {}) + wire('lgt1-a-w3', 'M 310 112 L 390 196', {})) +
      I('lgt1-a-co', 20, 24, hd('キツネ食品') + '<div class="row"><span class="chip blue">' + '営業' + '</span><span class="chip blue">' + '購買' +
        '</span><span class="chip blue">' + '人事' + '</span><span class="chip blue">' + '商品開発' + '</span></div>', { w: 228, cls: 'card gray hidden' }) +
      I('lgt1-a-mix', 270, 24, wbMix(), { w: 252, cls: 'card blue hidden' }) +
      I('lgt1-a-in', 20, 196, '', { w: 224, h: 80, cls: 'lgt1-node blue hidden' }) +
      I('lgt1-a-lf', 296, 196, '', { w: 224, h: 80, cls: 'lgt1-node amber hidden' }) +
      I('lgt1-a-bud', 20, 296, wbBud(), { w: 500, cls: 'card gray hidden' }) +
      I('lgt1-a-vend', 160, 40, '<b>' + 'LegalTech ベンダー' + '</b><small>' + 'ソフトウェア ＋ データ' + '</small>', { w: 220, h: 70, cls: 'lgt1-node green hidden' }) +
      I('lgt1-a-tin', 20, 292, hd('社内法務向け') + '<div class="row"><span class="chip blue">CLM</span><span class="chip blue">' + '電子署名' +
        '</span><span class="chip blue">' + 'コンプライアンス' + '</span></div>', { w: 224, cls: 'card blue hidden' }) +
      I('lgt1-a-tlf', 296, 292, hd('法律事務所向け') + '<div class="row"><span class="chip amber">' + 'リサーチ' + '</span><span class="chip amber">' + 'eディスカバリー' +
        '</span><span class="chip amber">' + '請求' + '</span></div>', { w: 224, cls: 'card amber hidden' }) +
      I('lgt1-a-jp', 20, 24, hd('日本の法務の買い手') + li('<b>法務部</b>：企業の法務部門。弁護士資格のない法務の専門スタッフが多くいます。') +
        li('<b>組織内弁護士</b>：弁護士登録をした社内の弁護士。2000年代以降、急速に増えています。') +
        li('<b>法律事務所</b>：弁護士 4 人の事務所から数百人規模の事務所まであります。'), { w: 500, cls: 'card purple hidden' }) +
      I('lgt1-a-side', 540, 20, '', { w: 240, cls: 'card gray lgt1-side hidden' }) +
      moral('lgt1-a-moral', 0, 400, 800, '企業が法務の仕事を買い、LegalTech は両方に売る'),
    steps: [
      { line: wb.at('h1', 'l1'), say: 'どの企業にも<b>法務の仕事</b>が生まれます：営業は契約を結び、購買は仕入れ、人事は採用します。例は食品メーカーの<b>キツネ食品</b>です。', run: function (a) {
        side(a, 'lgt1-a-side', '法務の仕事はビジネスから生まれる', ['営業は顧客との契約を結びます。', '購買は仕入先との契約を結びます。', '人事は採用し、ときに紛争も抱えます。']);
        paint(a, WB_ALL, 'lgt1-a-co lgt1-a-side'); wires(a, WB_W, '');
      }, wait: 3600 },
      { line: wb.at('l2'), say: f('キツネ食品は 1 年に<b>{0} 件の法務依頼</b>を出します：大半は契約、次に相談、紛争は少数です。', num(WB_TOTAL)), run: function (a) {
        side(a, 'lgt1-a-side', '依頼の内訳', [f('<b>契約</b>：{0} 件（{1}%）。', num(WB_REQ[0][1]), Math.round(100 * WB_REQ[0][1] / WB_TOTAL)), f('<b>相談</b>：{0} 件。例「このキャンペーンをやってもいい？」', WB_REQ[1][1]), f('<b>紛争</b>：{0} 件。支払遅延から訴訟まで。', WB_REQ[2][1])]);
        paint(a, WB_ALL, 'lgt1-a-co lgt1-a-mix lgt1-a-side'); wires(a, WB_W, '');
      }, wait: 3800 },
      { line: wb.at('h2', 'l3', 'l4'), say: f('<b>社内の法務部</b>は会社のために働き、依頼の大半を自分で処理します：{1} 件中 {0} 件。', num(WB_IN), num(WB_TOTAL)), run: function (a) {
        a.text('lgt1-a-in', wbIn(f('6 人 · {0} 件を処理', num(WB_IN))));
        side(a, 'lgt1-a-side', '社内法務', ['取引先ではなく会社の従業員です。', '事業とそのリスクを知っています。', '何を外部に出すかを決めます。']);
        paint(a, WB_ALL, 'lgt1-a-co lgt1-a-mix lgt1-a-in lgt1-a-side'); wires(a, WB_W, 'lgt1-a-w0');
        a.send('lgt1-a-co', 'lgt1-a-in', '依頼');
      }, wait: 3800 },
      { line: wb.at('h3', 'l6'), say: f('法律事務所に行くのは <b>{0} 件（{1}%）</b>だけ：大型買収、訴訟、外国法の問題などです。', WB_OUT, WB_OUTPCT), run: function (a) {
        a.text('lgt1-a-in', wbIn(f('6 人 · {0} 件を処理', num(WB_IN))));
        a.text('lgt1-a-lf', wbLf(f('年 {0} 件', WB_OUT)));
        side(a, 'lgt1-a-side', '外部弁護士', ['1 つの<b>案件</b>（事件や取引）のために依頼する法律事務所。', 'チームにない専門性や、人手を補うために選びます。', '社内弁護士が事務所とその請求を管理します。']);
        paint(a, WB_ALL, 'lgt1-a-co lgt1-a-mix lgt1-a-in lgt1-a-lf lgt1-a-side'); wires(a, WB_W, 'lgt1-a-w0 lgt1-a-w1');
        a.send('lgt1-a-in', 'lgt1-a-lf', '案件');
      }, wait: 3800 },
      { line: wb.at('l7'), say: '法律事務所が売るのは<b>弁護士の時間</b>（タイムチャージ）か、仕事ごとの<b>固定報酬</b>です。次のレッスンで詳しく見ます。', run: function (a) {
        a.text('lgt1-a-in', wbIn(f('6 人 · {0} 件を処理', num(WB_IN))));
        a.text('lgt1-a-lf', wbLf('時間 × 単価、または固定報酬'));
        side(a, 'lgt1-a-side', '法律事務所が売るもの', ['<b>時間</b>：弁護士ごとに時間単価があります。', '<b>固定報酬</b>：決まった仕事に 1 つの価格。', '<b>顧問料</b>：継続的な相談のための月額報酬。']);
        paint(a, WB_ALL, 'lgt1-a-co lgt1-a-in lgt1-a-lf lgt1-a-side'); wires(a, WB_W, 'lgt1-a-w0 lgt1-a-w1');
      }, wait: 3600 },
      { line: wb.at('h4', 'l8', 'l9'), say: f('法務予算は <b>¥{0}M</b>。外部弁護士は案件のわずか {2}% で予算の {1}% を使います。', WB_BT, WB_OCPCT, WB_OUTPCT), run: function (a) {
        a.text('lgt1-a-in', wbIn('予算を持つ'));
        a.text('lgt1-a-lf', wbLf(f('{1} 件で ¥{0}M', WB_BUD[1][1], WB_OUT)));
        side(a, 'lgt1-a-side', 'お金の行き先', [f('人件費 ¥{0}M、外部弁護士 ¥{1}M、ツール ¥{2}M。', WB_BUD[0][1], WB_BUD[1][1], WB_BUD[2][1]), '外部弁護士費用は最大で、最も読みにくい項目です。', f('ツールはわずか {0}%：効果を示す必要がある小さな予算です。', WB_TOOLPCT)]);
        paint(a, WB_ALL, 'lgt1-a-co lgt1-a-in lgt1-a-lf lgt1-a-bud lgt1-a-side'); wires(a, WB_W, 'lgt1-a-w0 lgt1-a-w1');
      }, wait: 4000 },
      { line: wb.at('h5', 'l10', 'l11'), say: '<b>LegalTech</b> ベンダーは両方の買い手に売ります：社内法務にはワークフローツール、法律事務所にはリサーチとレビューのツールを。', run: function (a) {
        a.text('lgt1-a-in', wbIn('スピードと統制を求める'));
        a.text('lgt1-a-lf', wbLf('規模を伴う専門性を求める'));
        side(a, 'lgt1-a-side', '2 つの市場', ['<b>社内法務</b>は、同じ人数でより多くの仕事をこなすために買います。', '<b>法律事務所</b>は、リサーチとレビューを速くするために買います。', '両方に売る製品も多くあります。']);
        paint(a, WB_ALL, 'lgt1-a-vend lgt1-a-in lgt1-a-lf lgt1-a-tin lgt1-a-tlf lgt1-a-side'); wires(a, WB_W, 'lgt1-a-w2 lgt1-a-w3');
      }, wait: 4000 },
      { line: wb.at('h6', 'l12', 'l13'), say: '日本の<b>法務部</b>には弁護士資格のない法務の専門スタッフが多く、企業内の<b>弁護士</b>は急増しているグループです。', run: function (a) {
        side(a, 'lgt1-a-side', 'なぜ重要か', ['ツールは弁護士にも、資格のないスタッフにも合う必要があります。', '弁護士でなければできない仕事もあります。', '日本のプロジェクトでは両方に出会います。']);
        paint(a, WB_ALL, 'lgt1-a-jp lgt1-a-side'); wires(a, WB_W, '');
      }, wait: 3800 },
      { line: wb.at('h7', 'l14'), say: '<b>企業が法務の仕事を買います。</b>社内の法務部が大半を、法律事務所が残りを担い、LegalTech は両方を助けます。', run: function (a) {
        a.text('lgt1-a-in', wbIn(f('社内で {0} 件', num(WB_IN))));
        a.text('lgt1-a-lf', wbLf(f('{0} 件、¥{1}M', WB_OUT, WB_BUD[1][1])));
        side(a, 'lgt1-a-side', '覚えておこう', ['依頼を追う：誰が出し、誰が処理するか。', 'お金を追う：外部弁護士費用が大きな項目。', 'ツールがどちらの買い手向けかを問う。']);
        paint(a, WB_ALL, 'lgt1-a-co lgt1-a-in lgt1-a-lf lgt1-a-bud lgt1-a-side lgt1-a-moral'); wires(a, WB_W, 'lgt1-a-w0 lgt1-a-w1');
      }, wait: 4000 }
    ]
  });

  /* ======================= 2. Billable hours vs fixed fees ======================= */
  var bh = notes('billing-models', [
    ['h1', '# タイムチャージ'],
    ['l1', '- 売上 ＝ 請求時間 × 時間単価'],
    ['l2', '- 稼働率 ＝ 請求可能時間 ÷ 稼働可能時間'],
    ['l3', '- 回収率 ＝ 回収額 ÷ 請求額'],
    ['', ''],
    ['h2', '# レバレッジ'],
    ['l4', '- パートナー 1 人にアソシエイト数人'],
    ['l5', '- アソシエイトの時間がピラミッドを支える'],
    ['', ''],
    ['h3', '# 1 つの案件、2 つの価格'],
    ['l6', '- 時間制：超過のリスクは依頼者が負う'],
    ['l7', '- 固定報酬：事務所が負う'],
    ['', ''],
    ['h4', '# AI で時間が減ると'],
    ['l8', '- 時間制：速くなるほど売上が減る'],
    ['l9', '- 固定報酬：速くなるほど利益が増える'],
    ['', ''],
    ['h5', '# その他のモデル'],
    ['l10', '- 上限付き報酬、成功報酬、サブスクリプション'],
    ['l11', '- 日本：月額の顧問契約'],
    ['', ''],
    ['h6', '# まとめ'],
    ['l12', '- 効率化の利益を誰が得るかは料金モデルで決まる']
  ]);
  /* Aoba Law: one associate's year */
  var BH = { rate: 30000, avail: 2000, bill: 1600, realPct: 90, cost: 14400000 };
  var BH_UTIL = Math.round(100 * BH.bill / BH.avail);
  var BH_COLL = BH.bill * BH.realPct / 100;
  var BH_REV = BH_COLL * BH.rate;
  var BH_CPH = BH.cost / BH.bill;
  /* one supply-agreement review: hours normally, with an overrun, and with an AI first pass */
  var BM = { hours: 10, fee: 250000, over: 14, ai: 4 };
  var BM_COL = [
    { k: '時間制', h: BM.hours, rev: BM.hours * BH.rate, t: 'blue' },
    { k: '固定報酬', h: BM.hours, rev: BM.fee, t: 'purple' },
    { k: '時間制 ＋ AI', h: BM.ai, rev: BM.ai * BH.rate, t: 'blue' },
    { k: '固定 ＋ AI', h: BM.ai, rev: BM.fee, t: 'purple' }
  ];
  BM_COL.forEach(function (c) { c.cost = c.h * BH_CPH; c.mar = c.rev - c.cost; });
  var BM_OVERCOST = BM.over * BH_CPH, BM_OVERMAR = BM.fee - BM_OVERCOST;
  if (BH_UTIL !== 80 || BH_COLL !== 1440 || BH_REV !== 43200000 || BH_CPH !== 9000 ||
    BM_COL[0].rev !== 300000 || BM_COL[0].mar !== 210000 || BM_COL[1].mar !== 160000 || BM_COL[2].rev !== 120000 ||
    BM_COL[2].mar !== 84000 || BM_COL[3].mar !== 214000 || BM_OVERCOST !== 126000 || BM_OVERMAR !== 124000) throw new Error('billing-models: data');
  /* column chart: base line y 340, 300,000 yen -> 200 px */
  var BM_BASE = 340, BM_SC = 200 / 300000, BM_X = [40, 150, 290, 400], BM_CW = 76;
  var BM_R = ids('lgt1-b-r', 4), BM_C = ids('lgt1-b-c', 4), BM_V = ids('lgt1-b-v', 4), BM_L = ids('lgt1-b-l', 4);
  var BM_ALL = BM_R.concat(BM_C, BM_V, BM_L, ['lgt1-b-form', 'lgt1-b-util', 'lgt1-b-pyr', 'lgt1-b-ax', 'lgt1-b-leg', 'lgt1-b-oth', 'lgt1-b-side', 'lgt1-b-moral']);
  var bmH = function (v) { return Math.round(v * BM_SC); };
  /* set the cost part of column k to `cost` yen (repaints position and height) */
  var bmCost = function (a, k, cost) {
    a.css('lgt1-b-c' + k, 'height', bmH(cost) + 'px'); a.css('lgt1-b-c' + k, 'top', (BM_BASE - bmH(cost)) + 'px');
  };
  var bmCols = function (on) { return on.map(function (k) { return BM_R[k] + ' ' + BM_C[k] + ' ' + BM_V[k] + ' ' + BM_L[k]; }).join(' '); };
  var bmUtil = function (stage) {
    var w = 440, bw = Math.round(w * BH.bill / BH.avail), cw = Math.round(w * BH_COLL / BH.avail);
    return hd('アソシエイト 1 人 · 1 年') +
      '<div class="lgt1-ubar"><span class="lgt1-u0" style="width:' + w + 'px"></span>' +
      (stage > 0 ? '<span class="lgt1-u1" style="width:' + bw + 'px"></span>' : '') +
      (stage > 1 ? '<span class="lgt1-u2" style="width:' + cw + 'px"></span>' : '') + '</div>' +
      '<div class="field"><i>' + '稼働可能時間' + '</i><b>' + num(BH.avail) + '</b></div>' +
      (stage > 0 ? '<div class="field blue"><i>' + f('請求可能時間 · 稼働率 {0}%', BH_UTIL) + '</i><b>' + num(BH.bill) + '</b></div>' : '') +
      (stage > 1 ? '<div class="field green"><i>' + f('回収 · 回収率 {0}%', BH.realPct) + '</i><b>' + num(BH_COLL) + ' h</b></div>' +
        '<div class="field green"><i>' + f('売上 · {0} 時間 × {1}', num(BH_COLL), yen(BH.rate)) + '</i><b>' + yen(BH_REV) + '</b></div>' : '');
  };
  S.push({
    level: 'core', id: 'billing-models', title: 'タイムチャージと固定報酬', pillar: 'ビジネス', file: 'billing.md',
    tag: '法律事務所は<b>時間</b>か<b>固定価格</b>を売ります。その選択で、仕事が速くなったときに誰が得をするかが決まります。',
    code: bh.code,
    html:
      I('lgt1-b-form', 20, 24, hd('法律事務所の稼ぎ方') + '<div class="lgt1-formula">' + '売上' + ' = <b>' + '請求時間' + '</b> × <b>' + '時間単価' + '</b></div>' +
        '<div class="field"><i>' + '青葉法律事務所のアソシエイト単価' + '</i><b>' + yen(BH.rate) + '/h</b></div>', { w: 500, cls: 'card blue hidden' }) +
      I('lgt1-b-util', 20, 150, '', { w: 500, cls: 'card gray hidden' }) +
      I('lgt1-b-pyr', 20, 24, hd('レバレッジ：ピラミッド') +
        '<div class="lgt1-pyr"><span class="chip purple">' + 'パートナー' + '</span></div>' +
        '<div class="lgt1-pyr">' + range(4).map(function () { return '<span class="chip blue">' + 'アソシエイト' + '</span>'; }).join('') + '</div>' +
        '<div class="lgt1-pyr">' + range(2).map(function () { return '<span class="chip gray">' + 'パラリーガル' + '</span>'; }).join('') + '</div>' +
        li(f('アソシエイト 1 人：売上 {0}、コスト {1}（給与 ＋ 事務所費）。', yen(BH_REV), yen(BH.cost))) +
        li(f('1 人あたりの差額 {0} が、パートナーと事務所を支えます。', yen(BH_REV - BH.cost))), { w: 500, cls: 'card purple hidden' }) +
      BM_COL.map(function (c, k) {
        return I('lgt1-b-r' + k, BM_X[k], BM_BASE - bmH(c.rev), '', { w: BM_CW, h: bmH(c.rev), cls: 'lgt1-col ' + c.t + ' hidden' }) +
          I('lgt1-b-c' + k, BM_X[k], BM_BASE - bmH(c.cost), '', { w: BM_CW, h: bmH(c.cost), cls: 'lgt1-cost hidden' }) +
          I('lgt1-b-v' + k, BM_X[k] - 22, BM_BASE - bmH(c.rev) - 24, yen(c.rev), { w: BM_CW + 44, cls: 'lgt1-val hidden' }) +
          I('lgt1-b-l' + k, BM_X[k] - 22, BM_BASE + 8, '<b>' + c.k + '</b><small>' + f('{0} 時間', c.h) + '</small>', { w: BM_CW + 44, cls: 'lgt1-xl hidden' });
      }).join('') +
      I('lgt1-b-ax', 20, BM_BASE, '', { w: 500, h: 2, cls: 'lgt1-axis hidden' }) +
      I('lgt1-b-leg', 20, 24, '<span class="lgt1-sw lgt1-swr"></span>' + '事務所の売上' + ' <span class="lgt1-sw lgt1-swc"></span>' + '弁護士の時間のコスト',
        { w: 500, cls: 'lgt1-legend hidden' }) +
      I('lgt1-b-oth', 20, 24, hd('法務の仕事のその他の価格設定') +
        li('<b>上限付き報酬</b>：時間制だが、合意した上限を超えない。') +
        li('<b>成功報酬</b>：ルールが許す範囲で、報酬の一部が結果に連動する。') +
        li('<b>サブスクリプション</b>：決まったサービスに定額の月額料金。') +
        li('<b>顧問契約</b>：日本では継続的な相談のための月額の顧問料が一般的で、特に中小企業に多く見られます。'), { w: 500, cls: 'card green hidden' }) +
      I('lgt1-b-side', 540, 20, '', { w: 240, cls: 'card gray lgt1-side hidden' }) +
      moral('lgt1-b-moral', 0, 400, 800, '効率化の利益を誰が得るかは料金モデルで決まる'),
    steps: [
      { line: bh.at('h1', 'l1'), say: f('法律事務所が主に売るのは<b>時間</b>です：売上 ＝ 請求時間 × 時間単価。青葉法律事務所のアソシエイトは 1 時間 {0} を請求します。', yen(BH.rate)), run: function (a) {
        side(a, 'lgt1-b-side', 'タイムチャージ', ['弁護士は時間を記録します。単位は 6 分が多いです。', '単価は経験年数で決まります。', '依頼者には時間を列挙した請求書が届きます。']);
        a.text('lgt1-b-util', bmUtil(0));
        paint(a, BM_ALL, 'lgt1-b-form lgt1-b-util lgt1-b-side');
      }, wait: 3800 },
      { line: bh.at('l2'), say: f('<b>稼働率</b>：稼働可能な {0} 時間のうち請求可能は {1} 時間、{2}%。残りは研修、事務、顧客獲得です。', num(BH.avail), num(BH.bill), BH_UTIL), run: function (a) {
        side(a, 'lgt1-b-side', '稼働率', ['請求可能時間 ÷ 稼働可能時間。', '事務所は弁護士ごとに年間の時間目標を決めます。', '請求できない仕事も大切ですが、直接の売上にはなりません。']);
        a.text('lgt1-b-util', bmUtil(1));
        paint(a, BM_ALL, 'lgt1-b-form lgt1-b-util lgt1-b-side');
      }, wait: 3800 },
      { line: bh.at('l3'), say: f('<b>回収率</b>：依頼者が一部の時間に異議を唱えるため、回収できるのは {0}% だけ。売上はアソシエイト 1 人あたり <b>{1}</b> です。', BH.realPct, yen(BH_REV)), run: function (a) {
        side(a, 'lgt1-b-side', '回収率', ['回収額 ÷ 請求額。', '依頼者が「時間が多すぎる」と言うと減額になります。', '社内法務は請求書を 1 行ずつ確認します。']);
        a.text('lgt1-b-util', bmUtil(2));
        paint(a, BM_ALL, 'lgt1-b-form lgt1-b-util lgt1-b-side');
      }, wait: 4000 },
      { line: bh.at('h2', 'l4', 'l5'), say: '<b>レバレッジ</b>：パートナー 1 人が数人のアソシエイトと働きます。彼らの時間はコスト以上を稼ぎ、その差がパートナーを支えます。', run: function (a) {
        side(a, 'lgt1-b-side', 'ピラミッドの理由', [f('アソシエイト 1 人あたりの売上：{0}。', yen(BH_REV)), f('アソシエイト 1 人あたりのコスト：{0}。', yen(BH.cost)), 'パートナー 1 人あたりのアソシエイトが多いほど、時間が続く限り利益が増えます。']);
        paint(a, BM_ALL, 'lgt1-b-pyr lgt1-b-side');
      }, wait: 4000 },
      { line: bh.at('h3', 'l6'), say: f('1 つの案件：供給契約のレビューに {0} 時間かかります。時間制なら <b>{1}</b>。超過すれば依頼者の負担が増えます。', BM.hours, yen(BM_COL[0].rev)), run: function (a) {
        side(a, 'lgt1-b-side', '時間制の請求', [f('{0} h × {1} = {2}.', BM.hours, yen(BH.rate), yen(BM_COL[0].rev)), f('事務所のコスト：{0} 時間 × {1} ＝ {2}。', BM.hours, yen(BH_CPH), yen(BM_COL[0].cost)), '依頼者は最終的な価格を前もって知ることができません。']);
        bmCost(a, 1, BM_COL[1].cost);
        paint(a, BM_ALL, bmCols([0]) + ' lgt1-b-ax lgt1-b-leg lgt1-b-side');
      }, wait: 4000 },
      { line: bh.at('l7'), say: f('<b>固定報酬</b> {0}：依頼者は価格がわかります。仕事が {1} 時間かかれば、超過分のコストは事務所が負います。', yen(BM.fee), BM.over), run: function (a) {
        side(a, 'lgt1-b-side', '固定報酬', [f('計画：{0} 時間、コスト {1}、利益 {2}。', BM.hours, yen(BM_COL[1].cost), yen(BM_COL[1].mar)), f('{0} 時間に超過：コスト {1}、利益はわずか {2}。', BM.over, yen(BM_OVERCOST), yen(BM_OVERMAR)), '事務所は範囲を決め、正しく見積もる必要があります。']);
        bmCost(a, 1, BM_OVERCOST);
        paint(a, BM_ALL, bmCols([0, 1]) + ' lgt1-b-ax lgt1-b-leg lgt1-b-side');
        a.flash('lgt1-b-c1');
      }, wait: 4200 },
      { line: bh.at('h4', 'l8', 'l9'), say: f('AI の一次チェックで作業は <b>{0} 時間</b>に。時間制の売上は {1} に下がり、固定報酬なら利益は {2} に上がります。', BM.ai, yen(BM_COL[2].rev), yen(BM_COL[3].mar)), run: function (a) {
        side(a, 'lgt1-b-side', 'AI で得をするのは誰？', [f('時間制の利益：{0} → {1}。', yen(BM_COL[0].mar), yen(BM_COL[2].mar)), f('固定報酬の利益：{0} → {1}。', yen(BM_COL[1].mar), yen(BM_COL[3].mar)), '時間制の事務所は速くなると売上が減るため、導入が遅れがちです。']);
        bmCost(a, 1, BM_COL[1].cost);
        paint(a, BM_ALL, bmCols([0, 1, 2, 3]) + ' lgt1-b-ax lgt1-b-leg lgt1-b-side');
        a.flash('lgt1-b-r3');
      }, wait: 4400 },
      { line: bh.at('h5', 'l10', 'l11'), say: '両者の間には<b>上限付き報酬</b>、<b>成功報酬</b>、<b>サブスクリプション</b>があります。日本では月額の<b>顧問契約</b>が一般的です。', run: function (a) {
        side(a, 'lgt1-b-side', '依頼者が求めるもの', ['定型業務には価格の確実さ。', '先の見えない紛争には時間制。', '時間だけでなく価値を示す報告。']);
        paint(a, BM_ALL, 'lgt1-b-oth lgt1-b-side');
      }, wait: 4000 },
      { line: bh.at('h6', 'l12'), say: '<b>料金モデル</b>が、仕事が速くなったときに誰が得をするかを決めます：時間制なら依頼者、固定報酬なら事務所です。', run: function (a) {
        side(a, 'lgt1-b-side', '覚えておこう', ['時間 × 単価 × 稼働率 × 回収率。', '固定報酬はリスクを事務所に移します。', '効率化ツールは固定価格のもとで最も早く元が取れます。']);
        bmCost(a, 1, BM_COL[1].cost);
        paint(a, BM_ALL, bmCols([0, 1, 2, 3]) + ' lgt1-b-ax lgt1-b-leg lgt1-b-side lgt1-b-moral');
      }, wait: 4000 }
    ]
  });

  /* ======================= 3. The legal value chain and the LegalTech map ======================= */
  var vc = notes('legal-value-chain', [
    ['h1', '# 法務のバリューチェーン'],
    ['l1', '- 法務の仕事は取引のライフサイクルに沿う'],
    ['', ''],
    ['h2', '# 助言'],
    ['l2', '- 法令と過去の助言を調べる'],
    ['h3', '# 起案と交渉'],
    ['l3', '- ひな形、条項ライブラリ、修正履歴'],
    ['h4', '# 署名'],
    ['l4', '- 監査証跡付きの電子署名'],
    ['h5', '# 管理'],
    ['l5', '- リポジトリ、義務、コンプライアンス'],
    ['h6', '# 紛争解決'],
    ['l6', '- 案件管理、eディスカバリー'],
    ['', ''],
    ['h7', '# 時間の行き先'],
    ['l7', '- 最大の割合は契約'],
    ['', ''],
    ['h8', '# 重要用語'],
    ['l8', '- 案件、修正履歴、プレイブック、秘匿特権'],
    ['', ''],
    ['h9', '# まとめ'],
    ['l9', '- すべてのツールをチェーンの段階に当てはめる']
  ]);
  /* [stage, tools, tone] */
  var VC = [
    ['助言', '法律情報データベース', 'purple'],
    ['起案', 'ひな形 · 条項ライブラリ', 'blue'],
    ['交渉', '修正履歴 · CLM ワークフロー', 'blue'],
    ['署名', '電子署名', 'green'],
    ['管理', 'リポジトリ · 義務', 'amber'],
    ['紛争解決', '案件 · eディスカバリー', 'red']
  ];
  /* an in-house lawyer's 40-hour week */
  var VC_WEEK = [['契約', 18, 'blue'], ['相談', 8, 'purple'], ['コンプライアンス', 6, 'amber'], ['紛争', 4, 'red'], ['事務', 4, 'gray']];
  var VC_WT = sum(VC_WEEK.map(function (w) { return w[1]; }));
  var VC_CPCT = Math.round(100 * VC_WEEK[0][1] / VC_WT);
  if (VC.length !== 6 || VC_WT !== 40 || VC_CPCT !== 45) throw new Error('legal-value-chain: data');
  /* snake layout: row 1 left to right (0-2), row 2 right to left (3-5) */
  var VC_POS = [[20, 30], [190, 30], [360, 30], [360, 150], [190, 150], [20, 150]], VC_NW = 150, VC_NH = 76;
  var VC_N = ids('lgt1-c-n', 6), VC_WI = ids('lgt1-c-w', 5);
  var VC_WD = ['M 170 68 L 188 68', 'M 340 68 L 358 68', 'M 435 106 L 435 148', 'M 360 188 L 342 188', 'M 190 188 L 172 188'];
  var VC_ALL = VC_N.concat(['lgt1-c-det', 'lgt1-c-week', 'lgt1-c-terms', 'lgt1-c-side', 'lgt1-c-moral']);
  var vcNodes = function (a, showTools, on) {
    VC.forEach(function (s, k) { a.text('lgt1-c-n' + k, '<b>' + (k + 1) + ' · ' + s[0] + '</b>' + (showTools ? '<small>' + s[1] + '</small>' : '')); });
    mark(a, VC_N, on.map(function (k) { return 'lgt1-c-n' + k; }), 'lgt1-on');
    mark(a, VC_N, on.length ? VC_N.filter(function (n, k) { return on.indexOf(k) < 0; }) : [], 'lgt1-dim');
  };
  var vcDet = function (a, title, items, t) { a.text('lgt1-c-det', hd(title) + items.map(li).join('')); tone(a, 'lgt1-c-det', t); };
  var vcWeek = function () {
    return hd(f('社内弁護士の 1 週間 · {0} 時間', VC_WT)) + '<div class="lgt1-stack">' + VC_WEEK.map(function (w) {
      return '<span class="' + w[2] + '" style="width:' + Math.round(w[1] * 11.5) + 'px">' + w[1] + 'h</span>';
    }).join('') + '</div><div class="lgt1-keys">' + VC_WEEK.map(function (w) { return '<em class="' + w[2] + '">' + w[0] + '</em>'; }).join('') + '</div>';
  };
  S.push({
    level: 'core', id: 'legal-value-chain', title: '法務のバリューチェーンと LegalTech マップ', pillar: 'バリューチェーン', file: 'value-chain.md',
    tag: '法務の仕事は<b>助言</b>から<b>紛争</b>まで取引に沿って進み、各 LegalTech ツールはそのチェーンの 1 つの段階を支えます。',
    code: vc.code,
    html: svg(VC_WD.map(function (d, k) { return wire('lgt1-c-w' + k, d, {}); }).join('')) +
      VC.map(function (s, k) { return I('lgt1-c-n' + k, VC_POS[k][0], VC_POS[k][1], '', { w: VC_NW, h: VC_NH, cls: 'lgt1-node ' + s[2] + ' hidden' }); }).join('') +
      I('lgt1-c-det', 20, 252, '', { w: 500, cls: 'card gray hidden' }) +
      I('lgt1-c-week', 20, 252, vcWeek(), { w: 500, cls: 'card blue hidden' }) +
      I('lgt1-c-terms', 20, 24, hd('よく聞く言葉') +
        li('<b>案件（マター）</b>：弁護士が扱う 1 つの事件、取引、プロジェクト。作業と請求は案件ごとに整理します。') +
        li('<b>修正履歴（レッドライン）</b>：相手方の変更を書き込みで示した案文。') +
        li('<b>プレイブック</b>：条項ごとのチームのルール。何を受け入れ、何を断るか。') +
        li('<b>秘匿特権</b>：弁護士と依頼者の間の助言を開示から守る保護。日本の保護は英米法の国より狭いです。') +
        li('<b>カウンセル</b>：弁護士のこと。外部カウンセル ＝ 法律事務所。'), { w: 500, cls: 'card purple hidden' }) +
      I('lgt1-c-side', 540, 20, '', { w: 240, cls: 'card gray lgt1-side hidden' }) +
      moral('lgt1-c-moral', 0, 400, 800, 'すべてのツールをチェーンの段階に当てはめる'),
    steps: [
      { line: vc.at('h1', 'l1'), say: '法務の仕事は取引のライフサイクルに沿った<b>6 つの段階</b>で進みます：助言、起案、交渉、署名、管理、そして時に紛争解決です。', run: function (a) {
        vcNodes(a, false, []);
        vcDet(a, '例：キツネ食品が新しい仕入先から買う', ['この仕入先と取引してよいか？ → <b>助言</b>', '契約を書いて合意する → <b>起案、交渉、署名</b>', '納品、価格、更新 → <b>管理</b>。納品遅れ → <b>紛争</b>になることも'], 'gray');
        side(a, 'lgt1-c-side', 'バリューチェーン', ['各段階が、ビジネスの必要を守られた取引に変えます。', 'ほとんどの取引は段階 6 に至りません。', 'ツールは段階ごとに売られています。']);
        paint(a, VC_ALL, VC_N.join(' ') + ' lgt1-c-det lgt1-c-side'); wires(a, VC_WI, VC_WI.join(' '));
      }, wait: 4000 },
      { line: vc.at('h2', 'l2'), say: '<b>助言</b>：弁護士は法令、判例、過去の社内の助言を調べます。ツール：法律情報データベースとナレッジベース。', run: function (a) {
        vcNodes(a, false, [0]);
        vcDet(a, '1 · 助言', ['法律情報データベース：法令、判例、解説。', '社内ナレッジベース：「前回はどう助言した？」', 'AI リサーチアシスタント：新しく、出典の明示が必須です。'], 'purple');
        side(a, 'lgt1-c-side', '買い手', ['リサーチツールの最大の買い手は法律事務所です。', '社内法務も買います。']);
        paint(a, VC_ALL, VC_N.join(' ') + ' lgt1-c-det lgt1-c-side'); wires(a, VC_WI, VC_WI.join(' '));
      }, wait: 3800 },
      { line: vc.at('h3', 'l3'), say: '<b>起案と交渉</b>：ひな形から始め、承認済みの条項を選び、相手方と<b>修正履歴</b>をやり取りします。', run: function (a) {
        vcNodes(a, false, [1, 2]);
        vcDet(a, '2–3 · 起案と交渉', ['承認済み文言の<b>ひな形</b>と<b>条項ライブラリ</b>。', '<b>修正履歴</b>：双方が案文に変更を書き込みます。', '<b>CLM ワークフロー</b>が版、コメント、承認を追跡します。'], 'blue');
        side(a, 'lgt1-c-side', 'いちばん忙しい段階', ['社内法務の時間の大半はここに使われます。', '小さな契約（NDA）は同じ論点を繰り返します。', 'その繰り返しこそ、自動化が効く理由です。']);
        paint(a, VC_ALL, VC_N.join(' ') + ' lgt1-c-det lgt1-c-side'); wires(a, VC_WI, VC_WI.join(' '));
      }, wait: 4000 },
      { line: vc.at('h4', 'l4'), say: '<b>署名</b>：<b>電子署名</b>サービスが最終版を送り、誰がいつ署名したかを記録し、改ざんできないよう封印します。', run: function (a) {
        vcNodes(a, false, [3]);
        vcDet(a, '4 · 署名', ['送付 → 署名者の確認 → 署名 → ファイルの封印。', '<b>監査証跡</b>がすべての出来事を時刻付きで記録します。', '日本では多くの契約で会社の印鑑（はんこ）に代わります。'], 'green');
        side(a, 'lgt1-c-side', 'なぜ重要か', ['何日もかかった郵送が数分になります。', '署名済みファイルを後で探しやすくなります。']);
        paint(a, VC_ALL, VC_N.join(' ') + ' lgt1-c-det lgt1-c-side'); wires(a, VC_WI, VC_WI.join(' '));
      }, wait: 3800 },
      { line: vc.at('h5', 'l5'), say: '<b>管理</b>：署名済みの契約を保管し、<b>義務</b>と更新日を追跡し、会社のコンプライアンスを保ちます。', run: function (a) {
        vcNodes(a, false, [4]);
        vcDet(a, '5 · 管理', ['<b>リポジトリ</b>：署名済み契約を検索できる 1 つの保管場所。', '<b>義務</b>：期限どおりに納品、支払、報告、更新、終了する。', '<b>コンプライアンス</b>ツール：規程、研修、誓約。'], 'amber');
        side(a, 'lgt1-c-side', '忘れられがち', ['署名して保管しただけの契約も会社を拘束し続けます。', '更新日を逃すと 1 年分の料金がかかることもあります。']);
        paint(a, VC_ALL, VC_N.join(' ') + ' lgt1-c-det lgt1-c-side'); wires(a, VC_WI, VC_WI.join(' '));
      }, wait: 3800 },
      { line: vc.at('h6', 'l6'), say: '<b>紛争解決</b>：各事件を予算と期限のある<b>案件</b>として管理し、<b>eディスカバリー</b>ツールで証拠を集めてレビューします。', run: function (a) {
        vcNodes(a, false, [5]);
        vcDet(a, '6 · 紛争解決', ['<b>案件管理</b>：当事者、期限、文書、予算。', '<b>電子請求（e-billing）</b>：法律事務所の請求書を予算と照合。', '<b>eディスカバリー</b>：大量のデータから関連する証拠を探す。'], 'red');
        side(a, 'lgt1-c-side', 'まれだが高くつく', ['案件は少ないが、外部弁護士予算の大半を使います。', '上流の良い契約は、紛争を減らします。']);
        paint(a, VC_ALL, VC_N.join(' ') + ' lgt1-c-det lgt1-c-side'); wires(a, VC_WI, VC_WI.join(' '));
      }, wait: 4000 },
      { line: vc.at('h7', 'l7'), say: f('社内弁護士の 1 週間はどこに使われる？<b>契約が {1} 時間のうち {0} 時間（{2}%）</b>を占めるので、契約ツールが最大のカテゴリーです。', VC_WEEK[0][1], VC_WT, VC_CPCT), run: function (a) {
        vcNodes(a, true, [1, 2, 3, 4]);
        side(a, 'lgt1-c-side', '時間を追う', ['段階 2〜5 のツールは <b>CLM</b>（契約ライフサイクル管理）と呼ばれます。', '次のレベルで CLM を詳しく見ます。']);
        paint(a, VC_ALL, VC_N.join(' ') + ' lgt1-c-week lgt1-c-side'); wires(a, VC_WI, VC_WI.join(' '));
      }, wait: 4200 },
      { line: vc.at('h8', 'l8'), say: '毎日聞く 4 つの言葉：<b>案件</b>、<b>修正履歴</b>、<b>プレイブック</b>、<b>秘匿特権</b>。', run: function (a) {
        side(a, 'lgt1-c-side', 'ヒント', ['何かを保存する前に「どの案件？」と聞きます。', '法務の IT 設計はすべて、案件と契約から始まります。']);
        paint(a, VC_ALL, 'lgt1-c-terms lgt1-c-side'); wires(a, VC_WI, '');
      }, wait: 4000 },
      { line: vc.at('h9', 'l9'), say: 'LegalTech 製品に出会ったら、<b>チェーンのどの段階</b>を支えるのか、今その段階を誰がやっているのかを問います。', run: function (a) {
        vcNodes(a, true, []);
        side(a, 'lgt1-c-side', '覚えておこう', ['助言 → 起案 → 交渉 → 署名 → 管理 → 解決。', '最も時間を使うのは契約。', '1 つのツール、1 つの段階、1 つの買い手。']);
        paint(a, VC_ALL, VC_N.join(' ') + ' lgt1-c-week lgt1-c-side lgt1-c-moral'); wires(a, VC_WI, VC_WI.join(' '));
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'legal-buyers': {
      facts: [
        ['社内の法務部', '企業に雇われた弁護士や法務スタッフ。日本では法務部'],
        ['外部弁護士', '特定の案件のために企業が依頼する法律事務所'],
        ['案件', '1 つの事件、取引、プロジェクト。作業、文書、請求は案件ごとに整理する'],
        ['法務支出', '人件費 ＋ 外部弁護士費用 ＋ ツール。外部弁護士費用が最も読みにくい'],
        ['リーガルオペレーション', '法務を事業として運営するチームや役割：予算、ベンダー、ツール、データ']
      ],
      pitfalls: [
        'LegalTech の買い手は必ず弁護士だと思い込む：多くの企業ではリーガルオペレーションや IT がツールを選びます。',
        'お金ではなく案件数を数える：外部弁護士の数件で予算の半分になることもあります。',
        '事業部門を忘れる：依頼を出すのは彼らなので、受付窓口を使えなければなりません。'
      ],
      uses: [
        'LegalTech 市場の規模を見積もる：社内法務と法律事務所を別々に数える。',
        '法務部の年次予算レビュー：人件費、外部弁護士費用、ツールの比較。',
        '依頼を社内弁護士か事務所に振り分ける受付ポータルの設計。'
      ],
      interview: [
        { q: '法務サービスの主な買い手は誰で、どう違いますか？', a: '日々の仕事の大半をこなす社内法務部を通じた企業と、専門的な仕事や繁忙時の仕事を時間制か固定報酬で売る法律事務所です。社内法務は統制とスピードを、事務所は規模を伴う専門性を求めます。' },
        { q: '外部弁護士費用が予算の半分なのに、法務部がツールを欲しがるのはなぜ？', a: 'ツールがあればチームが自分でこなせる仕事が増え、外に出す案件が減ります。事務所の請求を管理するデータも得られます。小さなツール予算で、大きな外部弁護士費用を削れます。' }
      ]
    },
    'billing-models': {
      facts: [
        ['タイムチャージ（請求可能時間）', '案件ごとに記録し、弁護士の時間単価で請求する時間'],
        ['稼働率', '請求可能時間 ÷ 稼働可能時間'],
        ['回収率', '回収額 ÷ 標準単価での請求額'],
        ['レバレッジ', 'パートナー 1 人あたりのアソシエイト数。時間が続く限り、多いほどパートナー 1 人あたりの利益が増える'],
        ['固定報酬', '決まった範囲に 1 つの価格。超過のリスクは事務所が負う'],
        ['顧問契約', '継続的な法律相談のための月額報酬。日本で一般的']
      ],
      pitfalls: [
        'AI はどこでも歓迎されると考える：時間制では、価格を変えない限り事務所の売上を減らします。',
        '範囲を決めずに固定報酬を設定する：交渉が 1 往復増えるたびにただ働きになります。',
        '稼働率だけを見る：稼働率が高くても回収率が低ければ、依頼者が請求を拒んでいるということです。'
      ],
      uses: [
        '繰り返しのサービス（NDA レビュー、標準的な賃貸借契約）を固定報酬にする法律事務所。',
        '依頼先の事務所群と上限付き報酬を交渉する社内法務。',
        '時間制の事務所と固定報酬の事務所に、価値を別々に説明する LegalTech ベンダー。'
      ],
      interview: [
        { q: '時間制で請求する法律事務所にとって、効率化が痛手になりうるのはなぜ？', a: '売上は時間 × 単価です。ツールで時間が半分になれば売上も半分になり、節約分は依頼者のものになります。固定報酬なら節約分は事務所の利益になるので、ツールを導入する理由があります。' },
        { q: '回収率とは何で、なぜ重要ですか？', a: '請求した額のうち実際に回収できた割合です。回収率が低いのは依頼者が時間に異議を唱えているからで、稼働率だけでは見えない価格設定や範囲設定の問題を示します。' }
      ]
    },
    'legal-value-chain': {
      facts: [
        ['法務のバリューチェーン', '助言 → 起案 → 交渉 → 署名 → 管理 → 紛争解決'],
        ['CLM', '契約ライフサイクル管理：起案から管理までの段階のツール'],
        ['修正履歴（レッドライン）', '変更を書き込みで示した案文。書き込む作業そのものも指す'],
        ['プレイブック', '条項ごとのルール：望ましい立場、代替案、断るもの'],
        ['eディスカバリー', '紛争のために電子証拠を探し、保全し、レビューすること'],
        ['秘匿特権', '弁護士と依頼者の間のやり取りを開示から守る保護。範囲は国によって違う']
      ],
      pitfalls: [
        '1 つの段階のツールを買い、チェーン全体が直ると期待する。',
        '段階 5 を無視する：義務を管理していない署名済み契約もリスクを生みます。',
        '英米法の秘匿特権のルールが日本でも通用すると思い込む。日本の保護はより狭いです。'
      ],
      uses: [
        '法務チームの今のツールをチェーンに当てはめ、抜けを見つける。',
        'LegalTech 製品の位置づけ：どの段階、どの買い手、どの時間を節約するか。',
        'ロードマップを作る：時間が多い所（契約）から始めて広げる。'
      ],
      interview: [
        { q: '法務のバリューチェーンを説明し、段階ごとにツールを 1 つ挙げてください。', a: '助言（法律情報データベース）、起案（ひな形、条項ライブラリ）、交渉（修正履歴、CLM ワークフロー）、署名（電子署名）、管理（契約リポジトリ、義務管理、コンプライアンスツール）、紛争解決（案件管理、eディスカバリー）。' },
        { q: '社内法務にとって CLM が最大の LegalTech カテゴリーなのはなぜ？', a: '契約が社内法務の時間の最大の割合を占め、仕事が繰り返されるため、ひな形、ワークフロー、自動化で最も時間を節約できるからです。' }
      ]
    }
  });
})();
