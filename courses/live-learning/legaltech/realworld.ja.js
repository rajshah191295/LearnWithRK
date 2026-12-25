/* Legal & LegalTech track: Real-world lessons (level 'pro'): a CLM rollout at a Japanese manufacturer,
 * the Japan LegalTech market seen by a vendor, and an incident where AI review missed a liability clause.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; each note line has a fixed key and steps find
 * their lines by key (at() throws if a key is missing), so translations never break the lookup.
 * Every step paints its full end state (paint() shows exactly the listed items), so a deep link or a jump
 * lands on the same picture as playback. Every number on stage comes from the fixed data below, with checks
 * that throw if it drifts. Every class and id starts with lgt4- (CSS: realworld.css); shared track classes
 * lgt1-node / lgt1-li / lgt1-side come from core.css, and lgt2-tile / lgt2-brow from intermediate.css.
 * People, companies and figures are fictional examples; prices are example prices. Japan facts are
 * structural, as of 2026. General education, not legal advice. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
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
          if (hit < 0) throw new Error('legaltech pro ' + name + ': note key not found: ' + arguments[k]);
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
  var wires = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.draw(k); else a.rm(k, 'drawn'); });
  };
  var mark = function (a, all, on, c) {
    var keep = {};
    on.forEach(function (k) { keep[k] = 1; });
    all.forEach(function (k) { if (keep[k]) a.add(k, c); else a.rm(k, c); });
  };
  var side = function (a, id, title, items) { a.text(id, hd(title) + items.map(li).join('')); };
  var card = function (a, id, title, rows, t) { a.text(id, hd(title) + rows.join('')); tone(a, id, t); };
  var tile = function (a, id, label, val, t) { a.text(id, '<small>' + label + '</small><b>' + val + '</b>'); tone(a, id, t); };
  var brow = function (label, w, val, t) {
    return '<div class="lgt2-brow ' + t + '"><span>' + label + '</span><i style="width:' + w + 'px"></i><b>' + val + '</b></div>';
  };

  var S = [];

  /* ======================= 1. Client case: CLM rollout ======================= */
  var cr = notes('clm-rollout-case', [
    ['h1', '# 顧客：さくら精機（架空のメーカー）'],
    ['l1', '- 従業員 2,000 人 · 法務部 8 人'],
    ['l2', '- 悩み：「あの契約書はどこ？」'],
    ['', ''],
    ['h2', '# まず測る'],
    ['l3', '- 基準値：件数、紙の割合、サイクルタイム'],
    ['l4', '- 法務以外の関係者'],
    ['', ''],
    ['h3', '# 段階的に計画する'],
    ['l5', '- 調査 → NDA の試行 → 拡大 → 移行'],
    ['l6', '- 変革：新しいやり方をいちばん楽に'],
    ['l7', '- 過去の契約：AI 抽出 ＋ 抜き取り品質確認'],
    ['l8', '- 相手方：紙のルートを残す'],
    ['', ''],
    ['h4', '# 12 か月後の結果'],
    ['l9', '- 速く、見つけやすく、印紙税が減った'],
    ['', ''],
    ['h5', '# まとめ'],
    ['l10', '- まず測り、小さく始め、プロセスを直す']
  ]);
  var CR = { contracts: 2400, paperB: 85, paperA: 30, ctB: 21, ctA: 8, findB: 65, findA: 98, taxable: 900, duty: 4000 };
  var CR_DUTY_B = CR.taxable * CR.duty;
  var CR_DUTY_SAVED = Math.round(CR.taxable * (CR.paperB - CR.paperA) / CR.paperB) * CR.duty;
  var CR_PH = [['調査', 4, 'gray'], ['試行：NDA', 8, 'blue'], ['拡大：営業 ＋ 購買', 12, 'purple'], ['移行 ＋ 連携', 10, 'amber']];
  var CR_WK = sum(CR_PH.map(function (p) { return p[1]; }));
  var CR_LEG = 8000, CR_QA = 800, CR_ERR = 24, CR_ERRPCT = Math.round(100 * CR_ERR / CR_QA);
  var CR_NDA_SELF = 60;
  if (CR_DUTY_B !== 3600000 || CR_DUTY_SAVED !== 2328000 || CR_WK !== 34 || CR_ERRPCT !== 3 || CR_QA * 10 !== CR_LEG) throw new Error('clm-rollout-case: data');
  var CR_T = ids('lgt4-a-t', 4), CR_P = ids('lgt4-a-p', 4);
  var CR_ALL = CR_T.concat(CR_P, ['lgt4-a-brief', 'lgt4-a-card', 'lgt4-a-ax', 'lgt4-a-side', 'lgt4-a-moral']);
  var crTiles = function (a, after) {
    tile(a, 'lgt4-a-t0', '年間の契約数', num(CR.contracts), 'blue');
    tile(a, 'lgt4-a-t1', '紙の割合', (after ? CR.paperA : CR.paperB) + '%', after ? 'green' : 'red');
    tile(a, 'lgt4-a-t2', 'サイクルタイム中央値', f('{0} 日', after ? CR.ctA : CR.ctB), after ? 'green' : 'red');
    tile(a, 'lgt4-a-t3', '1 日以内に見つかる', (after ? CR.findA : CR.findB) + '%', after ? 'green' : 'amber');
  };
  /* phase bars: label column 170 px, then 34 weeks -> 306 px */
  var CR_PX = 9, CR_X0 = 180;
  var crOff = (function () { var o = [], s = 0; CR_PH.forEach(function (p) { o.push(s); s += p[1]; }); return o; })();
  var crPh = function (a, on) { mark(a, CR_P, on < 0 ? [] : ['lgt4-a-p' + on], 'lgt4-on'); };
  S.push({
    level: 'pro', id: 'clm-rollout-case', title: '顧客事例：メーカーへの CLM 導入', pillar: '顧客プロジェクト', file: 'case-sakura.md',
    tag: '日本のメーカーが<b>年 2,400 件の契約</b>を、紙とメールから CLM へ段階的に移し、導入前後の数字で示します。',
    code: cr.code,
    html: CR_T.map(function (t, k) { return I(t, 20 + k * 126, 20, '', { w: 116, h: 78, cls: 'lgt2-tile gray hidden' }); }).join('') +
      I('lgt4-a-brief', 20, 20, hd('さくら精機 · プロジェクト概要') +
        fld('ビジネス', '精密部品メーカー、従業員 2,000 人') + fld('法務チーム', '8 人、うち 2 人が弁護士') +
        fld('現状', 'Word ＋ メール、印刷、押印、郵送') + fld('要望', '「契約を速く、見つけやすく」'), { w: 500, cls: 'card blue hidden' }) +
      CR_PH.map(function (p, k) {
        return I('lgt4-a-p' + k, 20, 128 + k * 40, '<span><b>' + p[0] + '</b><small>' + f('{0} 週間', p[1]) + '</small></span><i style="left:' + (CR_X0 + crOff[k] * CR_PX) + 'px;width:' + (p[1] * CR_PX) + 'px"></i>', { w: 500, h: 34, cls: 'lgt4-ph ' + p[2] + ' hidden' });
      }).join('') +
      I('lgt4-a-ax', 20, 292, f('0 週目 → {0} 週目', CR_WK), { w: 500, cls: 'lgt4-ax hidden' }) +
      I('lgt4-a-card', 20, 120, '', { w: 500, cls: 'card gray hidden' }) +
      I('lgt4-a-side', 540, 20, '', { w: 240, cls: 'card gray lgt1-side hidden' }) +
      moral('lgt4-a-moral', 0, 400, 800, 'まず測り、小さく始め、プロセスを直す'),
    steps: [
      { line: cr.at('h1', 'l1', 'l2'), say: '法務チーム 8 人の部品メーカー<b>さくら精機</b>から相談が来ます：契約が遅く、署名済みの原本を誰も見つけられない、と。', run: function (a) {
        side(a, 'lgt4-a-side', 'あなたの役割', ['あなたはこのプロジェクトのコンサルタントです。', '最初の仕事：問題を数字で理解すること。', '初日にツールのデモをしたい気持ちをこらえます。']);
        paint(a, CR_ALL, 'lgt4-a-brief lgt4-a-side');
      }, wait: 4000 },
      { line: cr.at('h2', 'l3'), say: f('2 週間分のデータからの<b>基準値</b>：年 {0} 件の契約、{1}% が紙、中央値 {2} 日、1 日以内に見つかるのは {3}% だけ。', num(CR.contracts), CR.paperB, CR.ctB, CR.findB), run: function (a) {
        crTiles(a, false);
        side(a, 'lgt4-a-side', '測り方', ['メールとキャビネットから最近の契約 200 件を抽出。', '最初のメールから保管までの時間を計測。', '指定した 40 件の契約を社員に探してもらった。']);
        paint(a, CR_ALL, CR_T.join(' ') + ' lgt4-a-side');
      }, wait: 4400 },
      { line: cr.at('l4'), say: '関係者は法務だけではありません。<b>営業</b>と<b>購買</b>が依頼を出し、<b>IT</b> がシステムを運用し、<b>財務</b>が印紙税を払います。', run: function (a) {
        crTiles(a, false);
        card(a, 'lgt4-a-card', '関係者と、それぞれが求めるもの', [fld('営業、購買', '速い回答、簡単なフォーム'), fld('法務（法務部）', '統制、繰り返しの質問を減らす'), fld('IT', 'シングルサインオン、セキュリティ審査'), fld('財務', f('印紙税の削減：年 ¥{0}M', CR_DUTY_B / 1e6))], 'purple');
        side(a, 'lgt4-a-side', 'ヒント', ['法務の外にスポンサーがいると進みが速くなります。', 'ここでは、最も多く契約に署名する購買部長です。']);
        paint(a, CR_ALL, CR_T.join(' ') + ' lgt4-a-card lgt4-a-side');
      }, wait: 4400 },
      { line: cr.at('h3', 'l5'), say: f('計画は 4 段階で <b>{0} 週間</b>。<b>NDA</b> から始めます：件数が多く、単純で低リスクなので、早く成果が出ます。', CR_WK), run: function (a) {
        crTiles(a, false); crPh(a, -1);
        side(a, 'lgt4-a-side', '段階に分ける理由', ['各段階は go / no-go のレビューで終わります。', '試行の学びが拡大の仕方を決めます。', '利用者は 2 か月以内に価値を実感します。']);
        paint(a, CR_ALL, CR_T.join(' ') + ' ' + CR_P.join(' ') + ' lgt4-a-ax lgt4-a-side');
      }, wait: 4200 },
      { line: cr.at('l5'), say: f('<b>NDA の試行</b>：ひな形 1 つ、営業向けのセルフサービスフォーム、電子署名。8 週間後、NDA の <b>{0}%</b> が弁護士不要に。', CR_NDA_SELF), run: function (a) {
        crTiles(a, false); crPh(a, 1);
        side(a, 'lgt4-a-side', '試行の結果', [f('セルフサービス {0}%。', CR_NDA_SELF), '法務は週に約 1 日分の時間が浮いた。', '営業がいちばんの支持者になった。']);
        paint(a, CR_ALL, CR_T.join(' ') + ' ' + CR_P.join(' ') + ' lgt4-a-ax lgt4-a-side');
      }, wait: 4000 },
      { line: cr.at('l6'), say: '<b>拡大</b>の段階では、案文をメールで送り続ける営業担当もいました。解決策はリマインダーを増やすことではなく、新しいやり方をいちばん楽にすることでした。', run: function (a) {
        crTiles(a, false); crPh(a, 2);
        card(a, 'lgt4-a-card', 'チェンジマネジメント', [li('すでに使っている営業ツールの中に依頼ボタン。'), li('部門ごとの推進役が質問に答える。'), li('ルール：契約番号なしでは発注書なし。')], 'purple');
        side(a, 'lgt4-a-side', '定着は機能に勝る', ['部門別の利用状況を毎週見ます。', 'フォームが避けられたらフォームを直します。']);
        paint(a, CR_ALL, CR_T.join(' ') + ' lgt4-a-card lgt4-a-side');
      }, wait: 4200 },
      { line: cr.at('l7'), say: f('<b>移行</b>：古い PDF が {0} 件。AI が当事者、日付、更新条件を抽出し、人が 10% の {1} 件を抜き取り確認します。誤り {2} 件、{3}% をもとにルールを直します。', num(CR_LEG), CR_QA, CR_ERR, CR_ERRPCT), run: function (a) {
        crTiles(a, false); crPh(a, 3);
        card(a, 'lgt4-a-card', '過去の契約', [fld('スキャンした PDF', num(CR_LEG)), fld('人による品質確認サンプル（10%）', num(CR_QA)), fld('見つかった誤り', f('{0} ({1}%)', CR_ERR, CR_ERRPCT), 'amber'), fld('対処', '抽出ルールを改善し、再実行・再確認')], 'amber');
        side(a, 'lgt4-a-side', '抜き取りにする理由', ['8,000 件すべてを手で確認すると何か月もかかります。', 'サンプルで誤り率を測れます。', '更新日は全件確認：そこでの誤りはお金に直結します。']);
        paint(a, CR_ALL, CR_T.join(' ') + ' lgt4-a-card lgt4-a-side');
      }, wait: 4400 },
      { line: cr.at('l8'), say: f('紙と押印を求める相手方もまだいます。<b>紙のルート</b>を残して追跡すれば、割合は {0}% から <b>{1}%</b> に下がります。', CR.paperB, CR.paperA), run: function (a) {
        crTiles(a, false); tile(a, 'lgt4-a-t1', '紙の割合', CR.paperA + '%', 'green');
        card(a, 'lgt4-a-card', '紙と電子署名', [brow('導入前', CR.paperB * 3, CR.paperB + '% が紙', 'red'), brow('導入後', CR.paperA * 3, CR.paperA + '% が紙', 'green'), li('紙の契約も同じリポジトリにスキャンします。')], 'green');
        side(a, 'lgt4-a-side', '印紙税', ['一定の種類の紙の契約には印紙税がかかります。', '電子契約にはかからないので、財務にも得があります。']);
        paint(a, CR_ALL, CR_T.join(' ') + ' lgt4-a-card lgt4-a-side');
      }, wait: 4200 },
      { line: cr.at('h4', 'l9'), say: f('12 か月後：サイクルタイムは {0} → <b>{1} 日</b>、{2}% が 1 日以内に見つかり、印紙税は年 <b>¥{3}M</b> ほど減りました。', CR.ctB, CR.ctA, CR.findA, (CR_DUTY_SAVED / 1e6).toFixed(1)), run: function (a) {
        crTiles(a, true);
        card(a, 'lgt4-a-card', '導入前 → 導入後', [fld('サイクルタイム中央値', f('{0} → {1} 日', CR.ctB, CR.ctA), 'green'), fld('1 日以内に見つかる', f('{0}% → {1}%', CR.findB, CR.findA), 'green'),
          fld('印紙税の節約（例）', f('年 約 ¥{0}', num(CR_DUTY_SAVED)), 'green')], 'green');
        side(a, 'lgt4-a-side', '報告する', ['基準値と同じ指標で。', 'すべての関係者に数字を見せる。', '次の段階を計画：義務の管理。']);
        paint(a, CR_ALL, CR_T.join(' ') + ' lgt4-a-card lgt4-a-side');
      }, wait: 4400 },
      { line: cr.at('h5', 'l10'), say: '<b>まず測り、小さく始め、プロセスを直す。</b>ツールよりも、基準値、試行、変革の取り組みが重要でした。', run: function (a) {
        crTiles(a, true);
        side(a, 'lgt4-a-side', '覚えておこう', ['基準値の数字が提案の根拠になります。', '件数が多くリスクの低い所で試行します。', '移行と紙は最初から計画します。']);
        paint(a, CR_ALL, CR_T.join(' ') + ' lgt4-a-side lgt4-a-moral');
      }, wait: 4200 }
    ]
  });

  /* ======================= 2. The Japan LegalTech market ======================= */
  var jm = notes('japan-legaltech-market', [
    ['h1', '# 日本の LegalTech 市場（2026年時点）'],
    ['l1', '- 買い手：法務部、法律事務所、ほかの士業'],
    ['', ''],
    ['h2', '# 何が変わったか'],
    ['l2', '- 2020年以降、はんこから電子契約へ'],
    ['', ''],
    ['h3', '# 製品分野'],
    ['l3', '- 電子契約、AI レビュー、CLM、リサーチ、eディスカバリー'],
    ['', ''],
    ['h4', '# 製品を形づくるもの'],
    ['l4', '- 弁護士法72条、日本の法律用語'],
    ['', ''],
    ['h5', '# 企業の買い方'],
    ['l5', '- 稟議、セキュリティチェックシート、導入事例'],
    ['l6', '- 契約前の試行（PoC）'],
    ['', ''],
    ['h6', '# ベンダーの最初の 1 年'],
    ['l7', '- ファネル：対象 → 面談 → 試行 → 成約'],
    ['', ''],
    ['h7', '# まとめ'],
    ['l8', '- まず信頼を得て、それから広げる']
  ]);
  /* Hoshi Review, a fictional AI review vendor, first year in Japan */
  var JM_F = [['対象企業', 200, 'gray'], ['初回面談', 60, 'blue'], ['試行（PoC）', 24, 'purple'], ['成約した顧客', 9, 'green']];
  var JM_WIN = Math.round(1000 * JM_F[3][1] / JM_F[0][1]) / 10, JM_TRIAL_WIN = Math.round(100 * JM_F[3][1] / JM_F[2][1]);
  var JM_SEATS = 15, JM_PRICE = 8000, JM_ARR = JM_F[3][1] * JM_SEATS * JM_PRICE * 12;
  if (JM_WIN !== 4.5 || JM_TRIAL_WIN !== 38 || JM_ARR !== 12960000) throw new Error('japan-legaltech-market: data');
  var JM_SEG = [['電子契約', 'クラウド署名、印鑑の代わり', 'green'], ['AI 契約書レビュー', 'プレイブックに照らした一次レビュー', 'purple'],
    ['CLM / 契約管理', 'リポジトリ、期限、ワークフロー', 'blue'], ['法律情報リサーチ', '法令、判例、解説', 'amber'], ['eディスカバリー', '主に国際紛争向け', 'red']];
  var JM_S = ids('lgt4-b-s', 5), JM_FR = ids('lgt4-b-f', 4);
  var JM_ALL = JM_S.concat(JM_FR, ['lgt4-b-card', 'lgt4-b-side', 'lgt4-b-moral']);
  var jmSeg = function (a, on) {
    mark(a, JM_S, on, 'lgt1-on');
    mark(a, JM_S, on.length ? JM_S.filter(function (s) { return on.indexOf(s) < 0; }) : [], 'lgt1-dim');
  };
  S.push({
    level: 'pro', id: 'japan-legaltech-market', title: '日本の LegalTech 市場', pillar: '日本市場', file: 'japan-market.md',
    tag: '日本で LegalTech を売るには、<b>はんこ</b>から電子契約への移行、<b>72条</b>の制約、そして<b>信頼</b>にもとづく購買プロセスを理解する必要があります。',
    code: jm.code,
    html: JM_SEG.map(function (s, k) { return I('lgt4-b-s' + k, 20, 20 + k * 54, '<b>' + s[0] + '</b><small>' + s[1] + '</small>', { w: 500, h: 46, cls: 'lgt1-node lgt4-seg ' + s[2] + ' hidden' }); }).join('') +
      JM_F.map(function (r, k) {
        var w = Math.max(Math.round(480 * Math.sqrt(r[1] / JM_F[0][1])), 170);
        return I('lgt4-b-f' + k, 20 + (480 - w) / 2, 20 + k * 50, '<b>' + r[0] + '</b><small>' + num(r[1]) + '</small>', { w: w, h: 42, cls: 'lgt4-fun ' + r[2] + ' hidden' });
      }).join('') +
      I('lgt4-b-card', 20, 20, '', { w: 500, cls: 'card gray hidden' }) +
      I('lgt4-b-side', 540, 20, '', { w: 240, cls: 'card gray lgt1-side hidden' }) +
      moral('lgt4-b-moral', 0, 400, 800, 'まず信頼を得て、それから広げる'),
    steps: [
      { line: jm.at('h1', 'l1'), say: '日本の法務の買い手：企業の<b>法務部</b>（弁護士資格のないスタッフが多い）、法律事務所、そして固有の分野を持つほかの士業です。', run: function (a) {
        card(a, 'lgt4-b-card', '買い手', [fld('法務部', '企業の法務部門：最大の買い手'), fld('法律事務所', '東京の少数の大手事務所から多くの小規模事務所まで'),
          fld('ほかの士業', '司法書士（登記）、弁理士（特許）など'), li('企業内弁護士は急増していますが、多くのチームは弁護士以外が中心です。')], 'blue');
        side(a, 'lgt4-b-side', '今回の例', ['<b>ホシ・レビュー</b>：架空の AI レビューのスタートアップ。', '今年日本に参入します。', '問い：誰に、どう売るか？']);
        paint(a, JM_ALL, 'lgt4-b-card lgt4-b-side');
      }, wait: 4400 },
      { line: jm.at('h2', 'l2'), say: '契約は長く紙に会社の<b>印鑑（はんこ）</b>を押して結ばれてきました。2020年からのリモートワークで多くの企業が<b>電子契約</b>に移り、政府も自らの手続きで押印のルールを減らしました。', run: function (a) {
        card(a, 'lgt4-b-card', 'はんこから電子契約へ', [li('紙 ＋ 押印 ＋ 郵送：遅く、印紙税もかかる。'), li('2020年：押印のためだけに出社することが社会問題になった。'), li('政府はほとんどの行政手続きで押印の義務をなくした。'), li('電子契約サービスは日本で最もよく知られた LegalTech になった。')], 'green');
        side(a, 'lgt4-b-side', 'ホシ・レビューにとって', ['買い手はクラウド契約にすでに慣れています。', '電子契約のデータがレビューや CLM に流れ込みます。']);
        paint(a, JM_ALL, 'lgt4-b-card lgt4-b-side');
      }, wait: 4600 },
      { line: jm.at('h3', 'l3'), say: '製品分野は 5 つ。<b>電子契約</b>が最初に広まり、次に <b>AI レビュー</b>と<b>契約管理</b>が伸びました。eディスカバリーは主に国際案件向けです。', run: function (a) {
        jmSeg(a, []);
        side(a, 'lgt4-b-side', '地図の読み方', ['分野をまとめて提供するベンダーも多い：電子契約 ＋ 管理。', 'ホシ・レビューは AI レビューの分野です。', '電子契約ベンダーとの提携は近道です。']);
        paint(a, JM_ALL, JM_S.join(' ') + ' lgt4-b-side');
      }, wait: 4200 },
      { line: jm.at('h4', 'l4'), say: '製品を形づくるものは 2 つ：<b>72条</b>は弁護士以外による法律事務を制限し、日本の契約書には独自の言葉と構造があります。', run: function (a) {
        jmSeg(a, ['lgt4-b-s1']);
        card(a, 'lgt4-b-card', '日本向けの製品設計', [li('72条：顧客の法務担当者を支援し、法的意見は売らない。'), li('当事者の表記「甲」「乙」、番号付きの長い条文、日本語版と日英併記版。'), li('プレイブックは日本の弁護士が日本語で書く。')], 'purple');
        side(a, 'lgt4-b-side', '公開前に', ['サービス設計を日本の弁護士に確認してもらう。', 'AI レビューに関する2023年の法務省ガイドラインを読む。']);
        paint(a, JM_ALL, 'lgt4-b-card lgt4-b-side');
      }, wait: 4400 },
      { line: jm.at('h5', 'l5'), say: '日本企業は慎重に買います：部門をまたぐ<b>稟議</b>、長い<b>セキュリティチェックシート</b>、似た企業の導入事例です。', run: function (a) {
        card(a, 'lgt4-b-card', '購買プロセス', [fld('稟議', '複数の管理職が承認する書面の提案'), fld('セキュリティチェックシート', 'データとアクセスについての数十の質問'), fld('導入事例', '「うちのような会社で使っているのは？」'), fld('サポート', '日本語の画面、資料、ヘルプデスク')], 'amber');
        side(a, 'lgt4-b-side', 'つまり', ['6 か月以上の営業サイクルは普通です。', '初回面談の前にセキュリティの回答を準備します。', '最初の顧客が導入事例になります。']);
        paint(a, JM_ALL, 'lgt4-b-card lgt4-b-side');
      }, wait: 4400 },
      { line: jm.at('l6'), say: '多くの買い手は契約前に、成功基準を事前に合意したうえで、自社の契約書で<b>試行（PoC）</b>を行います。', run: function (a) {
        card(a, 'lgt4-b-card', '良い試行計画', [li('4〜8 週間、顧客自身の契約書 50〜100 件で。'), li('成功基準を書面に：重要条項の再現率、節約時間。'), li('法務部と IT にそれぞれ担当者を 1 人。'), li('最初に判断会議の日程を決めておく。')], 'purple');
        side(a, 'lgt4-b-side', '避けること', ['担当者のいない、終わりのない無料試用。', 'サンプル契約書だけでのテスト。']);
        paint(a, JM_ALL, 'lgt4-b-card lgt4-b-side');
      }, wait: 4200 },
      { line: jm.at('h6', 'l7'), say: f('ホシ・レビューの最初の 1 年：対象 {0} 社 → 面談 {1} 社 → 試行 {2} 社 → <b>顧客 {3} 社</b>。試行の {4}% が成約。', JM_F[0][1], JM_F[1][1], JM_F[2][1], JM_F[3][1], JM_TRIAL_WIN), run: function (a) {
        side(a, 'lgt4-b-side', 'ファネルの読み方', [f('最初のリストからの成約率：{0}%。', JM_WIN), '試行はコストのかかる段階：よく選ぶこと。', '失注した試行は直すべき点を教えてくれます。']);
        paint(a, JM_ALL, JM_FR.join(' ') + ' lgt4-b-side');
      }, wait: 4200 },
      { line: jm.at('l7'), say: f('{0} 席 × 月 ¥{1}（例示価格）なら、{2} 社で年 <b>¥{3}M</b> ほど：まだ事業ではなく、始まりです。', JM_SEATS, num(JM_PRICE), JM_F[3][1], (JM_ARR / 1e6).toFixed(1)), run: function (a) {
        card(a, 'lgt4-b-card', '1 年目の売上（例示価格）', [fld('顧客 1 社あたり', f('{0} 席 × ¥{1} × 12', JM_SEATS, num(JM_PRICE))), fld('顧客数', JM_F[3][1]), fld('年間経常収益', f('¥{0}', num(JM_ARR)), 'green'),
          li('次は電子契約ベンダーと提携し、より多くの買い手に届ける。')], 'green');
        side(a, 'lgt4-b-side', '料金モデル', ['席数課金：シンプルで、レビューツールに多い。', '契約数・送信数課金：電子署名に多い。', '法律事務所は事務所全体のライセンスを好むことが多い。']);
        paint(a, JM_ALL, 'lgt4-b-card lgt4-b-side');
      }, wait: 4400 },
      { line: jm.at('h7', 'l8'), say: '<b>まず信頼を得る</b>：日本語の製品とサポート、準備済みのセキュリティ回答、72条を踏まえた慎重な設計、強い導入事例。それから広げます。', run: function (a) {
        jmSeg(a, ['lgt4-b-s1']);
        side(a, 'lgt4-b-side', '覚えておこう', ['はんこから電子契約への移行が市場を開いた。', '72条が売れるものを左右する。', '稟議、セキュリティシート、試行、導入事例。']);
        paint(a, JM_ALL, JM_S.join(' ') + ' lgt4-b-side lgt4-b-moral');
      }, wait: 4200 }
    ]
  });

  /* ======================= 3. Incident: AI review missed a liability clause ======================= */
  var ic = notes('ai-review-incident', [
    ['h1', '# インシデント：上限のない責任'],
    ['l1', '- AI が通した契約で請求が届く'],
    ['', ''],
    ['h2', '# 対応'],
    ['l2', '- トリアージ：深刻度、担当者、報告先'],
    ['l3', '- 根本原因：日英併記の見出しを見落とした'],
    ['l4', '- 人の要因：「指摘 0 件」で読まなかった'],
    ['l5', '- 封じ込め：リスクのある契約をすべて探す'],
    ['l6', '- 再レビューして契約を直す'],
    ['', ''],
    ['h3', '# 予防'],
    ['l7', '- 必読リスト。「条項が見つからない」も指摘'],
    ['l8', '- 日英併記のテストセット。モデルはすべてバージョン管理'],
    ['', ''],
    ['h4', '# 責めないポストモーテム'],
    ['l9', '- システムを直し、学びを共有する'],
    ['', ''],
    ['h5', '# まとめ'],
    ['l10', '- 「指摘なし」は「リスクなし」ではない']
  ]);
  var IC = { claim: 80, batch: 340, min: 15, found: 6, reneg: 5, eval: 120 };
  var IC_H = IC.batch * IC.min / 60, IC_TOT = IC.found + 1, IC_ACC = IC_TOT - IC.reneg;
  if (IC_H !== 85 || IC_TOT !== 7 || IC_ACC !== 2) throw new Error('ai-review-incident: data');
  /* timeline: [day label, event, tone] */
  var IC_TL = [['0 日目', '請求が届く', 'red'], ['1 日目', 'トリアージ', 'amber'], ['2 日目', '封じ込め', 'amber'], ['3〜9 日目', '再レビュー', 'blue'], ['14 日目', '振り返り', 'purple'], ['30 日目', '対策を適用', 'green']];
  var IC_N = ids('lgt4-c-n', 6), IC_W = ids('lgt4-c-w', 5);
  var IC_ALL = IC_N.concat(['lgt4-c-card', 'lgt4-c-side', 'lgt4-c-moral']);
  var icOn = function (a, upto, on) {
    mark(a, IC_N, on < 0 ? [] : ['lgt4-c-n' + on], 'lgt1-on');
    return IC_N.slice(0, upto + 1).join(' ') + ' ';
  };
  var icW = function (a, upto) { wires(a, IC_W, IC_W.slice(0, Math.max(upto, 0)).join(' ')); };
  S.push({
    level: 'pro', id: 'ai-review-incident', title: 'インシデント：AI が責任上限の欠落を見逃した', pillar: 'インシデント', file: 'incident.md',
    tag: '<b>無制限の責任</b>を含む署名済み契約が、指摘なしで AI レビューを通っていました。チームの対応、原因の特定、システムの修正を見ます。',
    code: ic.code,
    html: svg(range(5).map(function (k) { var x = 20 + k * 84 + 76; return wire('lgt4-c-w' + k, 'M ' + x + ' 50 L ' + (x + 8) + ' 50', {}); }).join('')) +
      IC_TL.map(function (t, k) { return I('lgt4-c-n' + k, 20 + k * 84, 20, '<b>' + t[0] + '</b><small>' + t[1] + '</small>', { w: 76, h: 60, cls: 'lgt1-node lgt4-tl ' + t[2] + ' hidden' }); }).join('') +
      I('lgt4-c-card', 20, 100, '', { w: 500, cls: 'card gray hidden' }) +
      I('lgt4-c-side', 540, 20, '', { w: 240, cls: 'card gray lgt1-side hidden' }) +
      moral('lgt4-c-moral', 0, 400, 800, '「指摘なし」は「リスクなし」ではない'),
    steps: [
      { line: ic.at('h1', 'l1'), say: f('顧客がキツネ食品に <b>¥{0}M</b> の損害賠償を請求します。契約に責任の上限はなく、なのに AI レビューは<b>指摘 0 件</b>でした。', IC.claim), run: function (a) {
        var on = icOn(a, 0, 0); icW(a, 0);
        card(a, 'lgt4-c-card', 'わかっていること', [fld('契約', '日英併記の供給契約、2026年に署名'), fld('責任条項', '上限なし', 'red'), fld('AI レビューの結果', '指摘 0 件'), fld('請求額', f('¥{0}M', IC.claim), 'red')], 'red');
        side(a, 'lgt4-c-side', '最初の思い', ['「AI が失敗した」。そうかもしれないが、責める前に確かめる。', 'IT のインシデントと同じように扱う：事実、時系列、担当者。']);
        paint(a, IC_ALL, on + 'lgt4-c-card lgt4-c-side');
      }, wait: 4400 },
      { line: ic.at('h2', 'l2'), say: '<b>トリアージ</b>：深刻度は高。請求は法務部長が外部弁護士と担当し、レビュープロセスのインシデントはリーガルオペレーション責任者が担当します。', run: function (a) {
        var on = icOn(a, 1, 1); icW(a, 1);
        card(a, 'lgt4-c-card', '2 つのトラック', [fld('請求', '法務部長 ＋ 青葉法律事務所'), fld('プロセス', 'リーガルオペレーション責任者 ＋ IT ＋ ベンダー'), fld('報告先', 'CFO、保険契約が求める場合は保険会社')], 'amber');
        side(a, 'lgt4-c-side', '2 つに分ける理由', ['請求には法的な戦略が必要です。', 'プロセスには事実と修正が必要です。', '混ぜると両方が遅れます。']);
        paint(a, IC_ALL, on + 'lgt4-c-card lgt4-c-side');
      }, wait: 4200 },
      { line: ic.at('l3'), say: '根本原因：責任条項には日本語の見出し<b>損害賠償</b>しかありませんでした。モデルは英語の見出しを探していたため条項にラベルを付けず、何もチェックしませんでした。', run: function (a) {
        var on = icOn(a, 1, 1); icW(a, 1);
        card(a, 'lgt4-c-card', 'ツールが見逃した理由', [li('英語の欄：この条項に見出しなし。'), li('日本語の欄：第12条（損害賠償）。'), li('条項が分類されず、プレイブックのルールが動かなかった。'), li('ツールは「条項が見つからない」ではなく「問題なし」と報告した。')], 'red');
        side(a, 'lgt4-c-side', '「なぜ」を繰り返す', ['なぜ指摘がない？分類されなかったから。', 'なぜ分類されない？見出しが英語だけ前提だったから。', 'なぜテストで気づかない？日英併記のテスト契約がなかったから。']);
        paint(a, IC_ALL, on + 'lgt4-c-card lgt4-c-side');
      }, wait: 4600 },
      { line: ic.at('l4'), say: '人の要因：レビュアーは緑の「指摘 0 件」の画面を見て流し読みしました。これは<b>自動化バイアス</b>、つまり自分で読むよりツールを信じてしまうことです。', run: function (a) {
        var on = icOn(a, 1, 1); icW(a, 1);
        card(a, 'lgt4-c-card', '自動化バイアス', [li('忙しい週：30 件の契約が待っていた。'), li('何週間も正しい結果が続き、信頼が積み上がっていた。'), li('責任条項を読むことを求めるものが何もなかった。')], 'amber');
        side(a, 'lgt4-c-side', '責める話ではない', ['流し読みを許していたのはプロセスです。', '人ではなくプロセスを直します。']);
        paint(a, IC_ALL, on + 'lgt4-c-card lgt4-c-side');
      }, wait: 4200 },
      { line: ic.at('l5'), say: f('<b>封じ込め</b>：同じモデルのバージョンでレビューした契約 <b>{0}</b> 件をすべて洗い出し、当面は責任条項のチェックを手作業に切り替えます。', IC.batch), run: function (a) {
        var on = icOn(a, 2, 2); icW(a, 2);
        card(a, 'lgt4-c-card', '封じ込め', [fld('モデル v3 でレビューした契約', IC.batch), fld('責任条項のチェック', '修正まで手作業', 'amber'), fld('レビューごとのモデルのバージョン', '記録を開始')], 'amber');
        side(a, 'lgt4-c-side', 'それができた理由', ['CLM が、どのバージョンがどの契約をレビューしたかを記録していた。', 'その記録がなければ、すべての契約を確認する必要があった。']);
        paint(a, IC_ALL, on + 'lgt4-c-card lgt4-c-side');
      }, wait: 4200 },
      { line: ic.at('l6'), say: f('<b>再レビュー</b>：{0} 件 × {1} 分 ＝ <b>{2} 時間</b>。上限のない条項がさらに {3} 件見つかり、合計 {4} 件。{5} 件を再交渉し、{6} 件は承認のうえ受け入れます。', IC.batch, IC.min, IC_H, IC.found, IC_TOT, IC.reneg, IC_ACC), run: function (a) {
        var on = icOn(a, 3, 3); icW(a, 3);
        card(a, 'lgt4-c-card', '再レビューの結果', [fld(f('{0} × {1} 分', IC.batch, IC.min), f('{0} h', IC_H)), fld('上限のない責任の発見数', IC_TOT, 'red'), fld('再交渉', IC.reneg, 'green'), fld('影響が小さく、承認のうえ受け入れ', IC_ACC)], 'blue');
        side(a, 'lgt4-c-side', '優先順位', ['契約金額の大きいものから。', '更新が近い契約は更新時に直せます。']);
        paint(a, IC_ALL, on + 'lgt4-c-card lgt4-c-side');
      }, wait: 4600 },
      { line: ic.at('h3', 'l7', 'l8'), say: f('対策：<b>必読リスト</b>、「条項が見つからない」を指摘にする、<b>{0} 条項の日英併記テストセット</b>、そしてモデルのバージョンはすべて使う前にテストします。', IC.eval), run: function (a) {
        var on = icOn(a, 5, 5); icW(a, 5);
        card(a, 'lgt4-c-card', '予防', [li('必ず読む：責任、補償、知的財産、準拠法。'), li('あるはずの条項がない → 沈黙ではなく指摘。'), li(f('テストセットに日英併記の {0} 条項を追加。', IC.eval)), li('テストに合格しない新しいバージョンは使わない。')], 'green');
        side(a, 'lgt4-c-side', '層', ['ツールの修正：分類の改善。', 'プロセスの修正：必読リスト。', 'データの修正：日英併記のテスト。']);
        paint(a, IC_ALL, on + 'lgt4-c-card lgt4-c-side');
      }, wait: 4600 },
      { line: ic.at('h4', 'l9'), say: '14 日目の<b>責めないポストモーテム</b>で、時系列、原因、対策を書き出し、ベンダーやほかのチームと共有します。', run: function (a) {
        var on = icOn(a, 5, 4); icW(a, 5);
        card(a, 'lgt4-c-card', 'ポストモーテムの構成', [fld('概要', '何が起き、どんな影響か'), fld('時系列', '0 日目から 30 日目'), fld('原因', 'ツール · プロセス · テスト'), fld('対策', 'それぞれに担当者と期日')], 'purple');
        side(a, 'lgt4-c-side', '責めない', ['罰せられなければ、人は問題を報告します。', 'ベンダーはすべての顧客向けにモデルを直しました。']);
        paint(a, IC_ALL, on + 'lgt4-c-card lgt4-c-side');
      }, wait: 4200 },
      { line: ic.at('h5', 'l10'), say: '<b>「指摘なし」は「リスクなし」ではありません。</b>沈黙を確認し、高リスク条項は必ず読み、すべてのバージョンをテストするよう AI レビューを設計します。', run: function (a) {
        var on = icOn(a, 5, -1); icW(a, 5);
        side(a, 'lgt4-c-side', '覚えておこう', ['2 つのトラック：請求とプロセス。', 'モデルのバージョンを記録して素早く封じ込める。', 'ツール、プロセス、テストを一緒に直す。']);
        paint(a, IC_ALL, on + 'lgt4-c-side lgt4-c-moral');
      }, wait: 4200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'clm-rollout-case': {
      facts: [
        ['基準値（ベースライン）', '変更前の測定値。結果を証明するために使う'],
        ['試行（パイロット）', '低リスクで件数の多い仕事での小さな最初の段階'],
        ['推進役（チャンピオン）', '同僚のツール定着を助ける、各部門の信頼される利用者'],
        ['メタデータ抽出', '古い契約書から当事者、日付、条件を取り出すこと。AI と人の確認を組み合わせることが多い'],
        ['印紙税', '日本で一定の紙の文書にかかる税。電子契約は課税されない']
      ],
      pitfalls: [
        '問題を測る前にツールを選び、成功を示せない。',
        'NDA ではなく最も複雑な契約から始める。',
        '紙にこだわる相手方を忘れ、その契約がシステムの外に出てしまう。'
      ],
      uses: [
        '法務部のデジタル変革のコンサルティング提案。',
        '印紙税の削減を含む CFO 向けの投資対効果の説明。',
        '数千件のスキャン契約の移行計画。'
      ],
      interview: [
        { q: '日本のメーカーで CLM プロジェクトをどう始めますか？', a: '基準値（件数、紙の割合、サイクルタイム、見つけやすさ）を測り、法務以外の関係者を整理し、NDA で試行します：件数が多く、低リスクで、早く成果が出ます。推進役とともに部門ごとに広げ、移行と紙のルートは最初から計画します。' },
        { q: '8,000 件の過去の契約を、1 件ずつ手で確認せずに移行するには？', a: 'AI で主要な項目を抽出し、無作為サンプルで誤り率を測り、抽出ルールを直して再実行します。更新日のように誤りがお金に直結する項目は全件確認します。' }
      ]
    },
    'japan-legaltech-market': {
      facts: [
        ['法務部', '企業の法務部門。弁護士資格のないスタッフが多いことが多い'],
        ['はんこから電子契約へ', '2020年以降、多くの企業が押印した紙の契約からクラウド署名に移った'],
        ['稟議', '複数の管理職が順に承認する書面の提案'],
        ['セキュリティチェックシート', 'データの扱い、アクセス、認証についての買い手の質問票'],
        ['弁護士法72条', '弁護士以外による他人の法律事務を制限する。AI レビュー製品の設計を左右する']
      ],
      pitfalls: [
        '日本の弁護士と作らずに、海外製品の画面とプレイブックを翻訳するだけ。',
        '成功基準も判断日もない、終わりのない試行をする。',
        'セキュリティ審査と稟議にかかる時間を甘く見る。'
      ],
      uses: [
        '海外の LegalTech ベンダーの日本参入を計画する。',
        '直販と電子契約ベンダーとの提携のどちらにするかを決める。',
        '日本の法務部向けの試行計画を書く。'
      ],
      interview: [
        { q: '日本で LegalTech を売る際に何が違いますか？', a: '買い手の多くは弁護士以外のスタッフが多い法務部で、決定は稟議とセキュリティ審査を経ます。似た企業の導入事例が重視され、日本語の画面とサポートが当然とされ、72条が AI サービスの提供内容を制限します。' },
        { q: '2020年ごろに日本で電子契約が広まったのはなぜ？', a: 'リモートワークで印刷と押印が目に見える問題になり、政府がほとんどの行政手続きで押印のルールをなくし、さらに電子契約なら一定の紙の契約にかかる印紙税もかからないからです。' }
      ]
    },
    'ai-review-incident': {
      facts: [
        ['自動化バイアス', '自分の判断や読解より、自動化された結果を信じてしまうこと'],
        ['封じ込め', '被害を限定すること：影響を受けたものをすべて見つけ、新たな発生を止める'],
        ['モデルのバージョン記録', 'どのモデルのバージョンが各契約をレビューしたかの記録'],
        ['必読リスト', 'ツールの結果にかかわらず、人が全文を読む条項'],
        ['責めないポストモーテム', '人を責めるのではなくシステムを直すための、インシデントの書面の振り返り']
      ],
      pitfalls: [
        'ツールが条項を認識できていない可能性があるのに、「指摘なし」を「問題なし」とみなす。',
        '日英併記の契約を結んでいるのに、英語の契約だけでテストする。',
        'モデルのバージョンを記録せず、過去の契約をすべて再確認する羽目になる。'
      ],
      uses: [
        'LegalTech の障害へのインシデント対応。',
        'AI レビュー導入の統制を書く。',
        '法務責任者や監査委員会に AI のリスクを説明する。'
      ],
      interview: [
        { q: 'AI レビューツールが重要な条項を見逃しました。最初の 1 週間で何をしますか？', a: '請求とプロセスのインシデントを分け、根本原因を探し、同じモデルのバージョンでレビューした契約をすべて洗い出してそのチェックを手作業に切り替えて封じ込め、優先順位を付けて再レビューします。その後ツール、プロセス、テストを直し、責めないポストモーテムを行います。' },
        { q: '沈黙が安全になるよう AI レビューをどう設計しますか？', a: '「あるはずの条項が見つからない」を指摘にし、高リスク条項の必読リストを人に持たせ、モデルのバージョンごとに自社の日英併記の契約でテストし、バージョンを記録して問題を追跡できるようにします。' }
      ]
    }
  });
})();
