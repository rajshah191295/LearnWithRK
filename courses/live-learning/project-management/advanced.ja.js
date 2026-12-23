/* Project Management track — Advanced lessons (level 'adv'): earned value, change control, quality planning.
 * Builder B. Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); each step highlights
 * the note line(s) it illustrates (0-indexed, looked up by text with `at`, which throws if a line is missing).
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest; lit() does the
 * same for chart lines), so a deep link or fast-forward lands on the same picture as live playback.
 * All numbers shown come from the fixed data below and are checked (throw on drift).
 * People and companies are fictional. CSS: advanced.css (every class and id prefixed pmg-b-); the generic
 * pmg-b- helper classes in advanced.css are also used by realworld.js. */
(function () {
  'use strict';
  var I = LL.item;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };

  var finder = function (lines) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error('project-management advanced: note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };
  var words = function (s) { return String(s).split(/\s+/).filter(Boolean); };
  /* show exactly the ids in `on` among `all` */
  var paint = function (a, all, on) {
    var keep = {};
    words(on).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (words(on).length) a.show(words(on));
  };
  /* switch on exactly the svg parts in `on` among `all` (class pmg-b-on: draws lines, fades in labels) */
  var lit = function (a, all, on) {
    a.rm(all, 'pmg-b-on');
    if (words(on).length) a.add(words(on), 'pmg-b-on');
  };
  var near = function (x, y) { return Math.abs(x - y) < 1e-9; };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var li = function (html, cls) { return '<div class="pmg-b-li ' + (cls || '') + '">' + html + '</div>'; };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var cap = function (t) { return '<div class="pmg-b-cap">' + t + '</div>'; };
  var sgn = function (v) { return (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v); };

  var S = [];

  /* ======================= 1. Earned value ======================= */
  var evCode = [
    '# アーンドバリュー · 計画どおりか？',
    'BAC 完成時総予算：100k、10 週',
    '',
    '# 基準日の 3 つの数字',
    'PV 計画価値：今までに予定していた作業',
    'EV 出来高：実際に終わった作業の予算',
    'AC 実コスト：その作業に実際にかかったコスト',
    '',
    '# 差異（マイナス = 悪い）',
    'SV = EV − PV → スケジュール',
    'CV = EV − AC → コスト',
    '',
    '# 指数（1 未満 = 悪い）',
    'SPI = EV / PV · CPI = EV / AC',
    '',
    '# 予測（この傾向が続けば）',
    'EAC = BAC / CPI · ETC = EAC − AC',
    'TCPI = (BAC − EV) / (BAC − AC)',
    '',
    '# 正直な進捗',
    '- 完了した作業だけを計上する（0/100 ルール）',
    '- 比率だけでなく言葉で伝える'
  ];
  var evAt = finder(evCode);
  /* cumulative values in k per week; PV runs to week 10, EV and AC are known up to the status date (week 5) */
  var EV_PV = [0, 6, 14, 24, 36, 50, 62, 74, 85, 94, 100];
  var EV_EV = [0, 5, 12, 20, 30, 40];
  var EV_AC = [0, 6, 13, 22, 35, 48];
  var EV_WEEKS = 10, EV_NOW = 5;
  /* work packages: [name, budget k, done 0/1] — EV = budget of finished packages (0/100 rule) */
  var EV_TASKS = [['設計', 10, 1], ['データモデル', 10, 1], ['API', 20, 1], ['画面', 20, 0], ['テスト', 25, 0], ['公開', 15, 0]];
  var BAC = EV_PV[EV_WEEKS];
  var PV = EV_PV[EV_NOW], EV = EV_EV[EV_NOW], AC = EV_AC[EV_NOW];
  var SV = EV - PV, CV = EV - AC, SPI = EV / PV, CPI = EV / AC;
  var EAC = BAC / CPI, ETC = EAC - AC, VAC = BAC - EAC, TCPI = (BAC - EV) / (BAC - AC);
  var EV_FIN = EV_WEEKS / SPI;
  (function () {
    if (sum(EV_TASKS.map(function (t) { return t[1]; })) !== BAC) throw new Error('earned-value: task budgets');
    if (sum(EV_TASKS.map(function (t) { return t[1] * t[2]; })) !== EV) throw new Error('earned-value: EV from tasks');
    if (BAC !== 100 || PV !== 50 || EV !== 40 || AC !== 48) throw new Error('earned-value: data');
    if (SV !== -10 || CV !== -8 || !near(SPI, 0.8) || !near(+CPI.toFixed(2), 0.83)) throw new Error('earned-value: indexes');
    if (!near(EAC, 120) || !near(ETC, 72) || !near(VAC, -20) || +TCPI.toFixed(2) !== 1.15 || !near(EV_FIN, 12.5)) throw new Error('earned-value: forecasts');
  })();
  /* chart geometry (inside a 480 x 340 svg) */
  var CX = function (w) { return 50 + w * 30; }, CY = function (v) { return 300 - v * 1.9; };
  var pts = function (arr) { return arr.map(function (v, w) { return CX(w).toFixed(1) + ',' + CY(v).toFixed(1); }).join(' '); };
  var evSvg = (function () {
    var g = '';
    [0, 25, 50, 75, 100, 125].forEach(function (v) {
      g += '<line class="pmg-b-gr" x1="50" x2="446" y1="' + CY(v) + '" y2="' + CY(v) + '"/>' +
        '<text class="pmg-b-tx pmg-b-r" x="42" y="' + (CY(v) + 4) + '">' + v + '</text>';
    });
    for (var w = 0; w <= 13; w += 1) if (w % 2 === 0 || w === 13) g += '<text class="pmg-b-tx pmg-b-m" x="' + CX(w) + '" y="318">' + w + '</text>';
    g += '<text class="pmg-b-tx" x="446" y="334" text-anchor="end">週</text>' +
      '<text class="pmg-b-tx" x="8" y="40">k</text>' +
      '<line class="pmg-b-axl" x1="50" y1="300" x2="446" y2="300"/><line class="pmg-b-axl" x1="50" y1="300" x2="50" y2="46"/>';
    var nx = CX(EV_NOW);
    g += '<line id="pmg-b-e-now" class="pmg-b-sv pmg-b-nowl" x1="' + nx + '" x2="' + nx + '" y1="52" y2="300"/>' +
      '<text id="pmg-b-e-nowt" class="pmg-b-sv pmg-b-tx pmg-b-m" x="' + nx + '" y="48">今日 · 週 ' + EV_NOW + '</text>' +
      '<line id="pmg-b-e-bac" class="pmg-b-sv pmg-b-refl" x1="50" x2="446" y1="' + CY(BAC) + '" y2="' + CY(BAC) + '"/>' +
      '<text id="pmg-b-e-bact" class="pmg-b-sv pmg-b-tx pmg-b-b" x="56" y="' + (CY(BAC) - 5) + '">BAC ' + BAC + '</text>' +
      '<polyline id="pmg-b-e-pv" class="pmg-b-ln pmg-b-pv" pathLength="1" points="' + pts(EV_PV) + '"/>' +
      '<polyline id="pmg-b-e-ac" class="pmg-b-ln pmg-b-ac" pathLength="1" points="' + pts(EV_AC) + '"/>' +
      '<polyline id="pmg-b-e-ev" class="pmg-b-ln pmg-b-ev" pathLength="1" points="' + pts(EV_EV) + '"/>' +
      /* SV and CV brackets at the status date */
      '<line id="pmg-b-e-svb" class="pmg-b-sv pmg-b-brk pmg-b-red" x1="' + (nx + 5) + '" x2="' + (nx + 5) + '" y1="' + CY(EV) + '" y2="' + CY(PV) + '"/>' +
      '<text id="pmg-b-e-svt" class="pmg-b-sv pmg-b-tx pmg-b-b pmg-b-red" x="' + (nx + 22) + '" y="' + (CY(EV) - 4) + '">SV ' + sgn(SV) + '</text>' +
      '<line id="pmg-b-e-cvb" class="pmg-b-sv pmg-b-brk pmg-b-amb" x1="' + (nx + 13) + '" x2="' + (nx + 13) + '" y1="' + CY(EV) + '" y2="' + CY(AC) + '"/>' +
      '<text id="pmg-b-e-cvt" class="pmg-b-sv pmg-b-tx pmg-b-b pmg-b-amb" x="' + (nx + 22) + '" y="' + (CY(EV) + 14) + '">CV ' + sgn(CV) + '</text>' +
      /* forecast */
      '<line id="pmg-b-e-fc" class="pmg-b-sv pmg-b-fcl" x1="' + nx + '" y1="' + CY(AC) + '" x2="' + CX(EV_FIN) + '" y2="' + CY(EAC) + '"/>' +
      '<line id="pmg-b-e-eac" class="pmg-b-sv pmg-b-refl pmg-b-red" x1="50" x2="446" y1="' + CY(EAC) + '" y2="' + CY(EAC) + '"/>' +
      '<text id="pmg-b-e-eact" class="pmg-b-sv pmg-b-tx pmg-b-b pmg-b-red" x="56" y="' + (CY(EAC) - 5) + '">EAC ' + EAC + '</text>' +
      '<text id="pmg-b-e-fint" class="pmg-b-sv pmg-b-tx pmg-b-b pmg-b-red" x="446" y="' + (CY(EAC) - 6) + '" text-anchor="end">完了 ≈ 週 ' + EV_FIN + '</text>';
    /* legend */
    [['pv', 'PV 計画価値'], ['ev', 'EV 出来高'], ['ac', 'AC 実コスト']].forEach(function (l, k) {
      g += '<g id="pmg-b-e-lg' + k + '" class="pmg-b-sv"><line class="pmg-b-lgl pmg-b-' + l[0] + '" x1="' + (300 + 0) + '" x2="' + 322 + '" y1="' + (232 + k * 20) + '" y2="' + (232 + k * 20) + '"/>' +
        '<text class="pmg-b-tx pmg-b-b" x="330" y="' + (236 + k * 20) + '">' + l[1] + '</text></g>';
    });
    return '<svg class="pmg-b-svg" viewBox="0 0 480 340" width="480" height="340" aria-hidden="true">' + g + '</svg>';
  })();
  var EV_ALL = ['pmg-b-e-chart', 'pmg-b-e-side', 'pmg-b-e-moral'];
  var EV_SV = ['pmg-b-e-now', 'pmg-b-e-nowt', 'pmg-b-e-bac', 'pmg-b-e-bact', 'pmg-b-e-pv', 'pmg-b-e-ac', 'pmg-b-e-ev', 'pmg-b-e-svb', 'pmg-b-e-svt',
    'pmg-b-e-cvb', 'pmg-b-e-cvt', 'pmg-b-e-fc', 'pmg-b-e-eac', 'pmg-b-e-eact', 'pmg-b-e-fint', 'pmg-b-e-lg0', 'pmg-b-e-lg1', 'pmg-b-e-lg2'];
  var EV_BASE = 'pmg-b-e-now pmg-b-e-nowt pmg-b-e-bac pmg-b-e-bact';
  var kv = function (k, v, cls) { return '<div class="pmg-b-kv ' + (cls || '') + '"><span>' + k + '</span><b>' + v + '</b></div>'; };
  var evShow = function (a, side, svOn, items) {
    a.text('pmg-b-e-side', side);
    paint(a, EV_ALL, 'pmg-b-e-chart pmg-b-e-side ' + (items || ''));
    lit(a, EV_SV, EV_BASE + ' ' + svOn);
  };
  var EV_ALLV = 'pmg-b-e-pv pmg-b-e-ev pmg-b-e-ac pmg-b-e-lg0 pmg-b-e-lg1 pmg-b-e-lg2';
  S.push({
    level: 'adv', id: 'earned-value', title: 'アーンドバリュー', pillar: '制御', file: 'earned-value.md',
    tag: '<b>計画</b>、<b>出来高</b>、<b>実績</b>を比べて、遅れや予算超過がないかを確かめ、完了時を予測します。',
    code: evCode.join('\n'),
    html: I('pmg-b-e-chart', 16, 50, evSvg, { w: 480, h: 340, cls: 'pmg-b-chart hidden' }) +
      I('pmg-b-e-side', 512, 56, '', { w: 268, cls: 'card gray pmg-b-side hidden' }) +
      moral('pmg-b-e-moral', '使ったお金は進捗ではない。終わった作業の価値を測る'),
    steps: [
      { line: evAt('BAC 完成時総予算'), say: 'ShopCo のサイト再構築は 10 週中の 5 週目です。チームは予算 <b>100k</b> のうち <b>48k</b> を使いました。時間の半分でお金も約半分。計画どおりでしょうか？', run: function (a) {
        evShow(a, hd('状況 · 週 ' + EV_NOW) + kv('予算（BAC）', BAC + 'k') + kv('ここまでの支出', AC + 'k') + kv('経過期間', EV_NOW + ' / ' + EV_WEEKS + ' 週') +
          li('支出は普通に見えます… しかし<b>使ったお金は、終わった作業について何も語りません</b>。', 'pmg-b-warn'), '');
      }, wait: 3800 },
      { line: evAt('PV 計画価値'), say: '<b>計画価値（PV）</b>は、計画上いまの時点までに終わっているはずだった作業の予算です：<b>' + PV + 'k</b>。現時点は週 ' + EV_NOW + '。', run: function (a) {
        evShow(a, hd('計画価値') + kv('PV · 週 ' + EV_NOW, PV + 'k', 'blue') + li('S カーブ：出だしはゆっくり、中盤は速く、終盤はまたゆっくり。') +
          li('最終的に BAC = ' + BAC + 'k に到達、週 ' + EV_WEEKS + '。'), 'pmg-b-e-pv pmg-b-e-lg0');
      }, wait: 3600 },
      { line: evAt('EV 出来高', '完了した作業だけ'), say: '<b>出来高（EV）</b>は、実際に<b>終わった</b>作業の予算です。終わったパッケージは 3 つだけ：<b>' + EV + 'k</b>.', run: function (a) {
        evShow(a, hd('出来高（0/100 ルール）') + EV_TASKS.map(function (t) {
          return '<div class="pmg-b-kv ' + (t[2] ? 'green' : 'gray') + '"><span>' + (t[2] ? '✓ ' : '· ') + t[0] + '</span><b>' + (t[2] ? t[1] : 0) + ' / ' + t[1] + '</b></div>';
        }).join('') + kv('EV', EV + 'k', 'green pmg-b-tot'), 'pmg-b-e-pv pmg-b-e-ev pmg-b-e-lg0 pmg-b-e-lg1');
      }, wait: 4000 },
      { line: evAt('AC 実コスト'), say: '<b>実コスト（AC）</b>は、その作業に実際にかかったコストです：<b>' + AC + 'k</b>。これで比べる線が 3 本そろいました。', run: function (a) {
        evShow(a, hd('3 つの数字 · 週 ' + EV_NOW) + kv('PV 計画価値', PV + 'k', 'blue') + kv('EV 出来高', EV + 'k', 'green') + kv('AC 実コスト', AC + 'k', 'amber') +
          li('EV をほかの 2 つと比べます。PV と AC を直接比べてはいけません。'), EV_ALLV);
      }, wait: 3600 },
      { line: evAt('SV = EV', 'SPI = EV'), say: 'スケジュール：<b>SV = ' + EV + ' − ' + PV + ' = ' + sgn(SV) + 'k</b>、<b>SPI = ' + SPI.toFixed(2) + '</b>。今までに予定した作業の 80% しか終わっていません。<b>遅れて</b>います。', run: function (a) {
        evShow(a, hd('スケジュール') + kv('SV = EV − PV', sgn(SV) + 'k', 'red') + kv('SPI = EV / PV', SPI.toFixed(2), 'red') +
          li('SPI ' + SPI.toFixed(2) + ' → 作業は計画ペースの ' + Math.round(SPI * 100) + '% で進んでいます。'), EV_ALLV + ' pmg-b-e-svb pmg-b-e-svt');
      }, wait: 4200 },
      { line: evAt('CV = EV', 'SPI = EV'), say: 'コスト：<b>CV = ' + EV + ' − ' + AC + ' = ' + sgn(CV) + 'k</b>、<b>CPI = ' + CPI.toFixed(2) + '</b>。1k 使うごとに、計画上の作業が約 0.83k 分しか進みません。<b>予算超過</b>です。', run: function (a) {
        evShow(a, hd('コスト') + kv('SV', sgn(SV) + 'k · SPI ' + SPI.toFixed(2), 'red') + kv('CV = EV − AC', sgn(CV) + 'k', 'amber') + kv('CPI = EV / AC', CPI.toFixed(2), 'amber') +
          li('どちらも 1 未満：支出は「普通」に見えたのに、<b>遅れていて予算超過</b>です。', 'pmg-b-warn'), EV_ALLV + ' pmg-b-e-svb pmg-b-e-svt pmg-b-e-cvb pmg-b-e-cvt');
      }, wait: 4200 },
      { line: evAt('EAC = BAC'), say: 'この傾向が続けば、完了時は <b>EAC = ' + BAC + ' / ' + CPI.toFixed(2) + ' ≈ ' + EAC + 'k</b>、残りの支出は <b>' + ETC + 'k</b>、完了は週 ' + EV_FIN + '。', run: function (a) {
        evShow(a, hd('予測') + kv('EAC = BAC / CPI', EAC + 'k', 'red') + kv('ETC = EAC − AC', ETC + 'k') + kv('VAC = BAC − EAC', sgn(VAC) + 'k', 'red') +
          kv('期間 ≈ ' + EV_WEEKS + ' / SPI', EV_FIN + ' 週', 'red') + li('予測は運命ではありません：何も変わらないことを前提にしています。'),
          EV_ALLV + ' pmg-b-e-fc pmg-b-e-eac pmg-b-e-eact pmg-b-e-fint');
      }, wait: 4200 },
      { line: evAt('TCPI'), say: 'それでも 100k に収めるには、残りを <b>TCPI = ' + (BAC - EV) + ' / ' + (BAC - AC) + ' ≈ ' + TCPI.toFixed(2) + '</b> で進める必要があります。これまでより悪かったのに、計画より良くしなければなりません。期待するより、計画を立て直すときです。', run: function (a) {
        evShow(a, hd('まだ 100k に収められる？') + kv('残作業（BAC − EV）', (BAC - EV) + 'k') + kv('残予算（BAC − AC）', (BAC - AC) + 'k') +
          kv('TCPI', TCPI.toFixed(2), 'red') + li('これまでの CPI は ' + CPI.toFixed(2) + '。いきなり ' + TCPI.toFixed(2) + ' に跳ね上がることは、自然にはまず起きません。') +
          li('選択肢：スコープを削る、予算を求める、仕事の進め方を変える。', 'pmg-b-ok'), EV_ALLV + ' pmg-b-e-fc pmg-b-e-eac pmg-b-e-eact pmg-b-e-fint');
      }, wait: 4400 },
      { line: evAt('言葉で', '完了した作業だけ'), say: '平易な言葉で報告し、EV は正直に保ちます：計上するのは<b>終わった</b>作業だけ。そうすれば「90% 完了」で問題を隠せません。', run: function (a) {
        evShow(a, hd('状況報告の一文') + '<div class="pmg-b-p">「スケジュールは約 <b>' + Math.round((1 - SPI) * 100) + '% 遅れ</b>ており、作業 1 つあたりの支出は計画より約 <b>' +
          Math.round((AC / EV - 1) * 100) + '% 多く</b>なっています。このペースだと、完了は週 ' + EV_FIN + '、コストは ' + EAC + 'k になる見込みです。' +
          '以下を提案します…」</div>', EV_ALLV + ' pmg-b-e-fc pmg-b-e-eac pmg-b-e-eact pmg-b-e-fint pmg-b-e-svb pmg-b-e-svt pmg-b-e-cvb pmg-b-e-cvt', 'pmg-b-e-moral');
      }, wait: 4600 }
    ]
  });

  /* ======================= 2. Change control ======================= */
  var ccCode = [
    '# 変更管理 · ベースラインを守る',
    'ベースライン = 合意したスコープ・スケジュール・コスト',
    '変更は普通のこと。管理されない変更は普通ではない',
    '',
    '# 流れ',
    '1 依頼：誰が、何を、なぜ（書面で）',
    '2 記録：ID を付ける（CR-01、CR-02 …）',
    '3 影響：スコープ、時間、コスト、リスク、品質',
    '4 選択肢：今やる、入れ替え、後で、やらない',
    '5 決定：基準に応じた適切な人が決める',
    '6 更新：ベースラインと計画を更新',
    '7 周知：全員に伝え、ログの CR を閉じる',
    '',
    '# しきい値（キックオフで合意する）',
    '- 小さく収まる変更（≤ 1 日、費用なし）：PM が決める',
    '- それより大きい変更：スポンサーか変更管理委員会',
    '',
    '# スコープクリープに注意',
    '- 誰も記録しなかった「ちょっとしたお願い」',
    '- ゴールドプレーティング：誰も頼んでいない追加'
  ];
  var ccAt = finder(ccCode);
  var CC_BASE_D = 60, CC_BASE_K = 120;
  var CC_FAVOURS = [1, 1, 1, 1, 1];   /* days added by unlogged "quick favours" */
  var CC_CREEP = sum(CC_FAVOURS);
  /* change log: [id, title, days, cost k, decided by, decision key] */
  var CC_LOG = [
    ['CR-01', '決済時のポイント付与', 8, 12, 'sponsor', 'ok'],
    ['CR-02', 'メニュー表示 2 か所の名称変更', 1, 0, 'PM', 'ok'],
    ['CR-03', '2 つ目の決済プロバイダー', 15, 30, 'sponsor', 'later'],
    ['CR-04', '注文の CSV エクスポート', 2, 3, 'sponsor', 'no']
  ];
  var CC_DEC = { ok: ['承認', 'green'], later: ['フェーズ 2', 'amber'], no: ['却下', 'red'], open: ['open', 'gray'] };
  var ccNewD = CC_BASE_D + CC_LOG[0][2], ccNewK = CC_BASE_K + CC_LOG[0][3];
  var ccApproved = CC_LOG.filter(function (r) { return r[5] === 'ok'; });
  var ccEndD = CC_BASE_D + sum(ccApproved.map(function (r) { return r[2]; }));
  var ccEndK = CC_BASE_K + sum(ccApproved.map(function (r) { return r[3]; }));
  (function () {
    if (CC_CREEP !== 5 || ccNewD !== 68 || ccNewK !== 132 || ccEndD !== 69 || ccEndK !== 132) throw new Error('change-control: data');
    /* threshold rule: small (<= 1 day and no cost) -> PM, otherwise sponsor */
    CC_LOG.forEach(function (r) { if ((r[2] <= 1 && r[3] === 0 ? 'PM' : 'sponsor') !== r[4]) throw new Error('change-control: threshold ' + r[0]); });
  })();
  var CC_ST = ['リクエスト', '記録', '影響と選択肢', '決定', '更新と周知'];
  var ccSt = function (a, cur) {
    CC_ST.forEach(function (s, k) { tone(a, 'pmg-b-c-s' + k, k < cur ? 'green' : k === cur ? 'amber' : 'gray'); });
  };
  var ccLog = function (a, rows) {
    a.text('pmg-b-c-log', hd('変更ログ') + (rows.length ? '<table class="pmg-b-tbl"><tr><th>ID</th><th>変更</th><th>状態</th></tr>' + rows.map(function (r) {
      var d = CC_DEC[r[1]];
      return '<tr><td><b>' + CC_LOG[r[0]][0] + '</b></td><td>' + CC_LOG[r[0]][1] + (rows.length > 2 ? '' : '<small>' + (r[1] === 'open' ? '影響：確認中' : sgn(CC_LOG[r[0]][2]) + ' d · ' + sgn(CC_LOG[r[0]][3]) + 'k · ' + CC_LOG[r[0]][4]) + '</small>') +
        '</td><td><span class="pmg-b-pill ' + d[1] + '">' + d[0] + '</span></td></tr>';
    }).join('') + '</table>' : li('（空：正式には何も頼まれていない…ことになっている）', 'pmg-b-warn')));
  };
  /* a bar comparing a baseline with a new value */
  var bar2 = function (label, base, now, unit, max, t) {
    return '<div class="pmg-b-b2"><span>' + label + '</span><div class="pmg-b-b2t"><i class="gray" style="width:' + (100 * base / max).toFixed(1) + '%">' + base + unit + '</i>' +
      (now > base ? '<i class="' + t + '" style="width:' + (100 * (now - base) / max).toFixed(1) + '%">' + sgn(now - base) + '</i>' : '') + '</div><b>' + now + unit + '</b></div>';
  };
  var CC_ALL = ['pmg-b-c-main', 'pmg-b-c-log', 'pmg-b-c-moral'].concat(CC_ST.map(function (s, k) { return 'pmg-b-c-s' + k; }));
  var CC_STS = CC_ST.map(function (s, k) { return 'pmg-b-c-s' + k; }).join(' ');
  var ccShow = function (a, cur, main, rows, extra) {
    ccSt(a, cur); a.text('pmg-b-c-main', main); ccLog(a, rows);
    paint(a, CC_ALL, CC_STS + ' pmg-b-c-main pmg-b-c-log ' + (extra || ''));
  };
  S.push({
    level: 'adv', id: 'change-control', title: '変更管理', pillar: '制御', file: 'change-control.md',
    tag: '変更を意図して受け入れます：<b>記録</b>し、<b>影響</b>を見積もり、適切な人が<b>決定</b>し、ベースラインを更新します。',
    code: ccCode.join('\n'),
    html: CC_ST.map(function (s, k) {
      return I('pmg-b-c-s' + k, 16 + k * 152, 58, '<b>' + (k + 1) + '</b><span>' + s + '</span>', { w: 138, cls: 'pmg-b-st gray' + (k < CC_ST.length - 1 ? ' pmg-b-arr' : '') + ' hidden' });
    }).join('') +
      I('pmg-b-c-main', 16, 124, '', { w: 460, cls: 'card gray pmg-b-main hidden' }) +
      I('pmg-b-c-log', 492, 124, '', { w: 292, cls: 'card gray pmg-b-side hidden' }) +
      moral('pmg-b-c-moral', '変更は悪くない。不意打ちの変更が悪い。記録し、見積もり、決定する'),
    steps: [
      { line: ccAt('「ちょっとしたお願い」', '変更は普通のこと'), say: 'Hanami Travel のアプリのベースラインは <b>' + CC_BASE_D + '日</b>でした。「1 日だけ」の「ちょっとしたお願い」が 5 つ、記録されないまま積み重なり、今では <b>' + (CC_BASE_D + CC_CREEP) + ' 日</b>です。誰もそれに合意していません。', run: function (a) {
        ccShow(a, -1, cap('変更管理がない場合') + '<div class="pmg-b-row">' + CC_FAVOURS.map(function (d, k) { return '<span class="chip amber">頼まれごと ' + (k + 1) + ' · ' + sgn(d) + ' d</span>'; }).join('') + '</div>' +
          bar2('スケジュール', CC_BASE_D, CC_BASE_D + CC_CREEP, ' d', 80, 'red') + li('依頼なし、影響の確認なし、決定なし。これが<b>スコープクリープ</b>です。', 'pmg-b-warn'), []);
      }, wait: 4200 },
      { line: ccAt('1 依頼'), say: '今度は顧客の Mika が、もっと大きなものを求めてきます：<b>決済時のポイント付与</b>です。最初のステップは<b>書面で</b>受け取ること：誰が、何を、なぜ。', run: function (a) {
        ccShow(a, 0, cap('変更依頼書') + '<div class="pmg-b-form">' + kv('送信元', 'Mika · 顧客側プロダクトオーナー') + kv('内容', '決済時のポイント付与') +
          kv('理由', '顧客に再訪してもらう') + kv('必要な時期', '公開時') + '</div>' + li('書き出すことで、廊下での思いつきが、見積もれるものに変わります。'), []);
      }, wait: 3800 },
      { line: ccAt('2 記録'), say: 'ID を付けて<b>変更ログ</b>に載せます。コストが誰にもわからない段階でもです。何も失われず、「こっそり」行われることもありません。', run: function (a) {
        ccShow(a, 1, cap('記録済み') + li('<b>CR-01</b> · ポイント付与 · 起票：Mika') + li('状態：<b>オープン</b> · 影響は 2 日以内に提示') +
          li('ログは、承認されたかどうかにかかわらず、すべての変更をまとめた唯一のリストです。'), [[0, 'open']]);
      }, wait: 3600 },
      { line: ccAt('3 影響'), say: '「何日かかるか」だけでなく、5 つの側面すべてで影響を見積もります。CR-01 はクリティカルパス上で <b>' + CC_LOG[0][2] + ' 日</b>、コストは <b>' + CC_LOG[0][3] + 'k</b>.', run: function (a) {
        ccShow(a, 2, cap('CR-01 の影響') + '<table class="pmg-b-tbl pmg-b-imp">' +
          '<tr><td>スコープ</td><td>新規画面 3 つ、新規 API 1 つ</td></tr><tr><td>時間</td><td><b>' + sgn(CC_LOG[0][2]) + ' 日</b>（クリティカルパス上）</td></tr>' +
          '<tr><td>コスト</td><td><b>' + sgn(CC_LOG[0][3]) + 'k</b></td></tr><tr><td>リスク</td><td>使ったことのないパートナー API</td></tr>' +
          '<tr><td>品質</td><td>テストケースが約 40 件増加</td></tr></table>', [[0, 'open']]);
      }, wait: 4200 },
      { line: ccAt('4 選択肢'), say: '価格だけでなく<b>選択肢</b>を示します：今やる、同じ規模の何かと入れ替える、後でやる、やらない。', run: function (a) {
        ccShow(a, 2, cap('CR-01 の選択肢') + '<div class="pmg-b-opts">' +
          '<div class="pmg-b-opt blue"><b>A · 今やる</b><small>' + sgn(CC_LOG[0][2]) + ' d · ' + sgn(CC_LOG[0][3]) + 'k</small></div>' +
          '<div class="pmg-b-opt green"><b>B · 入れ替え</b><small>「お気に入りリスト」を外す（同規模）· 0 d</small></div>' +
          '<div class="pmg-b-opt amber"><b>C · 後で</b><small>公開後のフェーズ 2</small></div>' +
          '<div class="pmg-b-opt red"><b>D · やらない</b><small>コストに見合う価値がない</small></div></div>' +
          li('決める人には、請求額だけでなくトレードオフが見えるべきです。'), [[0, 'open']]);
      }, wait: 4200 },
      { line: ccAt('5 決定', '- 小さく', '- それより大きい'), say: CC_LOG[0][2] + ' 日は PM の上限（1 日）を超えるので、<b>スポンサー</b>が決めます。Ines は <b>A</b> を選びます：ポイント制度は売上に効くからです。', run: function (a) {
        ccShow(a, 3, cap('誰が決める？（キックオフで合意済み）') + '<div class="pmg-b-thr"><div class="green"><b>PM</b><small>≤ 1 日、費用なし</small></div><div class="purple pmg-b-on"><b>スポンサー</b><small>それより大きいもの</small></div></div>' +
          li('CR-01： ' + CC_LOG[0][2] + ' 日 · ' + CC_LOG[0][3] + 'k → <b>スポンサー</b>') + li('決定：<b>選択肢 A を承認</b>。Ines、5 月 14 日、理由付き。', 'pmg-b-ok'), [[0, 'ok']]);
      }, wait: 4000 },
      { line: ccAt('6 更新'), say: '承認された変更が<b>新しいベースライン</b>になります： ' + CC_BASE_D + ' → <b>' + ccNewD + ' 日</b>、 ' + CC_BASE_K + 'k → <b>' + ccNewK + 'k</b>。計画、WBS、リスクもそれに合わせて更新します。', run: function (a) {
        ccShow(a, 4, cap('新しいベースライン') + bar2('スケジュール', CC_BASE_D, ccNewD, ' d', 80, 'blue') + bar2('予算', CC_BASE_K, ccNewK, 'k', 160, 'blue') +
          '<div class="pmg-b-row">' + ['WBS', 'スケジュール', '予算', 'リスク登録簿', 'テスト計画'].map(function (s) { return '<span class="chip green">✓ ' + s + '</span>'; }).join('') + '</div>' +
          li('これで「遅れ」は、全員が合意した 68 日を基準に測られます。'), [[0, 'ok']]);
      }, wait: 4200 },
      { line: ccAt('7 周知'), say: 'チームとステークホルダーに、何がなぜ変わったかを伝え、ログの CR を<b>クローズ</b>します。', run: function (a) {
        ccShow(a, 5, cap('プロジェクトチャンネルへのメッセージ') + '<div class="pmg-b-msg"><b>CR-01 承認：</b>決済時のポイント付与。公開は <b> ' + ccNewD + '</b> 日目に変更、予算は <b>' + ccNewK + 'k</b>. ' +
          '理由：リピーターが売上を支えるため。更新した計画はプロジェクトフォルダーにあります。</div>' + li('全員が再び同じベースラインで動きます。', 'pmg-b-ok'), [[0, 'ok']]);
      }, wait: 4000 },
      { line: ccAt('しきい値', '- 小さく', '- それより大きい'), say: 'プロジェクトの進行とともにログが埋まっていきます：小さな CR-02 は PM が単独で承認、CR-03 はフェーズ 2 待ち、CR-04 は却下。最終的なベースラインは <b>' + ccEndD + ' 日</b>。どの 1 日にも説明がつきます。', run: function (a) {
        ccShow(a, 5, cap('プロジェクト終了時') + bar2('スケジュール', CC_BASE_D, ccEndD, ' d', 80, 'blue') + bar2('予算', CC_BASE_K, ccEndK, 'k', 160, 'blue') +
          li('承認： ' + ccApproved.length + ' · フェーズ 2：1 · 却下：1') + li('比較：記録されなかったお願いで増えたのは ' + CC_CREEP + ' 日。誰も選んでいない日数です。', 'pmg-b-warn'),
          CC_LOG.map(function (r, k) { return [k, r[5]]; }), 'pmg-b-c-moral');
      }, wait: 4800 }
    ]
  });

  /* ======================= 3. Quality planning ======================= */
  var qpCode = [
    '# 品質計画 · 何が「良い」かを決める',
    '品質 = ニーズと合意した基準を満たすこと',
    'ゴールドプレーティング（頼まれていない追加）は品質ではない',
    '',
    '# 1 測定可能にする',
    '「速い」→ 95% のページが ≤ 2 秒で表示される',
    '「簡単」→ テストユーザー 10 人中 9 人が自力で予約できる',
    '',
    '# 2 QA と QC',
    'QA：プロセスを確認する（レビュー、監査）',
    'QC：成果物を確認する（テスト、検査）',
    '',
    '# 3 確認を計画する：欠陥が生まれる場所で',
    '- 要件と設計を早期にレビューする',
    '',
    '# 4 品質コスト',
    '品質が十分：予防 + 評価のコスト',
    '品質が不十分：内部 + 外部の失敗コスト',
    '',
    '# 5 指標に目標を設け、行動する',
    '- 目標未達 → 主な原因を探す',
    '- プロセスを直す。欠陥を直すだけで終わらせない'
  ];
  var qpAt = finder(qpCode);
  /* cost of quality, k: prevention, appraisal, internal failure, external failure */
  var QP_CAT = [['予防', 'green'], ['評価', 'blue'], ['内部失敗', 'amber'], ['外部失敗', 'red']];
  var QP_A = [2, 6, 12, 20], QP_B = [6, 10, 6, 3];
  var qpTA = sum(QP_A), qpTB = sum(QP_B), qpSave = Math.round(100 * (qpTA - qpTB) / qpTA);
  /* defects found in testing by cause (Pareto) */
  var QP_PAR = [['要件の不明確さ', 18], ['コーディングミス', 9], ['テストデータ', 5], ['環境', 3]];
  var qpPT = sum(QP_PAR.map(function (p) { return p[1]; }));
  var qpCum = (function () { var c = 0; return QP_PAR.map(function (p) { c += p[1]; return Math.round(100 * c / qpPT); }); })();
  /* metrics: [name, target, actual, met] */
  var QP_MET = [['≤ 2 秒で表示されるページ（p95）', '≥ 95%', '97%', 1], ['自力で予約できるユーザー', '≥ 10 人中 9 人', '10 人中 7 人', 0], ['未解決の重大な欠陥', '0', '0', 1], ['基準が明確なストーリー', '100%', '60%', 0]];
  (function () {
    if (qpTA !== 40 || qpTB !== 25 || qpSave !== 38) throw new Error('quality-planning: cost data');
    if (qpPT !== 35 || qpCum.join() !== '51,77,91,100') throw new Error('quality-planning: pareto data');
    if (sum(QP_A.slice(0, 2)) >= sum(QP_B.slice(0, 2)) || sum(QP_A.slice(2)) <= sum(QP_B.slice(2))) throw new Error('quality-planning: A vs B');
  })();
  var QK = 7;   /* px per k in the cost bars */
  var qpBar = function (p, vals, y) {
    var x = 132, out = '';
    vals.forEach(function (v, c) {
      out += I('pmg-b-q-' + p + c, x, y, v >= 3 ? String(v) : '', { w: v * QK, h: 34, cls: 'pmg-b-seg ' + QP_CAT[c][1] + ' hidden' });
      x += v * QK;
    });
    return out + I('pmg-b-q-' + p + 't', x + 10, y + 7, '= <b>' + sum(vals) + 'k</b>', { cls: 'pmg-b-tot2 hidden' });
  };
  var QP_ALL = ['pmg-b-q-main', 'pmg-b-q-side', 'pmg-b-q-moral', 'pmg-b-q-leg', 'pmg-b-q-la', 'pmg-b-q-lb', 'pmg-b-q-save', 'pmg-b-q-at', 'pmg-b-q-bt', 'pmg-b-q-ph']
    .concat(QP_A.map(function (v, c) { return 'pmg-b-q-a' + c; }), QP_B.map(function (v, c) { return 'pmg-b-q-b' + c; }),
      QP_PAR.map(function (p, k) { return 'pmg-b-q-p' + k; }));
  var QP_A_IDS = 'pmg-b-q-la pmg-b-q-at ' + QP_A.map(function (v, c) { return 'pmg-b-q-a' + c; }).join(' ');
  var QP_B_IDS = 'pmg-b-q-lb pmg-b-q-bt ' + QP_B.map(function (v, c) { return 'pmg-b-q-b' + c; }).join(' ');
  var QP_P_IDS = 'pmg-b-q-ph ' + QP_PAR.map(function (p, k) { return 'pmg-b-q-p' + k; }).join(' ');
  var qpShow = function (a, main, side, items) {
    if (main !== null) a.text('pmg-b-q-main', main);
    a.text('pmg-b-q-side', side);
    paint(a, QP_ALL, (main !== null ? 'pmg-b-q-main ' : '') + 'pmg-b-q-side ' + (items || ''));
  };
  var vm = function (from, to) { return '<div class="pmg-b-vm"><span class="pmg-b-vague">' + from + '</span><i>→</i><span class="pmg-b-meas">' + to + '</span></div>'; };
  S.push({
    level: 'adv', id: 'quality-planning', title: '品質計画', pillar: '品質', file: 'quality-plan.md',
    tag: '作る前に<b>良い</b>とは何かを決め、確認を計画し、手戻りではなく<b>予防</b>にお金を使います。',
    code: qpCode.join('\n'),
    html: I('pmg-b-q-main', 16, 56, '', { w: 480, cls: 'card gray pmg-b-main hidden' }) +
      I('pmg-b-q-side', 512, 56, '', { w: 268, cls: 'card gray pmg-b-side hidden' }) +
      I('pmg-b-q-leg', 16, 64, QP_CAT.map(function (c) { return '<span class="chip ' + c[1] + '">' + c[0] + '</span>'; }).join(''), { w: 480, cls: 'pmg-b-row hidden' }) +
      I('pmg-b-q-la', 20, 128, '<b>プロジェクト A</b><small>予防が少ない</small>', { w: 108, cls: 'pmg-b-blab hidden' }) +
      I('pmg-b-q-lb', 20, 218, '<b>プロジェクト B</b><small>予防を優先</small>', { w: 108, cls: 'pmg-b-blab hidden' }) +
      qpBar('a', QP_A, 128) + qpBar('b', QP_B, 218) +
      I('pmg-b-q-save', 132, 290, '', { w: 340, cls: 'pmg-b-saveb hidden' }) +
      I('pmg-b-q-ph', 16, 60, 'テストで見つかった欠陥・原因別 (' + qpPT + ')', { w: 480, cls: 'pmg-b-cap2 hidden' }) +
      QP_PAR.map(function (p, k) {
        return I('pmg-b-q-p' + k, 16, 96 + k * 62, '<span class="pmg-b-pn">' + p[0] + '</span><i class="' + (k === 0 ? 'red' : 'gray') + '" style="width:' + (p[1] * 13) + 'px">' + p[1] +
          '</i><em>累積 ' + qpCum[k] + '%</em>', { w: 480, cls: 'pmg-b-par hidden' });
      }).join('') +
      moral('pmg-b-q-moral', '品質は計画で作り込む。最後の検査で作り込むことはできない'),
    steps: [
      { line: qpAt('品質 =', 'ゴールドプレーティング'), say: 'Midori Clinic の予約アプリにとって<b>品質</b>とは、事前に合意した基準どおりに、患者とスタッフが必要とすることができることです。誰も頼んでいない余計な磨き込みではありません。', run: function (a) {
        qpShow(a, cap('品質とは何か、何ではないか') + '<div class="pmg-b-two"><div class="green"><b>使用に適する</b><small>患者が予約でき、スタッフがその日の一覧を見られる</small></div>' +
          '<div class="blue"><b>合意した基準を満たす</b><small>文書化され、テスト可能で、承認済み</small></div></div>' +
          li('✗ <b>ゴールドプレーティング</b>：アニメーション付きカレンダー、6 種類のカラーテーマ。コストとリスクだけで、合意した価値はない。', 'pmg-b-no'),
          hd('品質計画 · 内容') + li('1 品質基準') + li('2 QA と QC の活動') + li('3 誰が、何を、いつ確認するか') + li('4 指標と目標') + li('5 未達のときに何をするか'));
      }, wait: 4200 },
      { line: qpAt('「速い」', '「簡単」'), say: 'あいまいな希望を<b>測定可能な</b>基準に変えます。「速い」「簡単」はテストできませんが、「95% のページが 2 秒以内」ならテストできます。', run: function (a) {
        qpShow(a, cap('あいまい → 測定可能') + vm('「速い」', '95% のページが ≤ 2 秒で表示される') + vm('「使いやすい」', 'テストユーザー 10 人中 9 人が助けなしで予約できる') +
          vm('「信頼できる」', 'クリニックの営業時間の 99.5% で稼働') + vm('「バグがない」', '公開時に未解決の重大な欠陥が 0 件'),
          hd('なぜ重要か') + li('顧客とチームが、作る<b>前に</b>合意します。') + li('各基準がテストまたは確認項目になります。') + li('承認は事実の確認であって、議論ではありません。', 'pmg-b-ok'));
      }, wait: 4200 },
      { line: qpAt('QA：', 'QC：'), say: '<b>QA</b> は成果物を作る<b>プロセス</b>を確認し、<b>QC</b> は<b>成果物</b>そのものを確認します。両方が必要です。', run: function (a) {
        qpShow(a, cap('2 種類の確認') + '<div class="pmg-b-two"><div class="purple"><b>QA · 品質保証</b><small>正しいやり方で進めているか？</small>' +
          '<span>要件レビュー · コーディング規約 · プロセス監査 · チェックリスト</span></div>' +
          '<div class="blue"><b>QC · 品質管理</b><small>この成果物は良いか？</small><span>テスト · 検査 · 基準に照らしたデモ</span></div></div>' +
          li('QA は欠陥を防ぎ、QC は欠陥を見つけます。'),
          hd('例') + li('QA：すべてのストーリーで、構築前にクリニックと 15 分のレビューを行う。') + li('QC：リリースごとに、予約フローを 40 件のテストケースで確認する。'));
      }, wait: 4000 },
      { line: qpAt('# 3 確認を計画する', '- 要件と設計'), say: 'すべてのフェーズに確認を計画し、<b>早い段階</b>から始めます。欠陥は、それが作り込まれたフェーズで直すのがたいてい最も安上がりです。', run: function (a) {
        qpShow(a, cap('プロジェクト全体の確認') + '<div class="pmg-b-tlq">' + [['要件定義', 'クリニックとのレビュー', 'purple'], ['設計', '設計レビュー', 'purple'],
          ['構築', 'コードレビュー + 単体テスト', 'blue'], ['テスト', 'システムテスト', 'blue'], ['受容', 'クリニックの UAT', 'green']].map(function (p) {
          return '<div class="' + p[2] + '"><b>' + p[0] + '</b><small>' + p[1] + '</small></div>';
        }).join('') + '</div>' + li('同じフェーズで見つかれば、さっと直すだけ。公開後に患者に見つかれば、修正、リリース、お詫びが必要です。'),
          hd('確認する人') + li('要件：Aya（アナリスト）+ クリニック責任者') + li('コード：別の開発者') + li('UAT：受付スタッフ 2 人'));
      }, wait: 4200 },
      { line: qpAt('# 4 品質コスト', '十分：', '不十分：'), say: '<b>品質コスト</b>は 4 つに分かれます。プロジェクト A は予防を節約し、その分を失敗で払いました：<b>' + qpTA + 'k</b>（合計）。', run: function (a) {
        qpShow(a, null, hd('品質コスト') + li('<b>予防</b>：研修、レビュー、明確な基準', 'green') + li('<b>評価</b>：テスト、検査', 'blue') +
          li('<b>内部失敗</b>：リリース前の手戻り', 'amber') + li('<b>外部失敗</b>：リリース後の修正、サポート、返金', 'red'),
          'pmg-b-q-leg ' + QP_A_IDS);
      }, wait: 4200 },
      { line: qpAt('十分：', '不十分：'), say: 'プロジェクト B は予防と評価により多く使い、失敗コストはずっと少なく済みました：<b>' + qpTB + 'k</b>、全体で約 <b>' + qpSave + '% 少ない</b>結果です。', run: function (a) {
        a.text('pmg-b-q-save', '<span class="chip green">B は ' + (qpTA - qpTB) + 'k 安い · −' + qpSave + '%</span>');
        qpShow(a, null, hd('比較') + li('A：品質が十分 ' + sum(QP_A.slice(0, 2)) + 'k · 品質が不十分 ' + sum(QP_A.slice(2)) + 'k', 'red') +
          li('B：品質が十分 ' + sum(QP_B.slice(0, 2)) + 'k · 品質が不十分 ' + sum(QP_B.slice(2)) + 'k', 'green') + li('失敗コストは後になるほど膨らみ、顧客に影響します。早めにお金を使いましょう。'),
          'pmg-b-q-leg pmg-b-q-save ' + QP_A_IDS + ' ' + QP_B_IDS);
      }, wait: 4400 },
      { line: qpAt('# 5 指標'), say: '<b>目標付きの指標</b>をいくつか追跡します。2 つが未達です：自力で予約できるユーザーは 10 人中 7 人だけ、基準が明確なストーリーは 60% です。', run: function (a) {
        qpShow(a, cap('品質ダッシュボード · スプリント 6') + '<table class="pmg-b-tbl pmg-b-met"><tr><th>指標</th><th>目標</th><th>実績</th><th></th></tr>' + QP_MET.map(function (m) {
          return '<tr class="' + (m[3] ? 'green' : 'red') + '"><td>' + m[0] + '</td><td>' + m[1] + '</td><td><b>' + m[2] + '</b></td><td>' + (m[3] ? '✓' : '✗') + '</td></tr>';
        }).join('') + '</table>', hd('良い指標') + li('少数で、基準に結びついている') + li('目標と担当者がある') + li('未達のときに行動のきっかけになる', 'pmg-b-ok'));
      }, wait: 4200 },
      { line: qpAt('- 目標未達'), say: '<b>パレート</b>図で ' + qpPT + ' 件の欠陥を見ると、1 つの原因が大半を占めます：要件の不明確さが <b>' + qpCum[0] + '%</b>.', run: function (a) {
        qpShow(a, null, hd('パレート図の読み方') + li('原因を大きい順に並べる。') + li('「要件の不明確さ」： ' + QP_PAR[0][1] + ' / ' + qpPT + ' = <b>' + qpCum[0] + '%</b>.', 'red') +
          li('上位 2 つの原因： ' + qpCum[1] + '%。まずこれを直す。'), QP_P_IDS);
      }, wait: 4200 },
      { line: qpAt('- プロセスを直す'), say: '18 件のバグを直すだけでなく、<b>なぜ</b>起きるのかを直します：すべてのストーリーに、具体例ベースの受け入れ基準と、クリニックとの短いレビューを加えます。', run: function (a) {
        qpShow(a, null, hd('プロセスの改善（QA）') + li('各ストーリーに「完了」の具体例を 3 つ。', 'green') + li('構築前にクリニックと 15 分のレビュー。', 'green') +
          li('2 スプリント後に指標を確認し直す。') + li('Deming：品質はプロセスに作り込む。', 'pmg-b-ok'), QP_P_IDS + ' pmg-b-q-moral');
      }, wait: 4400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'earned-value': {
      facts: [
        ['PV / EV / AC', '計画価値（予定した作業の予算）、出来高（終わった作業の予算）、実コスト（終わった作業にかかったコスト）'],
        ['SV, CV', 'EV − PV と EV − AC。マイナスはスケジュールの遅れ、または予算超過を意味する'],
        ['SPI, CPI', 'EV / PV と EV / AC。1 未満は悪い。CPI はプロジェクトがある程度進むと安定しやすいので、予測に役立つ'],
        ['EAC', '完成時総コスト見積もり。BAC / CPI は現在のコスト傾向が続く前提、AC + (BAC − EV) は残りが計画どおりに進む前提'],
        ['TCPI', '(BAC − EV) / (BAC − AC)：予算内で終えるために、残作業で必要な効率'],
        ['アーンドスケジュール', 'スケジュールを時間の単位で測る改良版。単純な SPI は、遅れたプロジェクトでも終盤には 1.0 に戻ってしまう']
      ],
      pitfalls: [
        '実コストを計画価値と直接比べる。「遅れ」と「安上がり」が混ざってしまう。',
        '甘い進捗率（何週間も「90% 完了」）。小さなワークパッケージには 0/100 や 50/50 ルールを使う。',
        '平易な一文と提案なしに、比率だけを報告する。',
        'EAC を、手を打てる警告ではなく、避けられない運命として扱う。'
      ],
      uses: [
        'WBS が明確な固定予算プロジェクトの月次状況報告。',
        '問題の早期発見：CPI や SPI がおよそ 0.9 を下回ったら話し合うべき。',
        'アジャイル版もある：リリース計画に対して、完了したストーリーポイントでアーンドバリューを測る。'
      ],
      interview: [
        { q: 'PV = 50、EV = 40、AC = 48 です。状況はどうですか？', a: 'SV = −10、SPI = 0.8：スケジュールが遅れています。CV = −8、CPI ≈ 0.83：予算超過です。この傾向が続けば、EAC = 100 / 0.83 ≈ 120 です。' },
        { q: 'そもそも EV は必要ですか？ 支出を計画と比べれば十分では？', a: '支出と計画の比較は、作業がほとんど進んでいなくても完璧に見えることがあります。EV は進捗をコストと同じ単位で測るので、スケジュールの問題とコストの問題を切り分けられます。' }
      ]
    },

    'change-control': {
      facts: [
        ['ベースライン', '進捗を測る基準となる、承認済みのスコープ・スケジュール・コスト'],
        ['変更要求（CR）', 'ID 付きの書面での依頼。見積もりや決定の前に記録する'],
        ['影響分析', 'スコープ、スケジュール、コスト、リスク、品質への影響。そして選択肢'],
        ['変更管理委員会', '大きな変更を承認する権限を持つグループ（またはスポンサー）。しきい値は事前に合意する'],
        ['スコープクリープ', 'スコープの無秩序な膨張。記録されない小さなお願いの積み重ねで起きることが多い'],
        ['関連レッスン', '「開発手法」→ ウォーターフォールでは、後からの変更ほど高くつく理由を扱います。このレッスンは日々のプロセスです']
      ],
      pitfalls: [
        '「小さな」お願いを記録せずに引き受ける。',
        '日数だけを見積もり、リスクと品質を無視する。',
        '選択肢（入れ替え、後で、やらない）なしに価格だけを示す。',
        '変更を承認したのにベースラインを更新せず、プロジェクトを「遅れている」と言う。'
      ],
      uses: [
        '顧客プロジェクト、特にスコープが契約の一部になっている固定価格のもの。',
        'スポンサーと固定の公開日がある社内プロジェクト。',
        'アジャイルチームでは、ほとんどの変更をバックログが吸収します。リリース単位のスコープ、予算、日付の変更には、やはり決定が必要です。'
      ],
      interview: [
        { q: '顧客の上役が開発者に直接「ちょっとした」追加機能を頼みました。どうしますか？', a: 'お礼を言い、CR として記録し、影響を手早く見積もり、合意したしきい値に従って回します。開発者には、こうした依頼は CR プロセスへ回すよう伝えます。' },
        { q: '影響分析には何を含めますか？', a: 'スコープ、スケジュール（クリティカルパス上か？）、コスト、リスク、品質への影響、そして入れ替え・延期・見送りといった選択肢です。' }
      ]
    },

    'quality-planning': {
      facts: [
        ['品質', '合意した要求事項への適合と、使用への適合性（Crosby、Juran）'],
        ['QA と QC', 'QA はプロセスを改善・確認し、QC は成果物を検査・テストする'],
        ['品質コスト', '予防 + 評価（適合コスト）と、内部 + 外部の失敗（不適合コスト）'],
        ['パレート図', '原因を大きい順に並べた棒グラフ。少数の原因が欠陥の大半を説明することが多い'],
        ['Deming', '品質は最後の検査ではなく、プロセスの改善から生まれる（PDCA：plan–do–check–act）'],
        ['関連レッスン', '「開発手法」→ V 字モデルではテストレベルを扱います。このレッスンはプロジェクト全体の品質計画についてです']
      ],
      pitfalls: [
        '誰もテストできない、あいまいな基準（「速い」「使いやすい」）。',
        '品質の作業をすべて最後のテストフェーズに任せる。',
        'ゴールドプレーティング：頼まれていない追加を品質と呼ぶ。',
        '目標も担当者も行動もないまま、多くの指標を追う。'
      ],
      uses: [
        'どのプロジェクトでも、開始時に 1 ページの品質計画を作る。',
        '顧客と受け入れ基準や完了の定義を合意する。',
        '数スプリントごとに欠陥のパレート分析を行い、改善するプロセスを選ぶ。'
      ],
      interview: [
        { q: 'QA と QC の違いは何ですか？', a: 'QA はプロセス（レビュー、規約、監査）に関するもので、欠陥の予防を目指します。QC は成果物（テスト、検査）を確認し、欠陥を見つけます。' },
        { q: 'レビューにもっとお金を使うことを、どう正当化しますか？', a: '品質コストで説明します：予防と評価は、手戻りや顧客が見つける失敗よりたいていずっと安く済みます。前回のプロジェクトの失敗コストを示します。' }
      ]
    }
  });
})();
