/* AI Use Cases by Industry track — Real world (level 'pro'): running a use-case workshop with a client,
 * the post-mortem of a pilot that failed, and getting past "PoC fatigue" in the Japan market.
 * Stage is 800 x 450 px; notes panel lines are found by their exact full text (at('...')).
 * Every step calls render(a, n), which paints the complete picture for step n. Prefix: taibyindust-p-.
 * All companies, people and figures are fictional examples; every figure is computed and checked. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'taibyindust-p-';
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
  /* a person: initials in a coloured circle, name and role below */
  var person = function (s, k, x, y, ini, name, role, t) {
    return s.item(k, x, y, '<i class="taibyindust-p-av">' + ini + '</i><b>' + name + '</b><small>' + role + '</small>', { w: 92, cls: 'taibyindust-p-person ' + t });
  };
  var TT = ['blue', 'red', 'purple', 'green', 'amber'];

  var S = [];

  /* ======================= 1. Running a Use-Case Workshop ======================= */
  (function () {
    var s = scene('ws');
    var code = [
      '# ユースケース・ワークショップの進め方',
      '課題を持つ人たちと半日で',
      '目標: オーナー付きのパイロット二つ',
      '',
      '# 事前準備',
      '- 事業目標とその KPI を合意',
      '- 現場、IT、スポンサーを招待',
      '',
      '# アジェンダ',
      '- 目標 → ペインポイント → アイデア → スコア → オーナー',
      '',
      '# 発散',
      '- ペインポイントはスライドでなく現場から',
      '- ロングリスト: まずは量',
      '',
      '# 収束',
      '- 重複をまとめ、各アイデアに種類のタグ',
      '- 価値 × 実現性でスコア化、リスク確認',
      '',
      '# 締め',
      '- 各パイロット: オーナー、KPI、データ確認、期日',
      '- 一日以内にサマリーを送付'
    ];
    var at = finder(code, 'use-case-workshop');
    var AG = [['目標', 30], ['ペインポイント', 45], ['アイデア', 45], ['クラスタリング', 30], ['スコア', 45], ['オーナー', 30]];
    var TOTAL = AG.reduce(function (t, x) { return t + x[1]; }, 0);
    /* idea funnel: raw ideas, after merging duplicates, scoring 12 or more, chosen pilots */
    var FUN = [['アイデア', 24], ['統合後', 14], ['スコア ≥ 12', 6], ['パイロット', 2]];
    /* the 24 sticky notes: type of each (index into TT), and which are kept after merging */
    var TYPE = [0, 1, 1, 0, 2, 3, 4, 1, 0, 3, 1, 4, 0, 3, 1, 4, 0, 2, 1, 3, 4, 0, 1, 3];
    var KEEP = [0, 1, 4, 5, 6, 8, 9, 11, 12, 15, 17, 19, 20, 22];
    var TOP6 = [1, 0, 6, 11, 9, 20];
    var PILOT = [1, 0];
    if (TOTAL !== 225 || TYPE.length !== FUN[0][1] || KEEP.length !== FUN[1][1] || TOP6.length !== FUN[2][1] || PILOT.length !== FUN[3][1]) throw new Error('use-case-workshop: data');
    TOP6.forEach(function (k) { if (KEEP.indexOf(k) < 0) throw new Error('use-case-workshop: top idea was merged'); });
    var html = s.item('h', 14, 4, '<div class="taibyindust-kick">Hoshino Parts · AI ユースケース・ワークショップ · 目標: 2 年で不良品と停止時間を −20%</div>', { w: 772 });
    html += person(s, 'p0', 18, 30, 'KM', 'Mori さん', '工場長', 'amber') +
      person(s, 'p1', 18, 112, 'TA', 'Abe さん', 'ラインリーダー', 'green') +
      person(s, 'p2', 18, 194, 'HI', 'Ito さん', 'IT 責任者', 'blue') +
      person(s, 'p3', 18, 276, 'RK', 'Ren', 'ファシリテーター', 'purple');
    html += s.item('ag', 130, 30, AG.map(function (x, k) {
      return '<span id="' + s.id('a' + k) + '" style="flex:' + x[1] + '">' + x[0] + '<small>' + x[1] + ' 分</small></span>';
    }).join('') + '<em>' + TOTAL + ' 分</em>', { w: 656, cls: 'taibyindust-p-agenda' });
    html += s.item('pn', 130, 84, ['溶接の不良', 'プレスの計画外停止', '目視検査', '見積の遅さ'].map(function (t) {
      return '<span class="chip red">' + t + '</span>';
    }).join(' '), { w: 656, cls: 'taibyindust-p-chips' });
    html += s.item('wall', 130, 124, '<div class="taibyindust-p-wall">' + TYPE.map(function (t, k) {
      return '<i id="' + s.id('n' + k) + '" style="--k:' + k + '"></i>';
    }).join('') + '</div>', { w: 330, h: 196, cls: 'card taibyindust-card gray' });
    html += s.item('fn', 476, 124, '<div class="hd">アイデアのファネル</div>' + FUN.map(function (f, k) {
      return '<div class="taibyindust-p-fun" id="' + s.id('f' + k) + '"><i style="width:' + Math.round(f[1] / FUN[0][1] * 100) + '%"></i><b>' + f[1] + '</b><span>' + f[0] + '</span></div>';
    }).join(''), { w: 310, cls: 'card taibyindust-card purple' });
    html += s.item('pl', 130, 332, '<div class="taibyindust-p-pilot"><b>溶接不良の検知</b><span>オーナー: Abe さん · KPI: 不良率 · データ確認: 2 週間</span></div>' +
      '<div class="taibyindust-p-pilot"><b>プレス機の予知保全</b><span>オーナー: Mori さん · KPI: 停止時間 h · データ確認: 2 週間</span></div>', { w: 656 });
    html += s.item('m', 0, 404, '<span>オーナー、KPI、期日付きのパイロット二つを持ち帰る</span>', { w: 800, cls: 'moral' });
    var render = function (a, n) {
      var on = 'h p0 p1 p2 p3';
      if (n >= 1) on += ' ag';
      if (n >= 2) on += ' pn';
      if (n >= 3) on += ' wall';
      if (n >= 4) on += ' fn';
      if (n >= 6) on += ' pl';
      if (n >= 7) on += ' m';
      s.paint(a, on);
      var stage = [0, 0, 1, 2, 3, 4, 5, 5][Math.min(n, 7)];
      AG.forEach(function (x, k) { onoff(a, s.id('a' + k), 'taibyindust-p-now', n >= 1 && k === stage); onoff(a, s.id('a' + k), 'taibyindust-p-done', n >= 1 && k < stage); });
      TYPE.forEach(function (t, k) {
        var nid = s.id('n' + k);
        tone(a, nid, n >= 4 ? TT[t] : 'gray');
        onoff(a, nid, 'taibyindust-on', n >= 3);
        onoff(a, nid, 'taibyindust-p-gone', n >= 4 && KEEP.indexOf(k) < 0);
        onoff(a, nid, 'taibyindust-p-low', n >= 5 && KEEP.indexOf(k) >= 0 && TOP6.indexOf(k) < 0);
        onoff(a, nid, 'taibyindust-p-star', n >= 6 && PILOT.indexOf(k) >= 0);
      });
      FUN.forEach(function (f, k) { onoff(a, s.id('f' + k), 'taibyindust-on', n >= [4, 4, 5, 6][k]); });
      onoff(a, s.id('p1'), 'glow', n === 2);
      onoff(a, s.id('p3'), 'glow', n === 3);
    };
    var go = function (n, fl) { return function (a) { render(a, n); if (fl) a.flash(s.ids(fl)); }; };
    S.push({
      level: 'pro', id: 'use-case-workshop', title: 'ユースケース・ワークショップの進め方', pillar: 'ワークショップ', file: 'use-case-workshop.md',
      tag: '適切な人たちと半日を過ごせば、<b>24 件のアイデア</b>が<b>2 つのパイロット</b>になり、それぞれにオーナー、KPI、期日が付きます。',
      code: code.join('\n'), html: html,
      steps: [
        { line: at('# ユースケース・ワークショップの進め方', '課題を持つ人たちと半日で', '目標: オーナー付きのパイロット二つ', '# 事前準備', '- 事業目標とその KPI を合意', '- 現場、IT、スポンサーを招待'),
          say: 'Ren が Hoshino Parts で AI ワークショップを開きます。目標は事前に合意済みです: 二年で<b>不良品と停止時間を −20%</b>。会場にはスポンサー、ライン長、IT がいます。', run: go(0), wait: 4000 },
        { line: at('# アジェンダ', '- 目標 → ペインポイント → アイデア → スコア → オーナー'),
          say: 'アジェンダは <b>' + TOTAL + ' 分</b>です。目標、ペインポイント、アイデア、クラスタリング、スコアリング、オーナー決めの順です。アイデアはペインポイントの<b>後</b>に出し、決して先には出しません。', run: go(1, 'ag'), wait: 3800 },
        { line: at('# 発散', '- ペインポイントはスライドでなく現場から'),
          say: 'ライン長の Abe さんが本当の痛みを挙げます: <b>溶接の不良品</b>、プレス機の突発停止、手作業の検査、遅い見積もり。お金がどこから漏れているかは現場が知っています。', run: go(2, 'pn'), wait: 4000 },
        { line: at('- ロングリスト: まずは量'),
          say: '全員が付箋にアイデアを書きます。<b>' + FUN[0][1] + ' 件のアイデア</b>が出ました。まだ評価はしません。まずは量です。', run: go(3, 'wall'), wait: 3400 },
        { line: at('# 収束', '- 重複をまとめ、各アイデアに種類のタグ'),
          say: 'ここから収束です。重複をまとめ、各アイデアに種類（色）のタグを付けます。 ' + FUN[0][1] + ' 件のアイデアが <b>' + FUN[1][1] + '</b> 件になります。', run: go(4, 'fn'), wait: 3600 },
        { line: at('- 価値 × 実現性でスコア化、リスク確認'),
          say: 'それぞれを価値 × 実現性でスコア化し、リスクを確認します。<b>' + FUN[2][1] + '</b> 件のアイデアが 12 点以上でした。', run: go(5), wait: 3400 },
        { line: at('# 締め', '- 各パイロット: オーナー、KPI、データ確認、期日'),
          say: '<b>パイロットを二つ</b>選びます。それぞれが事業側のオーナー、KPI、二週間のデータ確認、期日を持って部屋を出ます。', run: go(6, 'pl'), wait: 3800 },
        { line: at('- 一日以内にサマリーを送付'),
          say: '熱意が高いうちに、一日以内にサマリーを送ります。持ち帰るのは二つのパイロット。それぞれに<b>オーナー</b>、<b>KPI</b>、<b>期日</b>があります。', run: go(7), wait: 3600 }
      ]
    });
  })();

  /* ======================= 2. A Pilot That Failed ======================= */
  (function () {
    var s = scene('fp');
    var code = [
      '# 失敗したパイロット',
      'Kurenai Metals: 部品のカメラ検査',
      'デモでは正解率 97%',
      '',
      '# ラインで起きたこと',
      '- 一か月で部品 20,000 個、不良 100 個',
      '- 検出 70、見逃し 30、誤検知 597',
      '',
      '# 正解率が問題を隠した',
      '- 不良はまれなので、正解率は高く見える',
      '- 本物のアラートは約 10 件に 1 件だけ',
      '',
      '# 根本原因',
      '- 合意された成功指標がない',
      '- 冬の画像一か月分だけで学習',
      '- ラインにオーナーがおらず、業務フローも不変',
      '- 検査員がアラートを信用しなくなった',
      '',
      '# 次回は',
      '- まず再現率と適合率の目標を合意',
      '- 季節をまたいでシャドーモードで運用',
      '- ラインのオーナーが検査工程を再設計'
    ];
    var at = finder(code, 'failed-pilot');
    var PARTS = 20000, DEF = 100, RECALL = 70, FA_RATE = 3;
    var TP = DEF * RECALL / 100, FN = DEF - TP, GOOD = PARTS - DEF, FP = GOOD * FA_RATE / 100, TN = GOOD - FP;
    var ACC = (TP + TN) / PARTS * 100, PREC = TP / (TP + FP) * 100;
    var CHECKED = [100, 78, 52, 30, 12];          /* % of alerts inspectors checked, weeks 1-5 */
    if (TP !== 70 || FN !== 30 || FP !== 597 || TN !== 19303 || ACC.toFixed(1) !== '96.9' || PREC.toFixed(1) !== '10.5') throw new Error('failed-pilot: data');
    var f1 = function (x) { return x.toFixed(1); };
    var html = s.item('h', 14, 4, '<div class="taibyindust-kick">Kurenai Metals · カメラ検査パイロット · 振り返り（ポストモーテム）</div>', { w: 772 });
    html += s.item('demo', 14, 28, '<div class="hd">デモ当日</div><b class="taibyindust-big">' + f1(ACC) + '%</b><div class="taibyindust-s">正解率</div>', { w: 150, cls: 'card taibyindust-card green' });
    html += s.item('cm', 178, 28, '<div class="hd">ラインでの一か月 · ' + num(PARTS) + ' 個</div><div class="taibyindust-p-cm">' +
      '<span></span><b>不良</b><b>良品</b>' +
      '<b>アラート</b><i class="green" id="' + s.id('tp') + '">' + TP + '<small>検出</small></i><i class="red" id="' + s.id('fp') + '">' + FP + '<small>誤検知</small></i>' +
      '<b>アラートなし</b><i class="amber" id="' + s.id('fn') + '">' + FN + '<small>見逃し</small></i><i class="gray" id="' + s.id('tn') + '">' + num(TN) + '<small>正しく良品</small></i>' +
      '</div>', { w: 330, cls: 'card taibyindust-card gray' });
    html += s.item('pr', 522, 28, '<div class="hd">本物だったアラート</div><div class="taibyindust-p-dots">' + range(20).map(function (k) {
      return '<i class="' + (k < 2 ? 'taibyindust-p-real' : '') + '"></i>';
    }).join('') + '</div><b class="taibyindust-big" style="--c:var(--red)">' + f1(PREC) + '%</b><span class="taibyindust-s"> 適合率: ' + TP + ' / ' + (TP + FP) + '</span>', { w: 264, cls: 'card taibyindust-card red' });
    html += s.item('ft', 14, 196, '<div class="hd">検査員がまだ確認したアラート</div><div class="taibyindust-p-weeks">' + CHECKED.map(function (v, k) {
      return '<div><i id="' + s.id('w' + k) + '" style="--v:' + v + '%"></i><span>週 ' + (k + 1) + '</span></div>';
    }).join('') + '</div>', { w: 250, cls: 'card taibyindust-card amber' });
    var CAUSES = ['合意された成功指標がない', '冬の画像一か月分', 'ラインのオーナーがいない', '業務フローは不変', 'アラート疲れ'];
    html += s.item('rc', 278, 196, '<div class="hd">根本原因</div>' + CAUSES.map(function (c, k) {
      return '<div class="taibyindust-p-cause" id="' + s.id('c' + k) + '"><i>✕</i>' + c + '</div>';
    }).join(''), { w: 240, cls: 'card taibyindust-card red' });
    html += s.item('nx', 532, 196, '<div class="hd">次回は</div><div class="taibyindust-t">• 目標: 再現率 ≥ 90%、適合率 ≥ 50%<br>• 季節をまたいでシャドーモード<br>• ラインのオーナーが工程を再設計</div>', { w: 254, cls: 'card taibyindust-card green' });
    html += s.item('m', 0, 404, '<span>パイロットが失敗する原因は、モデルよりも指標・データ・オーナーシップであることが多い</span>', { w: 800, cls: 'moral' });
    var render = function (a, n) {
      var on = 'h demo';
      if (n >= 1) on += ' cm';
      if (n >= 3) on += ' pr';
      if (n >= 4) on += ' ft';
      if (n >= 5) on += ' rc';
      if (n >= 8) on += ' nx';
      if (n >= 9) on += ' m';
      s.paint(a, on);
      ['tp', 'fp', 'fn', 'tn'].forEach(function (k, j) { onoff(a, s.id(k), 'taibyindust-on', n >= 1 && (n >= 2 || j === 0 || j === 3)); });
      onoff(a, s.id('fp'), 'glow', n === 3);
      CHECKED.forEach(function (v, k) { onoff(a, s.id('w' + k), 'taibyindust-on', n >= 4); });
      var shownC = [0, 0, 0, 0, 0, 1, 3, 5, 5, 5][Math.min(n, 9)];
      if (n === 5) shownC = 2;
      CAUSES.forEach(function (c, k) { onoff(a, s.id('c' + k), 'taibyindust-on', k < shownC); });
      tone(a, s.id('demo'), n >= 3 ? 'gray' : 'green');
    };
    var go = function (n, fl) { return function (a) { render(a, n); if (fl) a.flash(s.ids(fl)); }; };
    S.push({
      level: 'pro', id: 'failed-pilot', title: '失敗したパイロット', pillar: '振り返り', file: 'failed-pilot.md',
      tag: '「正解率 97%」の検査パイロットは五週間後に停止されました。主な問題はモデルではありませんでした。',
      code: code.join('\n'), html: html,
      steps: [
        { line: at('# 失敗したパイロット', 'Kurenai Metals: 部品のカメラ検査', 'デモでは正解率 97%'),
          say: 'Kurenai Metals は機械加工部品の<b>カメラ検査</b>をパイロット導入しました。デモ当日、ベンダーが示した正解率は <b>' + f1(ACC) + '%</b>。誰もが満足しました。', run: go(0), wait: 3600 },
        { line: at('# ラインで起きたこと', '- 一か月で部品 20,000 個、不良 100 個'),
          say: 'ラインでは一か月で ' + num(PARTS) + ' 個の部品がカメラの前を通りました。そのうち不良品はわずか <b>' + DEF + '</b> 個で、 ' + num(TN) + ' 個の良品は正しく合格しました。', run: go(1, 'cm'), wait: 3800 },
        { line: at('- 検出 70、見逃し 30、誤検知 597'),
          say: 'モデルは <b>' + TP + '</b> 個の不良を検出し、見逃しは ' + FN + '個でした。しかし良品に対しても <b>' + FP + ' 件の誤検知</b>を出しました。', run: go(2), wait: 3600 },
        { line: at('# 正解率が問題を隠した', '- 不良はまれなので、正解率は高く見える', '- 本物のアラートは約 10 件に 1 件だけ'),
          say: '不良はまれなので、正解率は高く見えました。しかしアラート ' + (TP + FP) + ' 件のうち本物は ' + TP + ' 件だけでした: <b>適合率 ' + f1(PREC) + '%</b>、およそ 10 件に 1 件です。', run: go(3, 'pr'), wait: 4000 },
        { line: at('- 検査員がアラートを信用しなくなった'),
          say: '検査員は十回のうち九回、誤検知のためにラインへ足を運びました。第 5 週には、確認したアラートはわずか <b>' + CHECKED[4] + '%</b> になり、パイロットは停止されました。', run: go(4, 'ft'), wait: 4000 },
        { line: at('# 根本原因', '- 合意された成功指標がない', '- 冬の画像一か月分だけで学習'),
          say: '責任追及をしない振り返りで原因がわかりました。誰も<b>成功の意味</b>を合意していませんでした。さらにモデルは一か月分の<b>冬</b>の画像で学習しており、春の光で画像が変わってしまいました。', run: go(5, 'rc'), wait: 4400 },
        { line: at('- ラインにオーナーがおらず、業務フローも不変'),
          say: 'ラインの誰もパイロットの<b>オーナー</b>ではなく、検査工程も変わりませんでした。検査員は相変わらず全部品を確認していたので、何も削減できませんでした。', run: go(6), wait: 4000 },
        { line: at('- 検査員がアラートを信用しなくなった', '# 根本原因'),
          say: 'まとめると原因は五つで、モデル自体に関するものは一つだけです。アラート疲れは症状でした。', run: go(7), wait: 3400 },
        { line: at('# 次回は', '- まず再現率と適合率の目標を合意', '- 季節をまたいでシャドーモードで運用', '- ラインのオーナーが検査工程を再設計'),
          say: '次回は: まず<b>再現率と適合率の目標</b>を合意し、季節をまたいで<b>シャドーモード</b>（アラートを記録するだけで対応はしない）で運用し、ラインのオーナーに工程の再設計を任せます。', run: go(8, 'nx'), wait: 4400 },
        { line: at('デモでは正解率 97%'),
          say: 'パイロットが失敗する原因は、モデルよりも<b>指標・データ・オーナーシップ</b>であることが多いのです。', run: go(9), wait: 3400 }
      ]
    });
  })();

  /* ======================= 3. Japan: Getting Past PoC Fatigue ======================= */
  (function () {
    var s = scene('jp');
    var code = [
      '# 日本: PoC 疲れを乗り越える',
      '多くの PoC、本番化はわずか',
      '「PoC 疲れ」(PoC疲れ) と呼ばれる',
      '',
      '# よく見られるパターン',
      '- PoC ごとに小さな個別承認',
      '- 合意型の承認（稟議）に時間がかかる',
      '- ベンダーや SIer が開発し、ノウハウが流出',
      '- 本番化の予算が計画されていない',
      '',
      '# それでも導入が進む理由',
      '- 高齢化社会の人手不足',
      '- 事務作業への生成 AI',
      '',
      '# 解決策',
      '- PoC 前に事業オーナーと KPI',
      '- 実施可否（Go / No-Go）の基準を事前に合意',
      '- 本番化までの予算を確保',
      '- 現場とともに本番でスモールスタート',
      '- ノウハウを社内に残す'
    ];
    var at = finder(code, 'japan-poc-fatigue');
    /* Yamabuki Foods (fictional): nine PoCs in two years and why eight stopped (reason index; -1 = in production) */
    var REASONS = ['オーナー不在', '本番予算なし', '成功基準なし', 'データ未準備'];
    var POC = [
      ['チャットボット', 0], ['需要予測', -1], ['棚カメラ', 3], ['請求書読み取り', 1], ['品質画像検査', 2],
      ['ルート計画', 0], ['レシピ AI', 2], ['解約予測モデル', 0], ['省エネ', 1]
    ];
    var LIVE0 = POC.filter(function (p) { return p[1] < 0; }).length;
    var TALLY = REASONS.map(function (r, k) { return POC.filter(function (p) { return p[1] === k; }).length; });
    var NEXT = [3, 2];                                   /* next year: PoCs, in production */
    var R0 = Math.round(LIVE0 / POC.length * 100), R1 = Math.round(NEXT[1] / NEXT[0] * 100);
    if (POC.length !== 9 || LIVE0 !== 1 || TALLY.join() !== '3,2,2,1' || R0 !== 11 || R1 !== 67) throw new Error('japan-poc-fatigue: data');
    var html = s.item('h', 14, 4, '<div class="taibyindust-kick">Yamabuki Foods · 2 年間の AI PoC</div>', { w: 772 });
    html += s.item('tl', 14, 28, '<div class="taibyindust-p-tl">' + POC.map(function (p, k) {
      return '<div class="taibyindust-p-poc" id="' + s.id('q' + k) + '"><b>' + p[0] + '</b><small id="' + s.id('rs' + k) + '">' + (p[1] < 0 ? '本番稼働中' : REASONS[p[1]]) + '</small></div>';
    }).join('') + '</div>', { w: 772, cls: 'card taibyindust-card gray' });
    html += s.item('rt', 14, 150, '<b class="taibyindust-big" style="--c:var(--red)">' + LIVE0 + ' / ' + POC.length + '</b><div class="taibyindust-s">本番到達 (' + R0 + '%)</div>', { w: 150, cls: 'card taibyindust-card red' });
    html += s.item('ty', 178, 150, '<div class="hd">止まった理由</div>' + REASONS.map(function (r, k) {
      return '<div class="taibyindust-p-ty"><span>' + r + '</span><i style="width:' + TALLY[k] * 26 + 'px"></i><b>' + TALLY[k] + '</b></div>';
    }).join(''), { w: 268, cls: 'card taibyindust-card amber' });
    var PAT = ['小さな個別承認', '合意（稟議）に時間がかかる', 'ベンダーが開発、ノウハウ流出', '本番予算なし'];
    html += s.item('pt', 460, 150, '<div class="hd">よく見られるパターン</div>' + PAT.map(function (t, k) {
      return '<div class="taibyindust-p-pat" id="' + s.id('pt' + k) + '">' + t + '</div>';
    }).join(''), { w: 326, cls: 'card taibyindust-card purple' });
    html += s.item('dr', 14, 246, '<span class="chip blue">人手不足</span> <span class="chip green">業務での生成 AI</span>', { w: 150, cls: 'taibyindust-p-chips' });
    var FIX = ['まずオーナー + KPI', '実施可否を事前に合意', '本番予算を計画', '現場とスモールスタート', 'ノウハウを社内に'];
    html += s.item('fx', 460, 150, '<div class="hd">解決策</div>' + FIX.map(function (t) { return '<div class="taibyindust-p-fix">✓ ' + t + '</div>'; }).join(''), { w: 326, cls: 'card taibyindust-card green' });
    html += s.item('nx', 14, 318, '<div class="taibyindust-p-next"><b class="taibyindust-big" style="--c:var(--green)">' + NEXT[1] + ' / ' + NEXT[0] + '</b>' +
      '<span>翌年: PoC を絞り、 ' + R1 + '% が本番到達 (以前は ' + R0 + '%)</span></div>', { w: 432, cls: 'card taibyindust-card green' });
    html += s.item('m', 0, 404, '<span>PoC は少なく、どれも本番到達を前提に</span>', { w: 800, cls: 'moral' });
    var render = function (a, n) {
      var on = 'h tl';
      if (n >= 1) on += ' rt';
      if (n >= 2) on += ' ty';
      if (n >= 3 && n < 6) on += ' pt';
      if (n >= 5) on += ' dr';
      if (n >= 6) on += ' fx';
      if (n >= 7) on += ' nx';
      if (n >= 8) on += ' m';
      s.paint(a, on);
      POC.forEach(function (p, k) {
        var q = s.id('q' + k);
        tone(a, q, n >= 1 ? (p[1] < 0 ? 'green' : 'red') : 'gray');
        onoff(a, q, 'taibyindust-on', true);
        onoff(a, s.id('rs' + k), 'taibyindust-on', n >= 2 || (n >= 1 && p[1] < 0));
      });
      PAT.forEach(function (t, k) { onoff(a, s.id('pt' + k), 'taibyindust-on', k < [0, 0, 0, 2, 4, 4][Math.min(n, 5)]); });
    };
    var go = function (n, fl) { return function (a) { render(a, n); if (fl) a.flash(s.ids(fl)); }; };
    S.push({
      level: 'pro', id: 'japan-poc-fatigue', title: '日本: PoC 疲れを乗り越える', pillar: '日本', file: 'japan-poc-fatigue.md',
      tag: '日本企業の多くは PoC を繰り返しても、本番に至るものはわずかです。各 PoC を初日から<b>本番到達</b>を前提に設計しましょう。',
      code: code.join('\n'), html: html,
      steps: [
        { line: at('# 日本: PoC 疲れを乗り越える', '多くの PoC、本番化はわずか', '「PoC 疲れ」(PoC疲れ) と呼ばれる'),
          say: 'Yamabuki Foods は二年間で <b>' + POC.length + ' 件の AI PoC</b> を実施しました。どれもデモは見事でした。社員はこれを「PoC 疲れ」と呼び始めました。', run: go(0), wait: 3600 },
        { line: at('多くの PoC、本番化はわずか'),
          say: 'わずか <b>' + LIVE0 + ' / ' + POC.length + '</b> が本番に到達しました（需要予測）。割合は ' + R0 + '%.', run: go(1, 'rt'), wait: 3400 },
        { line: at('多くの PoC、本番化はわずか'),
          say: 'ほかはなぜ止まったのでしょうか。<b>オーナー不在</b> (' + TALLY[0] + ')、本番予算なし (' + TALLY[1] + ')、成功の定義なし (' + TALLY[2] + ')、データ未準備 (' + TALLY[3] + ')。モデル自体はおおむね機能していました。', run: go(2, 'ty'), wait: 4200 },
        { line: at('# よく見られるパターン', '- PoC ごとに小さな個別承認', '- 合意型の承認（稟議）に時間がかかる'),
          say: '日本でよく見られるパターン: PoC は<b>小さな個別承認</b>で始めやすい一方、本番化にはより大きな合意型の承認（<b>稟議</b>）が必要で、時間がかかります。', run: go(3, 'pt'), wait: 4400 },
        { line: at('- ベンダーや SIer が開発し、ノウハウが流出', '- 本番化の予算が計画されていない'),
          say: '多くの企業は開発をベンダーやシステムインテグレーター（SIer）に頼るため、ノウハウが彼らとともに<b>流出</b>します。そして本番化の予算は誰も計画していませんでした。', run: go(4), wait: 4000 },
        { line: at('# それでも導入が進む理由', '- 高齢化社会の人手不足', '- 事務作業への生成 AI'),
          say: 'それでも導入の圧力は高まり続けています。高齢化社会の<b>人手不足</b>と、日々の事務作業を助ける生成 AI です。', run: go(5, 'dr'), wait: 3800 },
        { line: at('# 解決策', '- PoC 前に事業オーナーと KPI', '- 実施可否（Go / No-Go）の基準を事前に合意', '- 本番化までの予算を確保', '- 現場とともに本番でスモールスタート', '- ノウハウを社内に残す'),
          say: '解決策: PoC の前に事業の<b>オーナーと KPI</b> を決める。実施可否（Go / No-Go）の基準を稟議に書き込む。本番予算を計画する。現場とともに実業務で<b>スモールスタート</b>する。ノウハウを社内に残す。', run: go(6, 'fx'), wait: 4800 },
        { line: at('- 実施可否（Go / No-Go）の基準を事前に合意'),
          say: '翌年、Yamabuki が実施した PoC はわずか ' + NEXT[0] + ' 件で、どれもこの方法で設計しました。<b>' + NEXT[1] + ' / ' + NEXT[0] + '</b> が本番に到達しました。割合は ' + R1 + '%.', run: go(7, 'nx'), wait: 3800 },
        { line: at('「PoC 疲れ」(PoC疲れ) と呼ばれる'),
          say: '<b>PoC を絞り</b>、どれも本番到達を前提に設計しましょう。', run: go(8), wait: 3400 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'use-case-workshop': {
      facts: [
        ['スポンサー', '目標を担い、予算を承認できる上級リーダー'],
        ['発散 / 収束', 'まず評価せずに多くの選択肢を出し、その後明確な基準で絞り込むこと'],
        ['ロングリスト', '弱いものも含めてすべてのアイデアを書き出したもの。統合は後で行う'],
        ['ユースケースのオーナー', 'IT だけでなく、KPI と業務変更に責任を持つ事業側の担当者'],
        ['データ確認', '結果を約束する前に、パイロットに必要なデータを短時間で確認すること']
      ],
      pitfalls: [
        'ベンダーのデモから始めてしまい、どのアイデアも「チャットボット」になる。',
        '部屋には管理職だけで、痛みを知る現場がいない。',
        'アイデアのリストで終わり、オーナーも KPI も期日もない。',
        '価値と実現性の共通定義がないまま、その場でスコアを付ける。'
      ],
      uses: [
        '事業部門の AI プログラムのキックオフ。',
        '新規顧客とのプリセールスでのディスカバリー。',
        'AI ロードマップの年次見直し。'
      ],
      interview: [
        { q: 'ワークショップが技術のウィッシュリストになるのをどう防ぎますか？',
          a: '事業目標と現場のペインポイントから始め、アイデアをスコア化するまでツール名を禁止し、どのアイデアにも動かす KPI を明記させます。' },
        { q: 'ワークショップ終了時、各パイロットに何がそろっている必要がありますか？',
          a: '事業側のオーナー、ベースライン付きの KPI、短いデータ確認、実施可否（Go / No-Go）の判断日、そしてカレンダーに入った次回の会議です。' }
      ]
    },
    'failed-pilot': {
      facts: [
        ['再現率', 'モデルが検出した本物の不良の割合（ここでは 100 件中 70 件 = 70%）'],
        ['適合率', 'アラートのうち本物の割合（ここでは 667 件中 70 件 ≈ 10.5%）'],
        ['正解率のパラドックス', '一方のクラスがまれだと、役に立たないモデルでも正解率が高くなりうること'],
        ['データドリフト', '本番データが学習データと異なること（例: 照明や季節の変化）'],
        ['シャドーモード', 'モデルをライブデータで動かして出力を記録するが、まだ誰も対応しない状態'],
        ['責任追及をしない振り返り', '誰かを責めるのではなく、仕組みの中に原因を探すレビュー']
      ],
      pitfalls: [
        '自社データでの再現率と適合率を求めずに、ベンダーの正解率の数値を受け入れる。',
        '短い期間だけでテストし、本番で新しい季節に出会う。',
        '検査プロセスを変えずにアラートだけを追加し、コストが削減されない。',
        'パイロットを教訓とともに締めくくらず、自然消滅させる。'
      ],
      uses: [
        '画像検査や不正検知のユースケースでパイロットの成功基準を書く。',
        'AI プログラム用の振り返りテンプレート。',
        'アラートを扱う人たちと一緒に判定しきい値を決める。'
      ],
      interview: [
        { q: 'モデルの正解率は 96.9% ですが、ユーザーは嫌っています。何を見ますか？',
          a: '混同行列です。不良がまれだと適合率が非常に低く、大半のアラートが誤りかもしれません。次に業務フローです。各アラートがユーザーにどれだけ負担をかけるか、しきい値を動かせるかを確認します。' },
        { q: 'このパイロットをどう再開しますか？',
          a: 'ラインのオーナーと再現率・適合率の目標を合意し、季節や照明をまたいで画像を集め、シャドーモードで運用し、しきい値を調整し、本番化の前に検査工程を再設計します。' }
      ]
    },
    'japan-poc-fatigue': {
      facts: [
        ['PoC', '概念実証: 本番に投資する前に、技術が機能するかを確かめる小さなテスト'],
        ['PoC 疲れ (PoC疲れ)', '多くの PoC が本番に到達しない状態を指す、日本で使われる言葉'],
        ['稟議 (ringi)', '提案書を回覧して合意と承認を得る日本の承認プロセス'],
        ['SIer', 'システムインテグレーター: 顧客のためにシステムを構築・運用する IT サービス企業。日本で広く使われている'],
        ['現場 (genba)', '実際に仕事が行われる最前線や職場'],
        ['スモールスタート (small start)', '範囲を限定して実際の本番で始め、その後拡大すること']
      ],
      pitfalls: [
        '本番化の費用を誰が払うのか見当もつかないまま PoC を承認する。',
        '業務が変わるかではなく、モデルが動くかで PoC を評価する。',
        'ノウハウをすべてベンダーに残し、新しいユースケースのたびにゼロから始める。',
        'どれも小さすぎて意味をなさない PoC を、たくさん並行して走らせる。'
      ],
      uses: [
        '実施可否（Go / No-Go）の基準と本番予算を含む稟議を書く。',
        '知識移転と合同チームを盛り込んだベンダー契約を設計する。',
        '再利用できるデータとプラットフォームを担う社内 AI チームを立ち上げる。'
      ],
      interview: [
        { q: '日本のクライアントが AI の PoC を八件実施しましたが、本番稼働はゼロです。何を提案しますか？',
          a: '新しい PoC を始めるのをやめます。事業オーナーと明確な KPI がある一つか二つを選び、実施可否（Go / No-Go）の基準と本番予算を稟議に書き込み、現場とともに実業務で小さく始め、ベンダーと並行して社内のスキルを育てます。' },
        { q: 'AI プロジェクトで合意型の承認が重要なのはなぜですか？',
          a: '本番化には、新たにより大きな承認が必要になることがよくあります。その承認を見据えて（オーナー、数値、リスク）PoC を設計していないと、デモが成功してもプロジェクトは止まってしまいます。' }
      ]
    }
  });
})();
