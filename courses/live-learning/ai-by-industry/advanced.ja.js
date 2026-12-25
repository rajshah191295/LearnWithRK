/* AI Use Cases by Industry track — Advanced (level 'adv'): scoring use cases (value × feasibility × risk),
 * data readiness, build vs buy, and measuring ROI with a control group.
 * Stage is 800 x 450 px; notes panel lines are found by their exact full text (at('...')).
 * Every step calls render(a, n), which paints the complete picture for step n. Prefix: taibyindust-a-.
 * All companies, people and figures are fictional examples; every figure is computed and checked. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'taibyindust-a-';
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var finder = function (lines, name) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = lines.indexOf(arguments[k]);
        if (hit < 0) throw new Error(name + ': note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };
  var scene = function (key) {
    var all = [];
    var id = function (k) { return P + key + '-' + k; };
    var ids = function (ks) { return ks.split(' ').filter(Boolean).map(id).join(' '); };
    var item = function (k, x, y, html, o) { o = o || {}; all.push(id(k)); o.cls = (o.cls || '') + ' hidden'; return I(id(k), x, y, html, o); };
    var paint = function (a, ks) {
      var on = ks.split(' ').filter(Boolean).map(id);
      var off = all.filter(function (i) { return on.indexOf(i) < 0; });
      if (off.length) a.hide(off.join(' '));
      if (on.length) a.show(on.join(' '));
    };
    return { id: id, ids: ids, item: item, paint: paint };
  };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var onoff = function (a, ids, cls, on) { a[on ? 'add' : 'rm'](ids, cls); };
  var num = function (v) { return Math.round(v).toLocaleString('en-US'); };

  var S = [];

  /* ======================= 1. Scoring: Value × Feasibility × Risk ======================= */
  (function () {
    var s = scene('vf');
    var code = [
      '# スコアリング: 価値 × 実現性 × リスク',
      'アイデアは多く、人は少ない',
      'すべて同じ基準で採点',
      '',
      '# 価値（1–5）',
      '- 売上・コスト・リスクをどれだけ動かすか',
      '# 実現性（1–5）',
      '- データは整備済み? 技術は実証済み? 業務オーナーは?',
      '',
      '# 2 × 2 マトリクス',
      '- 高価値・高実現性: クイックウィン',
      '- 高価値・低実現性: ビッグベット',
      '- 低価値: 穴埋めか見送り',
      '',
      '# リスクはスコアではなく関門',
      '- 顧客への害、法務、評判',
      '- 高リスク: 再設計か人によるレビューを追加',
      '',
      '# 選定',
      '- 価値 × 実現性で順位付け',
      '- まず一つか二つのクイックウィンから'
    ];
    var at = finder(code, 'value-feasibility-risk');
    /* Kaze Insurance (fictional): name, value, feasibility, risk (0 low, 1 medium, 2 high) */
    var C = [
      ['オペレーター向け通話要約', 3, 5, 0],
      ['請求不正スコアリング', 5, 3, 1],
      ['更新時の解約予測', 3, 4, 0],
      ['写真で車両損傷判定', 4, 2, 1],
      ['自動引受審査', 4, 2, 2],
      ['保険相談チャットボット', 2, 2, 2]
    ];
    var L = ['A', 'B', 'C', 'D', 'E', 'F'];
    var RT = ['green', 'amber', 'red'], RL = ['低', '中', '高'];
    var SCORE = C.map(function (c) { return c[1] * c[2]; });
    /* rank: high risk drops to the end (gate), then by score, then by value */
    var ORDER = range(C.length).sort(function (x, y) {
      var gx = C[x][3] === 2 ? 1 : 0, gy = C[y][3] === 2 ? 1 : 0;
      return gx - gy || SCORE[y] - SCORE[x] || C[y][1] - C[x][1];
    });
    if (SCORE.join() !== '15,15,12,8,8,4' || ORDER.slice(0, 2).join() !== '1,0') throw new Error('value-feasibility-risk: data');
    var PX = 430, PY = 330, PW = 340, PH = 280;   /* plot box: x feasibility 1..5, y value 1..5 */
    var px = function (f) { return PX + (f - 0.5) / 5 * PW; }, py = function (v) { return PY - (v - 0.5) / 5 * PH; };
    var html = s.item('h', 14, 6, '<div class="taibyindust-kick">Kaze Insurance · 六つの AI アイデア</div>', { w: 380 });
    html += s.item('tb', 14, 30, '<div class="taibyindust-a-trow taibyindust-a-thead"><span></span><span>アイデア</span><b>V</b><b>F</b><b>リスク</b><b>V×F</b></div>' +
      C.map(function (c, k) {
        return '<div class="taibyindust-a-trow" id="' + s.id('row' + k) + '"><span class="taibyindust-a-let">' + L[k] + '</span><span>' + c[0] + '</span>' +
          '<b class="taibyindust-a-c" id="' + s.id('v' + k) + '">' + c[1] + '</b><b class="taibyindust-a-c" id="' + s.id('f' + k) + '">' + c[2] + '</b>' +
          '<b class="taibyindust-a-c taibyindust-a-risk ' + RT[c[3]] + '" id="' + s.id('r' + k) + '">' + RL[c[3]] + '</b>' +
          '<b class="taibyindust-a-c" id="' + s.id('x' + k) + '">' + SCORE[k] + '</b></div>';
      }).join(''), { w: 392, cls: 'card taibyindust-card gray' });
    html += s.item('pl', PX, PY - PH, '<i class="taibyindust-a-mid taibyindust-a-mv"></i><i class="taibyindust-a-mid taibyindust-a-mh"></i>' +
      '<span class="taibyindust-a-ax taibyindust-a-axx">実現性 →</span><span class="taibyindust-a-ax taibyindust-a-axy">価値 →</span>', { w: PW, h: PH, cls: 'taibyindust-a-plot' });
    html += s.item('q', PX, PY - PH, '<span class="taibyindust-a-ql" style="right:6px;top:6px">クイックウィン</span><span class="taibyindust-a-ql" style="left:6px;top:6px">ビッグベット</span>' +
      '<span class="taibyindust-a-ql" style="right:6px;bottom:6px">穴埋め</span><span class="taibyindust-a-ql" style="left:6px;bottom:6px">見送り</span>', { w: PW, h: PH });
    C.forEach(function (c, k) {
      /* nudge bubbles that share a spot */
      var dx = (k === 4 ? 16 : k === 3 ? -16 : 0);
      html += s.item('b' + k, px(c[2]) - 17 + dx, py(c[1]) - 17, L[k], { w: 34, h: 34, cls: 'taibyindust-a-bub gray' });
    });
    html += s.item('rd', 14, 356, '<b>E を再設計:</b> AI が提案し、引受担当者が判断', { w: 392, cls: 'taibyindust-a-pick taibyindust-a-amb' }) +
      s.item('pk', 14, 318, '<b>まず着手:</b> ' + ORDER.slice(0, 2).map(function (k) { return L[k] + ' ' + C[k][0]; }).join(' · '), { w: 392, cls: 'taibyindust-a-pick' }) +
      s.item('m', 0, 402, '<span>価値 × 実現性で順位付けし、リスクで「やるか」だけでなく「どうやるか」を決める</span>', { w: 800, cls: 'moral' });
    var render = function (a, n) {
      var on = 'h tb';
      if (n >= 3) on += ' pl';
      if (n >= 4) on += ' q';
      if (n >= 3) on += ' b0 b1 b2 b3 b4 b5';
      if (n >= 6) on += ' pk';
      if (n >= 7) on += ' rd';
      if (n >= 8) on += ' m';
      s.paint(a, on);
      C.forEach(function (c, k) {
        onoff(a, s.id('v' + k), 'taibyindust-on', n >= 1);
        onoff(a, s.id('f' + k), 'taibyindust-on', n >= 2);
        onoff(a, s.id('r' + k), 'taibyindust-on', n >= 5);
        onoff(a, s.id('x' + k), 'taibyindust-on', n >= 6);
        var risk = (k === 4 && n >= 7) ? 1 : c[3];
        if (k === 4) { a.text(s.id('r4'), RL[risk]); tone(a, s.id('r4'), RT[risk]); }
        tone(a, s.id('b' + k), n >= 5 ? RT[risk] : 'gray');
        onoff(a, s.id('b' + k), 'taibyindust-a-gate', n >= 5 && risk === 2);
        var top = n >= 6 && ORDER.slice(0, 2).indexOf(k) >= 0;
        onoff(a, s.id('b' + k), 'glow', top);
        onoff(a, s.id('row' + k), 'taibyindust-a-top', top);
      });
    };
    var go = function (n, fl) { return function (a) { render(a, n); if (fl) a.flash(s.ids(fl)); }; };
    S.push({
      level: 'adv', id: 'value-feasibility-risk', title: 'スコアリング: 価値 × 実現性 × リスク', pillar: '優先順位付け', file: 'value-feasibility-risk.md',
      tag: 'すべてのアイデアを<b>価値</b>と<b>実現性</b>で採点し、<b>リスク</b>でどう作るかを決めます。',
      code: code.join('\n'), html: html,
      steps: [
        { line: at('# スコアリング: 価値 × 実現性 × リスク', 'アイデアは多く、人は少ない', 'すべて同じ基準で採点'),
          say: 'Kaze Insurance には六つの AI アイデアと小さなチームが一つしかありません。好みを議論していては何か月も無駄になるので、<b>すべてのアイデアを同じ基準で</b>採点します。', run: go(0), wait: 3600 },
        { line: at('# 価値（1–5）', '- 売上・コスト・リスクをどれだけ動かすか'),
          say: '<b>価値</b>（1〜5）: 売上・コスト・リスクをどれだけ動かすか。請求不正スコアリングは 5、保険相談チャットボットは 2 にとどまります。', run: go(1), wait: 3600 },
        { line: at('# 実現性（1–5）', '- データは整備済み? 技術は実証済み? 業務オーナーは?'),
          say: '<b>実現性</b>（1〜5）: データは整っているか、手法は実証済みか、業務を変えるオーナーはいるか。通話要約は 5 点です。', run: go(2), wait: 3800 },
        { line: at('# 2 × 2 マトリクス'),
          say: '各アイデアを、横軸に実現性、縦軸に価値でプロットします。これで六つのアイデアをひと目で比較できます。', run: go(3), wait: 3200 },
        { line: at('- 高価値・高実現性: クイックウィン', '- 高価値・低実現性: ビッグベット', '- 低価値: 穴埋めか見送り'),
          say: '四つの隅: <b>クイックウィン</b>（右上）、<b>ビッグベット</b>（左上）、穴埋め、そして見送るアイデア。F は見送りの隅にあります。', run: go(4, 'q'), wait: 3800 },
        { line: at('# リスクはスコアではなく関門', '- 顧客への害、法務、評判'),
          say: '次に<b>リスク</b>で色分けします: 顧客への害、法的リスク、評判。赤は二つ: 自動引受審査と保険相談チャットボットです。', run: go(5), wait: 3800 },
        { line: at('# 選定', '- 価値 × 実現性で順位付け', '- まず一つか二つのクイックウィンから'),
          say: '<b>価値 × 実現性</b>で順位を付け、赤のアイデアは保留します。B と A はどちらも ' + SCORE[1] + '点ですが、価値で B が上回ります。<b>B と A</b> から始めます。', run: go(6, 'pk'), wait: 4000 },
        { line: at('- 高リスク: 再設計か人によるレビューを追加'),
          say: 'リスクは判定ではなく関門です。AI は<b>提案</b>だけ、判断は引受担当者が行うよう E を再設計すれば、リスクは中程度に下がり、後でロードマップに入れられます。', run: go(7, 'b4 rd'), wait: 4200 },
        { line: at('すべて同じ基準で採点'),
          say: '価値 × 実現性で順位を付け、リスクでは<b>やるかどうか</b>だけでなく<b>どう</b>作るかを決めます。', run: go(8), wait: 3400 }
      ]
    });
  })();

  /* ======================= 2. Data Readiness ======================= */
  (function () {
    var s = scene('dr');
    var code = [
      '# データ準備度',
      'モデルの良し悪しはデータ次第',
      '日付を約束する前に確認',
      '',
      '# 六つのチェック（0–100%）',
      '- 存在: そもそも記録されているか?',
      '- アクセス: チームが頻繁に取得できるか?',
      '- ラベル: 正解がわかっているか?',
      '- 品質: 完全・正確・一貫しているか?',
      '- 履歴: 期間と件数は十分か?',
      '- 利用権: 目的、同意、契約',
      '',
      '# 最も弱い環',
      '- 準備度 = 最も低いチェック',
      '',
      '# 改善計画',
      '- 最も弱いチェックから直す',
      '- 作る前に再チェック'
    ];
    var at = finder(code, 'data-readiness');
    var CHK = ['存在', 'アクセス', 'ラベル', '品質', '履歴', '利用権'];
    var NOTE = ['請求 5 年分', '月次エクスポート・3 システム', '確定不正 380 件', '項目の 7% が欠損', '5 年・410k 件', '規約に不正防止の目的あり'];
    var V0 = [100, 60, 40, 70, 90, 80];
    var V1 = [100, 85, 75, 70, 90, 80];
    var NOTE1 = ['', '日次フィード', '+1,200 件ラベル付け', '', '', ''];
    var min = function (v) { return Math.min.apply(null, v); };
    var R0 = min(V0), R1 = min(V1), W0 = V0.indexOf(R0), W1 = V1.indexOf(R1);
    if (R0 !== 40 || W0 !== 2 || R1 !== 70 || W1 !== 3) throw new Error('data-readiness: data');
    var html = s.item('h', 14, 6, '<div class="taibyindust-kick">Kaze Insurance · 請求不正スコアリング</div>', { w: 500 });
    html += s.item('ch', 14, 30, CHK.map(function (c, k) {
      return '<div class="taibyindust-a-chk" id="' + s.id('c' + k) + '"><span class="taibyindust-a-cn">' + c + '</span>' +
        '<div class="taibyindust-bar"><i id="' + s.id('bar' + k) + '"></i></div><b id="' + s.id('pv' + k) + '"></b>' +
        '<small id="' + s.id('nt' + k) + '"></small></div>';
    }).join(''), { w: 520, cls: 'card taibyindust-card gray' });
    html += s.item('rd', 552, 30, '<div class="hd">準備度</div><div class="taibyindust-a-gauge"><i id="' + s.id('gf') + '"></i></div>' +
      '<b class="taibyindust-a-rv" id="' + s.id('rv') + '"></b><div class="taibyindust-s" id="' + s.id('rn') + '"></div>', { w: 234, cls: 'card taibyindust-card purple' });
    html += s.item('lk', 552, 210, '<div class="taibyindust-a-chain">' + range(6).map(function (k) { return '<i id="' + s.id('lk' + k) + '"></i>'; }).join('') + '</div>' +
      '<div class="taibyindust-s">鎖は最も弱い環で切れる</div>', { w: 234 });
    html += s.item('fx', 552, 278, '<div class="hd">改善計画 · 6 週間</div><div class="taibyindust-t">• 調査担当者が過去の請求 1,200 件にラベル付け<br>• 月次ではなく日次のデータ連携</div>', { w: 234, cls: 'card taibyindust-card green' });
    html += s.item('m', 0, 402, '<span>準備度は最も弱いチェックで決まる: 作る前にそこを直す</span>', { w: 800, cls: 'moral' });
    var render = function (a, n) {
      var shown = Math.min(n, 6);              /* checks revealed */
      var fixed = n >= 8;
      var V = fixed ? V1 : V0, R = fixed ? R1 : R0, W = fixed ? W1 : W0;
      var on = 'h ch';
      if (n >= 7) on += ' rd lk';
      if (n >= 8) on += ' fx';
      if (n >= 9) on += ' m';
      s.paint(a, on);
      CHK.forEach(function (c, k) {
        var vis = k < shown;
        a.css(s.id('bar' + k), 'width', (vis ? V[k] : 0) + '%');
        a.text(s.id('pv' + k), vis ? V[k] + '%' : '');
        a.text(s.id('nt' + k), vis ? (fixed && NOTE1[k] ? NOTE1[k] : NOTE[k]) : '');
        var t = !vis ? '' : V[k] >= 80 ? 'green' : V[k] >= 60 ? 'amber' : 'red';
        tone(a, s.id('c' + k), t);
        onoff(a, s.id('c' + k), 'taibyindust-a-weak', n >= 7 && k === W);
        onoff(a, s.id('lk' + k), 'taibyindust-a-broken', n >= 7 && k === W);
      });
      a.css(s.id('gf'), 'width', (n >= 7 ? R : 0) + '%');
      a.text(s.id('rv'), n >= 7 ? R + '%' : '');
      a.text(s.id('rn'), n >= 7 ? '制約: ' + CHK[W] : '');
      tone(a, s.id('rd'), n >= 7 ? (R >= 70 ? 'green' : 'red') : 'purple');
    };
    var go = function (n, fl) { return function (a) { render(a, n); if (fl) a.flash(s.ids(fl)); }; };
    S.push({
      level: 'adv', id: 'data-readiness', title: 'データ準備度', pillar: 'データ', file: 'data-readiness.md',
      tag: '日付を約束する前に六つのデータチェックを行います。準備度はその中で<b>最も弱い</b>ものです。',
      code: code.join('\n'), html: html,
      steps: [
        { line: at('# データ準備度', 'モデルの良し悪しはデータ次第', '日付を約束する前に確認'),
          say: 'Kaze は請求不正スコアリングを選びました。開始日を約束する前に、チームは<b>データ</b>を確認します。モデルは学ぶデータ以上には良くなりません。', run: go(0), wait: 3600 },
        { line: at('# 六つのチェック（0–100%）', '- 存在: そもそも記録されているか?'),
          say: '<b>存在</b>: 五年分の保険金請求が記録されています。評価 ' + V0[0] + '%.', run: go(1, 'c0'), wait: 3000 },
        { line: at('- アクセス: チームが頻繁に取得できるか?'),
          say: '<b>アクセス</b>: データは三つのシステムにあり、月次エクスポートで届きます。使えますが遅い: ' + V0[1] + '%.', run: go(2, 'c1'), wait: 3400 },
        { line: at('- ラベル: 正解がわかっているか?'),
          say: '<b>ラベル</b>: 不正と確定した請求はわずか ' + NOTE[2].split(' ')[0] + ' 件です。正解がわからなければ、モデルは学習もテストもできません: ' + V0[2] + '%.', run: go(3, 'c2'), wait: 3800 },
        { line: at('- 品質: 完全・正確・一貫しているか?'),
          say: '<b>品質</b>: 主要項目の 7% が欠損し、日付の形式も二種類あります: ' + V0[3] + '%.', run: go(4, 'c3'), wait: 3200 },
        { line: at('- 履歴: 期間と件数は十分か?'),
          say: '<b>履歴</b>: 五年分・410,000 件の請求が季節や傾向をカバーしています: ' + V0[4] + '%.', run: go(5, 'c4'), wait: 3200 },
        { line: at('- 利用権: 目的、同意、契約'),
          say: '<b>利用権</b>: プライバシーポリシーには利用目的として不正防止が明記されています。個人情報保護法は、明示した目的を超える個人データの利用を制限しています: ' + V0[5] + '%.', run: go(6, 'c5'), wait: 4000 },
        { line: at('# 最も弱い環', '- 準備度 = 最も低いチェック'),
          say: '準備度は平均ではなく<b>最も弱い環</b>で決まります。ラベルがわずか ' + NOTE[2].split(' ')[0] + ' 件なので、準備度は <b>' + R0 + '%</b>.', run: go(7, 'rd'), wait: 3800 },
        { line: at('# 改善計画', '- 最も弱いチェックから直す', '- 作る前に再チェック'),
          say: '改善計画: 調査担当者が過去の請求 1,200 件にラベルを付け、IT が日次のデータ連携を整えます。準備度は <b>' + R1 + '%</b> に上がり、今度は品質が最も弱い環になります。', run: go(8, 'fx'), wait: 4000 },
        { line: at('日付を約束する前に確認'),
          say: '日付を約束する前に六つのチェックを行い、<b>最も弱い</b>ものから直します。', run: go(9), wait: 3400 }
      ]
    });
  })();

  /* ======================= 3. Build, Buy or Use a Platform ======================= */
  (function () {
    var s = scene('bb');
    var code = [
      '# 自社開発・購入・プラットフォーム',
      '同じユースケースを実現する三つの方法',
      '',
      '# 製品を購入（SaaS）',
      '- すぐ始められるが、制御は少ない',
      '# プラットフォーム: 基盤モデル + 自社データ',
      '- モデル API を呼び、自社文書を追加',
      '- 周りのアプリは自社チームが作る',
      '# 独自モデルを自社開発',
      '- 完全に制御できるが、データサイエンティストと MLOps が必要',
      '',
      '# 3 年間で比較',
      '- 導入費 + 運用費（TCO）',
      '- 最初の価値が出るまでの月数',
      '',
      '# 目安',
      '- 共通のニーズ: 購入',
      '- 自社データが強み: プラットフォームか自社開発',
      '',
      '# 隠れたコスト',
      '- 連携、変革、ロックイン、撤退'
    ];
    var at = finder(code, 'build-vs-buy');
    /* ¥M: set-up, then running cost a year; months to first value */
    var OPT = [['購入（SaaS）', 5, 24, 2, 'blue'], ['プラットフォーム', 30, 15, 4, 'purple'], ['自社開発', 80, 25, 12, 'amber']];
    var TCO = OPT.map(function (o) { return o[1] + 3 * o[2]; });
    var CUM = OPT.map(function (o) { return [1, 2, 3].map(function (y) { return o[1] + y * o[2]; }); });
    var MAXT = 160;
    if (TCO.join() !== '77,75,155') throw new Error('build-vs-buy: data');
    var CRIT = [['差別化', [1, 2, 3]], ['制御', [1, 2, 3]], ['スピード', [3, 2, 1]], ['必要なスキル', [1, 2, 3]]];
    var html = s.item('h', 14, 6, '<div class="taibyindust-kick">Kaze Insurance · AI ユースケースを実現する三つの方法</div>', { w: 772 });
    OPT.forEach(function (o, k) {
      html += s.item('o' + k, 14 + k * 132, 30, '<div class="hd">' + o[0] + '</div>' +
        '<div class="taibyindust-s">導入 ¥' + o[1] + 'M</div><div class="taibyindust-s">¥' + o[2] + 'M/年</div>',
        { w: 124, cls: 'card taibyindust-card ' + o[4] });
    });
    /* cumulative cost chart */
    html += s.item('tc', 14, 132, '<div class="hd">3 年間のコスト（¥M）</div><div class="taibyindust-a-tco">' + OPT.map(function (o, k) {
      return '<div class="taibyindust-a-tcol">' + CUM[k].map(function (v, y) {
        return '<i class="' + o[4] + '" id="' + s.id('t' + k + y) + '" style="--y:' + y + '"></i>';
      }).join('') + '<b id="' + s.id('tv' + k) + '">' + TCO[k] + '</b><span>' + o[0] + '</span></div>';
    }).join('') + '</div>', { w: 388, h: 190, cls: 'card taibyindust-card gray' });
    html += s.item('tm', 14, 330, OPT.map(function (o, k) {
      return '<span class="chip ' + o[4] + '">' + o[0] + ': ' + o[3] + ' か月</span>';
    }).join(' '), { w: 388, cls: 'taibyindust-a-chips' });
    html += s.item('cr', 418, 30, '<div class="hd">比較</div><div class="taibyindust-a-grid"><span></span>' +
      OPT.map(function (o) { return '<b class="' + o[4] + '">' + o[0] + '</b>'; }).join('') +
      CRIT.map(function (c) {
        return '<span>' + c[0] + '</span>' + c[1].map(function (v) { return '<i>' + '●●●'.slice(0, v) + '<u>' + '●●●'.slice(v) + '</u></i>'; }).join('');
      }).join('') + '</div>', { w: 368, cls: 'card taibyindust-card gray' });
    html += s.item('ru', 418, 210, '<div class="hd">Kaze の選択</div>' +
      '<div class="taibyindust-a-dec"><span>通話要約</span><b class="chip blue">購入</b><small>どの保険会社にも必要</small></div>' +
      '<div class="taibyindust-a-dec"><span>請求不正スコアリング</span><b class="chip amber">自社開発</b><small>自社の請求データが強み</small></div>', { w: 368, cls: 'card taibyindust-card green' });
    html += s.item('hc', 418, 330, '<span class="chip red">+ 連携</span> <span class="chip red">+ 変革</span> <span class="chip red">+ 撤退コスト</span>', { w: 368, cls: 'taibyindust-a-chips' });
    html += s.item('m', 0, 402, '<span>皆に必要なものは購入し、自社データが強みになる所は自社開発</span>', { w: 800, cls: 'moral' });
    var render = function (a, n) {
      var on = 'h';
      for (var k = 0; k < 3; k++) if (n >= k + 1) on += ' o' + k;
      if (n >= 4) on += ' tc';
      if (n >= 5) on += ' tm';
      if (n >= 6) on += ' cr';
      if (n >= 7) on += ' ru';
      if (n >= 8) on += ' hc';
      if (n >= 9) on += ' m';
      s.paint(a, on);
      OPT.forEach(function (o, k) {
        CUM[k].forEach(function (v, y) {
          var prev = y ? CUM[k][y - 1] : 0;
          a.css(s.id('t' + k + y), 'height', (n >= 4 ? Math.round((v - prev) / MAXT * 120) : 0) + 'px');
        });
        onoff(a, s.id('tv' + k), 'taibyindust-on', n >= 4);
      });
    };
    var go = function (n, fl) { return function (a) { render(a, n); if (fl) a.flash(s.ids(fl)); }; };
    S.push({
      level: 'adv', id: 'build-vs-buy', title: '自社開発・購入・プラットフォーム', pillar: '調達方法', file: 'build-vs-buy.md',
      tag: '<b>購入</b>・<b>プラットフォーム</b>・<b>自社開発</b>を 3 年間のコスト、スピード、制御で比べ、自社の強みがある所に合わせて選びます。',
      code: code.join('\n'), html: html,
      steps: [
        { line: at('# 自社開発・購入・プラットフォーム', '同じユースケースを実現する三つの方法'),
          say: 'ユースケースが決まったら、次の問いは<b>どう手に入れるか</b>です。よくある方法は三つあります。', run: go(0), wait: 3000 },
        { line: at('# 製品を購入（SaaS）', '- すぐ始められるが、制御は少ない'),
          say: '<b>購入</b>（完成品）: 導入 ¥' + OPT[0][1] + 'M、年間 ¥' + OPT[0][2] + 'M。すぐ始められますが、競合他社と同じツールを使うことになります。', run: go(1, 'o0'), wait: 3600 },
        { line: at('# プラットフォーム: 基盤モデル + 自社データ', '- モデル API を呼び、自社文書を追加', '- 周りのアプリは自社チームが作る'),
          say: '<b>プラットフォーム</b>: 基盤モデルを API で呼び出し、自社の文書を与え、その周りにアプリを作ります。導入 ¥' + OPT[1][1] + 'M、年間 ¥' + OPT[1][2] + 'M です。', run: go(2, 'o1'), wait: 3800 },
        { line: at('# 独自モデルを自社開発', '- 完全に制御できるが、データサイエンティストと MLOps が必要'),
          say: '<b>自社開発</b>: 完全に制御できますが、学習・デプロイ・監視のためにデータサイエンティストと MLOps が必要です。導入 ¥' + OPT[2][1] + 'M です。', run: go(3, 'o2'), wait: 3600 },
        { line: at('# 3 年間で比較', '- 導入費 + 運用費（TCO）'),
          say: '最初の請求額ではなく、三年間の<b>総保有コスト</b>で比べます: 購入 ¥' + TCO[0] + 'M、プラットフォーム ¥' + TCO[1] + 'M、自社開発 ¥' + TCO[2] + 'M.', run: go(4, 'tc'), wait: 3800 },
        { line: at('- 最初の価値が出るまでの月数'),
          say: 'お金と同じくらい時間も重要です。最初の価値が出るまで ' + OPT[0][3] + ', ' + OPT[1][3] + '、' + OPT[2][3] + ' か月です。', run: go(5, 'tm'), wait: 3200 },
        { line: at('# 独自モデルを自社開発', '# 製品を購入（SaaS）'),
          say: 'トレードオフ: <b>制御と差別化</b>を高めるほど、スピードが落ち、必要なスキルも増えます。', run: go(6, 'cr'), wait: 3400 },
        { line: at('# 目安', '- 共通のニーズ: 購入', '- 自社データが強み: プラットフォームか自社開発'),
          say: '目安: どの会社にも必要なものは<b>購入</b>（通話要約）、自社データが強みになる所は<b>自社開発</b>（Kaze 自身の請求データでの不正スコアリング）。', run: go(7, 'ru'), wait: 4000 },
        { line: at('# 隠れたコスト', '- 連携、変革、ロックイン、撤退'),
          say: 'どの選択肢にも<b>隠れたコスト</b>を加えます: 基幹システムとの連携、社員の研修、そして将来ベンダーを離れるコスト。', run: go(8, 'hc'), wait: 3600 },
        { line: at('同じユースケースを実現する三つの方法'),
          say: '皆に必要なものは購入し、<b>自社データ</b>が強みになる所は自社開発します。', run: go(9), wait: 3400 }
      ]
    });
  })();

  /* ======================= 4. Measuring ROI ======================= */
  (function () {
    var s = scene('roi');
    var code = [
      '# ROI の測定',
      'AI が成果を生んだと証明する',
      '',
      '# 前後比較だけでは不十分',
      '- 季節や販促でも数字は動く',
      '',
      '# 対照群を使う',
      '- 試行店 vs AI なしの類似店',
      '- 正味の効果 = 試行店の変化 − 対照群の変化',
      '',
      '# すべてのコストを数える',
      '- 初期開発 + 運用・人件費・ライセンス',
      '',
      '# 報告',
      '- ROI = (価値 − コスト) ÷ コスト',
      '- 投資回収: 価値がコストを上回るまでの月数',
      '',
      '# 先行指標を見る',
      '- 定着率: 人は AI に従っているか?',
      '- モデル誤差、次に事業 KPI'
    ];
    var at = finder(code, 'measuring-roi');
    /* Sakura Mart forecasting pilot: fresh-food waste % before / after, 20 pilot vs 20 control stores */
    var PIL = [6.0, 4.6], CTL = [6.0, 5.7], FRESH_M = 2000;
    var dP = PIL[0] - PIL[1], dC = CTL[0] - CTL[1], NET = dP - dC;
    var VALUE = FRESH_M * NET / 100;                          /* ¥M a year at full roll-out */
    var BUILD = 12, RUN = 5, YEARS = 3;
    var COST = BUILD + RUN * YEARS, GAIN = VALUE * YEARS;
    var ROI = Math.round((GAIN - COST) / COST * 100);
    var PAYBACK = BUILD / ((VALUE - RUN) / 12);
    var ADOPT = 85;
    if (Math.round(NET * 10) !== 11 || Math.round(VALUE) !== 22 || COST !== 27 || ROI !== 144 || Math.round(PAYBACK * 10) !== 85) throw new Error('measuring-roi: data');
    var f1 = function (x) { return x.toFixed(1); };
    var H = 150, MAXW = 7;
    var bar = function (k, v, t) { return '<i class="' + t + '" id="' + s.id(k) + '" style="--v:' + Math.round(v / MAXW * H) + 'px"><b>' + f1(v) + '%</b></i>'; };
    var html = s.item('h', 14, 6, '<div class="taibyindust-kick">Sakura Mart · 需要予測の試行 · 生鮮食品の廃棄</div>', { w: 772 });
    html += s.item('ch', 14, 30, '<div class="taibyindust-a-bars2">' +
      '<div class="taibyindust-a-grp"><div class="taibyindust-a-pair">' + bar('p0', PIL[0], 'gray') + bar('p1', PIL[1], 'green') + '</div><span>試行 20 店舗</span></div>' +
      '<div class="taibyindust-a-grp" id="' + s.id('cg') + '"><div class="taibyindust-a-pair">' + bar('c0', CTL[0], 'gray') + bar('c1', CTL[1], 'blue') + '</div><span>対照 20 店舗</span></div>' +
      '</div><div class="taibyindust-a-leg"><span class="chip gray">導入前</span><span class="chip">導入後</span></div>', { w: 330, h: 246, cls: 'card taibyindust-card gray' });
    html += s.item('nv', 358, 30, '<div class="taibyindust-a-eq"><span id="' + s.id('e0') + '">試行 −' + f1(dP) + ' pt</span>' +
      '<span id="' + s.id('e1') + '">− 対照 −' + f1(dC) + ' pt</span><b id="' + s.id('e2') + '">= 正味 −' + f1(NET) + ' pt</b></div>', { w: 200, cls: 'card taibyindust-card purple' });
    html += s.item('vl', 572, 30, '<div class="hd">年間の価値</div><b class="taibyindust-big">¥' + Math.round(VALUE) + 'M</b><div class="taibyindust-s">' + f1(NET) + ' pt × ¥' + num(FRESH_M) + 'M（生鮮売上）</div>', { w: 214, cls: 'card taibyindust-card green' });
    html += s.item('co', 572, 140, '<div class="hd">コスト（ ' + YEARS + ' 年間）</div><b class="taibyindust-big">¥' + COST + 'M</b><div class="taibyindust-s">開発 ¥' + BUILD + 'M + 運用 ¥' + RUN + 'M × ' + YEARS + '</div>', { w: 214, cls: 'card taibyindust-card red' });
    html += s.item('ro', 358, 140, '<div class="hd">ROI・ ' + YEARS + ' 年間</div><b class="taibyindust-big">' + ROI + '%</b><div class="taibyindust-s">(¥' + Math.round(GAIN) + 'M − ¥' + COST + 'M) ÷ ¥' + COST + 'M</div>', { w: 200, cls: 'card taibyindust-card purple' });
    html += s.item('pb', 358, 250, '<div class="taibyindust-a-time">' + range(13).map(function (m) {
      return '<i class="' + (m < PAYBACK ? 'taibyindust-a-neg' : 'taibyindust-a-pos') + '" style="--k:' + m + '"></i>';
    }).join('') + '</div><div class="taibyindust-s">投資回収まで約 <b>' + f1(PAYBACK) + ' か月</b></div>', { w: 428 });
    html += s.item('ld', 14, 290, '<span class="chip amber">定着率 ' + ADOPT + '%</span> <span class="chip blue">予測誤差 ↓</span> <span class="chip green">廃棄 ↓</span>', { w: 330, cls: 'taibyindust-a-chips' });
    html += s.item('m', 0, 402, '<span>対照群と比べて測り、すべてのコストを数える</span>', { w: 800, cls: 'moral' });
    var render = function (a, n) {
      var on = 'h ch';
      if (n >= 2) on += ' nv';
      if (n >= 3) on += ' vl';
      if (n >= 4) on += ' co';
      if (n >= 5) on += ' ro';
      if (n >= 6) on += ' pb';
      if (n >= 7) on += ' ld';
      if (n >= 8) on += ' m';
      s.paint(a, on);
      ['p0', 'p1', 'c0', 'c1'].forEach(function (k) {
        var vis = k.charAt(0) === 'p' || n >= 1;
        onoff(a, s.id(k), 'taibyindust-on', vis);
      });
      onoff(a, s.id('cg'), 'taibyindust-a-dim', n < 1);
      onoff(a, s.id('e0'), 'taibyindust-on', n >= 2);
      onoff(a, s.id('e1'), 'taibyindust-on', n >= 2);
      onoff(a, s.id('e2'), 'taibyindust-on', n >= 2);
      onoff(a, s.id('pb'), 'taibyindust-a-go', n >= 6);
    };
    var go = function (n, fl) { return function (a) { render(a, n); if (fl) a.flash(s.ids(fl)); }; };
    S.push({
      level: 'adv', id: 'measuring-roi', title: 'ROI の測定', pillar: 'ROI', file: 'measuring-roi.md',
      tag: '<b>対照群</b>で効果を証明し、<b>すべてのコスト</b>を数えてから、ROI と投資回収を報告します。',
      code: code.join('\n'), html: html,
      steps: [
        { line: at('# ROI の測定', 'AI が成果を生んだと証明する', '# 前後比較だけでは不十分'),
          say: 'Sakura Mart は 20 店舗で需要予測を試行しました。廃棄率は ' + f1(PIL[0]) + '% → ' + f1(PIL[1]) + '%: <b>−' + f1(dP) + ' ポイント</b>。これはすべて AI のおかげでしょうか？', run: go(0), wait: 3800 },
        { line: at('- 季節や販促でも数字は動く', '# 対照群を使う', '- 試行店 vs AI なしの類似店'),
          say: 'AI を<b>使わない</b>似た店舗二十店も、 ' + f1(dC) + ' ポイント改善しました。気温が低く傷みが減ったためです。前後比較だけでは効果を過大に見積もるところでした。', run: go(1, 'cg'), wait: 4000 },
        { line: at('- 正味の効果 = 試行店の変化 − 対照群の変化'),
          say: '<b>正味の効果</b>は、試行店の変化から対照群の変化を引いたものです: ' + f1(dP) + ' − ' + f1(dC) + ' = <b>' + f1(NET) + ' ポイント</b>です。', run: go(2, 'nv'), wait: 3600 },
        { line: at('- 正味の効果 = 試行店の変化 − 対照群の変化'),
          say: '全店の生鮮売上 ¥' + num(FRESH_M) + 'M に展開すると、<b>¥' + Math.round(VALUE) + 'M</b> になります。ビジネスケースが期待した ¥30M より少ないものの、本物の効果です。', run: go(3, 'vl'), wait: 3800 },
        { line: at('# すべてのコストを数える', '- 初期開発 + 運用・人件費・ライセンス'),
          say: '<b>すべてのコスト</b>を数えます: 開発に ¥' + BUILD + 'M、その後クラウド、ライセンス、保守を担う人員に年間 ¥' + RUN + 'M。合計 ¥' + COST + 'M（ ' + YEARS + ' 年間）です。', run: go(4, 'co'), wait: 3800 },
        { line: at('# 報告', '- ROI = (価値 − コスト) ÷ コスト'),
          say: '<b>ROI</b>（ ' + YEARS + ' 年間）= (¥' + Math.round(GAIN) + 'M − ¥' + COST + 'M) ÷ ¥' + COST + 'M = <b>' + ROI + '%</b>.', run: go(5, 'ro'), wait: 3600 },
        { line: at('- 投資回収: 価値がコストを上回るまでの月数'),
          say: '経営層は「いつ元が取れるのか」とも尋ねます。正味の価値は年間 ¥' + Math.round(VALUE - RUN) + 'M なので、開発費を約 <b>' + f1(PAYBACK) + ' か月</b>で回収できます。', run: go(6, 'pb'), wait: 3800 },
        { line: at('# 先行指標を見る', '- 定着率: 人は AI に従っているか?', '- モデル誤差、次に事業 KPI'),
          say: '廃棄の数字は届くのが遅いので、毎週<b>先行指標</b>を見ます: 利用率（' + ADOPT + '% の発注が予測どおり）と予測誤差です。', run: go(7, 'ld'), wait: 3800 },
        { line: at('AI が成果を生んだと証明する'),
          say: '<b>対照群</b>と比べて測り、<b>すべてのコスト</b>を数え、ROI と投資回収を事業自身の数字で報告します。', run: go(8), wait: 3400 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'value-feasibility-risk': {
      facts: [
        ['価値', '売上・コスト・リスクへの効果の大きさ。できれば年間の金額で'],
        ['実現性', 'データ準備度、実証済みの手法、システムへのアクセス、業務を変える事業オーナー'],
        ['クイックウィン', '高価値かつ高実現性: 最初の試行に最適'],
        ['ビッグベット', '高価値だが難しい: 計画し、データを整え、後で実施'],
        ['リスクの関門', '高リスクのアイデアは、順位付けの前に再設計、人によるレビュー、または法務の承認が必要'],
        ['ヒューマン・イン・ザ・ループ', '人が判断し続ける形への再設計。通常リスクを下げる']
      ],
      pitfalls: [
        '会議で勘で採点し、声の大きい人のアイデアが勝つ。',
        'リスクを一つのスコアに混ぜてしまい、価値の大きい危険なアイデアが首位になる。',
        '実現性を無視し、ビッグベットを最初の試行として約束する。',
        'データやツールが改善しても採点し直さない。'
      ],
      uses: [
        '事業部門の AI ロードマップづくり。',
        '次の四半期に予算を付ける二つのアイデアの決定。',
        '人気のアイデアがなぜ後回しかをステアリングコミッティに説明する。'
      ],
      interview: [
        { q: 'なぜリスクを三つ目のスコアではなく関門として扱うのですか？',
          a: '非常に価値の高いアイデアでも、許容できない害を生むことがあるからです。リスクを掛け合わせるとそれが隠れてしまいます。関門にすれば、競わせる前に再設計（例: 人によるレビュー）を強制できます。' },
        { q: '二つのアイデアが同点です。どう選びますか？',
          a: 'データがより明確で、責任を持つオーナーがいて、本番までの道が短く、結果を測りやすい方を選びます。最初の試行で信頼を築くためです。' }
      ]
    },
    'data-readiness': {
      facts: [
        ['ラベル', 'モデルの学習とテストに使う、既知の正解（不正かどうか、不良かどうか）'],
        ['データ品質', '完全性、正確性、一貫性、適時性'],
        ['データアクセス', 'チームがデータを得る方法（エクスポート、フィード、API）とその頻度'],
        ['APPI', '日本の個人情報保護法。個人データは特定した目的のために使い、目的外の利用には原則として本人の同意が必要'],
        ['最も弱い環', '準備度は平均ではなく最も低いチェックで決まる']
      ],
      pitfalls: [
        'ラベルを確認せず「データはたくさんある」と作り始める。',
        '一回限りのエクスポートで学習し、本番用の定期フィードがないと後で気づく。',
        'プライバシーポリシーと同意を確認せず、個人データを新しい目的に使う。',
        'チェックを平均し、致命的な欠落を隠してしまう。'
      ],
      uses: [
        '試行の承認前に行う二週間のデータ評価。',
        '業務の専門家とのラベル付けプロジェクトの計画。',
        'パートナーやベンダーとのデータ共有条件の合意。'
      ],
      interview: [
        { q: 'ラベルが少なすぎるときはどうしますか？',
          a: '専門家に過去の事例へラベルを付けてもらう、ラベルが少なくて済むルールや異常検知から始める、日々の業務から新しいラベルを集めて増やす、といった方法があります。' },
        { q: 'なぜ「利用権」を早めに確認するのですか？',
          a: '目的や同意がユースケースをカバーしていないと、お金を使った後になって法務や顧客によってプロジェクトが止められる可能性があるからです。' }
      ]
    },
    'build-vs-buy': {
      facts: [
        ['SaaS', 'サービスとしてのソフトウェア。ベンダーが製品を運用し、利用者はサブスクリプション料金を払う'],
        ['基盤モデル', 'API 経由で使い、多くのタスクに適応させる大規模な事前学習済みモデル（言語や画像）'],
        ['RAG', '検索拡張生成。アプリが関連文書を探し、質問と一緒にモデルへ渡す'],
        ['MLOps', '本番環境でモデルをデプロイ、監視、再学習するための実践とツール'],
        ['TCO', '総保有コスト。一定期間（通常 3–5 年）の導入費と運用費の合計'],
        ['ロックイン', 'ベンダーから乗り換えるコストと難しさ']
      ],
      pitfalls: [
        '三年間の TCO ではなく、初年度のコストだけを比べる。',
        '既存製品で十分解決できる共通ニーズのために独自モデルを作る。',
        '自社の競争優位そのものであるユースケースにブラックボックスを買う。',
        'ライセンスより高くつくこともある連携と研修を忘れる。'
      ],
      uses: [
        'ステアリングコミッティ向けの調達方針の決定資料。',
        '必須条件（セキュリティ、データの保管場所、撤退）付きのベンダー候補リスト。',
        '複数のユースケースを支えるプラットフォームチームの計画。'
      ],
      interview: [
        { q: '購入ではなく自社開発を選ぶのはどんなときですか？',
          a: 'ユースケースが自社データに基づく優位の源泉であるとき、合う製品がないとき、またはモデル・データの保管場所・大規模時のコストを制御する必要があり、それを運用するスキルがあるときです。' },
        { q: 'TCO にはどんな隠れたコストを含めますか？',
          a: '基幹システムとの連携、データ準備、セキュリティレビュー、チェンジマネジメントと研修、監視とサポート、そして撤退や移行のコストです。' }
      ]
    },
    'measuring-roi': {
      facts: [
        ['ベースライン', '変更前の KPI の値。同じ方法で測る'],
        ['対照群', '変更を受けない類似の単位。外部要因の影響を打ち消す'],
        ['正味の効果', '試行店の変化 − 対照群の変化'],
        ['ROI', '(価値 − コスト) ÷ コスト（期間を明示）'],
        ['投資回収期間', '累積の正味価値が初期コストを上回るまでの月数'],
        ['先行指標', '事業の結果を予測する早期のシグナル（定着率、モデル誤差）']
      ],
      pitfalls: [
        '前後比較だけを報告し、季節の効果を AI の効果だと主張する。',
        'もともと業績の良かった店舗を試行店に選ぶ。',
        '運用コストや、モデルを健全に保つ人員を除外する。',
        'モデルの精度だけを測り、事業 KPI を測らない。'
      ],
      uses: [
        '試行終了時の実施可否（Go / No-Go）判断。',
        'AI ポートフォリオの四半期価値レポート。',
        '約束ではなく実測の数字で事業計画を見直す。'
      ],
      interview: [
        { q: '試行で廃棄が 1.4 ポイント減りました。何を尋ねますか？',
          a: '同じ期間に AI を使わなかった類似店舗で何が起きたか？ その差だけが AI の効果です。次に、コストはいくらか、人は予測に従っているかを尋ねます。' },
        { q: '対照群はどう選びますか？',
          a: '規模、地域、実績が似た単位を、できれば無作為に選び、同じ期間に同じ KPI 定義で測ります。' }
      ]
    }
  });
})();
