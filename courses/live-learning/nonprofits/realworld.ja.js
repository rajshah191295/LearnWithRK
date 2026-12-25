/* Non-profits & NGOs track: Real-world lessons (level 'pro'): a client CRM project at a food bank, the
 * non-profit sector in Japan (legal forms), and an incident: an emergency appeal that raises more than needed.
 * Uses the stage kit window.TNONPROFITS from core.js. Every step paints its full end state; every number
 * comes from the fixed data below, with checks that throw if it drifts. Every class and id starts with
 * tnonprofits-. People, organisations, towns and figures are fictional examples; Japan facts are structural,
 * as of 2026. General education, not legal or tax advice. */
(function () {
  'use strict';
  var K = window.TNONPROFITS;
  var M = K.M, yen = K.yen, n = K.n, pct = K.pct, sum = K.sum, range = K.range, hd = K.hd, li = K.li, f = K.f;
  var S = [];

  /* ======================= 1. Client project: spreadsheets to CRM ======================= */
  (function () {
    var st = K.stage('tnonprofits-r1-');
    var I = st.I;
    var nt = K.notes('crm-migration', [
      ['h1', '# クライアント案件：スプレッドシートからCRMへ'],
      ['client', 'ひかりフードバンク（架空、大阪）：スプレッドシート6つ、職員14人'],
      ['', ''],
      ['h2', '# 1〜2週目：ディスカバリー'],
      ['pain', '- お礼に14日かかる。誰も合計を信じていない'],
      ['', ''],
      ['h3', '# 3〜4週目：データ監査'],
      ['dup', '- 12,000行 → 重複2,400件 → 9,600人'],
      ['cons', '- 1,600人は同意の記録なし：メールを送らない'],
      ['', ''],
      ['h4', '# 5〜8週目：構築と移行'],
      ['map', '- 項目の対応付け、サンプルでテスト、移行、合計の確認'],
      ['', ''],
      ['h5', '# 9週目：研修と本番開始'],
      ['train', '- 役割別に研修。古いシートは読み取り専用に'],
      ['', ''],
      ['h6', '# 3か月後'],
      ['res', '- お礼 14日 → 2日 · 継続率 38% → 45%'],
      ['', ''],
      ['take', '→ ツールより、きれいなデータと研修を受けた人が大切']
    ]);
    var ROWS = 12000, DUP = 2400, PEOPLE = ROWS - DUP, NOC = 1600, MAIL = PEOPLE - NOC;
    var SHEET = 41800000, DGIFT = 600000, ACC = 41200000;
    var THX = [14, 2], RET = [0.38, 0.45];
    if (PEOPLE !== 9600 || MAIL !== 8000 || SHEET - DGIFT !== ACC || DUP / ROWS !== 0.2) throw new Error('crm-migration: data');
    var PH = [['ディスカバリー', '1〜2週目'], ['データ監査', '3〜4週目'], ['構築と移行', '5〜8週目'], ['研修、本番開始', '9週目'], ['成果', '3か月目']];
    var SH = ['寄付者', '寄付', 'ボランティア', '食品の提携先', 'イベント申込', 'ニュースレター名簿'];
    var RB = [['全行', ROWS, 'gray'], ['重複', DUP, 'red'], ['重複を除いた人数', PEOPLE, 'blue'], ['同意の記録なし', NOC, 'amber'], ['メール送信可', MAIL, 'green']];
    var BX = 400, BS = 370 / ROWS;
    var phases = range(5).map(function (k) { return 'ph' + k; }).join(' ');
    var sheets = range(6).map(function (k) { return 'sh' + k; }).join(' ');
    var rbars = function (k) { return range(k).map(function (j) { return 'rl' + j + ' rb' + j; }).join(' '); };
    var side = function (a, title, lines, tone) { st.text(a, 'side', hd(title) + lines.map(function (l) { return li(l); }).join('')); st.tone(a, 'side', tone || 'gray'); };
    var phase = function (a, k) { st.mark(a, phases, 'ph' + k, 'tnonprofits-on'); };
    S.push(K.lesson({
      level: 'pro', id: 'crm-migration', title: 'クライアント案件：スプレッドシートからCRMへ', pillar: 'クライアント案件',
      tag: 'CRMプロジェクトの大部分は<b>データの整理、同意、研修</b>です。ソフトウェアは簡単な部分にすぎません。',
      nt: nt, st: st,
      html:
        PH.map(function (p, k) { return I('ph' + k, 20 + k * 154, 36, K.node(p[0], p[1]), { w: 142, h: 54, cls: 'tnonprofits-node gray' }); }).join('') +
        SH.map(function (s, k) { return I('sh' + k, 20, 110 + k * 42, '▦ ' + s, { w: 170, cls: 'tnonprofits-tag gray' }); }).join('') +
        I('side', 220, 110, '', { w: 560, cls: 'card gray tnonprofits-side' }) +
        RB.map(function (r, k) {
          return I('rl' + k, 220, 110 + k * 46, r[0], { w: 170, h: 38, cls: 'tnonprofits-blab' }) +
            I('rb' + k, BX, 110 + k * 46, '<span>' + n(r[1]) + '</span>', { w: Math.round(r[1] * BS), h: 38, cls: 'tnonprofits-bar ' + r[2] });
        }).join('') +
        I('t0', 600, 110, K.tile('スプレッドシートの合計', M(SHEET), 'gifts last year'), { w: 180, cls: 'tnonprofits-tile amber' }) +
        I('t1', 600, 190, K.tile('二重計上', '−' + M(DGIFT), '同じ寄付が2つのシートに'), { w: 180, cls: 'tnonprofits-tile red' }) +
        I('t2', 600, 270, K.tile('会計の合計', M(ACC), '✓ 一致した'), { w: 180, cls: 'tnonprofits-tile green' }) +
        I('map', 220, 110, hd('項目の対応表（例）') + '<div class="tnonprofits-rec">' +
          [['氏名 / Name', '連絡先：氏名'], ['電話 / Phone', '連絡先：電話'], ['寄付額 / Amount', '寄付：金額'], ['メール可 / OK to email', '同意：メール']].map(function (r) {
            return '<div class="tnonprofits-fld"><i>' + r[0] + '</i><b>→ ' + r[1] + '</b></div>';
          }).join('') + '</div>', { w: 360, cls: 'card blue tnonprofits-card' }) +
        I('crm', 220, 110, K.node('新しい寄付者CRM', f('{0}人 · 1人1件の記録', n(PEOPLE))), { w: 260, h: 70, cls: 'tnonprofits-node green' }) +
        I('train', 500, 110, hd('役割別の研修') + li('受付：寄付の記録、領収書の印刷') + li('ファンドレイザー：セグメント、お礼の流れ') + li('財務：毎月の会計との照合'), { w: 280, cls: 'card purple tnonprofits-side' }) +
        I('k0', 220, 110, K.tile('寄付者へのお礼までの日数', f('{0} → {1}', THX[0], THX[1])), { w: 180, cls: 'tnonprofits-tile green' }) +
        I('k1', 410, 110, K.tile('寄付者の継続率', f('{0} → {1}', pct(RET[0]), pct(RET[1]))), { w: 180, cls: 'tnonprofits-tile green' }) +
        I('k2', 600, 110, K.tile('同意なしのメール', '0', 'was unknown'), { w: 180, cls: 'tnonprofits-tile blue' }) +
        I('note', 220, 330, '', { w: 560, cls: 'tnonprofits-tag gray' }) +
        K.moral(st, 'ツールより、きれいなデータと研修を受けた人が大切'),
      reset: function (a) { phase(a, -1); st.mark(a, sheets, '', 'tnonprofits-dim'); st.tone(a, 'note', 'gray'); },
      steps: [
        { l: ['h1', 'client'], on: phases + ' ' + sheets + ' side', say: 'クライアントは大阪の<b>ひかりフードバンク</b>（架空）。職員14人、ボランティア数百人、そして内容が食い違う6つのスプレッドシートがあります。', set: function (a) {
          side(a, '依頼内容', ['「CRMを入れたい」', '予算：ソフトウェア用の小さな助成金と、あなたの9週間。', '最初の仕事：本当に必要なものを見つける。']);
        } },
        { l: ['h2', 'pain'], on: phases + ' ' + sheets + ' side', say: '<b>ディスカバリー</b>で職員に話を聞きます。お礼状に14日かかり、理事会には同じ年について3つの違う合計が届いています。', set: function (a) {
          phase(a, 0); side(a, '困りごと', ['お礼に14日：寄付者は無視されたと感じる。', '寄付の合計がシートと会計で違う。', '誰がメール受信に同意したか誰も知らない。'], 'red');
        }, wait: 4200 },
        { l: ['h3', 'dup'], on: phases + ' ' + sheets + ' ' + rbars(2), say: f('<b>データ監査</b>：シート全体で{0}行。そのうち{1}行、{2}が同じ人の重複入力です。', n(ROWS), n(DUP), pct(DUP / ROWS)), set: function (a) {
          phase(a, 1);
        }, wait: 4200 },
        { l: ['dup'], on: phases + ' ' + sheets + ' ' + rbars(3) + ' note', say: f('名前、電話、住所で照合すると、<b>重複のない{0}人</b>が残ります。1人1件の記録になります。', n(PEOPLE)), set: function (a) {
          phase(a, 1); st.text(a, 'note', '照合ルールは職員と合意。怪しい組は手作業で確認。');
        } },
        { l: ['cons'], on: phases + ' ' + sheets + ' ' + rbars(5) + ' note', say: f('{0}人にはメールの<b>同意の記録がありません</b>。記録は残しますが印を付け、同意するまでメールは送りません。メールを送れるのは{1}人です。', n(NOC), n(MAIL)), set: function (a) {
          phase(a, 1); st.text(a, 'note', '日本の個人情報保護法や迷惑メールの規制は、非営利団体にも適用される。'); st.tone(a, 'note', 'amber');
        }, wait: 4400 },
        { l: ['h4', 'map'], on: phases + ' map t0 t1 t2', say: f('<b>項目を対応付け</b>、サンプルでテストしてから移行します。合計の確認で{0}の寄付の二重計上が見つかり、修正後はCRMと会計が一致します。', M(DGIFT)), set: function (a) {
          phase(a, 2);
        }, wait: 4600 },
        { l: ['h5', 'train'], on: phases + ' ' + sheets + ' crm train note', say: '本番開始の前に、各チームが自分の業務について<b>研修</b>を受けます。古いシートは読み取り専用にし、誰も個人のコピーを持たないようにします。', set: function (a) {
          phase(a, 3); st.mark(a, sheets, sheets, 'tnonprofits-dim'); st.text(a, 'note', '読み取り専用のシート：初日から信頼できる情報源は1つ。'); st.tone(a, 'note', 'green');
        }, wait: 4200 },
        { l: ['h6', 'res'], on: phases + ' crm k0 k1 k2 note', say: f('3か月後、お礼は{1}日ではなく<b>{0}日</b>で届き、寄付者の継続率は{2}から{3}に上がりました。', THX[1], THX[0], pct(RET[0]), pct(RET[1])), set: function (a) {
          phase(a, 4); st.text(a, 'note', 'ディスカバリーでベースラインを測らないと、改善を示せない。'); st.tone(a, 'note', 'green');
        }, wait: 4400 },
        { l: ['take'], on: phases + ' crm k0 k1 k2 note moral', say: 'クライアントが求めたのはソフトウェアでした。本当に必要だったのは<b>きれいなデータ、同意、研修を受けた人</b>です。CRMがそれを定着させました。', set: function (a) {
          phase(a, 4); st.text(a, 'note', '引き継ぎ：データの責任者、毎月の確認、短い利用ガイド。'); st.tone(a, 'note', 'green');
        } }
      ]
    }));
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'crm-migration': {
        facts: [['ディスカバリー', 'ツールを選ぶ前に、聞き取りと業務の流れの整理で本当の問題を知ること。'],
          ['重複排除（名寄せ）', '合意した照合ルールで、同じ人を表す記録を統合すること。'],
          ['同意の記録', '本人が何に（メール、郵送、電話）、いつ同意したかの証拠。'],
          ['照合（リコンサイル）', '2つのシステムの合計が一致するか確認し、すべての差を説明すること。'],
          ['切り替え（カットオーバー）', '新しいシステムが唯一の情報源になり、古いものが凍結される瞬間。']],
        pitfalls: ['業務の流れを誰も知らないうちに、1週目でソフトウェアを選ぶこと。',
          '「後できれいにする」と汚いデータを移行し、結局きれいにしないこと。',
          '研修なしに本番を始め、職員が自分のスプレッドシートに戻ってしまうこと。'],
        uses: ['非営利団体やNGOのCRM・データベースプロジェクト。', '人のデータと同意が関わるあらゆる移行。',
          'デジタル化の力を高めるための助成金の申請書を書くとき。'],
        interview: [{ q: 'ある団体が来月CRMを入れたいと言っています。まず何をしますか？',
          a: 'ディスカバリーです。使う人と話し、主な業務の流れ（寄付からお礼まで、ボランティアの登録）を整理し、データとその同意を監査し、ベースライン付きで成功の姿を合意します。そのうえで合う中で最も簡単なツールを選び、きれいなデータを移行し、役割別に研修します。' }]
      }
    });
  })();

  /* ======================= 2. The non-profit sector in Japan ======================= */
  (function () {
    var st = K.stage('tnonprofits-r2-');
    var I = st.I;
    var nt = K.notes('japan-nonprofits', [
      ['h1', '# 日本の非営利団体'],
      ['many', '法人格はたくさん：法人格でルールと税の優遇が決まる'],
      ['', ''],
      ['h2', '# 主な法人格'],
      ['npo', '- NPO法人：都道府県または指定都市が認証'],
      ['nin', '- 認定NPO法人：寄付者が税の優遇を受けられる'],
      ['ippan', '- 一般社団法人 / 一般財団法人：登記だけで設立'],
      ['koeki', '- 公益社団法人 / 公益財団法人：公益性の認定を受ける'],
      ['shafuku', '- 社会福祉法人：介護や保育などの福祉サービスを運営'],
      ['', ''],
      ['h3', '# 日本の非営利団体と働く'],
      ['w1', '- 毎年所轄庁に報告し、一般に公開される'],
      ['w2', '- 多くは小規模：職員数人と多くのボランティア'],
      ['w3', '- 企業は社員ボランティアや寄付で支える'],
      ['', ''],
      ['h4', '# 事例：学習クラブが法人格を選ぶ'],
      ['case', '任意団体 → NPO法人 → のちに認定NPO法人'],
      ['', ''],
      ['take', '→ 活動と必要な資金提供者に合わせて法人格を選ぶ']
    ]);
    /* [form (JA · EN), how it is set up, donor tax benefit, benefit 0/1, tone] */
    var F = [
      ['NPO法人（特定非営利活動法人）', '1998年のNPO法に基づき、都道府県または指定都市が認証', '原則なし', 0, 'blue'],
      ['認定NPO法人', '市民の支持と適切な運営について追加の基準を満たしたNPO法人', 'はい', 1, 'green'],
      ['一般社団法人 / 一般財団法人', '登記のみ。認可は不要', 'いいえ', 0, 'gray'],
      ['公益社団法人 / 公益財団法人', '一般法人のうち、国または都道府県から公益認定を受けたもの', 'はい', 1, 'green'],
      ['社会福祉法人', '介護施設や保育所などの福祉サービスを運営するため認可を受けた法人', 'はい', 1, 'purple']
    ];
    var YES = F.filter(function (r) { return r[3] === 1; }).length;
    if (F.length !== 5 || YES !== 3) throw new Error('japan-nonprofits: data');
    var tbl = function (rows, hi) {
      return '<div class="tnonprofits-grid tnonprofits-r2-t" style="grid-template-columns: 1.25fr 1.6fr .75fr">' +
        '<span class="tnonprofits-gh">法人格</span><span class="tnonprofits-gh">設立のしかた</span><span class="tnonprofits-gh">寄付者の税の優遇</span>' +
        range(rows).map(function (k) {
          var on = k === hi ? ' tnonprofits-r2-hi' : '';
          return '<span class="tnonprofits-rl' + on + '">' + F[k][0] + '</span><span class="' + on + '">' + F[k][1] + '</span><span class="' +
            (F[k][3] ? 'tnonprofits-yes' : 'tnonprofits-no') + on + '">' + F[k][2] + '</span>';
        }).join('') + '</div>';
    };
    var W = [['報告', 'NPO法人は毎年、事業報告書と決算書を所轄庁に提出し、誰でも閲覧できます。', 'blue'],
      ['規模', '多くは小規模：有給職員数人、ボランティアの理事会、シンプルなツール。', 'amber'],
      ['企業', '提携企業はお金、物品、スキル、社員ボランティアの日を提供します。', 'green']];
    var G = [['さくら学習クラブ', '任意団体 · 法人格なし', 'gray'], ['NPO法人', '賃貸契約や市の委託契約を結べる', 'blue'], ['認定NPO法人', '寄付者が税の優遇を受けられる', 'green']];
    var GW = ['必要：賃貸契約、市の委託契約', '必要：市民の支持の実績'];
    var cards = 'w0 w1 w2', path = 'g0 g1 g2 gw0 gw1 x0 x1';
    S.push(K.lesson({
      level: 'pro', id: 'japan-nonprofits', title: '日本の非営利セクター', pillar: '日本',
      tag: '日本の非営利団体にはいくつかの<b>法人格</b>があります。法人格によって、誰が認めるか、寄付者が税の優遇を受けられるかが決まります。',
      nt: nt, st: st,
      html:
        I('tbl', 20, 34, '', { w: 760, cls: 'card gray tnonprofits-card' }) +
        W.map(function (w, k) { return I('w' + k, 20 + k * 258, 50, hd(w[0]) + '<div class="tnonprofits-sub">' + w[1] + '</div>', { w: 244, cls: 'card tnonprofits-card ' + w[2] }); }).join('') +
        LL.svg(st.W('x0', 'M 250 250 L 288 250') + st.W('x1', 'M 520 250 L 558 250')) +
        G.map(function (g, k) { return I('g' + k, 20 + k * 270, 216, K.node(g[0], g[1]), { w: 230, h: 68, cls: 'tnonprofits-node ' + g[2] }); }).join('') +
        GW.map(function (t, k) { return I('gw' + k, 150 + k * 270, 298, t, { w: 240, cls: 'tnonprofits-tag amber' }); }).join('') +
        I('note', 20, 340, '', { w: 760, cls: 'tnonprofits-tag gray' }) +
        K.moral(st, '活動と必要な資金提供者に合わせて法人格を選ぶ'),
      reset: function (a) { st.mark(a, 'g0 g1 g2', '', 'tnonprofits-on'); st.tone(a, 'note', 'gray'); },
      steps: [
        { l: ['h1', 'many'], on: 'tbl', say: '日本では非営利団体はいくつかの<b>法人格</b>を取れます。それぞれに根拠となる法律、認可、税のルールがあります。', set: function (a) {
          st.text(a, 'tbl', tbl(0));
        } },
        { l: ['h2', 'npo'], on: 'tbl', say: '<b>NPO法人</b>（特定非営利活動法人）は1998年のNPO法でできました。都道府県または指定都市が認証し、毎年の報告を受けます。', set: function (a) {
          st.text(a, 'tbl', tbl(1, 0));
        }, wait: 4400 },
        { l: ['nin'], on: 'tbl', say: '幅広い<b>市民の支持</b>と適切な運営を示したNPO法人は、<b>認定NPO法人</b>になれます。そうなると寄付者は税の優遇を受けられます。', set: function (a) {
          st.text(a, 'tbl', tbl(2, 1));
        }, wait: 4400 },
        { l: ['ippan'], on: 'tbl', say: '<b>一般社団法人・一般財団法人</b>は登記だけで設立できます。早いのですが、寄付者への税の優遇はありません。', set: function (a) {
          st.text(a, 'tbl', tbl(3, 2));
        }, wait: 4200 },
        { l: ['koeki'], on: 'tbl', say: '一般法人は<b>公益</b>法人（公益社団・財団法人）になる申請ができます。認定後はより厳しいルールが適用され、寄付者は税の優遇を受けられます。', set: function (a) {
          st.text(a, 'tbl', tbl(4, 3));
        }, wait: 4200 },
        { l: ['shafuku'], on: 'tbl', say: '<b>社会福祉法人</b>は多くの介護施設や保育所を運営し、行政の厳しい監督を受けます。', set: function (a) {
          st.text(a, 'tbl', tbl(5, 4));
        } },
        { l: ['h3', 'w1', 'w2', 'w3'], on: cards + ' note', say: '日本の非営利団体と働くとき：報告は<b>公開</b>され、多くのチームは<b>小規模</b>で、企業は重要なパートナーです。', set: function (a) {
          st.text(a, 'note', 'コンサルタントとして：ツールはシンプルに、予算は正直に、ボランティアを前提に計画する。');
        }, wait: 4200 },
        { l: ['h4', 'case'], on: path + ' note', say: '架空の事例：<b>さくら学習クラブ</b>は任意団体として子どもの学習支援をしています。賃貸契約と市の委託契約を結ぶため、NPO法人になります。', set: function (a) {
          st.mark(a, 'g0 g1 g2', 'g1', 'tnonprofits-on');
          st.text(a, 'note', '法人格があれば、ボランティア個人ではなく団体の名前で契約できる。');
        }, wait: 4400 },
        { l: ['case'], on: path + ' note', say: 'その後、支持の実績を積んで<b>認定NPO法人</b>を目指し、個人の寄付者が税の優遇を受けられるようにします。', set: function (a) {
          st.mark(a, 'g0 g1 g2', 'g2', 'tnonprofits-on');
          st.text(a, 'note', '選ぶ前に、最新のルールを所轄庁や専門家に確認する。'); st.tone(a, 'note', 'amber');
        } },
        { l: ['take'], on: path + ' note moral', say: '<b>活動</b>、<b>契約</b>、必要な<b>資金提供者</b>に合う法人格を選び、公開の報告を前提にしましょう。', set: function (a) {
          st.mark(a, 'g0 g1 g2', 'g2', 'tnonprofits-on');
          st.text(a, 'note', '法人格ごとに法律、認可、報告が違う。'); st.tone(a, 'note', 'green');
        } }
      ]
    }));
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'japan-nonprofits': {
        facts: [['NPO法人（特定非営利活動法人）', '1998年のNPO法に基づく特定非営利活動法人。都道府県または指定都市が認証する。'],
          ['認定NPO法人', '市民の支持について認定を受けたNPO法人。寄付には税の優遇がある。'],
          ['一般社団法人 / 一般財団法人', '一般社団法人・一般財団法人。登記で設立する。'],
          ['公益社団法人 / 公益財団法人', '公益社団法人・公益財団法人。国または都道府県が公益認定する。'],
          ['所轄庁', 'NPO法人を所管する行政庁：都道府県または指定都市。']],
        pitfalls: ['日本のNPOならどこでも寄付者に税の優遇があると思い込むこと。',
          '資金提供者や提携先が何を求めるか確かめずに、最も早く作れる法人格を選ぶこと。',
          '年次報告が公開されることを忘れること：数字は正確で、説明が必要。'],
        uses: ['団体にどの法人格を選ぶべきか助言するとき。', '企業が非営利団体と提携する前の調査（デューデリジェンス）。',
          '海外の寄付者に日本の寄付の仕組みを説明するとき。'],
        interview: [{ q: '日本の企業が地元の非営利団体と提携したいと考えています。何を確認しますか？',
          a: '法人格と地位（例：NPO法人や認定NPO法人）、公開された年次報告書と決算書、理事会とガバナンス、これまでの成果、個人データの保護方法です。そのうえで、提携の目標、予算、報告を書面で合意します。' }]
      }
    });
  })();

  /* ======================= 3. Incident: the emergency appeal ======================= */
  (function () {
    var st = K.stage('tnonprofits-r3-');
    var I = st.I;
    var nt = K.notes('emergency-appeal', [
      ['h1', '# インシデント：水害の緊急募金'],
      ['d0', '0日目：水無瀬（架空）で水害。こもれびはそこでセンターを運営'],
      ['', ''],
      ['h2', '# 1日目：開始'],
      ['w1', '- 文案：「水無瀬の水害支援のために」'],
      ['w2', '- 追加：「余剰は緊急支援基金に充てます」'],
      ['', ''],
      ['h3', '# 2日目：殺到'],
      ['s1', '- アクセス20倍。寄付フォームが遅くなる'],
      ['s2', '- 決済代行のホスト型ページに切り替える'],
      ['', ''],
      ['h4', '# 5日目：目標を超えた'],
      ['t1', '- 必要額¥30M、集まったのは¥45M'],
      ['t2', '- ページを変更：「目標達成、ありがとうございました」'],
      ['', ''],
      ['h5', '# 30日目：報告'],
      ['r1', '- ¥30Mを支援に、¥15Mを緊急支援基金に'],
      ['r2', '- 初めての寄付者7,200人を歓迎する'],
      ['', ''],
      ['take', '→ すべての約束を守れるように呼びかけ文を書く']
    ]);
    var DAY = [4000000, 12000000, 14000000, 9000000, 6000000];
    var RAISED = sum(DAY), NEED = 30000000, SURPLUS = RAISED - NEED, AVG = 5000, GIFTS = RAISED / AVG, NEW = GIFTS * 0.8;
    var cum = []; DAY.reduce(function (s, v) { s += v; cum.push(s); return s; }, 0);
    var HIT = cum.findIndex(function (c) { return c >= NEED; });
    if (RAISED !== 45000000 || SURPLUS !== 15000000 || GIFTS !== 9000 || NEW !== 7200 || HIT !== 2 || cum[1] !== 16000000) throw new Error('emergency-appeal: data');
    var TL = [['0日目', '水害'], ['1日目', '開始'], ['2日目', '殺到'], ['5日目', '目標超え'], ['30日目', '報告']];
    var BX = 480, BS = 280 / 14000000;
    var tl = range(5).map(function (k) { return 'd' + k; }).join(' ');
    var bars = function (k) { return range(k).map(function (j) { return 'bl' + j + ' b' + j; }).join(' '); };
    var side = function (a, title, lines, tone) { st.text(a, 'side', hd(title) + lines.map(function (l) { return li(l); }).join('')); st.tone(a, 'side', tone || 'gray'); };
    var day = function (a, k) { st.mark(a, tl, 'd' + k, 'tnonprofits-on'); };
    S.push(K.lesson({
      level: 'pro', id: 'emergency-appeal', title: 'インシデント：緊急募金', pillar: 'インシデント',
      tag: '災害時の募金では、1日目に公開する<b>呼びかけ文</b>が、30日目にそのお金で何ができるかを決めます。',
      nt: nt, st: st,
      html:
        TL.map(function (t, k) { return I('d' + k, 20 + k * 154, 34, K.node(t[0], t[1]), { w: 142, h: 50, cls: 'tnonprofits-node gray' }); }).join('') +
        I('side', 20, 100, '', { w: 360, cls: 'card gray tnonprofits-side' }) +
        I('wa', 400, 100, hd('文案A') + '<div class="tnonprofits-sub">「今すぐ水無瀬の水害支援にご寄付を」</div><div class="tnonprofits-flag">1円残らず水無瀬に限定。</div>', { w: 380, cls: 'card red tnonprofits-card' }) +
        I('wb', 400, 210, hd('文案B') + '<div class="tnonprofits-sub">「…水無瀬の水害支援のために。必要額を超えた場合は、他の緊急支援に使います」</div>', { w: 380, cls: 'card green tnonprofits-card' }) +
        DAY.map(function (v, k) {
          return I('bl' + k, 400, 100 + k * 40, f('{0}日目', k + 1), { w: 70, h: 32, cls: 'tnonprofits-blab' }) +
            I('b' + k, BX, 100 + k * 40, '<span>' + M(v) + '</span>', { w: Math.round(v * BS), h: 32, cls: 'tnonprofits-bar ' + (k <= HIT ? 'blue' : 'green') });
        }).join('') +
        I('status', 400, 310, '', { w: 380, cls: 'tnonprofits-tag gray' }) +
        I('c0', 400, 306, K.tile('集まった額', M(RAISED), f('目標{0}を{1}日目に達成', M(NEED), HIT + 1)), { w: 185, cls: 'tnonprofits-tile blue' }) +
        I('c1', 595, 306, K.tile('必要額を超えた分', M(SURPLUS), '文案B：緊急支援基金へ'), { w: 185, cls: 'tnonprofits-tile green' }) +
        I('g0', 400, 306, K.tile('寄付', n(GIFTS), f('平均{0}', yen(AVG))), { w: 185, cls: 'tnonprofits-tile blue' }) +
        I('g1', 595, 306, K.tile('初めての寄付者', n(NEW), pct(NEW / GIFTS)), { w: 185, cls: 'tnonprofits-tile purple' }) +
        K.moral(st, 'すべての約束を守れるように呼びかけ文を書く'),
      reset: function (a) { day(a, -1); st.tone(a, 'status', 'gray'); },
      steps: [
        { l: ['h1', 'd0'], on: tl + ' side', say: '大雨で<b>水無瀬</b>（架空）が浸水しました。こもれびはそこで子どものセンターを運営しています。家族には食料、掃除用品、安全に勉強できる場所が必要です。', set: function (a) {
          day(a, 0); side(a, '0日目', ['センターの職員は無事。影響を受けた家族は60。', '現地チームの見積もりによる必要額：¥30M。', '事務局長がインシデント会議を招集。'], 'red');
        }, wait: 4200 },
        { l: ['h2', 'w1', 'w2'], on: tl + ' side wa wb', say: '募金を開始します。<b>文案A</b>は1円残らず水無瀬に限定します。<b>文案B</b>は必要額を超えた場合の扱いを示しています。', set: function (a) {
          day(a, 1); side(a, '1日目：開始', ['明確なニーズと目標額：¥30M。', '呼びかけ文は寄付者への約束：法的にも道義的にも。', 'チームは文案Bを選ぶ。'], 'blue');
        }, wait: 4600 },
        { l: ['h3', 's1'], on: tl + ' side status ' + bars(2), say: f('テレビのニュースが水害を報じます。2日目は<b>{0}</b>が集まり、アクセスはふだんの20倍。寄付フォームがほとんど動かなくなります。', M(DAY[1])), set: function (a) {
          day(a, 2); side(a, '2日目：殺到', ['ページの読み込み：12秒。', '2回試して二重に払う寄付者も。', '「寄付は届いた？」という電話が鳴りやまない。'], 'red');
          st.text(a, 'status', '⚠ 寄付フォームが遅い：寄付を取りこぼしている'); st.tone(a, 'status', 'red');
        }, wait: 4400 },
        { l: ['s2'], on: tl + ' side status ' + bars(2), say: '対策：ボタンの行き先を、アクセス集中に強い決済代行の<b>ホスト型ページ</b>に変えます。二重払いは1日以内に返金します。', set: function (a) {
          day(a, 2); side(a, '2日目：解決', ['ホスト型の決済ページ：速く安全で、自分のサーバーにカード情報なし。', 'CRMで二重払いを見つけて返金。', '電話してくる人向けに、ウェブサイトに短いFAQ。'], 'green');
          st.text(a, 'status', '✓ ホスト型ページ稼働：1秒で表示'); st.tone(a, 'status', 'green');
        }, wait: 4400 },
        { l: ['h4', 't1'], on: tl + ' side c0 c1 ' + bars(5), say: f('寄付は続きます。5日目までに、必要額{1}に対して<b>{0}</b>が集まりました。計画より{2}多い額です。', M(RAISED), M(NEED), M(SURPLUS)), set: function (a) {
          day(a, 3); side(a, '5日目：うれしい悩み', [f('必要額{0}、集まった額{1}。', M(NEED), M(RAISED)), f('{0}日目に目標を達成。', HIT + 1), '超えた分は何に使ってよい？'], 'amber');
        }, wait: 4400 },
        { l: ['t2'], on: tl + ' side c0 c1 ' + bars(5), say: '文案Bのおかげで、超えた分は<b>緊急支援基金</b>に充てられます。文案Aだったら、こもれびは水無瀬で使い切るか、寄付者に尋ねるか、返金を申し出る必要がありました。', set: function (a) {
          day(a, 3); side(a, '5日目：行動', ['ページを変更：「目標達成、ありがとうございました」', '余剰のルールを見える場所に残す。', '理事会に報告し、リスク登録簿を更新する。'], 'green');
        }, wait: 4600 },
        { l: ['r2'], on: tl + ' side g0 g1 ' + bars(5), say: f('寄付は{0}件、そのうち<b>{1}件</b>は初めての寄付者からでした。災害時の寄付者の多くは、誰かが歓迎しない限り二度と寄付しません。', n(GIFTS), n(NEW)), set: function (a) {
          day(a, 3); side(a, '新しい寄付者をつなぎとめる', ['48時間以内にメールでお礼。', '30日目に写真付きの報告。', 'やさしく毎月寄付に誘う。'], 'purple');
        }, wait: 4400 },
        { l: ['h5', 'r1'], on: tl + ' side c0 c1 ' + bars(5), say: f('30日目、こもれびが報告します。{0}を支援に使い、{1}を緊急支援基金に。約束どおりです。', M(NEED), M(SURPLUS)), set: function (a) {
          day(a, 4); side(a, '30日目：報告', ['分野別の支出を、写真とストーリー付きで。', '余剰とその行き先。', '学んだこと：初日からホスト型ページを。'], 'blue');
        }, wait: 4400 },
        { l: ['take'], on: tl + ' side c0 c1 ' + bars(5) + ' moral', say: 'お金が来る前に<b>余剰のルール</b>を決め、アクセス集中に備え、すべての寄付者に報告しましょう。', set: function (a) {
          day(a, 4); side(a, '次の災害の前に', ['余剰のルール入りの呼びかけ文テンプレート。', 'ホスト型の決済ページを準備。', '新しい寄付者の歓迎の流れ。'], 'green');
        } }
      ]
    }));
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'emergency-appeal': {
        facts: [['緊急募金', '1つの災害や危機のための期間限定の募金キャンペーン。'],
          ['余剰条項', '目標額を超えたお金の使い道を示す呼びかけ文の一節。'],
          ['ホスト型決済ページ', '決済代行が運営する寄付ページ。アクセス集中とカード情報の扱いに対応している。'],
          ['呼びかけによる使途の限定', '特定の呼びかけに応えて寄せられたお金は、ふつうその目的に紐づく。'],
          ['報告', '寄付者に寄付の使い道を伝えること。次の募金での信頼の土台になる。']],
        pitfalls: ['目標額も余剰のルールもなしに募金を始めること。',
          'テレビの影響によるアクセス集中で落ちる、自前の寄付フォーム。',
          '何千人もの初めての災害時寄付者を1回きりとして扱い、歓迎しないこと。'],
        uses: ['災害対応と人道支援の募金。', 'ファンドレイジングチームのインシデント対応手順書。',
          'キャンペーン後の理事会レビュー：続けること、直すこと。'],
        interview: [{ q: '募金が必要額を大きく超え、呼びかけ文には「この水害のためだけに」とありました。どうしますか？',
          a: 'すぐに募金を止めるか変更し、その文言でこれ以上お金が入らないようにします。本当にニーズがあれば、同じ水害の長期的な復興に使います。そうでなければ寄付者に連絡して他の用途に使う同意を求め、返金も申し出ます。専門家の助言を受け、理事会に報告し、次回に向けてテンプレートを直します。' }]
      }
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);
})();
