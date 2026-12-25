/* Banking track: Real world lessons (level 'pro').
 * Japan's banking landscape, a client case (modernising a mainframe core) and a payday incident.
 * Same conventions as core.js: notes lines found by key, every step paints its full end state, numbers from
 * fixed data with checks that throw, sentences with numbers built with f('text {0}', value).
 * Japan facts are structural and as of 2026; market figures marked illustrative are invented.
 * People, companies and figures are fictional examples. General education, not legal or financial advice.
 * CSS: kit classes bnk- in core.css; this level's ids and classes bnp- in realworld.css. */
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
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (html, cls) { return '<div class="bnk-li' + (cls ? ' ' + cls : '') + '">' + html + '</div>'; };
  var moral = function (id, x, y, w, text) { return I(id, x, y, '<span>' + text + '</span>', { w: w, cls: 'moral bnk-moral hidden' }); };
  /* a Japanese term: kanji · reading · English */
  var jp = function (j, r, e) { return '<span class="bnk-jp">' + j + '</span> <span class="bnk-ro">' + r + '</span>' + (e ? ' <span class="bnk-en">· ' + e + '</span>' : ''); };
  /* notes panel: rows of [key, text]; N.code for the panel, N.at('k1', 'k2') -> [line indexes] */
  var notes = function (name, rows) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (i < 0) throw new Error('banking ' + name + ': notes key not found: ' + arguments[k]);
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
  /* add class c to exactly the ids in `on` among `all` */
  var mark = function (a, all, on, c) {
    var keep = {};
    on.forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.add(k, c); else a.rm(k, c); });
  };


  var S = [];

  /* ======================= 1. Japan's banking landscape ======================= */
  var JL_T = [['メガバンクグループ', '全国的な3グループ', '銀行・信託・証券・海外', 'purple'],
    ['地方銀行', '地方銀行 · 第二地方銀行', '1つの県や地域、地元企業', 'blue'],
    ['信用金庫・信用組合', '信用金庫 · 信用組合', '会員が所有、地元の中小企業', 'green'],
    ['ネット銀行', '店舗なし', 'アプリ中心、大きなグループの一員が多い', 'amber'],
    ['郵便局系の銀行', '全国の郵便局', '巨大な預金量、限られた貸出', 'gray']];
  /* illustrative NIM path for a fictional regional bank (%), by year */
  var JL_NIM = [[2005, 1.9], [2010, 1.6], [2015, 1.3], [2020, 1.0], [2025, 1.1]];
  /* illustrative shared core: yearly running cost alone vs shared by five banks (¥ bn) */
  var JL_ALONE = 10, JL_SHARED = 15, JL_BANKS = 5, JL_EACH = JL_SHARED / JL_BANKS, JL_SAVE = Math.round(100 * (1 - JL_EACH / JL_ALONE));
  if (JL_T.length !== 5 || JL_NIM.length !== 5 || JL_EACH !== 3 || JL_SAVE !== 70) throw new Error('japan-banking-landscape: data');
  var jl = notes('japan-banking-landscape', [
    ['h1', '# 主なプレーヤー（2026年時点）'],
    ['mb', '3つのメガバンクグループ：全国・グローバル'],
    ['rb', '地方銀行：1つの県、地元企業と住民'],
    ['sk', '信用金庫・信用組合：会員が所有'],
    ['nb', 'ネット銀行と大きな郵便局系の銀行'],
    ['b1', ''],
    ['h2', '# ルールを作る側とセーフティネット'],
    ['fsa', '金融庁（FSA）：銀行に免許を与え監督する'],
    ['boj', '日本銀行：金融政策、日銀当座預金'],
    ['dic', '預金保険：1金融機関につき預金者1人1,000万円まで'],
    ['b2', ''],
    ['h3', '# テーマ'],
    ['t1', '長年のゼロ・マイナス金利で利ざやが縮小'],
    ['t2', '2024年3月：日銀がマイナス金利を終え、その後利上げ'],
    ['t3', '地域の人口減少と高齢化：合併、持株会社'],
    ['t4', '共同利用型の勘定系でITコストを削減'],
    ['b3', ''],
    ['h4', '# 日本の銀行と仕事をする'],
    ['w1', '安定性第一 · 詳細な仕様 · 長いテスト · 合意形成'],
    ['b4', ''],
    ['jp', '# メガバンク · 地銀 · 信金 · 金融庁']
  ]);
  var JL_TB = ids('bnp-jl-t', 5), JL_R = ids('bnp-jl-r', 3), JL_NB = ids('bnp-jl-n', 5), JL_NL = ids('bnp-jl-y', 5), JL_EV = ids('bnp-jl-e', 3);
  var JL_ALL = JL_TB.concat(JL_R, JL_NB, JL_NL, JL_EV, ['bnp-jl-nh', 'bnp-jl-co', 'bnp-jl-side', 'bnp-jl-moral']);
  var JL_PX = 150;
  var jlTiles = function (a, hl) { mark(a, JL_TB, hl.map(function (k) { return 'bnp-jl-t' + k; }), 'bnk-on'); };
  var JL_EVT = [['2024年3月', 'マイナス金利終了'], ['2024年7月', '政策金利0.25%'], ['2025年1月', '政策金利0.5%']];
  S.push({
    level: 'pro', id: 'japan-banking-landscape', title: '日本の銀行業界', pillar: '日本市場', file: 'japan-banks.md',
    tag: 'メガバンク、地方銀行、信用金庫。長いゼロ金利の時代を経て、2024年から<b>転換</b>が始まりました。',
    code: jl.code,
    html: JL_T.map(function (r, k) {
      return I('bnp-jl-t' + k, 20 + (k % 3) * 158, 30 + Math.floor(k / 3) * 128, '<b>' + r[0] + '</b><small>' + r[1] + '</small><small>' + r[2] + '</small>', { w: 146, h: 116, cls: 'bnk-box ' + r[3] + ' hidden' });
    }).join('') +
      [['金融庁 · FSA', '免許、監督、検査', 'blue'], ['日本銀行', '政策金利、当座預金、決済', 'purple'],
        ['預金保険', '銀行が破綻したとき預金者を守る', 'green']].map(function (r, k) {
        return I('bnp-jl-r' + k, 20, 40 + k * 96, '<b>' + r[0] + '</b><small>' + r[1] + '</small>', { w: 460, h: 84, cls: 'bnk-box ' + r[2] + ' hidden' });
      }).join('') +
      I('bnp-jl-nh', 20, 30, 'ほしぞら銀行（架空）· NIM %、イメージ', { w: 460, cls: 'bnk-cap hidden' }) +
      JL_NIM.map(function (r, k) {
        var h = Math.round(r[1] * JL_PX);
        return I('bnp-jl-n' + k, 40 + k * 88, 330 - h, '<span>' + r[1].toFixed(1) + '</span>', { w: 60, h: h, cls: 'bnk-bar bnp-col ' + (k === 4 ? 'green' : 'blue') + ' hidden' }) +
          I('bnp-jl-y' + k, 40 + k * 88, 336, String(r[0]), { w: 60, cls: 'bnk-cap bnk-c hidden' });
      }).join('') +
      JL_EVT.map(function (r, k) { return I('bnp-jl-e' + k, 20 + k * 158, 366, '<b>' + r[0] + '</b> · ' + r[1], { w: 146, cls: 'bnk-tag green hidden' }); }).join('') +
      I('bnp-jl-co', 20, 40, '', { w: 460, cls: 'card blue hidden' }) +
      I('bnp-jl-side', 506, 30, '', { w: 274, cls: 'card gray bnk-side hidden' }) +
      moral('bnp-jl-moral', 0, 404, 800, '薄い利ざや、高齢化する地域、上がる金利：変化が来ている'),
    steps: [
      { line: jl.at('h1', 'mb', 'rb', 'sk', 'nb'), say: '日本の銀行は大きく5種類。3つの全国的な<b>メガバンクグループ</b>から、会員が所有する<b>信用金庫</b>まであります。', run: function (a) {
        jlTiles(a, []);
        a.text('bnp-jl-side', hd('全体像') + li('経済規模に比べて預金がとても多く、人々は長く銀行にお金を預けてきました。') +
          li('少数の巨大銀行と、多くの地方・地域の金融機関。'));
        paint(a, JL_ALL, JL_TB.join(' ') + ' bnp-jl-side');
      }, wait: 3800 },
      { line: jl.at('mb'), say: '<b>メガバンクグループ</b>は銀行、信託、証券、カード会社をまとめ、国内外の大企業に貸し出しています。', run: function (a) {
        jlTiles(a, [0]);
        a.text('bnp-jl-side', hd('メガバンクグループ') + li('多くの子会社を持つ持株会社の形で運営。') +
          li('海外業務が大きく、国際的なバーゼルIII基準に従う。') + li('巨額のIT予算と、合併後のシステム統合の長い歴史。'));
        paint(a, JL_ALL, JL_TB.join(' ') + ' bnp-jl-side');
      }, wait: 4000 },
      { line: jl.at('rb', 'sk'), say: '<b>地方銀行</b>と<b>信用金庫</b>は1つの地域に仕え、地元企業、家計、多くは県そのものとも取引します。', run: function (a) {
        jlTiles(a, [1, 2]);
        a.text('bnp-jl-side', hd('地域の金融機関') + li('県内トップの銀行であることが多く、地元企業と深く結びついている。') +
          li('信用金庫・信用組合は会員が所有し、主に地元の中小企業に貸し出す。'));
        paint(a, JL_ALL, JL_TB.join(' ') + ' bnp-jl-side');
      }, wait: 4000 },
      { line: jl.at('h2', 'fsa', 'boj', 'dic'), say: '<b>金融庁</b>が銀行に免許を与えて監督し、<b>日本銀行</b>が政策金利を決めて決済を担い、預金保険が預金者を守ります。', run: function (a) {
        a.text('bnp-jl-side', hd('セーフティネット') + li('普通預金などは、1金融機関につき預金者1人あたり元本1,000万円とその利息まで保護されます。') +
          li('決済用預金（無利息）は全額保護されます。'));
        paint(a, JL_ALL, JL_R.join(' ') + ' bnp-jl-side');
      }, wait: 4200 },
      { line: jl.at('h3', 't1'), say: '20年にわたり金利はほぼゼロで、2016年からはマイナスでした。貸出金利が預金金利より大きく下がり、<b>利ざや</b>が縮みました。', run: function (a) {
        a.text('bnp-jl-side', hd('圧縮') + li('預金金利はゼロより大きくは下げられない一方、貸出金利は競争で下がり続けました。') +
          li('銀行は手数料ビジネス、コスト削減、よりリスクの高い有価証券で対応しました。数字はイメージです。'));
        paint(a, JL_ALL, 'bnp-jl-nh ' + JL_NB.concat(JL_NL).join(' ') + ' bnp-jl-side');
      }, wait: 4200 },
      { line: jl.at('t2'), say: '<b>2024年3月</b>、日本銀行はマイナス金利を終え、2024年7月と2025年1月に政策金利を引き上げました。利ざやは回復し始めました。', run: function (a) {
        a.text('bnp-jl-side', hd('転換') + li('変動金利の貸出が改定され、何年ぶりかで預金獲得競争が戻る。') +
          li('低利回りで買った債券は、金利上昇で損失が出る。') + li('金利はさらに動く可能性があります。日銀の最新の決定を確認しましょう。'));
        paint(a, JL_ALL, 'bnp-jl-nh ' + JL_NB.concat(JL_NL, JL_EV).join(' ') + ' bnp-jl-side');
        a.flash('bnp-jl-n4');
      }, wait: 4400 },
      { line: jl.at('t3', 't4'), say: f('地域の人口減少と高齢化で、地方銀行は<b>合併</b>や<b>勘定系の共同利用</b>に向かいます。この例では{0}行がそれぞれ{2}0億円ではなく{1}0億円を払い、{3}%少なくなります。', JL_BANKS, JL_EACH, JL_ALONE, JL_SAVE), run: function (a) {
        a.text('bnp-jl-co', hd('再編（数字はイメージ）') + li('持株会社が近隣の銀行をまとめ、合併に進む例もある。') +
          li(f('ITベンダーが運営する共同勘定系：年{0}0億円を{1}行で分け、1行{2}0億円。', JL_SHARED, JL_BANKS, JL_EACH)) +
          li('2020年から、期間限定の特例法で地方銀行の合併の競争審査が緩和されています。'));
        a.text('bnp-jl-side', hd('理由') + li('多くの地域で若者と企業が減り、資金需要が減っている。') +
          li('ITやコンプライアンスの費用は銀行が小さくなっても減らないので、規模が重要。'));
        paint(a, JL_ALL, 'bnp-jl-co bnp-jl-side');
      }, wait: 4600 },
      { line: jl.at('h4', 'w1'), say: '日本の銀行との仕事では<b>安定性が最優先</b>です。詳細な設計書、長いテスト、合意による意思決定を想定しましょう。', run: function (a) {
        a.text('bnp-jl-co', hd('顧客が期待すること') + li('勘定系や決済に関わるものは不具合ゼロの姿勢。') +
          li('変更には正式な承認（稟議）が必要で、計画は何か月も前に合意する。') + li('ITの多くをベンダー（SIer）が担い、長い関係が大切。'));
        a.text('bnp-jl-side', hd('コツ') + li('根拠を持参する：テスト結果、リハーサル、切り戻し計画。') + li('日本のシステム名を使う：勘定系、情報系、対外系。'));
        paint(a, JL_ALL, 'bnp-jl-co bnp-jl-side');
      }, wait: 4400 },
      { line: jl.at('jp'), say: '毎日耳にする言葉：<b>メガバンク</b>、<b>地銀</b>（地方銀行）、<b>信金</b>（信用金庫）、<b>金融庁</b>。', run: function (a) {
        jlTiles(a, []);
        a.text('bnp-jl-side', hd('日本語では') + li(jp('メガバンク', 'megabanku', 'megabank')) + li(jp('地銀', 'chigin', 'regional bank')) +
          li(jp('信金', 'shinkin', 'shinkin bank')) + li(jp('金融庁', 'kin\'yuuchou', 'FSA')));
        paint(a, JL_ALL, JL_TB.join(' ') + ' bnp-jl-side bnp-jl-moral');
      }, wait: 4000 }
    ]
  });

  /* ======================= 2. Case: modernising a mainframe core ======================= */
  /* options scored 1–5 on [risk, cost, time, flexibility] (5 = best); weights in % */
  var CM_W = [30, 25, 15, 30];
  var CM_O = [['載せ替え（リホスト）', '同じCOBOLを新しいハードウェアで', [4, 4, 4, 1]], ['作り直し', '新しい勘定系を自前で構築', [1, 1, 1, 5]],
    ['共同利用型に参加', 'ベンダーの共同利用システム', [3, 4, 3, 2]], ['段階的移行', 'APIレイヤーを置き、商品ごとに順次移す', [4, 3, 3, 4]]];
  var CM_SC = CM_O.map(function (o) { return sum(o[2].map(function (s, k) { return s * CM_W[k]; })) / 5; });
  var CM_BEST = CM_SC.indexOf(Math.max.apply(null, CM_SC));
  /* data migration rehearsals: unexplained differences (accounts) */
  var CM_RH = [1240, 85, 0];
  /* cut-over weekend: [time, task] */
  var CM_CO = [['金 17:00', '変更凍結、メインフレームで最後のバッチ'], ['土 02:00', '120万口座を抽出・変換・ロード'], ['日 09:00', '全残高とGLを照合'],
    ['日 18:00', '稼働判定（Go / No-Go）'], ['月（祝日）', 'ATMとアプリのみ、厳重に監視'], ['火 09:00', '店舗が新勘定系で営業開始']];
  if (sum(CM_W) !== 100 || CM_SC.join() !== '62,44,59,72' || CM_BEST !== 3 || CM_RH[2] !== 0 || CM_CO.length !== 6) throw new Error('core-modernisation-case: data');
  var cm = notes('core-modernisation-case', [
    ['h1', '# ほしぞら銀行（架空の地方銀行）'],
    ['s1', 'メインフレーム上の30年もののCOBOL勘定系'],
    ['s2', 'ハードウェアの保守は2029年に終了、専門家は退職間近'],
    ['s3', '新商品の発売に9か月かかる'],
    ['b1', ''],
    ['h2', '# 選択肢と加重スコア（100点満点）'],
    ['o1', f('載せ替え {0} · 作り直し {1} · 共同利用 {2} · 段階的移行 {3}', CM_SC[0], CM_SC[1], CM_SC[2], CM_SC[3])],
    ['w', f('重み：リスク {0} · コスト {1} · 期間 {2} · 柔軟性 {3}', CM_W[0], CM_W[1], CM_W[2], CM_W[3])],
    ['b2', ''],
    ['h3', '# ロードマップ：3段階の段階的移行'],
    ['p', 'APIレイヤー → 新商品は新しい勘定系へ → 移行して廃止'],
    ['b3', ''],
    ['h4', '# 移行'],
    ['rh', f('リハーサル：説明のつかない差異 {0} → {1} → {2}', num(CM_RH[0]), CM_RH[1], CM_RH[2])],
    ['pr', '並行稼働：同じ入力を両方に流し、毎日比較'],
    ['co', '連休に本番切替 · 稼働判定 · 切り戻しの準備'],
    ['b4', ''],
    ['jp', '# 勘定系更改 · 移行リハーサル · 本番切替 · 共同利用型']
  ]);
  var CM_OB = ids('bnp-cm-o', 4), CM_RB = ids('bnp-cm-r', 3), CM_RL = ids('bnp-cm-q', 3), CM_CT = ids('bnp-cm-c', 6), CM_PH = ids('bnp-cm-p', 3);
  var CM_ALL = CM_OB.concat(CM_RB, CM_RL, CM_CT, CM_PH, ['bnp-cm-sit', 'bnp-cm-mx', 'bnp-cm-rh', 'bnp-cm-par', 'bnp-cm-side', 'bnp-cm-moral']);
  var cmMatrix = function () {
    var names = ['リスク', 'コスト', '期間', '柔軟性'];
    return hd('スコア表（1～5、5が最良）') + '<div class="bnk-tbl"><table><tr><th>' + '選択肢' + '</th>' +
      names.map(function (n, k) { return '<th class="n">' + n + ' ' + CM_W[k] + '%</th>'; }).join('') + '<th class="n">' + 'スコア' + '</th></tr>' +
      CM_O.map(function (o, i) {
        return '<tr' + (i === CM_BEST ? ' class="bnk-hl"' : '') + '><td>' + o[0] + '</td>' + o[2].map(function (s) { return '<td class="n">' + s + '</td>'; }).join('') +
          '<td class="n"><b>' + CM_SC[i] + '</b></td></tr>';
      }).join('') + '</table></div>';
  };
  var CM_PHT = [['第1段階 · 1年目', '勘定系の前にAPIレイヤーを置き、チャネルからの直接呼び出しをやめる', 'blue'],
    ['第2段階 · 2年目', '新しい預金・貸出商品は新しい勘定系で稼働', 'purple'], ['第3段階 · 3年目', '残りの口座を移行し、メインフレームを廃止', 'green']];
  var CM_RX = 1240 / 300;
  S.push({
    level: 'pro', id: 'core-modernisation-case', title: '事例：メインフレーム勘定系の刷新', pillar: '顧客プロジェクト', file: 'core-case.md',
    tag: '地方銀行が<b>メインフレームの勘定系</b>から離れなければなりません。スコア表で道を選び、退屈になるまで移行を<b>リハーサル</b>します。',
    code: cm.code,
    html: I('bnp-cm-sit', 20, 30, '', { w: 460, cls: 'card red hidden' }) +
      CM_O.map(function (o, k) {
        return I('bnp-cm-o' + k, 20 + (k % 2) * 236, 40 + Math.floor(k / 2) * 106, '<b>' + o[0] + '</b><small>' + o[1] + '</small>', { w: 224, h: 94, cls: 'bnk-box gray hidden' });
      }).join('') +
      I('bnp-cm-mx', 20, 30, '', { w: 460, cls: 'card gray hidden' }) +
      CM_PHT.map(function (p, k) { return I('bnp-cm-p' + k, 20, 40 + k * 100, '<b>' + p[0] + '</b><small>' + p[1] + '</small>', { w: 460, h: 88, cls: 'bnk-box ' + p[2] + ' hidden' }); }).join('') +
      I('bnp-cm-rh', 20, 30, '移行リハーサル · 説明のつかない差異（口座数）', { w: 460, cls: 'bnk-cap hidden' }) +
      CM_RH.map(function (v, k) {
        return I('bnp-cm-q' + k, 0, 70 + k * 56, f('リハーサル{0}回目', k + 1), { w: 120, h: 40, cls: 'bnk-blab hidden' }) +
          I('bnp-cm-r' + k, 130, 70 + k * 56, '<span>' + num(v) + '</span>', { w: Math.max(44, Math.round(v / CM_RX)), h: 40, cls: 'bnk-bar ' + (v ? (k ? 'amber' : 'red') : 'green') + ' hidden' });
      }).join('') +
      I('bnp-cm-par', 20, 250, '', { w: 460, cls: 'card blue hidden' }) +
      CM_CO.map(function (c, k) {
        return I('bnp-cm-c' + k, 20, 30 + k * 60, '<b>' + c[0] + '</b><span>' + c[1] + '</span>', { w: 460, h: 50, cls: 'bnp-step ' + (k === 3 ? 'amber' : 'blue') + ' hidden' });
      }).join('') +
      I('bnp-cm-side', 506, 30, '', { w: 274, cls: 'card gray bnk-side hidden' }) +
      moral('bnp-cm-moral', 0, 404, 800, '選択肢を採点し、段階的に進め、退屈になるまでリハーサルする'),
    steps: [
      { line: cm.at('h1', 's1', 's2', 's3'), say: 'ほしぞら銀行は<b>30年もののCOBOL勘定系</b>を使っています。ハードウェアの保守は2029年に終わり、専門家は退職間近で、新商品には9か月かかります。', run: function (a) {
        a.text('bnp-cm-sit', hd('現状') + li('120万口座、140店舗、1台のメインフレーム勘定系。') +
          li('どんな変更にも希少なCOBOL技術と全面的な回帰テストが必要。') + li('取締役会は、障害なしで商品開発の高速化とITコストの削減を望んでいる。'));
        a.text('bnp-cm-side', hd('あなたの役割') + li('さくらシステムズ（架空）が、進め方と計画の提案を求められています。') + li('まず、選択肢を公平に整理しましょう。'));
        paint(a, CM_ALL, 'bnp-cm-sit bnp-cm-side');
      }, wait: 4200 },
      { line: cm.at('h2'), say: '現実的な選択肢は4つ：<b>載せ替え</b>、<b>作り直し</b>、<b>共同利用型への参加</b>、またはAPIレイヤーの裏で旧勘定系を<b>段階的に移行</b>する方法です。', run: function (a) {
        mark(a, CM_OB, [], 'bnk-on');
        CM_OB.forEach(function (id) { tone(a, id, 'gray'); });
        a.text('bnp-cm-side', hd('選択肢') + li('<b>載せ替え</b>：安く安全だが、変更しやすくはならない。') +
          li('<b>作り直し</b>：柔軟だが、勘定系の一括作り直しはリスクが高いことで知られる。') + li('<b>共同利用</b>：コストは低いが、ロードマップを自分で決めにくい。'));
        paint(a, CM_ALL, CM_OB.join(' ') + ' bnp-cm-side');
      }, wait: 4400 },
      { line: cm.at('o1', 'w'), say: f('<b>加重スコア表</b>で選択の根拠をはっきりさせます。段階的移行は<b>{0}</b>点で、載せ替えの{1}点を上回ります。', CM_SC[3], CM_SC[0]), run: function (a) {
        a.text('bnp-cm-mx', cmMatrix());
        a.text('bnp-cm-side', hd('スコア表を使う理由') + li('点数より先に重みを顧客と合意するので、結果に驚きがない。') +
          li('点数 = Σ（点数 × 重み）÷ 5。') + li('別の重みでもう一度計算：勝者は変わるか？'));
        paint(a, CM_ALL, 'bnp-cm-mx bnp-cm-side');
      }, wait: 4600 },
      { line: cm.at('h3', 'p'), say: 'ロードマップ：まず<b>APIレイヤー</b>、次に新商品を<b>新しい勘定系</b>に載せ、最後に残りを移行してメインフレームを<b>廃止</b>します。', run: function (a) {
        a.text('bnp-cm-side', hd('段階的移行（「ストラングラー」）') + li('各段階が単独で価値を生み、安全に止められる。') +
          li('旧新の勘定系がしばらく並んで動くので、連携基盤が商品ごとに正しい方へ振り分ける。'));
        paint(a, CM_ALL, CM_PH.join(' ') + ' bnp-cm-side');
      }, wait: 4400 },
      { line: cm.at('h4', 'rh'), say: f('データ移行は実データで<b>リハーサル</b>します。差異は{0}から{1}、そして<b>{2}</b>へ。これが稼働の基準です。', num(CM_RH[0]), CM_RH[1], CM_RH[2]), run: function (a) {
        a.text('bnp-cm-side', hd('リハーサル') + li('毎回すべての口座を変換し、残高・金利・履歴を比較する。') +
          li('差異は1件ずつ説明して直す：コード値、端数処理、古いデータの癖。') + li('リハーサルでは切替手順の時間も測る。'));
        paint(a, CM_ALL, 'bnp-cm-rh ' + CM_RB.concat(CM_RL).join(' ') + ' bnp-cm-side');
      }, wait: 4400 },
      { line: cm.at('pr'), say: '次に<b>並行稼働</b>：同じ日の取引を両方のシステムに流し、毎晩すべての残高を比べます。', run: function (a) {
        a.text('bnp-cm-par', hd('並行稼働 · 1か月') + li('利息、手数料、GLが1円単位で一致するか、差異をすべて説明できること。'));
        a.text('bnp-cm-side', hd('根拠') + li('結果は経営陣向けの稼働判定資料に入り、大きな変更では規制当局との対話にも使う。'));
        paint(a, CM_ALL, 'bnp-cm-rh ' + CM_RB.concat(CM_RL).join(' ') + ' bnp-cm-par bnp-cm-side');
      }, wait: 4200 },
      { line: cm.at('co'), say: '<b>本番切替</b>は連休に計画し、日曜の夕方に<b>稼働判定</b>を行います。', run: function (a) {
        a.text('bnp-cm-side', hd('切替計画') + li('すべての作業に担当者、開始時刻、チェックポイントがある。') +
          li('稼働判定までは旧勘定系をすぐ使える状態にし、<b>切り戻し</b>できるようにする。'));
        paint(a, CM_ALL, CM_CT.join(' ') + ' bnp-cm-side');
        a.flash('bnp-cm-c3');
      }, wait: 4400 },
      { line: cm.at('co'), say: 'なぜここまで慎重なのか？銀行のシステム変更での失敗は、長い障害や金融庁の<b>業務改善命令</b>につながってきました。', run: function (a) {
        a.text('bnp-cm-side', hd('リスクの視点') + li('金融庁は強固なシステムリスク管理を求め、大きな変更は事前に報告を受ける。') +
          li('最悪に備える：切り戻し、店舗の代替手順、すぐ出せる顧客向けお知らせ。'));
        paint(a, CM_ALL, CM_CT.join(' ') + ' bnp-cm-side');
      }, wait: 4200 },
      { line: cm.at('jp'), say: '日本語では、勘定系の入れ替えは<b>勘定系更改</b>、リハーサルは<b>移行リハーサル</b>、切替は<b>本番切替</b>、共同利用は<b>共同利用型</b>です。', run: function (a) {
        a.text('bnp-cm-mx', cmMatrix());
        a.text('bnp-cm-side', hd('日本語では') + li(jp('勘定系更改', 'kanjoukei koukai', 'core replacement')) + li(jp('移行リハーサル', 'ikou rihaasaru', 'migration rehearsal')) +
          li(jp('本番切替', 'honban kirikae', 'cut-over')) + li(jp('共同利用型', 'kyoudou riyou gata', '共同利用')));
        paint(a, CM_ALL, 'bnp-cm-mx bnp-cm-side bnp-cm-moral');
      }, wait: 4400 }
    ]
  });

  /* ======================= 3. Incident: payday transfers stuck ======================= */
  var PI_N = 18400, PI_AVG = 300000, PI_CO = 1150, PI_NORMAL = 6000;
  var PI_AMT = PI_N * PI_AVG;
  var hm = function (m) { var h = Math.floor(m / 60), x = m % 60; return (h < 10 ? '0' : '') + h + ':' + (x < 10 ? '0' : '') + x; };
  var PI_PLAN = 6 * 60 + 30, PI_DONE = 9 * 60 + 40, PI_LATE = PI_DONE - PI_PLAN;
  /* timeline: [minute of day, event, tone] */
  var PI_TL = [[PI_PLAN, 'バッチ未完了 · アラート', 'red'], [7 * 60, '重大度1を宣言', 'red'], [8 * 60, '4本の並列処理で再実行', 'amber'],
    [8 * 60 + 30, 'ウェブ告知 · コールセンター台本', 'blue'], [PI_DONE, '振込ファイル完成', 'green'], [10 * 60 + 15, '全銀システムへ送信', 'green'],
    [11 * 60 + 30, '全給与の入金完了', 'green']];
  if (PI_AMT !== 5520000000 || PI_LATE !== 190 || Math.round(PI_N / PI_NORMAL * 10) / 10 !== 3.1 || PI_TL.length !== 7) throw new Error('payday-incident: data');
  var pi = notes('payday-incident', [
    ['h1', '# 25日：ほしぞら銀行の給料日'],
    ['v', f('他行あて給与振込 {0}件（通常日：{1}件）', num(PI_N), num(PI_NORMAL))],
    ['b1', ''],
    ['h2', '# 06:30 · 夜間バッチが終わっていない'],
    ['imp', f('影響：{1}社の従業員への給与 {0}（10億円）', (PI_AMT / 1e9).toFixed(2), num(PI_CO))],
    ['b2', ''],
    ['h3', '# 対応'],
    ['r1', '重大度1を宣言 · 指揮者は1人'],
    ['r2', '暫定対応：4本の並列処理でジョブを再実行'],
    ['r3', '早めに知らせる：ウェブ、コールセンター、店舗、取引企業'],
    ['r4', 'システム障害を速やかに金融庁へ報告'],
    ['b3', ''],
    ['h4', '# 復旧'],
    ['rec', f('ファイル完成 {0}（{1}分遅れ）· {2}までに全件入金', hm(PI_DONE), PI_LATE, hm(PI_TL[6][0]))],
    ['b4', ''],
    ['h5', '# 非難しない事後レビュー'],
    ['rc', '根本原因：テストしていないパラメータ変更でジョブが遅くなった'],
    ['act', '対策：給料日件数でのテスト · 早期警戒 · 変更凍結'],
    ['b5', ''],
    ['jp', '# 障害 · 給与振込 · 再発防止策']
  ]);
  var PI_T = ids('bnp-pi-t', 7);
  var PI_K = ids('bnp-pi-k', 5);
  var PI_GANTT = 'bnp-pi-plan bnp-pi-act bnp-pi-now ' + PI_K.join(' ');
  var PI_ALL = PI_T.concat(PI_K, ['bnp-pi-now', 'bnp-pi-v0', 'bnp-pi-v1', 'bnp-pi-l0', 'bnp-pi-l1', 'bnp-pi-plan', 'bnp-pi-act', 'bnp-pi-imp', 'bnp-pi-roles', 'bnp-pi-pm',
    'bnp-pi-side', 'bnp-pi-moral']);
  /* show the first n timeline rows */
  var piTl = function (n) { return PI_T.slice(0, n).join(' '); };
  var piX = function (m) { return 20 + Math.round((m - 120) * 0.9); };   /* batch Gantt: 02:00 at x = 20, 0.9 px per minute */
  S.push({
    level: 'pro', id: 'payday-incident', title: '障害対応：給与振込が止まった', pillar: 'オペレーション', file: 'payday-incident.md',
    tag: '給料日、遅い夜間バッチが<b>18,400件の給与振込</b>を止めます。サービスを復旧し、顧客に知らせ、報告し、非難せずに学びます。',
    code: pi.code,
    html: I('bnp-pi-l0', 0, 70, '通常日', { w: 110, h: 40, cls: 'bnk-blab hidden' }) +
      I('bnp-pi-v0', 120, 70, '<span>' + num(PI_NORMAL) + '</span>', { w: Math.round(PI_NORMAL / 50), h: 40, cls: 'bnk-bar gray hidden' }) +
      I('bnp-pi-l1', 0, 124, '給料日（25日）', { w: 110, h: 40, cls: 'bnk-blab hidden' }) +
      I('bnp-pi-v1', 120, 124, '<span>' + num(PI_N) + '</span>', { w: Math.round(PI_N / 50), h: 40, cls: 'bnk-bar amber hidden' }) +
      I('bnp-pi-plan', piX(2 * 60), 210, f('計画 · {0}終了', hm(PI_PLAN)), { w: piX(PI_PLAN) - piX(2 * 60), h: 36, cls: 'bnk-bar bnp-gantt blue hidden' }) +
      I('bnp-pi-act', piX(2 * 60), 256, f('実際 · {0}終了', hm(PI_DONE)), { w: piX(PI_DONE) - piX(2 * 60), h: 36, cls: 'bnk-bar bnp-gantt red hidden' }) +
      [2, 4, 6, 8, 10].map(function (h, k) { return I('bnp-pi-k' + k, piX(h * 60) - 20, 186, hm(h * 60), { w: 40, cls: 'bnk-cap bnk-c hidden' }); }).join('') +
      I('bnp-pi-now', piX(PI_PLAN) - 1, 204, '', { w: 2, h: 96, cls: 'bnp-now hidden' }) +
      I('bnp-pi-imp', 20, 310, '', { w: 460, cls: 'card red hidden' }) +
      PI_TL.map(function (t, k) {
        return I('bnp-pi-t' + k, 20, 30 + k * 48, '<b>' + hm(t[0]) + '</b><span>' + t[1] + '</span>', { w: 460, h: 40, cls: 'bnp-step ' + t[2] + ' hidden' });
      }).join('') +
      I('bnp-pi-roles', 20, 130, '', { w: 460, cls: 'card amber hidden' }) +
      I('bnp-pi-pm', 20, 30, '', { w: 460, cls: 'card purple hidden' }) +
      I('bnp-pi-side', 506, 30, '', { w: 274, cls: 'card gray bnk-side hidden' }) +
      moral('bnp-pi-moral', 0, 404, 800, '早く復旧し、早く知らせ、人ではなくシステムを直す'),
    steps: [
      { line: pi.at('h1', 'v'), say: f('日本では多くの給料が<b>25日</b>に支払われます。ほしぞら銀行は他行あてに<b>{0}件</b>の給与振込を送らなければならず、通常日の約3倍です。', num(PI_N)), run: function (a) {
        a.text('bnp-pi-side', hd('給料日') + li('企業は数日前に給与ファイルを登録し、夜間バッチがそれを振込データにします。') +
          li('従業員は朝に入金されると思っています。給料の遅れはニュースになります。'));
        paint(a, PI_ALL, 'bnp-pi-l0 bnp-pi-v0 bnp-pi-l1 bnp-pi-v1 bnp-pi-side');
      }, wait: 4000 },
      { line: pi.at('h2'), say: f('<b>{0}</b>、監視画面に夜間ジョブがまだ動いていると表示されます。終了は{1}の見込みで、<b>{2}分</b>の遅れです。', hm(PI_PLAN), hm(PI_DONE), PI_LATE), run: function (a) {
        a.text('bnp-pi-side', hd('検知') + li('バッチスケジューラが予定終了時刻にアラートを出した。') +
          li('後で考える問い：なぜ04:00の時点で誰も気づかなかったのか？'));
        paint(a, PI_ALL, PI_GANTT + ' bnp-pi-side');
        a.flash('bnp-pi-act');
      }, wait: 4000 },
      { line: pi.at('imp'), say: f('影響：チームが動かなければ、{1}社の従業員への給与<b>{0}（10億円）</b>が予定どおりに出ません。', (PI_AMT / 1e9).toFixed(2), num(PI_CO)), run: function (a) {
        a.text('bnp-pi-imp', hd('影響') + li(f('{0}件 × 平均¥{1} = ¥{2}', num(PI_N), num(PI_AVG), num(PI_AMT))) +
          li('他の多くの銀行の顧客も、このお金を待っている。'));
        a.text('bnp-pi-side', hd('すばやく見積もる') + li('誰に、いくら、いつまでに影響するか？この数字が重大度、連絡、当局報告を決める。'));
        paint(a, PI_ALL, PI_GANTT + ' bnp-pi-imp bnp-pi-side');
      }, wait: 4000 },
      { line: pi.at('h3', 'r1'), say: '当番責任者が<b>重大度1</b>を宣言します。1人の<b>インシデント指揮者</b>が対応を仕切り、技術・連絡・業務の各リーダーがそれぞれ1つの役割を持ちます。', run: function (a) {
        a.text('bnp-pi-roles', hd('インシデント対応の役割') + li('<b>インシデント指揮者</b>：意思決定、時系列の記録、30分ごとの状況共有。') +
          li('<b>技術リーダー</b>：原因調査と暫定対応。') + li('<b>連絡リーダー</b>：顧客、店舗、取引企業への連絡。') +
          li('<b>業務 / コンプライアンス</b>：影響把握、当局報告。'));
        a.text('bnp-pi-side', hd('役割を決める理由') + li('役割がないと、全員がデバッグして誰も顧客に知らせない。'));
        paint(a, PI_ALL, 'bnp-pi-roles bnp-pi-side ' + piTl(2));
      }, wait: 4400 },
      { line: pi.at('r2'), say: '暫定対応：技術リーダーが残りのデータを<b>4本の並列処理</b>に分けます。以前の訓練で試した手順です。', run: function (a) {
        a.text('bnp-pi-side', hd('まず暫定対応') + li('根本原因を探す前にサービスを復旧する。') + li('既知でリハーサル済みの手順を使い、朝8時に危ない修正を考え出さない。'));
        paint(a, PI_ALL, 'bnp-pi-side ' + piTl(3));
      }, wait: 4000 },
      { line: pi.at('r3', 'r4'), say: '08:30までにウェブサイトにお知らせを出し、コールセンターに台本を渡し、取引企業に連絡します。銀行は障害を金融庁にも<b>報告</b>します。', run: function (a) {
        a.text('bnp-pi-side', hd('早めに伝える') + li('直し方がわかる前でも、何が起きたか、誰に影響があるか、次の更新はいつかを伝える。') +
          li('銀行は重大なシステム障害を速やかに金融庁に報告し、その後詳しい報告書を出す。'));
        paint(a, PI_ALL, 'bnp-pi-side ' + piTl(4));
      }, wait: 4400 },
      { line: pi.at('h4', 'rec'), say: f('ファイルは{0}に完成、{1}に全銀システムへ送信され、<b>{2}</b>までにすべての給与が入金されます。', hm(PI_DONE), hm(PI_TL[5][0]), hm(PI_TL[6][0])), run: function (a) {
        a.text('bnp-pi-side', hd('復旧') + li('障害を閉じる前に、受取側の銀行に確認し、口座を抜き取りで確認する。') +
          li('その後、顧客への最終のお知らせとお詫び。'));
        paint(a, PI_ALL, 'bnp-pi-side ' + piTl(7));
      }, wait: 4200 },
      { line: pi.at('h5', 'rc', 'act'), say: '<b>非難しない事後レビュー</b>：テストしていないパラメータ変更が、最も件数の多い日にジョブを遅くしました。対策はシステムを直すもので、それぞれに担当者と期限があります。', run: function (a) {
        a.text('bnp-pi-pm', hd('事後レビュー') + '<div class="bnk-tbl"><table><tr><th>' + '対策' + '</th><th>' + '実質的支配者' + '</th></tr>' +
          '<tr><td>' + '給料日の件数でバッチ変更をテストする' + '</td><td>' + 'バッチチーム' + '</td></tr>' +
          '<tr><td>' + '実行時間の予測による04:00時点の早期警戒' + '</td><td>' + 'オペレーション' + '</td></tr>' +
          '<tr><td>' + '給料日前3日間はバッチ変更をしない' + '</td><td>' + '変更管理責任者' + '</td></tr>' +
          '<tr><td>' + 'お知らせのひな形を用意する' + '</td><td>' + '顧客コミュニケーション' + '</td></tr></table></div>' +
          li('背景要因：変更レビューで給料日の件数が一度も問われなかった。'));
        a.text('bnp-pi-side', hd('非難しない') + li('誰がミスしたかではなく、なぜシステムがミスを通したかを問う。') +
          li('そうすれば、人は問題を隠さず早く報告するようになる。'));
        paint(a, PI_ALL, 'bnp-pi-pm bnp-pi-side');
      }, wait: 4600 },
      { line: pi.at('jp'), say: '日本語では、incidentは<b>障害</b>（しょうがい）、salary transferは<b>給与振込</b>、再発を防ぐ対策は<b>再発防止策</b>です。', run: function (a) {
        a.text('bnp-pi-side', hd('日本語では') + li(jp('障害', 'shougai', '障害、故障')) + li(jp('給与振込', 'kyuuyo furikomi', 'salary transfer')) +
          li(jp('再発防止策', 'saihatsu boushi saku', 'preventive actions')) + li(jp('障害報告', 'shougai houkoku', 'incident report')));
        paint(a, PI_ALL, 'bnp-pi-side bnp-pi-moral ' + piTl(7));
      }, wait: 4200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'japan-banking-landscape': {
      facts: [
        ['メガバンクグループ', '銀行・信託・証券と大きな海外事業を持つ3つの全国的な金融グループ'],
        ['地方銀行', '1つの県や地域に根ざした地方銀行と第二地方銀行'],
        ['信用金庫・信用組合', '会員が所有する協同組織の金融機関。地元の中小企業と家計が中心'],
        ['金融庁（FSA）', '銀行に免許を与え、監督・検査する。業務改善命令を出せる'],
        ['金利', '2016年から2024年3月までマイナス金利。その後日銀は政策金利を引き上げた（2026年時点。最新の決定を確認すること）']
      ],
      pitfalls: [
        '「日本の銀行」をひとつの市場として扱うこと。メガバンクと信用金庫では顧客もシステムも予算も大きく違います。',
        '低金利時代のやり方が今も通用すると思うこと。2024年から預金獲得競争と金利改定が戻っています。',
        '提案書で市場の数字を記憶で書くこと。まず金融庁、日銀、各行の最新の開示を確認しましょう。'
      ],
      uses: [
        'ITベンダーの顧客戦略：どの銀行が勘定系を共同利用しているか、どこが合併するか、どこに刷新予算があるか。',
        '地方銀行向けの商品アイデア：事業承継支援、地元中小企業へのコンサルティング、デジタルチャネル。',
        '日本の銀行案件の前に、海外の同僚に状況を説明する。'
      ],
      interview: [
        { q: '日本の地方銀行が再編してきたのはなぜですか？', a: '地域の人口減少と高齢化で資金需要が減り、長い低金利で利ざやが縮み、ITやコンプライアンスの費用は銀行が小さくなっても減らないからです。持株会社、合併、勘定系の共同利用でその費用を分け合います。' },
        { q: '2024年のマイナス金利終了は銀行にどう影響しましたか？', a: '変動金利の貸出が上方改定されてNIMが回復し始めた一方、預金獲得競争が戻り、金利上昇で低利回りの債券に損失が出ました。' }
      ]
    },
    'core-modernisation-case': {
      facts: [
        ['載せ替え（リホスト）', '既存のコードを変えずに、新しいハードウェアやクラウドに移す'],
        ['段階的移行 / ストラングラー', '前にAPIレイヤーを置き、機能を1つずつ新しい基盤に移す'],
        ['共同利用型の勘定系', 'ベンダーが運営し複数の銀行が使う勘定系。日本の地方銀行で一般的'],
        ['移行リハーサル', '実データと実時間で行う本番同様の変換試験。差異がゼロになるまで繰り返す'],
        ['稼働判定（Go / No-Go）', '合意した基準で判断する正式な決定点。これを過ぎると切り戻しはずっと難しくなる']
      ],
      pitfalls: [
        '先に選択肢を決めてから採点を作ること。重みは最初に顧客と合意しましょう。',
        'リハーサルも並行稼働も切り戻しもない、一括の本番切替を計画すること。',
        '古いデータを甘く見ること。何十年分の特例、コード値、手作業の修正はリハーサルで初めて表に出ます。'
      ],
      uses: [
        '勘定系更改の提案書やステアリング・コミッティ資料。',
        'リハーサル日程、照合レポート、切替手順書を含む移行計画。',
        '銀行のシステムリスク部門や、大きな変更では規制当局とのリスクの議論。'
      ],
      interview: [
        { q: '勘定系の移行でリスクを下げるにはどうしますか？', a: 'APIレイヤーの裏で段階的に移し、差異がゼロになるまで実データで移行リハーサルを繰り返し、旧新を並行稼働させ、明確な稼働判定基準のもと長い時間枠で切り替え、検証済みの切り戻し手順を用意します。' },
        { q: '自前で構築せず、共同利用型の勘定系に参加する銀行があるのはなぜですか？', a: 'コストが低く予測しやすく、実績のあるソフトウェアで、規制対応の改修も共有できるからです。その代わり、機能や時期を自分で決めにくくなります。' }
      ]
    },
    'payday-incident': {
      facts: [
        ['重大度1', '顧客への影響が広く、すぐに組織的な対応が必要な障害'],
        ['インシデント指揮者', '対応を仕切り、意思決定し、時系列を記録する1人'],
        ['暫定対応', '根本原因を直す前にサービスを復旧する、安全で既知の手順'],
        ['非難しない事後レビュー', '個人の責任ではなく、システムの原因と対策を探す振り返り'],
        ['当局への報告', '日本の銀行は重大なシステム障害を速やかに金融庁に報告し、その後詳しい報告を行う']
      ],
      pitfalls: [
        '全員がデバッグして、誰も顧客や店舗と話していない。',
        '根本原因がわかるまで何も公表しない。',
        '事後レビューを担当者と期限のある具体策ではなく「もっと注意する」で終わらせる。'
      ],
      uses: [
        '勘定系と決済システムの障害対応手順書と重大度の定義。',
        'ピーク日の容量計画：給料日、月末、五十日（5と0のつく日）。',
        'ピーク日前の変更凍結などの変更管理ルール。'
      ],
      interview: [
        { q: '決済障害の最初の30分で何をしますか？', a: '影響（誰に、いくら、いつまでに）を確認し、重大度とインシデント指揮者を決め、時系列の記録を始め、安全な暫定対応を選び、次の更新時刻を添えて顧客向けと社内向けの最初のお知らせを出します。' },
        { q: '良い事後レビューの対策とは？', a: 'システムの弱点を直し、具体的で検証でき、担当者1人と期限があるものです。たとえば「リリース前に給料日の件数でバッチ変更をテストする」。' }
      ]
    }
  });
})();
