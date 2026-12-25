/* Healthcare & Hospitals track — Intermediate lessons (level 'mid'): the electronic record with orders and
 * results, HL7 v2 and FHIR with a sample integration architecture, and hospital KPIs (occupancy, length of
 * stay, waiting times).
 * Stage is 800 x 450 px. NOTES panel; each step finds its note lines by their full text (finder throws if missing).
 * Every step paints its full end state (paint/wires/mark), so a deep link lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * People, companies and figures are fictional examples. General education, not medical or legal advice.
 * CSS: intermediate.css (every class and id prefixed thealthcare-m-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'thealthcare-m-';
  var TONES = 'gray blue green red amber purple';
  var $ = function (k) { return P + k; };
  var $$ = function (ks) { return ks.map($).join(' '); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var keys = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  /* f('Beds {0} of {1}', 276, 300): whole sentences stay one string for translation */
  var f = function (s) { var args = arguments; return s.replace(/\{(\d+)\}/g, function (m, i) { return args[+i + 1]; }); };
  var yen = function (n) { return '¥' + n.toLocaleString('en-US'); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h, c) { return '<div class="' + P + 'li' + (c ? ' ' + P + c : '') + '">' + h + '</div>'; };
  var tone = function (a, k, t) { a.rm($(k), TONES); if (t) a.add($(k), t); };
  var finder = function (name, lines) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = lines.indexOf(arguments[k]);
        if (hit < 0) throw new Error('healthcare ' + name + ': note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };
  var paint = function (a, all, on) {
    var off = all.filter(function (k) { return on.indexOf(k) < 0; });
    if (off.length) a.hide($$(off));
    if (on.length) a.show($$(on));
  };
  var wires = function (a, all, on) { all.forEach(function (k) { if (on.indexOf(k) >= 0) a.draw($(k)); else a.rm($(k), 'drawn'); }); };
  var mark = function (a, all, on, c) { all.forEach(function (k) { if (on.indexOf(k) >= 0) a.add($(k), P + c); else a.rm($(k), P + c); }); };
  var side = function (k) { return I($(k), 470, 40, '', { w: 310, cls: 'card gray ' + P + 'side hidden' }); };
  var moral = function (k, text) { return I($(k), 20, 396, '<span>' + text + '</span>', { w: 760, cls: 'moral ' + P + 'moral hidden' }); };

  var S = [];

  /* ======================= 1. The electronic record, orders and results ======================= */
  var erCode = [
    '# EMRとEHR',
    '- EMR：1つの病院の電子記録',
    '- EHR：医療の場をまたいで共有される記録',
    '- 日本では：電子カルテ',
    '',
    '# 記録に含まれるもの',
    '- 患者ID（MRN）、アレルギー、病名、薬',
    '- 記録、オーダー、結果、バイタルサイン',
    '',
    '# オーダー：CPOE（オーダリング）',
    '- 医師がシステムにオーダーを入力する',
    '- システムが用量、アレルギー、重複をチェックする',
    '',
    '# オーダーから結果までのループ',
    'オーダー → 採取 → 受付 → 結果 → 確認',
    '',
    '# 検査の所要時間（架空の5件）',
    '- 中央値62分。最も遅いのは採取',
    '',
    '# パニック値',
    '- 危険な結果はすぐ医師に電話する',
    '- 未確認の結果は安全上のリスク',
    '',
    '# まとめ',
    '1人の患者に1つの記録：すべてのオーダーはループを閉じる'
  ];
  var erAt = finder('hc-ehr-orders', erCode);
  /* the record: [section, example, tone] */
  var ER_REC = [['患者ID（MRN）', 'P0012345', 'blue'], ['アレルギー', 'ペニシリン', 'red'], ['病名', '高血圧', 'amber'],
    ['薬剤', 'アムロジピン 5 mg', 'purple'], ['診療記録', '医師、看護', 'gray'], ['オーダー', '検査、画像、薬', 'green'],
    ['検査結果', '検査値、報告書', 'green'], ['バイタルサイン', '血圧、脈拍、体温', 'gray']];
  /* the loop: [state, who/where, tone] */
  var ER_LOOP = [['オーダー', '医師 · CPOE', 'blue'], ['採取', '看護師 · バーコードラベル', 'amber'], ['受付', '検査室 · LIS', 'purple'],
    ['結果', '分析装置 → LIS → カルテ', 'green'], ['確認', '医師が読む', 'gray']];
  /* 5 urgent potassium tests: minutes to [collect, transport & receive, analyse] */
  var ER_TAT = [[30, 10, 22], [24, 8, 20], [45, 12, 21], [28, 9, 22], [35, 11, 23]];
  var median = function (arr) { var s = arr.slice().sort(function (x, y) { return x - y; }); return s[(s.length - 1) / 2]; };
  var ER_TOT = ER_TAT.map(sum), ER_MED = median(ER_TOT);
  var ER_STEPMED = range(3).map(function (j) { return median(ER_TAT.map(function (o) { return o[j]; })); });
  var ER_K = 6.8, ER_LIMIT = 6.0, ER_PER_DAY = 1240, ER_UNREAD = 3;
  if (ER_MED !== 62 || ER_STEPMED.join(',') !== '30,10,22' || Math.max.apply(null, ER_STEPMED) !== ER_STEPMED[0] || !(ER_K > ER_LIMIT) ||
    ER_REC.length !== 8 || ER_LOOP.length !== 5) throw new Error('hc-ehr-orders: data');
  var ER_TONE = ['amber', 'blue', 'purple'], ER_PX = 4;
  var ER_ROWS = keys('rc', 8), ER_L = keys('l', 5), ER_LW = keys('lw', 4);
  var ER_TATI = ['tath', 'tatl', 'tatt'].concat(keys('o', 5), keys('oa', 5), keys('ob', 5), keys('oc', 5), keys('ot', 5));
  var ER_ALL = ER_ROWS.concat(ER_L, ER_TATI, ['rech', 'emr', 'ehr', 'ord', 'crit', 'un', 'side', 'moral']);
  var erLoop = function (a, tones) { ER_LOOP.forEach(function (s, k) { tone(a, 'l' + k, tones[k] || s[2]); }); };
  S.push({
    level: 'mid', id: 'hc-ehr-orders', title: '電子カルテ、オーダーと結果', pillar: 'システム', file: 'record.md',
    tag: '患者1人に記録は1つ。すべての<b>オーダー</b>はループを閉じなければなりません：オーダー、採取、結果、そして<b>確認</b>。',
    code: erCode.join('\n'),
    html: svg(range(4).map(function (k) { return wire($('lw' + k), 'M 340 ' + (108 + k * 62) + ' L 340 ' + (124 + k * 62), {}); }).join('')) +
      I($('emr'), 20, 40, hd('EMR · 1つの病院') + li('青空総合病院の自院の記録：病棟、外来、検査、薬剤。') +
        li('1つの組織の<b>中</b>の診療のためのもの。'), { w: 420, cls: 'card blue hidden' }) +
      I($('ehr'), 20, 210, hd('EHR · 医療の場をまたいで共有') + li('同じ患者のデータを病院、地域の診療所、薬局、患者本人が見る。') +
        li('異なるシステムがデータを交換できるよう<b>標準</b>が必要。'), { w: 420, cls: 'card green hidden' }) +
      I($('rech'), 20, 34, '森 健 · 電子カルテ', { w: 200, cls: P + 'cap hidden' }) +
      ER_REC.map(function (r, k) {
        return I($('rc' + k), 20, 62 + k * 40, r[0] + '<small>' + r[1] + '</small>', { w: 200, h: 34, cls: P + 'row ' + r[2] + ' hidden' });
      }).join('') +
      I($('ord'), 240, 62, hd('新しいオーダー · 佐藤医師') + li('カリウム＋クレアチニン · 至急') + li('✓ 用量 · ✓ アレルギー', 'ok') +
        li('⚠ 重複：2時間前に同じ検査', 'warn'), { w: 200, cls: 'card blue ' + P + 'side hidden' }) +
      ER_LOOP.map(function (s, k) {
        return I($('l' + k), 240, 62 + k * 62, '<b>' + (k + 1) + ' · ' + s[0] + '</b><small>' + s[1] + '</small>', { w: 200, h: 46, cls: P + 'node ' + s[2] + ' hidden' });
      }).join('') +
      I($('tath'), 20, 44, '至急のカリウム検査5件 · ステップごとの分', { w: 420, cls: P + 'cap hidden' }) +
      ER_TAT.map(function (o, k) {
        var y = 80 + k * 44, x = 66;
        var segs = o.map(function (m, j) {
          var w = Math.round(m * ER_PX), h = I($(['oa', 'ob', 'oc'][j] + k), x, y, '<b>' + m + '</b>', { w: w, h: 32, cls: P + 'seg ' + ER_TONE[j] + ' hidden' });
          x += w; return h;
        }).join('');
        return I($('o' + k), 20, y, 'O' + (k + 1), { w: 38, h: 32, cls: P + 'blab hidden' }) + segs +
          I($('ot' + k), x + 6, y, ER_TOT[k] + '分', { w: 60, h: 32, cls: P + 'blab ' + P + 'tl hidden' });
      }).join('') +
      I($('tatl'), 20, 304, '採取（黄） · 搬送と受付（青） · 分析（紫）', { w: 420, cls: P + 'cap hidden' }) +
      I($('tatt'), 20, 340, f('TAT中央値 {0}分 · ステップの中央値：採取{1} · 受付{2} · 分析{3}', ER_MED, ER_STEPMED[0], ER_STEPMED[1], ER_STEPMED[2]), { w: 420, cls: P + 'tag amber hidden' }) +
      I($('crit'), 20, 62, hd('パニック値') + li(f('カリウム <b>{0}</b> mmol/L', ER_K), 'warn') + li(f('パニック値の基準{0}を超過 → すぐ医師に電話', ER_LIMIT.toFixed(1))) +
        li('電話は記録される：誰が、いつ、復唱。'), { w: 200, cls: 'card red ' + P + 'side hidden' }) +
      I($('un'), 20, 62, hd('未確認の結果') + li(f('1日{0}件の結果', ER_PER_DAY.toLocaleString('en-US'))) + li(f('24時間後も{0}件が未確認', ER_UNREAD), 'warn') +
        li('どれもフォロー漏れにつながりかねません。'), { w: 200, cls: 'card amber ' + P + 'side hidden' }) +
      side('side') +
      moral('moral', '1人の患者に1つの記録 — すべてのオーダーがループを閉じる'),
    steps: [
      { line: erAt('# EMRとEHR', '- EMR：1つの病院の電子記録', '- EHR：医療の場をまたいで共有される記録', '- 日本では：電子カルテ'), say: '<b>EMR</b>は1つの病院の電子記録、<b>EHR</b>は病院・診療所・薬局をまたいで患者についていく記録です。', run: function (a) {
        a.text($('side'), hd('よく混同される2つの言葉') + li('どちらも「EHR」と呼ぶ人が多いです。') + li('日本では病院のシステムは<b>電子カルテ</b>と呼ばれます。') +
          li('組織間の共有はまだ新しく、標準が必要です（次のレッスン）。'));
        paint(a, ER_ALL, ['emr', 'ehr', 'side']); wires(a, ER_LW, []);
        a.send($('emr'), $('ehr'), 'サマリー');
      }, wait: 3800 },
      { line: erAt('# 記録に含まれるもの', '- 患者ID（MRN）、アレルギー、病名、薬'), say: 'すべては1つの<b>患者ID</b>（MRN、カルテ番号）にぶら下がります。次に安全の基本：アレルギー、病名、薬。', run: function (a) {
        a.text($('side'), hd('1人の患者に1つのID') + li('<b>重複</b>した記録は経過を分断します：片方にあるアレルギーがもう片方にはありません。') +
          li('受付の職員は新しいIDを作る前に検索します。'));
        paint(a, ER_ALL, ER_ROWS.slice(0, 4).concat(['rech', 'side'])); wires(a, ER_LW, []);
        a.flash($('rc1'));
      }, wait: 3800 },
      { line: erAt('- 記録、オーダー、結果、バイタルサイン'), say: '次に日々の流れ：<b>記録</b>、<b>オーダー</b>、<b>結果</b>、バイタルサイン — 医師、看護師、薬剤師、検査室が書き込みます。', run: function (a) {
        a.text($('side'), hd('構造化データか自由記述か') + li('<b>構造化</b>データ（コード、数値）はチェック、グラフ化、共有ができます。') +
          li('<b>自由記述</b>の記録は考えの筋道を伝えますが、システムでは扱いにくいです。'));
        paint(a, ER_ALL, ER_ROWS.concat(['rech', 'side'])); wires(a, ER_LW, []);
      }, wait: 3800 },
      { line: erAt('# オーダー：CPOE（オーダリング）', '- 医師がシステムにオーダーを入力する', '- システムが用量、アレルギー、重複をチェックする'), say: '<b>CPOE</b>（オーダーエントリ）では医師がシステムでオーダーし、何かが行われる前にシステムが用量、アレルギー、<b>重複</b>をチェックします。', run: function (a) {
        a.text($('side'), hd('CPOEの理由') + li('手書きの読み間違いがない。') + li('オーダーした瞬間にチェックが走る。') +
          li('警告が多すぎる → 読まずにクリックしてしまう（アラート疲れ）。'));
        paint(a, ER_ALL, ER_ROWS.concat(['rech', 'ord', 'side'])); wires(a, ER_LW, []);
        a.flash($('ord'));
      }, wait: 4000 },
      { line: erAt('# オーダーから結果までのループ', 'オーダー → 採取 → 受付 → 結果 → 確認'), say: 'オーダーは<b>5つの状態</b>を進みます：オーダー、採取、検査室での受付、結果 — そして医師による確認。', run: function (a) {
        a.text($('side'), hd('各状態にタイムスタンプがある') + li('バーコードラベルが検体と患者を結びつけます。') +
          li('検査システム（<b>LIS</b>）が結果をカルテに返します。'));
        erLoop(a, []);
        paint(a, ER_ALL, ER_ROWS.concat(ER_L, ['rech', 'side'])); wires(a, ER_LW, ER_LW);
        range(4).forEach(function (k) { a.later(k * 380, function () { a.send($('l' + k), $('l' + (k + 1)), '▪'); }); });
      }, wait: 4000 },
      { line: erAt('# 検査の所要時間（架空の5件）', '- 中央値62分。最も遅いのは採取'), say: f('タイムスタンプから<b>所要時間</b>（TAT）がわかります：中央値{0}分 — そして最も遅いのは検査室ではなく<b>採取</b>（{1}分）です。', ER_MED, ER_STEPMED[0]), run: function (a) {
        a.text($('side'), hd('合計だけでなくステップを読む') + li('分析装置は毎回約20分です。') +
          li('採取は最もばらつきます：看護師が忙しい、ラベルプリンターが遠い。') + li('最も遅く、最もばらつくステップから直す。'));
        paint(a, ER_ALL, ER_TATI.concat(['side'])); wires(a, ER_LW, []);
        a.flash($$(keys('oa', 5)));
      }, wait: 4200 },
      { line: erAt('# パニック値', '- 危険な結果はすぐ医師に電話する'), say: f('カリウム{0}はパニック値の基準を超えているので、誰かが見るのを待たず、検査室がすぐ<b>医師に電話</b>します。', ER_K), run: function (a) {
        a.text($('side'), hd('画面に頼らない') + li('パニック値は能動的に伝える：電話し、記録し、復唱する。') +
          li('パニック値の基準は病院ごとに定めます。'));
        erLoop(a, { 3: 'red' });
        paint(a, ER_ALL, ER_L.concat(['crit', 'side'])); wires(a, ER_LW, ER_LW);
        a.send($('l3'), $('crit'), '☎');
      }, wait: 4000 },
      { line: erAt('- 未確認の結果は安全上のリスク'), say: f('1日{0}件の結果のうち、{1}件は24時間後も<b>未確認</b>でした。ループが閉じるのは、誰かが結果に基づいて行動したときだけです。', ER_PER_DAY.toLocaleString('en-US'), ER_UNREAD), run: function (a) {
        a.text($('side'), hd('ループを閉じる') + li('医師ごとの未確認結果の受信箱。') + li('未確認が長すぎる結果はエスカレーションする。') +
          li('特に退院後に届く結果。'));
        erLoop(a, { 4: 'amber' });
        paint(a, ER_ALL, ER_L.concat(['un', 'side'])); wires(a, ER_LW, ER_LW);
        a.flash($('l4'));
      }, wait: 4000 },
      { line: erAt('# まとめ', '1人の患者に1つの記録：すべてのオーダーはループを閉じる'), say: '記録は<b>1つのID、1つの経過</b>、オーダーはタイムスタンプつきのループ：病院のシステムはこれを中心に作られています。', run: function (a) {
        a.text($('side'), hd('IT担当者へ') + li('病院のインターフェースの多くは<b>オーダー</b>と<b>結果</b>を運びます。') + li('次へ：システムがそれをどう交換するか（HL7 v2とFHIR）。'));
        erLoop(a, { 4: 'green' });
        paint(a, ER_ALL, ER_ROWS.concat(ER_L, ['rech', 'side', 'moral'])); wires(a, ER_LW, ER_LW);
      }, wait: 4000 }
    ]
  });

  /* ======================= 2. HL7 v2 and FHIR ======================= */
  var hlCode = [
    '# 病院は多くのシステム',
    '- 受付（ADT）、電子カルテ、検査（LIS）、画像（RIS/PACS）',
    '- 薬剤、請求（レセコン）、データウェアハウス、患者アプリ',
    '- 1対1接続：組み合わせごとに専用のインターフェース',
    '- インターフェースエンジンがメッセージを中継する',
    '',
    '# HL7 v2：イベントメッセージ',
    '- 何かが起きる → メッセージが送られる',
    '- ADT^A01 入院 · ADT^A03 退院 · ORU^R01 結果',
    '',
    '# HL7 v2メッセージの中身',
    '- セグメント（行）、フィールドは|、成分は^で区切る',
    '- MSHヘッダー：送信元、宛先、日時、イベント',
    '- PID 患者 · PV1 来院',
    '',
    '# FHIR：Web APIでリソースを扱う',
    '- Patient、Encounter、Observation、ServiceRequest …',
    '- HTTPS上のREST、データはJSON',
    '',
    '# v2かFHIRか？',
    '- v2：病院内のイベント送信、とても一般的',
    '- FHIR：アプリ用と組織間共有のためのAPI',
    '',
    '# 日本（2025年時点）',
    '- SS-MIX2：HL7 v2.5をもとにした標準化ストレージ',
    '- JP Core：日本のFHIR基本プロファイル',
    '- 全国の医療情報共有はFHIRで構築中',
    '',
    '# まとめ',
    '標準があれば、すべてを配線し直さずにシステムを替えられる'
  ];
  var hlAt = finder('hc-hl7-fhir', hlCode);
  /* systems: [name, role, tone, x, y] */
  var HL_SYS = [['ADT', '受付', 'blue', 20, 40], ['電子カルテ', '電子カルテ', 'green', 165, 40], ['LIS', '検査', 'purple', 310, 40],
    ['DWH', 'データウェアハウス', 'gray', 20, 180], ['アプリ', '患者アプリ', 'amber', 310, 180],
    ['RIS/PACS', '画像', 'purple', 20, 320], ['薬剤部', '薬剤', 'red', 165, 320], ['請求', 'レセコン', 'amber', 310, 320]];
  var HL_N = HL_SYS.length, HL_PAIRS = HL_N * (HL_N - 1) / 2;
  var HL_C = HL_SYS.map(function (s) { return [s[3] + 65, s[4] + 26]; }), HL_E = [230, 206];
  var HL_PP = []; range(HL_N).forEach(function (i) { range(HL_N).forEach(function (j) { if (j > i) HL_PP.push([i, j]); }); });
  /* a fictional admit message */
  var HL_MSG = [
    'MSH|^~\\&|ADT|AOZORA|LIS|AOZORA|20250115093000||ADT^A01|MSG0001|P|2.5',
    'PID|1||P0012345^^^AOZORA^MR||MORI^KEN||19670302|M',
    'PV1|1|I|W5^512^1||||D123^SATO^YUKI'
  ];
  var hlF = function (seg, n) {                    /* field n of a segment (MSH counts the | itself as field 1) */
    var parts = HL_MSG[seg].split('|');
    return seg === 0 ? parts[n - 1] : parts[n];
  };
  /* decoded fields: [segment, field number, label, meaning] */
  var HL_DEC = [
    [0, 3, 'MSH-3', '送信システム：ADT（受付）'], [0, 5, 'MSH-5', '受信システム：LIS（検査）'],
    [0, 7, 'MSH-7', '日時：2025-01-15 09:30'], [0, 9, 'MSH-9', 'イベント：ADT^A01 = 入院'], [0, 12, 'MSH-12', 'HL7 バージョン2.5'],
    [1, 3, 'PID-3', '患者ID（MRN）'], [1, 5, 'PID-5', '氏名：姓 ^ 名'], [1, 7, 'PID-7', '生年月日'],
    [2, 2, 'PV1-2', '区分：I = 入院'], [2, 3, 'PV1-3', '病床：病棟 ^ 部屋 ^ ベッド'], [2, 7, 'PV1-7', '主治医']];
  var HL_JSON = ['GET /Patient/P0012345', '{', '  "resourceType": "Patient",', '  "id": "P0012345",', '  "name": [{ "family": "Mori" }],',
    '  "gender": "male",', '  "birthDate": "1967-03-02"', '}'];
  var HL_DOB = hlF(1, 7);
  if (HL_PAIRS !== 28 || hlF(0, 9) !== 'ADT^A01' || hlF(0, 12) !== '2.5' || hlF(1, 3).split('^')[0] !== 'P0012345' ||
    hlF(2, 2) !== 'I' || hlF(2, 7).split('^')[0] !== 'D123' || HL_JSON[6].indexOf(HL_DOB.slice(0, 4) + '-' + HL_DOB.slice(4, 6) + '-' + HL_DOB.slice(6)) < 0 ||
    HL_JSON[0].indexOf(hlF(1, 3).split('^')[0]) < 0) throw new Error('hc-hl7-fhir: data');
  /* message HTML with the fields of `hl` ([seg, n] pairs) highlighted */
  var hlMsg = function (hl) {
    return HL_MSG.map(function (line, seg) {
      var parts = line.split('|');
      return parts.map(function (p, i) {
        var n = seg === 0 ? i + 1 : i;
        var on = hl.some(function (h) { return h[0] === seg && h[1] === n; }) && !(seg === 0 && i === 0);
        return '<i' + (on ? ' class="' + P + 'hl"' : '') + '>' + p.replace(/&/g, '&amp;') + '</i>';
      }).join('|');
    }).join('\n');
  };
  var hlDec = function (from, to) {
    return HL_DEC.slice(from, to).map(function (d) { return li('<b>' + d[2] + '</b> ' + hlF(d[0], d[1]).replace(/&/g, '&amp;') + ' → ' + d[3]); }).join('');
  };
  var HL_NODES = keys('s', HL_N), HL_PPW = keys('pp', HL_PAIRS), HL_HUB = keys('hb', HL_N);
  var HL_W = HL_PPW.concat(HL_HUB);
  var HL_ALL = HL_NODES.concat(['eng', 'msg', 'dec', 'json', 'cv2', 'cfh', 'cnt', 'side', 'moral']);
  var HL_DIAG = HL_NODES.concat(['eng']);
  S.push({
    level: 'mid', id: 'hc-hl7-fhir', title: 'HL7 v2とFHIR：病院のシステムはどう話すか', pillar: '連携', file: 'interfaces.md',
    tag: '病院のシステムは院内では<b>HL7 v2</b>のイベントメッセージを、組織間ではますます<b>FHIR</b>のAPIをやり取りします。',
    code: hlCode.join('\n'),
    html: svg(HL_PP.map(function (p, k) { return wire($('pp' + k), 'M ' + HL_C[p[0]].join(' ') + ' L ' + HL_C[p[1]].join(' '), { marker: 'none' }); }).join('') +
        HL_C.map(function (c, k) { return wire($('hb' + k), 'M ' + c.join(' ') + ' L ' + HL_E.join(' '), { marker: 'none' }); }).join('')) +
      HL_SYS.map(function (s, k) {
        return I($('s' + k), s[3], s[4], '<b>' + s[0] + '</b><small>' + s[1] + '</small>', { w: 130, h: 52, cls: P + 'node ' + s[2] + ' hidden' });
      }).join('') +
      I($('eng'), 165, 180, '<b>連携エンジン</b><small>中継と変換</small>', { w: 130, h: 52, cls: P + 'node ' + P + 'on green hidden' }) +
      I($('msg'), 20, 40, '', { w: 760, cls: 'card gray ' + P + 'msg hidden' }) +
      I($('dec'), 20, 166, '', { w: 760, cls: 'card amber ' + P + 'side ' + P + 'big hidden' }) +
      I($('json'), 470, 40, hd('FHIR · Patientを1件読む') + '<div class="' + P + 'json">' + HL_JSON.join('\n').replace(/"(\w+)":/g, '"<b>$1</b>":') + '</div>', { w: 310, cls: 'card blue hidden' }) +
      I($('cv2'), 20, 40, hd('HL7 v2 · 1980年代後半から') + li('<b>イベント</b>を送る：入院、転棟、オーダー、結果。') +
        li('院内で、インターフェースエンジンを通して。') + li('柔軟なぶん、施設ごとに少しずつ使い方が違う。'), { w: 420, cls: 'card amber hidden' }) +
      I($('cfh'), 20, 220, hd('FHIR · Web API') + li('小さな<b>リソース</b>をHTTPS上でJSONとして読み書き。') +
        li('アプリ、ポータル、組織間の共有に向く。') + li('プロファイル（例：JP Core）が地域のルールを定める。'), { w: 420, cls: 'card blue hidden' }) +
      I($('cnt'), 20, 250, '', { w: 130, cls: P + 'tag red hidden' }) +
      side('side') +
      moral('moral', '標準があれば、すべてを配線し直さずにシステムを替えられる'),
    steps: [
      { line: hlAt('# 病院は多くのシステム', '- 受付（ADT）、電子カルテ、検査（LIS）、画像（RIS/PACS）', '- 薬剤、請求（レセコン）、データウェアハウス、患者アプリ'), say: f('病院は受付から請求まで<b>多くのシステム</b> — ここでは{0}個 — を動かしています。どれも同じ患者、オーダー、結果を必要とします。', HL_N), run: function (a) {
        a.text($('side'), hd('誰が何を必要とするか') + li('<b>ADT</b>（入院・退院・転棟）：誰がどこにいるか。') + li('<b>LIS</b>、<b>RIS/PACS</b>：検査と画像。') +
          li('<b>請求</b>（レセコン）：診療を毎月の請求に変える。') + li('<b>DWH</b>：KPIと研究のためのデータウェアハウス。'));
        paint(a, HL_ALL, HL_NODES.concat(['side'])); wires(a, HL_W, []);
      }, wait: 3800 },
      { line: hlAt('- 1対1接続：組み合わせごとに専用のインターフェース'), say: f('すべてのシステムを互いにつなぐと、{0}個のシステムに<b>{1}本のインターフェース</b>が必要です。どちらかが変わるたびに壊れます。', HL_N, HL_PAIRS), run: function (a) {
        a.text($('side'), hd('1対1接続') + li(f('n × (n − 1) ÷ 2 = {0} × {1} ÷ 2 = <b>{2}</b>', HL_N, HL_N - 1, HL_PAIRS)) +
          li('1つのシステムを替えると多くのインターフェースを作り直すことに。'));
        a.text($('cnt'), f('{0}本の接続', HL_PAIRS));
        paint(a, HL_ALL, HL_NODES.concat(['side', 'cnt'])); wires(a, HL_W, HL_PPW);
      }, wait: 3800 },
      { line: hlAt('- インターフェースエンジンがメッセージを中継する'), say: f('<b>インターフェースエンジン</b>を真ん中に置くと、各システムは1回つなぐだけ：{1}本ではなく{0}本です。', HL_N, HL_PAIRS), run: function (a) {
        a.text($('side'), hd('ハブ・アンド・スポーク') + li('エンジンは各メッセージを必要なシステムへ<b>振り分け</b>ます。') +
          li('システム間でコードや形式を<b>変換</b>します。') + li('システムが止まっている間はメッセージをためておきます。'));
        paint(a, HL_ALL, HL_DIAG.concat(['side'])); wires(a, HL_W, HL_HUB);
      }, wait: 3800 },
      { line: hlAt('# HL7 v2：イベントメッセージ', '- 何かが起きる → メッセージが送られる', '- ADT^A01 入院 · ADT^A03 退院 · ORU^R01 結果'), say: '<b>HL7 v2</b>ではイベントがメッセージを生みます：森さんが入院すると、ADTが必要なすべてのシステムに<b>ADT^A01</b>を送ります。', run: function (a) {
        a.text($('side'), hd('よくあるイベント') + li('<b>ADT^A01</b> 入院 · <b>A02</b> 転棟 · <b>A03</b> 退院') +
          li('オーダーは検査室へ、<b>ORU^R01</b>が結果を返します。') + li('受信側はそれぞれ受信確認（ACK）を返します。'));
        paint(a, HL_ALL, HL_DIAG.concat(['side'])); wires(a, HL_W, HL_HUB);
        a.send($('s0'), $('eng'), 'ADT^A01');
        [1, 2, 6, 7].forEach(function (t, k) { a.later(700 + k * 250, function () { a.send($('eng'), $('s' + t), 'A01'); }); });
      }, wait: 4000 },
      { line: hlAt('# HL7 v2メッセージの中身', '- セグメント（行）、フィールドは|、成分は^で区切る', '- MSHヘッダー：送信元、宛先、日時、イベント'), say: 'メッセージはただのテキストです：1行に1つの<b>セグメント</b>、フィールドは<b>|</b>で区切ります。<b>MSH</b>ヘッダーが送信元、宛先、日時、イベントを示します。', run: function (a) {
        a.text($('msg'), hlMsg(HL_DEC.slice(0, 5).map(function (d) { return [d[0], d[1]]; })));
        a.text($('dec'), hd('MSH · メッセージヘッダー') + hlDec(0, 5));
        paint(a, HL_ALL, ['msg', 'dec']); wires(a, HL_W, []);
      }, wait: 4200 },
      { line: hlAt('- PID 患者 · PV1 来院'), say: '<b>PID</b>は患者（ID、氏名、生年月日）、<b>PV1</b>は来院（入院、5病棟、512号室、1番ベッド、担当医）を運びます。', run: function (a) {
        a.text($('msg'), hlMsg(HL_DEC.slice(5).map(function (d) { return [d[0], d[1]]; })));
        a.text($('dec'), hd('PID = 患者 · PV1 = 来院') + hlDec(5, HL_DEC.length));
        paint(a, HL_ALL, ['msg', 'dec']); wires(a, HL_W, []);
      }, wait: 4200 },
      { line: hlAt('# FHIR：Web APIでリソースを扱う', '- Patient、Encounter、Observation、ServiceRequest …', '- HTTPS上のREST、データはJSON'), say: '<b>FHIR</b>は現代のWeb APIのように動きます：アプリがPatientなどの<b>リソース</b>を求めると、JSONが返ります。', run: function (a) {
        paint(a, HL_ALL, HL_DIAG.concat(['json'])); wires(a, HL_W, HL_HUB);
        a.send($('s4'), $('s1'), 'GET');
        a.later(800, function () { a.send($('s1'), $('s4'), 'JSON'); });
      }, wait: 4000 },
      { line: hlAt('# v2かFHIRか？', '- v2：病院内のイベント送信、とても一般的', '- FHIR：アプリ用と組織間共有のためのAPI'), say: '多くの病院は<b>両方</b>を使います：院内のイベントにはv2、アプリや他組織との共有にはFHIR。', run: function (a) {
        a.text($('side'), hd('どちらか一方ではない') + li('v2のインターフェースは何十年も動き続け、撤去する病院はわずかです。') +
          li('新しいプロジェクトはまず周辺部にFHIR APIを加えます。'));
        paint(a, HL_ALL, ['cv2', 'cfh', 'side']); wires(a, HL_W, []);
      }, wait: 4000 },
      { line: hlAt('# 日本（2025年時点）', '- SS-MIX2：HL7 v2.5をもとにした標準化ストレージ', '- JP Core：日本のFHIR基本プロファイル', '- 全国の医療情報共有はFHIRで構築中'), say: '日本では<b>SS-MIX2</b>がHL7 v2.5ベースの形式でデータを保存し、全国の医療情報共有は日本向けプロファイルを使って<b>FHIR</b>で構築されつつあります。', run: function (a) {
        a.text($('side'), hd('日本の要点') + li('<b>SS-MIX2</b>：多くの病院がすでにこの形式でデータを出力しています。') +
          li('<b>JP Core</b>：日本向けのFHIR基本プロファイル。') + li('国の医療DXの計画では、病院間でサマリーを共有するのにFHIRを使います。'));
        paint(a, HL_ALL, HL_DIAG.concat(['side'])); wires(a, HL_W, HL_HUB);
      }, wait: 4000 },
      { line: hlAt('# まとめ', '標準があれば、すべてを配線し直さずにシステムを替えられる'), say: 'エンジンと<b>標準</b>があれば、病院を配線し直さずに1つのシステムを替えられます。', run: function (a) {
        a.text($('side'), hd('プロジェクトでは') + li('すべてのインターフェースを一覧に：メッセージ種別、方向、件数。') + li('本番前にすべて試験する — いちばん壊れやすいところです。'));
        paint(a, HL_ALL, HL_DIAG.concat(['side', 'moral'])); wires(a, HL_W, HL_HUB);
      }, wait: 4000 }
    ]
  });

  /* ======================= 3. Hospital KPIs ======================= */
  var kpCode = [
    '# なぜKPIか',
    '- 病床、職員、時間が限られた資源',
    '- KPIは日々のデータを管理できる1つの数字に変える',
    '',
    '# 病床稼働率',
    '使用病床日数 ÷（病床数 × 日数）',
    '- 7,830 ÷ (300 × 30) = 87.0%',
    '',
    '# 平均在院日数',
    '在院日数 ÷ 退院数',
    '- 7,830 ÷ 580 = 13.5日',
    '',
    '# 病床と在院日数はつながっている',
    '- 入院中の患者数 = 1日の入院数 × 平均在院日数',
    '- 在院日数が1日短くなると約19床が空く',
    '',
    '# 救急の来院から医師診察までの時間',
    '- 平均ではなく中央値を使う',
    '- 中央値25分。190分の1件が平均を42に引き上げる',
    '',
    '# KPIには目標と責任者が必要',
    '- 稼働率が高すぎると救急の余地がなくなる',
    '',
    '# まとめ',
    '件数だけでなく流れを測る：病床、在院日数、待ち時間'
  ];
  var kpAt = finder('hc-kpis', kpCode);
  var KP_BEDS = 300, KP_DAYS = 30, KP_BEDDAYS = 7830, KP_DIS = 580;
  var KP_CAP = KP_BEDS * KP_DAYS, KP_OCC = (100 * KP_BEDDAYS / KP_CAP).toFixed(1), KP_ALOS = (KP_BEDDAYS / KP_DIS).toFixed(1);
  var KP_ADM = KP_DIS / KP_DAYS, KP_CENSUS = KP_BEDDAYS / KP_DAYS, KP_TARGET = 90, KP_NEED = Math.round(KP_CENSUS / (KP_TARGET / 100));
  var KP_CENSUS2 = KP_ADM * (KP_BEDDAYS / KP_DIS - 1), KP_FREED = Math.round(KP_CENSUS - KP_CENSUS2);
  /* ten sample stays (days) with the same average */
  var KP_STAYS = [3, 5, 7, 8, 10, 12, 14, 18, 21, 37];
  var KP_SAVG = (sum(KP_STAYS) / KP_STAYS.length).toFixed(1);
  /* ER door-to-doctor minutes, 9 patients */
  var KP_ER = [12, 18, 20, 22, 25, 27, 30, 35, 190];
  var KP_MED = KP_ER.slice().sort(function (x, y) { return x - y; })[4], KP_MEAN = Math.round(sum(KP_ER) / KP_ER.length);
  /* targets (fictional): [KPI, value, unit, target text, status tone] */
  var KP_T = [['病床稼働率', KP_OCC + '%', '目標 85〜90%', 'green'], ['平均在院日数', KP_ALOS, '目標 12.0日', 'amber'], ['来院から医師まで', KP_MED + '分', '目標 ≤ 30分（中央値）', 'green']];
  if (KP_OCC !== '87.0' || KP_ALOS !== '13.5' || KP_CENSUS !== 261 || KP_NEED !== 290 || KP_FREED !== 19 || Math.round(KP_CENSUS2) !== 242 ||
    KP_SAVG !== KP_ALOS || KP_MED !== 25 || KP_MEAN !== 42 || Math.max.apply(null, KP_ER) !== 190) throw new Error('hc-kpis: data');
  var KP_TILES = keys('k', 3), KP_SB = keys('sb', 10), KP_E = keys('e', 9), KP_ET = keys('et', 5);
  var KP_ERI = KP_E.concat(KP_ET, ['eh', 'eax', 'emd', 'emdl', 'emn', 'emnl']);
  var KP_ALL = KP_TILES.concat(KP_SB, KP_ERI, ['occh', 'cap', 'occ', 'sth', 'lin', 'lward', 'lout', 'ltag', 'lfree', 'tgt', 'side', 'moral']);
  var KP_LW = ['lw0', 'lw1'];
  var EX = function (m) { return Math.round(20 + m * 2.1); };
  /* tiles: which are filled in, and whether to show targets */
  var kpTiles = function (a, filled, targets) {
    var vals = [[KP_OCC + '%', '使用 ÷ 利用可能'], [KP_ALOS + '日', '日数 ÷ 退院数'], [KP_MED + '分', '中央値']];
    ['病床稼働率', '平均在院日数', '救急 来院→医師'].forEach(function (n, k) {
      var on = filled.indexOf(k) >= 0;
      a.text($('k' + k), '<small>' + n + '</small><b>' + (on ? vals[k][0] : '?') + '</b><em>' + (targets ? KP_T[k][2] : on ? vals[k][1] : '') + '</em>');
      tone(a, 'k' + k, targets ? KP_T[k][3] : on ? 'blue' : 'gray');
    });
  };
  S.push({
    level: 'mid', id: 'hc-kpis', title: '病院のKPI：病床、在院日数、待ち時間', pillar: 'KPIs', file: 'kpis.md',
    tag: '病院の流れを動かす3つの数字：<b>病床稼働率</b>、<b>在院日数</b>、<b>待ち時間</b> — そしてそれらはつながっています。',
    code: kpCode.join('\n'),
    html: svg(wire($('lw0'), 'M 140 222 L 168 222', {}) + wire($('lw1'), 'M 292 222 L 318 222', {})) +
      KP_TILES.map(function (k, i) { return I($(k), 20 + i * 145, 30, '', { w: 130, h: 112, cls: P + 'tile gray hidden' }); }).join('') +
      I($('occh'), 20, 160, f('青空総合病院 · {0}日間 · {1}床', KP_DAYS, KP_BEDS), { w: 420, cls: P + 'cap hidden' }) +
      I($('cap'), 20, 190, '<span>' + f('利用可能 {0}病床日', KP_CAP.toLocaleString('en-US')) + '</span>', { w: 420, h: 38, cls: P + 'bar gray hidden' }) +
      I($('occ'), 20, 238, '<span>' + f('使用 {0}', KP_BEDDAYS.toLocaleString('en-US')) + '</span>', { w: Math.round(420 * KP_BEDDAYS / KP_CAP), h: 38, cls: P + 'bar blue hidden' }) +
      I($('sth'), 20, 150, f('入院10件の例（日） · 平均{0}', KP_SAVG), { w: 420, cls: P + 'cap hidden' }) +
      KP_STAYS.map(function (d, k) { return I($('sb' + k), 20, 176 + k * 21, '<span>' + d + '</span>', { w: Math.max(30, d * 10), h: 17, cls: P + 'bar purple hidden' }); }).join('') +
      I($('lin'), 20, 190, '<b>' + KP_ADM.toFixed(1) + '</b><small>1日の入院数</small>', { w: 120, h: 64, cls: P + 'node blue hidden' }) +
      I($('lward'), 170, 180, '<b>' + KP_CENSUS + '</b><small>平均的な1日の入院患者数</small>', { w: 120, h: 84, cls: P + 'node ' + P + 'on purple hidden' }) +
      I($('lout'), 320, 190, '<b>' + KP_ADM.toFixed(1) + '</b><small>1日の退院数</small>', { w: 120, h: 64, cls: P + 'node green hidden' }) +
      I($('ltag'), 20, 282, f('1日{0}人 × 平均在院日数{1} = 入院中{2}人 · ÷ 目標{3}% = 必要病床{4}床', KP_ADM.toFixed(1), KP_ALOS, KP_CENSUS, KP_TARGET, KP_NEED), { w: 420, cls: P + 'tag purple hidden' }) +
      I($('lfree'), 20, 336, f('平均在院日数 {1}ではなく{0} → 入院中{2}人 → {3}床が空く', (KP_BEDDAYS / KP_DIS - 1).toFixed(1), KP_ALOS, Math.round(KP_CENSUS2), KP_FREED), { w: 420, cls: P + 'tag green hidden' }) +
      I($('eh'), 20, 156, '救急 来院→医師診察、9人（分）', { w: 420, cls: P + 'cap hidden' }) +
      I($('eax'), 20, 304, '', { w: 420, h: 2, cls: P + 'axis hidden' }) +
      [0, 50, 100, 150, 200].map(function (m, k) { return I($('et' + k), EX(m) - 15, 312, String(m), { w: 30, cls: P + 'ax hidden' }); }).join('') +
      KP_ER.map(function (m, k) { return I($('e' + k), EX(m) - 7, 282 - (k % 2) * 16, '', { w: 14, h: 14, cls: P + 'dot ' + (m > 100 ? 'red' : 'blue') + ' hidden' }); }).join('') +
      I($('emd'), EX(KP_MED), 200, '', { w: 0, h: 100, cls: P + 'vline green hidden' }) +
      I($('emn'), EX(sum(KP_ER) / KP_ER.length), 222, '', { w: 0, h: 78, cls: P + 'vline amber hidden' }) +
      I($('emdl'), EX(KP_MED) - 40, 184, f('中央値 {0}', KP_MED), { w: 80, cls: P + 'mk green hidden', style: 'text-align:right' }) +
      I($('emnl'), EX(sum(KP_ER) / KP_ER.length) + 6, 214, f('平均 {0}', KP_MEAN), { w: 90, cls: P + 'mk amber hidden' }) +
      I($('tgt'), 20, 166, '稼働率が非常に高いと次の救急のための空床がなくなります。多くの病院はおおむね85〜90%を目指します。', { w: 420, cls: P + 'tag amber hidden' }) +
      side('side') +
      moral('moral', '件数だけでなく流れを測る：病床、在院日数、待ち時間'),
    steps: [
      { line: kpAt('# なぜKPIか', '- 病床、職員、時間が限られた資源', '- KPIは日々のデータを管理できる1つの数字に変える'), say: '病院は病床や職員を簡単には増やせないので、それらを<b>どう使うか</b>を管理します。3つのKPI（重要業績評価指標）がその大半を担います。', run: function (a) {
        a.text($('side'), hd('3つの問い') + li('病床は使われているか？ → <b>稼働率</b>') + li('患者はどれだけ入院しているか？ → <b>平均在院日数</b>') + li('どれだけ待っているか？ → <b>待ち時間</b>'));
        kpTiles(a, [], false);
        paint(a, KP_ALL, KP_TILES.concat(['side'])); wires(a, KP_LW, []);
      }, wait: 3600 },
      { line: kpAt('# 病床稼働率', '使用病床日数 ÷（病床数 × 日数）', '- 7,830 ÷ (300 × 30) = 87.0%'), say: f('<b>病床稼働率</b> = 使用病床日数 ÷ 利用可能病床日数：{0} ÷ {1} = <b>{2}%</b>。', KP_BEDDAYS.toLocaleString('en-US'), KP_CAP.toLocaleString('en-US'), KP_OCC), run: function (a) {
        a.text($('side'), hd('病床稼働率') + li('<b>病床日</b> = 1床を1日使うこと（深夜0時に数える）。') +
          li(f('利用可能：{0}床 × {1}日 = {2}。', KP_BEDS, KP_DAYS, KP_CAP.toLocaleString('en-US'))));
        kpTiles(a, [0], false);
        paint(a, KP_ALL, KP_TILES.concat(['occh', 'cap', 'occ', 'side'])); wires(a, KP_LW, []);
        a.flash($('k0'));
      }, wait: 4000 },
      { line: kpAt('# 平均在院日数', '在院日数 ÷ 退院数', '- 7,830 ÷ 580 = 13.5日'), say: f('<b>平均在院日数</b>（ALOS）= 在院日数 ÷ 退院数：{0} ÷ {1} = <b>{2}日</b>。', KP_BEDDAYS.toLocaleString('en-US'), KP_DIS, KP_ALOS), run: function (a) {
        a.text($('side'), hd('平均在院日数（ALOS）') + li('入院期間はばらつきます：少数の長期入院が平均を大きく押し上げます。') +
          li('日本の公式統計は入院数と退院数の平均で割ります。どの式を使うかを明確に。'));
        kpTiles(a, [0, 1], false);
        paint(a, KP_ALL, KP_TILES.concat(KP_SB, ['sth', 'side'])); wires(a, KP_LW, []);
        a.flash($('sb9'));
      }, wait: 4200 },
      { line: kpAt('# 病床と在院日数はつながっている', '- 入院中の患者数 = 1日の入院数 × 平均在院日数'), say: f('病床と在院日数はつながっています：1日{0}人の入院 × {1}日 = 平均的な1日に<b>{2}人</b>が入院中。', KP_ADM.toFixed(1), KP_ALOS, KP_CENSUS), run: function (a) {
        a.text($('side'), hd('リトルの法則') + li('安定した流れでは：<b>中にいる数 = 1日の到着数 × 中にいる日数</b>。') +
          li(f('稼働率{0}%を保つには、約{1}床が必要です。', KP_TARGET, KP_NEED)));
        kpTiles(a, [0, 1], false);
        paint(a, KP_ALL, KP_TILES.concat(['lin', 'lward', 'lout', 'ltag', 'side'])); wires(a, KP_LW, KP_LW);
        a.send($('lin'), $('lward'), '+19');
        a.later(700, function () { a.send($('lward'), $('lout'), '−19'); });
      }, wait: 4200 },
      { line: kpAt('- 在院日数が1日短くなると約19床が空く'), say: f('平均在院日数を1日短くすると約<b>{0}床</b>が空きます — 小さな病棟を1つ建てるのと同じです。', KP_FREED), run: function (a) {
        a.text($('side'), hd('平均在院日数が大事な理由') + li('早めの退院支援、週末の退院、検査の迅速化が入院を短くします。') +
          li('1日あたりの支払い（DPC）では在院日数が収益も変えます — 両面を確認。'));
        kpTiles(a, [0, 1], false);
        paint(a, KP_ALL, KP_TILES.concat(['lin', 'lward', 'lout', 'ltag', 'lfree', 'side'])); wires(a, KP_LW, KP_LW);
        a.flash($('lfree'));
      }, wait: 4000 },
      { line: kpAt('# 救急の来院から医師診察までの時間', '- 平均ではなく中央値を使う'), say: '待ち時間は<b>偏って</b>います：多くは短く、ごく一部がとても長い。平均する前にグラフにします。', run: function (a) {
        a.text($('side'), hd('来院から医師まで') + li('救急の入口に着いてから最初の医師の診察まで。') + li('両方のタイムスタンプが確実に記録されている必要があります。'));
        kpTiles(a, [0, 1], false);
        paint(a, KP_ALL, KP_TILES.concat(KP_E, KP_ET, ['eh', 'eax', 'side'])); wires(a, KP_LW, []);
      }, wait: 3800 },
      { line: kpAt('- 中央値25分。190分の1件が平均を42に引き上げる'), say: f('<b>中央値</b>は{0}分です。{1}分の1件が<b>平均</b>を{2}に引き上げます：中央値を報告し、長い症例は1件ずつ見ます。', KP_MED, Math.max.apply(null, KP_ER), KP_MEAN), run: function (a) {
        a.text($('side'), hd('中央値と裾') + li('中央値：真ん中の患者の待ち時間。') + li('90パーセンタイルも見る：運の悪い人はどれだけひどいか？'));
        kpTiles(a, [0, 1, 2], false);
        paint(a, KP_ALL, KP_TILES.concat(KP_ERI, ['side'])); wires(a, KP_LW, []);
        a.flash($('e8'));
      }, wait: 4200 },
      { line: kpAt('# KPIには目標と責任者が必要', '- 稼働率が高すぎると救急の余地がなくなる'), say: 'KPIは<b>目標</b>と<b>責任者</b>があって初めて役に立ちます。高ければよいとは限りません：100%の病院は次の救急を受け入れられません。', run: function (a) {
        a.text($('side'), hd('目標（架空）') + li('稼働率：病床管理チーム。') + li('平均在院日数：病棟と退院支援チーム。') + li('来院から医師まで：救急部長。'));
        kpTiles(a, [0, 1, 2], true);
        paint(a, KP_ALL, KP_TILES.concat(['tgt', 'side'])); wires(a, KP_LW, []);
      }, wait: 4200 },
      { line: kpAt('# まとめ', '件数だけでなく流れを測る：病床、在院日数、待ち時間'), say: '数えるものは少なく、ただし正しいものを：<b>病床、在院日数、待ち時間</b>が患者が流れているかを示します。', run: function (a) {
        a.text($('side'), hd('データの出どころ') + li('ADTイベント：入院、転棟、退院。') + li('救急と外来のタイムスタンプ。') + li('データウェアハウスが毎晩それらを結合します。'));
        kpTiles(a, [0, 1, 2], true);
        paint(a, KP_ALL, KP_TILES.concat(['lin', 'lward', 'lout', 'ltag', 'side', 'moral'])); wires(a, KP_LW, KP_LW);
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'hc-ehr-orders': {
      facts: [
        ['EMR / EHR', '電子医療記録（1つの組織） / 電子健康記録（医療の場をまたいで共有）'],
        ['MRN', 'カルテ番号：病院内での患者ID'],
        ['CPOE', '医師によるオーダー入力。日本ではオーダリングシステム'],
        ['LIS', '検査部門システム：オーダーを受け、分析装置を動かし、結果を返す'],
        ['TAT', '所要時間：オーダー（または採取）から結果まで']
      ],
      pitfalls: [
        'まず検索せずに、同じ患者の2つ目の記録を作る。',
        'CPOEに価値の低い警告が多すぎて、本当の警告も読み飛ばされる。',
        'TATを検査室内だけで測り、採取と搬送の時間を見落とす。',
        '患者が帰宅した後に届く結果の担当者がいない。'
      ],
      uses: [
        '必要なときだけ鳴るチェックを持つオーダー画面を設計する。',
        '検体がどこで待つかを見つける、ステップ別・時間帯別のTATダッシュボード。',
        'エスカレーションのルールつき「未確認結果」ワークリスト。'
      ],
      interview: [
        { q: '検査オーダーの状態を挙げてください。', a: 'オーダー、採取（バーコードラベルつき）、検査室での受付、結果（分析装置 → LIS → カルテ）、医療者による確認です。それぞれのタイムスタンプからステップ別の所要時間がわかります。' },
        { q: '重複した患者記録はなぜ危険なのですか？', a: '経過が分断されます：片方の記録にあるアレルギーや結果がもう片方になく、医師が不完全なデータで判断しかねません。' }
      ]
    },
    'hc-hl7-fhir': {
      facts: [
        ['HL7 v2', 'パイプ区切りのイベントメッセージ。MSH、PID、PV1、OBR、OBXなどのセグメント'],
        ['ADT^A01 / A03', '入院 / 退院のイベント。ORU^R01は検査結果を運ぶ'],
        ['インターフェースエンジン', 'システム間でメッセージを振り分け、変換し、ためておくミドルウェア'],
        ['FHIR', 'HL7のWeb標準：リソース（Patient、Encounter、Observation…）をRESTとJSONで。R4が広く使われている'],
        ['SS-MIX2 / JP Core', 'HL7 v2.5ベースの日本の標準化ストレージ / 日本向けFHIR基本プロファイル']
      ],
      pitfalls: [
        '2つの「HL7 v2」システムがそのまま合うと思い込む：施設ごとに任意フィールドや独自コードの使い方が違う。',
        '誰も変換も監視もできない1対1接続を作る。',
        '初日からFHIRを完全な置き換えと考える：多くの病院はv2を何年も併用する。',
        'コードの対応付け（検査コード、薬剤コード）を忘れる — 形式は簡単な部分です。'
      ],
      uses: [
        'システム更新のためのインターフェース一覧：メッセージ、方向、契機、件数、担当。',
        'ADTのデータから病床稼働率と在院日数のKPIを作る。',
        'FHIR APIで結果を読む患者アプリ。'
      ],
      interview: [
        { q: 'HL7 v2とFHIRの違いは何ですか？', a: 'v2は院内で、通常インターフェースエンジンを通してテキストのイベントメッセージ（入院、オーダー、結果）を送ります。FHIRは小さなリソースをJSONのREST APIで公開し、アプリや組織間の共有に向きます。多くの病院は両方を使います。' },
        { q: 'なぜインターフェースエンジンを使うのですか？', a: '各システムは他のすべてではなく1回だけつなげばよく、エンジンが振り分け、コードを変換し、停止中はためておき、インターフェースを1か所で監視できます。' }
      ]
    },
    'hc-kpis': {
      facts: [
        ['病床稼働率', '使用病床日数 ÷（病床数 × 期間の日数）'],
        ['平均在院日数（ALOS）', '在院日数 ÷ 退院数。日本の公式統計は入院数と退院数の平均で割る'],
        ['在院患者数', 'ある時点で入院している患者数（多くは深夜0時）'],
        ['リトルの法則', '中にいる平均数 = 到着率 × 中にいる平均時間'],
        ['来院から医師まで', '救急到着から最初の医師の診察まで。中央値と高いパーセンタイルを報告']
      ],
      pitfalls: [
        '稼働率100%を追う：救急の余地がなく、救急のボーディングが増える。',
        '偏ったデータで平均の待ち時間を報告する。',
        '式や患者構成が違う病院同士で平均在院日数を比べる。',
        '責任者も目標もないKPIを、誰も行動しないダッシュボードに載せる。'
      ],
      uses: [
        '稼働率、退院予定、救急で待つ患者を使った毎日のベッドコントロール会議。',
        '病床計画：必要病床 = 1日の入院数 × 平均在院日数 ÷ 目標稼働率。',
        '病院の経営会議向けの月次KPI資料。'
      ],
      interview: [
        { q: '病棟に必要な病床数をどう見積もりますか？', a: '平均入院患者数 = 1日の入院数 × 平均在院日数（リトルの法則）。ピークの余地を残すため、85〜90%などの目標稼働率で割ります。' },
        { q: '待ち時間に中央値を報告するのはなぜですか？', a: '待ち時間は偏っています：ごく一部の非常に長い症例が平均を押し上げます。中央値は典型的な患者を、高いパーセンタイルは裾のひどさを示します。' }
      ]
    }
  });
})();
