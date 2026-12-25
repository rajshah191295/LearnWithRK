/* Hospitality & Hotels track: Advanced lessons (level 'adv'): overbooking as a data-driven risk, the rules a
 * hotel follows in Japan, and digital / AI use cases with a pilot and guardrails.
 * Uses the kit window.THOSP from core.js. Notes lines are found by fixed keys (at('key')), so translations
 * never break the lookup. Every step paints its full end state; every number on stage comes from the fixed
 * data below, with checks that throw if it drifts. Every class and id starts with thospitalit-
 * (CSS: advanced.css). People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var K = window.THOSP;
  var yen = K.yen, pct = K.pct, sum = K.sum, range = K.range, hd = K.hd, li = K.li, row = K.row;
  var S = [];

  /* ======================= 1. Overbooking ======================= */
  (function () {
    var st = K.stage('thospitalit-a1-');
    var I = st.I;
    var nt = K.notes('overbooking', [
      ['h1', '# オーバーブッキング：客室数より多く売る'],
      ['full', 'ホテルソラ神田の金曜日：120 室中 120 室が販売済み'],
      ['ns', 'それでも毎晩約 8 人の客が来ない（ノーショー、直前キャンセル）'],
      ['', ''],
      ['h2', '# 過去のデータを読む'],
      ['hist', '直近 10 回の金曜日のノーショー：5～11 人、平均 8 人'],
      ['sim', 'N 室オーバーブッキング：埋まる追加客室と送客する客の比較'],
      ['money', '埋まった 1 室ごとに +¥12,000 · 送客 1 人ごとに −¥30,000'],
      ['best', 'このデータでの最適値：7 室のオーバーブッキング'],
      ['', ''],
      ['h3', '# 客を他館へ送客する'],
      ['walk', '近くの同等ホテルを手配し、宿泊費とタクシー代を払い、謝罪する'],
      ['who', '常連会員と長期滞在客は守る。送客する客には早めに連絡する'],
      ['', ''],
      ['h4', '# 管理策'],
      ['ctl', 'デポジットとキャンセル料でノーショーを減らす。大型イベントの夜はオーバーブッキングしない'],
      ['', ''],
      ['take', '→ データでオーバーブッキングし、リスクに上限を設け、送客の計画を事前に用意する']
    ]);
    var at = nt.at;
    /* no-shows + late cancellations on the last 10 Fridays (fictional) */
    var NS = [7, 9, 5, 8, 11, 6, 8, 10, 7, 9];
    var ROOMS = 120, ADR = 15000, VAR_COST = 3000, MARGIN = ADR - VAR_COST, WALK = 30000;
    var AVG = sum(NS) / NS.length;
    var res = function (ob) {
      var fill = sum(NS.map(function (n) { return Math.min(ob, n); }));
      var walk = ob * NS.length - fill;
      return { fill: fill, walk: walk, net: fill * MARGIN - walk * WALK };
    };
    var R = range(13).map(res);
    var BEST = 0;
    R.forEach(function (r, k) { if (r.net > R[BEST].net) BEST = k; });
    if (AVG !== 8 || Math.min.apply(null, NS) !== 5 || Math.max.apply(null, NS) !== 11 || MARGIN !== 12000 || BEST !== 7 ||
      R[4].net !== 480000 || R[4].walk !== 0 || R[7].fill !== 67 || R[7].walk !== 3 || R[7].net !== 714000 ||
      R[12].walk !== 40 || R[12].net !== -240000 || R[5].net !== 600000) throw new Error('overbooking: data');
    var BASE_H = 262, HS = 11, AX = 236, SC = 70 / 714000;
    var hist = range(10).map(function (k) { return 'c' + k + ' v' + k; }).join(' ') + ' avg hcap';
    var bars = range(13).map(function (k) { return 'b' + k + ' l' + k; }).join(' ') + ' axis bcap';
    var barKeys = range(13).map(function (k) { return 'b' + k; });
    var note = function (a, html, cls) { st.text(a, 'note', li(html, cls)); };
    var sim = function (a, ob) {
      var r = R[ob];
      st.text(a, 'sim', hd('オーバーブッキング： ' + ob + ' 室') +
        row('受け付ける予約', (ROOMS + ob) + ' 件まで') +
        row('埋まった追加客室（金曜 10 回）', K.n(r.fill)) +
        row('送客した客（金曜 10 回）', K.n(r.walk)) +
        row('純増益（金曜 10 回）', yen(r.net), 'thospitalit-sum'));
      st.tone(a, 'sim', r.net < 0 ? 'red' : (ob === BEST ? 'green' : 'blue'));
    };
    var plan = function (a, ctl) {
      st.text(a, 'plan', ctl
        ? hd('リスクを減らす管理策') + li('返金不可料金にはデポジットかカード保証') + li('到着前日からキャンセル料') +
          li('大型イベントや大口団体の夜はオーバーブッキングしない') + li('RMS が毎日上限を再計算する')
        : hd('送客計画（18:00 までに準備）') + li('近くの提携ホテル 2 軒、料金は事前に合意') + li('初泊の宿泊費とタクシー代はホテルが負担') +
          li('到着前に客へ電話し、謝罪とクレジットを提供') + li('常連会員と長期滞在客は守る'));
    };
    S.push({
      level: 'adv', id: 'overbooking', title: 'オーバーブッキング：客室数より多く売る', pillar: 'レベニュー', file: 'overbooking.md',
      tag: '来ない客もいます。データに基づく<b>オーバーブッキング</b>でその客室を埋められます。ただし送客のコストを計算に入れることが条件です。',
      code: nt.code,
      html:
        I('t0', 24, 36, K.tile('金曜日：販売客室', ROOMS + ' / ' + ROOMS, '帳簿上は満室'), { w: 170, cls: 'thospitalit-tile blue' }) +
        I('t1', 204, 36, K.tile('実際に来る客', String(ROOMS - AVG), AVG + ' 室が空いたまま'), { w: 170, cls: 'thospitalit-tile red' }) +
        I('plan', 24, 36, '', { w: 350, cls: 'card purple thospitalit-card' }) +
        NS.map(function (n, k) {
          var h = n * HS, x = 34 + k * 33;
          return I('c' + k, x, BASE_H - h, '', { w: 22, h: h, cls: 'thospitalit-col amber' }) +
            I('v' + k, x - 9, BASE_H - h - 17, String(n), { w: 40, cls: 'thospitalit-val' });
        }).join('') +
        I('avg', 24, BASE_H - AVG * HS, '', { w: 340, h: 0, cls: 'thospitalit-cap-line' }) +
        I('hcap', 24, 270, '直近 10 回の金曜日のノーショー · 破線：平均 ' + AVG, { w: 350, cls: 'thospitalit-xl' }) +
        I('sim', 400, 36, '', { w: 384, cls: 'card blue thospitalit-card' }) +
        I('axis', 400, AX, '', { w: 384, h: 2, cls: 'thospitalit-axis' }) +
        R.map(function (r, k) {
          var h = Math.max(2, Math.round(Math.abs(r.net) * SC)), x = 404 + k * 29;
          return I('b' + k, x, r.net >= 0 ? AX - h : AX + 2, '', { w: 22, h: h, cls: 'thospitalit-col ' + (r.net >= 0 ? 'green' : 'red') }) +
            I('l' + k, x - 4, 266, String(k), { w: 30, cls: 'thospitalit-val' });
        }).join('') +
        I('bcap', 400, 286, 'オーバーブッキング数ごとの純増益（金曜 10 回）', { w: 384, cls: 'thospitalit-xl' }) +
        I('note', 16, 318, '', { w: 768, cls: 'card gray thospitalit-card' }) +
        I('moral', 0, 392, '<span>データでオーバーブッキングし、リスクに上限を設け、送客の計画を事前に用意する</span>', { w: 800, cls: 'moral thospitalit-moral' }),
      steps: [
        { line: at('h1', 'full'), say: 'ホテルソラ神田の金曜日は<b>満室</b>です。全 ' + ROOMS + ' 室が予約済みで、新しい客はお断りしています。', run: function (a) {
          note(a, '帳簿上の満室は、建物が本当に満室という意味ではありません。');
          st.mark(a, barKeys, '', 'thospitalit-best');
          st.paint(a, 't0 note');
        }, wait: 3400 },
        { line: at('ns'), say: 'しかし普通の金曜日には約 <b>' + AVG + ' 人の客が来ません</b>。その客室は空いたままです: 毎週金曜に ' + yen(AVG * MARGIN) + ' の粗利を失っています。', run: function (a) {
          note(a, 'ノーショーと直前キャンセルの合計です。空室 1 室ごとに ' + yen(MARGIN) + ' (' + yen(ADR) + ' の料金 − ' + yen(VAR_COST) + ' のコスト)を稼げたはずです。', 'thospitalit-bad');
          st.mark(a, barKeys, '', 'thospitalit-best');
          st.paint(a, 't0 t1 note');
        }, wait: 3800 },
        { line: at('h2', 'hist'), say: 'まず<b>過去のデータ</b>から。直近 10 回の金曜日のノーショーは ' + Math.min.apply(null, NS) + '～' + Math.max.apply(null, NS) + '、平均 ' + AVG + '.', run: function (a) {
          note(a, 'RMS も同じ考え方で、より多くのデータを使います: 曜日、季節、チャネル、料金タイプ、予約からの日数です。');
          st.mark(a, barKeys, '', 'thospitalit-best');
          st.paint(a, 't0 t1 ' + hist + ' note');
        }, wait: 3800 },
        { line: at('sim'), say: '<b>4</b> 室オーバーブッキングすると: どの金曜日もノーショーが最低 ' + Math.min.apply(null, NS) + ' 人いたので、追加の 4 人は必ず部屋に入れました。送客はゼロです。', run: function (a) {
          note(a, '「送客」= 予約があるのに満室のホテルに着き、別のホテルへ案内される客のことです。');
          sim(a, 4); st.mark(a, barKeys, '', 'thospitalit-best');
          st.paint(a, 't0 t1 ' + hist + ' sim note');
        }, wait: 3800 },
        { line: at('money'), say: '<b>12</b> 室オーバーブッキングすると全室埋まりますが、 ' + R[12].walk + ' 人を他館へ送客し、1 人あたり ' + yen(WALK) + ' かかります。結果はマイナスです: ' + yen(R[12].net) + '.', run: function (a) {
          note(a, '送客には他館の宿泊費、タクシー代、信用のコストがかかり、二度と来ない客もいます。', 'thospitalit-bad');
          sim(a, 12); st.mark(a, barKeys, '', 'thospitalit-best');
          st.paint(a, 't0 t1 ' + hist + ' sim note');
        }, wait: 4000 },
        { line: at('sim', 'money'), say: '同じデータで 0 から 12 まで全部試すと、利益は<b>上がり、ピークを迎え、急に下がります</b>。送客が増えるからです。', run: function (a) {
          note(a, '最大 ' + Math.min.apply(null, NS) + ' 室までは追加の客が必ず入れるので、1 室増やすごとに金曜 10 回で ' + yen(NS.length * MARGIN) + ' 増えます。');
          sim(a, 5); st.mark(a, barKeys, '', 'thospitalit-best');
          st.paint(a, 't0 t1 ' + hist + ' sim ' + bars + ' note');
        }, wait: 4000 },
        { line: at('best'), say: 'ここでの最適値は <b>' + BEST + '</b>: ' + R[BEST].walk + ' 件の送客（金曜 10 回）が出ますが、 ' + yen(R[BEST].net) + ' の増益です。あと 1 室増やすと利益は下がり始めます。', run: function (a) {
          note(a, '少しの送客は追加利益の代償です。上限は経営判断で、少し利益を減らしても送客を減らすホテルもあります。');
          sim(a, BEST); st.mark(a, barKeys, 'b' + BEST, 'thospitalit-best');
          st.paint(a, 't0 t1 ' + hist + ' sim ' + bars + ' note');
          a.flash(st.id('b' + BEST));
        }, wait: 4200 },
        { line: at('h3', 'walk', 'who'), say: '送客が必要な場合の計画は、夕方<b>より前に</b>用意します: 提携ホテル、費用負担、誰に最初に電話するか。', run: function (a) {
          note(a, '上手に送客すれば信頼を保てます。下手に送客すると、1 泊分よりはるかに大きな損失になります。');
          sim(a, BEST); plan(a, false); st.mark(a, barKeys, 'b' + BEST, 'thospitalit-best');
          st.paint(a, 'plan sim ' + bars + ' note');
        }, wait: 4000 },
        { line: at('h4', 'ctl'), say: '<b>管理策</b>でリスクを小さくします: デポジットとキャンセル料でノーショーを減らし、大型イベントの夜はオーバーブッキングしません。', run: function (a) {
          note(a, '予約時には、すべての予約条件をはっきり示す必要があります。');
          sim(a, BEST); plan(a, true); st.mark(a, barKeys, 'b' + BEST, 'thospitalit-best');
          st.paint(a, 'plan sim ' + bars + ' note');
        }, wait: 4000 },
        { line: at('take'), say: 'オーバーブッキングは<b>リスクの判断</b>です。データで上限を決め、送客 1 件のコストを数え、送客計画を準備します。', run: function (a) {
          sim(a, BEST); plan(a, true); st.mark(a, barKeys, 'b' + BEST, 'thospitalit-best');
          st.paint(a, 'plan sim ' + bars + ' moral');
        }, wait: 3600 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'overbooking': {
        facts: [['ノーショー', '予約があるのに、来館もキャンセルもしない客。'],
          ['送客', '空室がないため、確定予約のある客を別のホテルへ移すこと。費用は元のホテルが払います。'],
          ['オーバーブッキング上限', '1 泊について、実際の客室数を超えて受け付ける予約数。客室タイプごとに決めることが多いです。'],
          ['キャンセル率 / ノーショー率', 'キャンセルまたは来館しない予約の割合。上限を決めるための入力です。']],
        pitfalls: ['すべての夜に 1 つの平均を使うこと。金曜日、祝日、イベントの夜は動きが違います。',
          '送客の長期的なコストを忘れること。去ってしまう常連客は 1 泊分よりずっと価値があります。',
          'アップグレード先のない客室タイプをオーバーブッキングすること。唯一のスイートやバリアフリールームなど。'],
        uses: ['RMS での日々の在庫管理。', '団体やイベントの夜。ノーショー率が大きく異なります。',
          'フロントでの送客手順。'],
        interview: [{ q: 'なぜ毎回、ノーショーの平均数だけオーバーブッキングしないのですか？',
          a: 'ノーショーはばらつくからです。平均よりノーショーが少ない夜は送客が出て、送客 1 件のコストは客室 1 室の粗利よりずっと大きくなります。最適な上限は平均だけでなく、データのばらつきとコストの比率から決まります。' }]
      }
    });
  })();

  /* ======================= 2. Rules a hotel follows in Japan ======================= */
  (function () {
    var st = K.stage('thospitalit-a2-');
    var I = st.I;
    var nt = K.notes('hotel-rules', [
      ['h1', '# 日本のホテルが守るルール'],
      ['lic', '開業：旅館業法の営業許可（地域の保健所を通じて）'],
      ['minpaku', '旅行者に貸す住宅：住宅宿泊事業法（民泊）、年間 180 泊まで'],
      ['book', '予約：税込価格を表示する。個人情報の利用目的を示す（個人情報保護法）'],
      ['reg', 'チェックイン：宿泊者名簿（氏名、住所、連絡先）'],
      ['pass', '日本に住所のない外国人旅行者：国籍、旅券番号、旅券の写し'],
      ['stay', '滞在：消防（警報、避難経路、訓練）と食品衛生（HACCP）'],
      ['refuse', '2023 年から：従業員に不当な要求を繰り返す客の宿泊を拒否できる'],
      ['pay', 'チェックアウト：カード情報は PCI DSS。一部の都市では宿泊税'],
      ['', ''],
      ['h2', '# ホテルみなとベイの内部監査'],
      ['gap', '宿泊者記録 420 件中 412 件が完全 · カード番号を紙に記録'],
      ['fix', '対策：チェックイン時に旅券をスキャン、紙の代わりに決済リンク'],
      ['', ''],
      ['take', '→ ルールはファイルの中ではなく、チェックインの流れに組み込む']
    ]);
    var at = nt.at;
    /* guest journey: [key, title, sub, tone] */
    var J = [['j0', '開業', '営業許可', 'purple'], ['j1', '予約', '料金 · 情報', 'blue'], ['j2', 'チェックイン', '宿泊者名簿', 'green'],
      ['j3', '滞在', '安全', 'amber'], ['j4', 'チェックアウト', '支払い · 税', 'red']];
    /* rule card per stage: [heading, lines] */
    var RULE = [
      ['営業許可', ['最初の客の前に旅館業法の営業許可', '民泊：届出、年間 180 泊まで']],
      ['公正な予約', ['税込価格で表示', 'わかりやすいキャンセル規定', '個人情報の利用目的']],
      ['宿泊者名簿', ['氏名、住所、連絡先', '外国人旅行者：国籍と旅券番号', '旅券の写し']],
      ['安全', ['火災警報、避難経路、訓練', '食品衛生（HACCP）', '不当な要求は拒否できる']],
      ['支払い', ['カード情報：PCI DSS', 'カードのセキュリティコードは保存しない', '一部の都市で宿泊税']]];
    var JX = function (k) { return 16 + k * 156; };
    /* audit of a fictional hotel: one month */
    var GUESTS = 420, MISSING = 8;
    var COMPLETE = GUESTS - MISSING;
    /* audit items: [text, pass] */
    var AUD = [['営業許可と消防の書類を保管', true], ['宿泊者名簿の完全性', false], ['サイトの価格は税込', true],
      ['予約ページにプライバシー通知', true], ['カード番号を保存しない処理', false], ['今年の避難訓練', true]];
    var FAILS = AUD.filter(function (x) { return !x[1]; }).length;
    if (COMPLETE !== 412 || pct(COMPLETE / GUESTS, 1) !== '98.1%' || FAILS !== 2 || AUD.length !== 6 || J.length !== RULE.length) throw new Error('hotel-rules: data');
    var nodes = J.map(function (j) { return j[0]; });
    var rules = range(5).map(function (k) { return 'r' + k; });
    var upto = function (n) { return nodes.join(' ') + ' ' + rules.slice(0, n).join(' ') + ' line'; };
    var audit = function (a, fixed) {
      st.text(a, 'aud', hd('ホテルみなとベイ · 内部監査') + AUD.map(function (x, k) {
        var ok = x[1] || fixed;
        var val = x[1] ? '✓ 合格' : (fixed ? '✓ 是正済み' : '✗ 不備');
        var extra = k === 1 && !fixed ? ' (' + COMPLETE + ' / ' + GUESTS + ' · ' + pct(COMPLETE / GUESTS, 1) + ')' : '';
        return row(x[0] + extra, val, ok ? 'thospitalit-pass' : 'thospitalit-fail');
      }).join(''));
    };
    var note = function (a, html, cls) { st.text(a, 'note', li(html, cls)); };
    var on = function (a, k) { st.mark(a, nodes, k == null ? '' : 'j' + k, 'thospitalit-on'); };
    S.push({
      level: 'adv', id: 'hotel-rules', title: '日本のホテルが守るルール', pillar: '規制', file: 'hotel-rules.md',
      tag: '開業からチェックアウトまで、客の流れの各段階に<b>ルール</b>があります。良いホテルはそれを業務の流れに組み込みます。',
      code: nt.code,
      html:
        I('line', 16, 63, '', { w: 768, h: 2, cls: 'thospitalit-axis' }) +
        J.map(function (j, k) { return I(j[0], JX(k), 38, K.node(j[1], j[2]), { w: 140, h: 52, cls: 'thospitalit-node ' + j[3] }); }).join('') +
        RULE.map(function (r, k) {
          return I('r' + k, JX(k), 104, hd(r[0]) + r[1].map(function (t) { return '<small>' + t + '</small>'; }).join(''), { w: 140, h: 196, cls: 'card ' + J[k][3] + ' thospitalit-mcard thospitalit-rule' });
        }).join('') +
        I('aud', 16, 104, '', { w: 768, cls: 'card gray thospitalit-card thospitalit-audit' }) +
        I('note', 16, 318, '', { w: 768, cls: 'card gray thospitalit-card' }) +
        I('moral', 0, 392, '<span>ルールはファイルの中ではなく、チェックインの流れに組み込む</span>', { w: 800, cls: 'moral thospitalit-moral' }),
      steps: [
        { line: at('h1'), say: '客の流れを 1 つ追いましょう: <b>開業</b>、予約、チェックイン、滞在、チェックアウト。段階ごとにルールがあります。', run: function (a) {
          note(a, 'これはプロジェクト業務のための概要で、法律相談ではありません。最新のルールは必ず所管の行政に確認してください。');
          on(a, null); st.paint(a, upto(0) + ' note');
        }, wait: 3600 },
        { line: at('lic', 'minpaku'), say: '最初の客を迎える前に、ホテルには旅館業法の<b>営業許可</b>が必要です。旅行者に貸す住宅は別の法律に従い、年間 180 泊の上限があります。', run: function (a) {
          note(a, '許可は都道府県や市が出し、窓口は地域の保健所です。');
          on(a, 0); st.paint(a, upto(1) + ' note');
        }, wait: 4200 },
        { line: at('book'), say: '客が<b>予約</b>するとき: 価格は消費税込みで表示し、キャンセル規定を明確にし、プライバシー通知で情報の使い方を示します。', run: function (a) {
          note(a, '日本の個人情報保護法は、利用目的の明示と安全な取り扱いを求めています。');
          on(a, 1); st.paint(a, upto(2) + ' note');
        }, wait: 4200 },
        { line: at('reg', 'pass'), say: '<b>チェックイン</b>ではホテルは宿泊者名簿をつけます。日本に住所のない外国人旅行者については、国籍と旅券番号も記録し、<b>旅券の写し</b>を保管します。', run: function (a) {
          note(a, '日本に住む人は、日本人でも外国人でも、ほかの客と同じように住所を記入します。');
          on(a, 2); st.paint(a, upto(3) + ' note');
        }, wait: 4400 },
        { line: at('stay', 'refuse'), say: '<b>滞在中</b>は消防と食品衛生のルールが適用されます。2023 年の旅館業法改正で、従業員に不当な要求を繰り返す客の宿泊を拒否できるようになりました。', run: function (a) {
          note(a, 'この改正でも、国籍などを理由に宿泊を拒否することは認められません。拒否には法律上の理由が必要です。');
          on(a, 3); st.paint(a, upto(4) + ' note');
        }, wait: 4400 },
        { line: at('pay'), say: '<b>チェックアウト</b>では: カード情報は PCI DSS 基準に従い、一部の都市ではホテルが 1 人 1 泊ごとの<b>宿泊税</b>も徴収します。', run: function (a) {
          note(a, '宿泊税の税率や課税の基準額は都市ごとに違い、変更されることもあります。その都市の最新のルールを確認してください。');
          on(a, 4); st.paint(a, upto(5) + ' note');
        }, wait: 4200 },
        { line: at('h2', 'gap'), say: '架空の<b>ホテルみなとベイ</b>の内部監査で、不備が ' + FAILS + ' 件見つかりました: 旅券の写しがない外国人客 ' + MISSING + ' 人と、紙に書かれたカード番号です。', run: function (a) {
          note(a, 'どちらの不備も業務の流れが原因です。忙しいフロントは写しを省き、電話予約は紙で受けていました。', 'thospitalit-bad');
          on(a, null); audit(a, false); st.paint(a, nodes.join(' ') + ' line aud note');
        }, wait: 4400 },
        { line: at('fix'), say: '対策は<b>業務の流れ</b>にあります: チェックイン用タブレットがキー発行の前に旅券をスキャンし、電話の客は安全なリンクで支払うので、カード番号を書き留めることはありません。', run: function (a) {
          note(a, '名簿が完成するまで PMS がチェックインを止めます。従業員はカード番号全体を見ることがありません。', 'thospitalit-good');
          on(a, 2); audit(a, true); st.paint(a, nodes.join(' ') + ' line aud note');
        }, wait: 4400 },
        { line: at('take'), say: 'ルールは<b>業務の流れに組み込む</b>と機能します。客がその場にいる瞬間に、法律が求めるものをシステムが尋ねるのです。', run: function (a) {
          on(a, null); audit(a, true); st.paint(a, nodes.join(' ') + ' line aud moral');
        }, wait: 3600 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'hotel-rules': {
        facts: [['旅館業法（Hotel Business Act）', '宿泊業を営むための中心となる法律: 営業許可、衛生、宿泊者名簿。'],
          ['住宅宿泊事業法', '旅行者に貸す住宅のための住宅宿泊事業法（2018 年）。年間 180 泊の上限があります。'],
          ['宿泊者名簿', 'ホテルが備える宿泊者名簿。日本に住所のない外国人旅行者については旅券の情報を含みます。'],
          ['APPI（個人情報保護法）', '日本の個人情報の法律: 利用目的、安全な取り扱い、第三者提供のルール。'],
          ['PCI DSS', 'カード情報を保存、処理、送信するすべての事業者向けの、カード業界のセキュリティ基準。']],
        pitfalls: ['コンプライアンスを、PMS やチェックインの手順ではなく、棚のファイルとして扱うこと。',
          '旅券の写しやカード番号を共有フォルダやメールに置くこと。',
          'ある都市の宿泊税のルールがどこでも同じだと思い込むこと。'],
        uses: ['セルフチェックイン機やタブレットの流れの設計。', 'カード番号ではなくトークンを返す決済事業者の選定。',
          '保健所や消防署の立入検査への準備。'],
        interview: [{ q: '日本のホテルのセルフチェックインを設計しています。流れを決めるルールはどれですか？',
          a: '旅館業法の宿泊者名簿（氏名、住所、連絡先。日本に住所のない外国人旅行者は国籍、旅券番号、旅券の写し）、その記録を安全に保管するための個人情報保護法、カードのセキュリティ（トークン、セキュリティコードを保存しない）、そして支払い時の地域の宿泊税です。' }]
      }
    });
  })();

  /* ======================= 3. Digital and AI use cases ======================= */
  (function () {
    var st = K.stage('thospitalit-a3-');
    var I = st.I;
    var nt = K.notes('hotel-ai', [
      ['h1', '# ホテルのデジタルと AI の活用例'],
      ['pain', '課題から始める：人手不足、同じ質問の繰り返し、手作業の価格設定'],
      ['map', '各アイデアを価値と、手間・リスクで配置する'],
      ['quick', 'クイックウィン：客向けメッセージアシスタント、口コミ分析'],
      ['', ''],
      ['h2', '# パイロット：メッセージアシスタント'],
      ['vol', '客からのメッセージは月 3,000 件。アシスタントが 45% に回答'],
      ['save', '1,350 件 × 4 分 = 月 90 時間の作業時間'],
      ['qa', '200 件の回答を人が確認：6 件が誤り（3%）→ ナレッジベースを修正'],
      ['hand', '人に引き継ぐ：苦情、アレルギー、返金、あいまいなもの'],
      ['', ''],
      ['h3', '# 大きな賭け'],
      ['rms', '需要予測と価格設定：システムが提案し、レベニューマネージャーが決める'],
      ['face', '顔認証チェックイン：プライバシーのリスクが高い。任意かつ同意が前提'],
      ['', ''],
      ['take', '→ 価値とリスクで選び、試して測り、人が判断に関わり続ける']
    ]);
    var at = nt.at;
    /* use cases: [key, label, x, y (on stage), tone] — placed by value (up) and effort/risk (right) */
    var UC = [['u0', 'メッセージアシスタント', 44, 66, 'green'], ['u1', '口コミ分析', 44, 120, 'green'],
      ['u2', '需要予測と価格設定', 228, 72, 'blue'], ['u3', '客室状況による省エネ', 228, 126, 'blue'],
      ['u4', '客室清掃のシフト', 44, 206, 'gray'], ['u5', '顔認証チェックイン', 228, 216, 'red']];
    var MSG = 3000, SHARE = 0.45, MIN = 4, SAMPLE = 200, WRONG = 6;
    var ANS = Math.round(MSG * SHARE), HOURS = ANS * MIN / 60;
    if (ANS !== 1350 || HOURS !== 90 || pct(WRONG / SAMPLE) !== '3%' || UC.length !== 6) throw new Error('hotel-ai: data');
    var ucs = UC.map(function (u) { return u[0]; });
    var grid = 'box qx qy q0 q1 q2 q3';
    var note = function (a, html, cls) { st.text(a, 'note', li(html, cls)); };
    var pilot = function (a, n) {
      var rows = [row('客からのメッセージ（月）', K.n(MSG)), row('アシスタントが回答', K.n(ANS) + ' (' + pct(SHARE) + ')'),
        row('削減できた作業時間', HOURS + ' 時間 / 月', 'thospitalit-sum'), row('人による確認での誤り', WRONG + ' / ' + SAMPLE + ' (' + pct(WRONG / SAMPLE) + ')')];
      st.text(a, 'pilot', hd('パイロット · ホテルソラ神田 · 3 か月') + rows.slice(0, n).join(''));
    };
    var side = function (a, which) {
      var T = {
        pain: ['まず課題から', ['ほとんどのシフトでフロントが 2 人不足', '毎日同じ 20 の質問：Wi-Fi、駐車場、荷物', '料金を 1 日 2 回手作業で変更']],
        hand: ['必ず人が対応', ['苦情や怒っている客', 'アレルギーと健康', '返金、規定外の価格', 'アシスタントが自信のないもの']],
        rms: ['予測と価格設定', ['データ：予約ペース、実績、地域のイベント', 'システムが料金を提案', 'レベニューマネージャーが承認または変更', '予測と実績を比べる']],
        face: ['高リスク：慎重に扱う', ['顔データは要配慮の個人情報', '明確な目的と客の同意', '通常のチェックインを必ず用意', '不要になったデータは削除']]
      }[which];
      st.text(a, 'side', hd(T[0]) + T[1].map(function (t) { return li(t); }).join(''));
    };
    S.push({
      level: 'adv', id: 'hotel-ai', title: 'デジタルと AI の活用例', pillar: 'AI', file: 'hotel-ai.md',
      tag: 'ホテルの課題から始め、各アイデアを<b>価値とリスク</b>で配置し、数字とガードレールを決めて試験導入します。',
      code: nt.code,
      html:
        I('box', 24, 36, '', { w: 384, h: 264, cls: 'thospitalit-matrix' }) +
        I('q0', 30, 40, 'クイックウィン', { w: 180, cls: 'thospitalit-ql green' }) +
        I('q1', 222, 40, '大きな賭け', { w: 180, cls: 'thospitalit-ql blue' }) +
        I('q2', 30, 180, 'あれば便利', { w: 180, cls: 'thospitalit-ql gray' }) +
        I('q3', 222, 180, '要検討', { w: 180, cls: 'thospitalit-ql red' }) +
        I('qx', 24, 302, '手間とリスク →', { w: 384, cls: 'thospitalit-xl' }) +
        I('qy', -96, 160, '価値 →', { w: 220, cls: 'thospitalit-xl thospitalit-vert' }) +
        UC.map(function (u) { return I(u[0], u[2], u[3], u[1], { w: 168, cls: 'thospitalit-chip ' + u[4] }); }).join('') +
        I('pilot', 428, 36, '', { w: 356, cls: 'card green thospitalit-card' }) +
        I('side', 428, 36, '', { w: 356, cls: 'card purple thospitalit-card' }) +
        I('note', 16, 318, '', { w: 768, cls: 'card gray thospitalit-card thospitalit-low' }) +
        I('moral', 0, 392, '<span>価値とリスクで選び、試して測り、人が判断に関わり続ける</span>', { w: 800, cls: 'moral thospitalit-moral' }),
      steps: [
        { line: at('h1', 'pain'), say: 'ツールからではなく、ホテルの<b>課題</b>から始めます: 人手不足、毎日同じ質問、手作業の価格設定。', run: function (a) {
          note(a, '誰かが毎日感じている課題を解決するなら、その活用例は試す価値があります。');
          side(a, 'pain'); st.mark(a, ucs, '', 'thospitalit-dim');
          st.paint(a, 'side note');
        }, wait: 3800 },
        { line: at('map'), say: '各アイデアを図に置きます: 上ほど<b>価値</b>が高く、右ほど<b>手間とリスク</b>が大きい。', run: function (a) {
          note(a, '手間にはデータ作業や研修も含みます。リスクにはプライバシー、誤回答、客の信頼が含まれます。');
          side(a, 'pain'); st.mark(a, ucs, '', 'thospitalit-dim');
          st.paint(a, grid + ' ' + ucs.join(' ') + ' side note');
        }, wait: 3800 },
        { line: at('quick'), say: '左上が<b>クイックウィン</b>です: 客向けメッセージアシスタントと口コミ分析。価値が高く、手間とリスクは小さい。', run: function (a) {
          note(a, '口コミ分析は大量の口コミを話題（朝食、騒音、清潔さ）ごとにまとめ、今月何が変わったかを示します。');
          side(a, 'pain'); st.mark(a, ucs, 'u2 u3 u4 u5', 'thospitalit-dim');
          st.paint(a, grid + ' ' + ucs.join(' ') + ' side note');
        }, wait: 3800 },
        { line: at('h2', 'vol'), say: 'アシスタントを 3 か月試験導入します。月 ' + K.n(MSG) + ' 件の客のメッセージのうち、<b>' + pct(SHARE) + '</b>: ' + K.n(ANS) + ' 件です。', run: function (a) {
          note(a, 'ホテル自身の情報から回答します: チェックイン時刻、Wi-Fi、駐車場、朝食、最寄り駅。');
          pilot(a, 2); st.mark(a, ucs, 'u1 u2 u3 u4 u5', 'thospitalit-dim');
          st.paint(a, grid + ' ' + ucs.join(' ') + ' pilot note');
        }, wait: 3800 },
        { line: at('save'), say: '1 件あたり約 ' + MIN + ' 分とすると、<b>' + HOURS + ' 時間 / 月</b>の作業時間がフロントの客対応に戻ります。', run: function (a) {
          note(a, 'ベースラインと比べて測ります: 試験導入前のメッセージ数、回答時間、客の評価。', 'thospitalit-good');
          pilot(a, 3); st.mark(a, ucs, 'u1 u2 u3 u4 u5', 'thospitalit-dim');
          st.paint(a, grid + ' ' + ucs.join(' ') + ' pilot note');
        }, wait: 3800 },
        { line: at('qa'), say: '品質を人が確認します: ' + WRONG + ' / ' + SAMPLE + ' 件のサンプル回答が<b>誤り</b>でした（' + pct(WRONG / SAMPLE) + '）。1 件はホテルにない無料のレイトチェックアウトを約束していました。', run: function (a) {
          note(a, '回答だけでなく元の情報を直します: レイトチェックアウトの規定をナレッジベースに加え、再テストします。', 'thospitalit-bad');
          pilot(a, 4); st.mark(a, ucs, 'u1 u2 u3 u4 u5', 'thospitalit-dim');
          st.paint(a, grid + ' ' + ucs.join(' ') + ' pilot note');
        }, wait: 4200 },
        { line: at('hand'), say: '必ず<b>人</b>に回すメッセージがあります: 苦情、アレルギー、返金、アシスタントが確信を持てないもの。', run: function (a) {
          note(a, '客にはアシスタントと話していることを伝え、いつでも人に代わってもらえるようにします。');
          side(a, 'hand'); st.mark(a, ucs, 'u1 u2 u3 u4 u5', 'thospitalit-dim');
          st.paint(a, grid + ' ' + ucs.join(' ') + ' side note');
        }, wait: 4000 },
        { line: at('h3', 'rms'), say: '<b>需要予測と価格設定</b>は大きな賭けです: 価値は高いですが、きれいなデータが必要で、最終判断はレベニューマネージャーが持ちます。', run: function (a) {
          note(a, '省エネもその 1 つです: PMS はどの客室が空いているか知っているので、そこの空調を弱められます。');
          side(a, 'rms'); st.mark(a, ucs, 'u0 u1 u4 u5', 'thospitalit-dim');
          st.paint(a, grid + ' ' + ucs.join(' ') + ' side note');
        }, wait: 4000 },
        { line: at('face'), say: '<b>顔認証チェックイン</b>は「要検討」に入ります: 顔データは要配慮なので、明確な目的と同意、そして断る人のための通常のチェックインが必要です。', run: function (a) {
          note(a, '早めに確認します: どんなデータを、なぜ、どれだけの期間、誰が見られるのか？', 'thospitalit-bad');
          side(a, 'face'); st.mark(a, ucs, 'u0 u1 u2 u3 u4', 'thospitalit-dim');
          st.paint(a, grid + ' ' + ucs.join(' ') + ' side note');
        }, wait: 4200 },
        { line: at('take'), say: '<b>価値とリスク</b>で選び、ベースラインを決めて試し、品質を人が確認し、客にとって大事なことは人が責任を持ちます。', run: function (a) {
          pilot(a, 4); st.mark(a, ucs, '', 'thospitalit-dim');
          st.paint(a, grid + ' ' + ucs.join(' ') + ' pilot moral');
        }, wait: 3600 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'hotel-ai': {
        facts: [['ナレッジベース', 'アシスタントが回答の元にする、ホテル自身の承認済み情報。モデルより、最新に保つことのほうが重要です。'],
          ['人への引き継ぎ', '話題（苦情、アレルギー）やアシスタントの確信度に応じて、会話を従業員に回すルール。'],
          ['ベースライン', '試験導入前の数値（件数、回答時間、評価）。結果を測れるようにします。'],
          ['話題別の感情分析', '朝食や騒音など、話題ごとに客の声をスコア化する口コミ分析。']],
        pitfalls: ['ツールから始めて、後から課題を探すこと。',
          '規定にない価格、返金、サービスをアシスタントに約束させること。',
          '明確な目的、同意、削除ルールなしに顔や健康のデータを集めること。'],
        uses: ['滞在前と滞在中の多言語メッセージ対応。', '総支配人向けの月次口コミレポート。',
          'RMS の料金提案。レベニューマネージャーが承認します。'],
        interview: [{ q: 'ホテルが AI チャットボットを導入したいと言っています。最初のプロジェクトをどう進めますか？',
          a: '課題とベースライン（メッセージ数、回答時間）から始めます。ホテル自身の情報で範囲を絞って試験導入し、引き継ぎのルール（苦情、アレルギー、返金）を決め、回答のサンプルを人が確認し、ナレッジベースを直し、測った結果だけで拡大を判断します。' }]
      }
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);
})();
