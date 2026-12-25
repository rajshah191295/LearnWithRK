/* Advertising & Marketing Tech track: Advanced lessons (level 'adv'): privacy and consent (with the Japan
 * rules), ad fraud / viewability / brand safety, and AI bidding with its guardrails.
 * Notes panel: each step finds its lines by a fixed KEY. Every number on stage comes from the fixed data at
 * the top of each lesson, with a check that throws if it drifts. Every step paints its full end state.
 * People, companies and figures are fictional examples. Every class and id starts with tadtech- (advanced.css). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  /* f('Total: {v}', { v: 3 }): one whole sentence per translatable string */
  var f = function (s, o) { return s.replace(/\{(\w+)\}/g, function (m, k) { return o[k]; }); };
  var notes = function (N) { return N.map(function (r) { return r[1]; }).join('\n'); };
  var finder = function (N, name) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < N.length; j++) if (N[j][0] === arguments[k]) { hit = j; break; }
        if (hit < 0) throw new Error(name + ': note key not found: ' + arguments[k]);
        out.push(hit);
      }
      return out;
    };
  };
  var num = function (n) { return Math.round(n).toLocaleString('en-US'); };
  var yen = function (n) { return '¥' + num(n); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  /* kit(prefix, items, wires): paint(a, 'x y') shows exactly those items and draws exactly those wires */
  var kit = function (pre, items, wires) {
    var full = function (s) { return String(s).split(' ').filter(Boolean).map(function (x) { return pre + x; }).join(' '); };
    var K = {
      $: full,
      paint: function (a, on) {
        var list = String(on || '').split(' ').filter(Boolean);
        list.forEach(function (x) { if (items.indexOf(x) < 0 && wires.indexOf(x) < 0) throw new Error(pre + ': unknown item ' + x); });
        var off = items.filter(function (x) { return list.indexOf(x) < 0; });
        var onI = items.filter(function (x) { return list.indexOf(x) >= 0; });
        if (off.length) a.hide(full(off.join(' ')));
        if (onI.length) a.show(full(onI.join(' ')));
        wires.forEach(function (w) { if (list.indexOf(w) >= 0) a.draw(pre + w); else a.rm(pre + w, 'drawn'); });
      },
      tone: function (a, ids, t) { a.rm(full(ids), TONES); if (t) a.add(full(ids), t); },
      steps: function (list, state) {
        return list.map(function (s, k) {
          return { line: s.line, say: s.say, wait: s.wait || 3500, run: function (a) {
            K.paint(a, s.on); if (state) state(a, k); if (s.fx) s.fx(a);
          } };
        });
      }
    };
    return K;
  };
  var S = [];

  /* ======================= 1. Privacy and Consent ======================= */
  (function () {
    var N = [
      ['t', '# プライバシーと同意'],
      ['t1', 'まず尋ね、許された範囲で計測する'],
      ['', ''],
      ['c', '# サードパーティ Cookie'],
      ['c1', '- Safari と Firefox はブロックまたは制限'],
      ['c2', '- サイト横断の追跡はない前提で計画する'],
      ['', ''],
      ['g', '# 同意'],
      ['g1', '- 広告・分析タグの前に同意を得る'],
      ['g2', '- 拒否：必須 Cookie のみ'],
      ['', ''],
      ['m', '# 計測のすき間'],
      ['m1', '- プラットフォームが見る売上は実際より少ない'],
      ['m2', '- 自社データ：注文 DB、サーバーサイド'],
      ['m3', '- モデル化コンバージョン、MMM'],
      ['', ''],
      ['j', '# 日本'],
      ['j1', '- 個人情報保護法：個人関連情報（2022年）'],
      ['j2', '- 電気通信事業法：タグの公表（2023年）']
    ];
    var at = finder(N, 'privacy-consent');
    var VISITS = 100000, CONSENT = 60, CVR = 2, SPEND = 4000000;
    var YES = VISITS * CONSENT / 100, NO = VISITS - YES, ORDERS = VISITS * CVR / 100, SEEN = YES * CVR / 100;
    var CPA = SPEND / ORDERS, CPA_SEEN = Math.round(SPEND / SEEN);
    if (YES !== 60000 || NO !== 40000 || ORDERS !== 2000 || SEEN !== 1200 || CPA !== 2000 || CPA_SEEN !== 3333) throw new Error('privacy-consent: data drifted');
    var p = 'tadtech-a-p-';
    var K = kit(p, 'vis ck gate yes no rep fix jp moral'.split(' '), 'w0 w1 w2'.split(' '));
    var state = function (a, k) {
      a[k >= 1 ? 'add' : 'rm'](p + 'ckx', 'tadtech-strike');
      a.text(p + 'r0', k >= 5 ? num(ORDERS) : '—'); a.text(p + 'r1', k >= 5 ? num(SEEN) : '—');
      a.text(p + 'r2', k >= 6 ? yen(CPA) : '—'); a.text(p + 'r3', k >= 6 ? yen(CPA_SEEN) : '—');
      a[k >= 6 ? 'add' : 'rm'](p + 'r3', 'tadtech-bad');
    };
    S.push({
      level: 'adv', id: 'privacy-consent', title: 'プライバシー、同意、Cookie の変化', pillar: 'プライバシー', file: 'privacy-consent.md',
      tag: '広告の追跡には<b>同意</b>が必要になり、ブラウザはサードパーティ Cookie を制限しています。賢いチームは<b>自社のファーストパーティデータ</b>で計測します。',
      code: notes(N),
      html:
        svg(wire(p + 'w0', 'M190 70 L218 70') + wire(p + 'w1', 'M380 60 L418 50') + wire(p + 'w2', 'M380 90 L418 150')) +
        I(p + 'vis', 20, 25, '<div class="hd">サイト訪問</div><div class="tadtech-big">' + num(VISITS) + '</div><div class="tadtech-sub">' + f('広告費 {v}', { v: yen(SPEND) }) + '</div>', { w: 170, cls: 'card blue hidden' }) +
        I(p + 'ck', 20, 140, '<div class="hd">Cookie</div><div class="tadtech-note" id="' + p + 'ckx">サードパーティ Cookie はサイトをまたいで人を追う</div>', { w: 170, cls: 'card gray hidden' }) +
        I(p + 'gate', 220, 25, '<div class="hd">同意バナー</div><div class="tadtech-row"><i>同意</i><b>' + CONSENT + '%</b></div><div class="tadtech-row"><i>拒否</i><b>' + (100 - CONSENT) + '%</b></div>', { w: 160, cls: 'card purple hidden' }) +
        I(p + 'yes', 420, 20, '<div class="hd">同意あり</div><div class="tadtech-mid">' + num(YES) + '</div><div class="tadtech-sub">広告タグが動く</div>', { w: 170, cls: 'card green hidden' }) +
        I(p + 'no', 420, 125, '<div class="hd">拒否</div><div class="tadtech-mid">' + num(NO) + '</div><div class="tadtech-sub">必須 Cookie のみ</div>', { w: 170, cls: 'card gray hidden' }) +
        I(p + 'jp', 610, 20, '<div class="hd">日本</div><div class="tadtech-note"><b>個人情報保護法</b>（2022年）：受け手が個人と結びつける Cookie ID などを渡すには、本人の同意が必要。</div>' +
          '<div class="tadtech-note" style="margin-top:6px"><b>電気通信事業法</b>（2023年）：多くのサイトは、タグが外部に送る情報を利用者に知らせる必要がある。</div>', { w: 175, cls: 'card red hidden' }) +
        I(p + 'rep', 20, 250, '<div class="hd">それぞれに見える数字</div>' +
          '<div class="tadtech-row"><i>ショップの注文数</i><b id="' + p + 'r0">—</b></div><div class="tadtech-row"><i>広告側が見る売上</i><b id="' + p + 'r1">—</b></div>' +
          '<div class="tadtech-row"><i>実際の CPA</i><b id="' + p + 'r2">—</b></div><div class="tadtech-row"><i>報告される CPA</i><b id="' + p + 'r3">—</b></div>', { w: 360, cls: 'card amber hidden' }) +
        I(p + 'fix', 400, 250, '<div class="hd">自社データで計測</div><div class="tadtech-chipline"><span class="chip blue">注文データベース</span><span class="chip blue">サーバーサイド計測</span>' +
          '<span class="chip purple">モデル化 CV</span><span class="chip purple">MMM（メディアミックス）</span></div>', { w: 380, cls: 'card green hidden' }) +
        moral(p + 'moral', 'まず尋ね、自社データで計測する'),
      steps: K.steps([
        { line: at('t', 't1'), on: 'vis', say: f('Hanami Tea の広告は今月 <b>{v} 回の訪問</b>をショップにもたらしました。広告費は {s} です。', { v: num(VISITS), s: yen(SPEND) }) },
        { line: at('c', 'c1', 'c2'), on: 'vis ck', say: '以前の広告は<b>サードパーティ Cookie</b> でサイトからサイトへ人を追っていました。Safari と Firefox は標準でブロックまたは制限するので、それに頼る計画は立てられません。' },
        { line: at('g', 'g1'), on: 'vis ck gate w0', say: '今はサイトが<b>先に尋ねます</b>。同意バナーで、訪問者ごとに広告の追跡を許可するか拒否するかを選べます。' },
        { line: at('g1'), on: 'vis ck gate w0 yes w1', say: f('{c}% が同意したので、<b>{v} 回の訪問</b>で広告タグが動きます。', { c: CONSENT, v: num(YES) }),
          fx: function (a) { a.later(200, function () { a.send(p + 'gate', p + 'yes', '✓'); }); } },
        { line: at('g2'), on: 'vis ck gate w0 yes w1 no w2', say: f('{c}% は拒否。その {v} 回の訪問では必須 Cookie だけが動き、広告の追跡は一切ありません。', { c: 100 - CONSENT, v: num(NO) }) },
        { line: at('m', 'm1'), on: 'vis ck gate w0 yes w1 no w2 rep', say: f('ショップには <b>{o} 件の注文</b>がありますが、広告プラットフォームに見えるのはそのうち <b>{s} 件</b>だけです。', { o: num(ORDERS), s: num(SEEN) }) },
        { line: at('m1'), on: 'vis ck gate w0 yes w1 no w2 rep', say: f('そのためプラットフォームの報告 CPA は <b>{r}</b>、実際の CPA は <b>{c}</b>。データが欠けると、良い広告が悪く見えます。', { r: yen(CPA_SEEN), c: yen(CPA) }),
          fx: function (a) { a.flash(p + 'r3'); } },
        { line: at('m2', 'm3'), on: 'vis ck gate w0 yes w1 no w2 rep fix', say: '答えは<b>ファーストパーティデータ</b>です。売上は自社の注文システムで数え、同意の範囲でサーバーサイドのイベントを送り、モデル化コンバージョンとメディアミックスモデルを使います。' },
        { line: at('j', 'j1', 'j2'), on: 'vis ck gate w0 yes w1 no w2 rep fix jp', say: '日本では、<b>個人情報保護法</b>の個人関連情報のルールと、<b>電気通信事業法</b>の外部送信規律も適用されます。' },
        { line: at('t1'), on: 'vis ck gate w0 yes w1 no w2 rep fix jp moral', say: '<b>まず尋ね</b>、自社データで計測しましょう。', wait: 3200 }
      ], state)
    });
  })();

  /* ======================= 2. Fraud, Viewability, Brand Safety ======================= */
  (function () {
    var N = [
      ['t', '# 本当は何を買ったのか？'],
      ['t1', '買ったインプレッション ≠ 見られたインプレッション'],
      ['', ''],
      ['i', '# 無効トラフィック（IVT）'],
      ['i1', '- ボット、データセンター、隠れた広告'],
      ['i2', '- ads.txt と sellers.json：誰が販売できるか'],
      ['', ''],
      ['v', '# ビューアビリティ'],
      ['v1', '- ディスプレイ：50% のピクセルが 1 秒'],
      ['v2', '- 動画：50% のピクセルが 2 秒'],
      ['', ''],
      ['b', '# ブランドセーフティ'],
      ['b1', '- 有害なコンテンツの隣に出さない'],
      ['b2', '- 広すぎるブロックリストはニュースも止める'],
      ['', ''],
      ['a', '# 買い手の対策'],
      ['a1', '- 入札前フィルターと第三者検証'],
      ['a2', '- 視認分だけ払う、正規の売り手から買う']
    ];
    var at = finder(N, 'ad-quality');
    var BOUGHT = 1000000, CPM = 500, IVT = 20, VIEW = 62.5, SAFE = 80;
    var COST = BOUGHT / 1000 * CPM;
    var VALID = BOUGHT * (100 - IVT) / 100, SEEN = VALID * VIEW / 100, GOOD = SEEN * SAFE / 100;
    var REAL = COST / (GOOD / 1000), X = REAL / CPM;
    if (COST !== 500000 || VALID !== 800000 || SEEN !== 500000 || GOOD !== 400000 || REAL !== 1250 || X !== 2.5) throw new Error('ad-quality: data drifted');
    var ROWS = [['購入', BOUGHT, 'gray', 0], ['実在の人', VALID, 'blue', 1], ['視認可能', SEEN, 'purple', 4], ['ブランドセーフ', GOOD, 'green', 5]];
    var p = 'tadtech-a-q-';
    var K = kit(p, 'wf cost ivt atx view safe act moral'.split(' '), []);
    var state = function (a, k) {
      ROWS.forEach(function (r, j) {
        var on = k >= r[3];
        a.text(p + 'n' + j, on ? num(r[1]) : '—');
        a.css(p + 'b' + j, 'width', on ? (r[1] / BOUGHT * 100) + '%' : '0%');
      });
      a.text(p + 'c1', k >= 6 ? yen(REAL) : '—');
      a[k >= 6 ? 'add' : 'rm'](p + 'c1', 'tadtech-bad');
    };
    S.push({
      level: 'adv', id: 'ad-quality', title: '不正、ビューアビリティ、ブランドセーフティ', pillar: '品質', file: 'ad-quality.md',
      tag: '支払ったインプレッションのすべてが、<b>実在の人</b>が<b>見られる状態</b>で<b>安全な場所</b>に出たものとは限りません。良いインプレッションの本当の単価はもっと高くなります。',
      code: notes(N),
      html:
        I(p + 'wf', 20, 20, '<div class="hd">100万インプレッション</div>' + ROWS.map(function (r, j) {
          return '<div class="tadtech-row"><i>' + r[0] + '</i><b id="' + p + 'n' + j + '">—</b></div><div class="tadtech-bar"><i id="' + p + 'b' + j + '" style="--c:var(--' + r[2] + ')"></i></div>';
        }).join(''), { w: 470, cls: 'card gray hidden' }) +
        I(p + 'cost', 20, 270, '<div class="hd">価格チェック</div><div class="tadtech-row"><i>' + f('CPM {c} で支払い', { c: yen(CPM) }) + '</i><b>' + yen(COST) + '</b></div>' +
          '<div class="tadtech-row"><i>良質 1,000 回あたり</i><b id="' + p + 'c1">—</b></div>', { w: 470, cls: 'card amber hidden' }) +
        I(p + 'ivt', 510, 20, '<div class="hd">無効トラフィック</div><div class="tadtech-note">ボット、データセンターからのアクセス、重ねたり隠したりして誰にも見えない広告。検証ツールが検出します。</div>', { w: 270, cls: 'card red hidden' }) +
        I(p + 'atx', 510, 20, '<div class="hd">ads.txt · sellers.json</div><div class="tadtech-note">偽サイトが有名サイトになりすますことがあります。この公開ファイルには各サイトの枠を販売できる事業者が載っており、買い手が確認できます。</div>', { w: 270, cls: 'card red hidden' }) +
        I(p + 'view', 510, 20, '<div class="hd">視認可能？</div><div class="tadtech-note">業界で一般的な基準：広告の<b>ピクセルの 50% 以上</b>が画面に <b>1 秒</b>（ディスプレイ）または <b>2 秒</b>（動画）表示されること。</div>', { w: 270, cls: 'card purple hidden' }) +
        I(p + 'safe', 510, 20, '<div class="hd">ブランドセーフティ</div><div class="tadtech-note">有害なコンテンツから広告を遠ざけます。ただし広すぎるブロックリストは普通のニュースまで止め、良いパブリッシャーを苦しめます。</div>', { w: 270, cls: 'card green hidden' }) +
        I(p + 'act', 510, 20, '<div class="hd">買い手の対策</div><div class="tadtech-chipline"><span class="chip blue">入札前フィルター</span><span class="chip blue">検証タグ</span>' +
          '<span class="chip purple">視認分だけ支払い</span><span class="chip green">許可リスト</span><span class="chip green">正規の売り手</span></div>', { w: 270, cls: 'card blue hidden' }) +
        moral(p + 'moral', '買った数ではなく、意味のあるインプレッションで価格を見る'),
      steps: K.steps([
        { line: at('t', 't1'), on: 'wf cost', say: f('Hanami Tea はオープンウェブのインプレッションを <b>{b}</b> 回、CPM {c} で買います：<b>{t}</b>。', { b: num(BOUGHT), c: yen(CPM), t: yen(COST) }) },
        { line: at('i', 'i1'), on: 'wf cost ivt', say: f('検証ツールが <b>{v}%</b> を無効トラフィック（ボット、データセンター、隠れた広告）と判定。残りは {r} 回です。', { v: IVT, r: num(VALID) }) },
        { line: at('i2'), on: 'wf cost atx', say: 'サイトそのものを偽る不正もあります。<b>ads.txt</b> と <b>sellers.json</b> はサイトの枠を販売できる事業者の公開リストで、買い手は売り手を確認できます。' },
        { line: at('v', 'v1', 'v2'), on: 'wf cost view', say: '次は、そもそも人が広告を見られたか。一般的な基準は、ディスプレイなら<b>ピクセルの 50% が 1 秒</b>、動画なら 2 秒です。' },
        { line: at('v1'), on: 'wf cost view', say: f('実在の人へのインプレッションのうち視認可能だったのは {v}% だけ：<b>{s}</b>。残りは画面の下で読み込まれたか、スクロールで流れました。', { v: VIEW, s: num(SEEN) }) },
        { line: at('b', 'b1', 'b2'), on: 'wf cost safe', say: f('ブランドセーフティで有害なコンテンツの隣の広告を除くと、良いインプレッションは {g} 回。広すぎるブロックリストはニュースサイトも傷つけます。', { g: num(GOOD) }) },
        { line: at('t1'), on: 'wf cost safe', say: f('本当の価格は<b>良質 1,000 回あたり {r}</b>。請求書の {c} の {x} 倍です。', { r: yen(REAL), x: X, c: yen(CPM) }),
          fx: function (a) { a.flash(p + 'c1'); } },
        { line: at('a', 'a1', 'a2'), on: 'wf cost act', say: '買い手は<b>入札前フィルター</b>、検証タグ、視認インプレッションだけへの支払い、許可リスト、正規の売り手で対抗します。' },
        { line: at('a2'), on: 'wf cost act moral', say: '買った数ではなく、<b>意味のある</b>インプレッションで価格を見ましょう。', wait: 3200 }
      ], state)
    });
  })();

  /* ======================= 3. AI Bidding and Creative ======================= */
  (function () {
    var N = [
      ['t', '# AI 入札'],
      ['t1', '目標は広告主、入札は AI が決める'],
      ['', ''],
      ['s', '# オークションごとのシグナル'],
      ['s1', '- 検索語、端末、時間、過去の訪問'],
      ['p', '# 予測'],
      ['p1', '- 購入の確率を過去データから学習'],
      ['b', '# 入札'],
      ['b1', '- 入札額 = 確率 × 目標 CPA'],
      ['', ''],
      ['r', '# リスク'],
      ['r1', '- 目標が間違うと、間違ったものを最適化'],
      ['r2', '- AI が書いた広告：表現は人が確認'],
      ['', ''],
      ['g', '# ガードレール'],
      ['g1', '- 金額つきの実際の売上、予算上限'],
      ['g2', '- ブランドセーフティのリスト、ホールドアウト']
    ];
    var at = finder(N, 'ai-bidding');
    var TARGET = 4000;
    /* search words, signals, predicted chance of a sale (%) */
    var Q = [['「お茶」', 'スマホ · 初めての訪問', 1], ['「緑茶 ギフトセット」', 'ノート PC · 先週訪問', 3], ['「花見ティー ギフトボックス」', 'スマホ · カートに商品あり', 8]];
    var bid = function (j) { return Q[j][2] * TARGET / 100; };
    var COST = bid(0) + bid(1) + bid(2), EXP = Q[0][2] + Q[1][2] + Q[2][2];      /* expected sales × 100 */
    var CPA = COST * 100 / EXP;
    if (bid(0) !== 40 || bid(1) !== 120 || bid(2) !== 320 || COST !== 480 || EXP !== 12 || CPA !== TARGET) throw new Error('ai-bidding: data drifted');
    var p = 'tadtech-a-b-';
    var K = kit(p, 'tgt q0 q1 q2 mdl sum warn gen grd moral'.split(' '), []);
    var state = function (a, k) {
      Q.forEach(function (q, j) {
        a.text(p + 'p' + j, k >= 2 ? q[2] + '%' : '—');
        a.text(p + 'b' + j, k >= 3 ? yen(bid(j)) : '—');
        K.tone(a, 'q' + j, k >= 3 ? (j === 2 ? 'green' : 'blue') : 'gray');
      });
    };
    S.push({
      level: 'adv', id: 'ai-bidding', title: 'AI 入札とクリエイティブ：力とガードレール', pillar: 'AI', file: 'ai-bidding.md',
      tag: '自動入札は<b>購入の予測確率</b>から一つひとつの入札額を決めます。強力ですが、与えられた目標をそのまま最適化します。',
      code: notes(N),
      html:
        I(p + 'tgt', 20, 20, '<div class="tadtech-row"><i>広告主の目標</i><b>' + f('目標 CPA {v}', { v: yen(TARGET) }) + '</b></div>', { w: 470, cls: 'card amber hidden' }) +
        Q.map(function (q, j) {
          return I(p + 'q' + j, 20, 90 + j * 80, '<div class="tadtech-qrow"><div><b>' + q[0] + '</b><div class="tadtech-sub">' + q[1] + '</div></div>' +
            '<div class="tadtech-qv"><i>確率</i><b id="' + p + 'p' + j + '">—</b></div><div class="tadtech-qv"><i>入札</i><b id="' + p + 'b' + j + '">—</b></div></div>', { w: 470, cls: 'card gray hidden' });
        }).join('') +
        I(p + 'mdl', 510, 90, '<div class="hd">予測モデル</div><div class="tadtech-note">購入につながった検索と、つながらなかった検索から学習します。</div>', { w: 270, cls: 'card purple hidden' }) +
        I(p + 'sum', 510, 200, '<div class="hd">3つすべて勝つと</div><div class="tadtech-row"><i>費用</i><b>' + yen(COST) + '</b></div>' +
          '<div class="tadtech-row"><i>期待購入数</i><b>' + (EXP / 100).toFixed(2) + '</b></div><div class="tadtech-row"><i>CPA</i><b>' + yen(CPA) + '</b></div>', { w: 270, cls: 'card green hidden' }) +
        I(p + 'warn', 510, 200, '<div class="hd">目標の間違い</div><div class="tadtech-note">ページ閲覧を「コンバージョン」にすると、AI は安いページ閲覧を買います。レポートは好調、売上は下がります。</div>', { w: 270, cls: 'card red hidden' }) +
        I(p + 'gen', 510, 200, '<div class="hd">AI が書く広告</div><div class="tadtech-note">生成 AI は広告案を素早くたくさん作ります。表現はすべて人が確認します。虚偽の表現は広告の法律に違反します。</div>', { w: 270, cls: 'card amber hidden' }) +
        I(p + 'grd', 510, 200, '<div class="hd">ガードレール</div><div class="tadtech-chipline"><span class="chip green">実売上 + 金額</span><span class="chip green">予算上限</span>' +
          '<span class="chip blue">安全リスト</span><span class="chip blue">ホールドアウト</span></div>', { w: 270, cls: 'card blue hidden' }) +
        moral(p + 'moral', 'AI は与えた目標をそのまま最適化する：慎重に選ぼう'),
      steps: K.steps([
        { line: at('t', 't1'), on: 'tgt', say: f('Hanami Tea はプラットフォームに「<b>目標 CPA {v}</b> で売上を」と伝えます。入札額はすべて AI が決めます。', { v: yen(TARGET) }) },
        { line: at('s', 's1'), on: 'tgt q0 q1 q2', say: '3つの検索が届きます。それぞれに<b>シグナル</b>（検索語、端末、時間、過去の訪問）がついています。' },
        { line: at('p', 'p1'), on: 'tgt q0 q1 q2 mdl', say: f('過去の検索で学習したモデルが<b>購入の確率</b>を予測します：{a}%、{b}%、{c}%。', { a: Q[0][2], b: Q[1][2], c: Q[2][2] }) },
        { line: at('b', 'b1'), on: 'tgt q0 q1 q2 mdl', say: f('入札額 = 確率 × 目標 CPA：<b>{a}、{b}、{c}</b>。購入の可能性が高いところに最も多く払います。', { a: yen(bid(0)), b: yen(bid(1)), c: yen(bid(2)) }) },
        { line: at('b1'), on: 'tgt q0 q1 q2 mdl sum', say: f('3つすべて勝つと：{c} で期待購入数 {e}。ちょうど<b>目標の {t}</b> です。', { c: yen(COST), e: (EXP / 100).toFixed(2), t: yen(CPA) }) },
        { line: at('r', 'r1'), on: 'tgt q0 q1 q2 mdl warn', say: 'ゴミを入れればゴミが出る：ページ閲覧をコンバージョンとして数えると、AI は売上につながらない<b>安いページ閲覧</b>を喜んで買います。' },
        { line: at('r2'), on: 'tgt q0 q1 q2 mdl gen', say: '生成 AI は広告案をたくさん書きます。虚偽や誤解を招く表現は広告の法律に違反するので、表現はすべて人が確認します。' },
        { line: at('g', 'g1', 'g2'), on: 'tgt q0 q1 q2 mdl grd', say: '<b>ガードレール</b>：金額つきの実際の売上を目標にし、予算上限、ブランドセーフティのリスト、効果を証明するホールドアウトテストを置きます。' },
        { line: at('t1', 'r1'), on: 'tgt q0 q1 q2 mdl grd moral', say: 'AI は<b>与えた目標をそのまま</b>最適化します。慎重に選びましょう。', wait: 3200 }
      ], state)
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'privacy-consent': {
      facts: [
        ['ファーストパーティ Cookie', '訪問先のサイトが設定。ログイン、カート、自社分析に使う'],
        ['サードパーティ Cookie', 'ページ上の別ドメインが設定。サイト横断の追跡に使う'],
        ['同意管理プラットフォーム（CMP）', '同意バナーの裏のツール。選択を記録し、タグに何をしてよいかを伝える'],
        ['サーバーサイド計測', 'ブラウザではなく自社サーバーからコンバージョンを送る。同意の範囲で'],
        ['モデル化コンバージョン', '個人を追跡せずに計測のすき間を埋める統計的な推計'],
        ['個人関連情報', '日本の個人情報保護法の個人関連情報。例：Cookie ID や閲覧履歴'],
        ['外部送信規律', '日本の電気通信事業法の外部送信規律（2023年から）']
      ],
      pitfalls: [
        '訪問者が同意バナーに答える前に広告タグを動かす。',
        '同意の変更でプラットフォームの報告売上が減っただけなのに、チャネルを削る。',
        '同意バナーさえあれば、どんなデータ利用も合法になると思い込む。'
      ],
      uses: [
        '小売企業が毎月、プラットフォームの報告売上と自社の注文データベースを比べる。',
        '広告会社が、同意の選択を守るサーバーサイドのコンバージョン計測を設定する。',
        '日本のサイトが、外部の会社にデータを送るタグの一覧を公表する。'
      ],
      interview: [
        { q: '広告プラットフォームが報告する CPA が実際より悪くなるのはなぜ？', a: '追跡を拒否した訪問者や、Cookie を制限するブラウザの訪問者は、プラットフォームに見えないまま購入します。同じ広告費を少ない売上で割るので悪く見えます。' },
        { q: 'サードパーティデータが減る中で、キャンペーンをどう計測する？', a: 'ファーストパーティデータ（注文、ログイン）、同意の範囲でのサーバーサイド計測、モデル化コンバージョン、ホールドアウトテスト、メディアミックスモデリングを使います。' }
      ]
    },
    'ad-quality': {
      facts: [
        ['IVT', '無効トラフィック：実在の興味ある人によらないインプレッションやクリック（ボット、データセンター、不正）'],
        ['ドメインスプーフィング', '安い在庫を有名サイトのものと偽る不正'],
        ['ads.txt / sellers.json', 'パブリッシャーの枠を販売できる事業者を載せた、IAB Tech Lab の公開ファイル'],
        ['ビューアビリティ（MRC）', 'ピクセルの 50% が連続 1 秒（ディスプレイ）または 2 秒（動画）表示'],
        ['vCPM', '視認可能インプレッション 1,000 回あたりの費用'],
        ['ブランドセーフティ', '明らかに有害なコンテンツの隣に広告を出さないこと'],
        ['ブランドスータビリティ', '基本的な安全基準を超えて、ブランド自身の価値観に合うコンテンツを選ぶこと']
      ],
      pitfalls: [
        '最も安い CPM を買い、そのうち実在・視認可能な分がどれだけ少ないかを無視する。',
        '「地震」や「選挙」などの語をブロックし、ニュースを丸ごと切ってしまう。',
        'サイトの ads.txt に載っていない売り手を信用する。'
      ],
      uses: [
        '広告会社が媒体 CPM と並べて、有効・視認可能 1,000 回あたりの費用を報告する。',
        '買い手が ads.txt と sellers.json に載った販売経路だけに入札する。',
        'ブランドが検証ベンダーを使い、無効トラフィック分の返金を受ける。'
      ],
      interview: [
        { q: 'CPM ¥500 で購入。20% が無効、残りの 62.5% が視認可能、その 80% がブランドセーフ。本当はいくら払った？', a: '1,000,000 回で ¥500,000 → 良いインプレッションは 400,000 回。良質 1,000 回あたり ¥1,250 で、表示上の CPM の 2.5 倍です。' },
        { q: 'ブランドセーフティとブランドスータビリティの違いは？', a: 'セーフティはどのブランドにも有害なコンテンツを避けること。スータビリティは、どこに出たいかをブランドごとに選ぶことです。' }
      ]
    },
    'ai-bidding': {
      facts: [
        ['自動入札', '目標 CPA や ROAS などの目標に向けて、プラットフォームがリアルタイムで入札額を決める'],
        ['目標 CPA', '広告主がシステムに目指させる、コンバージョン 1 件あたりの平均費用'],
        ['目標 ROAS', '広告費 1 円あたりの目標売上。購入金額のデータが必要'],
        ['学習期間', '変更直後の数日間。モデルがデータを集め、成果が揺れる'],
        ['コンバージョン値', 'コンバージョンと一緒に送る金額。モデルが大きな売上と小さな売上を区別できる'],
        ['生成 AI クリエイティブ', 'AI が作った広告文や画像。法的な責任は広告主にある']
      ],
      pitfalls: [
        '弱い目標（ページ閲覧、カート追加）をモデルに与え、その結果を成功と呼ぶ。',
        '毎日目標を変えて、モデルが学習期間から抜けられない。',
        'AI が書いた表現（健康、価格、「No.1」）を人の確認なしに出す。'
      ],
      uses: [
        'ショップが注文金額をプラットフォームに送り、目標 ROAS で入札する。',
        'チームがホールドアウト地域を設け、AI 入札が本当に売上を増やすか確かめる。',
        'ブランドが AI で見出し案を大量に作り、確認者が事実に合うものだけを承認する。'
      ],
      interview: [
        { q: '目標 CPA の入札システムは、入札額をどう決める？', a: 'オークションごとにコンバージョンの確率を予測し、おおよそ確率 × 目標 CPA で入札します。平均するとコンバージョン単価が目標に合います。' },
        { q: '自動入札にどんなガードレールを置く？', a: '本当の事業価値を表す目標、予算上限、ブランドセーフティのルール、急な変化の監視、そして本当の効果を測るホールドアウトテストです。' }
      ]
    }
  });
})();
