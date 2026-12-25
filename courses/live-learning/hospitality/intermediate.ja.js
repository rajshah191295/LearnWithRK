/* Hospitality & Hotels track: Intermediate lessons (level 'mid'): front desk, housekeeping and guest
 * data; the systems map around the PMS (sample architecture); OTAs vs direct booking.
 * Uses the kit window.THOSP from core.js. Notes lines are found by fixed keys (at('key')), so
 * translations never break the lookup. Every step paints its full end state; every number on stage
 * comes from the fixed data below, with checks that throw if it drifts. Every class and id starts with
 * thospitalit- (CSS: intermediate.css). People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var K = window.THOSP;
  var yen = K.yen, m = K.m, pct = K.pct, sum = K.sum, range = K.range, hd = K.hd, li = K.li, row = K.row;
  var S = [];

  /* ======================= 1. Front desk, housekeeping and guest data ======================= */
  (function () {
    var st = K.stage('thospitalit-m1-');
    var I = st.I;
    var nt = K.notes('front-desk-ops', [
      ['h1', '# 客室状況ボード'],
      ['status', '全客室に状況があり、PMS でリアルタイムに共有される'],
      ['codes', 'OC 滞在中 · DO 本日出発 · VD 空室未清掃 · VC 空室清掃済み · VI 点検済み · OOO 故障中'],
      ['', ''],
      ['h2', '# ある 1 日'],
      ['out', '11:00 チェックアウト：客室が VD になる'],
      ['clean', '客室清掃が清掃し（VC）、責任者が点検する（VI）'],
      ['stay', '連泊の客室は簡単な清掃'],
      ['in', '15:00 チェックイン：点検済みの客室だけを売る'],
      ['', ''],
      ['h3', '# 客室清掃の作業量'],
      ['work', '出発 60 室 × 30 分 + 連泊 40 室 × 15 分 = 40 時間'],
      ['ooo', '故障した客室 → 修理チケット → 故障中（販売不可）'],
      ['', ''],
      ['h4', '# 顧客データ'],
      ['data', 'プロファイル：宿泊履歴、好み、アレルギー、同意'],
      ['care', '目的を決めて集め、従業員には必要なものだけを見せる'],
      ['', ''],
      ['take', '→ 速く正確な客室状況 = 満足する客と満室']
    ]);
    var at = nt.at;
    /* status: key -> [code, name, tone] */
    var STS = { oc: ['OC', '滞在中', 'blue'], due: ['DO', '本日出発', 'purple'], vd: ['VD', '空室未清掃', 'red'],
      vc: ['VC', '空室清掃済み', 'amber'], vi: ['VI', '点検済み', 'green'], ooo: ['OOO', '故障中', 'gray'] };
    var LEG = ['oc', 'due', 'vd', 'vc', 'vi', 'ooo'];
    var ROOMS = range(12).map(function (k) { return 301 + k; });
    /* the board at five moments of the day */
    var PH = [
      ['oc', 'oc', 'oc', 'oc', 'due', 'due', 'due', 'due', 'due', 'due', 'vi', 'vi'],
      ['oc', 'oc', 'oc', 'oc', 'vd', 'vd', 'vd', 'vd', 'vd', 'vd', 'vi', 'vi'],
      ['oc', 'oc', 'oc', 'oc', 'vi', 'vi', 'vi', 'vc', 'vc', 'vd', 'vi', 'vi'],
      ['oc', 'oc', 'oc', 'oc', 'oc', 'oc', 'oc', 'vi', 'vi', 'vc', 'oc', 'oc'],
      ['oc', 'oc', 'oc', 'oc', 'oc', 'oc', 'oc', 'vi', 'vi', 'ooo', 'oc', 'oc']
    ];
    var CLOCK = ['07:00', '11:00', '13:00', '15:00', '16:30'];
    var count = function (p, s) { return PH[p].filter(function (x) { return x === s; }).length; };
    var ARRIVALS = count(3, 'oc') - count(2, 'oc');
    /* a 200-room day: departures, stayovers, minutes per clean, productive minutes per shift */
    var DEP = 60, STAY = 40, DEP_MIN = 30, STAY_MIN = 15, SHIFT = 420;
    var MINUTES = DEP * DEP_MIN + STAY * STAY_MIN, STAFF = Math.ceil(MINUTES / SHIFT);
    if (count(1, 'vd') !== 6 || ARRIVALS !== 5 || count(4, 'ooo') !== 1 || MINUTES !== 2400 || STAFF !== 6 || PH.some(function (p) { return p.length !== 12; })) throw new Error('front-desk-ops: data');
    var rooms = range(12).map(function (k) { return 'r' + k; });
    var board = rooms.join(' ') + ' ' + LEG.map(function (s, k) { return 'g' + k; }).join(' ');
    var paintBoard = function (a, p, hot) {
      PH[p].forEach(function (s, k) {
        st.text(a, 'r' + k, '<b>' + ROOMS[k] + '</b><small>' + STS[s][0] + '</small>');
        st.tone(a, 'r' + k, STS[s][2]);
      });
      st.mark(a, rooms, (hot || []).map(function (k) { return 'r' + k; }), 'thospitalit-hot');
      st.text(a, 'clock', K.tile('時刻', CLOCK[p]));
    };
    var note = function (a, html, cls) { st.text(a, 'note', li(html, cls)); };
    var RX = function (k) { return 16 + (k % 6) * 128; }, RY = function (k) { return k < 6 ? 82 : 146; };
    S.push({
      level: 'mid', id: 'front-desk-ops', title: 'フロント、客室清掃、顧客データ', pillar: '運営', file: 'front-desk-ops.md',
      tag: '客室状況ボードが<b>フロント</b>と<b>客室清掃</b>をつなぎます: 客室は本当に準備ができたときだけ売られます。',
      code: nt.code,
      html:
        LEG.map(function (s, k) { return I('g' + k, 16 + k * 128, 40, '<b>' + STS[s][0] + '</b> · ' + STS[s][1], { w: 120, cls: 'thospitalit-leg ' + STS[s][2] }); }).join('') +
        rooms.map(function (r, k) { return I(r, RX(k), RY(k), '', { w: 120, h: 54, cls: 'thospitalit-room gray' }); }).join('') +
        I('clock', 16, 216, '', { w: 120, cls: 'thospitalit-tile gray thospitalit-clock' }) +
        I('w0', 152, 216, K.tile('出発', DEP + ' × ' + DEP_MIN + ' 分', K.n(DEP * DEP_MIN) + ' 分'), { w: 150, cls: 'thospitalit-tile purple' }) +
        I('w1', 312, 216, K.tile('連泊', STAY + ' × ' + STAY_MIN + ' 分', K.n(STAY * STAY_MIN) + ' 分'), { w: 150, cls: 'thospitalit-tile blue' }) +
        I('w2', 472, 216, K.tile('清掃時間', (MINUTES / 60) + ' 時間', K.n(MINUTES) + ' 分（合計）'), { w: 150, cls: 'thospitalit-tile amber' }) +
        I('w3', 632, 216, K.tile('客室係', String(STAFF), (SHIFT / 60) + ' 時間の清掃 / 人'), { w: 152, cls: 'thospitalit-tile green' }) +
        I('prof', 152, 70, hd('顧客プロファイル · 田中ゆい（架空）') +
          row('宿泊回数', '4 回 · 前回は 3 月') + row('好み', '高層階 · 柔らかい枕') + row('アレルギー', 'そば') + row('販促メール', '同意なし'),
          { w: 632, cls: 'card blue thospitalit-card' }) +
        I('note', 16, 318, '', { w: 768, cls: 'card gray thospitalit-card' }) +
        I('moral', 0, 392, '<span>速く正確な客室状況が、満足する客と満室につながる</span>', { w: 800, cls: 'moral thospitalit-moral' }),
      steps: [
        { line: at('h1', 'status', 'codes'), say: '全客室に<b>状況</b>があります。07:00 の時点で、301～304 号室は連泊中、305～310 号室は本日<b>出発</b>です。', run: function (a) {
          note(a, 'フロント、客室清掃、保守は、PMS の同じボードを読み、更新します。スマートフォンで使うことも多いです。');
          paintBoard(a, 0); st.paint(a, board + ' clock note');
        }, wait: 3800 },
        { line: at('h2', 'out'), say: '客は 11:00 までにチェックアウトします。空いた客室は <b>VD</b>（空室未清掃）になります: 空いていますが、まだ売れません。', run: function (a) {
          note(a, 'チェックアウトでは客のフォリオ（請求書）も締めます: 客室、ミニバー、レストランの料金、税。');
          paintBoard(a, 1, [4, 5, 6, 7, 8, 9]); st.paint(a, board + ' clock note');
        }, wait: 3800 },
        { line: at('clean'), say: '客室係が各客室を清掃し（<b>VC</b>）、責任者が確認して<b>点検済み</b>（VI）にします。', run: function (a) {
          note(a, '13:00 までに 3 室が点検済み、2 室が点検待ち、1 室がまだ未清掃です。');
          paintBoard(a, 2, [4, 5, 6, 7, 8]); st.paint(a, board + ' clock note');
        }, wait: 3800 },
        { line: at('stay'), say: '301～304 号室は<b>滞在中</b>のままです: 連泊の簡単な清掃を受けるか、客が断れば清掃なしです。', run: function (a) {
          note(a, '今では多くのホテルが清掃不要の選択肢を用意しています（ポイントやドリンク券と引き換えが多い）。作業も水もリネンも減ります。');
          paintBoard(a, 2, [0, 1, 2, 3]); st.paint(a, board + ' clock note');
        }, wait: 3600 },
        { line: at('in'), say: '15:00、フロントは ' + ARRIVALS + ' 組の到着客をチェックインし、<b>点検済みの客室だけ</b>に案内します。', run: function (a) {
          note(a, '昼に着いた客は荷物を預け、客室が VI になった瞬間にメッセージを受け取りました。');
          paintBoard(a, 3, [4, 5, 6, 10, 11]); st.paint(a, board + ' clock note');
        }, wait: 3800 },
        { line: at('h3', 'work'), say: '清掃量で人員が決まります。200 室のホテルで出発が ' + DEP + ' 室、連泊が ' + STAY + ' 室なら、清掃に <b>' + (MINUTES / 60) + ' 時間</b>かかります: 客室係 ' + STAFF + ' 人が必要です。', run: function (a) {
          note(a, '出発の清掃は連泊より時間がかかるので、明日の出発リストが明日のシフトを決めます。');
          st.paint(a, 'clock w0 w1 w2 w3 note');
          st.text(a, 'clock', K.tile('計画対象', '明日'));
        }, wait: 4000 },
        { line: at('ooo'), say: '310 号室のエアコンが故障しました。保守にチケットが届き、客室は<b>故障中</b>になるので、どのチャネルでも売られません。', run: function (a) {
          note(a, '故障中の客室は在庫から外れます。レベニューチームはすぐに知る必要があります。');
          paintBoard(a, 4, [9]); st.paint(a, board + ' clock note');
        }, wait: 3800 },
        { line: at('h4', 'data', 'care'), say: 'PMS は<b>顧客プロファイル</b>も保持します: 宿泊履歴、好み、アレルギー。サービスを個人に合わせられますが、個人情報でもあります。', run: function (a) {
          note(a, '明確な目的で集め、販促には同意を取り、役割ごとに必要なものだけを見せ、不要になったものは削除します。');
          st.paint(a, 'prof note');
        }, wait: 4000 },
        { line: at('take'), say: '共有された<b>リアルタイムの客室状況</b>ときれいな顧客データがあれば、準備できた客室をすべて売り、一人ひとりの客にきちんと対応できます。', run: function (a) {
          paintBoard(a, 4); st.paint(a, board + ' clock moral');
        }, wait: 3600 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'front-desk-ops': {
        facts: [['フロントオフィス（フロント）', '予約、チェックインとチェックアウト、客のフォリオ、コンシェルジュ、ナイトオーディット。'],
          ['客室状況コード', 'OC、VD、VC、VI、OOO など。PMS によって名前は少し違いますが、考え方は同じです。'],
          ['故障中（OOO）と一時停止（OOS）', '故障中は客室を在庫から外します。一時停止は短時間のブロックで、通常は販売可能に数えたままです。'],
          ['ナイトオーディット', '1 日の締め: 客室料金の計上、残高の確認、営業日の更新。']],
        pitfalls: ['清掃済みでも未点検の客室をフロントが割り当て、客が問題を見つけること。',
          '客室状況を紙で更新して後から入力すること: 準備できた客室が売れないままになります。',
          'プロファイルの自由記述欄に、同意を得ていない健康などの要配慮情報が書かれていること。'],
        uses: ['廊下から状況を更新できる客室清掃アプリ。', '出発予測からのシフト計画。',
          'リピーターへの気配り（枕、階、アレルギーに配慮した朝食）。'],
        interview: [{ q: '明日は出発 80 室、連泊 30 室です。出発は 30 分、連泊は 15 分、客室係 1 人の清掃時間は 7 時間です。何人を配置しますか？',
          a: '80 × 30 + 30 × 15 = 2,850 分 = 47.5 時間。47.5 ÷ 7 = 6.8 なので客室係は 7 人、さらに欠勤や点検の分の余裕を持たせます。' }]
      }
    });
  })();

  /* ======================= 2. The systems map (sample architecture) ======================= */
  (function () {
    var st = K.stage('thospitalit-m2-');
    var I = st.I;
    var nt = K.notes('hotel-systems', [
      ['h1', '# ホテルのシステム全体図（構成例）'],
      ['pms', 'PMS：客室、予約、フォリオ、客室状況'],
      ['around', 'その周り：POS、ドアロック、CRM、会計'],
      ['', ''],
      ['h2', '# 客室を売る'],
      ['be', 'ホテル自身のサイトの予約エンジン（直販）'],
      ['ota', 'OTA と GDS：チャネルが多く、それぞれに管理画面がある'],
      ['cm', 'サイトコントローラー：1 本の接続で、ARI を全チャネルに送る'],
      ['ari', 'ARI = 空室、料金、在庫'],
      ['rms', 'RMS：料金を提案し、サイトコントローラーが配信する'],
      ['', ''],
      ['h3', '# 同期が遅いと'],
      ['race', '最後の 1 室に 1 分で 2 件の予約 → オーバーブッキング'],
      ['', ''],
      ['take', '→ 唯一の正（PMS）と、速い 1 本の出口（サイトコントローラー）']
    ]);
    var at = nt.at;
    /* nodes: [key, title, sub, x, y, w, h, tone] */
    var N = [
      ['be', '予約エンジン', '自社サイト', 16, 42, 150, 50, 'green'],
      ['ota', 'OTAs', 'TripNest · StayGo', 16, 108, 150, 50, 'amber'],
      ['gds', 'GDS', '旅行会社', 16, 174, 150, 50, 'amber'],
      ['cm', 'サイトコントローラー', 'ARI を配信', 226, 108, 160, 50, 'purple'],
      ['pms', 'PMS', '予約 · 客室 · フォリオ', 446, 100, 160, 66, 'blue'],
      ['rms', 'RMS', '価格設定', 466, 28, 120, 44, 'red'],
      ['desk', 'フロント', '電話 · 飛び込み', 466, 210, 120, 50, 'gray'],
      ['pos', 'POS', 'レストラン · バー', 646, 42, 138, 46, 'gray'],
      ['lock', 'ドアロック', 'カードキー', 646, 104, 138, 46, 'gray'],
      ['crm', 'CRM', '顧客プロファイル', 646, 166, 138, 46, 'gray'],
      ['erp', '会計', '売上 · 税', 646, 228, 138, 46, 'gray']
    ];
    var P = {}; N.forEach(function (n) { P[n[0]] = n; });
    var cy = function (k) { return P[k][4] + P[k][6] / 2; };
    /* wires: [key, path] */
    var W = [
      ['wbe', 'M 168 ' + cy('be') + ' L 224 ' + (cy('cm') - 10)],
      ['wota', 'M 168 ' + cy('ota') + ' L 224 ' + cy('cm')],
      ['wgds', 'M 168 ' + cy('gds') + ' L 224 ' + (cy('cm') + 10)],
      ['wcm', 'M 388 ' + cy('cm') + ' L 444 ' + cy('cm')],
      ['wrms', 'M 526 74 L 526 98'],
      ['wdesk', 'M 526 208 L 526 168'],
      ['wpos', 'M 608 ' + (cy('pms') - 14) + ' L 644 ' + cy('pos')],
      ['wlock', 'M 608 ' + (cy('pms') - 4) + ' L 644 ' + cy('lock')],
      ['wcrm', 'M 608 ' + (cy('pms') + 6) + ' L 644 ' + cy('crm')],
      ['werp', 'M 608 ' + (cy('pms') + 16) + ' L 644 ' + cy('erp')]
    ];
    /* the deluxe double for Saturday: rooms left and rate, before / after */
    var LEFT = 5, RATE = 18000, RATE2 = 19500;
    var CHANNELS = ['自社サイト', 'TripNest', 'StayGo', 'GDS'];
    if (CHANNELS.length !== 4 || RATE2 - RATE !== 1500 || LEFT - 1 !== 4) throw new Error('hotel-systems: data');
    var nodes = N.map(function (n) { return n[0]; });
    var ids = function (keys) { return keys.split(' '); };
    var core = 'pms desk pos lock crm erp wdesk wpos wlock wcrm werp';
    var sell = core + ' be ota gds cm wbe wota wgds wcm';
    var all = sell + ' rms wrms';
    /* ARI table: rows per channel; `bad` marks a channel still showing stale availability */
    var ari = function (a, left, rate, stale) {
      st.text(a, 'ari', hd('土曜日 · デラックスダブル') + CHANNELS.map(function (c, k) {
        var l = stale && k === 2 ? stale : left;
        return '<div class="thospitalit-row"><small>' + c + '</small><b' + (stale && k === 2 ? ' class="thospitalit-x"' : '') + '>' + l + ' 室残り · ' + yen(rate) + '</b></div>';
      }).join(''));
    };
    var note = function (a, html, cls) { st.text(a, 'note', li(html, cls)); };
    var on = function (a, keys) { st.mark(a, nodes, keys, 'thospitalit-on'); };
    S.push({
      level: 'mid', id: 'hotel-systems', title: 'PMS、サイトコントローラー、予約エンジン', pillar: 'システム', file: 'hotel-systems.md',
      tag: '<b>PMS</b> が客室の正しい情報を持ち、<b>サイトコントローラー</b>がすべての販売チャネルをそれに合わせます。',
      code: nt.code,
      html:
        LL.svg(W.map(function (w) { return st.W(w[0], w[1], {}); }).join('')) +
        N.map(function (n) { return I(n[0], n[3], n[4], K.node(n[1], n[2]), { w: n[5], h: n[6], cls: 'thospitalit-node ' + n[7] }); }).join('') +
        I('ari', 196, 192, '', { w: 220, cls: 'card purple thospitalit-card thospitalit-ari' }) +
        I('note', 16, 318, '', { w: 768, cls: 'card gray thospitalit-card' }) +
        I('moral', 0, 392, '<span>唯一の正（PMS）と、速い 1 本の出口（サイトコントローラー）</span>', { w: 800, cls: 'moral thospitalit-moral' }),
      steps: [
        { line: at('h1', 'pms'), say: '中心にあるのが <b>PMS</b>（宿泊管理システム）です: すべての客室、予約、客の請求、客室状況。', run: function (a) {
          note(a, 'PMS が空室と言えば空室です。ほかのシステムはすべて PMS から写すか、PMS に書き込みます。');
          st.paint(a, 'pms'); on(a, 'pms');
        }, wait: 3600 },
        { line: at('around'), say: 'その周りに: <b>フロント</b>、レストランの <b>POS</b>（料金は部屋付けに）、<b>ドアロック</b>、<b>CRM</b>、<b>会計</b>。', run: function (a) {
          note(a, '512 号室に付けた夕食は POS → PMS のフォリオへ流れ、チェックアウト時にフォリオが会計へ送られます。');
          st.paint(a, core); on(a, '');
        }, wait: 3800 },
        { line: at('h2', 'be'), say: 'ホテル自身のサイトの<b>予約エンジン</b>は客室を<b>直販</b>し、仲介業者への手数料がかかりません。', run: function (a) {
          note(a, 'PMS からリアルタイムの空室と料金を表示し、支払いやカード保証を受け付けます。');
          st.paint(a, core + ' be'); on(a, 'be');
        }, wait: 3600 },
        { line: at('ota'), say: '<b>OTA</b>（オンライン旅行会社）と旅行会社が使う <b>GDS</b> も同じ客室を売ります。各管理画面を手作業で更新するやり方では追いつきません。', run: function (a) {
          note(a, 'TripNest と StayGo は架空の OTA です。実際のホテルは 5～20 以上のチャネルにつないでいます。');
          st.paint(a, core + ' be ota gds'); on(a, 'ota gds');
        }, wait: 3800 },
        { line: at('cm', 'ari'), say: '<b>サイトコントローラー</b>が PMS とすべてのチャネルをつなぎ、<b>ARI</b>（空室、料金、在庫）を配信します。', run: function (a) {
          note(a, 'PMS での 1 つの変更が、数秒ですべてのチャネルに届きます。');
          ari(a, LEFT, RATE); st.paint(a, sell + ' ari'); on(a, 'cm');
        }, wait: 3800 },
        { line: at('cm'), say: 'TripNest の客が 1 室予約します。予約は PMS に流れ、新しい残室数 <b>' + (LEFT - 1) + ' 室</b>がすべてのチャネルに送られます。', run: function (a) {
          note(a, '予約は CRM（プロファイル）にも入り、到着時にはドアロックのシステム（カードキー）にも入ります。');
          ari(a, LEFT - 1, RATE); st.paint(a, sell + ' ari'); on(a, 'ota cm pms');
          a.send(st.id('ota'), st.id('cm'), '予約 1 件', 'thospitalit-pk');
          a.later(700, function () { a.send(st.id('cm'), st.id('pms'), '予約 1 件', 'thospitalit-pk'); });
        }, wait: 4000 },
        { line: at('rms'), say: '<b>RMS</b>（レベニューマネジメントシステム）は土曜日の埋まりが速いと見て、 ' + yen(RATE2) + 'を推奨します。サイトコントローラーが新しい料金を全チャネルに送ります。', run: function (a) {
          note(a, '同じ瞬間に全チャネルで同じ価格: 客も OTA も確認しています。');
          ari(a, LEFT - 1, RATE2); st.paint(a, all + ' ari'); on(a, 'rms cm');
          a.send(st.id('rms'), st.id('pms'), yen(RATE2), 'thospitalit-pk2');
        }, wait: 4000 },
        { line: at('h3', 'race'), say: '同期が遅いと、2 つの OTA が同じ 1 分に<b>最後の 1 室</b>を売ってしまいます。1 人の客は着いても部屋がありません。', run: function (a) {
          note(a, '対策: リアルタイムの双方向同期、チャネルと PMS が食い違ったときの警報、繁忙日の小さなバッファ。', 'thospitalit-bad');
          ari(a, 0, RATE2, '1'); st.paint(a, all + ' ari'); on(a, 'ota cm');
        }, wait: 4000 },
        { line: at('take'), say: '<b>唯一の正</b>（PMS）と<b>速い 1 本の出口</b>（サイトコントローラー）を持ち、残りはその周りにつなぎます。', run: function (a) {
          ari(a, LEFT - 1, RATE2); st.paint(a, all + ' moral'); on(a, 'pms cm');
        }, wait: 3600 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'hotel-systems': {
        facts: [['PMS', '宿泊管理システム: 在庫、予約、チェックイン・アウト、フォリオ、客室清掃、ナイトオーディット。'],
          ['サイトコントローラー', 'OTA、GDS、予約エンジンに ARI を送り、それらの予約を取り込むミドルウェア。'],
          ['CRS', 'セントラルリザベーションシステム: チェーンの多数のホテルで共有する在庫と料金。'],
          ['GDS', 'グローバル流通システム: 旅行会社や法人の出張手配ツールが使うネットワーク。'],
          ['RMS', 'レベニューマネジメントシステム: 需要を予測し、料金と宿泊制限を推奨します。']],
        pitfalls: ['サイトコントローラーの客室タイプや料金コードの紐付けミス: 違う客室を違う価格で売ってしまいます。',
          '2 つのシステムがどちらも空室の正として動いていること。',
          '決済事業者のトークンを使わず、客のカード情報をシステム間でコピーすること。'],
        uses: ['古いオンプレミスのシステムを置き換えるクラウド PMS プロジェクト。', '新しい OTA や予約エンジンの接続。',
          'レポートのための PMS、POS、CRM からのデータウェアハウス構築。'],
        interview: [{ q: '繁忙日にダブルブッキングが続くホテルがあります。まずどこを見ますか？',
          a: 'サイトコントローラーです: 同期ログと遅延、客室と料金の紐付け、手作業で更新しているチャネル、在庫を共有しているか分けているか。そのうえで不一致の警報と、繁忙日の小さなバッファを加えます。' }]
      }
    });
  })();

  /* ======================= 3. OTAs vs direct booking ======================= */
  (function () {
    var st = K.stage('thospitalit-m3-');
    var I = st.I;
    var nt = K.notes('ota-vs-direct', [
      ['h1', '# ¥20,000 の 1 室を売る 3 つの方法'],
      ['ota', 'OTA：手数料 15% → ホテルの手取り ¥17,000'],
      ['dir', '直販：カード手数料 + 広告 ≈ 8% → ホテルの手取り ¥18,400'],
      ['agt', 'ホールセラー / 旅行会社：ネット料金 25% 引き → ¥15,000'],
      ['', ''],
      ['h2', '# 1 か月：予約 1,000 件'],
      ['mix', 'OTA 60% · 直販 25% · 旅行会社 15%'],
      ['cost', '販売コスト ¥2.95M（客室売上の 14.8%）'],
      ['shift', 'OTA から直販へ 10 ポイント移す：月 +¥140,000'],
      ['', ''],
      ['h3', '# ゲームのルール'],
      ['parity', 'レートパリティ：全チャネルで同じ公開価格'],
      ['member', 'ログイン会員料金：直販で予約する正当な理由'],
      ['bb', 'OTA はそれでも集客力がある（その後直販で予約する客も）'],
      ['', ''],
      ['take', '→ チャネル構成は総額ではなく手取りで管理する']
    ]);
    var at = nt.at;
    var PRICE = 20000, BOOKINGS = 1000;
    /* channels: [name, cost share, share of bookings before, after, tone] */
    var CH = [['OTA', 0.15, 0.60, 0.50, 'amber'], ['直販', 0.08, 0.25, 0.35, 'green'], ['旅行会社', 0.25, 0.15, 0.15, 'purple']];
    var NET = CH.map(function (c) { return PRICE * (1 - c[1]); });
    var cost = function (i) { return sum(CH.map(function (c) { return Math.round(BOOKINGS * c[i]) * PRICE * c[1]; })); };
    var COST0 = cost(2), COST1 = cost(3), SAVE = COST0 - COST1, GROSS = PRICE * BOOKINGS;
    if (NET.join() !== '17000,18400,15000' || COST0 !== 2950000 || COST1 !== 2810000 || SAVE !== 140000 || GROSS !== 20e6 ||
      Math.abs(sum(CH.map(function (c) { return c[2]; })) - 1) > 1e-9 || Math.abs(sum(CH.map(function (c) { return c[3]; })) - 1) > 1e-9) throw new Error('ota-vs-direct: data');
    var SUB = ['多くの国から集客', '自社の客、自社のデータ', '団体とパッケージツアー'];
    var ch = function (k) {
      var c = CH[k], fee = PRICE * c[1];
      return hd(c[0]) + row('客の支払い', yen(PRICE)) + row('コスト ' + pct(c[1]), '−' + yen(fee)) + row('ホテルの手取り', yen(NET[k]), 'thospitalit-sum') +
        '<div class="thospitalit-split"><i class="thospitalit-net" style="width:' + (100 - c[1] * 100) + '%"></i><i class="thospitalit-fee" style="width:' + (c[1] * 100) + '%"></i></div>' +
        '<small class="thospitalit-chsub">' + SUB[k] + '</small>';
    };
    var MX = 16, MW = 560;
    /* mix bar: segment k at the shares of column i */
    var mix = function (a, i) {
      var x = MX;
      CH.forEach(function (c, k) {
        var w = Math.round(MW * c[i]);
        st.text(a, 'x' + k, '<b>' + Math.round(BOOKINGS * c[i]) + '</b><small>' + c[0] + '</small>');
        a.css(st.id('x' + k), 'left', x + 'px'); a.css(st.id('x' + k), 'width', (w - 3) + 'px');
        x += w;
      });
    };
    var costTile = function (a, after) {
      var c = after ? COST1 : COST0;
      st.text(a, 'tc', K.tile('販売コスト · 月', m(c), pct(c / GROSS, 1) + ' / ' + m(GROSS)));
    };
    var segs = 'mcap x0 x1 x2 tc';
    var note = function (a, html, cls) { st.text(a, 'note', li(html, cls)); };
    S.push({
      level: 'mid', id: 'ota-vs-direct', title: 'OTA と直販', pillar: '販売チャネル', file: 'ota-vs-direct.md',
      tag: '同じ客室でもチャネルごとに手取りが違います。チャネル構成は<b>手取り</b>で管理します。',
      code: nt.code,
      html:
        range(3).map(function (k) { return I('c' + k, 16 + k * 260, 40, '', { w: 248, cls: 'card ' + CH[k][4] + ' thospitalit-card' }); }).join('') +
        I('mcap', MX, 212, '今月のチャネル別予約（' + K.n(BOOKINGS) + ')', { w: MW, cls: 'thospitalit-cap' }) +
        range(3).map(function (k) { return I('x' + k, MX, 236, '', { w: 100, h: 50, cls: 'thospitalit-mix ' + CH[k][4] }); }).join('') +
        I('tc', 592, 212, '', { w: 192, cls: 'thospitalit-tile red' }) +
        I('ts', 592, 212, K.tile('削減額 · 月', '+' + yen(SAVE), 'OTA → 直販へ 10 ポイント'), { w: 192, cls: 'thospitalit-tile green' }) +
        I('note', 16, 318, '', { w: 768, cls: 'card gray thospitalit-card' }) +
        I('moral', 0, 392, '<span>チャネル構成は総額ではなく手取りで管理する</span>', { w: 800, cls: 'moral thospitalit-moral' }),
      steps: [
        { line: at('h1'), say: '1 室 1 泊、客の支払いは <b>' + yen(PRICE) + '</b>。ホテルに届く額は、<b>どこで</b>予約されたかで決まります。', run: function (a) {
          note(a, 'チャネルごとにコストがあります: 手数料、決済手数料、広告、割引されたネット料金。');
          range(3).forEach(function (k) { st.text(a, 'c' + k, ch(k)); });
          st.paint(a, 'note');
        }, wait: 3400 },
        { line: at('ota'), say: '<b>OTA</b> は手数料を取ります。ここでは ' + pct(CH[0][1]) + ': ホテルの手取りは ' + yen(NET[0]) + 'です。その代わり OTA は世界中から客を連れてきます。', run: function (a) {
          note(a, '手数料率は OTA、市場、契約によって違います。多く払うと表示順位が上がることもあります。');
          range(3).forEach(function (k) { st.text(a, 'c' + k, ch(k)); });
          st.paint(a, 'c0 note');
        }, wait: 3800 },
        { line: at('dir'), say: '<b>直販</b>の予約もタダではありません: カード手数料、予約エンジンの手数料、広告で合計約 ' + pct(CH[1][1]) + 'になります。ホテルの手取りは ' + yen(NET[1]) + ' で、客との関係も手に入ります。', run: function (a) {
          note(a, '直販の客のメールや好みはホテルのものなので、また迎えることができます。');
          range(3).forEach(function (k) { st.text(a, 'c' + k, ch(k)); });
          st.paint(a, 'c0 c1 note');
        }, wait: 3800 },
        { line: at('agt'), say: '<b>ホールセラーや旅行会社</b>はネット料金で仕入れます。ここでは公開価格より ' + pct(CH[2][1]) + ' 安く、ツアーや団体向けが多いです。', run: function (a) {
          note(a, '1 室あたりは最も安いですが、閑散期を数か月前から埋めてくれます。');
          range(3).forEach(function (k) { st.text(a, 'c' + k, ch(k)); });
          st.paint(a, 'c0 c1 c2 note');
        }, wait: 3800 },
        { line: at('h2', 'mix', 'cost'), say: '1 か月の予約 ' + K.n(BOOKINGS) + ' 件: ' + pct(CH[0][2]) + ' が OTA です。<b>販売コスト</b>は ' + m(COST0) + ', ' + pct(COST0 / GROSS, 1) + ' （客室売上比）です。', run: function (a) {
          note(a, '販売コストは、人件費に次いでホテルで 2 番目に大きいコストになることがよくあります。');
          range(3).forEach(function (k) { st.text(a, 'c' + k, ch(k)); });
          mix(a, 2); costTile(a, false); st.paint(a, 'c0 c1 c2 ' + segs + ' note');
        }, wait: 4000 },
        { line: at('shift'), say: '予約を OTA から直販へ <b>10 ポイント</b>移すだけで、客を増やさずに毎月 <b>' + yen(SAVE) + ' 多く</b>手元に残ります。', run: function (a) {
          note(a, '1 件移すごとの節約は ' + yen(NET[1] - NET[0]) + ': ' + Math.round(BOOKINGS * 0.1) + ' 件 × ' + yen(NET[1] - NET[0]) + ' = ' + yen(SAVE) + '.');
          range(3).forEach(function (k) { st.text(a, 'c' + k, ch(k)); });
          mix(a, 3); costTile(a, true); st.paint(a, 'c0 c1 c2 mcap x0 x1 x2 ts note');
        }, wait: 4000 },
        { line: at('h3', 'parity', 'member'), say: '多くの OTA 契約は<b>レートパリティ</b>（どこでも同じ公開価格）を求めます。ホテルはログインの先の<b>会員料金</b>や特典で直販の客を得ます。', run: function (a) {
          note(a, 'いくつかの国の競争当局は厳しいパリティ条項を制限しています。最新の契約と各地のルールを確認してください。');
          range(3).forEach(function (k) { st.text(a, 'c' + k, ch(k)); });
          mix(a, 3); st.paint(a, 'c0 c1 c2 mcap x0 x1 x2 ts note');
          st.mark(a, 'c0 c1 c2', 'c1', 'thospitalit-on');
        }, wait: 4200 },
        { line: at('bb'), say: 'OTA は敵ではありません。ホテルだけでは届かない客に届き、多くの客は <b>OTA でホテルを見つけて</b>から自社サイトで予約します。', run: function (a) {
          note(a, '良いやり方: OTA は埋めにくい夜や新しい市場に使い、リピートは直販で取ります。');
          range(3).forEach(function (k) { st.text(a, 'c' + k, ch(k)); });
          mix(a, 3); st.paint(a, 'c0 c1 c2 mcap x0 x1 x2 ts note');
          st.mark(a, 'c0 c1 c2', 'c0', 'thospitalit-on');
        }, wait: 4000 },
        { line: at('take'), say: '各チャネルは表示価格ではなく、ホテルに<b>残る額</b>（手取り）と、また来てくれる客で判断します。', run: function (a) {
          range(3).forEach(function (k) { st.text(a, 'c' + k, ch(k)); });
          mix(a, 3); st.paint(a, 'c0 c1 c2 mcap x0 x1 x2 ts moral');
          st.mark(a, 'c0 c1 c2', '', 'thospitalit-on');
        }, wait: 3600 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'ota-vs-direct': {
        facts: [['OTA', 'オンライン旅行会社: 多くのホテルの客室を売るサイトやアプリ。通常は手数料制です。'],
          ['マーチャント型とエージェンシー型', 'マーチャント型: OTA が客からお金を受け取り、後でホテルに払います。エージェンシー型: 客はホテルに払い、ホテルが OTA に手数料を払います。'],
          ['ネット料金', 'ホールセラーやツアー会社に売る割引価格。相手が自社の利益を上乗せします。'],
          ['メタサーチ', 'ホテルと OTA の価格を並べて表示する比較サイト。ホテルはクリックや予約ごとに払います。'],
          ['ネット RevPAR', '販売コストを引いた後の RevPAR。チャネル構成が変わるときにより公平な指標です。']],
        pitfalls: ['手数料や決済手数料を無視して、総額の売上でチャネルを比べること。',
          '契約違反になる公開値引きで直販を押し、客に値下げを待つ習慣をつけること。',
          'OTA での露出を減らしすぎて、弱い夜が空いたままになること。'],
        uses: ['手取りによる月次のチャネル構成レビュー。', '直販計画づくり: 予約エンジンの速さ、会員料金、メタサーチ。',
          'OTA との手数料と露出の交渉。'],
        interview: [{ q: 'OTA の予約の手取りは ¥17,000、直販は ¥18,400 です。直販はいつも良いのですか？',
          a: '1 件あたりでは ¥1,400 良いです。ただしその客がどのみち予約した場合に限ります。OTA はホテルが届かない客を連れてきて、弱い夜を埋めます。手取り、総量、リピートの価値を合わせて判断します。' }]
      }
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);
})();
