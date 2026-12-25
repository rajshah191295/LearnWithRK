/* Sports & Fitness Business track: Real world lessons (level 'pro'): a client project (a cashless stadium app
 * and its first match-day incident), the Japan sports market, and renewing a sponsor deal with data.
 * Uses the stage kit window.TSPORTSBUSI from core.js. Stage is 800 x 450 px. Notes panel: steps find
 * their lines by key with at(). Every step paints its full end state; every number on stage comes from the
 * fixed data below, with checks that throw if it drifts. Every class and id starts with tsportsbusi-.
 * People, clubs, companies and figures are fictional examples. */
(function () {
  'use strict';
  var K = window.TSPORTSBUSI;
  var m = K.m, yen = K.yen, pct = K.pct, sum = K.sum, range = K.range, keys = K.keys;
  var S = [];

  /* ======================= 1. Client case: a cashless stadium app ======================= */
  (function () {
    var st = K.stage('tsportsbusi-r1-');
    var I = st.I, W = st.W;
    var nt = K.notes('stadium-app', [
      ['h1', '# クライアント事例: スタジアムアプリ'],
      ['brief', 'Kawasemi FC + Minato Digital (どちらも架空)'],
      ['goals', '目標: デジタルチケット、飲食の事前注文、ファンをもっと知る'],
      ['', ''],
      ['h2', '# 計画'],
      ['plan', '調査 6週 → 開発 16週 → 2試合でパイロット → 展開'],
      ['arch', 'アプリ → クラウドのチケットサービス ← スタジアム Wi-Fi 経由のゲートスキャナー'],
      ['', ''],
      ['h3', '# 試合日1: 処理能力の確認'],
      ['need', '最後の1時間に 12,000人が到着: 1分に200人'],
      ['lanes', '30レーン × 1分に8スキャン = 240: 足りる'],
      ['', ''],
      ['h4', '# 障害'],
      ['wifi', 'Wi-Fi が過負荷 → 1分に3スキャン → 1分に90人'],
      ['queue', '20分後: 2,200人が行列'],
      ['fix', 'スキャナーをオフラインモードに: 1分に10 → 300'],
      ['clear', '22分で行列が解消、キックオフに間に合う'],
      ['trade', 'トレードオフ: オフラインではコピーされたチケットを見逃しうる → 変わるQR、30秒ごとに同期'],
      ['', ''],
      ['h5', '# シーズン後'],
      ['res', 'ゲート待ち 4分 · 識別できるファン 40% → 65% · 飲食 ¥900 → ¥1,050'],
      ['', ''],
      ['take', '→ 本物の混雑でテストし、ネットワークが落ちる前提で設計する']
    ]);
    var at = nt.at;
    var ARRIVE = 12000, MIN = 60, LANES = 30, ONLINE = 8, WEAK = 3, OFFLINE = 10, DOWN = 20;
    var NEED = ARRIVE / MIN, CAP_ON = LANES * ONLINE, CAP_WEAK = LANES * WEAK, CAP_OFF = LANES * OFFLINE;
    var QUEUE = (NEED - CAP_WEAK) * DOWN, CLEAR = QUEUE / (CAP_OFF - NEED);
    var FOOD0 = 900, FOOD1 = 1050;
    if (NEED !== 200 || CAP_ON !== 240 || CAP_WEAK !== 90 || CAP_OFF !== 300 || QUEUE !== 2200 || CLEAR !== 22 ||
      Math.round((FOOD1 / FOOD0 - 1) * 100) !== 17) throw new Error('stadium-app: data');
    var GOALS = [['ゲート待ち', '10分未満', 'green'], ['識別ファン', '40% → 60%', 'blue'], ['1人の飲食', yen(FOOD0) + ' → ' + yen(1000), 'amber'], ['キャッシュレス売店', '100%', 'purple']];
    var PH = [['調査', 6, 'gray'], ['開発', 16, 'blue'], ['パイロット', 4, 'amber'], ['展開', 6, 'green']];
    var PX = 24, PW = 552, WEEKS = sum(PH.map(function (p) { return p[1]; }));
    var phX = [], acc = 0;
    PH.forEach(function (p) { phX.push(PX + Math.round(acc * PW / WEEKS)); acc += p[1]; });
    var NODES = [['ファンアプリ', 'QRチケット、注文', 'blue', 24], ['チケットサービス', 'クラウド', 'purple', 224], ['ゲートスキャナー', '30レーン', 'green', 444]];
    var BARS = [['到着するファン', NEED, 'gray'], ['オンライン', CAP_ON, 'green'], ['弱い Wi-Fi', CAP_WEAK, 'red'], ['オフライン', CAP_OFF, 'blue']];
    var BX = 200, BY = 150, BDY = 42, BSC = 1.2;
    var goals = keys('g', 4), phases = keys('p', 4) + ' pl';
    var arch = keys('n', 3) + ' w0 w1 wifi';
    var bar = function (k) { return 'bl' + k + ' bb' + k; };
    var setQ = function (a, q, c, note) {
      st.text(a, 't0', K.tile('レーン', String(LANES), '開門はキックオフ60分前'));
      st.text(a, 't1', K.tile('行列', K.f('{0}人', K.n(q)), note));
      st.text(a, 't2', K.tile('解消まで', c, K.f('差し引き 1分に {0}人', CAP_OFF - NEED)));
    };
    S.push({
      level: 'pro', id: 'stadium-app', title: 'クライアント事例: キャッシュレスのスタジアムアプリ', pillar: 'クライアント案件', file: 'stadium-app.md',
      tag: 'クラブとITパートナーがデジタルチケットを導入します。試合日1にスタジアムの Wi-Fi が落ち、<b>オフラインの代替手段</b>がキックオフを救います。',
      code: nt.code,
      html:
        LL.svg(W('w0', 'M 174 84 L 220 84', { marker: 'm-arrow' }) + W('w1', 'M 440 84 L 398 84', { marker: 'm-arrow' })) +
        I('cap', 24, 22, 'Kawasemi FC × Minato Digital (架空)', { w: 570, cls: 'tsportsbusi-cap' }) +
        GOALS.map(function (g, k) { return I('g' + k, 24 + k * 142, 60, K.tile(g[0], g[1]), { w: 132, cls: 'tsportsbusi-tile tsportsbusi-sm ' + g[2] }); }).join('') +
        PH.map(function (p, k) {
          var w = (k < 3 ? phX[k + 1] : PX + PW) - phX[k];
          return I('p' + k, phX[k], 200, K.f('<b>{0}</b><small>{1}週</small>', p[0], p[1]), { w: w, h: 48, cls: 'tsportsbusi-seg ' + p[2] });
        }).join('') +
        I('pl', 24, 258, K.f('キックオフ会議から全面展開まで {0}週', WEEKS), { w: 552, cls: 'tsportsbusi-cap' }) +
        NODES.map(function (n, k) { return I('n' + k, n[3], 56, K.node(n[0], n[1]), { w: k === 1 ? 170 : 150, h: 56, cls: 'tsportsbusi-node ' + n[2] }); }).join('') +
        I('wifi', 380, 116, 'スタジアム Wi-Fi', { w: 130, cls: 'tsportsbusi-tag gray' }) +
        BARS.map(function (b, k) {
          return I('bl' + k, 24, BY + k * BDY, b[0], { w: 168, h: 34, cls: 'tsportsbusi-blab' }) +
            I('bb' + k, BX, BY + k * BDY, K.f('<span>{0} / 分</span>', b[1]), { w: Math.round(b[1] * BSC), h: 34, cls: 'tsportsbusi-bar ' + b[2] });
        }).join('') +
        I('t0', 24, 322, '', { w: 176, cls: 'tsportsbusi-tile gray' }) +
        I('t1', 212, 322, '', { w: 176, cls: 'tsportsbusi-tile red' }) +
        I('t2', 400, 322, '', { w: 176, cls: 'tsportsbusi-tile blue' }) +
        I('r0', 24, 180, K.tile('ゲート待ち (中央値)', '4分', '目標: 10分未満'), { w: 176, cls: 'tsportsbusi-tile green' }) +
        I('r1', 212, 180, K.tile('識別ファン', '40% → 65%', '目標: 60%'), { w: 176, cls: 'tsportsbusi-tile blue' }) +
        I('r2', 400, 180, K.tile('1人の飲食', yen(FOOD0) + ' → ' + yen(FOOD1), '+' + Math.round((FOOD1 / FOOD0 - 1) * 100) + '%'), { w: 176, cls: 'tsportsbusi-tile amber' }) +
        I('side', 606, 56, '', { w: 182, cls: 'card gray tsportsbusi-side' }) +
        I('moral', 0, 392, '<span>本物の混雑でテストし、ネットワークが落ちる前提で設計する</span>', { w: 800, cls: 'moral tsportsbusi-moral' }),
      steps: [
        { line: at('h1', 'brief', 'goals'), say: 'Kawasemi FC は Minato Digital にスタジアムアプリを依頼します: <b>デジタルチケット</b>、飲食の事前注文、そしてファンをよりよく知ることです。', run: function (a) {
          st.side(a, '依頼内容', ['4つの目標、それぞれに数値。', '設計の前にクラブと合意。']);
          st.paint(a, 'cap side ' + goals);
        }, wait: 4000 },
        { line: at('h2', 'plan'), say: K.f('計画: 調査6週、開発16週、2試合で<b>パイロット</b>、その後に展開。合計 {0}週です。', WEEKS), run: function (a) {
          st.side(a, 'フェーズ', ['開発はシーズン開幕前に終える。', 'パイロットは需要の低い2試合で行う。']);
          st.paint(a, 'cap side ' + goals + ' ' + phases);
        }, wait: 4000 },
        { line: at('arch'), say: '設計: アプリがQRチケットを表示し、<b>ゲートスキャナー</b>がスタジアムの Wi-Fi 経由でクラウドのチケットサービスに1枚ずつ確認します。', run: function (a) {
          st.tone(a, 'wifi', 'gray');
          st.side(a, 'オンライン確認', ['スキャンのたびにクラウドに問い合わせ: 有効か、未使用か?', '単純で、コピーのチケットを止められる。']);
          st.paint(a, 'cap side ' + arch);
        }, wait: 4000 },
        { line: at('h3', 'need', 'lanes'), say: K.f('<b>処理能力の確認</b>: 最後の1時間に {0}人 = 1分に {1}人。{2}レーン × {3}スキャン = 1分に {4}: 足ります。', K.n(ARRIVE), NEED, LANES, ONLINE, CAP_ON), run: function (a) {
          st.tone(a, 'wifi', 'gray');
          st.side(a, '平均ではなくピーク', ['ファンの多くは最後の1時間に来る。', 'ピークの1分に合わせてレーンを計画する。']);
          st.paint(a, 'cap side ' + arch + ' ' + bar(0) + ' ' + bar(1));
        }, wait: 4400 },
        { line: at('h4', 'wifi', 'queue'), say: K.f('試合日1: 15,000台のスマホで <b>Wi-Fi</b> が過負荷に。スキャンのたびにクラウドの応答を待ち、1レーン1分に3件。{0}分後には <b>{1}人</b>が並んでいます。', DOWN, K.n(QUEUE)), run: function (a) {
          st.tone(a, 'wifi', 'red');
          setQ(a, QUEUE, '—', K.f('{0}分後', DOWN));
          st.side(a, '障害', [K.f('ゲートは1分に {0}人しか通せない。', CAP_WEAK), 'キックオフまであと40分。']);
          st.paint(a, 'cap side ' + arch + ' ' + bar(0) + ' ' + bar(1) + ' ' + bar(2) + ' t0 t1');
          a.flash(st.ids('wifi bb2'));
        }, wait: 4600 },
        { line: at('fix', 'clear'), say: K.f('チームはスキャナーを<b>オフラインモード</b>に切り替えます: 署名つきQRコードを端末上で確認します。1分に {0}人、行列は {1}分で解消します。', CAP_OFF, CLEAR), run: function (a) {
          st.tone(a, 'wifi', 'red');
          setQ(a, QUEUE, K.f('{0}分', CLEAR), 'ピーク、その後減少');
          st.side(a, '代替手段', ['チケット一覧と鍵は各スキャナーにすでに入っていた。', '1つの判断、1回の無線連絡。']);
          st.paint(a, 'cap side ' + arch + ' ' + bar(0) + ' ' + bar(1) + ' ' + bar(2) + ' ' + bar(3) + ' t0 t1 t2');
          a.flash(st.ids('bb3 t2'));
        }, wait: 4600 },
        { line: at('trade'), say: '<b>トレードオフ</b>: オフラインでは、別のゲートで使われたコピーがスキャナーから見えません。対策: 数秒ごとに変わるQRコードと、30秒ごとに同期するスキャナーです。', run: function (a) {
          st.tone(a, 'wifi', 'amber');
          setQ(a, 0, K.f('{0}分', CLEAR), 'キックオフ前に解消');
          st.side(a, '受け入れたリスク', ['スクリーンショットはもう使えない。', '二重入場は30秒以内に分かる。']);
          st.paint(a, 'cap side ' + arch + ' ' + bar(0) + ' ' + bar(3) + ' t0 t1 t2');
        }, wait: 4600 },
        { line: at('h5', 'res'), say: K.f('振り返りで、本物の混雑を再現した負荷テストを加えます。シーズン後: ゲート待ち <b>4分</b>、識別できるファン65%、飲食支出 +{0}%。', Math.round((FOOD1 / FOOD0 - 1) * 100)), run: function (a) {
          st.side(a, '振り返り', ['責めない: 誰ではなく何が失敗したか。', 'ピーク時はオフラインモードが標準に。']);
          st.paint(a, 'cap side ' + goals + ' r0 r1 r2');
        }, wait: 4400 },
        { line: at('take'), say: '試合日には、計画が一度に 15,000人と向き合います。<b>失敗を前提に設計</b>: ピークを知り、テストし、代替手段を用意しておきます。', run: function (a) {
          st.side(a, 'まとめ', ['オンラインの手順には必ずオフラインの計画を。', '試合日の前に切り替えを練習する。']);
          st.paint(a, 'cap side ' + goals + ' r0 r1 r2 moral');
        }, wait: 3800 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'stadium-app': {
        facts: [['ピーク処理能力', 'ゲートが1分に通せるファンの数。平均ではなく一番混む1分に合わせて計画します。'],
          ['オフライン検証', 'サーバーに問い合わせず、スキャナーが端末上で署名つきQRコードを確認すること。'],
          ['変わるQRコード', '数秒ごとに変わるチケットのコードで、スクリーンショットは再利用できません。'],
          ['振り返り (Post-mortem)', '障害の後に人を責めずに行うレビュー: 時系列、原因、対策、担当者。']],
        pitfalls: ['オフィスの Wi-Fi でアプリをテストすること: 満員のスタジアムではまったく違う動きをします。',
          '誰も練習したことのない代替手段を持つこと。',
          'クライアントと合意した目標ではなく、ダウンロード数で導入の成功を測ること。'],
        uses: ['チケット、POS、入場など、あらゆるイベントシステムの本番開始計画。', '切り替えの判断がはっきりした試合日のランブック。',
          '結果を合意したKPIに結びつけるクライアント報告。'],
        interview: [{ q: 'ネットワークの過負荷で、試合日にチケットスキャナーが遅くなりました。どうしますか?',
          a: 'まずファンを守ります: 用意しておいたオフラインモードに切り替え、手動レーンを追加で開けます。そのうえで、変わるコードとこまめな同期で小さくした、期間限定のコピー券のリスクを受け入れます。試合後に振り返りを行い、観客規模の負荷テストを加えます。' }]
      }
    });
  })();

  /* ======================= 2. The Japan sports market ======================= */
  (function () {
    var st = K.stage('tsportsbusi-r2-');
    var I = st.I;
    var nt = K.notes('japan-market', [
      ['h1', '# 日本のスポーツ市場'],
      ['map', 'プロ野球、J.League、B.League、フィットネス'],
      ['', ''],
      ['h2', '# リーグ'],
      ['npb', 'NPB 野球: 6チームずつ2リーグ、計12チーム'],
      ['jl', 'J.League サッカー: 1993年から、J1–J3、ホームタウンと結びつくクラブ'],
      ['bl', 'B.League バスケットボール: 2016年から、アリーナが重要'],
      ['fit', 'フィットネス: ジムの会員率は米国や英国に比べて低い'],
      ['', ''],
      ['h3', '# 2つの所有モデル (架空のクラブ、¥M)'],
      ['corp', 'Tetsudo Stars: ¥6,000M のうち ¥2,000M を親会社が負担'],
      ['comm', 'Kawasemi FC: ¥4,000M、地元スポンサー300社'],
      ['risk', '親会社が ¥500M 削減 → −8% · 最大の地元スポンサーが撤退 → −3%'],
      ['', ''],
      ['h4', '# 会場'],
      ['venue', 'スタジアムの多くは公共のもの。民間事業者が運営できる (指定管理者制度)'],
      ['', ''],
      ['h5', '# 日本のクライアントと働く'],
      ['work', '根回しと稟議 · まずパイロット · 日本語の資料'],
      ['', ''],
      ['take', '→ 誰が払い、誰が決め、誰が会場を持つかを知る']
    ]);
    var at = nt.at;
    var MKT = [['NPB 野球', ['12チーム、6チームずつ2リーグ', '多くは大企業が所有'], 'blue'],
      ['J.League', ['1993年から、J1〜J3', 'ホームタウンと結びつく'], 'green'],
      ['B.League', ['バスケットボール、2016年から', 'まちの拠点となるアリーナ'], 'amber'],
      ['フィットネス', ['会員率が低い', '24時間・小型ジムが成長'], 'purple']];
    /* revenue mixes, ¥M: [label, value, tone] */
    var CORP = [['親会社', 2000, 'red'], ['チケット', 1500, 'green'], ['スポンサー', 1000, 'purple'], ['メディア', 800, 'blue'], ['その他', 700, 'gray']];
    var COMM = [['メディア', 1200, 'blue'], ['試合日収入', 1000, 'green'], ['スポンサー', 1400, 'purple'], ['物販', 400, 'amber']];
    var TC = sum(CORP.map(function (c) { return c[1]; })), TM = sum(COMM.map(function (c) { return c[1]; }));
    var CUT = 500, BIG = 120, LOCALS = 300;
    if (TC !== 6000 || TM !== 4000 || Math.round(CUT / TC * 100) !== 8 || Math.round(BIG / TM * 100) !== 3 || CORP[0][1] / TC > 0.34) throw new Error('japan-market: data');
    var BX = 24, SC = 0.092;
    var segs = function (p, arr, y) {
      var x = BX;
      return arr.map(function (c, k) {
        var w = Math.round(c[1] * SC);
        var h = I(p + k, x, y, K.f('<b>{0}</b><small>{1}</small>', K.n(c[1]), c[0]), { w: w, h: 44, cls: 'tsportsbusi-seg ' + c[2] });
        x += w;
        return h;
      }).join('');
    };
    var cards = keys('k', 4);
    var model = 'lc ' + keys('c', 5) + ' lm ' + keys('m', 4);
    var WORK = [['根回し nemawashi', '会議の前に一人ずつ話しておく'], ['稟議 ringi', '書面の承認が社内を順に上がる'],
      ['まずパイロット', '大きな契約の前に小さく安全な試行'], ['日本語の資料', '提案書やマニュアルを日本語で']];
    var work = keys('wk', 4);
    S.push({
      level: 'pro', id: 'japan-market', title: '日本のスポーツ市場', pillar: '日本', file: 'japan-market.md',
      tag: '日本のスポーツビジネスには<b>企業が所有するチーム</b>と<b>ホームタウンのクラブ</b>が混在します。誰が払い、誰が決めるかを知ることが、すべてのプロジェクトを形づくります。',
      code: nt.code,
      html:
        I('cap', 24, 22, '日本のスポーツ市場: 概観', { w: 570, cls: 'tsportsbusi-cap' }) +
        MKT.map(function (c, k) {
          return I('k' + k, 24 + k * 142, 56, K.hd(c[0]) + c[1].map(function (l) { return K.li(l); }).join(''), { w: 132, cls: 'card ' + c[2] + ' tsportsbusi-card' });
        }).join('') +
        I('lc', 24, 70, K.f('Tetsudo Stars (企業モデル) · {0}', m(TC)), { w: 560, cls: 'tsportsbusi-cap' }) + segs('c', CORP, 94) +
        I('lm', 24, 166, K.f('Kawasemi FC (地域モデル) · {0}', m(TM)), { w: 560, cls: 'tsportsbusi-cap' }) + segs('m', COMM, 190) +
        I('t0', 24, 260, K.tile(K.f('親会社が {0} 削減', m(CUT)), '−' + Math.round(CUT / TC * 100) + '%', 'Tetsudo の収入に対して'), { w: 260, cls: 'tsportsbusi-tile red' }) +
        I('t1', 300, 260, K.tile('最大のスポンサーが撤退', '−' + Math.round(BIG / TM * 100) + '%', K.f('{1}社中の {0}', m(BIG), LOCALS)), { w: 276, cls: 'tsportsbusi-tile purple' }) +
        I('v0', 24, 230, K.tile('会場の所有者', '市', '公費で建てたスタジアム'), { w: 176, cls: 'tsportsbusi-tile gray' }) +
        I('v1', 212, 230, K.tile('運営者', 'クラブ', '指定管理者'), { w: 176, cls: 'tsportsbusi-tile green' }) +
        I('v2', 400, 230, K.tile('使用日数', '365', 'イベント、カフェ、ジム、学校の見学'), { w: 176, cls: 'tsportsbusi-tile blue' }) +
        WORK.map(function (w, k) {
          return I('wk' + k, 24 + (k % 2) * 282, 70 + Math.floor(k / 2) * 92, K.hd(w[0]) + K.li(w[1]), { w: 270, cls: 'card ' + ['blue', 'purple', 'green', 'amber'][k] + ' tsportsbusi-card' });
        }).join('') +
        I('side', 606, 56, '', { w: 182, cls: 'card gray tsportsbusi-side' }) +
        I('moral', 0, 392, '<span>誰が払い、誰が決め、誰が会場を持つかを知る</span>', { w: 800, cls: 'moral tsportsbusi-moral' }),
      steps: [
        { line: at('h1', 'map'), say: '日本市場の4つの大きな分野: <b>プロ野球</b>、<b>J.League</b>、<b>B.League</b>、そして<b>フィットネス</b>です。', run: function (a) {
          st.side(a, '市場マップ', ['分野ごとに所有者とお金の流れが違う。', '分野によってクライアントは大きく異なる。']);
          st.paint(a, 'cap side ' + cards);
        }, wait: 3800 },
        { line: at('h2', 'npb'), say: '<b>NPB</b> のプロ野球は6チームずつ2リーグの12チームです。多くのチームはメディア、鉄道、食品、IT などの大企業に属しています。', run: function (a) {
          st.side(a, 'プロ野球', ['最も歴史があり、最大のプロリーグ。', 'チームは親会社のブランドの広告にもなる。']);
          st.paint(a, 'cap side ' + cards);
          a.flash(st.id('k0'));
        }, wait: 4000 },
        { line: at('jl'), say: '<b>J.League</b> は1993年に始まり、J1 から J3 の3部制です。各クラブには<b>ホームタウン</b>があり、地元のパートナーと協力します。', run: function (a) {
          st.side(a, 'サッカー', ['部の間に昇格と降格がある。', '地元企業と市が主要パートナー。']);
          st.paint(a, 'cap side ' + cards);
          a.flash(st.id('k1'));
        }, wait: 4000 },
        { line: at('bl', 'fit'), say: '<b>B.League</b> (バスケットボール) は2016年に始まり、アリーナを中心に置いています。<b>フィットネス</b>では、ジムの会員率が米国や英国に比べて低く、伸びる余地があります。', run: function (a) {
          st.side(a, 'バスケットボールとフィットネス', ['アリーナではコンサートやイベントも開かれる。', '小型の24時間ジムとシニア向けフィットネスが成長中。']);
          st.paint(a, 'cap side ' + cards);
          a.flash(st.ids('k2 k3'));
        }, wait: 4600 },
        { line: at('h3', 'corp', 'comm'), say: K.f('<b>所有モデル</b>は2つ。Tetsudo Stars は {1} のうち {0} を親会社から得ます。Kawasemi FC は地元スポンサー {2}社、メディア、チケットで成り立っています。', m(CORP[0][1]), m(TC), LOCALS), run: function (a) {
          st.side(a, '誰が払うか', ['企業モデル: 親会社が費用の一部を負担。', '地域モデル: 多くの小さなパートナーと市。']);
          st.paint(a, 'cap side ' + model);
        }, wait: 4600 },
        { line: at('risk'), say: K.f('親会社が {0} 減らすと、Tetsudo は一度に <b>{1}%</b> を失います。Kawasemi の最大のスポンサーが撤退しても、失うのは約 {2}% です。', m(CUT), Math.round(CUT / TC * 100), Math.round(BIG / TM * 100)), run: function (a) {
          st.side(a, '依存', ['1社の大口の支払い元は単一障害点。', '多くの小さなパートナーがリスクを分散する。']);
          st.paint(a, 'cap side ' + model + ' t0 t1');
          a.flash(st.ids('c0 t0'));
        }, wait: 4400 },
        { line: at('h4', 'venue'), say: 'スタジアムやアリーナの多くは<b>自治体が所有</b>しています。指定管理者制度のもとで、クラブや会社が1年を通じて会場を運営できます。', run: function (a) {
          st.side(a, '会場', ['会場運営で試合以外の収入が加わる。', '市との契約で料金と義務が決まる。']);
          st.paint(a, 'cap side ' + model + ' v0 v1 v2');
        }, wait: 4600 },
        { line: at('h5', 'work'), say: '日本のクライアントと働くには: 会議の前の<b>根回し</b>、<b>稟議</b>による承認、大きな契約の前のパイロット、そして日本語の資料です。', run: function (a) {
          st.side(a, '決定には時間がかかる', ['多くの人が承認し、その後は計画が揺るがない。', 'それに合わせてスケジュールを組む。']);
          st.paint(a, 'cap side ' + work);
        }, wait: 4600 },
        { line: at('take'), say: '日本でのどのプロジェクトでも、まず<b>誰が払い、誰が決め、誰が会場を持つか</b>を整理します。', run: function (a) {
          st.side(a, 'まとめ', ['親会社、市、地元のパートナー。', '承認の流れを尊重する。']);
          st.paint(a, 'cap side ' + work + ' moral');
        }, wait: 3800 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'japan-market': {
        facts: [['NPB (日本野球機構)', '日本のプロ野球の組織: セントラル・リーグとパシフィック・リーグの12チーム。'],
          ['J.League (Jリーグ)', '1993年に創設されたプロサッカーリーグ。J1、J2、J3 の部があり、クラブにはホームタウンがあります。'],
          ['B.League (Bリーグ)', '2016年に始まったプロバスケットボールリーグ。'],
          ['指定管理者制度 (Designated manager system)', 'スタジアムなどの公共施設を、民間の会社や団体が運営できるようにする制度。']],
        pitfalls: ['決めるのが親会社や市なのに、クラブだけに提案すること。',
          'すぐに「はい」が出ると期待すること: 承認は何人もの手を経ます (稟議)。',
          '日本で会場と所有がどう機能するか確かめずに、海外のモデルをまねること。'],
        uses: ['スポーツテック企業の市場参入計画。', 'クラブとその親会社へのパートナー提案。',
          '自治体との会場プロジェクト。'],
        interview: [{ q: 'クライアントとして、企業が所有する野球チームとホームタウンのサッカークラブはどう違いますか?',
          a: '野球チームは親会社と一緒に決めることが多く、親会社はチームをブランド広告とも見ています。サッカークラブは多くの地元スポンサーと、しばしばスタジアムの所有者でもある市に支えられています。何かを提案する前に、誰が払い誰が承認するかを整理します。' }]
      }
    });
  })();

  /* ======================= 3. Renewing a sponsor with data ======================= */
  (function () {
    var st = K.stage('tsportsbusi-r3-');
    var I = st.I, W = st.W;
    var nt = K.notes('sponsor-renewal', [
      ['h1', '# データでスポンサー契約を更新する'],
      ['sit', 'Aozora Bank (架空): ユニフォームスポンサー、年 ¥300M、契約満了'],
      ['ask', '銀行の CFO:「私たちはお金で何を得たのか?」'],
      ['', ''],
      ['h2', '# 測定した価値、昨シーズン (¥M)'],
      ['media', 'テレビと配信: はっきり見えるロゴ 20,400秒 ÷ 30秒 × ¥250,000 = 170'],
      ['soc', 'SNS: 1,200万回表示 × 1,000回あたり ¥500 = 6 · ホスピタリティ 20 × ¥1.5M = 30'],
      ['acc', 'ファンキャンペーン: 新規口座 4,000件 × ¥20,000 = 80'],
      ['tot', '合計 286: 契約料 ¥300M を下回る'],
      ['', ''],
      ['h3', '# 新しい価値'],
      ['pay', 'スタジアムのキャッシュレス決済パートナー: 予測 +100 → 386'],
      ['', ''],
      ['h4', '# 交渉'],
      ['prop', 'クラブの要求 ¥360M · 銀行の提示 ¥330M'],
      ['deal', '合意: ¥340M + 新規口座 5,000件で ¥20M のボーナス、3年'],
      ['meas', '四半期報告。モラル条項は双方向'],
      ['', ''],
      ['take', '→ 測定した価値を売り、上振れを分け合う']
    ]);
    var at = nt.at;
    var FEE = 300, ASK = 360, OFFER = 330, DEAL = 340, BONUS = 20;
    var SECS = 34 * 600, SPOT = 250000, MEDIA = SECS / 30 * SPOT / 1e6;
    var SOCIAL = 12e6 / 1000 * 500 / 1e6, HOSP = 20 * 1.5, ACC = 4000 * 20000 / 1e6, PAY = 100;
    var PARTS = [['テレビ', MEDIA, 'blue'], ['SNS', SOCIAL, 'purple'], ['ホスピ', HOSP, 'amber'], ['口座', ACC, 'green']];
    var TOT = sum(PARTS.map(function (p) { return p[1]; })), NEW = TOT + PAY;
    if (SECS !== 20400 || MEDIA !== 170 || SOCIAL !== 6 || HOSP !== 30 || ACC !== 80 || TOT !== 286 || NEW !== 386 ||
      (TOT / FEE).toFixed(2) !== '0.95' || (NEW / ASK).toFixed(2) !== '1.07') throw new Error('sponsor-renewal: data');
    var BASE = 300, SC = 0.6, CX0 = 64, CDX = 72, CW = 52;
    var cx = function (k) { return CX0 + k * CDX; };
    var y = function (v) { return BASE - Math.round(v * SC); };
    /* waterfall: [key, label, from, to, tone] */
    var COLS = [], acc = 0;
    PARTS.forEach(function (p, k) { COLS.push(['c' + k, p[0], acc, acc + p[1], p[2]]); acc += p[1]; });
    COLS.push(['c4', '合計', 0, TOT, 'gray'], ['c5', '決済', TOT, NEW, 'green tsportsbusi-plan'], ['c6', '新合計', 0, NEW, 'blue']);
    var colHtml = COLS.map(function (c, k) {
      var hgt = y(c[2]) - y(c[3]);
      return I(c[0], cx(k), y(c[3]), '', { w: CW, h: hgt, cls: 'tsportsbusi-col ' + c[4] }) +
        I('v' + k, cx(k) - 14, y(c[3]) - 19, (k === 5 ? '+' : '') + K.n(c[3] - c[2]), { w: CW + 28, cls: 'tsportsbusi-val' }) +
        I('x' + k, cx(k) - 12, BASE + 5, c[1], { w: CW + 24, cls: 'tsportsbusi-xl' });
    }).join('');
    var upto = function (n) { var r = []; for (var k = 0; k <= n; k++) r.push('c' + k, 'v' + k, 'x' + k); return r.join(' '); };
    var line = function (k, v, cls) { return W(k, 'M 50 ' + y(v) + ' L 552 ' + y(v), { cls: cls + ' dashed', marker: 'none' }); };
    var setT = function (a, value, price, pl) {
      st.text(a, 't0', K.tile('測定した価値', m(value)));
      st.text(a, 't1', K.tile(pl, m(price)));
      st.text(a, 't2', K.tile('価値 ÷ 価格', (value / price).toFixed(2) + '×', value >= price ? '払う価値あり' : '1未満: 更新は難しい'));
    };
    S.push({
      level: 'pro', id: 'sponsor-renewal', title: 'データでスポンサー契約を更新する', pillar: 'スポンサー', file: 'sponsor-renewal.md',
      tag: 'スポンサーが契約を更新するのは、クラブが届けた<b>価値を証明</b>でき、価格に見合う新しい価値を示せるときです。',
      code: nt.code,
      html:
        LL.svg(line('lf', FEE, 'tsportsbusi-w-amber') + line('la', ASK, 'tsportsbusi-w-purple') + line('ld', DEAL, 'tsportsbusi-w-green')) +
        I('cap', 24, 22, 'Aozora Bank × Kawasemi FC · 年間の価値、¥M (架空)', { w: 570, cls: 'tsportsbusi-cap' }) +
        I('lfl', 552, y(FEE) - 8, K.n(FEE), { w: 48, cls: 'tsportsbusi-ln amber' }) +
        I('lal', 552, y(ASK) - 8, K.n(ASK), { w: 48, cls: 'tsportsbusi-ln purple' }) +
        I('ldl', 552, y(DEAL) - 8, K.n(DEAL), { w: 48, cls: 'tsportsbusi-ln green' }) +
        colHtml +
        I('t0', 24, 330, '', { w: 176, cls: 'tsportsbusi-tile blue' }) +
        I('t1', 212, 330, '', { w: 176, cls: 'tsportsbusi-tile amber' }) +
        I('t2', 400, 330, '', { w: 176, cls: 'tsportsbusi-tile green' }) +
        I('side', 606, 56, '', { w: 182, cls: 'card gray tsportsbusi-side' }) +
        I('moral', 0, 392, '<span>測定した価値を売り、上振れを分け合う</span>', { w: 800, cls: 'moral tsportsbusi-moral' }),
      steps: [
        { line: at('h1', 'sit', 'ask'), say: K.f('Aozora Bank はユニフォームに年 <b>{0}</b> を払っていて、契約が満了します。銀行の CFO は聞きます: 私たちはお金で何を得たのか?', m(FEE)), run: function (a) {
          st.text(a, 't1', K.tile('現在の契約料', m(FEE), '年額、3年契約'));
          st.side(a, '更新', [K.f('クラブはもっと欲しい: {0}。', m(ASK)), '銀行はまず証拠が欲しい。']);
          st.paint(a, 'cap side lf lfl t1');
        }, wait: 4000 },
        { line: at('h2', 'media'), say: K.f('<b>テレビと配信</b>: はっきり見えるロゴの露出が {0}秒。30秒広告 {1} として換算すると <b>{2}</b>。', K.n(SECS), yen(SPOT), m(MEDIA)), run: function (a) {
          st.text(a, 't1', K.tile('現在の契約料', m(FEE), '年額、3年契約'));
          st.side(a, 'メディア価値', ['ロゴがはっきり見えた秒数を数える。', '広告の価格に換算する。']);
          st.paint(a, 'cap side lf lfl t1 ' + upto(0));
        }, wait: 4400 },
        { line: at('soc'), say: K.f('<b>SNS</b> で {0}、ホーム20試合の<b>ホスピタリティ</b>席で {1}。', m(SOCIAL), m(HOSP)), run: function (a) {
          st.text(a, 't1', K.tile('現在の契約料', m(FEE), '年額、3年契約'));
          st.side(a, '小さな項目', ['SNS: 表示回数 × 1,000回あたりの価格。', 'ホスピタリティ: その席を買ったらいくらか。']);
          st.paint(a, 'cap side lf lfl t1 ' + upto(2));
        }, wait: 4000 },
        { line: at('acc', 'tot'), say: K.f('ファンキャンペーンで1件 {1} の価値の口座が {0}件開設: {2}。合計 <b>{3}</b>: 正直に言えば契約料を下回ります。', K.n(4000), yen(20000), m(ACC), m(TOT)), run: function (a) {
          setT(a, TOT, FEE, '現在の契約料');
          st.side(a, '正直に', [K.f('価値 ÷ 契約料 = {0}。', (TOT / FEE).toFixed(2)), 'CFO はどのみち数字を確かめる。']);
          st.paint(a, 'cap side lf lfl ' + upto(4) + ' t0 t1 t2');
          a.flash(st.id('c4'));
        }, wait: 4400 },
        { line: at('h3', 'pay'), say: K.f('そこでクラブは<b>新しい価値</b>を加えます: 銀行がスタジアムのキャッシュレス決済パートナーになり、+{0} を見込みます。新しい合計は {1}。', m(PAY), m(NEW)), run: function (a) {
          setT(a, NEW, FEE, '現在の契約料');
          st.side(a, '新しい価値', ['ファンはどの売店でも銀行のカードで払う。', 'スタジアムアプリの上に作る。']);
          st.paint(a, 'cap side lf lfl ' + upto(6) + ' t0 t1 t2');
          a.flash(st.id('c5'));
        }, wait: 4400 },
        { line: at('h4', 'prop'), say: K.f('クラブは <b>{0}</b> を求めます: 価値 ÷ 価格 {1}。銀行は {2} を提示します。キャッシュレスの価値はまだ予測にすぎないからです。', m(ASK), (NEW / ASK).toFixed(2), m(OFFER)), run: function (a) {
          setT(a, NEW, ASK, 'クラブの要求');
          st.side(a, '交渉', ['測定した価値は確か。', '予測した価値は約束: リスクを伴う。']);
          st.paint(a, 'cap side la lal ' + upto(6) + ' t0 t1 t2');
        }, wait: 4400 },
        { line: at('deal'), say: K.f('合意: 年 <b>{0}</b>、さらに新規口座が 5,000件に達したら {1} のボーナス。価値が実現したときだけ、銀行は多く払います。', m(DEAL), m(BONUS)), run: function (a) {
          setT(a, NEW, DEAL, '合意した基本料');
          st.side(a, '上振れを分け合う', ['基本料は測定した価値に見合う。', 'ボーナスは証明された新しい価値に払う。']);
          st.paint(a, 'cap side ld ldl ' + upto(6) + ' t0 t1 t2');
          a.flash(st.id('t1'));
        }, wait: 4400 },
        { line: at('meas'), say: '契約には、同じ指標での<b>四半期報告</b>と、不祥事から双方を守るモラル条項が加わります。', run: function (a) {
          setT(a, NEW, DEAL, '合意した基本料');
          st.side(a, '1年中測る', ['毎四半期、同じ方法で。', '次の更新で驚きがない。']);
          st.paint(a, 'cap side ld ldl ' + upto(6) + ' t0 t1 t2');
        }, wait: 4000 },
        { line: at('take'), say: 'スポンサーは<b>測定した価値</b>で更新します。差については正直に、新しい価値を加え、上振れを分け合います。', run: function (a) {
          setT(a, NEW, DEAL, '合意した基本料');
          st.side(a, 'まとめ', ['契約初日から測る。', '追加の料金は結果に結びつける。']);
          st.paint(a, 'cap side ld ldl ' + upto(6) + ' t0 t1 t2 moral');
        }, wait: 3800 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'sponsor-renewal': {
        facts: [['メディア価値', 'はっきり見えるロゴ露出の秒数を、同じ時間を広告で買った場合の価格で換算したもの。'],
          ['アクティベーション (Activation)', 'ファンキャンペーンなど、ロゴ以上の成果を得るためにスポンサーが権利を使って行うこと。'],
          ['成果ボーナス', '合意した成果に達したときだけ払う追加料金。'],
          ['モラル条項', '相手側が重大な不祥事を起こしたら、どちらの側も契約を終了できる条項。']],
        pitfalls: ['スポンサーが確かめられない価値を主張すること: CFO はそれを割り引いて見ます。',
          '四半期ごとではなく、更新時だけ測ること。',
          '予測した価値を、すでに届けたかのように数えること。'],
        uses: ['ユニフォーム、スタジアム、パートナー契約の更新提案。', 'ファンデータ基盤からの四半期スポンサー報告。',
          '新しいスポンサーパッケージの価格設定。'],
        interview: [{ q: 'スポンサーの測定した価値は ¥286M、契約料は ¥300M です。クラブは ¥360M を求めています。どうしますか?',
          a: '測定した数字を正直に見せ、キャッシュレス決済のパートナーシップのような、スポンサーが重視する新しい価値を加えます。新しい価値は予測なので、基本料は低めにし、新規口座のような成果に連動したボーナスを提案します。' }]
      }
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);
})();
