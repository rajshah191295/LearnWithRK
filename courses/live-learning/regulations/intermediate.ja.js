/* Industry Regulations Overview track: Intermediate (level 'mid'): GDPR, Japan's APPI, HIPAA, PCI DSS essentials.
 * Stage is 800 x 450 px. NOTES panel; steps point at note lines by short keys (notes() below), so the Japanese
 * copy stays aligned. Jumps replay every step in instant mode. Shared stage kit: core.css (rgl-*); this level: rgl2-*.
 * People, companies and figures are fictional examples. General education, not legal advice; facts as of 2026. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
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
  var node = function (id, x, y, w, ico, title, sub, t) {
    return I(id, x, y, '<i class="rgl-ico">' + ico + '</i><b>' + title + '</b>' + (sub ? '<small id="' + id + '-s">' + sub + '</small>' : ''),
      { w: w, cls: 'card rgl-node ' + (t || 'gray') + ' hidden' });
  };
  var list = function (id, x, y, w, head, rows, t) {
    return I(id, x, y, '<div class="hd" id="' + id + '-h">' + head + '</div>' + rows.map(function (r, k) {
      return '<div class="rgl-row rgl-off ' + (r[3] || 'gray') + '" id="' + id + '-r' + k + '"><i id="' + id + '-r' + k + '-i">' + r[0] + '</i><span id="' + id + '-r' + k + '-t">' + r[1] + '</span>' +
        (r[2] ? '<em id="' + id + '-r' + k + '-e">' + r[2] + '</em>' : '') + '</div>';
    }).join(''), { w: w, cls: 'card ' + (t || 'gray') + ' hidden' });
  };
  var rows = function (a, id, ks) { a.show(id); ks.forEach(function (k) { a.rm(id + '-r' + k, 'rgl-off'); }); };
  var mark = function (a, id, k, t, sym) { tone(a, id + '-r' + k, t); if (sym) a.text(id + '-r' + k + '-i', sym); };
  var tag = function (id, x, y, text, t) { return I(id, x, y, text, { cls: 'rgl-tag ' + (t || 'gray') + ' hidden' }); };
  var fmt = function (s, n) { return s.replace('{n}', n); };
  var range = function (n) { var o = []; for (var k = 0; k < n; k++) o.push(k); return o; };

  var S = [];

  /* ======================= 1. GDPR Essentials ======================= */
  var N1 = notes('gdpr-essentials', [
    ['h1', '# GDPR の要点'],
    ['p1', 'EU の個人データ保護法、2018 年から適用'],
    ['', ''],
    ['h2', '# 誰が対象か'],
    ['p2', '- EU に拠点のある組織'],
    ['p3', '- EU の人に商品やサービスを提供する、'],
    ['p4', '  または行動を監視する、EU 外の組織'],
    ['', ''],
    ['h3', '# 7 つの原則'],
    ['p5', '- 適法性、公正性、透明性'],
    ['p6', '- 目的の限定、データの最小化'],
    ['p7', '- 正確性、保存期間の制限'],
    ['p8', '- 完全性と機密性'],
    ['p9', '- 説明責任：守っていると示せること'],
    ['', ''],
    ['h4', '# 目的ごとに法的根拠を'],
    ['p10', '- 同意、契約、法的義務、'],
    ['p11', '  生命に関わる利益、公共の任務、'],
    ['p12', '  正当な利益'],
    ['', ''],
    ['h5', '# 取り組みを示す'],
    ['p13', '- 処理活動の記録'],
    ['p14', '- 高リスクな処理には DPIA'],
    ['p15', '- 処理者との契約'],
    ['', ''],
    ['h6', '# 制裁金（上位区分）'],
    ['p16', '- 最大 €20M または世界の年間売上高の'],
    ['p17', '  4% のいずれか高い方']
  ]);
  var PRIN = ['適法性、公正性、透明性', '目的の限定', 'データの最小化', '正確性', '保存期間の制限', '完全性と機密性', '説明責任'];
  var BASES = [['📦', '注文の配送', '契約'], ['🧾', '請求書の保存', '法的義務'], ['🛡️', '不正利用のチェック', '正当な利益'], ['✉️', 'メールマガジン', '同意']];
  /* fictional group turnover in € millions; the upper-tier cap is the higher of €20M and 4% */
  var TURN = 800, CAP = 20, PCT = 4;
  var pctFine = TURN * PCT / 100, maxFine = Math.max(CAP, pctFine);
  if (PRIN.length !== 7 || BASES.length !== 4 || pctFine !== 32 || maxFine !== 32) throw new Error('gdpr-essentials: data');
  S.push({
    level: 'mid', id: 'gdpr-essentials', title: 'GDPR の要点', pillar: 'GDPR', file: 'gdpr-essentials.md',
    tag: 'GDPR の対象、<b>7 つの原則</b>、目的ごとの<b>法的根拠</b>、そして守っていることの証明。',
    code: N1.code,
    html:
      svg(wire('rgl2-gd-w', 'M 170 64 L 216 64')) +
      node('rgl2-gd-k', 18, 24, 150, '🏪', 'KumoCart', '日本・東京', 'gray') +
      node('rgl2-gd-c', 220, 24, 150, '🧑', '顧客', 'ドイツ・ベルリン', 'gray') +
      tag('rgl2-gd-tag', 18, 124, 'GDPR が適用：EU の人に販売している', 'blue') +
      list('rgl2-gd-pr', 400, 24, 380, '7 つの原則', PRIN.map(function (p, k) { return [String(k + 1), p, '', 'blue']; }), 'blue') +
      list('rgl2-gd-lb', 18, 166, 360, '目的 → 法的根拠', BASES.map(function (b) { return [b[0], b[1], b[2], 'purple']; }), 'purple') +
      I('rgl2-gd-fine', 18, 166, '<div class="hd">制裁金の上限（上位区分）· 売上高 €' + TURN + 'M</div><div class="rgl2-fine">' +
        '<div class="rgl-bar"><span>固定額</span><div class="rgl-track"><i class="rgl-fill amber" id="rgl2-gd-f0"></i></div><b>€' + CAP + 'M</b></div>' +
        '<div class="rgl-bar"><span>' + PCT + '%（売上高比）</span><div class="rgl-track"><i class="rgl-fill red" id="rgl2-gd-f1"></i></div><b>€' + pctFine + 'M</b></div></div>' +
        '<div class="rgl-note">上限は<b>高い方</b>：€' + maxFine + 'M.</div>', { w: 360, cls: 'card red hidden' }) +
      list('rgl2-gd-ac', 400, 24, 380, '説明責任：取り組みを示す', [['📒', '処理活動の記録', '', 'green'], ['⚖️', '高リスクな処理の DPIA', '', 'green'], ['📝', '処理者との契約', '', 'green']], 'green') +
      moral('rgl2-gd-moral', 'データを持つ理由を知り、それを証明できるように'),
    steps: [
      { line: N1.at('h1', 'p1'), say: '<b>GDPR</b> は EU のデータ保護法で、2018 年 5 月から適用されています。KumoCart は東京にありますが、ベルリンの顧客が注文します。', run: function (a) {
        a.show('rgl2-gd-k rgl2-gd-c'); a.draw('rgl2-gd-w'); a.send('rgl2-gd-c', 'rgl2-gd-k', '注文');
      }, wait: 3600 },
      { line: N1.at('h2', 'p2', 'p3', 'p4'), say: 'GDPR は、EU の人に商品やサービスを提供する、または行動を監視する<b>EU 外</b>の企業も対象にします。だからここでも適用されます。', run: function (a) {
        tone(a, 'rgl2-gd-c rgl2-gd-k', 'blue'); a.show('rgl2-gd-tag');
      }, wait: 3800 },
      { line: N1.at('h3', 'p5', 'p6'), say: '7 つの原則があらゆる利用の指針です。まず<b>適法・公正・透明</b>であること、データは<b>目的</b>の範囲だけで使うこと、必要な分だけ集めること。', run: function (a) {
        rows(a, 'rgl2-gd-pr', [0, 1, 2]);
      }, wait: 3800 },
      { line: N1.at('p7', 'p8', 'p9'), say: '次に<b>正確</b>に保ち、必要以上に長く持たず、<b>安全</b>に管理し、これらを実行していると<b>示せる</b>ようにします。', run: function (a) {
        rows(a, 'rgl2-gd-pr', [3, 4, 5, 6]);
      }, wait: 3800 },
      { line: N1.at('h4', 'p10', 'p11', 'p12'), say: 'すべての目的に 6 つの<b>法的根拠</b>のいずれかが必要です。配送は<b>契約</b>、請求書の保存は<b>法的義務</b>、不正チェックは<b>正当な利益</b>です。', run: function (a) {
        rows(a, 'rgl2-gd-lb', [0, 1, 2]);
      }, wait: 4000 },
      { line: N1.at('p10'), say: '<b>同意</b>を使うのはメールマガジンだけです。同意は 6 つの根拠の 1 つで、何にでも使う既定値ではありません。', run: function (a) {
        rows(a, 'rgl2-gd-lb', [3]); a.add('rgl2-gd-lb-r3', 'rgl-hot');
      }, wait: 3400 },
      { line: N1.at('h5', 'p13', 'p14', 'p15'), say: '<b>説明責任</b>とは、実態と合った記録のことです。処理活動の記録、高リスクな利用の DPIA、処理者との契約です。', run: function (a) {
        a.rm('rgl2-gd-lb-r3', 'rgl-hot'); a.hide('rgl2-gd-pr'); rows(a, 'rgl2-gd-ac', [0, 1, 2]);
      }, wait: 3800 },
      { line: N1.at('h6', 'p16', 'p17'), say: '上位区分の制裁金は最大 €' + CAP + 'M または世界売上高の ' + PCT + '%、<b>いずれか高い方</b>です。売上高 €' + TURN + 'M のグループなら €' + maxFine + 'M.', run: function (a) {
        a.hide('rgl2-gd-lb'); a.show('rgl2-gd-fine');
        a.later(200, function () { a.css('rgl2-gd-f0', 'width', Math.round(CAP / maxFine * 100) + '%'); a.css('rgl2-gd-f1', 'width', '100%'); });
      }, wait: 4000 },
      { say: 'データを持つ<b>理由</b>を知り、それを<b>証明</b>できるように。', run: function (a) {
        a.show('rgl2-gd-moral');
      }, wait: 3200 }
    ]
  });

  /* ======================= 2. Japan APPI Essentials ======================= */
  var N2 = notes('appi-essentials', [
    ['h1', '# 日本の APPI の要点'],
    ['p1', '個人情報の保護に関する法律'],
    ['p2', '（個人情報保護法）、所管は個人情報保護委員会'],
    ['p3', '規模を問わず、すべての事業者に適用'],
    ['', ''],
    ['h2', '# 利用目的'],
    ['p4', '- 特定し、公表するか本人に通知する'],
    ['p5', '- その範囲内でだけ利用する'],
    ['p6', '- 要配慮個人情報：取得の前に同意'],
    ['', ''],
    ['h3', '# データを他者に渡すとき'],
    ['p7', '- 委託：第三者には当たらない'],
    ['p8', '  ただし委託先の監督が必要'],
    ['p9', '- 第三者提供：原則として事前の同意'],
    ['p10', '- 外国にある第三者：その国の情報を示した'],
    ['p11', '  うえでの同意、または相当措置の体制'],
    ['', ''],
    ['h4', '# 漏えい等（2022 年 4 月から）'],
    ['p12', '- 個人情報保護委員会へ報告し、本人に通知'],
    ['p13', '- 例：要配慮情報、財産的被害のおそれ、'],
    ['p14', '  不正アクセス、1,000 人超'],
    ['p15', '- 速報の後、確報は 30 日以内'],
    ['', ''],
    ['h5', '# 本人の権利'],
    ['p16', '- 開示、訂正'],
    ['p17', '- 定められた場合の利用停止・消去']
  ]);
  /* fictional breach: records exposed; the APPI count threshold is "more than 1,000 people" */
  var EXPOSED = 1240, THRESH = 1000, QUICK = 3, FINAL = 30;
  if (!(EXPOSED > THRESH) || QUICK >= FINAL) throw new Error('appi-essentials: data');
  var REC2 = [['rgl2-ap-o', '🚚', 'SokuBin 配送', '委託'], ['rgl2-ap-t', '🏷️', '提携ブランド', '第三者'], ['rgl2-ap-f', '📈', '米国の分析会社', '外国の第三者']];
  var cm = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var pctA = function (d) { return (d / FINAL * 100) + '%'; };
  S.push({
    level: 'mid', id: 'appi-essentials', title: '日本の APPI の要点', pillar: 'APPI', file: 'appi-essentials.md',
    tag: '日本のプライバシー法：<b>利用目的</b>の公表、第三者提供の前の<b>同意</b>、そして個人情報保護委員会への漏えい等報告。',
    code: N2.code,
    html:
      svg(wire('rgl2-ap-w0', 'M 132 64 L 166 64') + wire('rgl2-ap-w1', 'M 322 60 L 596 52') + wire('rgl2-ap-w2', 'M 322 72 L 596 152') + wire('rgl2-ap-w3', 'M 322 84 L 596 252')) +
      node('rgl2-ap-c', 18, 24, 112, '🧑', '顧客', '大阪', 'gray') +
      node('rgl2-ap-k', 170, 24, 150, '🏪', 'KumoCart', '個人情報取扱事業者', 'gray') +
      REC2.map(function (r, k) { return node(r[0], 600, 6 + k * 100, 180, r[1], r[2], r[3], 'gray'); }).join('') +
      list('rgl2-ap-pu', 18, 124, 330, '利用目的', [['1', '公表済み：注文の配送、サポート、メールでのお知らせ', '', 'blue'],
        ['2', 'その目的の範囲内でだけ利用', '', 'blue'], ['!', '要配慮個人情報：取得には同意', '', 'red']], 'blue') +
      I('rgl2-ap-br', 18, 290, '<div class="hd">漏えい：顧客 ' + cm(EXPOSED) + ' 人のデータが流出 (> ' + cm(THRESH) + ')</div><div class="rgl-axis">' +
        '<div class="rgl-mk red" style="left:0"><b>' + fmt('{n} 日目', 0) + '</b></div>' +
        '<div class="rgl-mk rgl-mk-l amber rgl-off" id="rgl2-ap-m0" style="left:' + pctA(QUICK) + '"><b>' + fmt('約 {n} 日目', QUICK) + '</b><small>速報</small></div>' +
        '<div class="rgl-mk rgl-mk-r green rgl-off" id="rgl2-ap-m1" style="left:100%"><b>' + fmt('{n} 日目', FINAL) + '</b><small>確報</small></div></div>',
        { w: 560, cls: 'card red hidden' }) +
      list('rgl2-ap-rt', 18, 290, 560, '本人の権利', [['1', '開示（電磁的方法を含む）', '', 'purple'], ['2', '訂正、定められた場合の利用停止・消去', '', 'purple']], 'purple') +
      moral('rgl2-ap-moral', '理由を示し、その範囲を守り、共有の前に同意を'),
    steps: [
      { line: N2.at('h1', 'p1', 'p2', 'p3'), say: '日本の <b>APPI</b>（個人情報保護法）は個人情報保護委員会（<b>PPC</b>）が所管します。個人情報を扱うすべての事業者に適用されます。', run: function (a) {
        a.show('rgl2-ap-c rgl2-ap-k'); a.draw('rgl2-ap-w0');
      }, wait: 3800 },
      { line: N2.at('h2', 'p4', 'p5'), say: 'まず<b>利用目的</b>です。特定し、公表するか本人に通知し、その範囲内でだけデータを使います。', run: function (a) {
        rows(a, 'rgl2-ap-pu', [0, 1]); a.send('rgl2-ap-c', 'rgl2-ap-k', '氏名、住所'); tone(a, 'rgl2-ap-k', 'blue');
      }, wait: 3800 },
      { line: N2.at('p6'), say: '病歴などの<b>要配慮個人情報</b>は、取得する前の段階で本人の同意が必要です。', run: function (a) {
        rows(a, 'rgl2-ap-pu', [2]); a.add('rgl2-ap-pu-r2', 'rgl-hot');
      }, wait: 3800 },
      { line: N2.at('h3', 'p7', 'p8'), say: 'KumoCart は注文の配送のため、配送会社に住所を渡します。これは<b>委託</b>です。第三者には当たりませんが、KumoCart は委託先を監督しなければなりません。', run: function (a) {
        a.rm('rgl2-ap-pu-r2', 'rgl-hot'); a.show('rgl2-ap-o'); a.draw('rgl2-ap-w1'); tone(a, 'rgl2-ap-o', 'green');
        a.send('rgl2-ap-k', 'rgl2-ap-o', '住所');
      }, wait: 4000 },
      { line: N2.at('p9'), say: '顧客リストを<b>提携ブランド</b>の自社利用のために渡すのは第三者提供です。原則として<b>事前の同意</b>が必要です。', run: function (a) {
        a.show('rgl2-ap-t'); a.draw('rgl2-ap-w2'); tone(a, 'rgl2-ap-t', 'amber'); a.text('rgl2-ap-t-s', 'まず同意');
      }, wait: 3800 },
      { line: N2.at('p10', 'p11'), say: '<b>外国</b>にある第三者には、その国の制度に関する情報を示したうえでの同意が必要です。ただし、その国が認められている場合（EU など）や、移転先に相当措置の体制がある場合は別です。', run: function (a) {
        a.show('rgl2-ap-f'); a.draw('rgl2-ap-w3'); tone(a, 'rgl2-ap-f', 'amber'); a.text('rgl2-ap-f-s', '同意 + 国の情報');
      }, wait: 4200 },
      { line: N2.at('h4', 'p12', 'p13', 'p14'), say: '漏えいで <b>' + cm(EXPOSED) + '</b> 人の顧客のデータが流出しました。1,000 人超なので、個人情報保護委員会への<b>報告</b>と本人への通知が必要です。', run: function (a) {
        a.show('rgl2-ap-br');
      }, wait: 3800 },
      { line: N2.at('p15'), say: 'まず<b>速報</b>を出し（実務上は数日以内）、次に<b>確報</b>を ' + FINAL + ' 日以内に出します。', run: function (a) {
        a.rm('rgl2-ap-m0', 'rgl-off'); a.later(500, function () { a.rm('rgl2-ap-m1', 'rgl-off'); });
      }, wait: 3800 },
      { line: N2.at('h5', 'p16', 'p17'), say: '本人は自分のデータの<b>開示</b>、訂正、そして定められた場合には KumoCart に利用停止や消去を求めることができます。', run: function (a) {
        a.hide('rgl2-ap-br'); rows(a, 'rgl2-ap-rt', [0, 1]);
      }, wait: 3800 },
      { say: '<b>理由</b>を示し、その範囲を守り、<b>共有の前に同意</b>を。', run: function (a) {
        a.show('rgl2-ap-moral');
      }, wait: 3200 }
    ]
  });

  /* ======================= 3. HIPAA Essentials ======================= */
  var N3 = notes('hipaa-essentials', [
    ['h1', '# HIPAA の要点（米国の医療）'],
    ['p1', '1996 年の連邦法、所管は HHS の公民権局（OCR）'],
    ['', ''],
    ['h2', '# 誰が従うのか'],
    ['p2', '- 対象事業者：医療保険、クリアリング'],
    ['p3', '  ハウス、電子的に請求する医療提供者'],
    ['p4', '- 事業提携者（BAA を締結）'],
    ['', ''],
    ['h3', '# PHI'],
    ['p5', '- 健康情報 + 本人を特定できるもの'],
    ['p6', '- 匿名加工（非識別化）したデータは PHI ではない'],
    ['', ''],
    ['h4', '# 必要最小限'],
    ['p7', '- 各役割は業務に必要なものだけ見る'],
    ['', ''],
    ['h5', '# セキュリティ規則の保護措置'],
    ['p8', '- 管理的、物理的、技術的'],
    ['', ''],
    ['h6', '# 漏えい通知'],
    ['p9', '- 本人へ：遅くとも 60 日以内'],
    ['p10', '- 1 つの州で 500 人以上：メディアと HHS にも'],
    ['', ''],
    ['h7', '# 全員が対象ではない'],
    ['p11', '- 消費者向けの健康アプリは通常対象外'],
    ['p12', '  （ほかの法律は適用されうる）']
  ]);
  /* fictional breach at Hoshi Clinic US: patients affected in one state */
  var HPAT = 620, MEDIA = 500, HDAYS = 60;
  if (!(HPAT >= MEDIA) || HDAYS !== 60) throw new Error('hipaa-essentials: data');
  S.push({
    level: 'mid', id: 'hipaa-essentials', title: 'HIPAA の要点', pillar: 'HIPAA', file: 'hipaa-essentials.md',
    tag: 'HIPAA は、米国の医療提供者、保険者とその委託先が持つ<b>健康情報</b>を守ります。誰が何を見るか、どう守るか、漏えい時の通知です。',
    code: N3.code,
    html:
      svg(wire('rgl2-hp-w', 'M 190 64 L 236 64')) +
      node('rgl2-hp-c', 18, 24, 170, '🏥', 'Hoshi Clinic US', '対象事業者', 'gray') +
      node('rgl2-hp-v', 240, 24, 170, '☁️', 'CloudChart', '事業提携者', 'gray') +
      tag('rgl2-hp-baa', 250, 122, '✓ BAA 締結済み', 'green') +
      node('rgl2-hp-app', 600, 24, 180, '📱', 'StepJoy アプリ', '一般向けヘルスケア', 'gray') +
      list('rgl2-hp-phi', 18, 152, 370, 'PHI か？', [['✓', '患者の氏名 + 診断', 'PHI', 'red'], ['✓', '患者 ID + 予約日', 'PHI', 'red'],
        ['✗', '平均待ち時間、識別子なし', 'PHI ではない', 'green']], 'gray') +
      list('rgl2-hp-mn', 410, 152, 370, '受付担当の画面', [['✓', '氏名、予約時間', '必要', 'green'], ['✗', '診断、検査結果', '非表示', 'gray']], 'blue') +
      I('rgl2-hp-sg', 18, 152, '<div class="hd">セキュリティ規則の保護措置</div><div class="rgl2-grid">' +
        '<div class="blue"><b>管理的</b>リスク分析、研修</div><div class="amber"><b>物理的</b>施錠した部屋、端末</div><div class="purple"><b>技術的</b>アクセス制御、監査ログ</div></div>',
        { w: 370, cls: 'card gray hidden' }) +
      list('rgl2-hp-bn', 410, 286, 370, '漏えい：1 つの州で患者 ' + HPAT + ' 人', [['1', '患者へ通知：遅くとも ' + HDAYS + ' 日以内', '', 'red'],
        ['2', 'HHS と地元メディアにも通知 (' + MEDIA + '+)', '', 'red']], 'red') +
      moral('rgl2-hp-moral', '健康データ：最小限のアクセス、強い保護措置、迅速な通知'),
    steps: [
      { line: N3.at('h1', 'p1'), say: '<b>HIPAA</b> は米国の健康情報に関する連邦法で、HHS 公民権局が所管します。Hoshi Clinic US を見てみましょう。', run: function (a) {
        a.show('rgl2-hp-c');
      }, wait: 3400 },
      { line: N3.at('h2', 'p2', 'p3'), say: '対象は<b>対象事業者</b>です。医療保険、クリアリングハウス、電子的に請求する医療提供者。このクリニックもその 1 つです。', run: function (a) {
        tone(a, 'rgl2-hp-c', 'blue');
      }, wait: 3400 },
      { line: N3.at('p4'), say: 'CloudChart はクリニックの記録を保管します。<b>事業提携者</b>なので、データが動く前に両者で <b>BAA</b> を結びます。', run: function (a) {
        a.show('rgl2-hp-v rgl2-hp-baa'); a.draw('rgl2-hp-w'); tone(a, 'rgl2-hp-v', 'blue');
        a.send('rgl2-hp-c', 'rgl2-hp-v', '記録');
      }, wait: 3800 },
      { line: N3.at('h3', 'p5'), say: '<b>PHI</b> とは、患者を特定できるものにひも付いた健康情報です。氏名と診断、ID と受診日などです。', run: function (a) {
        rows(a, 'rgl2-hp-phi', [0, 1]);
      }, wait: 3800 },
      { line: N3.at('p6'), say: '識別子のない平均待ち時間は <b>PHI ではありません</b>。適切に非識別化したデータはプライバシー規則の対象外です。', run: function (a) {
        rows(a, 'rgl2-hp-phi', [2]);
      }, wait: 3400 },
      { line: N3.at('h4', 'p7'), say: '<b>必要最小限</b>：受付担当は氏名と時間を見ますが、診断は見ません。各役割は業務に必要なものだけを得ます。', run: function (a) {
        rows(a, 'rgl2-hp-mn', [0, 1]);
      }, wait: 3600 },
      { line: N3.at('h5', 'p8'), say: 'セキュリティ規則は、電子的な PHI に 3 種類の<b>保護措置</b>を求めます。管理的、物理的、技術的です。', run: function (a) {
        a.hide('rgl2-hp-phi'); a.show('rgl2-hp-sg');
      }, wait: 3600 },
      { line: N3.at('h6', 'p9', 'p10'), say: 'ノート PC が盗まれ、<b>' + HPAT + '</b> 人の患者の記録が漏えいしました。患者には <b>' + HDAYS + ' 日以内</b>に通知が必要です。1 つの州で ' + MEDIA + '人以上なので、HHS とメディアにも通知します。', run: function (a) {
        rows(a, 'rgl2-hp-bn', [0, 1]);
      }, wait: 4000 },
      { line: N3.at('h7', 'p11', 'p12'), say: '対象事業者でも事業提携者でもない消費者向けの<b>健康アプリ</b>は、通常 HIPAA の対象外です。ほかの法律は適用されることがあります。', run: function (a) {
        a.show('rgl2-hp-app');
      }, wait: 3600 },
      { say: '健康データ：<b>最小限のアクセス</b>、強い保護措置、迅速な通知。', run: function (a) {
        a.show('rgl2-hp-moral');
      }, wait: 3200 }
    ]
  });

  /* ======================= 4. PCI DSS Essentials ======================= */
  var N4 = notes('pci-dss-essentials', [
    ['h1', '# PCI DSS の要点'],
    ['p1', 'カードを扱うすべての事業者のセキュリティ基準'],
    ['p2', 'PCI SSC が策定、契約により拘束'],
    ['p3', '現行版：4.0.1（2026 年時点）'],
    ['', ''],
    ['h2', '# 対象範囲（スコープ）'],
    ['p4', '- カードデータを保存・処理・送信する'],
    ['p5', '  システムと、それにつながるシステム'],
    ['', ''],
    ['h3', '# 保存してよいもの'],
    ['p6', '- カード番号（PAN）：読めない形でのみ'],
    ['p7', '- 表示は最大で先頭 6 桁と末尾 4 桁'],
    ['p8', '- CVV2 / PIN：オーソリ後は保存禁止'],
    ['', ''],
    ['h4', '# スコープを小さくする'],
    ['p9', '- 決済代行のホスト型決済ページやフィールド'],
    ['p10', '- カード番号ではなくトークンを保存'],
    ['', ''],
    ['h5', '# 12 の要件、6 つの目標'],
    ['p11', '- ネットワーク、データ、脆弱性、'],
    ['p12', '  アクセス、監視、ポリシー'],
    ['', ''],
    ['h6', '# 証明する'],
    ['p13', '- 自己問診（SAQ）または審査（ROC）'],
    ['p14', '- 日本：割賦販売法が加盟店に求めるのは'],
    ['p15', '  カード情報の非保持化か PCI DSS 準拠']
  ]);
  var PAN = '4000 1234 5678 9010';
  var digits = PAN.replace(/ /g, '');
  var masked = digits.slice(0, 6) + '******' + digits.slice(-4);
  var maskedShow = masked.replace(/(.{4})/g, '$1 ').trim();
  if (digits.length !== 16 || maskedShow !== '4000 12** **** 9010') throw new Error('pci-dss-essentials: data');
  var GOALS = ['安全なネットワーク', 'アカウントデータの保護', '脆弱性の管理', '強固なアクセス制御', '監視とテスト', 'セキュリティポリシー'];
  var REQS = [2, 2, 2, 3, 2, 1];
  if (GOALS.length !== 6 || REQS.reduce(function (s, v) { return s + v; }, 0) !== 12) throw new Error('pci-dss-essentials: goals');
  var PNODES = [['rgl2-pc-b', '🧑‍💻', 'ブラウザ', '決済画面'], ['rgl2-pc-s', '🖥️', 'KumoCart サーバー', 'ネットショップ'], ['rgl2-pc-p', '💳', 'PayRiver', '決済代行会社'], ['rgl2-pc-n', '🏦', 'カード発行会社', 'カード発行会社']];
  S.push({
    level: 'mid', id: 'pci-dss-essentials', title: 'PCI DSS の要点', pillar: 'PCI DSS', file: 'pci-dss-essentials.md',
    tag: 'カードデータのルール：<b>スコープ</b>を把握し、<b>CVV</b> は保存せず、<b>トークン</b>でスコープを小さくします。',
    code: N4.code,
    html:
      I('rgl2-pc-cde', 196, 12, 196, 106, '<span>対象範囲（CDE）</span>', { cls: 'rgl2-cde hidden' }) +
      svg(wire('rgl2-pc-w0', 'M 158 64 L 204 64') + wire('rgl2-pc-w1', 'M 384 64 L 424 64') + wire('rgl2-pc-w2', 'M 590 64 L 632 64') +
        wire('rgl2-pc-w3', 'M 90 108 C 90 140, 500 140, 506 110', { cls: 'dashed' })) +
      PNODES.map(function (n, k) { return node(n[0], [18, 208, 428, 636][k], 24, [138, 174, 160, 144][k], n[1], n[2], n[3], 'gray'); }).join('') +
      list('rgl2-pc-cd', 18, 160, 380, 'KumoCart のカードデータ', [['#', 'カード番号（PAN）· <span class="rgl2-pan" id="rgl2-pc-pan">' + PAN + '</span>', '保存？', 'gray'],
        ['#', '氏名、有効期限', '保護すれば可', 'gray'], ['#', 'CVV2 · <span class="rgl2-pan">123</span>', '保存？', 'gray']], 'gray') +
      list('rgl2-pc-go', 420, 160, 360, '6 つの目標と 12 の要件', GOALS.map(function (g, k) { return [String(REQS[k]), g, '', 'blue']; }), 'blue') +
      tag('rgl2-pc-tok', 210, 132, 'トークン tok_8f2c', 'green') +
      list('rgl2-pc-pr', 18, 160, 380, '証明する', [['✓', 'SAQ（自己問診）または QSA による ROC', '', 'purple'], ['🇯🇵', '日本：カード情報を保持しないか、PCI DSS に準拠', '', 'purple']], 'purple') +
      moral('rgl2-pc-moral', 'いちばん安全なカード番号は、一度も触れないもの'),
    steps: [
      { line: N4.at('h1', 'p1', 'p2', 'p3'), say: '<b>PCI DSS</b> はカード業界のセキュリティ基準です。法律ではなく、加盟店はカード会社や決済代行との契約を通じて受け入れます。', run: function (a) {
        a.show('rgl2-pc-b rgl2-pc-s rgl2-pc-p rgl2-pc-n'); a.draw('rgl2-pc-w0 rgl2-pc-w1 rgl2-pc-w2');
      }, wait: 3800 },
      { line: N4.at('h2', 'p4', 'p5'), say: 'KumoCart の決済画面は、カード番号を自社サーバーに送っています。するとそのサーバーは<b>スコープ</b>内、つまりカード会員データ環境（CDE）になります。', run: function (a) {
        a.send('rgl2-pc-b', 'rgl2-pc-s', 'カード番号', 'bad');
        a.later(600, function () { a.show('rgl2-pc-cde'); tone(a, 'rgl2-pc-s', 'red'); a.text('rgl2-pc-s-s', 'スコープ内'); });
      }, wait: 3800 },
      { line: N4.at('h3', 'p6'), say: '何を保存してよいか？<b>カード番号</b>は読めない形でのみ：ハッシュ化、トランケーション、トークン化、強力な暗号化です。', run: function (a) {
        rows(a, 'rgl2-pc-cd', [0, 1]);
      }, wait: 3600 },
      { line: N4.at('p7'), say: '画面や控えに表示するのは、<b>最大でも</b>先頭 6 桁と末尾 4 桁です。', run: function (a) {
        a.set('rgl2-pc-pan', maskedShow); mark(a, 'rgl2-pc-cd', 0, 'green', '✓'); a.text('rgl2-pc-cd-r0-e', 'マスク済み');
        mark(a, 'rgl2-pc-cd', 1, 'green', '✓');
      }, wait: 3400 },
      { line: N4.at('p8'), say: '<b>CVV2</b> と PIN は、オーソリ後に<b>決して</b>保存してはいけません。暗号化してもだめです。', run: function (a) {
        rows(a, 'rgl2-pc-cd', [2]); mark(a, 'rgl2-pc-cd', 2, 'red', '✗'); a.add('rgl2-pc-cd-r2', 'rgl-x'); a.text('rgl2-pc-cd-r2-e', '保存不可');
      }, wait: 3600 },
      { line: N4.at('h4', 'p9', 'p10'), say: 'よりよい方法：PayRiver の<b>ホスト型決済フィールド</b>。カードは直接 PayRiver に送られ、KumoCart は<b>トークン</b>だけを持ちます。', run: function (a) {
        a.draw('rgl2-pc-w3'); a.send('rgl2-pc-b', 'rgl2-pc-p', 'カード番号');
        a.later(700, function () {
          a.hide('rgl2-pc-cde'); tone(a, 'rgl2-pc-s', 'green'); a.text('rgl2-pc-s-s', 'スコープが大幅に縮小');
          a.show('rgl2-pc-tok'); a.send('rgl2-pc-p', 'rgl2-pc-s', 'トークン', 'ok');
        });
      }, wait: 4000 },
      { line: N4.at('h5', 'p11', 'p12'), say: 'この基準には <b>6 つの目標</b>にまとめられた <b>12 の要件</b>があり、ネットワークのセキュリティから監視、ポリシーまでを扱います。', run: function (a) {
        rows(a, 'rgl2-pc-go', range(GOALS.length));
      }, wait: 3800 },
      { line: N4.at('h6', 'p13', 'p14', 'p15'), say: '加盟店は<b>自己問診</b>か審査報告書で準拠を示します。日本では割賦販売法により、カード情報を<b>保持しない</b>か、PCI DSS に準拠することが求められます。', run: function (a) {
        a.hide('rgl2-pc-cd'); rows(a, 'rgl2-pc-pr', [0, 1]);
      }, wait: 4200 },
      { say: 'いちばん安全なカード番号は、<b>一度も触れない</b>もの。', run: function (a) {
        a.show('rgl2-pc-moral');
      }, wait: 3200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'gdpr-essentials': {
      facts: [
        ['GDPR', '規則（EU）2016/679、2018 年 5 月 25 日から適用'],
        ['地理的な適用範囲', 'EU 内の拠点に加え、EU の人に商品やサービスを提供する、または行動を監視する EU 外の組織'],
        ['法的根拠', '同意、契約、法的義務、生命に関わる利益、公共の任務、正当な利益'],
        ['DPIA', 'データ保護影響評価。高リスクな処理の前に必要'],
        ['処理活動の記録', '何を、なぜ、誰のために、どれくらいの期間処理するかの書面の一覧'],
        ['制裁金', '上位区分：最大 €20M または世界の年間売上高の 4% のいずれか高い方。下位区分は €10M / 2%']
      ],
      pitfalls: [
        '契約や法的義務の方が合うのに、何にでも同意を使う。',
        'EU に事務所がないから GDPR は適用されないと思い込む。',
        '処理活動の記録が、システムの実際の動きと合わなくなっている。'
      ],
      uses: [
        '新機能が個人データを使うたびに見直す、目的と根拠の一覧表。',
        'プロファイリングや大規模な健康データの機能を始める前に DPIA を行う。',
        '個人データに触れるすべてのベンダーとデータ処理契約を結ぶ。'
      ],
      interview: [
        { q: 'GDPR の原則を挙げてください。', a: '適法性・公正性・透明性、目的の限定、データの最小化、正確性、保存期間の制限、完全性と機密性、そして説明責任です。' },
        { q: '日本の会社も GDPR に従う必要がありますか？', a: 'EU の人に商品やサービスを提供したり、そこでの行動を監視したりするなら、その処理については必要です。日本に拠点があることは免除の理由になりません。' }
      ]
    },
    'appi-essentials': {
      facts: [
        ['APPI', '個人情報の保護に関する法律、通称「個人情報保護法」'],
        ['PPC', '個人情報保護委員会：日本の監督機関'],
        ['利用目的', '利用目的：特定し、公表または本人に通知し、その範囲を守る'],
        ['委託', '委託：自社の業務のために委託先にデータを渡すのは第三者提供ではない。ただし委託先の監督が必要'],
        ['2022 年の改正法施行', '一定の漏えい等について個人情報保護委員会への報告と本人通知を義務化。利用停止等の請求の範囲を拡大'],
        ['仮名加工情報 / 匿名加工情報', '仮名加工情報と匿名加工情報。それぞれに独自のルールがある']
      ],
      pitfalls: [
        '公表した利用目的に含まれない新しい目的でデータを使う。',
        '実際には自社の事業のためにデータを使う提携先を「委託先」と呼ぶ。',
        '越境移転のルールを確認せずに外国のベンダーへデータを送る。'
      ],
      uses: [
        '利用目的を平易な日本語と英語で示すプライバシーポリシーのページ。',
        '各ベンダーを委託・共同利用・第三者に分類した台帳。',
        '個人情報保護委員会への速報と確報の手順を入れた漏えい対応手順書。'
      ],
      interview: [
        { q: 'APPI ではどんなときに漏えい等の報告が必要ですか？', a: '一定の漏えい等、たとえば要配慮個人情報、財産的被害のおそれ、不正アクセスなど不正な目的のおそれ、1,000 人を超える場合です。個人情報保護委員会へ速報し、30 日以内（不正目的の場合は 60 日以内）に確報し、本人に通知します。' },
        { q: '配送会社にデータを渡すのは第三者提供ですか？', a: '配送など自社の業務を行うためだけなら委託です。第三者としては扱われませんが、委託先を監督しなければなりません。' }
      ]
    },
    'hipaa-essentials': {
      facts: [
        ['HIPAA', '1996 年の米国「医療保険の相互運用性と説明責任に関する法律」'],
        ['規則', 'プライバシー規則、セキュリティ規則、漏えい通知規則。HHS 公民権局が所管'],
        ['対象事業者', '医療保険、ヘルスケア・クリアリングハウス、一定の取引を電子的に行う医療提供者'],
        ['事業提携者', '対象事業者のために PHI を扱うベンダー。事業提携契約（BAA）が必要'],
        ['非識別化', 'セーフハーバー（18 種類の識別子を削除）または専門家による判断'],
        ['漏えい通知', '本人：発見から遅くとも 60 日以内。1 つの州・地域で 500 人以上：メディアと HHS にも']
      ],
      pitfalls: [
        'BAA を結ばずにクラウドサービスに PHI を置く。',
        '必要最小限ではなく、全スタッフに記録へのフルアクセスを与える。',
        '健康関連のアプリはすべて HIPAA の対象、または一つも対象ではないと思い込む。'
      ],
      uses: [
        '受付スタッフには診療の詳細を隠す、役割に応じた画面。',
        '誰がどの患者記録を見たかの監査ログ。',
        'ホスティングや分析のベンダーを選ぶ前の BAA チェックリスト。'
      ],
      interview: [
        { q: '健康情報が PHI になるのはどんなときですか？', a: '対象事業者や事業提携者が保有・送信する、個人を識別できる健康情報であるときです。識別子を適切に取り除けば、もう PHI ではありません。' },
        { q: 'フィットネストラッカーのアプリは HIPAA の対象ですか？', a: '消費者に直接サービスを提供し、対象事業者でも事業提携者でもなければ、通常は対象外です。消費者保護法や州のプライバシー法など、ほかの法律が適用されることがあります。' }
      ]
    },
    'pci-dss-essentials': {
      facts: [
        ['PCI DSS', 'ペイメントカード業界データセキュリティ基準。PCI セキュリティ基準審議会が策定'],
        ['バージョン', 'v4.0（2022 年）、v4.0.1（2024 年）。v3.2.1 は 2024 年 3 月に廃止。v4 の将来日付の要件は 2025 年 3 月 31 日から必須'],
        ['CDE', 'カード会員データ環境：カードデータを保存・処理・送信するシステムと、それにつながるシステム'],
        ['機密認証データ', 'トラックデータ全体、カード検証コード、PIN：オーソリ後は保存禁止'],
        ['SAQ / ROC', '自己問診票、または認定審査機関（QSA）による準拠報告書'],
        ['日本', '割賦販売法は、カード加盟店にカード情報の保護を求めています：非保持化または PCI DSS 準拠']
      ],
      pitfalls: [
        'アプリのログやサポートチケットにカード番号が入り、それらのシステムがスコープに入る。',
        'どのサーバーからも決済システムに届くフラットなネットワークで、すべてがスコープに入る。',
        '「再試行のためだけ」に CVV を保存する。'
      ],
      uses: [
        'ホスト型決済フィールドやリダイレクトで、カードデータが自社サーバーに一切触れないようにする。',
        '返金やリピート購入には決済代行のトークンを使う。',
        'カード番号の形をしたものをすべてマスクするログの除去処理。'
      ],
      interview: [
        { q: 'PCI DSS のスコープを小さくするには？', a: 'カードデータを自社システムに入れないことです。ホスト型の決済ページやフィールド、トークン化、そしてネットワークの分離でカード会員データ環境につながるシステムを減らします。' },
        { q: '暗号化していれば CVV を保存できますか？', a: 'いいえ。カード検証コードを含む機密認証データは、暗号化の有無にかかわらず、オーソリ後に保存してはいけません。' }
      ]
    }
  });
})();
