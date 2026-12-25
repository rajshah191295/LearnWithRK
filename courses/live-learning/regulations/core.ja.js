/* Industry Regulations Overview track: Foundations (level 'core'): why regulation shapes systems,
 * personal data basics, consent, data subject rights.
 * Stage is 800 x 450 px. The right panel is a NOTES panel; steps point at note lines by short keys
 * (notes() below), so the Japanese copy stays aligned. Jumps replay every step in instant mode, so each
 * step sets its own end state. Shared stage kit: core.css (rgl-*); this level: rgl1-*.
 * People, companies and figures are fictional examples. General education, not legal advice; facts as of 2026. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  /* notes(name, rows): rows are [key, text]; at('k1', 'k2') -> line indexes (keys are never translated) */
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
  /* node: icon + title + small line (id-s) */
  var node = function (id, x, y, w, ico, title, sub, t) {
    return I(id, x, y, '<i class="rgl-ico">' + ico + '</i><b>' + title + '</b>' + (sub ? '<small id="' + id + '-s">' + sub + '</small>' : ''),
      { w: w, cls: 'card rgl-node ' + (t || 'gray') + ' hidden' });
  };
  /* list card: heading (id-h) + rows [mark, text, right?] with ids id-r<k> (mark: id-r<k>-i), rows start hidden */
  var list = function (id, x, y, w, head, rows, t) {
    return I(id, x, y, '<div class="hd" id="' + id + '-h">' + head + '</div>' + rows.map(function (r, k) {
      return '<div class="rgl-row rgl-off ' + (r[3] || 'gray') + '" id="' + id + '-r' + k + '"><i id="' + id + '-r' + k + '-i">' + r[0] + '</i><span>' + r[1] + '</span>' +
        (r[2] ? '<em id="' + id + '-r' + k + '-e">' + r[2] + '</em>' : '') + '</div>';
    }).join(''), { w: w, cls: 'card ' + (t || 'gray') + ' hidden' });
  };
  var rows = function (a, id, ks) { a.show(id); ks.forEach(function (k) { a.rm(id + '-r' + k, 'rgl-off'); }); };
  var mark = function (a, id, k, t, sym) { tone(a, id + '-r' + k, t); if (sym) a.text(id + '-r' + k + '-i', sym); };
  var tag = function (id, x, y, text, t) { return I(id, x, y, text, { cls: 'rgl-tag ' + (t || 'gray') + ' hidden' }); };
  var fmt = function (s, n) { return s.replace('{n}', n); };
  var range = function (n) { var o = []; for (var k = 0; k < n; k++) o.push(k); return o; };

  var S = [];

  /* ======================= 1. Why Regulation Shapes Systems ======================= */
  var N1 = notes('why-regulation', [
    ['h1', '# 規制がシステムを形づくる理由'],
    ['p1', 'ルールは、データを預ける人を守るもの'],
    ['p2', 'そして、作るべき機能になる'],
    ['', ''],
    ['h2', '# データの流れを追う'],
    ['p3', '- 収集、保存、分析、共有'],
    ['p4', '- 移動のたびにルールが適用される'],
    ['', ''],
    ['h3', '# ルールは要件になる'],
    ['p5', '- 収集する理由を示す（目的）'],
    ['p6', '- 保護する（セキュリティ）'],
    ['p7', '- 共有は契約がある場合だけ'],
    ['p8', '- 目的が終わったら削除する'],
    ['', ''],
    ['h4', '# 3 種類のルール'],
    ['p9', '- 法律：GDPR、APPI、HIPAA'],
    ['p10', '- 契約による業界基準：PCI DSS'],
    ['p11', '- 自ら選ぶフレームワーク：ISO 27001、SOC 2'],
    ['', ''],
    ['h5', '# 早い段階で組み込む'],
    ['p12', '- 見落としたルールは、気づくのが遅いほど高くつく'],
    ['p13', '- プライバシーとセキュリティ・バイ・デザイン'],
    ['', ''],
    ['h6', '# 注意'],
    ['p14', '- 一般的な学習用で、法的助言ではありません'],
    ['p15', '- 法務・プライバシー担当に確認しましょう']
  ]);
  /* fictional example: person-days to add one missed requirement (a delete feature) at each stage */
  var FIX = [['設計時', 1, 'green'], ['開発時', 4, 'amber'], ['リリース後', 20, 'red']];
  var FMAX = FIX[2][1];
  if (FIX[2][1] / FIX[0][1] !== 20 || FIX[1][1] >= FIX[2][1]) throw new Error('why-regulation: data');
  var HOPS = [['rgl1-wr-n0', '📝', '登録フォーム', '収集'], ['rgl1-wr-n1', '🗄️', 'アプリ + データベース', '保存'],
    ['rgl1-wr-n2', '📊', '分析', '分析'], ['rgl1-wr-n3', '✉️', 'MailHop', 'メール配信業者']];
  var REQ = ['理由を示す', '保護する', '不要になったら削除', 'まず契約'];
  if (HOPS.length !== 4 || REQ.length !== HOPS.length) throw new Error('why-regulation: hops');
  var hopIds = HOPS.map(function (h) { return h[0]; }).join(' ');
  S.push({
    level: 'core', id: 'why-regulation', title: '規制がシステムを形づくる理由', pillar: '基本', file: 'why-regulation.md',
    tag: '人を守るルールは、データが通る各地点で<b>作るべき機能</b>になります。',
    code: N1.code,
    html:
      svg(wire('rgl1-wr-w0', 'M 168 78 L 212 78') + wire('rgl1-wr-w1', 'M 368 78 L 412 78') + wire('rgl1-wr-w2', 'M 568 78 L 612 78')) +
      HOPS.map(function (h, k) { return node(h[0], 18 + k * 200, 30, 150, h[1], h[2], h[3]); }).join('') +
      REQ.map(function (r, k) { return tag('rgl1-wr-q' + k, 30 + k * 200, 138, '✓ ' + r, 'blue'); }).join('') +
      tag('rgl1-wr-hops', 300, 178, HOPS.length + ' か所の移動 = ' + HOPS.length + ' か所でルールが適用', 'amber') +
      I('rgl1-wr-law', 18, 214, '<div class="hd">3 種類のルール</div><div class="rgl1-law">' +
        '<div class="blue"><b>法律</b>GDPR · APPI · HIPAA</div>' +
        '<div class="amber"><b>契約による基準</b>PCI DSS</div>' +
        '<div class="purple"><b>選ぶフレームワーク</b>ISO 27001 · SOC 2</div></div>', { w: 380, cls: 'card gray hidden' }) +
      I('rgl1-wr-cost', 420, 214, '<div class="hd">見落としたルール 1 つの追加コスト</div>' + FIX.map(function (f, k) {
        return '<div class="rgl-bar"><span>' + f[0] + '</span><div class="rgl-track"><i class="rgl-fill ' + f[2] + '" id="rgl1-wr-f' + k + '"></i></div><b>' + f[1] + ' 日</b></div>';
      }).join('') + '<div class="rgl-note">人日、例示の数字</div>', { w: 360, cls: 'card gray hidden' }) +
      tag('rgl1-wr-note', 250, 352, '一般的な学習用で、法的助言ではありません', 'gray') +
      moral('rgl1-wr-moral', 'ルールが設計を形づくる：初日から組み込もう'),
    steps: [
      { line: N1.at('h1', 'p1', 'p2'), say: '東京のオンラインショップ KumoCart が登録の流れを作っています。<b>規制</b>は、そこを流れるデータの持ち主を守るためにあります。', run: function (a) {
        a.show(hopIds);
      }, wait: 3400 },
      { line: N1.at('h2', 'p3'), say: 'データの流れを追いましょう。フォームで<b>収集</b>し、<b>保存</b>し、<b>分析</b>し、メール配信会社と<b>共有</b>します。', run: function (a) {
        a.draw('rgl1-wr-w0 rgl1-wr-w1 rgl1-wr-w2');
        a.send('rgl1-wr-n0', 'rgl1-wr-n1', '氏名、メール');
        a.later(500, function () { a.send('rgl1-wr-n1', 'rgl1-wr-n2', '注文'); });
        a.later(1000, function () { a.send('rgl1-wr-n1', 'rgl1-wr-n3', 'メール'); });
      }, wait: 3400 },
      { line: N1.at('p4'), say: '移動のたびにルールが適用されます。4 回の移動は、正しくも誤りにもなり得る<b>4 つの場所</b>です。', run: function (a) {
        a.show('rgl1-wr-hops'); a.flash('rgl1-wr-hops');
      }, wait: 3000 },
      { line: N1.at('h3', 'p5', 'p6'), say: 'ルールは要件になります。フォームは収集の<b>理由を示し</b>、データベースはデータを<b>保護</b>しなければなりません。', run: function (a) {
        a.hide('rgl1-wr-hops'); a.show('rgl1-wr-q0 rgl1-wr-q1'); tone(a, 'rgl1-wr-n0 rgl1-wr-n1', 'blue');
      }, wait: 3400 },
      { line: N1.at('p7', 'p8'), say: '分析データは目的が終わったら<b>削除</b>し、委託先には<b>契約</b>がある場合だけデータを渡します。', run: function (a) {
        a.show('rgl1-wr-q2 rgl1-wr-q3'); tone(a, 'rgl1-wr-n2 rgl1-wr-n3', 'blue');
      }, wait: 3400 },
      { line: N1.at('h4', 'p9', 'p10', 'p11'), say: 'ルールは 3 種類：従うべき<b>法律</b>、契約で受け入れる業界<b>基準</b>、信頼を示すために自ら選ぶ<b>フレームワーク</b>です。', run: function (a) {
        a.show('rgl1-wr-law'); a.flash('rgl1-wr-law');
      }, wait: 3800 },
      { line: N1.at('h5', 'p12'), say: '見落としたルールは、気づくのが遅いほど高くつきます。この例では設計時なら <b>' + FIX[0][1] + ' 人日</b>、リリース後なら <b>' + FIX[2][1] + ' 人日</b>です。', run: function (a) {
        a.show('rgl1-wr-cost');
        FIX.forEach(function (f, k) { a.later(300 * k, function () { a.css('rgl1-wr-f' + k, 'width', Math.round(f[1] / FMAX * 100) + '%'); }); });
      }, wait: 3800 },
      { line: N1.at('p13'), say: 'そこでチームはプライバシーとセキュリティを<b>設計段階から</b>組み込みます。コードを書く前に、各地点にルールを当てはめます。', run: function (a) {
        tone(a, hopIds, 'green'); tone(a, 'rgl1-wr-q0 rgl1-wr-q1 rgl1-wr-q2 rgl1-wr-q3', 'green');
      }, wait: 3200 },
      { line: N1.at('h6', 'p14', 'p15'), say: 'このトラックは<b>一般的な学習用</b>で、法的助言ではありません。実際のシステムでは、法務・プライバシー担当に確認してください。', run: function (a) {
        a.show('rgl1-wr-note rgl1-wr-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Personal Data Basics ======================= */
  var N2 = notes('personal-data', [
    ['h1', '# 個人データの基本'],
    ['p1', 'ある人に関する情報で、その人が'],
    ['p2', '特定されている、または特定できるもの'],
    ['', ''],
    ['h2', '# 直接の識別子'],
    ['p3', '- 氏名、メール、電話番号、ID 番号'],
    ['', ''],
    ['h3', '# 間接の識別子'],
    ['p4', '- IP アドレス、端末 ID、Cookie ID'],
    ['p5', '- ひも付く事実：注文、生年月日、郵便番号'],
    ['p6', '- 組み合わせると、1 人に絞り込めることも'],
    ['', ''],
    ['h4', '# 特別な（機微な）データ'],
    ['p7', '- 健康、生体情報、信条、出自…'],
    ['p8', '- GDPR：特別な種類の個人データ'],
    ['p9', '- APPI：要配慮個人情報'],
    ['', ''],
    ['h5', '# 仮名化と匿名'],
    ['p10', '- 仮名化：鍵は別に保管、まだ個人データ'],
    ['p11', '- 匿名：誰も特定できない'],
    ['', ''],
    ['h6', '# 誰が決めるのか'],
    ['p12', '- 管理者：目的と方法を決める'],
    ['p13', '- 処理者：管理者の指示に従って処理する']
  ]);
  /* customer record #1042 (fictional): field, value, kind (d direct / i indirect / s special) */
  var KIND = { d: ['直接', 'blue'], i: ['間接', 'amber'], s: ['特別', 'red'] };
  var REC = [['氏名', 'Yui Tanaka', 'd'], ['メール', 'yui@example.jp', 'd'], ['IP アドレス', '203.0.113.24', 'i'], ['端末 ID', 'a9f3-77c1', 'i'],
    ['生年月日', '1994-05-12', 'i'], ['郵便番号', '150-0001', 'i'], ['注文金額', '¥8,400', 'i'], ['アレルギーのメモ', 'ピーナッツ', 's']];
  var count = function (k) { return REC.filter(function (r) { return r[2] === k; }).length; };
  var ND = count('d'), NI = count('i'), NS = count('s');
  if (ND !== 2 || NI !== 5 || NS !== 1 || ND + NI + NS !== REC.length) throw new Error('personal-data: data');
  var byKind = function (k) { return REC.map(function (r, j) { return r[2] === k ? j : -1; }).filter(function (j) { return j >= 0; }); };
  var ORDERS = 312;
  S.push({
    level: 'core', id: 'personal-data', title: '個人データの基本', pillar: 'データ', file: 'personal-data.md',
    tag: '個人データは<b>名前だけではありません</b>。単独でも組み合わせでも、ある人を特定できるものすべてです。',
    code: N2.code,
    html:
      list('rgl1-pd-rec', 18, 24, 340, '顧客レコード #1042', REC.map(function (r) { return ['?', '<b>' + r[0] + '</b> · ' + r[1], '項目']; }), 'gray') +
      I('rgl1-pd-sum', 18, 340, '', { w: 340, cls: 'rgl-note hidden' }) +
      I('rgl1-pd-mix', 390, 24, '<div class="hd">3 つの事実を組み合わせる</div><div class="rgl1-mix">郵便番号 + 生年月日 + 性別<br>↓<br>1 人に絞れることが多い</div>',
        { w: 390, cls: 'card amber hidden' }) +
      I('rgl1-pd-sp', 390, 24, '<div class="hd">特別なデータ、追加のルール</div><div class="rgl-note"><b>GDPR</b>：特別な種類の個人データ（健康、生体情報、信条…）<br><b>APPI</b>：要配慮個人情報<br>通常は明示的な同意か、限られた別の根拠が必要です。</div>',
        { w: 390, cls: 'card red hidden' }) +
      list('rgl1-pd-ps', 390, 158, 390, '仮名化？匿名？', [
        ['→', 'Yui Tanaka → <b>user_7f3a</b>、鍵は別の保管庫に', 'まだ個人データ', 'amber'],
        ['∑', '渋谷：5 月の注文 <b>' + ORDERS + ' 件</b>、個人ごとの行なし', '個人データではない', 'green']
      ], 'gray') +
      node('rgl1-pd-c', 390, 300, 170, '🏪', 'KumoCart', '管理者：目的を決める', 'blue') +
      node('rgl1-pd-p', 610, 300, 170, '✉️', 'MailHop', '処理者：指示に従う', 'purple') +
      svg(wire('rgl1-pd-w', 'M 562 340 L 606 340')) +
      moral('rgl1-pd-moral', '1 人を指し示せるなら、個人データとして扱う'),
    steps: [
      { line: N2.at('h1', 'p1', 'p2'), say: '<b>個人データ</b>とは、特定されている、または特定できる人に関する情報です。これは KumoCart の顧客レコードの 1 件です。', run: function (a) {
        rows(a, 'rgl1-pd-rec', range(REC.length));
      }, wait: 3600 },
      { line: N2.at('h2', 'p3'), say: '<b>直接の識別子</b>は、それだけで本人を示します。氏名、メールアドレス、ID 番号などです。', run: function (a) {
        byKind('d').forEach(function (j) { mark(a, 'rgl1-pd-rec', j, KIND.d[1], 'D'); a.text('rgl1-pd-rec-r' + j + '-e', KIND.d[0]); });
      }, wait: 3200 },
      { line: N2.at('h3', 'p4', 'p5'), say: '<b>間接の識別子</b>は、ほかのデータを通じて本人を示します。IP アドレス、端末 ID、そしてレコードにひも付くすべての事実です。', run: function (a) {
        byKind('i').forEach(function (j) { mark(a, 'rgl1-pd-rec', j, KIND.i[1], 'I'); a.text('rgl1-pd-rec-r' + j + '-e', KIND.i[0]); });
      }, wait: 3600 },
      { line: N2.at('p6'), say: 'ありふれた事実も組み合わせると 1 人に<b>絞り込め</b>ます。郵便番号、生年月日、性別がそろうと、1 人しか当てはまらないことがよくあります。', run: function (a) {
        a.show('rgl1-pd-mix'); a.add('rgl1-pd-rec-r4 rgl1-pd-rec-r5', 'rgl-hot');
      }, wait: 3600 },
      { line: N2.at('h4', 'p7', 'p8', 'p9'), say: 'アレルギーのような健康データは<b>特別なデータ</b>です。GDPR も APPI も追加の保護を求めます。', run: function (a) {
        a.hide('rgl1-pd-mix'); a.rm('rgl1-pd-rec-r4 rgl1-pd-rec-r5', 'rgl-hot'); a.show('rgl1-pd-sp');
        byKind('s').forEach(function (j) { mark(a, 'rgl1-pd-rec', j, KIND.s[1], 'S'); a.text('rgl1-pd-rec-r' + j + '-e', KIND.s[0]); a.add('rgl1-pd-rec-r' + j, 'rgl-hot'); });
        a.text('rgl1-pd-sum', '<b>' + REC.length + ' 件中 ' + REC.length + '</b> 件が個人データです。直接 ' + ND + ' 、間接 ' + NI + ' 、特別 ' + NS + ' 。');
        a.show('rgl1-pd-sum');
      }, wait: 3800 },
      { line: N2.at('h5', 'p10'), say: '名前を <b>user_7f3a</b> に置き換えるのは仮名化です。鍵がまだ存在するので、<b>依然として個人データ</b>です。', run: function (a) {
        rows(a, 'rgl1-pd-ps', [0]); a.add('rgl1-pd-ps-r0', 'rgl-hot');
      }, wait: 3600 },
      { line: N2.at('p11'), say: '個人ごとの行がない件数、たとえば渋谷の <b>' + ORDERS + ' 件の注文</b>は、誰も特定できなければ匿名です。', run: function (a) {
        a.rm('rgl1-pd-ps-r0', 'rgl-hot'); rows(a, 'rgl1-pd-ps', [1]); a.add('rgl1-pd-ps-r1', 'rgl-hot');
      }, wait: 3600 },
      { line: N2.at('h6', 'p12', 'p13'), say: '役割も大切です。KumoCart は<b>管理者</b>で、目的を決めます。MailHop は<b>処理者</b>で、KumoCart の指示に従うだけです。', run: function (a) {
        a.rm('rgl1-pd-ps-r1', 'rgl-hot'); a.show('rgl1-pd-c rgl1-pd-p'); a.draw('rgl1-pd-w');
        a.send('rgl1-pd-c', 'rgl1-pd-p', '指示 + データ');
      }, wait: 3800 },
      { say: '<b>1 人</b>を指し示せるなら、個人データとして扱いましょう。', run: function (a) {
        a.show('rgl1-pd-moral');
      }, wait: 3200 }
    ]
  });

  /* ======================= 3. Consent That Counts ======================= */
  var N3 = notes('consent', [
    ['h1', '# 有効な同意'],
    ['p1', '同意は本当の、自由な選択でなければならない'],
    ['', ''],
    ['h2', '# 無効な例'],
    ['p2', '- 最初からチェック済みのボックス'],
    ['p3', '- 複数の目的を 1 つのボックスにまとめる'],
    ['p4', '- あいまいな文言、断る手段が分かりにくい'],
    ['', ''],
    ['h3', '# 有効な同意（GDPR）'],
    ['p5', '- 自由に、特定の目的について、説明を受けて'],
    ['p6', '- はっきりした行動：本人がチェックを入れる'],
    ['', ''],
    ['h4', '# 証拠を残す'],
    ['p7', '- 誰が、いつ、何を見て、どうやって'],
    ['', ''],
    ['h5', '# すべてに同意が必要なわけではない'],
    ['p8', '- 注文の配送：契約の履行に必要'],
    ['', ''],
    ['h6', '# いつでも撤回できる'],
    ['p9', '- 同意と同じくらい簡単に撤回できる'],
    ['p10', '- そして、その利用をすべての場所で止める']
  ]);
  var BAD = [['✗', 'チェック済みのボックス'], ['✗', 'お知らせと提携先共有が 1 つのボックス'], ['✗', 'あいまい：「体験を向上させるため」'], ['✗', '大きな「同意」、小さな「設定」']];
  var GOOD = [['✓', '自由：断るのも同じくらい簡単'], ['✓', '特定：目的ごとに 1 つのボックス'], ['✓', '説明：平易な言葉、誰に渡るか'], ['✓', '明確：本人がチェックを入れる']];
  var LOG = [['2026-05-14 10:02 UTC', 'user 1042 · お知らせ: はい · 提携先: いいえ · 文面 v3 · バナー'],
    ['2026-06-02 08:41 UTC', 'user 1042 · お知らせ: 撤回 · 設定画面']];
  if (BAD.length !== 4 || GOOD.length !== 4 || LOG.length !== 2) throw new Error('consent: data');
  S.push({
    level: 'core', id: 'consent', title: '有効な同意', pillar: '同意', file: 'consent.md',
    tag: '有効な同意は<b>自由で、特定され、説明を受けた、はっきりした行動</b>です。そして同意と同じくらい簡単に撤回できます。',
    code: N3.code,
    html:
      I('rgl1-cs-bad', 18, 24, '<div class="hd">KumoCart 登録画面 · 改善前</div><div class="rgl1-ban">お客さまの体験を向上させるため、データを利用します。' +
        '<div class="rgl1-box rgl1-on"><i></i><span>お得な情報を受け取り、提携先とデータを共有する</span></div>' +
        '<div class="rgl1-btns"><span class="rgl1-big">すべて同意</span><span class="rgl1-tiny">設定</span></div></div>', { w: 350, cls: 'card red hidden' }) +
      I('rgl1-cs-good', 18, 24, '<div class="hd">KumoCart 登録画面 · 改善後</div><div class="rgl1-ban">KumoCart によるデータの利用を選んでください：' +
        '<div class="rgl1-box" id="rgl1-cs-b0"><i></i><span>お得な情報をメールで受け取る（週 1 回程度）</span></div>' +
        '<div class="rgl1-box" id="rgl1-cs-b1"><i></i><span>購入履歴を提携ブランドと共有する（一覧あり）</span></div>' +
        '<div class="rgl1-btns"><span class="rgl1-same">すべて同意</span><span class="rgl1-same">すべて拒否</span></div>' +
        '<div class="rgl-note">設定からいつでも変更できます。</div></div>', { w: 350, cls: 'card green hidden' }) +
      list('rgl1-cs-bl', 400, 24, 380, '無効になる理由', BAD.map(function (b) { return [b[0], b[1], '', 'red']; }), 'red') +
      list('rgl1-cs-gl', 400, 24, 380, '有効な同意とは', GOOD.map(function (b) { return [b[0], b[1], '', 'green']; }), 'green') +
      list('rgl1-cs-log', 400, 214, 380, '同意ログ（証拠）', LOG.map(function (l, k) { return [k ? '−' : '+', '<b>' + l[0] + '</b><br>' + l[1], '', k ? 'amber' : 'blue']; }), 'blue') +
      tag('rgl1-cs-ship', 20, 262, '配送先住所：契約に必要、同意ボックスは不要', 'purple') +
      node('rgl1-cs-k', 18, 304, 150, '🏪', 'KumoCart', '毎週のお知らせ', 'blue') +
      node('rgl1-cs-m', 218, 304, 150, '✉️', 'MailHop', 'メールを送信', 'purple') +
      svg(wire('rgl1-cs-w', 'M 170 342 L 214 342')) +
      tag('rgl1-cs-stop', 236, 276, '■ 停止', 'red') +
      moral('rgl1-cs-moral', '本当の選択、簡単に取り消せて、証拠あり'),
    steps: [
      { line: N3.at('h1', 'p1'), say: 'KumoCart の最初の登録画面は<b>同意</b>を求めます。でも同意は、本当の自由な選択であって初めて有効です。', run: function (a) {
        a.show('rgl1-cs-bad');
      }, wait: 3200 },
      { line: N3.at('h2', 'p2', 'p3'), say: '問題 1：ボックスが<b>最初からチェック済み</b>。問題 2：お知らせと提携先との共有が 1 つのボックスに<b>まとめられて</b>います。', run: function (a) {
        rows(a, 'rgl1-cs-bl', [0, 1]);
      }, wait: 3400 },
      { line: N3.at('p4'), say: 'さらに文言が<b>あいまい</b>で、「すべて同意」は大きく、「設定」リンクは小さい。断るのが難しい作りです。', run: function (a) {
        rows(a, 'rgl1-cs-bl', [2, 3]);
      }, wait: 3400 },
      { line: N3.at('h3', 'p5', 'p6'), say: '新しい画面：<b>目的ごとに 1 つのボックス</b>、チェックなし、平易な言葉、「すべて拒否」も「すべて同意」と同じくらい簡単です。', run: function (a) {
        a.hide('rgl1-cs-bad rgl1-cs-bl'); a.show('rgl1-cs-good'); rows(a, 'rgl1-cs-gl', range(GOOD.length));
      }, wait: 3800 },
      { line: N3.at('p6'), say: 'Yui は<b>お知らせ</b>だけにチェックを入れます。本人のはっきりした行動、それが明確な同意です。', run: function (a) {
        a.add('rgl1-cs-b0', 'rgl1-on'); a.flash('rgl1-cs-b0');
      }, wait: 3000 },
      { line: N3.at('h4', 'p7'), say: 'KumoCart は<b>証拠を残します</b>。誰が、いつ、どの版の文面を見て、どうやって同意したか。', run: function (a) {
        rows(a, 'rgl1-cs-log', [0]); a.add('rgl1-cs-log-r0', 'rgl-hot');
        a.show('rgl1-cs-k rgl1-cs-m'); a.draw('rgl1-cs-w'); a.send('rgl1-cs-k', 'rgl1-cs-m', 'お知らせ ✓', 'ok');
      }, wait: 3600 },
      { line: N3.at('h5', 'p8'), say: 'すべてに同意が必要なわけではありません。<b>配送先住所</b>は注文を届けるのに必要なので、別の法的根拠でカバーされます。', run: function (a) {
        a.rm('rgl1-cs-log-r0', 'rgl-hot'); a.show('rgl1-cs-ship');
      }, wait: 3600 },
      { line: N3.at('h6', 'p9', 'p10'), say: '3 週間後、Yui はワンクリックで<b>撤回</b>します。KumoCart はそれを記録し、すぐに MailHop へ停止を伝えます。', run: function (a) {
        a.hide('rgl1-cs-ship'); a.rm('rgl1-cs-b0', 'rgl1-on'); rows(a, 'rgl1-cs-log', [1]); a.add('rgl1-cs-log-r1', 'rgl-hot');
        a.send('rgl1-cs-k', 'rgl1-cs-m', '停止', 'bad'); tone(a, 'rgl1-cs-m', 'red'); a.text('rgl1-cs-m-s', 'お知らせ停止');
        a.later(500, function () { a.show('rgl1-cs-stop'); });
      }, wait: 3800 },
      { say: '<b>本当の選択</b>、簡単に取り消せて、<b>証拠</b>あり。', run: function (a) {
        a.rm('rgl1-cs-log-r1', 'rgl-hot'); a.show('rgl1-cs-moral');
      }, wait: 3200 }
    ]
  });

  /* ======================= 4. Data Subject Rights ======================= */
  var N4 = notes('data-subject-rights', [
    ['h1', '# 本人の権利'],
    ['p1', '本人は保有データを尋ね、変更を求められる'],
    ['', ''],
    ['h2', '# 権利の一覧（GDPR）'],
    ['p2', '- アクセス、訂正、消去'],
    ['p3', '- 処理の制限、データポータビリティ、異議'],
    ['p4', '- 自動処理のみによる決定に関する権利'],
    ['', ''],
    ['h3', '# 請求への対応'],
    ['p5', '- 1. 本当に本人か確認する'],
    ['p6', '- 2. すべてのシステムでデータを探す'],
    ['p7', '- 3. 1 か月以内に回答する'],
    ['', ''],
    ['h4', '# 消去には限界がある'],
    ['p8', '- 委託先も含め、すべての場所で削除'],
    ['p9', '- 法律が求めるもの（請求書）は残す'],
    ['', ''],
    ['h5', '# 日本（APPI）'],
    ['p10', '- 開示、訂正'],
    ['p11', '- 定められた場合の利用停止・消去']
  ]);
  var RIGHTS = ['アクセス：写しを得る', '訂正：誤りを直す', '消去：削除する', '制限：利用を止める', 'ポータビリティ：持ち出す', '異議：やめてと言う', '自動処理のみの決定を受けない'];
  /* request timeline in days (fictional); the deadline is one month (shown as 30 days) */
  var DUE = 30, STEPS = [[0, '受付'], [7, '本人確認 ✓'], [15, 'データ発見'], [22, '回答済み']];
  if (RIGHTS.length !== 7 || STEPS[STEPS.length - 1][0] >= DUE || DUE - STEPS[3][0] !== 8) throw new Error('data-subject-rights: data');
  var SYS = [['rgl1-dr-s0', '🗄️', 'アプリ DB'], ['rgl1-dr-s1', '📇', 'CRM'], ['rgl1-dr-s2', '✉️', 'MailHop'], ['rgl1-dr-s3', '💾', 'バックアップ']];
  var sysIds = SYS.map(function (s) { return s[0]; }).join(' ');
  var pctD = function (d) { return (d / DUE * 100) + '%'; };
  S.push({
    level: 'core', id: 'data-subject-rights', title: '本人の権利', pillar: '権利', file: 'data-subject-rights.md',
    tag: '本人は自分のデータの<b>確認・訂正・削除</b>を求められます。本人確認し、すべての場所で探し、期限内に回答します。',
    code: N4.code,
    html:
      list('rgl1-dr-rt', 18, 24, 260, 'GDPR の権利', RIGHTS.map(function (r) { return ['•', r, '', 'blue']; }), 'blue') +
      I('rgl1-dr-tl', 300, 24, '<div class="hd">Yui の請求 · 期限 1 か月</div><div class="rgl-axis">' +
        STEPS.map(function (s, k) { return '<div class="rgl-mk rgl-off blue" id="rgl1-dr-m' + k + '" style="left:' + pctD(s[0]) + '"><b>' + fmt('{n} 日目', s[0]) + '</b><small>' + s[1] + '</small></div>'; }).join('') +
        '<div class="rgl-mk rgl-mk-r red" style="left:100%"><b>1 か月</b></div></div>', { w: 480, cls: 'card gray hidden' }) +
      SYS.map(function (s, k) { return node(s[0], 300 + k * 122, 150, 112, s[1], s[2], '検索', 'gray'); }).join('') +
      node('rgl1-dr-y', 18, 302, 120, '🙋', 'Yui', '顧客', 'purple') +
      I('rgl1-dr-ask', 150, 318, '', { w: 130, cls: 'rgl-tag purple hidden' }) +
      tag('rgl1-dr-keep', 300, 262, '請求書は残す：税法が求めるため', 'amber') +
      I('rgl1-dr-jp', 300, 304, '<div class="hd">日本 · APPI</div><div class="rgl-note">開示、訂正、そして定められた場合の利用停止・消去。遅滞なく対応します。</div>',
        { w: 480, cls: 'card purple hidden' }) +
      moral('rgl1-dr-moral', 'データの場所を知っていれば、期限内に回答できる'),
    steps: [
      { line: N4.at('h1', 'p1'), say: '本人には自分のデータに対する<b>権利</b>があります。何を保有しているか尋ね、変更や削除を求めることができます。', run: function (a) {
        a.show('rgl1-dr-y');
      }, wait: 3000 },
      { line: N4.at('h2', 'p2', 'p3', 'p4'), say: 'GDPR には 7 つあります：<b>アクセス</b>、訂正、<b>消去</b>、処理の制限、データポータビリティ、異議、そして自動処理による決定に関する権利です。', run: function (a) {
        rows(a, 'rgl1-dr-rt', range(RIGHTS.length));
      }, wait: 3800 },
      { line: N4.at('h3', 'p5'), say: 'Yui が KumoCart の保有データの写しを求めます。<b>アクセス</b>請求です。最初のステップ：なりすましではなく、本当に Yui 本人か確認します。', run: function (a) {
        a.add('rgl1-dr-rt-r0', 'rgl-hot'); a.text('rgl1-dr-ask', 'データを送って'); a.show('rgl1-dr-ask rgl1-dr-tl');
        a.rm('rgl1-dr-m0 rgl1-dr-m1', 'rgl-off');
      }, wait: 3800 },
      { line: N4.at('p6'), say: 'ステップ 2：すべてのシステムで<b>データを探します</b>。アプリのデータベース、CRM、メール配信会社、バックアップです。', run: function (a) {
        a.show(sysIds); a.rm('rgl1-dr-m2', 'rgl-off');
        SYS.forEach(function (s, k) { a.later(250 * k, function () { tone(a, s[0], 'blue'); a.text(s[0] + '-s', '発見'); }); });
      }, wait: 3600 },
      { line: N4.at('p7'), say: 'ステップ 3：<b>1 か月以内</b>に回答します。KumoCart は ' + STEPS[3][0] + '日目に写しを送り、 ' + (DUE - STEPS[3][0]) + ' 日の余裕を残します。', run: function (a) {
        a.rm('rgl1-dr-m3', 'rgl-off'); a.flash('rgl1-dr-m3'); tone(a, 'rgl1-dr-tl', 'green');
        a.send('rgl1-dr-s0', 'rgl1-dr-y', 'コピー', 'ok');
      }, wait: 3600 },
      { line: N4.at('h4', 'p8'), say: '後日、Yui は<b>消去</b>を求めます。削除とは、MailHop のような委託先も含むすべてのシステムでの削除です。', run: function (a) {
        a.rm('rgl1-dr-rt-r0', 'rgl-hot'); a.add('rgl1-dr-rt-r2', 'rgl-hot'); a.text('rgl1-dr-ask', 'データを削除して');
        SYS.slice(0, 3).forEach(function (s) { tone(a, s[0], 'red'); a.text(s[0] + '-s', '削除済み'); });
        tone(a, 'rgl1-dr-s3', 'amber'); a.text('rgl1-dr-s3-s', '周期で期限切れ');
      }, wait: 3800 },
      { line: N4.at('p9'), say: '消去には限界があります。請求書は<b>税法</b>が求めるので残します。KumoCart は何を残したか、その理由を Yui に伝えます。', run: function (a) {
        a.show('rgl1-dr-keep');
      }, wait: 3600 },
      { line: N4.at('h5', 'p10', 'p11'), say: '日本の APPI にも同様の権利があります：<b>開示</b>、訂正、そして定められた場合の利用停止や消去です。', run: function (a) {
        a.show('rgl1-dr-jp');
      }, wait: 3600 },
      { say: '<b>データの場所</b>を知っていれば、期限内に回答できます。', run: function (a) {
        a.rm('rgl1-dr-rt-r2', 'rgl-hot'); a.show('rgl1-dr-moral');
      }, wait: 3200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'why-regulation': {
      facts: [
        ['規制', 'データやシステムについて、すべきこと・してはいけないことを定めた、法律・規制当局・契約によるルール'],
        ['法律', 'それ自体に拘束力がある。例：GDPR（EU）、APPI（日本）、HIPAA（米国の医療）'],
        ['業界基準', '契約を通じて拘束力を持つ。例：カード決済を受け付けるすべての事業者の PCI DSS'],
        ['フレームワーク', '自ら選んで従い、証明する基準。例：ISO/IEC 27001 や SOC 2 報告書'],
        ['プライバシー・バイ・デザイン', 'リリース後の手当てではなく、最初からデータ保護をシステムに組み込む']
      ],
      pitfalls: [
        'コンプライアンスをバックログの要件ではなく、プロジェクト終盤の書類作業として扱う。',
        'その国に拠点がないから法律は適用されない、と思い込む。',
        '認証 1 つ（例：ISO 27001）で、すべての法律を満たしたと考える。'
      ],
      uses: [
        'ユーザーストーリーに「プライバシーとセキュリティ」の受け入れ基準を加える。',
        '設計時にデータフロー図を描き、各ルールが適用される場所に印を付ける。',
        '商談の前に顧客のセキュリティ質問票に答える。'
      ],
      interview: [
        { q: 'なぜエンジニアが規制を気にするべきなのですか？', a: 'ルールが要件になるからです。目的、セキュリティ、共有、削除のすべてに機能が必要です。リリース後に見落としに気づくと、最初から設計するよりはるかに高くつきます。' },
        { q: 'GDPR と PCI DSS の違いは何ですか？', a: 'GDPR は個人データに関する EU の法律です。PCI DSS はカードデータの業界基準で、加盟店はカード会社や決済代行との契約を通じて受け入れます。' }
      ]
    },
    'personal-data': {
      facts: [
        ['個人データ（GDPR）', '特定された、または特定できる生存する個人に関するあらゆる情報'],
        ['個人情報（APPI）', '生存する個人に関する情報で、特定の個人を識別できるもの（他の情報と容易に照合できる場合を含む）、または個人識別符号を含むもの'],
        ['特別な種類の個人データ', 'GDPR：健康、遺伝、生体（識別目的）、人種・民族的出自、政治的意見、信条、労働組合への加入、性生活・性的指向'],
        ['要配慮個人情報', 'APPI の要配慮個人情報：例として人種、信条、社会的身分、病歴、犯罪の経歴'],
        ['仮名化データ', '識別子を置き換え、鍵は別に保管：依然として個人データ'],
        ['管理者 / 処理者', '管理者は目的と方法を決め、処理者は管理者の指示に従ってのみ処理する']
      ],
      pitfalls: [
        'ハッシュ化したメールを「匿名」と呼ぶ：ハッシュは照合できるので、依然として個人データ。',
        '個人データを洗い出すとき、ログ、IP アドレス、端末 ID を忘れる。',
        '担当者が健康情報などの特別なデータを自由に書ける自由記述欄を、管理なしで保存する。'
      ],
      uses: [
        '各項目を直接・間接・特別に分類したデータ台帳を作る。',
        '分析に回す前にデータを仮名化する。',
        'ベンダーとデータを共有する前に処理契約を結ぶ。'
      ],
      interview: [
        { q: 'IP アドレスは個人データですか？', a: '多くの場合はい。特に他のデータと合わせると、ある人にひも付けられます。そうでないと確信できない限り、個人データとして扱いましょう。' },
        { q: '仮名化データと匿名データの違いは何ですか？', a: '仮名化データは鍵で再びひも付けられるので、データ保護法が引き続き適用されます。匿名データは合理的な手段では誰も特定できないので、法律の対象外です。' }
      ]
    },
    'consent': {
      facts: [
        ['有効な同意（GDPR）', '自由に与えられ、特定され、説明を受けた、明確なもので、はっきりした積極的な行動による'],
        ['撤回', '同意と同じくらい簡単に撤回できなければならない'],
        ['証拠', '管理者は本人が同意したことを示せなければならない'],
        ['法的根拠', '同意は 6 つのうちの 1 つ。ほかは契約、法的義務、生命に関わる利益、公共の任務、正当な利益'],
        ['子ども（GDPR）', 'オンラインサービスでは、原則 16 歳未満は親の同意が必要。加盟国は 13 歳まで引き下げ可能'],
        ['APPI', '要配慮個人情報の取得と、原則として第三者提供に同意が必要']
      ],
      pitfalls: [
        '最初からチェック済みのボックスや、「サイトを利用すると同意したとみなします」というバナー。',
        '別の根拠が合うのに同意を求め、断られて困る。',
        '時刻、文面の版、方法なしに「はい」だけを記録する。'
      ],
      uses: [
        '目的ごとに 1 つの選択肢があり、同意・拒否のボタンが同じ扱いの同意画面。',
        '誰が、いつ、どの版の文面で、どうやって同意したかを保存する同意ログのテーブル。',
        'いつでも選択を変えられる設定センター。'
      ],
      interview: [
        { q: '同意に頼るべきでないのはどんなときですか？', a: 'どのみちデータが必要なとき、たとえば注文の配送（契約）や税務記録の保存（法的義務）です。同意は任意でなければならないので、本当に断れる場合だけ使います。' },
        { q: '撤回はどう実装しますか？', a: '設定画面でワンクリック、時刻付きで記録し、そのデータを使うすべてのシステムと委託先に変更を伝え、すべての場所で利用を止めます。' }
      ]
    },
    'data-subject-rights': {
      facts: [
        ['アクセス', 'データの写しと、その利用方法に関する情報を得る'],
        ['消去', '定められた場合の削除。例：不要になったデータ、同意の撤回。法律が保存を求める場合は除く'],
        ['データポータビリティ', '自分が提供したデータを、構造化された機械可読の形式で受け取る'],
        ['期限（GDPR）', '不当な遅滞なく、1 か月以内。複雑な請求や多数の請求では、さらに 2 か月延長可能'],
        ['本人確認', '請求者を確認する。ただし求めるのは必要な情報だけ'],
        ['APPI', '開示（電磁的方法を含む）、訂正、そして法律で定められた場合の利用停止・消去']
      ],
      pitfalls: [
        '個人データを持つシステムの一覧がなく、請求のたびに何週間も探す。',
        'メインのデータベースでは削除したが、委託先、キャッシュ、分析用のコピーを忘れる。',
        '本人確認をしなかったため、別人にデータを送ってしまう。'
      ],
      uses: [
        '請求の到着日から期限を自動計算する請求管理表。',
        '顧客 ID で全システムを検索する「データ検索」スクリプト。',
        '各委託先の削除 API も呼び出す削除ジョブ。'
      ],
      interview: [
        { q: 'ユーザーからアカウント削除を求められました。何を確認しますか？', a: '本人かどうか、データの場所、法律上残すべきもの（例：請求書）、そして削除が委託先やコピーまで届くこと。その後、何を削除し、何をなぜ残したかを伝えます。' },
        { q: 'GDPR では、アクセス請求にどれくらいの期間で回答すればよいですか？', a: '不当な遅滞なく、遅くとも 1 か月以内です。複雑な請求や多数の請求では、理由を本人に伝えたうえで、さらに 2 か月延長できます。' }
      ]
    }
  });
})();
