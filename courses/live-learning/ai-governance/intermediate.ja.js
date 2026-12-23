/* AI Governance & Regulation track — Intermediate lessons (level 'mid'): an AI inventory and risk register,
 * AI impact assessments, and model cards & transparency.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); each step highlights the
 * note line(s) it illustrates, looked up by text with `at` (it throws if a line is missing).
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest), so a
 * deep link or fast-forward lands on the same picture as live playback.
 * Every number on stage comes from fixed data below, with a check that throws if it drifts.
 * Company, people and systems are fictional (Brightwell Co., as in the Foundations lessons).
 * Laws are described by structure, as of 2026. General education, not legal advice.
 * CSS: intermediate.css (prefix agv-a-); shared pieces (side card, rows, bars, people) live in core.css. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var pct = function (n, d) { return Math.round(n / d * 1000) / 10; };
  var check = function (ok, nm) { if (!ok) throw new Error('ai-governance intermediate ' + nm + ': data drifted'); };
  var finder = function (lines, nm) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error('ai-governance ' + nm + ': note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };
  var paint = function (a, all, on) {
    var keep = {};
    [].concat(on).join(' ').split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    var shown = all.filter(function (k) { return keep[k]; });
    if (shown.length) a.show(shown);
  };
  /* set exactly these modifier classes (from the list `all`) on an element */
  var mods = function (a, id, all, on) { a.rm(id, all.join(' ')); if (on.length) a.add(id, on.join(' ')); };
  var FIG = '<svg class="agv-a-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="agv-a-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<circle class="agv-a-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="agv-a-eye" cx="27" cy="18.5" r="1.8"/><circle class="agv-a-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="agv-a-mo" d="M26.5 25.5 Q32 29.5 37.5 25.5"/></svg>';
  var fig = function (id, x, y, name, role, t) {
    return I(id, x, y, FIG + '<b>' + name + '</b>' + (role ? '<small>' + role + '</small>' : ''), { w: 64, cls: 'agv-a-fig ' + (t || 'gray') + ' hidden' });
  };
  var side = function (id, y) { return I(id, 516, y || 60, '', { w: 264, cls: 'card gray agv-a-side hidden' }); };
  var li = function (html, t) { return '<div class="agv-a-li' + (t ? ' ' + t : '') + '">' + html + '</div>'; };
  var kv = function (k, v, t) { return '<div class="agv-a-kv' + (t ? ' ' + t : '') + '"><i>' + k + '</i><b>' + v + '</b></div>'; };
  var bar = function (lab, n, d, t, shown) {
    return '<div class="agv-a-bar ' + (t || 'blue') + '"><span>' + lab + '</span><span class="agv-a-track"><i style="width:' +
      (n / d * 100).toFixed(1) + '%"></i></span><b>' + (shown === undefined ? n : shown) + '</b></div>';
  };
  var note = function (html) { return '<div class="agv-a-note">' + html + '</div>'; };

  var S = [];

  /* ======================= 1. AI inventory & risk register ======================= */
  var ivCode = [
    '# AI 台帳：ガバナンスできるのは',
    '  見えているものだけ',
    '- 4 つの情報源を調べる：購買記録、経費',
    '  精算、アプリ・プラグイン一覧、アンケート',
    '',
    '# AI の「利用」ごとに 1 行',
    '- 名称 · 責任者 · 目的 · ベンダー/モデル',
    '- 使用データ · 影響を受ける人 · 状態',
    '',
    '# トリアージ：はい/いいえで答える 4 つの質問',
    'P：個人データを使うか？',
    'R：仕事・お金・権利に影響するか？',
    'D：判断を下す、または強く左右するか？',
    'C：顧客に直接接するか？',
    '- R かつ D → 高 · P または C → 中 · それ以外 → 低',
    '',
    '# リスク登録簿：「リスク」ごとに 1 行',
    '- スコア = 発生可能性（1–5）× 影響度（1–5）',
    '- 12 以上 赤 · 6–11 黄 · 1–5 緑',
    '- 対策を加える → 残存リスクを再採点',
    '',
    '# 生きた文書に保つ',
    '- 責任者 + 次回レビュー日を全行に記載',
    '- 更新のタイミング：新しい利用、モデル変更、',
    '  インシデント、四半期レビュー',
    '',
    '一般的な教育目的の情報であり、法的助言ではありません。'
  ];
  var ivAt = finder(ivCode, 'ai-inventory');
  var IV_SRC = [['購買記録', 'blue'], ['経費精算', 'amber'], ['アプリ一覧', 'purple'], ['アンケート', 'green']];
  /* [name, owner, sources, P, R, D, C] — the same 11 uses as in “Why AI Governance” */
  var IV_U = [
    ['CV 選考ツール', 'Kenji · 人事', [0, 3], 1, 1, 1, 0],
    ['サポートチャットボット', 'Ana · サポート', [0, 2, 3], 1, 0, 0, 1],
    ['需要予測', 'Leo · 調達', [0, 3], 0, 0, 0, 0],
    ['返品不正の検知', 'Sami · 店舗', [0], 1, 1, 1, 1],
    ['公開チャットツール', 'Noor · IT', [1], 1, 0, 0, 0],
    ['会議の文字起こし', 'Noor · IT', [2], 1, 0, 0, 0],
    ['価格の提案', 'Eli · 価格設定', [0], 0, 0, 0, 1],
    ['コーディングアシスタント', 'Tao · 開発', [2], 0, 0, 0, 0],
    ['広告コピー作成', 'Rio · マーケ', [1], 0, 0, 0, 0],
    ['翻訳プラグイン', 'Ivy · 運用', [2], 0, 0, 0, 0],
    ['スライド作成', 'Ben · 営業', [1], 0, 0, 0, 0]
  ];
  var IV_SRC_N = IV_SRC.map(function (_, s) { return IV_U.filter(function (u) { return u[2].indexOf(s) >= 0; }).length; });
  check(IV_SRC_N.join() === '5,3,4,3' && IV_U.every(function (u) { return u[2].length > 0; }), 'ai-inventory sources');
  var ivTier = function (u) { return u[4] && u[5] ? 0 : (u[3] || u[6]) ? 1 : 2; };
  var IV_TIER = IV_U.map(ivTier);
  var IV_TN = [0, 1, 2].map(function (t) { return IV_TIER.filter(function (x) { return x === t; }).length; });
  check(IV_TN.join() === '2,4,5', 'ai-inventory tiers');
  var IV_TT = ['red', 'amber', 'green'], IV_TL = ['高', '中', '低'];
  /* risk register: [id, system, risk, L, I, residual L, residual I, control] */
  var IV_R = [
    ['R1', 'CV 選考ツール', '職歴の空白を低く採点する', 3, 5, 2, 5, '空白期間の特徴量を削除 · リリースごとにバイアステスト · 不採用はすべて人が確認'],
    ['R2', 'サポートチャットボット', 'ポリシーで認めていない返金を約束する', 4, 3, 2, 3, 'ポリシー文書だけを根拠に回答 · 例外は人に引き継ぐ'],
    ['R3', '公開チャットツール', '顧客データが貼り付けられる', 3, 4, 1, 4, '利用を遮断 · 承認済み社内ツール · 研修'],
    ['R4', '返品不正の検知', '地域によってフラグが不均等', 3, 4, 3, 4, ''],
    ['R5', '需要予測', '新店舗の開店後に精度がずれる', 3, 2, 3, 2, ''],
    ['R6', '会議の文字起こし', '通知なしに人を録音する', 2, 3, 2, 3, '']
  ];
  var band = function (s) { return s >= 12 ? 'red' : s >= 6 ? 'amber' : 'green'; };
  var IV_SC = IV_R.map(function (r) { return r[3] * r[4]; }), IV_RS = IV_R.map(function (r) { return r[5] * r[6]; });
  check(IV_SC.join() === '15,12,12,12,6,6' && IV_RS.slice(0, 3).join() === '10,6,4', 'ai-inventory scores');
  check(IV_SC.filter(function (s) { return band(s) === 'red'; }).length === 4, 'ai-inventory bands');
  /* heat map geometry: likelihood → x, impact → y (5 at the top) */
  var HM_X = 330, HM_Y = 92, HM_C = 34;
  var hmPos = function (k, L, Im, res) {
    var same = IV_R.map(function (r, j) { return [j, res && j < 3 ? r[5] : r[3], res && j < 3 ? r[6] : r[4]]; })
      .filter(function (q) { return q[1] === L && q[2] === Im; }).map(function (q) { return q[0]; });
    var i = same.indexOf(k), n = same.length;
    var off = n > 1 ? (i === 0 ? -7 : 7) : 0;
    return { x: HM_X + (L - 1) * HM_C + 6 + off, y: HM_Y + (5 - Im) * HM_C + 6 + (n > 1 ? (i === 0 ? -5 : 5) : 0) };
  };
  var IV_DOTS = ids('agv-a-i-d', IV_R.length), IV_RR = ids('agv-a-i-r', IV_R.length);
  var IV_ALL = ['agv-a-i-tbl', 'agv-a-i-side', 'agv-a-i-hm', 'agv-a-i-ax', 'agv-a-i-moral'].concat(ids('agv-a-i-s', 4), IV_DOTS, IV_RR);
  var IV_COLS = ['agv-a-c-own', 'agv-a-c-q', 'agv-a-c-tier'];
  var ivRows = function (a, hot) { IV_U.forEach(function (_, k) { if (hot.indexOf(k) >= 0) a.add('agv-a-i-u' + k, 'agv-a-hot'); else a.rm('agv-a-i-u' + k, 'agv-a-hot'); }); };
  var ivDots = function (a, res) {
    IV_R.forEach(function (r, k) {
      var L = res && k < 3 ? r[5] : r[3], Im = res && k < 3 ? r[6] : r[4], p = hmPos(k, L, Im, res);
      a.move('agv-a-i-d' + k, p.x, p.y); tone(a, 'agv-a-i-d' + k, band(L * Im));
      a.text('agv-a-i-r' + k + 's', res && k < 3 ? '<s>' + IV_SC[k] + '</s> ' + L * Im : IV_SC[k]);
      tone(a, 'agv-a-i-r' + k, band(L * Im));
    });
  };
  var tick = function (v) { return v ? '<i class="agv-a-yes">✓</i>' : '<i class="agv-a-no">·</i>'; };

  S.push({
    level: 'mid', id: 'ai-inventory', title: 'AI 台帳とリスク登録簿', pillar: '運用', file: 'ai-inventory.md',
    tag: 'すべての AI の<b>利用</b>を一覧にし、4 つの質問でトリアージしてから、その<b>リスク</b>を採点し、対策を追跡します。',
    code: ivCode.join('\n'),
    html: svg('') +
      IV_SRC.map(function (s, k) {
        return I('agv-a-i-s' + k, 20 + k * 121, 36, '<i class="agv-a-sd ' + s[1] + '"></i><span>' + s[0] + '</span><b>' + IV_SRC_N[k] + '</b>', { w: 114, h: 34, cls: 'agv-a-src ' + s[1] + ' hidden' });
      }).join('') +
      I('agv-a-i-tbl', 20, 80, '<div class="agv-a-tr agv-a-th"><span>AI 利用</span><span class="agv-a-col-own">責任者</span><span>発見元</span>' +
        '<span class="agv-a-col-q">P</span><span class="agv-a-col-q">R</span><span class="agv-a-col-q">D</span><span class="agv-a-col-q">C</span><span class="agv-a-col-tier">区分</span></div>' +
        IV_U.map(function (u, k) {
          return '<div class="agv-a-tr" id="agv-a-i-u' + k + '"><span><b>' + u[0] + '</b></span><span class="agv-a-col-own">' + u[1] + '</span><span>' +
            IV_SRC.map(function (s, j) { return '<i class="agv-a-sd ' + (u[2].indexOf(j) >= 0 ? s[1] : 'agv-a-off') + '"></i>'; }).join('') + '</span>' +
            [3, 4, 5, 6].map(function (c) { return '<span class="agv-a-col-q">' + tick(u[c]) + '</span>'; }).join('') +
            '<span class="agv-a-col-tier"><em class="agv-a-tg ' + IV_TT[IV_TIER[k]] + '">' + IV_TL[IV_TIER[k]] + '</em></span></div>';
        }).join(''), { w: 480, cls: 'agv-a-tbl hidden' }) +
      IV_R.map(function (r, k) {
        return I('agv-a-i-r' + k, 20, 92 + k * 46, '<span class="agv-a-rid">' + r[0] + '</span><span class="agv-a-rtx"><b>' + r[1] + '</b><small>' + r[2] + '</small></span>' +
          '<span class="agv-a-rsc"><small>L' + r[3] + '×I' + r[4] + '</small><b id="agv-a-i-r' + k + 's">' + IV_SC[k] + '</b></span>', { w: 292, h: 40, cls: 'agv-a-risk gray hidden' });
      }).join('') +
      I('agv-a-i-hm', HM_X, HM_Y, range(25).map(function (c) {
        var L = c % 5 + 1, Im = 5 - Math.floor(c / 5);
        return '<i class="' + band(L * Im) + '"></i>';
      }).join(''), { w: HM_C * 5, h: HM_C * 5, cls: 'agv-a-hm hidden' }) +
      I('agv-a-i-ax', HM_X, HM_Y + HM_C * 5 + 6, '<span>→ 発生可能性</span><span>↑ 影響度</span>', { w: HM_C * 5, cls: 'agv-a-ax hidden' }) +
      IV_R.map(function (r, k) { var p = hmPos(k, r[3], r[4], false); return I('agv-a-i-d' + k, p.x, p.y, r[0], { w: 22, h: 22, cls: 'agv-a-dot ' + band(IV_SC[k]) + ' hidden' }); }).join('') +
      side('agv-a-i-side', 84) +
      moral('agv-a-i-moral', '見つける · 責任者を決める · トリアージする · 採点する · 見直す'),
    steps: [
      { line: ivAt('# AI 台帳', '見えているもの', '- 4 つの情報源を調べる', '精算、アプリ'), say: 'ステップ 1：すべての AI 利用を<b>見つけます</b>。4 つの情報源を合わせると全 ' + IV_U.length + ' 件が見つかります。1 つの情報源だけで見つかるのは最大でも ' + Math.max.apply(null, IV_SRC_N) + '.', run: function (a) {
        mods(a, 'agv-a-i-tbl', IV_COLS, []); ivRows(a, []); ivDots(a, false);
        a.text('agv-a-i-side', '<div class="hd">情報源ごとの発見数</div>' + IV_SRC.map(function (s, k) { return bar(s[0], IV_SRC_N[k], IV_U.length, s[1]); }).join('') +
          note('アンケートだけで見つかったのは ' + IV_SRC_N[3] + '件のみでした。無料ツールは経費精算やブラウザのプラグインに隠れています。'));
        tone(a, 'agv-a-i-side', 'blue');
        paint(a, IV_ALL, ['agv-a-i-tbl', 'agv-a-i-side'].concat(ids('agv-a-i-s', 4)));
      }, wait: 3800 },
      { line: ivAt('# AI の「利用」ごとに 1 行', '- 名称 · 責任者', '- 使用データ'), say: '<b>利用</b>ごとに 1 行を作り、IT 部門だけでなく事業部門にも名前のある<b>責任者</b>を置きます。', run: function (a) {
        mods(a, 'agv-a-i-tbl', IV_COLS, ['agv-a-c-own']); ivRows(a, [0]); ivDots(a, false);
        a.text('agv-a-i-side', '<div class="hd">行 · CV スクリーナー</div>' + kv('責任者', 'Kenji · 人事') + kv('目的', '応募者を順位付け') +
          kv('ベンダー / モデル', 'HireRank（架空）') + kv('データ', '履歴書、テストの点数') + kv('影響を受ける人', '求職者') + kv('状況', '2025 年から稼働中') +
          note('1 つのツールを 2 つの業務に使うなら = 2 行。'));
        tone(a, 'agv-a-i-side', 'blue');
        paint(a, IV_ALL, ['agv-a-i-tbl', 'agv-a-i-side'].concat(ids('agv-a-i-s', 4)));
      }, wait: 3800 },
      { line: ivAt('# トリアージ：', 'P：個人データ', 'R：仕事', 'D：判断', 'C：顧客'), say: 'はい/いいえで答える 4 つの簡単な質問でトリアージします：<b>P</b>：個人データ？ <b>R</b>：権利やお金？ <b>D</b>：判断？ <b>C</b>：顧客対応？', run: function (a) {
        mods(a, 'agv-a-i-tbl', IV_COLS, ['agv-a-c-own', 'agv-a-c-q']); ivRows(a, []); ivDots(a, false);
        a.text('agv-a-i-side', '<div class="hd">4 つの質問</div>' + li('<b>P</b> · 個人データを使うか？') + li('<b>R</b> · 仕事・お金・住居・権利に影響するか？') +
          li('<b>D</b> · 人についての判断を下す、または強く左右するか？') + li('<b>C</b> · 顧客に直接接するか？') + note('1 行あたり 2 分。踏み込んだ作業は後で、必要な所だけで行います。'));
        tone(a, 'agv-a-i-side', 'purple');
        paint(a, IV_ALL, ['agv-a-i-tbl', 'agv-a-i-side'].concat(ids('agv-a-i-s', 4)));
      }, wait: 3800 },
      { line: ivAt('- R かつ D → 高'), say: '簡単なルールで、回答をリスク区分に変換します：<b>' + IV_TN[0] + '</b> 件、限定リスク <b>' + IV_TN[1] + '</b> 件が中リスク、<b>' + IV_TN[2] + '</b> 件が低リスクです。', run: function (a) {
        mods(a, 'agv-a-i-tbl', IV_COLS, ['agv-a-c-own', 'agv-a-c-q', 'agv-a-c-tier']);
        ivRows(a, IV_TIER.map(function (t, k) { return t === 0 ? k : -1; }).filter(function (k) { return k >= 0; })); ivDots(a, false);
        a.text('agv-a-i-side', '<div class="hd">区分のルール</div>' + li('R <b>かつ</b> D → <b>高</b>：詳細レビュー、影響評価', 'red') +
          li('P <b>または</b> C → <b>中</b>：標準レビュー', 'amber') + li('それ以外 → <b>低</b>：簡易チェック', 'green') +
          IV_TL.map(function (t, k) { return bar(t, IV_TN[k], IV_U.length, IV_TT[k]); }).join(''));
        tone(a, 'agv-a-i-side', 'amber');
        paint(a, IV_ALL, ['agv-a-i-tbl', 'agv-a-i-side'].concat(ids('agv-a-i-s', 4)));
      }, wait: 3800 },
      { line: ivAt('# リスク登録簿', '- スコア ='), say: '次は<b>リスク登録簿</b>です。<b>リスク</b>ごとに 1 行で、発生可能性 × 影響度で採点します。職歴の空白へのバイアス：3 × 5 = <b>' + IV_SC[0] + '</b>.', run: function (a) {
        ivDots(a, false);
        a.text('agv-a-i-side', '<div class="hd">採点 · 1 〜 5</div>' + kv('発生可能性 3', '起こり得る') + kv('影響度 5', '不公平な採用判断') +
          kv('スコア', '3 × 5 = ' + IV_SC[0], 'red') + note('台帳 = どんな AI があるか。登録簿 = それで何がまずくなり得るか。'));
        tone(a, 'agv-a-i-side', 'red');
        paint(a, IV_ALL, ['agv-a-i-side'].concat(IV_RR));
        if (!a.instant) IV_RR.forEach(function (id, k) { a.later(k * 140, function () { a.flash(id); }); });
      }, wait: 3800 },
      { line: ivAt('- 12 以上 赤'), say: '<b>ヒートマップ</b>に配置します。4 つのリスクが 12 以上で<b>赤</b>：最優先で対応します。', run: function (a) {
        ivDots(a, false);
        a.text('agv-a-i-side', '<div class="hd">区分帯</div>' + kv('12 – 25', '赤 · すぐ対応', 'red') + kv('6 – 11', '黄 · 計画する', 'amber') + kv('1 – 5', '緑 · 見守る', 'green') +
          note('区分帯は一度決めたら変えないこと。そうすればスコアを時系列で比較できます。'));
        tone(a, 'agv-a-i-side', 'gray');
        paint(a, IV_ALL, ['agv-a-i-side', 'agv-a-i-hm', 'agv-a-i-ax'].concat(IV_RR, IV_DOTS));
      }, wait: 3600 },
      { line: ivAt('- 対策を加える'), say: '<b>対策</b>を加え、残ったリスクを再採点します：R1 ' + IV_SC[0] + ' → ' + IV_RS[0] + ', R2 ' + IV_SC[1] + ' → ' + IV_RS[1] + ', R3 ' + IV_SC[2] + ' → ' + IV_RS[2] + '.', run: function (a) {
        ivDots(a, false);
        a.text('agv-a-i-side', '<div class="hd">対策 → 残存リスク</div>' +
          IV_R.slice(0, 3).map(function (r, k) { return li('<b>' + r[0] + '</b> ' + r[7] + ' · <b>' + IV_SC[k] + ' → ' + IV_RS[k] + '</b>', band(IV_RS[k])); }).join('') +
          note('影響度は変わらないことが多く、対策が下げるのは主に発生可能性です。'));
        tone(a, 'agv-a-i-side', 'green');
        paint(a, IV_ALL, ['agv-a-i-side', 'agv-a-i-hm', 'agv-a-i-ax'].concat(IV_RR, IV_DOTS));
        a.later(400, function () { ivDots(a, true); });
      }, wait: 4000 },
      { line: ivAt('# 生きた文書に保つ', '- 責任者 + 次回レビュー', '- 更新のタイミング：', 'インシデント、四半期'), say: '登録簿は<b>生きた文書</b>です。どの行にも責任者とレビュー日があり、変更やインシデントのたびに更新します。', run: function (a) {
        ivDots(a, true);
        a.text('agv-a-i-side', '<div class="hd">R4 · まだ赤</div>' + kv('責任者', 'Sami · 店舗') + kv('次のステップ', '影響評価') + kv('レビュー期限', '来月末') +
          li('更新のきっかけ：新しい利用 · モデルやベンダーの変更 · インシデント · 四半期ごと') + note('R4 は本格的な影響評価を受けます。次のレッスンです。'));
        tone(a, 'agv-a-i-side', 'amber');
        paint(a, IV_ALL, ['agv-a-i-side', 'agv-a-i-hm', 'agv-a-i-ax'].concat(IV_RR, IV_DOTS));
        a.add('agv-a-i-r3', 'glow');
      }, wait: 3800 },
      { line: ivAt('一般的な教育目的'), say: '見つける、責任者を決める、トリアージする、採点する、見直す。2 つのリストを合わせると「どんな AI があり、それに対して何をしているか？」に答えられます。', run: function (a) {
        ivDots(a, true); a.rm('agv-a-i-r3', 'glow');
        mods(a, 'agv-a-i-tbl', IV_COLS, ['agv-a-c-own', 'agv-a-c-q', 'agv-a-c-tier']); ivRows(a, []);
        a.text('agv-a-i-side', '<div class="hd">2 つのリスト</div>' + kv('台帳', IV_U.length + ' 件の AI 利用') + kv('登録簿', IV_R.length + ' 件のリスク') +
          kv('管理策後も赤', IV_R.filter(function (r, k) { return band(k < 3 ? IV_RS[k] : IV_SC[k]) === 'red'; }).length, 'red') + note('一般的な教育目的の情報であり、法的助言ではありません。'));
        tone(a, 'agv-a-i-side', 'green');
        paint(a, IV_ALL, ['agv-a-i-side', 'agv-a-i-hm', 'agv-a-i-ax', 'agv-a-i-moral'].concat(IV_RR, IV_DOTS));
      }, wait: 4000 }
    ]
  });
  /* the step above shows 1 red after controls (R4) */
  check(IV_R.filter(function (r, k) { return band(k < 3 ? IV_RS[k] : IV_SC[k]) === 'red'; }).length === 1, 'ai-inventory residual');

  /* ======================= 2. AI impact assessments ======================= */
  var iaCode = [
    '# AI 影響評価（AIA）',
    '- リリース前に、大きな変更時にも再実施',
    '- Brightwell の事例：返品不正フラグ',
    '',
    '1. 記述：目的、データ、判断の仕組み',
    '2. 関係者：誰が得をし、誰がリスクを負うか？',
    '3. 害：何がどれほど悪くなり得るか？',
    '4. 測定：現実に近いデータでテスト',
    '5. 軽減：設計を変える',
    '6. 判断：Go / 条件付き Go / No-Go',
    '',
    '# パイロット：返品 2,000 件',
    '- 120 件にフラグ、30 件が不正と確定 → 正解 25%',
    '- 北部 4.0% にフラグ、南部は 8.0%',
    '- 自分たちで決めた上限：格差比 ≤ 1.25',
    '',
    '# 軽減策',
    '- 郵便番号を外す（地域の代理変数）',
    '- フラグ = 確認であり、拒否ではない',
    '- 顧客は説明できる。スタッフ用の台本',
    '- 再テスト：70 件にフラグ、28 件が正解 → 40%',
    '- 北部 3.4%、南部 3.6% → 比 1.06',
    '',
    '# 関連する評価（2026 年時点）',
    '- DPIA：プライバシーリスクが高い場合（GDPR）',
    '- FRIA：EU AI 法に基づき、一部の',
    '  高リスク AI 導入者が実施',
    '',
    '一般的な教育目的の情報であり、法的助言ではありません。'
  ];
  var iaAt = finder(iaCode, 'impact-assessment');
  var IA_PH = ['記述', '人', '害', '測定する', '軽減', '決定'];
  var IA_N = 2000, IA_AREA = 1000, IA_LIMIT = 1.25;
  var IA_B = { north: 40, south: 80, conf: 30 }, IA_A = { north: 34, south: 36, conf: 28 };
  var iaFl = function (r) { return r.north + r.south; };
  var IA_B_FL = iaFl(IA_B), IA_A_FL = iaFl(IA_A);
  var IA_B_P = pct(IA_B.conf, IA_B_FL), IA_A_P = pct(IA_A.conf, IA_A_FL);
  var IA_B_R = Math.round(IA_B.south / IA_B.north * 100) / 100, IA_A_R = Math.round(IA_A.south / IA_A.north * 100) / 100;
  check(IA_B_FL === 120 && IA_A_FL === 70 && IA_B_P === 25 && IA_A_P === 40 && IA_B.north + IA_B.south <= IA_N, 'impact-assessment flags');
  check(IA_B_R === 2 && IA_A_R === 1.06 && IA_B_R > IA_LIMIT && IA_A_R <= IA_LIMIT, 'impact-assessment ratio');
  check(pct(IA_B.north, IA_AREA) === 4 && pct(IA_B.south, IA_AREA) === 8 && pct(IA_A.north, IA_AREA) === 3.4 && pct(IA_A.south, IA_AREA) === 3.6, 'impact-assessment rates');
  var IA_HON_B = IA_B_FL - IA_B.conf, IA_HON_A = IA_A_FL - IA_A.conf;
  check(IA_HON_B === 90 && IA_HON_A === 42, 'impact-assessment honest');
  /* pipeline boxes: [label, sub before, sub after] */
  var IA_BOX = [['返品', 'レジで', 'レジで'], ['モデルスコア', 'リスク 0–100', 'リスク 0–100'], ['フラグ', '高ければ拒否', '確認を依頼'], ['スタッフ', 'フラグに従う', '通常の確認 · 台本'], ['結果', '返金か拒否', '顧客が説明できる']];
  var IA_DATA = ['購入履歴', '返品履歴', '店舗', '郵便番号'];
  var IA_PEOPLE = [['Rin', '顧客', 'blue', 'すばやい返金', '誤って疑われる'], ['Jo', '店舗スタッフ', 'purple', '明確な手順', '気まずい場面'], ['Kai', '不正アナリスト', 'green', '損失が減る', 'スコアを過信'], ['南部エリア', '顧客', 'amber', '北部と同じサービス', '2 倍の頻度でフラグ']];
  var IA_PILLS = ids('agv-a-a-p', 6), IA_BOXES = ids('agv-a-a-b', 5), IA_DC = ids('agv-a-a-c', 4), IA_FIGS = ids('agv-a-a-f', 4), IA_TAGS = ids('agv-a-a-t', 4);
  var IA_PIPE = IA_BOXES.concat(IA_DC, ['agv-a-a-dl']);
  var IA_ALL = ['agv-a-a-side', 'agv-a-a-pilot', 'agv-a-a-dec', 'agv-a-a-moral', 'agv-a-a-dl'].concat(IA_PILLS, IA_BOXES, IA_DC, IA_FIGS, IA_TAGS);
  var iaPh = function (a, k) { a.rm(IA_PILLS, 'agv-a-on agv-a-done'); IA_PILLS.forEach(function (id, j) { if (j < k) a.add(id, 'agv-a-done'); if (j === k) a.add(id, 'agv-a-on'); }); };
  var iaPipe = function (a, after) {
    IA_BOX.forEach(function (b, k) { a.text('agv-a-a-b' + k + 's', after ? b[2] : b[1]); });
    tone(a, ['agv-a-a-b2', 'agv-a-a-b3', 'agv-a-a-b4'], after ? 'green' : 'gray');
    if (after) a.add('agv-a-a-c3', 'agv-a-cut'); else a.rm('agv-a-a-c3', 'agv-a-cut');
  };
  var iaProxy = function (a, on) { tone(a, 'agv-a-a-c3', on ? 'red' : 'gray'); };
  var iaTags = function (a, mode) {
    IA_PEOPLE.forEach(function (p, k) {
      a.text('agv-a-a-t' + k, mode === 'harm' ? '⚠ ' + p[4] : '✓ ' + p[3]);
      tone(a, 'agv-a-a-t' + k, mode === 'harm' ? 'red' : 'green');
    });
  };
  var iaPilot = function (a, after) {
    var r = after ? IA_A : IA_B, fl = after ? IA_A_FL : IA_B_FL, p = after ? IA_A_P : IA_B_P, ra = after ? IA_A_R : IA_B_R;
    a.text('agv-a-a-pilot', '<div class="hd">' + (after ? '変更後の再テスト' : 'パイロット · ' + IA_N.toLocaleString('en') + ' 件の返品') + '</div>' +
      '<div class="agv-a-tiles"><div><b>' + fl + '</b><small>フラグ</small></div><div><b>' + r.conf + '</b><small>不正と確認</small></div>' +
      '<div class="' + (after ? 'green' : 'red') + '"><b>' + p + '%</b><small>正しかったフラグ</small></div></div>' +
      bar('北部 · ' + IA_AREA, r.north, 100, 'blue', pct(r.north, IA_AREA).toFixed(1) + '%') + bar('南部 · ' + IA_AREA, r.south, 100, after ? 'blue' : 'red', pct(r.south, IA_AREA).toFixed(1) + '%') +
      kv('格差比 南部 ÷ 北部', ra.toFixed(2) + (ra > IA_LIMIT ? ' ✗' : ' ✓'), ra > IA_LIMIT ? 'red' : 'green'));
    tone(a, 'agv-a-a-pilot', after ? 'green' : 'red');
  };

  S.push({
    level: 'mid', id: 'impact-assessment', title: 'AI 影響評価', pillar: '評価', file: 'impact-assessment.md',
    tag: '影響評価は<b>誰がどのように害を受け得るか</b>を問い、それを測定して、リリース前に<b>設計を変えます</b>。',
    code: iaCode.join('\n'),
    html: svg(range(4).map(function (k) { var x = 20 + k * 98 + 86; return wire('agv-a-a-w' + k, 'M' + x + ' 192 L' + (x + 10) + ' 192'); }).join('')) +
      IA_PH.map(function (p, k) { return I('agv-a-a-p' + k, 20 + k * 81, 40, '<i>' + (k + 1) + '</i>' + p, { w: 76, h: 32, cls: 'agv-a-ph hidden' }); }).join('') +
      IA_BOX.map(function (b, k) {
        return I('agv-a-a-b' + k, 20 + k * 98, 160, '<b>' + b[0] + '</b><small id="agv-a-a-b' + k + 's">' + b[1] + '</small>', { w: 88, h: 64, cls: 'agv-a-box gray hidden' });
      }).join('') +
      I('agv-a-a-dl', 20, 262, 'モデルが使うデータ', { cls: 'label hidden' }) +
      IA_DATA.map(function (d, k) { return I('agv-a-a-c' + k, 20 + k * 120, 286, d, { w: 112, cls: 'agv-a-mini agv-a-dc gray hidden' }); }).join('') +
      IA_PEOPLE.map(function (p, k) {
        return fig('agv-a-a-f' + k, 46 + k * 120, 140, p[0], p[1], p[2]) +
          I('agv-a-a-t' + k, 20 + k * 120, 270, '', { w: 116, cls: 'agv-a-tag green hidden' });
      }).join('') +
      I('agv-a-a-pilot', 20, 96, '', { w: 480, cls: 'card red agv-a-pilot hidden' }) +
      I('agv-a-a-dec', 20, 96, '<div class="agv-a-stamp">GO · 条件付き</div>' +
        '<div class="agv-a-li green">フラグは確認を求めるだけ。拒否はしない</div>' +
        '<div class="agv-a-li green">格差比を毎月監視。停止条件：&gt; ' + IA_LIMIT + '</div>' +
        '<div class="agv-a-li green">スタッフは研修済み。顧客は説明できる</div>' +
        '<div class="agv-a-sign"><span>Sami · 責任者 ✓</span><span>AI レビュー委員会 ✓</span><span>3 か月後に見直し</span></div>', { w: 480, cls: 'card green agv-a-dec hidden' }) +
      side('agv-a-a-side', 96) +
      moral('agv-a-a-moral', '良い評価は、書類だけでなく設計を変える'),
    steps: [
      { line: iaAt('# AI 影響評価', '- リリース前に', '- Brightwell の事例'), say: 'リスク R4 は赤だったので、返品不正フラグは本格的な<b>AI 影響評価</b>を受けます。6 つのステップを、リリース<b>前</b>に行います。', run: function (a) {
        iaPh(a, -1); iaPipe(a, false); iaProxy(a, false); iaTags(a, 'ben');
        a.text('agv-a-a-side', '<div class="hd">なぜ今？</div>' + li('不正らしく見える返品にモデルがフラグを立てます。') + li('<b>顧客</b>に関わり、一部の人を<b>不公平</b>に扱うおそれがあります。') +
          li('設計を変えるのに最も安上がりなタイミング：出荷前。') + note('目的、データ、モデルが大きく変わったときも、やり直します。'));
        tone(a, 'agv-a-a-side', 'purple');
        paint(a, IA_ALL, ['agv-a-a-side'].concat(IA_PILLS, IA_PIPE));
        a.rm(['agv-a-a-w0', 'agv-a-a-w1', 'agv-a-a-w2', 'agv-a-a-w3'], 'drawn');
        if (!a.instant) a.flash(IA_PILLS);
      }, wait: 3800 },
      { line: iaAt('1. 記述'), say: 'わかりやすく<b>記述</b>します：レジでスコアを出し、スコアが高いと返品にフラグが立ち、スタッフはフラグに従います。', run: function (a) {
        iaPh(a, 0); iaPipe(a, false); iaProxy(a, false); iaTags(a, 'ben');
        a.text('agv-a-a-side', '<div class="hd">1 · 記述</div>' + kv('目的', '返品不正を減らす') + kv('判断するか？', 'フラグ → 拒否（現状）') + kv('データ', IA_DATA.length + ' 項目の入力') +
          note('顧客が読んでわかるように書きます。書けないなら、それ自体が発見事項です。'));
        tone(a, 'agv-a-a-side', 'blue');
        paint(a, IA_ALL, ['agv-a-a-side'].concat(IA_PILLS, IA_PIPE));
        a.draw(['agv-a-a-w0', 'agv-a-a-w1', 'agv-a-a-w2', 'agv-a-a-w3']);
      }, wait: 3600 },
      { line: iaAt('2. 関係者'), say: '<b>関係者</b>：誰が得をし、誰がリスクを負うのか？ 個人だけでなく、グループも含めます。', run: function (a) {
        iaPh(a, 1); iaPipe(a, false); iaProxy(a, false); iaTags(a, 'ben');
        a.rm(['agv-a-a-w0', 'agv-a-a-w1', 'agv-a-a-w2', 'agv-a-a-w3'], 'drawn');
        a.text('agv-a-a-side', '<div class="hd">2 · 関係者</div>' + li('顧客（Rin） · 店舗スタッフ（Jo） · 不正対策チーム（Kai）') + li('グループ：地域の異なる顧客、レシートを持たない高齢の顧客') +
          note('影響を受ける人に聞きます。例：数人の店舗スタッフと顧客パネル。'));
        tone(a, 'agv-a-a-side', 'blue');
        paint(a, IA_ALL, ['agv-a-a-side'].concat(IA_PILLS, IA_FIGS, IA_TAGS));
      }, wait: 3600 },
      { line: iaAt('3. 害'), say: '<b>害</b>：正直な人が誤って疑われる、スタッフがスコアを過信する、そして特定の地域だけがはるかに多くフラグを立てられる。', run: function (a) {
        iaPh(a, 2); iaPipe(a, false); iaProxy(a, false); iaTags(a, 'harm');
        a.rm(['agv-a-a-w0', 'agv-a-a-w1', 'agv-a-a-w2', 'agv-a-a-w3'], 'drawn');
        a.text('agv-a-a-side', '<div class="hd">3 · 害 · 深刻度</div>' + li('正直な顧客が拒否され、恥をかく · <b>高</b>', 'red') +
          li('地域による不平等な扱い · <b>高</b>', 'red') + li('スタッフが考えなくなる · <b>中</b>', 'amber') + li('目的を超えたデータ利用 · <b>中</b>', 'amber'));
        tone(a, 'agv-a-a-side', 'red');
        paint(a, IA_ALL, ['agv-a-a-side'].concat(IA_PILLS, IA_FIGS, IA_TAGS));
      }, wait: 3800 },
      { line: iaAt('4. 測定', '# パイロット：', '- 120 件にフラグ', '- 北部 4.0%', '- 自分たちで決めた上限'), say: 'パイロットで<b>測定</b>します：正しいフラグは <b>' + IA_B_P + '%</b> だけで、南部は北部の <b>' + IA_B_R + '倍</b>の頻度でフラグが立っています。', run: function (a) {
        iaPh(a, 3); iaPipe(a, false); iaProxy(a, false); iaPilot(a, false);
        a.text('agv-a-a-side', '<div class="hd">4 · 測定</div>' + kv('フラグされた正直な顧客', IA_HON_B, 'red') + kv('格差の上限（自社で決定）', '≤ ' + IA_LIMIT) +
          note('フラグの 4 件に 3 件は正直な人に当たっています。上限はパイロットの<b>前</b>に合意しました。'));
        tone(a, 'agv-a-a-side', 'red');
        paint(a, IA_ALL, ['agv-a-a-side', 'agv-a-a-pilot'].concat(IA_PILLS));
      }, wait: 4000 },
      { line: iaAt('5. 軽減', '- 郵便番号を外す', '- フラグ = 確認', '- 顧客は説明できる'), say: '設計を変えて<b>軽減</b>します：<b>郵便番号</b>（地域の代理変数）を外し、フラグの意味を「拒否」ではなく「確認」にします。', run: function (a) {
        iaPh(a, 4); iaProxy(a, true); iaPipe(a, false);
        a.text('agv-a-a-side', '<div class="hd">5 · 軽減</div>' + li('郵便番号を削除：地域の代わりになってしまうため。', 'green') + li('フラグ → 丁寧な台本付きの通常の確認。', 'green') +
          li('顧客は説明でき、判断するのはマネージャー。', 'green') + li('すべてのフラグと結果を記録。', 'green'));
        tone(a, 'agv-a-a-side', 'green');
        paint(a, IA_ALL, ['agv-a-a-side'].concat(IA_PILLS, IA_PIPE));
        a.draw(['agv-a-a-w0', 'agv-a-a-w1', 'agv-a-a-w2', 'agv-a-a-w3']);
        a.later(600, function () { iaPipe(a, true); });
      }, wait: 4000 },
      { line: iaAt('- 再テスト：', '- 北部 3.4%'), say: '<b>再テスト</b>： ' + IA_A_FL + ' 件にフラグが立ち、正解は <b>' + IA_A_P + '%</b>。格差比は <b>' + IA_A_R.toFixed(2) + '</b> に下がり、上限内に収まりました。', run: function (a) {
        iaPh(a, 4); iaProxy(a, true); iaPipe(a, true); iaPilot(a, true);
        a.rm(['agv-a-a-w0', 'agv-a-a-w1', 'agv-a-a-w2', 'agv-a-a-w3'], 'drawn');
        a.text('agv-a-a-side', '<div class="hd">変更前 → 変更後</div>' + kv('フラグ', IA_B_FL + ' → ' + IA_A_FL) + kv('正しいフラグ', IA_B_P + '% → ' + IA_A_P + '%', 'green') +
          kv('フラグされた正直な人', IA_HON_B + ' → ' + IA_HON_A, 'green') + kv('格差比', IA_B_R.toFixed(2) + ' → ' + IA_A_R.toFixed(2), 'green') + note('見つかる不正はわずかに減る（30 → 28）：トレードオフとして記録。'));
        tone(a, 'agv-a-a-side', 'green');
        paint(a, IA_ALL, ['agv-a-a-side', 'agv-a-a-pilot'].concat(IA_PILLS));
      }, wait: 4000 },
      { line: iaAt('6. 判断'), say: '<b>判断</b>：Go、条件付き Go、No-Go のいずれか。責任者が署名し、見直しの日付を決めます。', run: function (a) {
        iaPh(a, 5); iaProxy(a, true); iaPipe(a, true);
        a.rm(['agv-a-a-w0', 'agv-a-a-w1', 'agv-a-a-w2', 'agv-a-a-w3'], 'drawn');
        a.text('agv-a-a-side', '<div class="hd">6 · 判断</div>' + li('<b>Go</b>：設計どおりでリスクは許容範囲') + li('<b>条件付き Go</b>：列挙した対策付きでリリース', 'green') +
          li('<b>No-Go</b>：害が大きすぎる、または測定できない', 'red') + note('誰が、なぜ判断したか、何があれば判断を見直すかを記録します。'));
        tone(a, 'agv-a-a-side', 'green');
        paint(a, IA_ALL, ['agv-a-a-side', 'agv-a-a-dec'].concat(IA_PILLS));
      }, wait: 3800 },
      { line: iaAt('# 関連する評価', '- DPIA', '- FRIA', '高リスク AI 導入者', '一般的な教育目的'), say: '法律で関連する評価が求められることがあります（2026 年時点）：プライバシーリスクが高い場合は<b>DPIA</b>、一部の高リスク AI には<b>FRIA</b>。1 つにまとめた AIA で両方に活用できます。', run: function (a) {
        iaPh(a, 6); iaProxy(a, true); iaPipe(a, true);
        a.rm(['agv-a-a-w0', 'agv-a-a-w1', 'agv-a-a-w2', 'agv-a-a-w3'], 'drawn');
        a.text('agv-a-a-side', '<div class="hd">関連（2026 年時点）</div>' + li('<b>DPIA</b> · GDPR のデータ保護影響評価。処理が人に高いリスクをもたらすおそれがある場合') +
          li('<b>FRIA</b> · EU AI 法の基本権影響評価。高リスク AI の一部の導入者（例：公的機関）が対象') + note('どれが該当するかはプライバシー・法務チームと確認してください。一般的な教育目的の情報であり、法的助言ではありません。'));
        tone(a, 'agv-a-a-side', 'gray');
        paint(a, IA_ALL, ['agv-a-a-side', 'agv-a-a-dec', 'agv-a-a-moral'].concat(IA_PILLS));
      }, wait: 4200 }
    ]
  });

  /* ======================= 3. Model cards & transparency ======================= */
  var tdCode = [
    '# 透明性：適切な情報を、',
    '  適切な相手に、適切なタイミングで',
    '',
    '# 4 種類の読み手、4 種類の文書',
    '- ユーザー → 利用時点での通知',
    '- 判断の対象となる人 → 理由 + 異議申立て',
    '- レビュー担当者 → モデルカード',
    '- 監査人/規制当局 → 技術文書',
    '',
    '# モデルカード（Mitchell et al., 2019）',
    '- 想定用途 · 対象外の用途',
    '- データ · 「グループ別」の評価',
    '- 限界 · 責任者 · バージョンと日付',
    '- データシートはデータセットについて同じことをする',
    '',
    '# Brightwell Helper、言語別',
    '- EN 94.0% · JA 88.0% · ES 81.0%',
    '- 全体 90.9% がスペイン語の差を隠す',
    '',
    '# 正確に保つ',
    '- カードを更新：リリースのたびに',
    '- 古いカードは、ないより悪い',
    '',
    '# 法律（2026 年時点）：例としてEU AI 法は',
    '  チャットボットの開示、AI メディアの表示、',
    '  高リスクシステムの文書化を求める',
    '',
    '一般的な教育目的の情報であり、法的助言ではありません。'
  ];
  var tdAt = finder(tdCode, 'transparency-docs');
  var TD_AUD = [['ユーザー', '利用する時点で', 'AI 通知', 'blue'], ['判断の対象となる人', '判断が下されたとき', '理由 + 異議申立ての方法', 'purple'],
    ['社内レビュー担当者', 'リリース前、リリースごと', 'モデルカード', 'green'], ['監査人 &amp; 規制当局', '求めに応じて', '技術文書', 'amber']];
  /* evaluation by language: [label, correct, total] */
  var TD_EV = [['英語', 470, 500], ['日本語', 176, 200], ['スペイン語', 81, 100]];
  var TD_ACC = TD_EV.map(function (e) { return pct(e[1], e[2]); });
  var TD_ALLC = sum(TD_EV.map(function (e) { return e[1]; })), TD_ALLN = sum(TD_EV.map(function (e) { return e[2]; }));
  var TD_OV = pct(TD_ALLC, TD_ALLN);
  check(TD_ACC.join() === '94,88,81' && TD_ALLN === 800 && TD_OV === 90.9, 'transparency-docs eval');
  var TD_BAR = 90;
  check(TD_ACC.filter(function (x) { return x < TD_BAR; }).length === 2 && TD_OV > TD_BAR, 'transparency-docs bar');
  var TD_SEC = [['想定された用途', 'Brightwell の顧客からの注文・配送・返品に関する質問に答える'],
    ['対象外', '医療・法律・金銭に関する助言 · ポリシーを超える返金の判断 · 16 歳未満の人'],
    ['データ', 'ヘルプセンター記事 + 過去のチャット 3 万件（個人データは削除済み）'],
    ['評価', ''],
    ['限界', 'スペイン語は弱い · 配達日を誤ることがある · チャット間の記憶なし'],
    ['責任者 · バージョン', 'Ana · サポート · v2.3 · 2026-11 更新']];
  var TD_ROWS = ids('agv-a-t-a', 4), TD_SECS = ids('agv-a-t-s', TD_SEC.length);
  var TD_ALL = ['agv-a-t-side', 'agv-a-t-card', 'agv-a-t-moral'].concat(TD_ROWS);
  var tdRow = function (a, k) { TD_ROWS.forEach(function (id, j) { a.rm(id, 'glow dim'); if (k >= 0) a.add(id, j === k ? 'glow' : 'dim'); }); };
  var tdSec = function (a, ks) { TD_SECS.forEach(function (id, j) { a.rm(id, 'agv-a-hot dim'); if (ks.length) a.add(id, ks.indexOf(j) >= 0 ? 'agv-a-hot' : 'dim'); }); };
  var tdBars = function (a, on) { TD_EV.forEach(function (_, k) { a.css('agv-a-t-e' + k, 'width', on ? TD_ACC[k] + '%' : '0%'); }); };
  var tdVer = function (a, stale) { a.text('agv-a-t-ver', stale ? 'v2.2 · 英語のみ ✗ 古い' : 'v2.3 · 2026-11'); tone(a, 'agv-a-t-ver', stale ? 'red' : 'green'); };

  S.push({
    level: 'mid', id: 'transparency-docs', title: 'モデルカードと透明性', pillar: '透明性', file: 'transparency.md',
    tag: '人によって必要な事実は違います：ユーザーには<b>通知</b>、判断の対象となる人には<b>理由</b>、レビュー担当者には<b>モデルカード</b>。',
    code: tdCode.join('\n'),
    html: svg('') +
      TD_AUD.map(function (r, k) {
        return I('agv-a-t-a' + k, 20, 64 + k * 80, '<span class="agv-a-aud"><b>' + r[0] + '</b><small>' + r[1] + '</small></span><span class="agv-a-arr">→</span><span class="agv-a-doc">' + r[2] + '</span>',
          { w: 480, h: 66, cls: 'agv-a-lad ' + r[3] + ' hidden' });
      }).join('') +
      I('agv-a-t-card', 20, 40, '<div class="agv-a-mch"><b>モデルカード · Brightwell Helper</b><em id="agv-a-t-ver" class="green">v2.3 · 2026-11</em></div>' +
        TD_SEC.map(function (s, k) {
          return '<div class="agv-a-mcs" id="agv-a-t-s' + k + '"><i>' + s[0] + '</i>' + (k === 3 ?
            '<div class="agv-a-ev">' + TD_EV.map(function (e, j) {
              return '<div class="agv-a-evr' + (TD_ACC[j] < TD_BAR ? ' agv-a-low' : '') + '"><span>' + e[0] + ' · n=' + e[2] + '</span><span class="agv-a-track"><i id="agv-a-t-e' + j + '" style="width:0%"></i></span><b>' + TD_ACC[j].toFixed(1) + '%</b></div>';
            }).join('') + '<div class="agv-a-evr agv-a-ovr"><span>全体 · n=' + TD_ALLN + '</span><span></span><b>' + TD_OV.toFixed(1) + '%</b></div></div>' :
            '<span>' + s[1] + '</span>') + '</div>';
        }).join(''), { w: 480, cls: 'agv-a-mc hidden' }) +
      side('agv-a-t-side', 64) +
      moral('agv-a-t-moral', '短く、平易に、正直に、最新に。そして読み手に向けて書く'),
    steps: [
      { line: tdAt('# 透明性：', '適切な相手に', '# 4 種類の読み手'), say: '透明性とは、1 つの長い文書のことではありません。それぞれの<b>読み手</b>に、必要なときに<b>適切な情報</b>を届けることです。', run: function (a) {
        tdRow(a, -1); tdSec(a, []); tdBars(a, false); tdVer(a, false);
        a.text('agv-a-t-side', '<div class="hd">1 つのシステム · 4 種類の読み手</div>' + li('Brightwell Helper：サポート用チャットボット。') + li('読み手ごとに必要な詳しさが違います。') +
          note('このレッスンでは、ほかのコースで簡単に触れたモデルカードをさらに掘り下げます：誰が何を読むのか、そしてどう正確に保つのか。'));
        tone(a, 'agv-a-t-side', 'gray');
        paint(a, TD_ALL, ['agv-a-t-side'].concat(TD_ROWS));
      }, wait: 3800 },
      { line: tdAt('- ユーザー →'), say: '<b>ユーザー</b>には、AI に接する場所で短い通知が必要です：AI であること、間違えることがあること、人につながる方法。', run: function (a) {
        tdRow(a, 0); tdSec(a, []); tdBars(a, false); tdVer(a, false);
        a.text('agv-a-t-side', '<div class="hd">AI 通知 · チャット内</div>' +
          '<div class="agv-a-chat"><b>Helper</b>こんにちは、Brightwell の<u>AI アシスタント</u>です。間違えることがあります。「person」と入力するとスタッフにつながります。</div>' +
          li('平易な言葉で、フッターではなく冒頭に。', 'blue') + li('チャットのデータがどう扱われるかを伝える。', 'blue'));
        tone(a, 'agv-a-t-side', 'blue');
        paint(a, TD_ALL, ['agv-a-t-side'].concat(TD_ROWS));
      }, wait: 3800 },
      { line: tdAt('- レビュー担当者 →', '# モデルカード', '- データシート'), say: '<b>レビュー担当者</b>には<b>モデルカード</b>：モデルの用途、テスト方法、失敗する場面をまとめた、短い標準形式の要約です。', run: function (a) {
        tdSec(a, []); tdBars(a, true); tdVer(a, false);
        a.text('agv-a-t-side', '<div class="hd">モデルカード</div>' + li('Mitchell et al.（2019）が提案。') + li('<b>データセットのためのデータシート</b>（Gebru et al.）は、データについて同じことをします。') +
          li('<b>システムカード</b>は、複数のモデルで作られた製品全体を説明します。') + note('1〜2 ページ。詳細はリンクし、貼り付けない。'));
        tone(a, 'agv-a-t-side', 'green');
        paint(a, TD_ALL, ['agv-a-t-side', 'agv-a-t-card']);
      }, wait: 3800 },
      { line: tdAt('- 想定用途'), say: '何の<b>ため</b>のものかを書き、同じくらい明確に、何のため<b>ではない</b>かも書きます。対象外の用途を書くことで、誤用を始まる前に防げます。', run: function (a) {
        tdSec(a, [0, 1]); tdBars(a, true); tdVer(a, false);
        a.text('agv-a-t-side', '<div class="hd">対象外の用途が重要な理由</div>' + li('あるチームが、ポリシーを超える返金を Helper に判断させようとしました。カードにはすでに「不可」と書いてあります。', 'red') +
          li('リスク区分とつながる：新しい利用には新しいレビューが必要。') + note('用途は「カスタマーサービス」ではなく、具体的なタスクとして書きます。'));
        tone(a, 'agv-a-t-side', 'green');
        paint(a, TD_ALL, ['agv-a-t-side', 'agv-a-t-card']);
      }, wait: 3800 },
      { line: tdAt('- データ · 「グループ別」の評価', '# Brightwell Helper、言語別', '- EN 94.0%', '- 全体'), say: '結果は<b>グループ別</b>に報告します。全体の <b>' + TD_OV.toFixed(1) + '%</b> は問題なさそうに見えますが、スペイン語は <b>' + TD_ACC[2].toFixed(1) + '%</b>.', run: function (a) {
        tdSec(a, [2, 3]); tdVer(a, false);
        a.text('agv-a-t-side', '<div class="hd">正答 · テストセット</div>' + TD_EV.map(function (e, k) { return kv(e[0], e[1] + ' / ' + e[2] + ' = ' + TD_ACC[k].toFixed(1) + '%', TD_ACC[k] < TD_BAR ? 'amber' : ''); }).join('') +
          kv('全体', TD_ALLC + ' / ' + TD_ALLN + ' = ' + TD_OV.toFixed(1) + '%') + note('英語がテストの ' + Math.round(TD_EV[0][2] / TD_ALLN * 100) + '% を占めるため、ほかの言語の結果が埋もれてしまいます。'));
        tone(a, 'agv-a-t-side', 'amber');
        paint(a, TD_ALL, ['agv-a-t-side', 'agv-a-t-card']);
        tdBars(a, false); a.later(300, function () { tdBars(a, true); });
      }, wait: 4200 },
      { line: tdAt('- 限界'), say: '<b>限界</b>と、それへの対応を正直に書きます：スペイン語のチャットは、回答に 1 回失敗すると人につながるようになりました。', run: function (a) {
        tdSec(a, [4, 5]); tdBars(a, true); tdVer(a, false);
        a.text('agv-a-t-side', '<div class="hd">限界 → 対応</div>' + li('スペイン語が弱い → 早めに人に引き継ぐ。次のリリースでスペイン語の学習データを増やす。', 'green') +
          li('配達日の誤り → 日付は注文システムからのみ読み取る。', 'green') + note('名前のある責任者とバージョンが、カードの説明責任を担保します。'));
        tone(a, 'agv-a-t-side', 'green');
        paint(a, TD_ALL, ['agv-a-t-side', 'agv-a-t-card']);
      }, wait: 3800 },
      { line: tdAt('- 判断の対象となる人'), say: '<b>判断</b>の影響を受ける人には、理解できる<b>理由</b>と、それに<b>異議を申し立てる</b>方法が必要です。', run: function (a) {
        tdRow(a, 1); tdSec(a, []); tdBars(a, true); tdVer(a, false);
        a.text('agv-a-t-side', '<div class="hd">返品確認 · Rin に表示される内容</div>' +
          '<div class="agv-a-chat"><b>店舗からのお知らせ</b>レシートと商品が一致しないため、返品には簡単な通常の確認が必要です。ご説明いただけます。判断はマネージャーが行います。</div>' +
          li('主な理由を平易な言葉で。', 'purple') + li('誰が判断し、どう異議を申し立てるか。', 'purple'));
        tone(a, 'agv-a-t-side', 'purple');
        paint(a, TD_ALL, ['agv-a-t-side'].concat(TD_ROWS));
      }, wait: 3800 },
      { line: tdAt('# 正確に保つ', '- カードを更新', '- 古いカード'), say: 'カードを<b>正確に</b>保ちます。カード v2.2 は日本語対応の開始後も「英語のみ」のままでした。<b>古い</b>カードはレビュー担当者を誤らせます。', run: function (a) {
        tdSec(a, [5]); tdBars(a, true); tdVer(a, true);
        a.text('agv-a-t-side', '<div class="hd">変更履歴</div>' + kv('v2.2', '英語のみ', 'red') + kv('v2.3', '+ 日本語、スペイン語', 'green') +
          li('カードは、モデルと同じリリースチェックリストで更新します。') + note('コードと一緒に保管し、カードもバージョン管理します。'));
        tone(a, 'agv-a-t-side', 'red');
        paint(a, TD_ALL, ['agv-a-t-side', 'agv-a-t-card']);
        a.later(900, function () { tdVer(a, false); });
      }, wait: 4000 },
      { line: tdAt('- 監査人/規制当局', '# 法律（2026 年時点）', 'チャットボットの開示', '高リスクシステムの文書化', '一般的な教育目的'), say: '法律は義務を増やしつつあります（2026 年時点）：チャットボットの<b>開示</b>、AI 生成メディアへの<b>表示</b>、高リスクシステムの<b>技術文書</b>の保持。', run: function (a) {
        tdRow(a, 3); tdSec(a, []); tdBars(a, true); tdVer(a, false);
        a.text('agv-a-t-side', '<div class="hd">透明性の「見せかけ」を避ける</div>' + li('誰も読まない 40 ページの PDF ✗', 'red') + li('短く、平易で、見つけやすく、最新 ✓', 'green') +
          note('義務は法律と役割によって異なります。一般的な教育目的の情報であり、法的助言ではありません。'));
        tone(a, 'agv-a-t-side', 'amber');
        paint(a, TD_ALL, ['agv-a-t-side', 'agv-a-t-moral'].concat(TD_ROWS));
      }, wait: 4200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ai-inventory': {
      facts: [
        ['AI 台帳', 'AI の利用ごとに 1 行：名称、責任者、目的、ベンダー/モデル、データ、影響を受ける人、状態、最終レビュー日'],
        ['情報源', '購買記録、経費精算、アプリ・プラグイン一覧、シングルサインオンのログ、短いチーム向けアンケート'],
        ['トリアージ', 'いくつかのはい/いいえの質問（個人データ、権利やお金、判断での役割、顧客対応）で、各利用をレビューのレベルに振り分ける'],
        ['リスク登録簿', 'リスクごとに 1 行：発生可能性 × 影響度、対策、残存スコア、責任者、レビュー日'],
        ['なぜ重要か', '多くのフレームワークや規格（例：NIST AI RMF の「Map」、ISO/IEC 42001）は、自社にどんな AI があるかを把握していることを求める。一般的な教育目的の情報であり、法的助言ではない']
      ],
      pitfalls: [
        '利用ではなくツールを一覧にすること。2 つの目的に使う 1 つのツールには、2 つの異なるリスクがあります。',
        '責任者が IT 部門にしかいないこと。結果には事業部門の責任者が責任を持つ必要があります。',
        '一度採点したきり見直さないこと。登録簿は四半期もたたずに古くなります。',
        '1〜5 のスコアを精密な科学として扱うこと。これは順位付けと議論のための方法であり、測定ではありません。',
        '効果を確認せずに、書類の上だけで対策を加えること。'
      ],
      uses: [
        'AI ガバナンスプログラムの最初の 30 日間。',
        '顧客からの質問票への回答：「当社のデータを処理する AI システムを列挙してください」。',
        '監査や、ISO/IEC 42001 などの認証への準備。'
      ],
      interview: [
        { q: 'AI 台帳がまったくない会社で、どうやって台帳を作りますか？', a: '購買記録、経費精算、アプリ・プラグイン一覧、サインオンのログ、短いアンケートなど複数の情報源を組み合わせ、<b>利用</b>ごとに 1 行を、名前のある事業部門の責任者とともに記録します。それぞれをいくつかのはい/いいえの質問でトリアージし、詳細レビューは高リスクの利用だけに行います。' },
        { q: '固有リスクと残存リスクの違いは何ですか？', a: '<b>固有</b>リスクは対策前のスコアで、<b>残存</b>リスクは実際に機能する対策を講じた後に残るものです。対策は通常、発生可能性を下げますが、影響度は変わらないことが多いため、黄のままのリスクもあります。' }
      ]
    },
    'impact-assessment': {
      facts: [
        ['手順', '記述 · 関係者 · 害 · 測定 · 軽減 · 判断（そして見直し）'],
        ['タイミング', 'リリース前、そして目的・データ・モデル・状況が大きく変わったときに再度'],
        ['判断の選択肢', 'Go · 条件付き Go · No-Go。説明責任を持つ責任者が署名する'],
        ['関連（2026 年時点）', '処理が人に高いリスクをもたらすおそれがある場合の GDPR の DPIA。公的機関など、高リスクシステムの一部の導入者に求められるEU AI 法の基本権影響評価（FRIA）'],
        ['Proxy', '保護対象またはセンシティブな属性の代わりになる特徴量（例：地域や出身の代わりになる郵便番号）'],
        ['メモ', 'レッスンの格差上限 1.25 は Brightwell が選んだ値であり、法的な基準値ではない。一般的な教育目的の情報であり、法的助言ではない']
      ],
      pitfalls: [
        'リリース後に書式を埋めること。それでは何も変えられません。',
        '現実的なデータで測定せずに、害を列挙するだけで終わること。',
        '全体の精度だけを見て、グループ間の差を見落とすこと。',
        '影響を受ける人に相談せず、作ったチームだけで進めること。',
        '「条件付き Go」を「Go」として扱い、条件を一度も確認しないこと。'
      ],
      uses: [
        '顧客、従業員、市民についての判断を左右するあらゆる AI。',
        'プライバシー評価と組み合わせ、チームが 1 つにまとめた文書に記入できるようにする。',
        '調達：評価に必要な証拠をベンダーに求める。'
      ],
      interview: [
        { q: 'パイロットで、ある地域が別の地域の 2 倍の頻度でフラグを立てられています。どうしますか？', a: '代理変数（例：郵便番号）を探し、基準となる発生率が本当に違うのかを確認し、設計を変え（代理変数を外す、フラグを拒否ではなく確認にする、本人が説明できるようにする）、事前に合意した上限に照らして<b>再測定</b>します。トレードオフと判断を記録します。' },
        { q: 'AI 影響評価は DPIA とどう違いますか？', a: 'DPIA は個人データの処理によるリスクに焦点を当てます。AIA はより広く、公平性、安全性、過度の依存、グループへの影響を見ます。個人データがほとんど関わらない場合でも同様です。多くのチームは両方をカバーする 1 つの統合評価を行っています。' }
      ]
    },
    'transparency-docs': {
      facts: [
        ['読み手', 'ユーザー（AI 通知） · 判断の対象となる人（理由 + 異議申立て） · レビュー担当者（モデルカード） · 監査人と規制当局（技術文書）'],
        ['モデルカード', 'Mitchell et al., 2019：想定用途、対象外の用途、データ、グループ別の評価、限界、責任者、バージョン'],
        ['データセットのためのデータシート', 'Gebru et al.：データセットがなぜ・どのように作られたか、何が含まれているか、その限界'],
        ['層別評価（disaggregated evaluation）', '結果はグループ別または言語別に報告する。平均は弱いグループを隠すことがある'],
        ['法律（2026 年時点）', '例としてEU AI 法には、AI とやり取りしていることを人に伝える義務、AI 生成コンテンツに表示を付ける義務、高リスクシステムの技術文書を保持する義務が含まれる。一般的な教育目的の情報であり、法的助言ではない']
      ],
      pitfalls: [
        '透明性の「見せかけ」：誰も見つけられず読めない長い文書。',
        '全体のスコアしか報告しないこと。',
        'モデルが変わった後も更新されないカード。',
        '利用する時点ではなく、利用規約の中に隠された通知。',
        '特徴量を並べるだけで、判断に異議を申し立てる方法を示さない説明。'
      ],
      uses: [
        'リリースレビュー：モデルカードはレビュー担当者が最初に読む文書です。',
        'ベンダー評価：提供者のモデルカードやシステムカードを求めます。',
        '顧客の信頼：平易な言葉の AI 通知とヘルプページ。'
      ],
      interview: [
        { q: 'サポート用チャットボットのモデルカードには何を書きますか？', a: '想定用途と対象外の用途、学習データとテストデータ、<b>言語別または顧客グループ別</b>の結果、既知の限界とそれへの対応、責任者、そしてバージョンと日付です。' },
        { q: 'モデルの全体の精度は 91% です。なぜそれだけでは不十分なのですか？', a: '平均はグループを隠します。テストの大半が 1 つの言語なら、弱い言語は平均をほとんど動かしません。グループごとに分けて報告し、すべてのグループが満たすべき基準を設けます。' }
      ]
    }
  });
})();
