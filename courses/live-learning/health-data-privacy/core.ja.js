/* Healthcare Data & Privacy track: Foundations lessons (level 'core'):
 * why health data is special, the journey of a record (primary and secondary use), identifiers and
 * quasi-identifiers, and who is who (holders, vendors, third parties).
 * Stage is 800 x 450 px. NOTES panel; steps point at note lines by short keys (notes() below), so the Japanese
 * copy stays aligned. Every step paints its full end state (paint/wires/mark set every toggled item).
 * Every number on stage comes from the fixed data below, with checks that throw if it drifts.
 * Shared stage kit: core.css (hdp-*); this level: hdp1-*.
 * People, companies and figures are fictional examples. General education, not legal or medical advice; facts as of 2026. */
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

  /* ======================= 1. Why Health Data Is Special ======================= */
  var N1 = notes('hdp-why-special', [
    ['h1', '# 健康データが特別な理由'],
    ['p1', 'あなたが誰かと、どこが悪いかを結びつける'],
    ['', ''],
    ['h2', '# 漏えいは取り消せない'],
    ['p2', '- パスワード：変更できる・カード：再発行できる'],
    ['p3', '- 診断：一生変わらない事実'],
    ['', ''],
    ['h3', '# 害'],
    ['p4', '- 仕事、保険、ローンでの差別'],
    ['p5', '- 偏見：心の病気、感染症、依存症'],
    ['p6', '- 遺伝情報は家族のことも明かす'],
    ['p7', '- 記録は受診後も何年も残る'],
    ['', ''],
    ['h4', '# プライバシーは文脈の問題'],
    ['p8', '- 医師 → 薬剤師：想定どおり'],
    ['p9', '- 病院 → 勤務先：信頼を裏切る'],
    ['', ''],
    ['h5', '# 価値があるから狙われる'],
    ['p10', '- 研究、公衆衛生、AIの学習'],
    ['p11', '- 攻撃の標的にも：ランサムウェア、内部者'],
    ['', ''],
    ['h6', '# だから法律が特別なルールを定める'],
    ['p12', '- 日本の個人情報保護法：要配慮個人情報'],
    ['p13', '- EUのGDPR：特別な種類・米国のHIPAA：PHI']
  ]);
  /* [label, value, kind]  kind: id = identity, hl = health */
  var REC = [['氏名', '森 ハナ', 'id'], ['生年月日', '1985-05-12', 'id'], ['保険者番号', '0123-4567', 'id'],
    ['診断', '2型糖尿病', 'hl'], ['薬', 'メトホルミン', 'hl'], ['HbA1c', '7.4%', 'hl']];
  /* [icon, what leaked, what you can do, tone] */
  var LEAK = [['🔑', 'パスワード', '数分で変更できる', 'green'], ['💳', 'カード番号', '数日で再発行', 'green'],
    ['🏠', '自宅の住所', '引っ越し：めったにしない', 'amber'], ['🩺', '診断', '決して変えられない', 'red']];
  var HARM = [['💼', '仕事', '採用、昇進'], ['🏦', 'お金', '保険、ローン'], ['🗣️', '偏見', '心の病気、HIV'], ['👪', '家族', '人間関係、結婚']];
  /* family tree: [label, x, y, tested?] */
  var FAM = [['父', 120, 40], ['母', 300, 40], ['ハナ', 120, 170, 1], ['兄', 300, 170], ['娘', 120, 300]];
  var FAM_REL = FAM.filter(function (f) { return !f[3]; }).length;
  var ID_N = REC.filter(function (r) { return r[2] === 'id'; }).length;
  if (REC.length !== 6 || ID_N !== 3 || LEAK.length !== 4 || FAM_REL !== 4) throw new Error('hdp-why-special: data drifted');
  /* context flows: [icon, who, sub, ok?, x, y] */
  var FLOW = [['👩‍⚕️', '主治医', '彼女を診療', 1, 250, 20], ['💊', '薬剤師', '処方薬を調剤', 1, 250, 110],
    ['🔬', '研究者', '安全策つき', 1, 250, 200], ['🏢', '勤務先', '診療の役割なし', 0, 250, 290]];

  var A_REC = REC.map(function (r, k) { return 'hdp1-a-f' + k; });
  var A_LEAK = range(4).map(function (k) { return 'hdp1-a-k' + k; });
  var A_FAM = range(FAM.length).map(function (k) { return 'hdp1-a-m' + k; });
  var A_FW = range(4).map(function (k) { return 'hdp1-a-fw' + k; });
  var A_FN = range(4).map(function (k) { return 'hdp1-a-fn' + k; });
  var A_MW = ['hdp1-a-mw0', 'hdp1-a-mw1', 'hdp1-a-mw2', 'hdp1-a-mw3', 'hdp1-a-mw4'];
  var A_ALL = ['hdp1-a-rec', 'hdp1-a-harm', 'hdp1-a-famt', 'hdp1-a-time', 'hdp1-a-pat', 'hdp1-a-val', 'hdp1-a-atk', 'hdp1-a-law0', 'hdp1-a-law1', 'hdp1-a-law2',
    'hdp1-a-side', 'hdp1-a-moral'].concat(A_LEAK, A_FAM, A_FN);
  var aSide = function (a, html) { a.text('hdp1-a-side', html); };
  var aFields = function (a, on) {
    REC.forEach(function (r, k) { tone(a, 'hdp1-a-f' + k, on ? (r[2] === 'id' ? 'blue' : 'purple') : ''); });
  };
  var fx = function (f) { return f[1] + 27; }, fy = function (f) { return f[2] + 54; };
  S.push({
    level: 'core', id: 'hdp-why-special', title: '健康データが特別な理由', pillar: '機微性', file: 'why-special.md',
    tag: '健康記録は<b>あなたが誰か</b>と<b>どこが悪いか</b>を結びつけます。漏えいは決して取り消せません。',
    code: N1.code,
    html: svg(
      wire('hdp1-a-mw0', 'M ' + fx(FAM[0]) + ' ' + fy(FAM[0]) + ' L ' + fx(FAM[2]) + ' ' + (FAM[2][2] - 2), { marker: 'none' }) +
      wire('hdp1-a-mw1', 'M ' + (FAM[1][1] + 27) + ' ' + fy(FAM[1]) + ' C ' + (FAM[1][1] + 27) + ' 130 ' + fx(FAM[2]) + ' 120 ' + fx(FAM[2]) + ' ' + (FAM[2][2] - 2), { marker: 'none' }) +
      wire('hdp1-a-mw2', 'M ' + (FAM[1][1] + 27) + ' ' + fy(FAM[1]) + ' L ' + (FAM[3][1] + 27) + ' ' + (FAM[3][2] - 2), { marker: 'none' }) +
      wire('hdp1-a-mw3', 'M ' + fx(FAM[2]) + ' ' + fy(FAM[2]) + ' L ' + fx(FAM[4]) + ' ' + (FAM[4][2] - 2), { marker: 'none' }) +
      wire('hdp1-a-mw4', 'M ' + (FAM[0][1] + 56) + ' ' + (FAM[0][2] + 27) + ' L ' + (FAM[1][1] - 2) + ' ' + (FAM[1][2] + 27), { marker: 'none' }) +
      FLOW.map(function (f, k) { return wire('hdp1-a-fw' + k, 'M 150 ' + 204 + ' C 200 204 200 ' + (f[5] + 32) + ' ' + (f[4] - 4) + ' ' + (f[5] + 32), { cls: f[3] ? 'hdp-ok' : 'hdp-bad' }); }).join('')) +
      I('hdp1-a-rec', 16, 16, hd('患者記録・あおばクリニック') + REC.map(function (r, k) {
        return '<div class="field" id="hdp1-a-f' + k + '"><i>' + r[0] + '</i><b>' + r[1] + '</b></div>';
      }).join(''), { w: 262, cls: 'card blue hdp-rec hidden' }) +
      LEAK.map(function (l, k) {
        return I('hdp1-a-k' + k, 292, 16 + k * 72, '<div class="hdp1-leak"><i>' + l[0] + '</i><div><b>' + l[1] + '</b><small>' + l[2] + '</small></div></div>',
          { w: 190, cls: 'card ' + l[3] + ' hidden' });
      }).join('') +
      I('hdp1-a-harm', 16, 262, hd('知られてはいけない相手に渡ると') + '<div class="row">' + HARM.map(function (h) {
        return '<span class="chip red">' + h[0] + ' <b>' + h[1] + '</b> · ' + h[2] + '</span>';
      }).join('') + '</div>', { w: 462, cls: 'card red hidden' }) +
      FAM.map(function (f, k) {
        return I('hdp1-a-m' + k, f[1], f[2], '<i>' + (f[3] ? '🧬' : '👤') + '</i>' + f[0], { w: 54, h: 54, cls: 'hdp1-fam ' + (f[3] ? 'red' : 'amber') + ' hidden' });
      }).join('') +
      I('hdp1-a-famt', 216, 300, fmt('遺伝子検査1件・家族{n}人に影響', { n: FAM_REL }), { w: 250, cls: 'hdp-tag red hidden' }) +
      I('hdp1-a-time', 16, 40, hd('記録は受診より長く残る') +
        li('<b>今日</b>：41歳のハナさんがクリニックで診断を受ける。') +
        li('<b>5年以上</b>：日本の法律では、診療録を少なくとも5年保存する必要があります。多くはもっと長く保存します。') +
        li('<b>数十年</b>：研究用データやバックアップのコピーは、さらに長く残ることがあります。') +
        li('<b>一生</b>：診断そのものは事実のまま。', 'hdp-no'), { w: 462, cls: 'card amber hidden' }) +
      node('hdp1-a-pat', 30, 172, 120, '🧑', 'ハナ', '彼女の診断', 'blue') +
      FLOW.map(function (f, k) { return node('hdp1-a-fn' + k, f[4], f[5], 200, f[0], f[1], f[2], f[3] ? 'green' : 'red'); }).join('') +
      I('hdp1-a-val', 16, 40, hd('価値がある理由') + li('新しい薬とよりよい治療') + li('公衆衛生：感染症の流行を早く見つける') + li('医療AIの学習'),
        { w: 225, cls: 'card green hidden' }) +
      I('hdp1-a-atk', 253, 40, hd('狙われる理由') + li('ランサムウェアは病院を何週間も止めることがある') + li('記録は詐欺や恐喝のために売られる') + li('好奇心から近所の人の記録を見る内部者'),
        { w: 225, cls: 'card red hidden' }) +
      I('hdp1-a-law0', 16, 60, '<b>日本</b>・個人情報保護法<br><span class="hdp-jp">要配慮個人情報</span><br><small>特に配慮が必要な個人情報</small>', { w: 462, cls: 'card purple hidden' }) +
      I('hdp1-a-law1', 16, 160, '<b>EU</b>・GDPR<br>健康データは<b>特別な種類</b>のデータ', { w: 462, cls: 'card blue hidden' }) +
      I('hdp1-a-law2', 16, 245, '<b>米国</b>・HIPAA<br><b>PHI</b>：保護対象の健康情報', { w: 462, cls: 'card gray hidden' }) +
      side('hdp1-a-side', 16, 290) +
      moral('hdp1-a-moral', '診断はリセットできない：設計で守り、注意して使う'),
    steps: [
      { line: N1.at('h1', 'p1'), say: '<b>健康記録</b>には、身元（氏名、生年月日、保険者番号）と健康の事実（診断、薬、検査結果）が並んでいます。', run: function (a) {
        aFields(a, false);
        aSide(a, hd('ハナさんの紹介') + li('41歳の森ハナさんが、あおばクリニック（架空）を受診し、記録が作られます。') + li('このあとのレッスンでも、こうした記録を追いかけます。'));
        paint(a, A_ALL, 'hdp1-a-rec hdp1-a-side'); wires(a, A_MW.concat(A_FW), '');
      }, wait: 3400 },
      { line: N1.at('p1'), say: '危ないのは<b>組み合わせ</b>です。青い項目は彼女が誰かを、紫の項目はどこが悪いかを示します。', run: function (a) {
        aFields(a, true);
        aSide(a, hd('身元＋健康') + li(fmt('<b>身元の項目{n}つ</b>：誰でもハナさんと結びつけられる。', { n: ID_N })) +
          li(fmt('<b>健康の項目{n}つ</b>：彼女の体についての私的な事実。', { n: REC.length - ID_N })) + li('片方だけなら害は小さい。合わさると1人の人が丸見えになります。'));
        paint(a, A_ALL, 'hdp1-a-rec hdp1-a-side'); wires(a, A_MW.concat(A_FW), '');
        a.flash(A_REC.join(' '));
      }, wait: 3600 },
      { line: N1.at('h2', 'p2', 'p3'), say: '漏えいしても<b>パスワードは変えられ</b>、カードは再発行できます。でも<b>診断は決して変えられません</b>。', run: function (a) {
        aFields(a, true);
        aSide(a, hd('漏えいのあと') + li('漏れたデータの多くは無効にできる：新しいパスワード、新しいカード。') + li('健康の事実は変わらない。害は取り消せず、防ぐしかありません。', 'hdp-no'));
        paint(a, A_ALL, ['hdp1-a-rec', 'hdp1-a-side'].concat(A_LEAK)); wires(a, A_MW.concat(A_FW), '');
        a.flash('hdp1-a-k3');
      }, wait: 3800 },
      { line: N1.at('h3', 'p4', 'p5'), say: '健康データが漏れると、職場や保険での<b>差別</b>や、心の病気などへの<b>偏見</b>につながります。', run: function (a) {
        aFields(a, true);
        aSide(a, hd('現実の害') + li('雇用主、貸し手、地域から違う扱いを受けることがあります。') + li('漏えいを恐れて<b>受診を避ける</b>人もいます。それも健康を損ないます。'));
        paint(a, A_ALL, 'hdp1-a-rec hdp1-a-harm hdp1-a-side'); wires(a, A_MW.concat(A_FW), '');
      }, wait: 3800 },
      { line: N1.at('p6'), say: '遺伝子の結果は家族と共有されています。<b>1回の検査</b>で、親やきょうだい、子どものことも分かります。', run: function (a) {
        aSide(a, hd('1人の検査、家族全体') + li('家族はDNAの多くを共有しています。') + li(fmt('ハナさんの検査は、同意していない<b>家族{n}人</b>のことも示します。', { n: FAM_REL })));
        paint(a, A_ALL, A_FAM.concat(['hdp1-a-famt', 'hdp1-a-side'])); wires(a, A_MW.concat(A_FW), A_MW);
        a.flash('hdp1-a-m2');
      }, wait: 3800 },
      { line: N1.at('p7'), say: '記録は<b>受診より長く残ります</b>。カルテは何年も保存され、研究用のコピーは数十年残ることもあります。', run: function (a) {
        aSide(a, hd('長い寿命') + li('長く保存し、コピーが多いほど、漏えいの機会は増えます。') + li('必要なものだけを、必要な期間だけ保存します。'));
        paint(a, A_ALL, 'hdp1-a-time hdp1-a-side'); wires(a, A_MW.concat(A_FW), '');
      }, wait: 3800 },
      { line: N1.at('h4', 'p8', 'p9'), say: 'プライバシーは<b>文脈</b>の問題です。同じ事実でも、薬剤師には伝わってよく、勤務先には伝わってはいけません。', run: function (a) {
        aSide(a, hd('想定どおりの流れ') + li('医師と薬剤師：彼女の診療の一部。', 'hdp-yes') + li('研究者：法的根拠と安全策があれば可能。', 'hdp-yes') +
          li('勤務先：診療の役割がないので、信頼を裏切る流れ。', 'hdp-no'));
        paint(a, A_ALL, ['hdp1-a-pat', 'hdp1-a-side'].concat(A_FN)); wires(a, A_MW.concat(A_FW), A_FW);
      }, wait: 3800 },
      { line: N1.at('h5', 'p10', 'p11'), say: '健康データは研究やAIにとって<b>価値</b>があり、同じ理由で攻撃者や好奇心の強い内部者の<b>標的</b>にもなります。', run: function (a) {
        aSide(a, hd('2つの面') + li('目的はデータを永遠にしまい込むことではありません。') + li('<b>安全に使う</b>ことです：正しい人が、正しい目的で、正しく守って。'));
        paint(a, A_ALL, 'hdp1-a-val hdp1-a-atk hdp1-a-side'); wires(a, A_MW.concat(A_FW), '');
      }, wait: 3800 },
      { line: N1.at('h6', 'p12', 'p13'), say: 'だから法律は健康データに<b>特別なルール</b>を定めています。日本では<b>要配慮個人情報</b>、特に配慮が必要な個人情報です。', run: function (a) {
        aSide(a, hd('特別なルール') + li('日本では、この種のデータの取得に、原則として本人の<b>事前の同意</b>が必要です。') + li('EUと米国のルールは、比較のためだけに後で扱います。'));
        paint(a, A_ALL, 'hdp1-a-law0 hdp1-a-law1 hdp1-a-law2 hdp1-a-side hdp1-a-moral'); wires(a, A_MW.concat(A_FW), '');
      }, wait: 4200 }
    ]
  });

  /* ======================= 2. The Journey of a Health Record ======================= */
  var N2 = notes('hdp-data-journey', [
    ['h1', '# 健康記録の旅'],
    ['p1', '1回の受診で多くのデータが生まれる'],
    ['', ''],
    ['h2', '# 一次利用：診療と支払い'],
    ['p2', '- 電子カルテ、検査、薬局'],
    ['p3', '- 公的保険への請求（レセプト）'],
    ['', ''],
    ['h3', '# 二次利用：それ以外のすべて'],
    ['p4', '- 病院のデータウェアハウス：質の評価、経営'],
    ['p5', '- レジストリ、研究、製薬、AI'],
    ['', ''],
    ['h4', '# 誰が払うか'],
    ['p6', '- 保険者は診療に払い、データには払わない'],
    ['p7', '- 製薬会社は非識別化データの利用料を払う'],
    ['p8', '- AI企業は提携するか、アクセスにお金を払う'],
    ['', ''],
    ['h5', '# コピーはすべてリスクの地点'],
    ['p9', '- 受け渡しごとに法的根拠と安全策が必要']
  ]);
  /* data points from one visit: [what, count] */
  var PTS = [['バイタルサイン', 5], ['診断コード', 2], ['処方', 3], ['検査結果', 12], ['請求明細', 8]];
  var PTS_N = sum(PTS.map(function (p) { return p[1]; }));
  /* nodes: [icon, name, sub, x, y, w, tone] */
  var JN = [['🧑', '患者', 'ハナ', 16, 170, 92, 'blue'], ['🏥', 'クリニックの電子カルテ', '記録', 130, 170, 104, 'blue'],
    ['🧪', '検査', '血液を検査', 130, 34, 104, 'green'], ['💊', '薬剤部', '調剤', 130, 306, 104, 'green'],
    ['🗄️', 'ウェアハウス', '病院のコピー', 262, 170, 110, 'amber'], ['🧾', 'レセプト', '保険者へ', 262, 306, 110, 'green'],
    ['📊', 'レジストリ', '公衆衛生', 404, 34, 136, 'purple'], ['🎓', '研究者', '大学', 404, 124, 136, 'purple'],
    ['🏭', '製薬会社', 'リアルワールドデータ', 404, 214, 136, 'purple'], ['🤖', 'AI開発企業', 'モデルを学習', 404, 304, 136, 'purple']];
  var COPIES = JN.length - 1;
  if (PTS_N !== 30 || COPIES !== 9) throw new Error('hdp-data-journey: data drifted');
  var jc = function (k) { return { x: JN[k][3] + JN[k][5] / 2, y: JN[k][4] + 32 }; };
  var JW = [
    'M 108 202 L 128 202', 'M 182 168 L 182 100', 'M 182 236 L 182 304', 'M 234 202 L 260 202', 'M 224 236 L 268 304'
  ].concat([6, 7, 8, 9].map(function (k) { var c = jc(k); return 'M 372 202 C 390 202 386 ' + c.y + ' 402 ' + c.y; }));
  var B_N = range(JN.length).map(function (k) { return 'hdp1-b-n' + k; });
  var B_W = range(JW.length).map(function (k) { return 'hdp1-b-w' + k; });
  var B_ALL = B_N.concat(['hdp1-b-r1', 'hdp1-b-r2', 'hdp1-b-pts', 'hdp1-b-cp', 'hdp1-b-side', 'hdp1-b-moral']);
  /* who pays: node index -> money label shown in the node's subtitle */
  var MONEY = { 5: '¥ 診療報酬', 8: '¥ 利用料', 9: '¥ 提携' };
  var bSide = function (a, html, money) {
    a.text('hdp1-b-side', html);
    JN.forEach(function (n, k) { a.text('hdp1-b-n' + k + '-s', money && MONEY[k] ? MONEY[k] : n[2]); tone(a, 'hdp1-b-n' + k, money && MONEY[k] ? 'amber' : n[6]); });
  };
  var bShow = function (n) { return B_N.slice(0, n); };
  S.push({
    level: 'core', id: 'hdp-data-journey', title: '健康記録の旅', pillar: 'バリューチェーン', file: 'journey.md',
    tag: '<b>診療</b>のために作られたデータ（一次利用）は、研究、製薬、AIへと旅を続けます（<b>二次利用</b>）。',
    code: N2.code,
    html: I('hdp1-b-r1', 120, 14, '<span class="region-l">一次利用</span>', { w: 262, h: 378, cls: 'hdp1-region hidden' }) +
      I('hdp1-b-r2', 394, 14, '<span class="region-l">二次利用</span>', { w: 156, h: 378, cls: 'hdp1-region amber hidden' }) +
      svg(JW.map(function (d, k) { return wire('hdp1-b-w' + k, d, {}); }).join('')) +
      JN.map(function (n, k) { return node('hdp1-b-n' + k, n[3], n[4], n[5], n[0], n[1], n[2], n[6], 64); }).join('') +
      tag('hdp1-b-pts', 16, 250, fmt('データ{n}件', { n: PTS_N }), 'blue', 100) +
      tag('hdp1-b-cp', 16, 330, fmt('コピー{n}か所', { n: COPIES }), 'red', 100) +
      side('hdp1-b-side', 16, 230) +
      moral('hdp1-b-moral', '診療は一次利用。ほかのすべての利用には、それぞれの根拠と安全策が必要'),
    steps: [
      { line: N2.at('h1', 'p1'), say: 'ハナさんがあおばクリニックを受診します。医師が<b>電子カルテ</b>に書き込みます。ここで彼女のデータが生まれます。', run: function (a) {
        bSide(a, hd('データが生まれる場所') + li('<b>電子カルテ</b>（電子カルテ）には、記録、指示、結果、処方が入ります。') + li('記録が次にどこへ行くかを追いましょう。'));
        paint(a, B_ALL, bShow(2).concat(['hdp1-b-side'])); wires(a, B_W, 'hdp1-b-w0');
        a.send('hdp1-b-n0', 'hdp1-b-n1', '🩺');
      }, wait: 3400 },
      { line: N2.at('p1'), say: fmt('短い受診1回で、約<b>{n}件のデータ</b>が生まれます：バイタル、コード、処方、検査結果、請求明細。', { n: PTS_N }), run: function (a) {
        bSide(a, hd('1回の受診') + PTS.map(function (p) { return li(fmt('<b>{n}</b> × {w}', { n: p[1], w: p[0] })); }).join(''));
        paint(a, B_ALL, bShow(2).concat(['hdp1-b-pts', 'hdp1-b-side'])); wires(a, B_W, 'hdp1-b-w0');
      }, wait: 3800 },
      { line: N2.at('h2', 'p2'), say: '指示は<b>検査</b>と<b>薬局</b>へ送られ、結果が戻ります。それぞれが自分のコピーを持ちます。', run: function (a) {
        bSide(a, hd('診療には共有が必要') + li('検査会社は検体とIDを、薬局は処方箋を受け取ります。') + li('この共有は想定どおり：彼女の治療の一部です。', 'hdp-yes'));
        paint(a, B_ALL, bShow(4).concat(['hdp1-b-side'])); wires(a, B_W, 'hdp1-b-w0 hdp1-b-w1 hdp1-b-w2');
        a.send('hdp1-b-n1', 'hdp1-b-n2', '🧪'); a.later(500, function () { a.send('hdp1-b-n1', 'hdp1-b-n3', '💊'); });
      }, wait: 3600 },
      { line: N2.at('p3'), say: '支払いを受けるため、クリニックは毎月<b>レセプト</b>（レセプト）を審査支払機関経由で公的保険者に送ります。', run: function (a) {
        bSide(a, hd('支払い') + li('日本ではほぼ全員が公的医療保険に入っています。') + li('レセプトには診断や治療が載るので、これも健康データです。'));
        paint(a, B_ALL, bShow(4).concat(['hdp1-b-n5', 'hdp1-b-side'])); wires(a, B_W, 'hdp1-b-w0 hdp1-b-w1 hdp1-b-w2 hdp1-b-w4');
        a.send('hdp1-b-n1', 'hdp1-b-n5', '🧾');
      }, wait: 3600 },
      { line: N2.at('h2'), say: '診療と支払いを合わせて<b>一次利用</b>と呼びます。そもそもデータを集めた理由です。', run: function (a) {
        bSide(a, hd('一次利用') + li('患者を治療し、その治療を請求すること。') + li('患者が想定しており、診療の一部として法律も認めています。', 'hdp-yes'));
        paint(a, B_ALL, bShow(4).concat(['hdp1-b-n5', 'hdp1-b-r1', 'hdp1-b-side'])); wires(a, B_W, 'hdp1-b-w0 hdp1-b-w1 hdp1-b-w2 hdp1-b-w4');
      }, wait: 3400 },
      { line: N2.at('h3', 'p4'), say: '病院は記録を<b>データウェアハウス</b>にもコピーし、医療の質を測り、経営に使います。', run: function (a) {
        bSide(a, hd('ウェアハウス') + li('電子カルテ、検査、レセプトのデータをつなぎ、レポートやダッシュボードに使います。') + li('二次利用はたいていここから始まります。'));
        paint(a, B_ALL, bShow(6).concat(['hdp1-b-r1', 'hdp1-b-side'])); wires(a, B_W, B_W.slice(0, 5));
        a.send('hdp1-b-n1', 'hdp1-b-n4', '🗄️');
      }, wait: 3400 },
      { line: N2.at('p5'), say: '<b>二次利用</b>とは、彼女の診療を超えるすべての利用です：疾患レジストリ、学術研究、製薬の研究、AIの学習。', run: function (a) {
        bSide(a, hd('二次利用') + li('大きな利益もあります：新薬、よりよい診療指針、早期の診断。') + li('でも、ハナさんはそのために受診したのではありません。<b>別の根拠</b>が必要です。', 'hdp-no'));
        paint(a, B_ALL, B_N.concat(['hdp1-b-r1', 'hdp1-b-r2', 'hdp1-b-side'])); wires(a, B_W, B_W);
        [6, 7, 8, 9].forEach(function (k, i) { a.later(i * 260, function () { a.send('hdp1-b-n4', 'hdp1-b-n' + k, '▪'); }); });
      }, wait: 3800 },
      { line: N2.at('h4', 'p6', 'p7', 'p8'), say: 'お金はデータについてきます。保険者は<b>診療</b>に払い、製薬会社やAI企業は非識別化データへの<b>アクセス</b>に払います。', run: function (a) {
        bSide(a, hd('データのビジネス') + li('<b>リアルワールドデータ</b>（RWD）の会社は、非識別化した記録を製薬会社に提供します。') + li('AI企業は病院と研究提携を結ぶことがよくあります。') + li('誰がデータで稼ぐかは、患者にとって信頼の問題です。'), true);
        paint(a, B_ALL, B_N.concat(['hdp1-b-r1', 'hdp1-b-r2', 'hdp1-b-side'])); wires(a, B_W, B_W);
      }, wait: 4000 },
      { line: N2.at('h5', 'p9'), say: fmt('彼女の記録は今や<b>{n}か所</b>にあります。コピーはどれも漏えいの地点になりうるので、受け渡しごとに法的根拠と安全策が必要です。', { n: COPIES }), run: function (a) {
        bSide(a, hd('コピーを数える') + li('コピーと項目が少ないほど、リスクは小さくなります。') + li('このトラックの残りは、受け渡しを一つずつ安全にする話です。'));
        paint(a, B_ALL, B_N.concat(['hdp1-b-r1', 'hdp1-b-r2', 'hdp1-b-cp', 'hdp1-b-side', 'hdp1-b-moral'])); wires(a, B_W, B_W);
        a.flash(B_N.slice(1).join(' '));
      }, wait: 4200 }
    ]
  });

  /* ======================= 3. Identifiers and Quasi-Identifiers ======================= */
  var N3 = notes('hdp-identifiers', [
    ['h1', '# 識別子と準識別子'],
    ['', ''],
    ['h2', '# 直接識別子：それだけで個人を指す'],
    ['p1', '- 氏名、保険者番号、マイナンバー'],
    ['p2', '- 電話、メール、住所、顔写真'],
    ['', ''],
    ['h3', '# 準識別子：組み合わせで特定する'],
    ['p3', '- 生年月日、性別、郵便番号'],
    ['p4', '- 受診日、職業、珍しい病気'],
    ['', ''],
    ['h4', '# 機微な属性：秘密にすべきもの'],
    ['p5', '- 診断、薬、検査結果'],
    ['', ''],
    ['h5', '# 落とし穴'],
    ['p6', '- 氏名を消す → 準識別子はまだ一意'],
    ['p7', '- 公開リストと突き合わせる → 氏名が戻る'],
    ['', ''],
    ['h6', '# 隠れた識別子'],
    ['p8', '- 自由記述、画像、機器ID']
  ]);
  var IDH = ['氏名', '保険者番号', '生年月日', '性別', '郵便番号', '診断'];
  var IDW = [86, 90, 84, 38, 72, 96];
  var IDR = [
    ['森 ハナ', '0123-4567', '1985-05-12', 'F', '160-0023', '糖尿病'],
    ['阿部 健二', '0456-7712', '1979-11-03', 'M', '160-0023', 'ぜんそく'],
    ['佐藤 結衣', '0789-2231', '1992-02-28', 'F', '164-0001', 'うつ病'],
    ['伊藤 太郎', '0234-9981', '1960-07-19', 'M', '160-0011', '高血圧'],
    ['加藤 舞', '0567-3345', '1988-09-07', 'F', '164-0012', '糖尿病'],
    ['上田 翔', '0891-6650', '1979-01-22', 'M', '164-0001', '痛風']
  ];
  var KIND = ['id', 'id', 'qi', 'qi', 'qi', 'sa'];
  /* how many rows are unique on a key */
  var uniq = function (key) {
    var c = {};
    IDR.forEach(function (r) { var k = key(r); c[k] = (c[k] || 0) + 1; });
    return IDR.filter(function (r) { return c[key(r)] === 1; }).length;
  };
  var U_FULL = uniq(function (r) { return r[2] + '|' + r[3] + '|' + r[4]; });
  var U_YEAR = uniq(function (r) { return r[2].slice(0, 4) + '|' + r[3]; });
  var U_DEC = uniq(function (r) { return r[2].slice(0, 3) + '|' + r[3]; });
  var LINK = 0; /* the newsletter names row 0 */
  if (U_FULL !== 6 || U_YEAR !== 4 || U_DEC !== 2 || IDR[LINK][5] !== IDR[4][5]) throw new Error('hdp-identifiers: data drifted');
  var C_ROWS = range(IDR.length).map(function (i) { return 'hdp1-c-t-r' + i; });
  var C_ALL = ['hdp1-c-t', 'hdp1-c-pub', 'hdp1-c-u', 'hdp1-c-res', 'hdp1-c-note', 'hdp1-c-side', 'hdp1-c-moral'];
  var cell = function (i, k) { return 'hdp1-c-t-' + i + '-' + k; };
  /* paint the table: mode 0 raw · 1 ids marked · 2 ids removed · 3 all kinds marked · 4 birth year only */
  var cTable = function (a, mode, hot) {
    IDH.forEach(function (h, k) {
      var t = '';
      if (mode >= 1 && KIND[k] === 'id') t = 'red';
      if (mode >= 3 && KIND[k] === 'qi') t = 'amber';
      if (mode >= 3 && KIND[k] === 'sa') t = 'purple';
      tone(a, 'hdp1-c-t-h-' + k, t);
      IDR.forEach(function (r, i) {
        var gone = mode >= 2 && KIND[k] === 'id';
        var v = gone ? '—' : (mode >= 4 && k === 2 ? r[2].slice(0, 4) : r[k]);
        a.text(cell(i, k), v);
        tone(a, cell(i, k), mode === 1 && KIND[k] === 'id' ? 'red' : '');
        if (gone) a.add(cell(i, k), 'hdp-gone'); else a.rm(cell(i, k), 'hdp-gone');
      });
    });
    mark(a, C_ROWS, hot ? C_ROWS : [], 'hdp-hot');
    tone(a, C_ROWS, '');
  };
  var cSide = function (a, html) { a.text('hdp1-c-side', html); };
  S.push({
    level: 'core', id: 'hdp-identifiers', title: '識別子と準識別子', pillar: '身元', file: 'identifiers.md',
    tag: '氏名を消すだけでは足りません。生年月日、性別、郵便番号などの<b>準識別子</b>は、組み合わせで人を特定します。',
    code: N3.code,
    html: svg(wire('hdp1-c-lw', 'M 16 266 C 2 236 2 80 13 56', { cls: 'hdp-bad' })) +
      table('hdp1-c-t', 16, 16, IDW, IDH, IDR) +
      I('hdp1-c-pub', 16, 236, hd('地域のお知らせ（公開）') + '「160-0023の<b>森 ハナ</b>さん、1985年5月12日生まれ、お誕生日おめでとう！」', { w: 300, cls: 'card amber hidden' }) +
      I('hdp1-c-res', 330, 246, '<b>森 ハナ</b><br>→ 糖尿病', { w: 150, cls: 'card red hidden' }) +
      tag('hdp1-c-u', 16, 206, '', 'red', 300) +
      I('hdp1-c-note', 16, 236, hd('自由記述、「非識別化済み」の表') +
        '「<mark>みなみ小学校</mark>の教師である娘の<mark>アヤ</mark>さんに付き添われ来院。元<mark>消防署長</mark>。」', { w: 462, cls: 'card red hidden' }) +
      side('hdp1-c-side', 16, 290) +
      moral('hdp1-c-moral', '氏名を消すのは出発点：準識別子が組み合わさって身元になる'),
    steps: [
      { line: N3.at('h1'), say: 'あおばクリニックの小さな表です。どの列が<b>人を特定</b>しますか？', run: function (a) {
        cTable(a, 0);
        cSide(a, hd('3種類の列') + li('<b>直接識別子</b>：それだけで個人を指す。') + li('<b>準識別子</b>：組み合わせで人を特定する。') + li('<b>機微な属性</b>：守るべき事実。'));
        paint(a, C_ALL, 'hdp1-c-t hdp1-c-side'); wires(a, 'hdp1-c-lw', '');
      }, wait: 3400 },
      { line: N3.at('h2', 'p1', 'p2'), say: '<b>直接識別子</b>はそれだけで1人を指します：氏名、保険者番号、マイナンバー、電話、顔写真。', run: function (a) {
        cTable(a, 1);
        cSide(a, hd('直接識別子') + li('日本の<b>マイナンバー</b>（個人番号）や保険者番号は、1人に一つだけです。') + li('データを共有する前に、必ず削除するか置き換えます。'));
        paint(a, C_ALL, 'hdp1-c-t hdp1-c-side'); wires(a, 'hdp1-c-lw', '');
      }, wait: 3600 },
      { line: N3.at('h2'), say: 'これらを消すと、表は<b>匿名に見えます</b>。多くのチームがここで止まり、それが間違いです。', run: function (a) {
        cTable(a, 2);
        cSide(a, hd('安全に見えるが…') + li('氏名も番号もない。') + li('でも残ったものを見てください：正確な生年月日と郵便番号です。', 'hdp-no'));
        paint(a, C_ALL, 'hdp1-c-t hdp1-c-side'); wires(a, 'hdp1-c-lw', '');
      }, wait: 3400 },
      { line: N3.at('h3', 'p3', 'p4', 'h4', 'p5'), say: '<b>準識別子</b>（黄）は単独なら無害でも、合わさると特定につながります。<b>機微な属性</b>（紫）が守る対象です。', run: function (a) {
        cTable(a, 3);
        cSide(a, hd('準識別子') + li('誕生日、性別、郵便番号が同じ人はたくさんいます。') + li('<b>3つとも</b>同じ人は、ずっと少なくなります。') + li('受診日、職業、珍しい病気も同じです。'));
        paint(a, C_ALL, 'hdp1-c-t hdp1-c-side'); wires(a, 'hdp1-c-lw', '');
      }, wait: 3800 },
      { line: N3.at('p6'), say: fmt('数えてみましょう：<b>{t}行中{n}行</b>が、生年月日＋性別＋郵便番号で一意です。どの行も、ちょうど1人を指します。', { n: U_FULL, t: IDR.length }), run: function (a) {
        cTable(a, 3, true);
        a.text('hdp1-c-u', fmt('生年月日＋性別＋郵便番号で一意：{t}行中{n}行', { n: U_FULL, t: IDR.length }));
        cSide(a, hd('一意 = 見つけられる') + li('ある組み合わせが1回しか出なければ、それを知る人は誰でもその行を見つけられます。') + li('実際の人口でも、生年月日＋性別＋郵便番号は一意になることが多いです。'));
        paint(a, C_ALL, 'hdp1-c-t hdp1-c-u hdp1-c-side'); wires(a, 'hdp1-c-lw', '');
      }, wait: 3800 },
      { line: N3.at('p7'), say: '公開のお知らせに、彼女の氏名と生年月日、郵便番号が載っています。2つを<b>突き合わせる</b>と、診断に氏名が戻ります。', run: function (a) {
        cTable(a, 3, false);
        mark(a, C_ROWS, C_ROWS[LINK], 'hdp-hot');
        cSide(a, hd('突き合わせ攻撃') + li('ハッキングは不要：準識別子で結合するだけです。') + li('これを<b>再識別</b>と呼びます。', 'hdp-no'));
        paint(a, C_ALL, 'hdp1-c-t hdp1-c-pub hdp1-c-res hdp1-c-side'); wires(a, 'hdp1-c-lw', 'hdp1-c-lw');
      }, wait: 4000 },
      { line: N3.at('p6'), say: fmt('粗くしてみます：生まれ年＋性別だけでも、<b>{t}行中{n}行</b>がまだ一意です。年代にすると{d}行だけです。', { n: U_YEAR, t: IDR.length, d: U_DEC }), run: function (a) {
        cTable(a, 4, false);
        tone(a, 'hdp1-c-t-h-4', 'gray'); IDR.forEach(function (r, i) { a.text(cell(i, 4), '—'); a.add(cell(i, 4), 'hdp-gone'); });
        a.text('hdp1-c-u', fmt('生まれ年＋性別で一意：{t}行中{n}行', { n: U_YEAR, t: IDR.length }));
        cSide(a, hd('粗い = 安全、でも役に立ちにくい') + li('詳しさを減らすと、同じ組み合わせを共有する人が増えます。') + li('測り方は次のレベルで学びます：<b>k-匿名性</b>。'));
        paint(a, C_ALL, 'hdp1-c-t hdp1-c-u hdp1-c-side'); wires(a, 'hdp1-c-lw', '');
      }, wait: 4000 },
      { line: N3.at('h6', 'p8'), say: '識別子は、列をきれいにしたあとでも、<b>自由記述</b>、画像、機器のデータに隠れています。', run: function (a) {
        cTable(a, 2, false);
        cSide(a, hd('隠れた識別子') + li('医師は記録に名前、場所、職業を書きます。') + li('画像に顔が写ることも、機器のデータにシリアル番号が入ることもあります。') + li('自由記述と画像は別に確認するか、外します。'));
        paint(a, C_ALL, 'hdp1-c-t hdp1-c-note hdp1-c-side'); wires(a, 'hdp1-c-lw', '');
      }, wait: 4000 },
      { line: N3.at('h5', 'p6', 'p7'), say: 'どの列も<b>直接</b>、<b>準</b>、<b>機微</b>のどれかとして扱い、列ごとではなく組み合わせのリスクで判断します。', run: function (a) {
        cTable(a, 3, false);
        cSide(a, hd('チェックリスト') + li('1. 直接識別子を削除するか置き換える。') + li('2. 外部の人が知りうる準識別子を挙げる。') + li('3. 組み合わせがどれだけ一意かを測る。') + li('4. 自由記述と画像を確認する。'));
        paint(a, C_ALL, 'hdp1-c-t hdp1-c-side hdp1-c-moral'); wires(a, 'hdp1-c-lw', '');
      }, wait: 4200 }
    ]
  });

  /* ======================= 4. Who Is Who: Holders, Vendors and Third Parties ======================= */
  var N4 = notes('hdp-roles', [
    ['h1', '# 健康データをめぐる登場人物'],
    ['', ''],
    ['h2', '# 患者'],
    ['p1', '- データの本人'],
    ['p2', '- 開示、訂正、一部の利用停止を求められる'],
    ['', ''],
    ['h3', '# 病院'],
    ['p3', '- データを使う目的と方法を決める'],
    ['p4', '- 安全管理と職員に責任を持つ'],
    ['', ''],
    ['h4', '# 委託先'],
    ['p5', '- 病院の目的のためだけに働く'],
    ['p6', '- 病院は委託先を監督する'],
    ['', ''],
    ['h5', '# 第三者'],
    ['p7', '- 自分の目的のためにデータを使う'],
    ['p8', '- 同意か法的な方法が必要'],
    ['p9', '- 共同利用：公表したパートナー'],
    ['', ''],
    ['h6', '# 監督機関'],
    ['p10', '- 日本：個人情報保護委員会'],
    ['', ''],
    ['h7', '# 海外でも考え方は同じ'],
    ['p11', '- GDPR：管理者・処理者'],
    ['p12', '- HIPAA：対象事業者・ビジネスアソシエイト']
  ]);
  /* [icon, name, sub, x, y, w, tone] */
  var RN = [['🧑', '患者', '本人', 16, 172, 104, 'blue'], ['🏥', '病院', '目的を決める', 160, 172, 124, 'blue'],
    ['⚖️', '監督機関', '個人情報保護委員会', 160, 28, 124, 'gray'],
    ['☁️', 'クラウド電子カルテ事業者', 'システムを運用', 340, 40, 168, 'green'], ['🧪', '検査会社', '検体を検査', 340, 116, 168, 'green'],
    ['🎓', '大学', '自分の研究', 340, 238, 168, 'amber'], ['🏭', '製薬会社', '自社の製品', 340, 314, 168, 'amber']];
  var RW = ['M 120 204 L 158 204', 'M 284 194 C 310 194 314 72 338 72', 'M 284 200 C 312 200 316 148 338 148',
    'M 284 210 C 312 210 316 270 338 270', 'M 284 214 C 310 214 314 346 338 346', 'M 222 92 L 222 170'];
  var RW_CLS = ['', 'hdp-ok', 'hdp-ok', 'hdp-warn', 'hdp-warn', 'dashed'];
  /* classify: [flow, answer, tone] */
  var CLS = [['クラウド電子カルテが病院のシステムを運用', '委託', 'green'], ['製薬会社が自社の薬の研究に記録を求める', '第三者提供', 'amber'],
    ['系列病院、事前に公表済み', '共同利用', 'blue'], ['事業者が自社のAI製品を学習', '委託ではない！', 'red']];
  if (RN.length !== 7 || RW.length !== 6 || CLS.length !== 4) throw new Error('hdp-roles: data drifted');
  var D_N = range(RN.length).map(function (k) { return 'hdp1-d-n' + k; });
  var D_W = range(RW.length).map(function (k) { return 'hdp1-d-w' + k; });
  var D_C = range(CLS.length).map(function (k) { return 'hdp1-d-c' + k; });
  var D_ALL = D_N.concat(D_C, ['hdp1-d-g1', 'hdp1-d-g2', 'hdp1-d-cmp', 'hdp1-d-side', 'hdp1-d-moral']);
  var dSide = function (a, html) { a.text('hdp1-d-side', html); };
  var dOn = function (a, on) { mark(a, D_N, on, 'hdp-on'); };
  S.push({
    level: 'core', id: 'hdp-roles', title: '登場人物：保有者、委託先、第三者', pillar: '役割', file: 'roles.md',
    tag: '病院の<b>ために</b>働く事業者と、<b>自分のために</b>データを使う第三者は、同じではありません。',
    code: N4.code,
    html: I('hdp1-d-g1', 326, 18, '<span class="region-l">委託先</span>', { w: 196, h: 172, cls: 'hdp1-region hidden' }) +
      I('hdp1-d-g2', 326, 212, '<span class="region-l">第三者</span>', { w: 196, h: 172, cls: 'hdp1-region amber hidden' }) +
      svg(RW.map(function (d, k) { return wire('hdp1-d-w' + k, d, { cls: RW_CLS[k], marker: k === 5 ? 'none' : undefined }); }).join('')) +
      RN.map(function (n, k) { return node('hdp1-d-n' + k, n[3], n[4], n[5], n[0], n[1], n[2], n[6], 64); }).join('') +
      CLS.map(function (c, k) {
        return I('hdp1-d-c' + k, 16, 20 + k * 92, '<b>' + c[0] + '</b><br><span class="hdp-tag ' + c[2] + '">' + c[1] + '</span>', { w: 300, cls: 'card ' + c[2] + ' hdp-card hidden' });
      }).join('') +
      I('hdp1-d-cmp', 16, 30, hd('同じ役割、違う呼び名') +
        '<div class="hdp-tr hdp-th"><span style="width:96px">役割</span><span style="width:118px">日本 個人情報保護法</span><span style="width:108px">EU GDPR</span><span style="width:128px">米国 HIPAA</span></div>' +
        '<div class="hdp-tr"><span style="width:96px">決める側</span><span style="width:118px">個人情報取扱事業者</span><span style="width:108px">管理者</span><span style="width:128px">対象事業者</span></div>' +
        '<div class="hdp-tr"><span style="width:96px">代わりに働く</span><span style="width:118px">委託先</span><span style="width:108px">処理者</span><span style="width:128px">ビジネスアソシエイト</span></div>' +
        '<div class="hdp-tr"><span style="width:96px">契約</span><span style="width:118px">委託契約</span><span style="width:108px">第28条の条項</span><span style="width:128px">BAA</span></div>',
        { w: 478, cls: 'card gray hdp-card hdp1-cmp hidden' }) +
      side('hdp1-d-side', 16, 252) +
      moral('hdp1-d-moral', 'どの流れにも問う：誰の目的か、何が適法にしているか'),
    steps: [
      { line: N4.at('h1', 'h2', 'p1', 'p2'), say: '<b>患者</b>はデータの本人です。記録を見ること、訂正すること、一部の利用を止めることを求められます。', run: function (a) {
        dOn(a, D_N[0]);
        dSide(a, hd('患者') + li('<b>本人</b>（データ主体）とも呼びます。') + li('日本では、自分のデータの開示、訂正、一部の利用停止を求めることができます。'));
        paint(a, D_ALL, [D_N[0], 'hdp1-d-side']); wires(a, D_W, '');
      }, wait: 3400 },
      { line: N4.at('h3', 'p3', 'p4'), say: '<b>病院</b>はデータを使う目的と方法を決めるので、安全管理、職員、すべての委託先に責任を持ちます。', run: function (a) {
        dOn(a, D_N[1]);
        dSide(a, hd('病院') + li('患者に<b>利用目的</b>を伝える。') + li('データを安全に守り、職員を監督する。') + li('委託先が作業しても、責任は残る。'));
        paint(a, D_ALL, D_N.slice(0, 2).concat(['hdp1-d-side'])); wires(a, D_W, 'hdp1-d-w0');
      }, wait: 3600 },
      { line: N4.at('h4', 'p5'), say: 'クラウド電子カルテや検査会社などの<b>委託先</b>は、病院の目的のためだけにデータを扱います。', run: function (a) {
        dOn(a, [D_N[3], D_N[4]]);
        dSide(a, hd('委託') + li('日本の個人情報保護法では、自分の目的のために事業者にデータを渡すことは第三者提供に当たりません。') + li('なので、その受け渡しに患者の同意は必要ありません。', 'hdp-yes'));
        paint(a, D_ALL, D_N.slice(0, 2).concat(D_N.slice(3, 5), ['hdp1-d-g1', 'hdp1-d-side'])); wires(a, D_W, 'hdp1-d-w0 hdp1-d-w1 hdp1-d-w2');
        a.send('hdp1-d-n1', 'hdp1-d-n3', '▪');
      }, wait: 3800 },
      { line: N4.at('p6'), say: 'ただし病院は委託先を<b>監督</b>しなければなりません：慎重に選び、契約を結び、データの守り方を確認します。', run: function (a) {
        dOn(a, D_N[1]);
        dSide(a, hd('監督') + li('目的、安全管理、再委託、削除についての契約。') + li('定期的な確認や監査。') + li('データを自分のために使い回す事業者は、約束違反です。', 'hdp-no'));
        paint(a, D_ALL, D_N.slice(0, 2).concat(D_N.slice(3, 5), ['hdp1-d-g1', 'hdp1-d-side'])); wires(a, D_W, 'hdp1-d-w0 hdp1-d-w1 hdp1-d-w2');
      }, wait: 3600 },
      { line: N4.at('h5', 'p7', 'p8'), say: '大学や製薬会社などの<b>第三者</b>は、<b>自分の</b>目的でデータを使うので、同意かほかの法的な方法が必要です。', run: function (a) {
        dOn(a, [D_N[5], D_N[6]]);
        dSide(a, hd('第三者提供') + li('日本の健康データでは、個人情報保護法の<b>オプトアウト</b>は使えません。') + li('主な方法：同意、匿名加工情報、研究のルール、次世代医療基盤法などの特別な法律。'));
        paint(a, D_ALL, D_N.slice(0, 2).concat(D_N.slice(3), ['hdp1-d-g1', 'hdp1-d-g2', 'hdp1-d-side'])); wires(a, D_W, D_W.slice(0, 5));
      }, wait: 4200 },
      { line: N4.at('p9'), say: '<b>共同利用</b>なら、同じグループの病院など、名前を挙げたパートナーが事前に公表した範囲でデータを共有できます。', run: function (a) {
        dOn(a, D_N[1]);
        dSide(a, hd('共同利用') + li('事前に公表する：パートナー、データ項目、目的、責任者。') + li('何でも許されるわけではない：目的は公表した内容と一致する必要があります。'));
        paint(a, D_ALL, D_N.slice(0, 2).concat(D_N.slice(3), ['hdp1-d-g1', 'hdp1-d-g2', 'hdp1-d-side'])); wires(a, D_W, D_W.slice(0, 5));
      }, wait: 3800 },
      { line: N4.at('h6', 'p10'), say: '日本では<b>個人情報保護委員会</b>が監督し、健康データが漏えいしたときの報告を受けます。', run: function (a) {
        dOn(a, D_N[2]);
        dSide(a, hd('監督') + li('PPC：個人情報保護委員会。') + li('厚生労働省は、医療情報システムのガイドラインを加えています。'));
        paint(a, D_ALL, D_N.concat(['hdp1-d-g1', 'hdp1-d-g2', 'hdp1-d-side'])); wires(a, D_W, D_W);
      }, wait: 3600 },
      { line: N4.at('h7', 'p11', 'p12'), say: 'ほかの法律は<b>同じ役割を別の言葉で</b>呼びます：EUでは管理者と処理者、米国では対象事業者とビジネスアソシエイトです。', run: function (a) {
        dOn(a, []);
        dSide(a, hd('比較のためだけに') + li('法律ごとに細部は違う：ある国のルールを別の国にそのまま当てはめないこと。') + li('共通する考え方：誰が決めるか、誰が作業だけをするか。'));
        paint(a, D_ALL, 'hdp1-d-cmp hdp1-d-side'); wires(a, D_W, '');
      }, wait: 4000 },
      { line: N4.at('h4', 'h5', 'p9'), say: '確認：同じデータでも、委託、第三者提供、共同利用のどれにもなりえます。事業者が<b>自社の製品</b>に使えば、もう委託ではありません。', run: function (a) {
        dOn(a, []);
        dSide(a, hd('どの流れにも問う') + li('誰の<b>目的</b>か？') + li('どの<b>方法</b>で適法になるか？') + li('どの<b>契約</b>でカバーされるか？'));
        paint(a, D_ALL, D_C.concat(['hdp1-d-side', 'hdp1-d-moral'])); wires(a, D_W, '');
      }, wait: 4400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'hdp-why-special': {
      facts: [
        ['健康データ', '人の体や心についての情報：診断、薬、検査結果、遺伝情報、受診歴'],
        ['要配慮個人情報', '日本の個人情報保護法の区分「要配慮個人情報」。病歴や健康診断等の結果を含む'],
        ['特別な種類のデータ', '健康、遺伝、生体データなど機微なデータを指すEU GDPRの用語。例外に当たらない限り処理は禁止'],
        ['PHI', '米国HIPAAの用語：保険者、医療機関、その委託先が持つ保護対象の健康情報'],
        ['文脈的完全性', '情報が共有されたときの文脈に合う形で流れることこそプライバシーだ、という考え方']
      ],
      pitfalls: [
        '健康データを、分析やマーケティングのツールでほかの顧客データと同じように扱う。',
        '漏えいをセキュリティだけの問題と考える：患者にとっては長く続く個人的な害です。',
        '遺伝情報が家族のことでもあるのを忘れる。',
        '目的が終わったあとも「念のため」コピーを持ち続ける。'
      ],
      uses: [
        '健康関連の機能に公開前のプライバシーレビューが必要な理由を、製品チームに説明する。',
        'レポート用ダッシュボードに本当に必要な項目を決める。',
        '職員研修の「なぜ守るのか」の部分を書く。'
      ],
      interview: [
        { q: '健康データは、たとえば購買履歴より厳しく扱われるのはなぜ？', a: '漏えい後に変えられない私的な事実と身元を結びつけ、差別や偏見につながり、遺伝情報は家族にも影響するからです。だから日本の個人情報保護法などは、より厳しいルールの特別な区分を設けています。' },
        { q: '「特別」とは、決して使ってはいけないという意味？', a: 'いいえ。診療、研究、AIに役立ちます。目指すのは安全な利用です：明確な法的根拠、最小限のデータ、強い安全管理、そして集めたときの文脈の尊重です。' }
      ]
    },
    'hdp-data-journey': {
      facts: [
        ['一次利用', '集めた理由のためにデータを使うこと：患者の診療とその請求'],
        ['二次利用', 'それ以外のすべての利用：質の改善、研究、レジストリ、製品開発、AIの学習'],
        ['電子カルテ', '電子カルテ（電子カルテ）：記録、指示、結果、処方'],
        ['レセプト（レセプト）', '日本で医療機関が公的保険者に毎月送る請求。診断や治療が載る'],
        ['リアルワールドデータ（RWD）', '治験のデータではなく、日常の診療、レセプト、機器から得られるデータ']
      ],
      pitfalls: [
        '同じ病院の中での利用なら、自動的に一次利用だと考える。',
        'コピーを見失う：書き出し、スプレッドシート、テスト環境もコピーです。',
        'レセプトを「ただの請求」と扱う：診断が分かります。'
      ],
      uses: [
        'プライバシー影響評価の前に、データの流れ図を描く。',
        '患者から開示を求められたとき、どのシステムにデータがあるかを探す。',
        '製薬会社の顧客に、リアルワールドデータの出どころを説明する。'
      ],
      interview: [
        { q: '一次利用と二次利用の違いは？', a: '一次利用はデータを集めた理由、つまり患者の治療と請求です。二次利用はそれを超えるすべて、たとえば研究やAIの学習で、独自の法的根拠と安全策が必要です。' },
        { q: 'プロジェクトの前にデータの流れを描くのはなぜ？', a: 'コピーや受け渡しはどれも、データが漏れたり悪用されたりしうる地点です。図があれば、法的根拠、契約、安全管理がどこに必要か分かります。' }
      ]
    },
    'hdp-identifiers': {
      facts: [
        ['直接識別子', 'それだけで1人を指す値：氏名、保険者番号、マイナンバー、電話、顔写真'],
        ['準識別子', '多くの人が共有するが、組み合わせで特定する値：生年月日、性別、郵便番号、受診日、職業'],
        ['機微な属性', '秘密にすべき事実。診断や検査結果など'],
        ['突き合わせ攻撃', '公開された表を、準識別子でほかの情報源と結合し、氏名を戻すこと'],
        ['再識別', '非識別化されたはずの記録が誰のものかを突き止めること']
      ],
      pitfalls: [
        '氏名を消して、結果を匿名と呼ぶ。',
        '組み合わせではなく、列を一つずつ判断する。',
        '自由記述、画像、ファイルのメタデータを忘れる。',
        '外部の人がすでに知りうること（お知らせ、SNS、ニュース）を無視する。'
      ],
      uses: [
        '共有の依頼の前に、データセットの列を分類する。',
        '事業者の「匿名化済み」という書き出しを確認する。',
        '研究用に公開するとき、どの項目を一般化するかを選ぶ。'
      ],
      interview: [
        { q: '準識別子とは？例を挙げてください。', a: '単独では誰も指さないが、組み合わせで人を特定する値です。たとえば生年月日、性別、郵便番号、あるいは受診日と珍しい診断です。' },
        { q: '氏名を消すだけでは足りないのはなぜ？', a: '残った準識別子が一意であることが多く、公開リストなど別の情報源を持つ人は、それで結合して氏名を取り戻せるからです。' }
      ]
    },
    'hdp-roles': {
      facts: [
        ['個人情報取扱事業者', '個人情報を扱う組織を指す個人情報保護法の用語（個人情報取扱事業者）'],
        ['委託', '自分の目的の作業のために事業者にデータを渡すこと。委託元は委託先を監督する'],
        ['第三者提供', '他者が自分のために使うようデータを渡すこと。健康データなら同意かほかの法的な方法が必要'],
        ['共同利用（共同利用）', '事前に公表したパートナーの間で、公表した項目と目的の範囲で共有すること'],
        ['個人情報保護委員会', '個人情報保護委員会。日本のプライバシーの監督機関']
      ],
      pitfalls: [
        '委託契約のもとで、事業者が自社製品の改善にデータを使い回すのを許す。',
        '安全管理、再委託、削除の条項がない委託契約を結ぶ。',
        'EUや米国の役割名が、日本の法律にそのまま対応すると考える。'
      ],
      uses: [
        'データが病院を出る前に、正しい契約の種類を選ぶ。',
        'データの役割についての事業者アンケートに答える。',
        '顧客のデータで自社のモデルを当然には学習できない理由を、スタートアップに説明する。'
      ],
      interview: [
        { q: '日本での委託と第三者提供の違いは？', a: '委託では、事業者は病院の目的のためだけにデータを扱い、病院が監督します。第三者提供では、受け取る側が自分の目的に使い、健康データなら同意かほかの法的な方法が必要です。' },
        { q: '委託先がデータを漏らしたら、誰の責任？', a: '委託先は自らの失敗に責任を負いますが、病院も患者への責任を負い続け、委託先を適切に選び監督したことを示す必要があります。' }
      ]
    }
  });
})();
