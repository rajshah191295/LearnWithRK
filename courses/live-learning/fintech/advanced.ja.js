/* FinTech & Digital Banking track: Advanced lessons (level 'adv').
 * Licences in Japan, open APIs and consent, fraud and AML monitoring, and AI credit scoring.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; steps find their lines by key with N.at('key').
 * Every step paints its full end state, so a deep link or a jump lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * Laws as of 2026, described by structure only. People, companies and figures are fictional examples.
 * General education, not legal or financial advice.
 * CSS: core.css (shared kit classes ftk-) and advanced.css (ids and classes fta-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  /* ---------- kit (the same block opens every level file) ---------- */
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var f = function (s) { var v = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return v[+k + 1]; }); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var num = function (v, d) { var s = (d ? v.toFixed(d) : String(Math.round(v))); return s.replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var yen = function (v) { return (v < 0 ? '−' : '') + '¥' + num(Math.abs(v)); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (html) { return '<div class="ftk-li">' + html + '</div>'; };
  var moral = function (id, text) { return I(id, 0, 400, '<span>' + text + '</span>', { w: 800, cls: 'moral ftk-moral hidden' }); };
  var sideBox = function (id) { return I(id, 506, 14, '', { w: 274, cls: 'card gray ftk-side hidden' }); };
  /* side panel: a heading and bullet lines */
  var side = function (a, id, title, lines) { a.text(id, hd(title) + lines.map(li).join('')); };
  /* notes panel: rows of [key, text]; N.code for the panel, N.at('k1', 'k2') -> [line indexes] */
  var notes = function (name, rows) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (i < 0) throw new Error('fintech ' + name + ': notes key not found: ' + arguments[k]);
          out.push(i);
        }
        return out;
      }
    };
  };
  /* show exactly the ids in `on` (space separated) among `all` */
  var paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.trim()) a.show(on.trim());
  };
  /* draw exactly the wires in `on` among `all` */
  var wires = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.draw(k); else a.rm(k, 'drawn'); });
  };

  var S = [];

  /* ======================= 1. Which licence? Japan ======================= */
  var lc = notes('japan-fintech-licences', [
    ['h1', '# Hoshi Pay（架空のウォレット）· 必要なライセンスは？'],
    ['rule', 'ライセンスはブランドではなく機能で決まる'],
    ['b1', ''],
    ['bk', '預金と融資 → 銀行免許（銀行法）'],
    ['pp', '残高をためて使うだけ、現金化なし → 前払式支払手段'],
    ['ft', '送金や現金化 → 資金移動業（第一種〜第三種）'],
    ['ag', 'API で銀行口座にアクセス → 電子決済等代行業'],
    ['cr', '暗号資産 · ステーブルコイン（2023年6月から）'],
    ['cd', '後払いと与信 → 割賦販売法または貸金業'],
    ['b2', ''],
    ['aml', '# すべてに共通：KYC と AML の義務'],
    ['law', '犯罪収益移転防止法'],
    ['b3', ''],
    ['as', '2026年時点 · 一般的な学習用であり、法的助言ではありません']
  ]);
  var LC_F = ['チャージして店で支払う', '友だちに送る', '銀行へ現金化', '後払い'];
  /* [licence, law, regulator] */
  var LC = [
    ['銀行免許', '銀行法', 'FSA'],
    ['前払式支払手段', '資金決済法', 'FSA'],
    ['資金移動業', '資金決済法', 'FSA'],
    ['電子決済等代行業', '銀行法（銀行 API）', 'FSA'],
    ['暗号資産とステーブルコイン', '資金決済法', 'FSA'],
    ['与信と後払い', '割賦販売法 · 貸金業法', '経産省 · 金融庁']
  ];
  /* prepaid issuer security deposit: half the unused balance on a base date, once it is over ¥10 million (¥ million) */
  var LC_UNUSED = 300, LC_FLOOR = 10, LC_DEP = LC_UNUSED > LC_FLOOR ? LC_UNUSED / 2 : 0;
  /* funds transfer types: [type, limit per transfer] */
  var LC_FT = [['第一種', '100万円超（認可）'], ['第二種', '100万円以下'], ['第三種', '5万円以下']];
  if (LC.length !== 6 || LC_DEP !== 150 || LC_FT.length !== 3) throw new Error('japan-fintech-licences: data');
  var LC_C = ids('fta-lc-f', 4), LC_R = ids('fta-lc-r', 6);
  var LC_ALL = LC_C.concat(LC_R, ['fta-lc-dep', 'fta-lc-aml', 'fta-lc-side', 'fta-lc-moral']);
  /* row tones: g = Hoshi needs it, a = maybe / later, b = explained now, '' = gray */
  var lcSet = function (a, rows, chips) {
    LC.forEach(function (r, k) { tone(a, 'fta-lc-r' + k, { g: 'green', a: 'amber', b: 'blue' }[rows.charAt(k)] || 'gray'); });
    LC_F.forEach(function (r, k) { tone(a, 'fta-lc-f' + k, chips.indexOf(k) >= 0 ? 'green' : 'gray'); });
  };
  var LC_BASE = LC_C.concat(LC_R).join(' ') + ' fta-lc-side';
  S.push({
    level: 'adv', id: 'japan-fintech-licences', title: '必要なライセンスは？日本のフィンテック規制', pillar: '規制', file: 'licences.md',
    tag: '日本では金融の<b>機能</b>ごとにライセンスや登録があります。作る前に、製品の機能を一つずつ当てはめましょう。',
    code: lc.code,
    html:
      LC_F.map(function (t, k) { return I('fta-lc-f' + k, 20 + k * 118, 14, t, { w: 110, cls: 'ftk-tag gray hidden' }); }).join('') +
      LC.map(function (r, k) {
        return I('fta-lc-r' + k, 20, 66 + k * 46, '<i></i><span><b>' + r[0] + '</b><br>' + r[1] + '</span><em>' + r[2] + '</em>', { w: 464, h: 40, cls: 'ftk-row gray hidden' });
      }).join('') +
      I('fta-lc-dep', 20, 348, f('基準日の未使用残高 ¥{0}M → 少なくとも <b>¥{1}M</b> を保全', LC_UNUSED, LC_DEP), { w: 464, cls: 'ftk-tag green hidden' }) +
      I('fta-lc-aml', 20, 348, 'どのライセンスでも：本人確認、記録の保存、疑わしい取引の届出', { w: 464, cls: 'ftk-tag purple hidden' }) +
      sideBox('fta-lc-side') +
      moral('fta-lc-moral', 'ライセンスはブランドではなく機能で決まる'),
    steps: [
      { line: lc.at('h1', 'rule'), say: '架空のスタートアップ Hoshi Pay は、4 つの機能を持つウォレットを計画しています。どのルールが適用されるかは、会社の呼び名ではなく<b>機能の中身</b>で決まります。', run: function (a) {
        lcSet(a, '', []);
        side(a, 'fta-lc-side', 'まず機能から', ['機能を動詞で書く：預かる、送る、貸す、読む。', '次に、動詞ごとにライセンスを探す。',
          'ほとんどは<b>金融庁</b>（FSA）が監督しています。']);
        paint(a, LC_ALL, LC_BASE);
      }, wait: 4200 },
      { line: lc.at('bk'), say: '<b>預金</b>を受け入れて融資するには<b>銀行免許</b>が必要です。多額の資本、厳しいルール、何年もの準備。Hoshi には不要です。', run: function (a) {
        lcSet(a, 'b', []);
        side(a, 'fta-lc-side', '銀行免許', ['多くのネオバンクは代わりに<b>提携銀行</b>と組みます。', 'あるいは、銀行の代理として業務を行います。']);
        paint(a, LC_ALL, LC_BASE);
      }, wait: 4000 },
      { line: lc.at('pp'), say: f('チャージして使うだけで現金化しないなら<b>前払式支払手段</b>です。基準日ごとに、未使用残高が1,000万円を超えたらその半分を保全します：¥{1}M なら ¥{0}M。', LC_DEP, LC_UNUSED), run: function (a) {
        lcSet(a, '.g', [0]);
        side(a, 'fta-lc-side', '前払式支払手段', ['基準日：3月末と9月末。', '保全は現金のほか、銀行の保証や信託でもよい。',
          '現金での払い戻しは原則できません。']);
        paint(a, LC_ALL, LC_BASE + ' fta-lc-dep');
      }, wait: 4600 },
      { line: lc.at('ft'), say: '友だちへの送金や銀行への<b>現金化</b>は<b>資金移動業</b>です。1回あたりの送金額によって 3 種類に分かれます。', run: function (a) {
        lcSet(a, '.gg', [0, 1, 2]);
        side(a, 'fta-lc-side', '資金移動業', LC_FT.map(function (r) { return '<b>' + r[0] + '</b>: ' + r[1]; }));
        paint(a, LC_ALL, LC_BASE);
      }, wait: 4400 },
      { line: lc.at('ag'), say: 'Hoshi が<b>銀行の API</b> を通じて利用者の残高を読んだり支払指図を送ったりするなら、<b>電子決済等代行業</b>の登録が必要です。', run: function (a) {
        lcSet(a, '.gga', [0, 1, 2]);
        side(a, 'fta-lc-side', '電子決済等代行業', ['2017年の銀行法改正で生まれた制度。', '銀行ごとに契約も必要。',
          '銀行 API と同意の仕組みは次のレッスンで。']);
        paint(a, LC_ALL, LC_BASE);
      }, wait: 4200 },
      { line: lc.at('cr'), say: '暗号資産の取引所は<b>暗号資産交換業</b>として登録します。2023年6月からは、円に連動する<b>ステーブルコイン</b>にも独自のルールがあります。', run: function (a) {
        lcSet(a, '.gga.', [0, 1, 2]);
        side(a, 'fta-lc-side', '暗号資産とステーブルコイン', ['ステーブルコインの発行者は銀行、資金移動業者、信託会社。', '顧客のために売買を仲介する会社にも登録が必要。',
          'Hoshi は当面これを扱いません。']);
        paint(a, LC_ALL, LC_BASE);
      }, wait: 4200 },
      { line: lc.at('cd'), say: '<b>後払い</b>は与信です。仕組みによって<b>割賦販売法</b>（所管は経済産業省）または貸金業のルールの対象になります。', run: function (a) {
        lcSet(a, '.gga.a', [0, 1, 2, 3]);
        side(a, 'fta-lc-side', '与信と後払い', ['支払期限の長さや、誰が店に支払うかで答えが変わる。', '設計の前に法律の専門家に相談する。']);
        paint(a, LC_ALL, LC_BASE);
      }, wait: 4200 },
      { line: lc.at('aml', 'law'), say: 'どのライセンスでも、<b>マネー・ローンダリング対策</b>の義務がついてきます：本人確認、記録の保存、疑わしい取引の届出。', run: function (a) {
        lcSet(a, '.gga.a', [0, 1, 2, 3]);
        side(a, 'fta-lc-side', 'AML の義務', ['日本の主な法律：犯罪収益移転防止法。', 'アラートと届出の仕組みは不正のレッスンで。']);
        paint(a, LC_ALL, LC_BASE + ' fta-lc-aml');
      }, wait: 4200 },
      { line: lc.at('as'), say: 'Hoshi の計画：まず<b>前払式</b>ウォレットで始め、次に<b>資金移動業</b>の登録で送金と現金化を加え、後払いはライセンスを持つ提携先を通じて提供します。', run: function (a) {
        lcSet(a, '.gga.a', [0, 1, 2, 3]);
        side(a, 'fta-lc-side', '段階的な計画', ['フェーズ1：前払式。最も早く始められる。', 'フェーズ2：資金移動業の登録。', 'フェーズ3：提携先と後払い。']);
        paint(a, LC_ALL, LC_BASE + ' fta-lc-moral');
      }, wait: 4400 }
    ]
  });

  /* ======================= 2. Open APIs and consent ======================= */
  var oa = notes('open-banking-apis', [
    ['h1', '# Kakeibo+（家計簿アプリ）が銀行データを読む'],
    ['old', '昔のやり方：利用者のパスワードでスクレイピング'],
    ['new', 'オープン API：銀行が API を公開し、アプリが登録'],
    ['b1', ''],
    ['h2', '# 同意'],
    ['cs', '利用者は銀行の画面でログインし、スコープを選ぶ'],
    ['tk', '銀行はトークンを発行し、パスワードは渡さない'],
    ['call', 'トークンで残高と取引明細を GET'],
    ['pay', '支払いは毎回より強い確認が必要'],
    ['b2', ''],
    ['h3', '# 上手に運用する'],
    ['vol', '同期はアプリ起動時＋夜間。毎時ではなく'],
    ['rv', '同意は取り消せる：丁寧に対応する']
  ]);
  var OA_USERS = 50000, OA_POLL = 24, OA_OPENS = 1.5, OA_NIGHT = 1;
  var OA_C1 = OA_USERS * OA_POLL, OA_C2 = OA_USERS * (OA_OPENS + OA_NIGHT);
  var OA_SAVE = Math.round((1 - OA_C2 / OA_C1) * 100);
  if (OA_C1 !== 1200000 || OA_C2 !== 125000 || OA_SAVE !== 90) throw new Error('open-banking-apis: data');
  var OA_ALL = ['fta-oa-u', 'fta-oa-app', 'fta-oa-bank', 'fta-oa-pw', 'fta-oa-cs', 'fta-oa-tok', 'fta-oa-rev', 'fta-oa-k0', 'fta-oa-k1', 'fta-oa-side', 'fta-oa-moral'];
  var OA_W = ['fta-oa-w0', 'fta-oa-w1'];
  var OA_TOP = 'fta-oa-u fta-oa-app fta-oa-bank fta-oa-side';
  var oaScopes = function (a, payOn) {
    a.text('fta-oa-cs', hd('みなと銀行 · Kakeibo+ に許可する内容') + li('<b>✓</b> 残高の参照') + li('<b>✓</b> 取引明細の参照（過去12か月）') +
      li(payOn ? '<b>✓</b> ¥12,000 の支払い1回（追加確認あり）' : '<b>✗</b> 支払い（依頼なし）'));
  };
  S.push({
    level: 'adv', id: 'open-banking-apis', title: 'オープン API と同意', pillar: 'オープンバンキング', file: 'open-apis.md',
    tag: 'オープン API では、アプリは利用者のパスワードではなく、<b>範囲と期限があり、取り消せる同意</b>によって銀行口座にアクセスします。',
    code: oa.code,
    html:
      svg(wire('fta-oa-w0', 'M 156 45 L 184 45', {}) + wire('fta-oa-w1', 'M 320 45 L 348 45', {})) +
      I('fta-oa-u', 20, 14, '<b>利用者</b><small>Aya、34歳</small>', { w: 136, h: 62, cls: 'ftk-box gray hidden' }) +
      I('fta-oa-app', 184, 14, '<b>Kakeibo+</b><small>家計簿アプリ</small>', { w: 136, h: 62, cls: 'ftk-box green hidden' }) +
      I('fta-oa-bank', 348, 14, '<b>みなと銀行</b><small>オープン API</small>', { w: 136, h: 62, cls: 'ftk-box amber hidden' }) +
      I('fta-oa-pw', 20, 96, 'アプリが Aya さんの銀行 ID とパスワードを保存し、本人になりすましてログイン', { w: 464, h: 50, cls: 'ftk-alert hidden' }) +
      I('fta-oa-cs', 20, 96, '', { w: 464, cls: 'card amber hidden' }) +
      I('fta-oa-tok', 20, 262, 'アクセストークン：短命 · リフレッシュトークン：長め · どちらも取り消し可能', { w: 464, cls: 'ftk-tag green hidden' }) +
      I('fta-oa-rev', 20, 262, 'トークン失効 → API が「認証エラー」 → アプリが再接続を依頼', { w: 464, cls: 'ftk-tag red hidden' }) +
      I('fta-oa-k0', 20, 306, '<small>毎時同期</small><b>' + num(OA_C1) + '</b><i>' + f('回/日 · {0} 人 × {1}', num(OA_USERS), OA_POLL) + '</i>', { w: 226, cls: 'ftk-kpi red hidden' }) +
      I('fta-oa-k1', 258, 306, '<small>起動時＋夜間</small><b>' + num(OA_C2) + '</b><i>' + f('回/日 · {0}% 削減', OA_SAVE) + '</i>', { w: 226, cls: 'ftk-kpi green hidden' }) +
      sideBox('fta-oa-side') +
      moral('fta-oa-moral', '同意には範囲と期限があり、取り消せる'),
    steps: [
      { line: oa.at('h1', 'old'), say: 'Aya さんは架空の家計簿アプリ Kakeibo+ を使っています。昔は<b>スクレイピング</b>で銀行データを取っていました。アプリがパスワードを保存し、本人としてログインする方法です。', run: function (a) {
        oaScopes(a, false);
        side(a, 'fta-oa-side', 'スクレイピングが危ない理由', ['漏えいすると、お金を動かせるパスワードが流出する。', '銀行はアプリと Aya さんを見分けられない。', '画面が少し変わるだけでアプリが壊れる。']);
        wires(a, OA_W, ''); paint(a, OA_ALL, OA_TOP + ' fta-oa-pw');
      }, wait: 4200 },
      { line: oa.at('new'), say: '<b>オープン API</b> では、銀行がアプリ専用の入り口を公開します。日本ではアプリが電子決済等代行業として登録し、銀行と契約を結びます。', run: function (a) {
        oaScopes(a, false);
        side(a, 'fta-oa-side', 'オープン API', ['銀行はどのアプリからの呼び出しか正確にわかる。', 'アプリはパスワードを一切見ない。', '2017年の銀行法改正が、この流れを後押しした。']);
        wires(a, OA_W, 'fta-oa-w0 fta-oa-w1'); paint(a, OA_ALL, OA_TOP);
      }, wait: 4200 },
      { line: oa.at('h2', 'cs'), say: 'Kakeibo+ は Aya さんを<b>銀行自身のログイン画面</b>に送ります。そこで彼女はアプリが求める範囲、つまり<b>スコープ</b>を確かめて承認します。', run: function (a) {
        oaScopes(a, false);
        side(a, 'fta-oa-side', 'スコープ', ['機能に必要なものだけを求める。', '家計簿アプリに必要なのは参照だけで、支払いは不要。', 'スコープごとに許可・拒否を選べる。']);
        wires(a, OA_W, 'fta-oa-w0 fta-oa-w1'); paint(a, OA_ALL, OA_TOP + ' fta-oa-cs');
        a.send('fta-oa-app', 'fta-oa-bank', 'login at bank');
      }, wait: 4400 },
      { line: oa.at('tk'), say: '銀行はアプリに<b>トークン</b>を渡します。短命のアクセストークンと、長めのリフレッシュトークンです。承認したスコープにだけ使えます。', run: function (a) {
        oaScopes(a, false);
        side(a, 'fta-oa-side', 'トークン', ['ホテルのカードキーのように、一部の扉を期間限定で開ける。', 'サーバーで暗号化して保存し、ログには残さない。']);
        wires(a, OA_W, 'fta-oa-w0 fta-oa-w1'); paint(a, OA_ALL, OA_TOP + ' fta-oa-cs fta-oa-tok');
        a.send('fta-oa-bank', 'fta-oa-app', 'token', 'ok');
      }, wait: 4200 },
      { line: oa.at('call'), say: 'アプリはトークンを使って API を呼び、<b>残高と取引明細</b>を取得して、Aya さんの月の予算に変えます。', run: function (a) {
        oaScopes(a, false);
        side(a, 'fta-oa-side', 'データの取得', ['GET /accounts, GET /transactions?from=…', '呼び出しはすべて、アプリ名とともに銀行が記録する。']);
        wires(a, OA_W, 'fta-oa-w0 fta-oa-w1'); paint(a, OA_ALL, OA_TOP + ' fta-oa-cs fta-oa-tok');
        a.send('fta-oa-app', 'fta-oa-bank', '残高を GET'); a.later(800, function () { a.send('fta-oa-bank', 'fta-oa-app', 'data', 'ok'); });
      }, wait: 4000 },
      { line: oa.at('pay'), say: 'お金を動かすのは参照より危険です。<b>支払い</b>ごとに個別の同意と、ワンタイムコードなどの追加確認が必要です。', run: function (a) {
        oaScopes(a, true);
        side(a, 'fta-oa-side', '支払指図', ['金額と支払先は銀行の画面に表示される。', '承認はこの支払い1回限り。']);
        wires(a, OA_W, 'fta-oa-w0 fta-oa-w1'); paint(a, OA_ALL, OA_TOP + ' fta-oa-cs fta-oa-tok');
      }, wait: 4000 },
      { line: oa.at('h3', 'vol'), say: f('銀行は呼び出し回数を制限します。{0} 人を毎時同期すると 1 日 {1} 回。起動時と夜 1 回なら {2} 回で、<b>{3}% 少なく</b>なります。', num(OA_USERS), num(OA_C1), num(OA_C2), OA_SAVE), run: function (a) {
        oaScopes(a, false);
        side(a, 'fta-oa-side', 'API のよい利用者になる', [f('{0} × (起動 {1} 回 + 夜間 {2} 回) = {3}。', num(OA_USERS), OA_OPENS, OA_NIGHT, num(OA_C2)), '呼び出しごとや月ごとに料金がかかる銀行 API もある。']);
        wires(a, OA_W, 'fta-oa-w0 fta-oa-w1'); paint(a, OA_ALL, OA_TOP + ' fta-oa-tok fta-oa-k0 fta-oa-k1');
      }, wait: 4400 },
      { line: oa.at('rv'), say: 'Aya さんは銀行アプリでいつでも同意を<b>取り消せ</b>ます。次の呼び出しは失敗し、Kakeibo+ は落ち着いて説明し、再接続を案内する必要があります。', run: function (a) {
        oaScopes(a, false);
        side(a, 'fta-oa-side', '取り消しと期限切れ', ['同意には期限もあり、更新が必要。', '保持の同意がなくなったデータは削除する。']);
        wires(a, OA_W, 'fta-oa-w0'); paint(a, OA_ALL, OA_TOP + ' fta-oa-rev fta-oa-k0 fta-oa-k1');
      }, wait: 4200 },
      { line: oa.at('h2', 'cs', 'tk'), say: '銀行が<b>誰が何をいつまで見られるか</b>を管理し続けるので、フィンテックは銀行データの上に安全にサービスを作れます。', run: function (a) {
        oaScopes(a, false);
        side(a, 'fta-oa-side', 'チェックリスト', ['各銀行に登録し、契約済み。', 'スコープは最小限、トークンは安全に保管。', '呼び出しは上限内、取り消しにも対応。']);
        wires(a, OA_W, 'fta-oa-w0 fta-oa-w1'); paint(a, OA_ALL, OA_TOP + ' fta-oa-cs fta-oa-tok fta-oa-moral');
      }, wait: 4200 }
    ]
  });

  /* ======================= 3. Fraud and AML monitoring ======================= */
  var fm = notes('fraud-aml-monitoring', [
    ['h1', '# 取引モニタリング · 1 日分'],
    ['sc', 'ルールとモデルが全支払いに 0〜1 のリスクスコアをつける'],
    ['base', '100万件の支払い · うち 200 件が不正'],
    ['b1', ''],
    ['h2', '# アラートのしきい値を決める'],
    ['pr', '適合率 = 見つけた不正 ÷ アラート数'],
    ['rc', '再現率 = 見つけた詐欺 ÷ 詐欺全体'],
    ['cap', '分析担当 20 人 × 100 件 = 1 日 2,000 件'],
    ['b2', ''],
    ['h3', '# カード不正の先へ'],
    ['app', '詐欺：顧客がだまされて自分で支払う'],
    ['str', 'AML：アラート → 案件 → 疑わしい取引の届出'],
    ['tune', 'しきい値を毎週見直す']
  ]);
  var FM_PAY = 1000000, FM_FRAUD = 200, FM_CAP = 20 * 100, FM_AVG = 60000;
  /* thresholds: [score, alerts, fraud caught] */
  var FM_TH = [[0.9, 1000, 120], [0.7, 4000, 170], [0.8, 2000, 150]];
  var fmP = function (t) { return Math.round(t[2] * 10000 / t[1]) / 100; }, fmR = function (t) { return t[2] * 100 / FM_FRAUD; };
  var FM_MISS = FM_FRAUD - FM_TH[2][2], FM_MISS_YEN = FM_MISS * FM_AVG, FM_FALSE = FM_TH[2][1] - FM_TH[2][2];
  if (fmP(FM_TH[0]) !== 12 || fmR(FM_TH[0]) !== 60 || fmP(FM_TH[1]) !== 4.25 || fmR(FM_TH[1]) !== 85 || fmP(FM_TH[2]) !== 7.5 || fmR(FM_TH[2]) !== 75 ||
    FM_TH[2][1] !== FM_CAP || FM_TH[1][1] <= FM_CAP || FM_MISS_YEN !== 3000000 || FM_FALSE !== 1850 || FM_FRAUD * 100 / FM_PAY !== 0.02) throw new Error('fraud-aml-monitoring: data');
  var FM_AX = 40, FM_AW = 400, FM_BX = 130, FM_BK = 0.085;
  var fmX = function (s) { return FM_AX + Math.round(s * FM_AW); };
  var FM_K = ids('fta-fm-k', 4);
  var FM_ALL = ['fta-fm-ax', 'fta-fm-l0', 'fta-fm-l1', 'fta-fm-th', 'fta-fm-base'].concat(FM_K, ['fta-fm-bl', 'fta-fm-bar', 'fta-fm-capl', 'fta-fm-capt', 'fta-fm-rule', 'fta-fm-side', 'fta-fm-moral']);
  var FM_AXIS = 'fta-fm-ax fta-fm-l0 fta-fm-l1 fta-fm-base fta-fm-side';
  var FM_CAPS = 'fta-fm-bl fta-fm-bar fta-fm-capl fta-fm-capt';
  /* t: index of the threshold shown (-1 none) */
  var fmSet = function (a, t) {
    if (t < 0) return;
    var th = FM_TH[t], over = th[1] > FM_CAP;
    a.move('fta-fm-th', fmX(th[0]) - 50, 44);
    a.text('fta-fm-th', f('しきい値 {0}', th[0].toFixed(1)));
    a.text('fta-fm-k0', '<small>アラート</small><b>' + num(th[1]) + '</b>');
    a.text('fta-fm-k1', '<small>見つけた不正</small><b>' + num(th[2]) + '</b>');
    a.text('fta-fm-k2', '<small>適合率</small><b>' + fmP(th) + '%</b>');
    a.text('fta-fm-k3', '<small>再現率</small><b>' + fmR(th) + '%</b>');
    a.css('fta-fm-bar', 'width', Math.round(th[1] * FM_BK) + 'px');
    a.text('fta-fm-bar', num(th[1]));
    tone(a, 'fta-fm-bar', over ? 'red' : 'green');
  };
  S.push({
    level: 'adv', id: 'fraud-aml-monitoring', title: '不正と AML のモニタリング', pillar: 'リスク', file: 'monitoring.md',
    tag: 'すべての支払いにリスクスコアがつきます。<b>しきい値</b>をどこに置くかで、見つけられる不正と、チームが処理できるアラート数がトレードオフになります。',
    code: fm.code,
    html:
      I('fta-fm-ax', FM_AX, 34, '', { w: FM_AW, h: 4, cls: 'ftk-axis hidden' }) +
      I('fta-fm-l0', FM_AX - 20, 14, '0 · 安全', { w: 70, cls: 'ftk-lab hidden' }) +
      I('fta-fm-l1', FM_AX + FM_AW - 50, 14, '危険 · 1', { w: 70, cls: 'ftk-lab hidden' }) +
      I('fta-fm-th', fmX(0.9) - 50, 44, '', { w: 100, cls: 'ftk-tag amber hidden' }) +
      I('fta-fm-base', 20, 84, f('1 日 {0} 件の支払い · うち {1} 件が不正（{2}%）', num(FM_PAY), FM_FRAUD, FM_FRAUD * 100 / FM_PAY), { w: 464, cls: 'ftk-tag gray hidden' }) +
      FM_K.map(function (id, k) { return I(id, 20 + k * 118, 128, '', { w: 110, cls: 'ftk-kpi ' + ['amber', 'green', 'blue', 'purple'][k] + ' hidden' }); }).join('') +
      I('fta-fm-bl', 20, 232, '1 日のアラート', { w: 100, cls: 'ftk-lab fta-rl hidden' }) +
      I('fta-fm-bar', FM_BX, 222, '', { w: 100, h: 34, cls: 'ftk-bar green hidden' }) +
      I('fta-fm-capl', FM_BX + Math.round(FM_CAP * FM_BK) - 1, 214, '', { w: 3, h: 50, cls: 'ftk-axis hidden' }) +
      I('fta-fm-capt', FM_BX + Math.round(FM_CAP * FM_BK) - 70, 268, f('チームの処理能力 {0}', num(FM_CAP)), { w: 140, cls: 'ftk-lab hidden' }) +
      I('fta-fm-rule', 20, 300, 'ルール：新しい送金先 + ¥100,000 超 + 70歳以上 → 保留して電話', { w: 464, h: 50, cls: 'ftk-alert hidden' }) +
      sideBox('fta-fm-side') +
      moral('fta-fm-moral', '処理能力に合わせ、適合率と再現率の両方を測る'),
    steps: [
      { line: fm.at('h1', 'sc'), say: 'Tsubame Money のモニタリングは、ルールと機械学習モデルで、すべての支払いに 0 から 1 の<b>リスクスコア</b>をリアルタイムでつけます。', run: function (a) {
        fmSet(a, 0);
        side(a, 'fta-fm-side', 'シグナル', ['金額と店を、その顧客のいつもの使い方と比べる。', '新しい端末、新しい国、数分間に多数の支払い。',
          'ルールは既知のパターンを、モデルは新しい組み合わせを見つける。']);
        paint(a, FM_ALL, 'fta-fm-ax fta-fm-l0 fta-fm-l1 fta-fm-side');
      }, wait: 4000 },
      { line: fm.at('base'), say: f('1 日 {0} 件の支払いのうち、不正はわずか <b>{1}</b> 件、{2}% です。干し草の山から針を探すような問題です。', num(FM_PAY), FM_FRAUD, FM_FRAUD * 100 / FM_PAY), run: function (a) {
        fmSet(a, 0);
        side(a, 'fta-fm-side', 'まれな出来事', ['よいモデルでも、正当な支払いを多く疑ってしまう。', 'ここで正解率は役に立たない：「常に不正なし」でも 99.98% 正解。']);
        paint(a, FM_ALL, FM_AXIS);
      }, wait: 4000 },
      { line: fm.at('h2', 'pr', 'rc'), say: f('しきい値 0.9 では、アラート {0} 件のうち本当の不正は {1} 件：<b>適合率</b> {2}%、<b>再現率</b> {3}%。', num(FM_TH[0][1]), FM_TH[0][2], fmP(FM_TH[0]), fmR(FM_TH[0])), run: function (a) {
        fmSet(a, 0);
        side(a, 'fta-fm-side', '2 つの指標', ['<b>適合率</b>：アラートのうち本当に不正だった割合。', '<b>再現率</b>：不正全体のうち見つけた割合。',
          f('{1} 件中 {0} 件の不正を見逃した。', FM_FRAUD - FM_TH[0][2], FM_FRAUD)]);
        paint(a, FM_ALL, FM_AXIS + ' fta-fm-th ' + FM_K.join(' '));
      }, wait: 4400 },
      { line: fm.at('cap'), say: f('しきい値を 0.7 に下げると再現率は {0}% に上がりますが、アラートは 1 日 {1} 件。20 人のチームが確認できる量の 2 倍です。', fmR(FM_TH[1]), num(FM_TH[1][1])), run: function (a) {
        fmSet(a, 1);
        side(a, 'fta-fm-side', '処理能力', ['確認されないアラートは、アラートがないより悪い：本当の不正が列で待たされる。', f('適合率は {0}% に下がる。', fmP(FM_TH[1]))]);
        paint(a, FM_ALL, FM_AXIS + ' fta-fm-th ' + FM_K.join(' ') + ' ' + FM_CAPS);
      }, wait: 4400 },
      { line: fm.at('cap'), say: f('しきい値 0.8 なら、アラートはちょうどチームの処理能力の {0} 件で、不正を {1} 件見つけます：再現率 {2}%。', num(FM_TH[2][1]), FM_TH[2][2], fmR(FM_TH[2])), run: function (a) {
        fmSet(a, 2);
        side(a, 'fta-fm-side', '運用点', [f('適合率 {0}%、再現率 {1}%。', fmP(FM_TH[2]), fmR(FM_TH[2])), 'よりよいモデルは両方を上げる。しきい値は一方をもう一方と交換するだけ。']);
        paint(a, FM_ALL, FM_AXIS + ' fta-fm-th ' + FM_K.join(' ') + ' ' + FM_CAPS);
        a.flash('fta-fm-bar');
      }, wait: 4400 },
      { line: fm.at('rc'), say: f('この選択のコスト：見逃した不正 {0} 件 × 約 {1} で 1 日 {2}、そして正当な支払い {3} 件を止めました。', FM_MISS, yen(FM_AVG), yen(FM_MISS_YEN), num(FM_FALSE)), run: function (a) {
        fmSet(a, 2);
        side(a, 'fta-fm-side', 'どちらの誤りもお金がかかる', ['見逃した不正：損失と返金。', '誤アラート：不満な顧客、失った売上、分析担当の時間。']);
        paint(a, FM_ALL, FM_AXIS + ' fta-fm-th ' + FM_K.join(' ') + ' ' + FM_CAPS);
      }, wait: 4200 },
      { line: fm.at('h3', 'app'), say: '<b>詐欺</b>では顧客自身がお金を送るので、カードの確認は役に立ちません。ルールは支払先、金額、顧客を見ます。', run: function (a) {
        fmSet(a, 2);
        side(a, 'fta-fm-side', '詐欺', ['日本では、高齢者を狙う特殊詐欺が大きな問題。', '短い保留と電話で、支払いを間に合ううちに止められる。']);
        paint(a, FM_ALL, FM_AXIS + ' fta-fm-th ' + FM_K.join(' ') + ' ' + FM_CAPS + ' fta-fm-rule');
      }, wait: 4200 },
      { line: fm.at('str'), say: '<b>マネー・ローンダリング</b>では、アラートが案件になります。分析担当がなお疑いを持てば、会社は<b>疑わしい取引の届出</b>を出し、顧客には知らせません。', run: function (a) {
        fmSet(a, 2);
        side(a, 'fta-fm-side', 'AML の案件', ['パターン：少額の入金が多数、すぐに出入り、口座の不正利用（ミュール）。', '日本では、届出は警察庁の資金情報機関 JAFIC に集まる。']);
        paint(a, FM_ALL, FM_AXIS + ' fta-fm-th ' + FM_K.join(' ') + ' ' + FM_CAPS);
      }, wait: 4400 },
      { line: fm.at('tune'), say: '不正をする側は手口を変えるので、仕事に終わりはありません。分析担当の判断を新しいラベルにして、しきい値、ルール、モデルを毎週見直します。', run: function (a) {
        fmSet(a, 2);
        side(a, 'fta-fm-side', '週次レビュー', ['適合率、再現率、アラート数、損失。', '発動しても不正を見つけないルールは？ 削除する。']);
        paint(a, FM_ALL, FM_AXIS + ' fta-fm-th ' + FM_K.join(' ') + ' ' + FM_CAPS + ' fta-fm-moral');
      }, wait: 4200 }
    ]
  });

  /* ======================= 4. AI credit scoring ======================= */
  var cs = notes('ai-credit-scoring', [
    ['h1', '# Kumo Lend · 小さな店への ¥300,000 の融資'],
    ['bd', 'モデルが毎月 1 万人の申込者を A〜E の帯に分ける'],
    ['b1', ''],
    ['h2', '# 帯ごとの 1 件あたり利益'],
    ['rev', '金利と手数料 ¥36,000 · コスト ¥6,000'],
    ['el', '期待損失 = PD × ¥300,000 × 80%'],
    ['cut', '利益 > 0 の帯を承認'],
    ['b2', ''],
    ['h3', '# 責任ある AI'],
    ['why', '否決の理由をわかりやすい言葉で説明する'],
    ['fair', 'グループ間で承認率を確かめる'],
    ['drift', '実際のデフォルトを予測と比べて監視する']
  ]);
  var CS_LOAN = 300000, CS_LGD = 80, CS_REV = 36000, CS_COST = 6000;
  /* bands: [band, applicants, PD %] */
  var CS = [['A', 2000, 1], ['B', 2500, 2], ['C', 2500, 4], ['D', 2000, 8], ['E', 1000, 16]];
  var csEL = function (pd) { return pd * CS_LOAN * CS_LGD / 10000; };
  var csProfit = function (pd) { return CS_REV - CS_COST - csEL(pd); };
  var CS_P = CS.map(function (r) { return csProfit(r[2]); });
  var csBook = function (pds) {
    var out = { n: 0, def: 0, tot: 0 };
    CS.forEach(function (r, k) { if (csProfit(pds[k]) > 0) { out.n += r[1]; out.def += r[1] * pds[k] / 100; out.tot += r[1] * csProfit(pds[k]); } });
    return out;
  };
  var CS_PD = CS.map(function (r) { return r[2]; }), CS_PD2 = CS_PD.slice(); CS_PD2[3] = 16;
  var CS_B1 = csBook(CS_PD), CS_B2 = csBook(CS_PD2);
  if (sum(CS.map(function (r) { return r[1]; })) !== 10000 || CS_P.join() !== '27600,25200,20400,10800,-8400' || CS_B1.n !== 9000 || CS_B1.def !== 330 ||
    CS_B1.tot !== 190800000 || csProfit(16) !== -8400 || CS_B2.n !== 7000 || CS_B2.tot !== 169200000) throw new Error('ai-credit-scoring: data');
  var CS_Z = 230, CS_K = 0.0075, CS_Y0 = 60, CS_DY = 44;
  var csW = function (v) { return Math.max(4, Math.round(Math.abs(v) * CS_K)); };
  var CS_L = ids('fta-cs-l', 5), CS_B = ids('fta-cs-b', 5);
  var CS_ALL = CS_L.concat(CS_B, ['fta-cs-cap', 'fta-cs-zero', 'fta-cs-tot', 'fta-cs-why', 'fta-cs-side', 'fta-cs-moral']);
  /* bars for bands 0..n-1 with the given PDs */
  var csBars = function (a, pds) {
    CS.forEach(function (r, k) {
      var p = csProfit(pds[k]), w = csW(p);
      a.css('fta-cs-b' + k, 'width', w + 'px');
      a.move('fta-cs-b' + k, p >= 0 ? CS_Z : CS_Z - w, CS_Y0 + k * CS_DY);
      a.text('fta-cs-b' + k, yen(p));
      a.text('fta-cs-l' + k, f('<b>{0}</b> · {1} · PD {2}%', r[0], num(r[1]), pds[k]));
      tone(a, 'fta-cs-b' + k, p > 0 ? 'green' : 'red');
    });
  };
  var csTot = function (a, b) { a.text('fta-cs-tot', f('承認 <b>{0}</b> 件 · 予想デフォルト {1} 件 · 月の貢献利益 <b>¥{2}M</b>', num(b.n), num(b.def), num(b.tot / 1e6, 1))); };
  var csShow = function (n, extra) { return ['fta-cs-cap fta-cs-zero fta-cs-side'].concat(CS_L, CS_B.slice(0, n)).join(' ') + ' ' + (extra || ''); };
  S.push({
    level: 'adv', id: 'ai-credit-scoring', title: 'AI による与信スコアリング', pillar: 'デジタル&AI', file: 'credit-scoring.md',
    tag: '与信モデルは申込者をリスク順に並べます。<b>期待利益</b>がプラスのところに貸し、すべての判断を<b>説明でき、公平に</b>保ちます。',
    code: cs.code,
    html:
      I('fta-cs-cap', 20, 22, '帯 · 申込者数 · デフォルト確率（PD）· 1 件あたり利益', { w: 464, cls: 'ftk-cap hidden' }) +
      I('fta-cs-zero', CS_Z - 1, CS_Y0 - 6, '', { w: 2, h: 5 * CS_DY + 2, cls: 'ftk-axis hidden' }) +
      CS.map(function (r, k) {
        return I('fta-cs-l' + k, 4, CS_Y0 + k * CS_DY + 8, '', { w: 150, cls: 'ftk-lab fta-rl hidden' }) +
          I('fta-cs-b' + k, CS_Z, CS_Y0 + k * CS_DY, '', { w: csW(CS_P[k]), h: 32, cls: 'ftk-bar green hidden' });
      }).join('') +
      I('fta-cs-tot', 20, 290, '', { w: 464, cls: 'ftk-tag blue hidden' }) +
      I('fta-cs-why', 20, 338, '否決：毎月収入が落ち込む · 営業1年未満 · 既存の借入が多い', { w: 464, h: 50, cls: 'ftk-alert hidden' }) +
      sideBox('fta-cs-side') +
      moral('fta-cs-moral', '期待利益がプラスのところに貸し、すべての判断を説明する'),
    steps: [
      { line: cs.at('h1', 'bd'), say: '架空のオンライン貸し手 Kumo Lend は、小さな店に <b>¥300,000</b> を融資します。モデルが毎月 1 万人の申込者を 5 つの<b>リスク帯</b>に分けます。', run: function (a) {
        csBars(a, CS_PD); csTot(a, CS_B1);
        side(a, 'fta-cs-side', 'モデル', ['入力：店の決済端末の売上データ、銀行の入出金（同意あり）、営業年数。',
          '<b>PD</b>：デフォルト確率。借り手が返済しない可能性。']);
        paint(a, CS_ALL, csShow(0));
      }, wait: 4400 },
      { line: cs.at('h2', 'rev', 'el'), say: f('1 件の融資で {0} を稼ぎ、運営に {1} かかります。<b>期待損失</b>は PD × 融資額 × デフォルト時に失う割合（{2}%）です。', yen(CS_REV), yen(CS_COST), CS_LGD), run: function (a) {
        csBars(a, CS_PD); csTot(a, CS_B1);
        side(a, 'fta-cs-side', '期待損失', [f('帯 A：1% × ¥300,000 × 80% = <b>{0}</b>。', yen(csEL(1))), f('帯 E：16% × ¥300,000 × 80% = <b>{0}</b>。', yen(csEL(16)))]);
        paint(a, CS_ALL, csShow(0));
      }, wait: 4400 },
      { line: cs.at('el'), say: f('リスクが高いほど 1 件あたり利益は下がる：帯 A で {0}、帯 C で {1}。', yen(CS_P[0]), yen(CS_P[2])), run: function (a) {
        csBars(a, CS_PD); csTot(a, CS_B1);
        side(a, 'fta-cs-side', '1 件あたり利益', ['利益 = 36,000 − 6,000 − 期待損失。', 'ここでは高リスクの帯も同じ金利。帯ごとに金利を変える貸し手もある。']);
        paint(a, CS_ALL, csShow(3));
      }, wait: 4000 },
      { line: cs.at('el'), say: f('帯 D はまだ {0} の利益。帯 E では期待損失が収入を上回り、1 件ごとに <b>{1}</b> です。', yen(CS_P[3]), yen(CS_P[4])), run: function (a) {
        csBars(a, CS_PD); csTot(a, CS_B1);
        side(a, 'fta-cs-side', '損益の分かれ目', ['損益分岐の PD：損失が利ざやをすべて食う点。', '30,000 ÷ 240,000 = <b>12.5%</b>.']);
        paint(a, CS_ALL, csShow(5));
        a.flash('fta-cs-b4');
      }, wait: 4200 },
      { line: cs.at('cut'), say: f('そこで Kumo は帯 A〜D を承認します：月 <b>{0}</b> 件、予想デフォルトは約 {1} 件、貢献利益は {2}百万円。', num(CS_B1.n), num(CS_B1.def), num(CS_B1.tot / 1e6, 1)), run: function (a) {
        csBars(a, CS_PD); csTot(a, CS_B1);
        side(a, 'fta-cs-side', 'しきい値', ['帯 E は否決するか、少額の融資を提案する。', 'デフォルトは想定内で失敗ではない：価格に織り込み済み。']);
        paint(a, CS_ALL, csShow(5, 'fta-cs-tot'));
      }, wait: 4400 },
      { line: cs.at('h3', 'why'), say: '否決された店主には理由を知る権利があります。モデルは判断ごとの<b>主な要因</b>を、わかりやすい言葉で示します。', run: function (a) {
        csBars(a, CS_PD); csTot(a, CS_B1);
        side(a, 'fta-cs-side', '説明可能性', ['理由コードはモデルの上位要因から作る。', '担当者が判断を確認し、覆せるようにする。']);
        paint(a, CS_ALL, csShow(5, 'fta-cs-tot fta-cs-why'));
      }, wait: 4200 },
      { line: cs.at('fair'), say: 'グループ間で承認率に不公平な差がないか確かめます。センシティブなデータは使わず、住所のようにそれを代わりに表してしまう<b>代理変数</b>にも注意します。', run: function (a) {
        csBars(a, CS_PD); csTot(a, CS_B1);
        side(a, 'fta-cs-side', '公平性', ['地域、年齢層、性別で承認率とデフォルト率を比べる。', '差があるなら、実際の返済リスクに基づく説明が必要。']);
        paint(a, CS_ALL, csShow(5, 'fta-cs-tot'));
      }, wait: 4200 },
      { line: cs.at('drift'), say: f('景気が悪化。帯 D の実際のデフォルトは {0}% に倍増し、1 件ごとに {1} の損失に。Kumo はしきい値を動かします：{2} 件、{3}百万円。', CS_PD2[3], yen(csProfit(CS_PD2[3])), num(CS_B2.n), num(CS_B2.tot / 1e6, 1)), run: function (a) {
        csBars(a, CS_PD2); csTot(a, CS_B2);
        side(a, 'fta-cs-side', 'モデルドリフト', ['帯ごとの予測と実際のデフォルトを毎月比べる。', '世の中が変わったら再学習する。過去はもう現在を表さない。']);
        paint(a, CS_ALL, csShow(5, 'fta-cs-tot'));
        a.flash('fta-cs-b3');
      }, wait: 4600 },
      { line: cs.at('h2', 'cut', 'drift'), say: 'よい与信モデルは一度きりのプロジェクトではありません。しきい値、説明、公平性チェック、監視を備えた<b>意思決定の仕組み</b>です。', run: function (a) {
        csBars(a, CS_PD2); csTot(a, CS_B2);
        side(a, 'fta-cs-side', '担当', ['リスク部門：しきい値と上限。', 'データサイエンス：モデルと監視。', 'コンプライアンス：説明と公平性。']);
        paint(a, CS_ALL, csShow(5, 'fta-cs-tot fta-cs-moral'));
      }, wait: 4200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'japan-fintech-licences': {
      facts: [
        ['金融庁（FSA）', '日本で銀行、決済、暗号資産、証券を監督する金融庁'],
        ['資金決済法', '前払式支払手段、資金移動業、暗号資産、ステーブルコインを対象とする'],
        ['資金移動業', '顧客のためにお金を動かす業務。1 回あたりの送金額で 3 種類'],
        ['電子決済等代行業', '顧客に代わって銀行 API から銀行口座にアクセスするアプリ'],
        ['犯罪収益移転防止法', '日本の主なマネロン対策法：本人確認、記録、届出']
      ],
      pitfalls: [
        '現金化のような「小さな」機能を足したら、別のライセンスが必要になっていた。',
        '提携先のライセンスで全部カバーできると思い込む。範囲を正確に確かめる。',
        'ルールは固定だと考える。変わるので、法的確認の日付を必ず記録する。'
      ],
      uses: [
        'プロダクトチームは計画を書く前に、機能ごとにライセンスを当てはめる。',
        '投資家は、スタートアップが持つ登録と必要な登録を尋ねる。',
        'ウォレットを始める小売業は、最も軽い前払式から始める。'
      ],
      interview: [
        { q: 'ウォレットでチャージして店で支払える。後から現金化を加える。何が変わる？', a: 'チャージして使うだけで現金化がないなら前払式支払手段です。現金化や送金を加えると資金移動業になり、登録と別の保全の仕組みが必要です。' },
        { q: '銀行残高を読むアプリが、日本で登録を必要とするのはなぜ？', a: '2017年の銀行法改正以降、顧客に代わって銀行口座にアクセスする事業者は電子決済等代行業として登録し、銀行ごとに契約を結びます。' }
      ]
    },
    'open-banking-apis': {
      facts: [
        ['スクレイピング', '保存したパスワードで、利用者として銀行サイトにログインすること'],
        ['スコープ', '「残高の参照」のように名前のついた権限'],
        ['アクセストークン', 'アプリがスコープの範囲で API を呼べる、短命の鍵'],
        ['リフレッシュトークン', '再ログインなしで新しいアクセストークンを得るための長めの鍵'],
        ['同意の取り消し', '利用者が同意を取り消し、トークンが使えなくなること']
      ],
      pitfalls: [
        '「念のため」すべてのスコープを求める。利用者は断り、銀行も渋る。',
        'トークンをログに出す、または暗号化せずに保存する。',
        '必要以上にポーリングして、銀行の上限に達する。'
      ],
      uses: [
        '家計簿・会計アプリが銀行取引を自動で取り込む。',
        '貸し手が同意を得て入出金を読み、小規模事業者への融資を判断する。',
        'ウォレットが決済 API で銀行口座からチャージする。'
      ],
      interview: [
        { q: 'オープン API がスクレイピングより安全なのはなぜ？', a: 'アプリはパスワードを持たず、銀行は呼び出し元のアプリを把握でき、同意はスコープと期限で限られ、利用者はそれを取り消せるからです。' },
        { q: '取り消された同意にはどう対応する？', a: '認証エラーを想定内として扱い、同期を止め、落ち着いて利用者に伝えて再接続を案内し、保持できなくなったデータは削除します。' }
      ]
    },
    'fraud-aml-monitoring': {
      facts: [
        ['適合率（Precision）', 'アラートのうち本当に不正だった割合'],
        ['再現率（Recall）', '不正全体のうちアラートが出た割合'],
        ['詐欺（顧客が承認した不正）', '顧客がだまされて自分で支払ってしまう'],
        ['マネーミュール', '盗まれたお金や犯罪収益を流すために使われる口座'],
        ['STR', '当局に提出する疑わしい取引の届出']
      ],
      pitfalls: [
        'まれな出来事で正解率を測る：アラートを出さないモデルが 99.98% 正しく見える。',
        '分析担当の処理能力を見ずにしきい値を決める。',
        'AML の調査中であることを顧客に伝えてしまう（内報）。'
      ],
      uses: [
        '不正対策チームは損失とアラート数を見て、しきい値を毎週調整する。',
        '銀行は新しい送金先への初回の高額送金を保留し、折り返し電話で確かめる。',
        'AML チームはグラフ分析でミュール口座のネットワークを探す。'
      ],
      interview: [
        { q: '不正アラートのしきい値はどう決める？', a: 'チームが確認できるアラート量になるしきい値を探し、適合率、再現率、見逃しと誤アラートのコストを比べます。両方を上げるにはモデルを改善します。' },
        { q: '詐欺がカード不正より止めにくいのはなぜ？', a: '本物の顧客が支払いを承認するので、端末や本人の確認は通ってしまいます。新しい送金先、いつもと違う金額、通話中などの行動シグナルが必要です。' }
      ]
    },
    'ai-credit-scoring': {
      facts: [
        ['PD', 'デフォルト確率：借り手が返済しない可能性'],
        ['LGD', 'デフォルト時損失率：デフォルト時に失う融資の割合'],
        ['期待損失', 'PD × エクスポージャー × LGD'],
        ['理由コード', '与信判断の主な要因。申込者に伝える'],
        ['モデルドリフト', '状況の変化で、モデルの予測が現実と合わなくなること']
      ],
      pitfalls: [
        '期待利益ではなく承認率でしきい値を決める。',
        'センシティブなデータの代理変数（住所など）を、影響を確かめずに使う。',
        '損失が出るまで、予測と実際のデフォルトを比べない。'
      ],
      uses: [
        'オンラインの貸し手は、決済データと銀行データから数分で小規模事業者向け融資を判断する。',
        'カード会社はリスク帯ごとに利用限度額を決める。',
        '日本では貸金業者からの個人向け借入は年収の3分の1までに制限される（総量規制）ため、モデルは借入総額も確かめる。'
      ],
      interview: [
        { q: 'PD 8%、融資 ¥300,000、LGD 80%、コスト控除後の利ざや ¥30,000。貸す？', a: '期待損失は 8% × 300,000 × 80% = ¥19,200 なので、期待利益は ¥10,800。PD が信頼できるなら貸します。' },
        { q: 'AI 与信モデルを公平に保つには？', a: 'センシティブな属性を除き、代理変数を検証し、グループ間で承認率とデフォルト率を比べ、否決の理由を伝え、人が判断を見直せるようにします。' }
      ]
    }
  });
})();
