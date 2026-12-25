/* Legal & LegalTech track: Advanced lessons (level 'adv'): e-discovery and technology-assisted review,
 * AI contract review against a playbook, and the rules and risks that shape LegalTech in Japan.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; each note line has a fixed key and steps find
 * their lines by key (at() throws if a key is missing), so translations never break the lookup.
 * Every step paints its full end state (paint() shows exactly the listed items), so a deep link or a jump
 * lands on the same picture as playback. Every number on stage comes from the fixed data below, with checks
 * that throw if it drifts. Every class and id starts with lgt3- (CSS: advanced.css); shared track classes
 * lgt1-node / lgt1-li / lgt1-side come from core.css, which every page of the track loads.
 * People, companies and figures are fictional examples. Laws are described as of 2026, in outline only.
 * General education, not legal advice. */
(function () {
  'use strict';
  var I = LL.item;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var f = function (s) { var g = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return g[+k + 1]; }); };
  var num = function (n) { return n.toLocaleString('en-US'); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h) { return '<div class="lgt1-li">' + h + '</div>'; };
  var fld = function (k, v, t) { return '<div class="field' + (t ? ' ' + t : '') + '"><i>' + k + '</i><b>' + v + '</b></div>'; };
  var moral = function (id, x, y, w, text) { return I(id, x, y, '<span>' + text + '</span>', { w: w, cls: 'moral lgt1-moral hidden' }); };
  var notes = function (name, pairs) {
    var keys = pairs.map(function (p) { return p[0]; });
    return {
      code: pairs.map(function (p) { return p[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var hit = keys.indexOf(arguments[k]);
          if (hit < 0) throw new Error('legaltech adv ' + name + ': note key not found: ' + arguments[k]);
          out.push(hit);
        }
        return out;
      }
    };
  };
  var paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.trim()) a.show(on.trim());
  };
  var mark = function (a, all, on, c) {
    var keep = {};
    on.forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.add(k, c); else a.rm(k, c); });
  };
  var side = function (a, id, title, items) { a.text(id, hd(title) + items.map(li).join('')); };
  var card = function (a, id, title, rows, t) { a.text(id, hd(title) + rows.join('')); tone(a, id, t); };

  var S = [];

  /* ======================= 1. E-discovery funnel ======================= */
  var ed = notes('ediscovery-funnel', [
    ['h1', '# eディスカバリー'],
    ['l1', '- 関連する電子証拠を探し出して提出する'],
    ['l2', '- 最初は訴訟ホールド：削除しない'],
    ['', ''],
    ['h2', '# データを絞り込む'],
    ['l3', '- カストディアンから収集'],
    ['l4', '- 重複とシステムファイルを除く'],
    ['l5', '- 日付とカストディアンで絞る'],
    ['l6', '- 合意した検索語を適用'],
    ['', ''],
    ['h3', '# レビュー'],
    ['l7', '- リニアレビュー：人がすべて読む'],
    ['l8', '- TAR：モデルが順位づけし、人が上位をレビュー'],
    ['l9', '- 再現率と適合率を確認'],
    ['', ''],
    ['h4', '# 提出'],
    ['l10', '- 秘匿特権文書は提出せず、記録する'],
    ['', ''],
    ['h5', '# まとめ'],
    ['l11', '- まず絞り、賢くレビューし、結果を証明する']
  ]);
  /* Kitsune Foods' US distribution dispute */
  var ED_CUST = 12;
  var ED = [['収集', 600000, 'gray'], ['重複除去後', 360000, 'blue'], ['日付＋カストディアン絞り込み', 180000, 'blue'],
    ['検索語ヒット', 60000, 'purple'], ['TAR でレビュー', 18000, 'amber'], ['提出', 6900, 'green']];
  var ED_RATE = 50, ED_COST = 8000;
  var ED_LIN_H = ED[3][1] / ED_RATE, ED_LIN_Y = ED_LIN_H * ED_COST;
  var ED_TAR_H = ED[4][1] / ED_RATE, ED_TAR_Y = ED_TAR_H * ED_COST;
  var ED_REL = 9000, ED_FOUND = 7200, ED_PRIV = 300;
  var ED_RECALL = Math.round(100 * ED_FOUND / ED_REL), ED_PREC = Math.round(100 * ED_FOUND / ED[4][1]);
  var ED_DEDUP = Math.round(100 * (ED[0][1] - ED[1][1]) / ED[0][1]);
  if (ED_LIN_H !== 1200 || ED_LIN_Y !== 9600000 || ED_TAR_H !== 360 || ED_TAR_Y !== 2880000 || ED_RECALL !== 80 || ED_PREC !== 40 ||
    ED_FOUND - ED_PRIV !== ED[5][1] || ED_DEDUP !== 40) throw new Error('ediscovery-funnel: data');
  var ED_SC = 250 / Math.sqrt(ED[0][1]);
  var ED_R = ids('lgt3-a-r', 6);
  var ED_ALL = ED_R.concat(['lgt3-a-card', 'lgt3-a-side', 'lgt3-a-moral']);
  var edRow = function (k) {
    var r = ED[k];
    return '<i style="width:' + Math.max(Math.round(Math.sqrt(r[1]) * ED_SC), 6) + 'px"></i><span>' + r[0] + '</span><b>' + num(r[1]) + '</b>';
  };
  var edRows = function (n) { return ED_R.slice(0, n).join(' '); };
  var mny = function (n) { return '¥' + (n / 1e6).toFixed(2).replace(/0$/, '') + 'M'; };
  S.push({
    level: 'adv', id: 'ediscovery-funnel', title: 'eディスカバリー：テラバイトから証拠へ', pillar: '紛争', file: 'ediscovery.md',
    tag: 'eディスカバリーは、絞り込み、検索語、<b>テクノロジー支援レビュー</b>を使って、<b>60万件の文書</b>を重要な数千件にまで減らします。',
    code: ed.code,
    html: ED.map(function (r, k) { return I('lgt3-a-r' + k, 20, 22 + k * 40, edRow(k), { w: 500, h: 34, cls: 'lgt3-frow ' + r[2] + ' hidden' }); }).join('') +
      I('lgt3-a-card', 20, 272, '', { w: 500, cls: 'card gray hidden' }) +
      I('lgt3-a-side', 540, 20, '', { w: 240, cls: 'card gray lgt1-side hidden' }) +
      moral('lgt3-a-moral', 0, 400, 800, 'まず絞り、賢くレビューし、結果を証明する'),
    steps: [
      { line: ed.at('h1', 'l1', 'l2'), say: f('米国の販売代理店がキツネ食品を訴えます。法務はまず {0} 人のカストディアンに<b>訴訟ホールド</b>を送ります：証拠になりうるものはすべて残すように、と。', ED_CUST), run: function (a) {
        card(a, 'lgt3-a-card', '訴訟ホールド通知', [fld('カストディアン', f('{0} 人', ED_CUST)), fld('対象', 'メール · チャット · 共有ドライブ · ノート PC'), fld('ルール', '削除・編集しない', 'red')], 'red');
        side(a, 'lgt3-a-side', '最初にやる理由', ['紛争が始まった後に証拠を消すと、裁判所から制裁を受けることがあります。', 'この人たちの自動削除ルールは止めます。', '日本の民事訴訟には米国型のディスカバリーはなく、日本企業が出会うのは主に米国の訴訟です。']);
        paint(a, ED_ALL, 'lgt3-a-card lgt3-a-side');
      }, wait: 4400 },
      { line: ed.at('h2', 'l3'), say: f('<b>収集</b>：{0} 人のカストディアンのメールボックス、チャット、ドライブのコピーは<b>{1} 件</b>になります。', ED_CUST, num(ED[0][1])), run: function (a) {
        side(a, 'lgt3-a-side', '収集', ['フォレンジック・コピーは日付や作成者をそのまま保ちます。', '各データには<b>証拠保全の記録</b>（誰が、いつ取得したか）が残ります。', 'とても読みきれない量：ここから絞り込みが始まります。']);
        paint(a, ED_ALL, edRows(1) + ' lgt3-a-side');
      }, wait: 3800 },
      { line: ed.at('l4'), say: f('<b>処理</b>で重複（5 つの受信箱にある同じメール）とシステムファイルを除きます：残り {0} 件、{1}% 減。', num(ED[1][1]), ED_DEDUP), run: function (a) {
        side(a, 'lgt3-a-side', '処理', ['完全な重複はファイルのハッシュ値で見つけます。', 'ほぼ同じ文書やメールのスレッドはまとめます。', '検索できるようにテキストを抽出します。']);
        paint(a, ED_ALL, edRows(2) + ' lgt3-a-side');
      }, wait: 3800 },
      { line: ed.at('l5'), say: f('重要なのは契約期間と主要人物だけ：<b>日付とカストディアンの絞り込み</b>で {0} 件が残ります。', num(ED[2][1])), run: function (a) {
        side(a, 'lgt3-a-side', '絞り込み', ['日付の範囲は相手方と合意します。', '使った絞り込みはすべて記録します。', '相手方が後で異議を唱えることがあります。']);
        paint(a, ED_ALL, edRows(3) + ' lgt3-a-side');
      }, wait: 3600 },
      { line: ed.at('l6'), say: f('相手方と合意した<b>検索語</b>（商品名、販売代理店名、「解約」）で {0} 件がヒットします。', num(ED[3][1])), run: function (a) {
        side(a, 'lgt3-a-side', '検索語', ['合意の前にサンプルで検索語を試します。', '広すぎると数百万件、狭すぎると証拠を見落とします。', '日本語の文書には専用の検索語と分かち書きが必要です。']);
        paint(a, ED_ALL, edRows(4) + ' lgt3-a-side');
      }, wait: 3800 },
      { line: ed.at('h3', 'l7'), say: f('<b>リニアレビュー</b>：レビュアーが {0} 件すべてを 1 時間 {1} 件のペースで読みます。{2} 時間、約 <b>{3}</b> です。', num(ED[3][1]), ED_RATE, num(ED_LIN_H), mny(ED_LIN_Y)), run: function (a) {
        card(a, 'lgt3-a-card', 'リニアレビュー', [fld(f('{0} 件 ÷ 1 時間 {1} 件', num(ED[3][1]), ED_RATE), f('{0} h', num(ED_LIN_H))), fld(f('× レビュアー 1 時間 ¥{0}', num(ED_COST)), mny(ED_LIN_Y), 'red')], 'red');
        side(a, 'lgt3-a-side', 'レビューが最大のコスト', ['通常、eディスカバリー費用の最大の部分です。', '疲れたレビュアーはミスもします。']);
        paint(a, ED_ALL, edRows(4) + ' lgt3-a-card lgt3-a-side');
      }, wait: 4200 },
      { line: ed.at('l8'), say: f('<b>TAR</b>：弁護士がサンプルを判定し、モデルが残りを関連の高い順に並べ、人は上位 <b>{0}</b> 件だけをレビューします：{1} 時間、約 {2}。', num(ED[4][1]), ED_TAR_H, mny(ED_TAR_Y)), run: function (a) {
        card(a, 'lgt3-a-card', 'テクノロジー支援レビュー（TAR）', [fld('リニアレビュー', mny(ED_LIN_Y)), fld(f('TAR：{0} 件、{1} 時間', num(ED[4][1]), ED_TAR_H), mny(ED_TAR_Y), 'green')], 'amber');
        side(a, 'lgt3-a-side', 'TAR のしくみ', ['レビュアーが文書を関連・非関連に判定します。', 'モデルは学習しながら並べ直します。', '新しい関連文書が出なくなったらレビューを止めます。']);
        paint(a, ED_ALL, edRows(5) + ' lgt3-a-card lgt3-a-side');
      }, wait: 4400 },
      { line: ed.at('l9'), say: f('証明する：無作為サンプルから関連文書は {0} 件と推定され、レビューで {1} 件見つかりました。<b>再現率 {2}%</b>、適合率 {3}%。', num(ED_REL), num(ED_FOUND), ED_RECALL, ED_PREC), run: function (a) {
        card(a, 'lgt3-a-card', '検証', [fld('再現率 ＝ 発見数 ÷ 関連文書の総数', f('{0} ÷ {1} = {2}%', num(ED_FOUND), num(ED_REL), ED_RECALL), 'green'), fld('適合率 ＝ 関連 ÷ レビュー件数', f('{0} ÷ {1} = {2}%', num(ED_FOUND), num(ED[4][1]), ED_PREC))], 'green');
        side(a, 'lgt3-a-side', '再現率が重要な理由', ['裁判所が気にするのは、方法より十分に見つけたかどうかです。', '適合率が低くても、かかるのはレビュー時間だけです。', '方法を記録し、説明できるようにします。']);
        paint(a, ED_ALL, edRows(5) + ' lgt3-a-card lgt3-a-side');
      }, wait: 4400 },
      { line: ed.at('h4', 'l10'), say: f('<b>秘匿特権レビュー</b>で弁護士と依頼者の間の文書 {0} 件を提出から外し、秘匿特権ログに記載します。<b>{1}</b> 件を提出します。', ED_PRIV, num(ED[5][1])), run: function (a) {
        card(a, 'lgt3-a-card', '提出', [fld('見つかった関連文書', num(ED_FOUND)), fld('秘匿特権で不提出（記録済み）', ED_PRIV, 'purple'), fld('相手方へ提出', num(ED[5][1]), 'green')], 'purple');
        side(a, 'lgt3-a-side', '秘匿特権', ['秘匿特権のある文書を誤って送ると、保護を失うことがあります。', '相手方と「クローバック」（誤送付の返還）ルールを合意します。', '文書ごとに提出番号を付けます。']);
        paint(a, ED_ALL, edRows(6) + ' lgt3-a-card lgt3-a-side');
      }, wait: 4200 },
      { line: ed.at('h5', 'l11'), say: f('{0} 件から {1} 件へ：データを<b>絞り</b>、TAR で<b>賢くレビュー</b>し、再現率で結果を<b>証明</b>します。', num(ED[0][1]), num(ED[5][1])), run: function (a) {
        side(a, 'lgt3-a-side', '覚えておこう', ['ホールド → 収集 → 処理 → 絞り込み → 検索 → レビュー → 提出。', 'ここでは TAR でレビュー費用が 70% 減りました。', '説明すべき数字は再現率です。']);
        paint(a, ED_ALL, edRows(6) + ' lgt3-a-side lgt3-a-moral');
      }, wait: 4200 }
    ]
  });
  if (Math.round(100 * (ED_LIN_Y - ED_TAR_Y) / ED_LIN_Y) !== 70) throw new Error('ediscovery-funnel: saving');

  /* ======================= 2. AI contract review ======================= */
  var ai = notes('ai-contract-review', [
    ['h1', '# AI 契約書レビュー'],
    ['l1', '- プレイブックがルールブック'],
    ['', ''],
    ['h2', '# しくみ'],
    ['l2', '- 契約書を条項に分ける'],
    ['l3', '- 各条項をプレイブックと照合する'],
    ['l4', '- 逸脱を指摘し、代替文言を提案する'],
    ['', ''],
    ['h3', '# 十分に使えるか'],
    ['l5', '- 正解がわかっている条項でテスト'],
    ['l6', '- 再現率：拾えた問題、適合率：本物だった指摘'],
    ['', ''],
    ['h4', '# 統制'],
    ['l7', '- すべての回答に弁護士が責任を持つ'],
    ['l8', '- 機密データ、出典の明示、再テスト'],
    ['', ''],
    ['h5', '# まとめ'],
    ['l9', '- AI が一次チェック、判断は弁護士']
  ]);
  /* an incoming NDA from Tsuru Robotics: [clause, finding 0 ok | 1 fallback | 2 red line | 3 not in playbook] */
  var AI_CL = [['秘密情報の定義', 0], ['期間：5 年', 0], ['責任：無制限', 2], ['準拠法：シンガポール', 1], ['残留知識条項', 3]];
  var AI_T = ['green', 'amber', 'red', 'purple'];
  var AI_TXT = ['プレイブックどおり', '代替案', '譲れない一線', 'プレイブックにない'];
  /* test set */
  var AI_SET = 400, AI_TP = 45, AI_FP = 15, AI_FN = 5;
  var AI_TN = AI_SET - AI_TP - AI_FP - AI_FN;
  var AI_REC = Math.round(100 * AI_TP / (AI_TP + AI_FN)), AI_PRE = Math.round(100 * AI_TP / (AI_TP + AI_FP));
  var AI_N = 200, AI_MAN = 60, AI_WITH = 20, AI_SAVE_H = Math.round(AI_N * (AI_MAN - AI_WITH) / 60);
  if (AI_TN !== 335 || AI_REC !== 90 || AI_PRE !== 75 || AI_SAVE_H !== 133) throw new Error('ai-contract-review: data');
  var AI_C = ids('lgt3-b-c', 5);
  var AI_ALL = ['lgt3-b-play', 'lgt3-b-doc'].concat(AI_C, ['lgt3-b-card', 'lgt3-b-cm', 'lgt3-b-side', 'lgt3-b-moral']);
  /* paint clause k's status: -1 grey (not checked) */
  var aiClause = function (a, k, st) {
    a.text('lgt3-b-c' + k, '<span>' + AI_CL[k][0] + '</span>' + (st < 0 ? '' : '<em>' + AI_TXT[st] + '</em>'));
    tone(a, 'lgt3-b-c' + k, st < 0 ? 'gray' : AI_T[st]);
  };
  /* mode 0 = unchecked, 1 = only ok clauses checked, 2 = all checked */
  var aiDoc = function (a, mode) {
    AI_CL.forEach(function (c, k) { aiClause(a, k, mode === 0 ? -1 : mode === 1 ? (c[1] === 0 ? 0 : -1) : c[1]); });
  };
  var AI_DOC = 'lgt3-b-doc ' + AI_C.join(' ');
  var cm = function (k, v, t) { return '<div class="lgt3-cm ' + t + '"><small>' + k + '</small><b>' + v + '</b></div>'; };
  S.push({
    level: 'adv', id: 'ai-contract-review', title: 'プレイブックを使った AI 契約書レビュー', pillar: 'AI', file: 'ai-review.md',
    tag: 'AI レビューは各条項をチームの<b>プレイブック</b>と照らし合わせます。信頼できるのは<b>テスト</b>を経て、弁護士が結果に責任を持つときだけです。',
    code: ai.code,
    html:
      I('lgt3-b-play', 20, 20, hd('プレイブック · NDA（抜粋）') +
        fld('責任', '上限 ＝ 12 か月分の報酬 · <u>無制限は不可</u>') + fld('準拠法', '日本 · 代替案：シンガポール') + fld('期間', '2〜5 年'), { w: 500, cls: 'card purple hidden' }) +
      I('lgt3-b-doc', 20, 150, hd('受け取った NDA · ツル・ロボティクス'), { w: 500, h: 226, cls: 'card gray hidden' }) +
      AI_CL.map(function (c, k) { return I('lgt3-b-c' + k, 32, 186 + k * 36, '', { w: 476, h: 30, cls: 'lgt3-cl gray hidden' }); }).join('') +
      I('lgt3-b-card', 20, 20, '', { w: 500, cls: 'card gray hidden' }) +
      I('lgt3-b-cm', 20, 128, '<div class="lgt3-cmg">' + cm('指摘あり・本当の問題（TP）', AI_TP, 'green') + cm('指摘あり・問題なし（FP）', AI_FP, 'amber') +
        cm('見逃した問題（FN）', AI_FN, 'red') + cm('正しく通過（TN）', AI_TN, 'gray') + '</div>', { w: 500, cls: 'lgt3-cmw hidden' }) +
      I('lgt3-b-side', 540, 20, '', { w: 240, cls: 'card gray lgt1-side hidden' }) +
      moral('lgt3-b-moral', 0, 400, 800, 'AI が一次チェック、判断は弁護士'),
    steps: [
      { line: ai.at('h1', 'l1'), say: 'AI の前に、チームは<b>プレイブック</b>を書きます：条項ごとに望ましい立場、代替案、譲れない一線を決めます。', run: function (a) {
        side(a, 'lgt3-b-side', 'プレイブック', ['経験のある弁護士が書きます。', 'AI の質はこのルール次第です。', 'これがないと、ツールは推測するしかありません。']);
        paint(a, AI_ALL, 'lgt3-b-play lgt3-b-side');
      }, wait: 3800 },
      { line: ai.at('h2', 'l2'), say: f('<b>ツル・ロボティクス</b>から NDA が届きます。ツールはそれを <b>{0} 条項</b>に分け、種類ごとにラベルを付けます。', AI_CL.length), run: function (a) {
        aiDoc(a, 0);
        side(a, 'lgt3-b-side', 'ステップ 1：分けてラベル付け', ['見出し、番号、文言で各条項を見分けます。', '日英併記の契約書は両方の言語で読む必要があります。', 'ラベルを付けられない条項は、それ自体が警告です。']);
        paint(a, AI_ALL, 'lgt3-b-play ' + AI_DOC + ' lgt3-b-side');
      }, wait: 3800 },
      { line: ai.at('l3'), say: '各条項をプレイブックと比べます。定義と 5 年の期間は<b>一致</b>：緑です。', run: function (a) {
        aiDoc(a, 1);
        side(a, 'lgt3-b-side', 'ステップ 2：比較', ['言葉が違っても意味が同じなら一致とみなします。', '標準的な NDA の条項の多くは通過します。']);
        paint(a, AI_ALL, 'lgt3-b-play ' + AI_DOC + ' lgt3-b-side');
      }, wait: 3600 },
      { line: ai.at('l4'), say: '指摘は 3 つ：<b>無制限の責任</b>は譲れない一線に抵触、シンガポール法は許される代替案、残留知識条項は<b>プレイブックにありません</b>。', run: function (a) {
        aiDoc(a, 2); a.flash('lgt3-b-c2');
        side(a, 'lgt3-b-side', 'ステップ 3：指摘', ['譲れない一線：修正するか上申する。', '代替案：受け入れ可、記録しておく。', '未知の条項：弁護士が必ず読む。']);
        paint(a, AI_ALL, 'lgt3-b-play ' + AI_DOC + ' lgt3-b-side');
      }, wait: 4200 },
      { line: ai.at('l4'), say: '譲れない一線について、ツールはプレイブックの文言を提案し、弁護士が確かめられるよう<b>出典を示します</b>。', run: function (a) {
        aiDoc(a, 2);
        card(a, 'lgt3-b-card', '修正提案 · 責任', [li('<s>責任：無制限</s> → 「各当事者の責任の総額は、請求前 12 か月間に支払われた報酬額を上限とする。」'), fld('出典', 'NDA プレイブック、責任条項')], 'red');
        side(a, 'lgt3-b-side', '根拠のある提案', ['文言は承認済みの文案から取り、作り出しません。', '出典のない提案は使いません。']);
        paint(a, AI_ALL, 'lgt3-b-card ' + AI_DOC + ' lgt3-b-side');
      }, wait: 4200 },
      { line: ai.at('h3', 'l5'), say: f('十分に使えるか？チームは正解のわかっている <b>{0} 条項</b>でテストします：本当の問題を {1} 件発見、誤検知 {2} 件、<b>見逃し {3} 件</b>。', AI_SET, AI_TP, AI_FP, AI_FN), run: function (a) {
        card(a, 'lgt3-b-card', f('テストセット · 弁護士が先に確認した {0} 条項', AI_SET), [fld('セット内の本当の問題', AI_TP + AI_FN), fld('ツールが出した指摘', AI_TP + AI_FP)], 'blue');
        side(a, 'lgt3-b-side', 'テストセットを作る', ['自社の過去の契約書を使います。', '日本語、英語、日英併記を含めます。', '正解は先に弁護士の間で合意します。']);
        paint(a, AI_ALL, 'lgt3-b-card lgt3-b-cm lgt3-b-side');
      }, wait: 4400 },
      { line: ai.at('l6'), say: f('<b>再現率 {0}%</b>：本当の問題 {1} 件のうち {2} 件を発見。<b>適合率 {3}%</b>：指摘 {4} 件のうち {2} 件が本物。', AI_REC, AI_TP + AI_FN, AI_TP, AI_PRE, AI_TP + AI_FP), run: function (a) {
        card(a, 'lgt3-b-card', '2 つの数字', [fld('再現率 ＝ TP ÷ (TP + FN)', f('{0} ÷ {1} = {2}%', AI_TP, AI_TP + AI_FN, AI_REC), 'green'), fld('適合率 ＝ TP ÷ (TP + FP)', f('{0} ÷ {1} = {2}%', AI_TP, AI_TP + AI_FP, AI_PRE), 'amber')], 'blue');
        side(a, 'lgt3-b-side', 'どちらが大事？', ['誤検知のコストは弁護士の 1 分です。', f('見逃しは訴訟につながりえます：本当のリスクは見逃し {0} 件です。', AI_FN), '再現率を高めに調整します。']);
        paint(a, AI_ALL, 'lgt3-b-card lgt3-b-cm lgt3-b-side');
      }, wait: 4400 },
      { line: ai.at('h4', 'l7'), say: 'だから弁護士がすべての指摘を確認し、ツールの結果にかかわらず<b>必読リスト</b>（責任、知的財産、準拠法）を必ず読みます。', run: function (a) {
        card(a, 'lgt3-b-card', '人が判断に関わる', [li('ツールが相手方に何かを送ることはありません。'), li('必読条項は、指摘の有無にかかわらず全文を読みます。'), li('承認にはすべてレビューした弁護士の名前が残ります。')], 'green');
        side(a, 'lgt3-b-side', '理由', [f('再現率 {0}% なら見逃しもあります。', AI_REC), '「指摘なし」は決して「読まなくてよい」ではありません。', '責任は人に残ります。']);
        paint(a, AI_ALL, 'lgt3-b-card ' + AI_DOC + ' lgt3-b-side');
      }, wait: 4200 },
      { line: ai.at('l8'), say: 'さらに 3 つの統制：契約データの<b>機密</b>を守る、<b>出典のある</b>提案だけを使う、新しいモデルのバージョンごとに<b>再テスト</b>する。', run: function (a) {
        card(a, 'lgt3-b-card', '統制', [fld('機密保持', '自社データで学習しない · データの保管場所を合意'), fld('根拠づけ', '提案はプレイブックからのみ、出典付き'), fld('バージョン管理', 'モデル更新のたびに同じテストセット')], 'purple');
        side(a, 'lgt3-b-side', 'ベンダーに聞くこと', ['データはどこに、どれだけの期間保存されるか？', 'モデルの学習に使われるか？', 'このバージョンで何が変わり、どうテストしたか？']);
        paint(a, AI_ALL, 'lgt3-b-card lgt3-b-side');
      }, wait: 4200 },
      { line: ai.at('h5', 'l9'), say: f('AI の一次チェックで、NDA 1 件は {1} 分から {0} 分に：四半期 {3} 件の NDA で約 <b>{2} 時間</b>の節約です。', AI_WITH, AI_MAN, AI_SAVE_H, AI_N), run: function (a) {
        aiDoc(a, 2);
        card(a, 'lgt3-b-card', '効果', [fld(f('NDA {0} 件 × ({1} − {2}) 分', AI_N, AI_MAN, AI_WITH), f('四半期で約 {0} 時間', AI_SAVE_H), 'green'), fld('使い道', '指摘された条項と、より難しい契約書')], 'green');
        side(a, 'lgt3-b-side', '覚えておこう', ['まずプレイブック、ツールはその次。', '再現率は自社の契約書で測ります。', 'すべての回答に弁護士が責任を持ちます。']);
        paint(a, AI_ALL, 'lgt3-b-card ' + AI_DOC + ' lgt3-b-side lgt3-b-moral');
      }, wait: 4400 }
    ]
  });

  /* ======================= 3. Rules and risks ======================= */
  var rr = notes('legal-rules-risks', [
    ['h1', '# 日本の LegalTech をめぐるルール（2026年時点）'],
    ['l1', '- 一般的な学習用であり、法的助言ではありません'],
    ['', ''],
    ['h2', '# 法律事務を扱えるのは誰か'],
    ['l2', '- 弁護士法72条'],
    ['h3', '# 機密保持'],
    ['l3', '- クラウドや AI ツールの中の依頼者の秘密'],
    ['h4', '# 個人データ'],
    ['l4', '- 個人情報保護法（APPI）'],
    ['h5', '# 電子署名と印紙税'],
    ['l5', '- 電子署名法'],
    ['h6', '# 記録の保存'],
    ['l6', '- 税法と電子帳簿保存のルール'],
    ['', ''],
    ['h7', '# リスク登録簿'],
    ['l7', '- スコア ＝ 発生可能性 × 影響度'],
    ['l8', '- 統制でスコアを下げる'],
    ['', ''],
    ['h8', '# まとめ'],
    ['l9', '- ルールを組み込み、毎年見直す']
  ]);
  var RR_RULE = [['法律事務の担い手', 'purple'], ['機密保持', 'blue'], ['個人データ', 'amber'], ['電子署名', 'green'], ['記録保存', 'gray']];
  /* [risk, likelihood, impact, likelihood after controls, impact after, control] */
  var RR = [
    ['AI ツールから顧客データが漏れる', 3, 5, 1, 5, 'ベンダー契約、暗号化、自社データで学習しない'],
    ['AI が重要な条項を見逃す', 4, 4, 2, 4, '必読リスト、再現率のテスト'],
    ['サービスが法的意見を出す（72条）', 2, 5, 1, 5, '弁護士のレビュー、慎重なサービス設計'],
    ['電子署名の証拠が失われる', 2, 3, 1, 3, '監査証跡をファイルと一緒に保存'],
    ['更新期限を逃す', 3, 3, 1, 3, '担当者付きのリポジトリ通知']
  ];
  var RR_B = RR.map(function (r) { return r[1] * r[2]; }), RR_A = RR.map(function (r) { return r[3] * r[4]; });
  var RR_BT = sum(RR_B), RR_AT = sum(RR_A);
  if (RR_BT !== 56 || RR_AT !== 24 || RR_B.join() !== '15,16,10,6,9') throw new Error('legal-rules-risks: data');
  var RR_N = ids('lgt3-c-n', 5), RR_D = ids('lgt3-c-d', 5);
  var RR_ALL = RR_N.concat(RR_D, ['lgt3-c-det', 'lgt3-c-grid', 'lgt3-c-list', 'lgt3-c-side', 'lgt3-c-moral']);
  var GX = 44, GY = 34, CELL = 44;
  var heat = function (s) { return s >= 15 ? 'red' : s >= 8 ? 'amber' : 'green'; };
  var gridHtml = function () {
    var out = '';
    for (var imp = 5; imp >= 1; imp--) for (var lik = 1; lik <= 5; lik++) out += '<i class="' + heat(lik * imp) + '"></i>';
    return '<div class="lgt3-grid">' + out + '</div><span class="lgt3-ax lgt3-axx">' + '発生可能性 →' + '</span><span class="lgt3-ax lgt3-axy">' + '影響度 ↑' + '</span>';
  };
  /* dot position for risk k: cell from (likelihood, impact); a second dot in the same cell sits to the right */
  var dotXY = function (after) {
    var seen = {};
    return RR.map(function (r, k) {
      var l = after ? r[3] : r[1], m = after ? r[4] : r[2], key = l + '-' + m;
      var n = seen[key] || 0; seen[key] = n + 1;
      return [GX + (l - 1) * CELL + 2 + n * 21, GY + (5 - m) * CELL + 11];
    });
  };
  var RR_XYB = dotXY(false), RR_XYA = dotXY(true);
  var rrDots = function (a, after) { (after ? RR_XYA : RR_XYB).forEach(function (p, k) { a.move('lgt3-c-d' + k, p[0], p[1]); }); };
  var rrList = function (a, after) {
    a.text('lgt3-c-list', hd(after ? f('統制後 · 合計 {0}', RR_AT) : f('リスクスコア · 合計 {0}', RR_BT)) + RR.map(function (r, k) {
      var s = after ? RR_A[k] : RR_B[k];
      return '<div class="lgt3-rk ' + heat(s) + '"><em>' + (k + 1) + '</em><span>' + r[0] + '</span><b>' + s + '</b></div>';
    }).join(''));
  };
  var rrRule = function (a, k, title, rows) {
    mark(a, RR_N, k < 0 ? [] : ['lgt3-c-n' + k], 'lgt1-on');
    mark(a, RR_N, k < 0 ? [] : RR_N.filter(function (n, j) { return j !== k; }), 'lgt1-dim');
    card(a, 'lgt3-c-det', title, rows, k < 0 ? 'gray' : RR_RULE[k][1]);
  };
  var RR_TOP = RR_N.join(' ') + ' lgt3-c-det lgt3-c-side';
  S.push({
    level: 'adv', id: 'legal-rules-risks', title: 'LegalTech をめぐるルールとリスク', pillar: '規制', file: 'rules-risks.md',
    tag: '日本のあらゆる LegalTech 製品は 5 つのルール領域の影響を受けます。<b>リスク登録簿</b>はそれを確認できる統制に変えます。',
    code: rr.code,
    html: RR_RULE.map(function (r, k) { return I('lgt3-c-n' + k, 20 + k * 101, 20, '<b>' + r[0] + '</b>', { w: 95, h: 54, cls: 'lgt1-node ' + r[1] + ' hidden' }); }).join('') +
      I('lgt3-c-det', 20, 92, '', { w: 500, cls: 'card gray hidden' }) +
      I('lgt3-c-grid', 0, 0, gridHtml(), { w: 270, h: 290, cls: 'lgt3-gridw hidden' }) +
      RR.map(function (r, k) { return I('lgt3-c-d' + k, RR_XYB[k][0], RR_XYB[k][1], String(k + 1), { w: 20, h: 20, cls: 'lgt3-dot hidden' }); }).join('') +
      I('lgt3-c-list', 280, 30, '', { w: 240, cls: 'card gray hidden' }) +
      I('lgt3-c-side', 540, 20, '', { w: 240, cls: 'card gray lgt1-side hidden' }) +
      moral('lgt3-c-moral', 0, 400, 800, 'ルールを組み込み、毎年見直す'),
    steps: [
      { line: rr.at('h1', 'l1'), say: '日本の LegalTech を形づくる 5 つのルール領域：<b>法律事務の担い手</b>、機密保持、個人データ、電子署名、記録保存です。', run: function (a) {
        rrRule(a, -1, '法的助言ではなく、地図として読んでください', [li('法律は変わります：最新の条文と公式の指針を確認しましょう。'), li('ここでは条文そのものではなく、構造を説明します。'), li('各領域が設計ルールとリスクになります。')]);
        side(a, 'lgt3-c-side', '作り手が気にする理由', ['ルールに反するツールは、どれほど優れていても売れません。', '買い手の法務部は 1 つずつ質問してきます。']);
        paint(a, RR_ALL, RR_TOP);
      }, wait: 4000 },
      { line: rr.at('h2', 'l2'), say: '弁護士法<b>72条</b>は、弁護士でない者が報酬を得る目的で業として法律事務を扱うことを禁じています。AI サービスはこれを踏まえて設計する必要があります。', run: function (a) {
        rrRule(a, 0, '法律事務を扱えるのは誰か', [li('72条は、他人のための有償の法律事務について、弁護士の独占を守っています。'), li('2023年、法務省は AI 契約書レビューサービスとの関係についてガイドラインを公表しました。'), li('よくある設計：ツールは顧客企業の法務担当者を支援し、判断はその担当者か弁護士が行います。')]);
        side(a, 'lgt3-c-side', '作り手が考えること', ['利用者は企業の法務部か、一般の人か？', '出力が個別の案件への法的意見のように読めないか？', '公開前に弁護士の見解をもらいます。']);
        paint(a, RR_ALL, RR_TOP);
      }, wait: 4400 },
      { line: rr.at('h3', 'l3'), say: '<b>機密保持</b>：弁護士は依頼者に厳しい守秘義務を負い、契約書には営業秘密が含まれます。クラウドや AI のベンダーもその約束を守る必要があります。', run: function (a) {
        rrRule(a, 1, '機密保持と秘匿特権', [li('ベンダーとの契約条件：機密保持、データの保管場所、削除。'), li('同意なしに顧客の文書を共有モデルの学習に使わない。'), li('暗号化、案件単位のアクセス、監査ログ。')]);
        side(a, 'lgt3-c-side', 'よくある質問', ['「当社のデータはモデルの学習に使われますか？」', '明確な書面の回答を用意しておきます。']);
        paint(a, RR_ALL, RR_TOP);
      }, wait: 4200 },
      { line: rr.at('h4', 'l4'), say: '契約書や eディスカバリーのデータには名前やメールアドレスがたくさん含まれます。日本の<b>個人情報保護法</b>は、個人データの利用、安全管理、移転のルールを定めています。', run: function (a) {
        rrRule(a, 2, '個人データ（個人情報保護法）', [li('利用目的を示し、その目的にだけ使います。'), li('安全管理措置と、データを扱う委託先の監督。'), li('第三者への提供や外国への移転には追加のルールがあります。')]);
        side(a, 'lgt3-c-side', '実務では', ['AI ベンダーがどの国でデータを処理するかを把握します。', '米国訴訟の eディスカバリーでは日本のデータを国外に出すことが多いので、計画が必要です。']);
        paint(a, RR_ALL, RR_TOP);
      }, wait: 4200 },
      { line: rr.at('h5', 'l5'), say: '<b>電子署名法</b>により、要件を満たす電子署名は印鑑と同じように文書の真正さを裏づけます。紙の契約書には<b>印紙税</b>がかかり、電子契約にはかかりません。', run: function (a) {
        rrRule(a, 3, '電子署名と印紙税', [li('同法では、要件を満たす電子署名があれば、文書が真正に成立したものと推定されます。'), li('2020年の政府の Q&A は、クラウド型の署名サービスがどんな場合に要件を満たすかを説明しました。'), li('印紙税は一定の紙の文書にかかり、電子契約は課税されません。')]);
        side(a, 'lgt3-c-side', '売れる理由', ['印紙税の削減はわかりやすい投資効果です。', '監査証跡を残す：それが証拠です。']);
        paint(a, RR_ALL, RR_TOP);
      }, wait: 4400 },
      { line: rr.at('h6', 'l6'), say: '<b>記録保存</b>：税法上、契約書は何年も保存が必要で、電子で結んだ契約は検索できる電子データとして保存しなければなりません。', run: function (a) {
        rrRule(a, 4, '記録の保存', [li('税法が求める期間、契約書を保存します。'), li('電子帳簿保存法：電子契約はデータのまま、検索と真実性の要件を満たして保存します。'), li('電子契約を印刷して紙で保管するだけでは不十分です。')]);
        side(a, 'lgt3-c-side', '設計ルール', ['日付、金額、取引先で検索できること。', '気づかれない改ざんからファイルを守ること。']);
        paint(a, RR_ALL, RR_TOP);
      }, wait: 4200 },
      { line: rr.at('h7', 'l7'), say: f('<b>リスク登録簿</b>は各リスクを発生可能性 × 影響度（それぞれ 1〜5）で採点します。上位 2 つは AI の見逃し（{0}）とデータ漏えい（{1}）です。', RR_B[1], RR_B[0]), run: function (a) {
        rrList(a, false); rrDots(a, false);
        side(a, 'lgt3-c-side', '採点', ['15 以上：赤、すぐ対応。', '8〜14：黄、統制を計画。', '8 未満：緑、監視。']);
        paint(a, RR_ALL, 'lgt3-c-grid ' + RR_D.join(' ') + ' lgt3-c-list lgt3-c-side');
      }, wait: 4400 },
      { line: rr.at('l8'), say: f('統制が主に下げるのは<b>発生可能性</b>で、漏えいの影響度は高いままです。合計は {0} から <b>{1}</b> に下がります。', RR_BT, RR_AT), run: function (a) {
        rrList(a, true); rrDots(a, true);
        side(a, 'lgt3-c-side', '統制', RR.slice(0, 3).map(function (r, k) { return '<b>' + (k + 1) + '</b> · ' + r[5]; }));
        paint(a, RR_ALL, 'lgt3-c-grid ' + RR_D.join(' ') + ' lgt3-c-list lgt3-c-side');
      }, wait: 4400 },
      { line: rr.at('h8', 'l9'), say: '<b>ルールを設計に組み込み</b>、登録簿を生きたものに保ち、法律や指針の変化に合わせて毎年見直します。', run: function (a) {
        rrList(a, true); rrDots(a, true);
        side(a, 'lgt3-c-side', '覚えておこう', ['72条、機密保持、個人情報保護法、電子署名、記録保存。', '採点し、統制し、再採点する。', 'ルールのまとめには必ず「時点」を書きます。']);
        paint(a, RR_ALL, 'lgt3-c-grid ' + RR_D.join(' ') + ' lgt3-c-list lgt3-c-side lgt3-c-moral');
      }, wait: 4200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ediscovery-funnel': {
      facts: [
        ['訴訟ホールド', '紛争が予想された時点で、関係しうるデータをすべて保存させる指示'],
        ['カストディアン', 'メールボックス、チャット、ファイルに証拠がありうる人'],
        ['重複除去', '同一のコピーを除くこと。通常はハッシュ値で見つける'],
        ['TAR', 'テクノロジー支援レビュー：レビュアーの判定から、モデルが関連の高い順に文書を並べる'],
        ['再現率 / 適合率', '関連文書全体のうち見つけた割合 / レビューした文書のうち関連だった割合'],
        ['秘匿特権ログ', '秘匿特権を理由に提出しなかった文書の一覧と理由']
      ],
      pitfalls: [
        '訴訟ホールドが遅れ、自動削除ルールですでに証拠が消えている。',
        'サンプルで試さずに検索語を合意する。',
        '検証を記録せずに TAR を使い、結果を説明できない。'
      ],
      uses: [
        '米国の裁判所で訴えられた日本企業が文書提出を準備する。',
        '内部通報を受けた社内調査。',
        '競争法の事件で規制当局から文書を求められる。'
      ],
      interview: [
        { q: '証拠を見逃さずに eディスカバリーのレビュー費用を下げるには？', a: 'まず重複除去、日付とカストディアンの絞り込み、試した検索語でセットを小さくし、次に TAR で順位の高い文書を人がレビューし、最後に無作為サンプルで検証して再現率が十分だと示します。' },
        { q: '文書レビューで再現率が最も重要な数字なのはなぜ？', a: '求められているのは関連文書を見つけることです。適合率が低くてもかかるのはレビュー時間だけですが、再現率が低いと証拠を見落としたことになり、裁判で問題になりえます。' }
      ]
    },
    'ai-contract-review': {
      facts: [
        ['プレイブック', '条項ごとのチームのルール：望ましい立場、代替案、譲れない一線'],
        ['条項分類', '契約書の各部分に、責任や準拠法などの種類のラベルを付けること'],
        ['再現率', '拾えた本当の問題 ÷ 本当の問題の総数（TP ÷ (TP + FN)）'],
        ['適合率', '本当の問題 ÷ 出した指摘の総数（TP ÷ (TP + FP)）'],
        ['根拠づけ', '承認済みの情報源だけから提案し、その出典を示すこと']
      ],
      pitfalls: [
        'プレイブックを書く前にツールを買い、照合する基準がない。',
        '自社の契約書（日英併記を含む）ではなく、ベンダーのデモ用契約書でテストする。',
        '「指摘なし」を理由に高リスク条項を読まなくなる（自動化バイアス）。'
      ],
      uses: [
        '受け取った NDA や標準的な仕入先契約の一次レビュー。',
        '古い契約書の束から、支配権変更などの条項を探す。',
        '指摘とプレイブックを並べて、若手弁護士を育てる。'
      ],
      interview: [
        { q: 'ベンダーが「AI の精度は 95%」と言います。何を聞きますか？', a: '何に対する精度か？自社の契約書（日本語や日英併記を含む）のテストセットでの再現率と適合率、データの扱い、学習に使われるか、新しいモデルのバージョンごとにどう再テストするかを聞きます。' },
        { q: 'AI が契約書をレビューするとき、弁護士の責任をどう保ちますか？', a: 'ツールは提案するだけで、承認するのは名前のある弁護士です。高リスク条項は必ず全文を読み、提案にはプレイブックの出典を求め、見逃しはプロセスで直すべき発見として扱います。' }
      ]
    },
    'legal-rules-risks': {
      facts: [
        ['弁護士法72条', '弁護士でない者が、報酬を得る目的で業として他人の法律事務を扱うことを禁じる'],
        ['個人情報保護法（APPI）', '個人情報の保護に関する法律：利用目的、安全管理、第三者提供と外国への移転のルール'],
        ['電子署名法', '要件を満たす電子署名に、真正に成立したとの推定を与える'],
        ['印紙税', '一定の紙の文書にかかる税。電子契約は課税されない'],
        ['電子帳簿保存法', '電子契約を含む税務上の記録を電子データで保存するルール'],
        ['リスク登録簿', '発生可能性、影響度、担当者、統制を記したリスクの一覧']
      ],
      pitfalls: [
        '72条を確認せずに、一般向けの AI サービスを始める。',
        '電子契約を印刷して保管し、電子の原本を消す。',
        '一度採点しただけで、法律、指針、製品が変わっても更新しない。'
      ],
      uses: [
        'LegalTech 製品を買う日本企業からのセキュリティ・コンプライアンス質問票。',
        'AI レビューサービスのデータ保存の設計。',
        '法務部のツールの年次リスクレビュー。'
      ],
      interview: [
        { q: 'AI 契約書レビューサービスを始める前に、日本のどのルールを確認しますか？', a: '弁護士法72条と、AI 契約書レビューに関する2023年の法務省ガイドライン、守秘義務、個人データと外国移転に関する個人情報保護法、署名と保存の機能については電子署名法と記録保存のルールです。そのうえで弁護士のレビューを受けます。' },
        { q: '統制は発生可能性を下げても、影響度を下げないことが多いのはなぜ？', a: '暗号化やテストのような統制は悪い出来事を起きにくくしますが、それでも起きれば顧客データの漏えいは同じように深刻です。影響度が下がるのは、たとえば保有するデータを減らして、失うものを小さくしたときだけです。' }
      ]
    }
  });
})();
