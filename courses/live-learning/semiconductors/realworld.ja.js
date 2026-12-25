/* Semiconductors & Electronics track — Real world (level 'pro'): an excursion incident in a fab, the Japan
 * market, and a client case on moving a chip to a newer process node (break-even volume, checked below).
 * Uses the helpers in window.SEMI (core.js). Notes lines are found by EXACT text with SEMI.finder.
 * Steps build on each other; a jump replays them with a.instant, so a deep link lands on the same picture.
 * Every class and id starts with smc (CSS: core.css for smc-*, realworld.css for smc4-*).
 * People, companies and figures are fictional examples (Hoshi Foundry, Kitsune Logic are not real). Japan
 * market facts are kept general and to well-known public points. */
(function () {
  'use strict';
  var I = LL.item;
  var SEMI = window.SEMI;
  var tone = SEMI.tone, moral = SEMI.moral, hd = SEMI.hd, li = SEMI.li, field = SEMI.field, usd = SEMI.usd, num = SEMI.num;
  var S = [];

  /* ======================= 1. Incident: A Drifting Chamber ======================= */
  (function () {
    var L = [
      '# インシデント：ずれ始めたチャンバー',
      '土曜日 02:10、Hoshi Foundry の Line 2（架空）',
      '',
      '# 検知',
      '- 02:10 CVD-07 のチャンバー B で SPC ルール B が発報',
      '- 02:25 MES がチャンバーをホールド：新しいロットは入れない',
      '',
      '# 封じ込め：どのウェーハにリスクがあるか？',
      '- ずれは 9 ロット前に始まった：9 × 25 = 225 枚',
      '- 7 ロットはまだファブ内 → ホールドする',
      '- 2 ロットはすでに顧客のプローブテストへ → 顧客に伝える',
      '',
      '# 処置',
      '- 225 枚すべてを測定：150 枚は問題なし、50 枚は再加工、25 枚は廃棄',
      '- 廃棄コスト：25 × これまでの加工費 $4,000 = $100,000',
      '',
      '# 修正と再発防止（8D）',
      '- 根本原因：チャンバー部品の摩耗。保守が 3 週間遅れていた',
      '- 修正：部品を交換し、チャンバーを再認定',
      '- 再発防止：SPC が装置を自動でホールド。保守を MES で管理',
      '- 顧客：まず第一報、その後に正式な 8D 報告書'
    ];
    var at = SEMI.finder(L, 'semi-excursion');
    var LOTS = 9, WPL = 25, IN_FAB = 7, SHIPPED = LOTS - IN_FAB;
    var AT_RISK = LOTS * WPL;
    var DISP = [['問題なし', 150, 'smc-k1'], ['再加工', 50, 'smc-k2'], ['廃棄', 25, 'smc-k5']];
    var SPENT = 4000, SCRAP = DISP[2][1] * SPENT;
    if (AT_RISK !== 225 || SHIPPED !== 2 || DISP.reduce(function (s, d) { return s + d[1]; }, 0) !== AT_RISK || SCRAP !== 100000) throw new Error('semi-excursion: data drifted');
    var PH = [['検知', 'amber'], ['封じ込め', 'red'], ['処置', 'purple'], ['再発防止', 'green']];
    var phid = function (k) { return 'smc4-ex-ph' + k; };
    var lot = function (k) { return 'smc4-ex-l' + k; };
    var lots = '';
    for (var k = 0; k < LOTS; k++) lots += '<div class="smc4-lot" id="' + lot(k) + '"><b>' + (k + 1) + '</b><small>25</small></div>';
    var CLK = 'smc4-ex-clock';
    var phase = function (a, n) { PH.forEach(function (p, k) { if (k === n) a.add(phid(k), 'smc-on'); else a.rm(phid(k), 'smc-on'); }); };
    S.push({
      level: 'pro', id: 'semi-excursion', title: 'インシデント：ずれ始めたチャンバー', pillar: 'インシデント', file: 'excursion.md',
      tag: '装置がずれ始めたら、<b>検知、封じ込め、判断、修正</b>の順に動き、顧客に情報を伝え続けます。',
      code: L.join('\n'),
      html:
        PH.map(function (p, k) { return I(phid(k), 20 + k * 195, 16, p[0], { w: 175, cls: 'smc-tag hidden', style: '--c:var(--' + p[1] + ')' }); }).join('') +
        I(CLK, 20, 66, '', { w: 230, cls: 'card amber smc4-clock hidden' }) +
        I('smc4-ex-lots', 270, 66, hd('ずれ開始後にチャンバー B を通ったロット') + '<div class="smc4-lots">' + lots + '</div>' +
          '<div class="smc-txt" id="smc4-ex-lt"></div>', { w: 510, cls: 'card gray hidden' }) +
        I('smc4-ex-disp', 20, 206, hd('225 枚の処置') +
          '<div class="smc-stack">' + DISP.map(function (d, k) { return '<i class="' + d[2] + '" id="smc4-ex-s' + k + '"></i>'; }).join('') + '</div>' +
          '<div class="smc4-leg">' + DISP.map(function (d, k) { return '<span class="hidden" id="smc4-ex-d' + k + '"><span class="smc-key ' + d[2] + '"></span>' + d[0] + ' <b>' + d[1] + '</b></span>'; }).join('') + '</div>' +
          '<div class="field hidden" id="smc4-ex-cost"><i>廃棄コスト</i><b>' + usd(SCRAP) + '</b></div>',
          { w: 370, cls: 'card purple hidden' }) +
        I('smc4-ex-8d', 410, 206, hd('8D：修正と再発防止') +
          '<div class="hidden" id="smc4-ex-e0">' + li('<b>根本原因</b>：部品の摩耗、保守が 3 週間遅れ') + '</div>' +
          '<div class="hidden" id="smc4-ex-e1">' + li('<b>修正</b>：部品を交換し、再認定') + '</div>' +
          '<div class="hidden" id="smc4-ex-e2">' + li('<b>再発防止</b>：SPC が装置を自動でホールド') + '</div>' +
          '<div class="hidden" id="smc4-ex-e3">' + li('<b>顧客</b>：まず第一報、その後に 8D') + '</div>',
          { w: 370, cls: 'card green hidden' }) +
        moral('smc4-ex-moral', '検知、封じ込め、判断、修正、そして顧客には早く伝える'),
      steps: [
        { line: at('# インシデント：ずれ始めたチャンバー', '土曜日 02:10、Hoshi Foundry の Line 2（架空）'),
          say: '土曜日、02:10。あなたは Hoshi Foundry の Line 2 で当番の歩留まりエンジニアです。電話が鳴ります。',
          run: function (a) {
            PH.forEach(function (p, k) { a.show(phid(k)); }); a.show(CLK);
            a.text(CLK, '<div class="smc-big">02:10</div><div class="smc-cap smc-center">土曜日 · 当番</div>');
          }, wait: 3600 },
        { line: at('# 検知', '- 02:10 CVD-07 のチャンバー B で SPC ルール B が発報'),
          say: '<b>検知</b>：CVD-07 のチャンバー B で SPC ルール B が発報しました。SPC のレッスンと同じずれのパターンです。',
          run: function (a) {
            phase(a, 0);
            a.text(CLK, '<div class="smc-big">02:10</div><div class="smc-cap smc-center">SPC ルール B · CVD-07 B</div>');
          }, wait: 3800 },
        { line: at('- 02:25 MES がチャンバーをホールド：新しいロットは入れない'),
          say: '02:25、MES でチャンバーを<b>ホールド</b>します。まず被害を止めます。新しいロットはもう入れません。',
          run: function (a) {
            a.text(CLK, '<div class="smc-big">02:25</div><div class="smc-cap smc-center">チャンバー B をホールド</div>'); a.flash(CLK);
          }, wait: 3800 },
        { line: at('# 封じ込め：どのウェーハにリスクがあるか？', '- ずれは 9 ロット前に始まった：9 × 25 = 225 枚'),
          say: '<b>封じ込め</b>：どのウェーハにリスクがあるでしょう？ チャートを見ると、ずれは 9 ロット前に始まっています。9 × 25 = <b>225 枚</b>です。',
          run: function (a) {
            phase(a, 1); a.show('smc4-ex-lots');
            a.text('smc4-ex-lt', 'リスクあり：<b>' + LOTS + ' ロット × ' + WPL + ' = ' + AT_RISK + ' wafers</b>');
          }, wait: 4200 },
        { line: at('- 7 ロットはまだファブ内 → ホールドする'),
          say: '7 ロットはまだファブ内にあります。MES はそれらを今いる場所で<b>ホールド</b>し、先へ進めないようにします。',
          run: function (a) {
            for (var k = 0; k < IN_FAB; k++) a.add(lot(k), 'smc4-hold');
            a.text('smc4-ex-lt', 'リスクあり：<b>' + AT_RISK + ' 枚</b> · ' + IN_FAB + ' ロットをファブ内でホールド');
          }, wait: 4000 },
        { line: at('- 2 ロットはすでに顧客のプローブテストへ → 顧客に伝える'),
          say: '2 ロットはすでに Kitsune のプローブテストへ出ています。疑わしいウェーハがパッケージされる前に、<b>今すぐ</b>顧客に電話します。',
          run: function (a) {
            for (var k = IN_FAB; k < LOTS; k++) a.add(lot(k), 'smc4-out');
            a.text('smc4-ex-lt', IN_FAB + ' ロットをホールド · <b>' + SHIPPED + ' ロットが顧客先</b>：Kitsune に連絡');
          }, wait: 4200 },
        { line: at('# 処置', '- 225 枚すべてを測定：150 枚は問題なし、50 枚は再加工、25 枚は廃棄'),
          say: '<b>処置</b>：225 枚すべてを測定します。150 枚は問題なし、50 枚は再加工でき、25 枚は廃棄が必要です。',
          run: function (a) {
            phase(a, 2); a.show('smc4-ex-disp');
            DISP.forEach(function (d, k) { a.later(250 * k, function () { a.show('smc4-ex-d' + k); a.css('smc4-ex-s' + k, 'width', (d[1] / AT_RISK * 100) + '%'); }); });
          }, wait: 4400 },
        { line: at('- 廃棄コスト：25 × これまでの加工費 $4,000 = $100,000'),
          say: '廃棄するウェーハには、それぞれすでに約 $4,000 の加工費がかかっています。25 × $4,000 = <b>$100,000</b> の損失です。',
          run: function (a) { a.show('smc4-ex-cost'); a.flash('smc4-ex-cost'); }, wait: 3800 },
        { line: at('# 修正と再発防止（8D）', '- 根本原因：チャンバー部品の摩耗。保守が 3 週間遅れていた', '- 修正：部品を交換し、チャンバーを再認定'),
          say: 'チームは<b>根本原因</b>を突き止めます。チャンバー部品の摩耗で、保守が 3 週間遅れていました。部品を交換し、チャンバーを再認定します。',
          run: function (a) { phase(a, 3); a.show('smc4-ex-8d smc4-ex-e0'); a.later(400, function () { a.show('smc4-ex-e1'); }); }, wait: 4400 },
        { line: at('- 再発防止：SPC が装置を自動でホールド。保守を MES で管理', '- 顧客：まず第一報、その後に正式な 8D 報告書'),
          say: '<b>再発防止</b>として、SPC が装置を自動でホールドするようにします。Kitsune には 1 日以内に第一報を送り、その後に正式な <b>8D</b> 報告書を送ります。',
          run: function (a) { a.show('smc4-ex-e2'); a.later(400, function () { a.show('smc4-ex-e3'); }); a.show('smc4-ex-moral'); }, wait: 4600 }
      ]
    });
  })();

  /* ======================= 2. The Japan Market ======================= */
  (function () {
    var L = [
      '# 日本市場',
      '日本でチップはどう作られ、どう買われるか',
      '',
      '# 日本が強い分野',
      '- 材料：シリコンウェーハ、フォトレジスト、高純度薬品',
      '- 製造装置：世界シェアの大きい装置がいくつもある',
      '- デバイス：イメージセンサー、パワー半導体、車載マイコン、NAND フラッシュ',
      '',
      '# 政府支援による新しいファブ',
      '- 九州：熊本の大規模なファウンドリのファブが 2024 年に生産開始',
      '- 北海道：Rapidus が 2027 年ごろからの 2 nm チップ製造を目指す',
      '- 三重と岩手：大規模な NAND フラッシュメモリのファブ',
      '',
      '# 日本の顧客の買い方',
      '- 認定には時間をかけ、その後は長い付き合い',
      '- 4M 変更：人、機械、材料、方法を変える前に顧客に伝える',
      '- 品質データと報告書は日本語で。決定は稟議による',
      '',
      '# よく聞く言葉',
      '- 半導体 handōtai = semiconductor',
      '- 前工程 / 後工程 mae-kōtei / ato-kōtei = front-end / back-end',
      '- 歩留まり budomari = yield',
      '- 品質保証 hinshitsu hoshō = quality assurance'
    ];
    var at = SEMI.finder(L, 'semi-japan');
    /* schematic map (not to scale): islands as rotated ellipses; pins [id, x, y, label, tone] */
    var MAP = '<svg class="smc4-map" viewBox="0 0 300 340" width="300" height="340" aria-hidden="true">' +
      '<ellipse cx="228" cy="58" rx="46" ry="34" transform="rotate(-15 228 58)"/>' +
      '<ellipse cx="170" cy="190" rx="34" ry="112" transform="rotate(38 170 190)"/>' +
      '<ellipse cx="112" cy="282" rx="26" ry="11" transform="rotate(-10 112 282)"/>' +
      '<ellipse cx="54" cy="290" rx="24" ry="34" transform="rotate(15 54 290)"/></svg>';
    var PINS = [['hk', 222, 70, '北海道', 'blue'], ['iw', 222, 136, '岩手', 'purple'], ['mi', 128, 238, '三重', 'purple'], ['ku', 50, 298, '熊本', 'green']];
    if (PINS.length !== 4) throw new Error('semi-japan: data drifted');
    var pin = function (k) { return 'smc4-jp-p' + k; };
    var CARD = 'smc4-jp-card';
    var card = function (a, t, html) { tone(a, CARD, t); a.text(CARD, html); };
    var STR = [['材料', 'シリコンウェーハ · フォトレジスト · 薬品', 'green'], ['装置', '世界シェアの大きい装置がいくつもある', 'blue'],
      ['デバイス', 'イメージセンサー · パワー半導体 · 車載マイコン · NAND', 'purple']];
    var strRows = function (n) {
      return hd('日本が強い分野') + STR.slice(0, n).map(function (s) { return '<div class="smc4-str"><span class="chip ' + s[2] + '">' + s[0] + '</span><span>' + s[1] + '</span></div>'; }).join('');
    };
    var FABS = [['九州 · 熊本', '大規模なファウンドリのファブ、2024 年から生産', 'green'], ['北海道', 'Rapidus が 2027 年ごろからの 2 nm を目指す', 'blue'],
      ['三重 · 岩手', '大規模な NAND フラッシュメモリのファブ', 'purple']];
    var fabRows = function (n) {
      return hd('政府支援による新しいファブ') + FABS.slice(0, n).map(function (f) { return '<div class="smc4-str"><span class="chip ' + f[2] + '">' + f[0] + '</span><span>' + f[1] + '</span></div>'; }).join('');
    };
    S.push({
      level: 'pro', id: 'semi-japan', title: '日本市場', pillar: '日本', file: 'japan-market.md',
      tag: '日本は<b>材料と装置</b>、そして重要なチップに強く、新しいファブを増やしており、<b>長い認定期間と厳しい変更管理</b>のもとで購入します。',
      code: L.join('\n'),
      html:
        I('smc4-jp-map', 20, 20, MAP + '<span class="smc-cap smc4-map-n">模式図、縮尺は正確ではありません</span>', { w: 300, h: 360, cls: 'hidden' }) +
        PINS.map(function (p, k) {
          return I(pin(k), 20 + p[1] - 7, 20 + p[2] - 7, '<i></i><span>' + p[3] + '</span>', { w: 14, h: 14, cls: 'smc4-pin hidden', style: '--c:var(--' + p[4] + ')' });
        }).join('') +
        I(CARD, 350, 20, '', { w: 430, cls: 'card gray hidden' }) +
        moral('smc4-jp-moral', '認定を尊重し、変更はすべて知らせ、データは日本語で用意する'),
      steps: [
        { line: at('# 日本市場', '日本でチップはどう作られ、どう買われるか'),
          say: '日本はチップの大きな生産国であり、大きな購入国でもあります。自動車、カメラ、家電、機械のメーカーが顧客です。',
          run: function (a) { a.show('smc4-jp-map'); }, wait: 3400 },
        { line: at('# 日本が強い分野', '- 材料：シリコンウェーハ、フォトレジスト、高純度薬品'),
          say: '日本企業は<b>材料</b>に強みがあります。シリコンウェーハ、パターンを焼き付けるためのフォトレジスト、高純度の薬品です。',
          run: function (a) { a.show(CARD); card(a, 'gray', strRows(1)); }, wait: 4000 },
        { line: at('- 製造装置：世界シェアの大きい装置がいくつもある'),
          say: '<b>製造装置</b>にも強く、いくつかの種類の装置は主に日本のメーカーが供給しています。',
          run: function (a) { card(a, 'gray', strRows(2)); }, wait: 3800 },
        { line: at('- デバイス：イメージセンサー、パワー半導体、車載マイコン、NAND フラッシュ'),
          say: '一部の<b>デバイス</b>にも強みがあります。イメージセンサー、パワー半導体、車載マイコン、NAND フラッシュメモリです。',
          run: function (a) { card(a, 'gray', strRows(3)); }, wait: 3800 },
        { line: at('# 政府支援による新しいファブ', '- 九州：熊本の大規模なファウンドリのファブが 2024 年に生産開始'),
          say: '2020 年代の初めから、政府は<b>新しいファブ</b>を支援しています。九州の熊本では、大規模なファウンドリのファブが 2024 年に生産を始めました。',
          run: function (a) { a.show(pin(3)); a.flash(pin(3)); card(a, 'green', fabRows(1)); }, wait: 4200 },
        { line: at('- 北海道：Rapidus が 2027 年ごろからの 2 nm チップ製造を目指す'),
          say: '北海道では、新しい会社 <b>Rapidus</b> が 2027 年ごろから最先端の 2 nm チップの製造を目指しています。',
          run: function (a) { a.show(pin(0)); a.flash(pin(0)); card(a, 'green', fabRows(2)); }, wait: 4000 },
        { line: at('- 三重と岩手：大規模な NAND フラッシュメモリのファブ'),
          say: '三重と岩手には大規模な <b>NAND フラッシュ</b>メモリのファブがあり、日本最大級のチップ事業の 1 つです。',
          run: function (a) { a.show(pin(1) + ' ' + pin(2)); card(a, 'green', fabRows(3)); }, wait: 3800 },
        { line: at('# 日本の顧客の買い方', '- 認定には時間をかけ、その後は長い付き合い', '- 4M 変更：人、機械、材料、方法を変える前に顧客に伝える'),
          say: '日本の顧客は時間をかけて部品を認定し、その後は何年も買い続けます。<b>4M 変更</b>のルールでは、人、機械、材料、方法を変える前に顧客に伝えます。',
          run: function (a) {
            card(a, 'blue', hd('日本の顧客の買い方') + li('長い認定 → 長い付き合い') +
              '<div class="smc4-4m"><span>人<small>Man</small></span><span>機械<small>Machine</small></span><span>材料<small>Material</small></span><span>方法<small>Method</small></span></div>');
          }, wait: 4600 },
        { line: at('- 品質データと報告書は日本語で。決定は稟議による'),
          say: '品質データと報告書は<b>日本語</b>で用意します。大きな決定は<b>稟議</b>を通るので、時間を見込んでおきましょう。',
          run: function (a) {
            card(a, 'blue', hd('日本の顧客の買い方') + li('長い認定 → 長い付き合い') +
              '<div class="smc4-4m"><span>人<small>Man</small></span><span>機械<small>Machine</small></span><span>材料<small>Material</small></span><span>方法<small>Method</small></span></div>' +
              li('報告書は日本語で · 決定は稟議'));
          }, wait: 4200 },
        { line: at('# よく聞く言葉', '- 半導体 handōtai = semiconductor', '- 前工程 / 後工程 mae-kōtei / ato-kōtei = front-end / back-end', '- 歩留まり budomari = yield', '- 品質保証 hinshitsu hoshō = quality assurance'),
          say: 'よく聞く言葉：<b>半導体</b>（semiconductor）、<b>前工程 / 後工程</b>（front-end / back-end）、<b>歩留まり</b>（yield）、<b>品質保証</b>（quality assurance）。',
          run: function (a) {
            card(a, 'purple', hd('よく聞く言葉') + field('半導体', 'semiconductor') + field('前工程 / 後工程', 'front-end / back-end') +
              field('歩留まり', 'yield') + field('品質保証', 'quality assurance'));
            a.show('smc4-jp-moral');
          }, wait: 4600 }
      ]
    });
  })();

  /* ======================= 3. Client Case: Move to a Newer Node? ======================= */
  (function () {
    var L = [
      '# 顧客事例：新しいノードへ移るべきか？',
      'Kitsune の問い：次のチップ KL-8 はノード B を使うべきか？',
      '',
      '# 2 つの選択肢（例の数字）',
      '- ノード A（成熟）：ウェーハ $4,000 · ダイ 80 mm² · 設計とマスク $5M',
      '- ノード B（先端）：ウェーハ $7,500 · ダイ 40 mm² · 設計とマスク $30M',
      '',
      '# 良品ダイ 1 個のコスト（D0 = 1 cm² あたり 0.1）',
      '- ノード A：総数 809 × 92.3% → 良品 746 → $5.36',
      '- ノード B：総数 1,661 × 96.1% → 良品 1,595 → $4.70',
      '- 削減額：チップ 1 個あたり $0.66',
      '',
      '# 損益分岐数量',
      '- 追加の先行費用：$30M − $5M = $25M',
      '- コストだけ：$25M ÷ $0.66 = 3,790 万個',
      '- 計画：2,000 万個 → コストだけでは割に合わない',
      '',
      '# 顧客にとっての価値を加える',
      '- 消費電力 40% 減 → 顧客はチップ 1 個に $1.00 多く払う',
      '- 1 個あたり $1.66 の利得 → 損益分岐は 1,510 万個',
      '- 2,000 万個なら：製品寿命全体で +$8.2M。ただし市場投入は 6 か月遅れる',
      '',
      '# 推奨',
      '- 主要顧客 2 社が高い価格を確約するなら、ノード B へ移る'
    ];
    var at = SEMI.finder(L, 'semi-node-case');
    /* same model as the Yield lesson: 300 mm wafer, Poisson yield */
    var DIAM = 300;
    var dpw = function (s) { return Math.floor(Math.PI * Math.pow(DIAM / 2, 2) / s - Math.PI * DIAM / Math.sqrt(2 * s)); };
    var yld = function (s) { return Math.exp(-0.1 * s / 100); };
    var opt = function (wafer, s, nre) {
      var g = dpw(s), y = yld(s), good = Math.floor(g * y);
      return { wafer: wafer, s: s, nre: nre, gross: g, y: y, good: good, cost: Math.round(wafer / good * 100) / 100 };
    };
    var A = opt(4000, 80, 5e6), B = opt(7500, 40, 30e6);
    var SAVE = Math.round((A.cost - B.cost) * 100) / 100, EXTRA = B.nre - A.nre, PREM = 1.0, GAIN = SAVE + PREM, PLAN = 20e6;
    var BE1 = EXTRA / SAVE, BE2 = EXTRA / GAIN, NET = GAIN * PLAN - EXTRA;
    if (A.gross !== 809 || (A.y * 100).toFixed(1) !== '92.3' || A.good !== 746 || A.cost !== 5.36 ||
        B.gross !== 1661 || (B.y * 100).toFixed(1) !== '96.1' || B.good !== 1595 || B.cost !== 4.7 ||
        SAVE !== 0.66 || EXTRA !== 25e6 || (BE1 / 1e6).toFixed(1) !== '37.9' || (BE2 / 1e6).toFixed(1) !== '15.1' ||
        (NET / 1e6).toFixed(1) !== '8.2') throw new Error('semi-node-case: data drifted');
    /* break-even chart: x = volume 0..40M chips, y = profit difference −25..+45 $M */
    var GX0 = 50, GX1 = 470, GY0 = 10, GY1 = 128, VMAX = 40, PMIN = -25, PMAX = 45;
    var gx = function (v) { return GX0 + v / VMAX * (GX1 - GX0); };
    var gy = function (p) { return GY1 - (p - PMIN) / (PMAX - PMIN) * (GY1 - GY0); };
    var line = function (gain) { return 'M' + gx(0).toFixed(1) + ' ' + gy(-25).toFixed(1) + ' L' + gx(VMAX).toFixed(1) + ' ' + gy(gain * VMAX - 25).toFixed(1); };
    var chartBg = '<svg class="smc4-chart" viewBox="0 0 500 146" width="500" height="146" aria-hidden="true">' +
      '<line class="smc4-zero" x1="' + GX0 + '" x2="' + GX1 + '" y1="' + gy(0).toFixed(1) + '" y2="' + gy(0).toFixed(1) + '"/>' +
      '<line class="smc4-axis" x1="' + GX0 + '" x2="' + GX0 + '" y1="' + GY0 + '" y2="' + GY1 + '"/>' +
      [0, 10, 20, 30, 40].map(function (v) { return '<text class="smc4-ax" x="' + gx(v).toFixed(1) + '" y="144" text-anchor="middle">' + v + 'M</text>'; }).join('') +
      [-25, 0, 25].map(function (p) { return '<text class="smc4-ax" x="' + (GX0 - 6) + '" y="' + (gy(p) + 4).toFixed(1) + '" text-anchor="end">' + (p > 0 ? '+' : '') + p + '</text>'; }).join('') +
      '<line class="smc4-plan hidden" id="smc4-nc-plan" x1="' + gx(20).toFixed(1) + '" x2="' + gx(20).toFixed(1) + '" y1="' + GY0 + '" y2="' + GY1 + '"/>' +
      '<path class="smc4-ln smc4-l1" id="smc4-nc-l1" d="' + line(SAVE) + '" pathLength="1"/>' +
      '<path class="smc4-ln smc4-l2" id="smc4-nc-l2" d="' + line(GAIN) + '" pathLength="1"/>' +
      '<circle class="smc4-be hidden" id="smc4-nc-b1" cx="' + gx(BE1 / 1e6).toFixed(1) + '" cy="' + gy(0).toFixed(1) + '" r="6"/>' +
      '<circle class="smc4-be hidden" id="smc4-nc-b2" cx="' + gx(BE2 / 1e6).toFixed(1) + '" cy="' + gy(0).toFixed(1) + '" r="6"/>' +
      '</svg>';
    var M = function (v) { return '$' + (v / 1e6).toFixed(v % 1e6 ? 1 : 0) + 'M'; };
    var optCard = function (id, x, o, name, t) {
      return I(id, x, 16, hd(name) +
        field('ウェーハ · ダイ', usd(o.wafer) + ' · ' + o.s + ' mm²', id + '-f0') + field('設計とマスク', M(o.nre), id + '-f2') +
        field('ウェーハあたりの良品ダイ', num(o.good), id + '-f3') + field('良品ダイ 1 個のコスト', usd(o.cost, 2), id + '-f4'),
        { w: 370, cls: 'card ' + t + ' hidden' });
    };
    var RES = 'smc4-nc-res';
    var res = function (a, t, html) { tone(a, RES, t); a.text(RES, html); };
    S.push({
      level: 'pro', id: 'semi-node-case', title: '顧客事例：新しいノードへ移るべきか？', pillar: '戦略', file: 'node-decision.md',
      tag: '新しいノードではチップ 1 個は安くなりますが、先行費用ははるかに大きくなります。顧客にとっての価値も含めた<b>損益分岐数量</b>で決まります。',
      code: L.join('\n'),
      html:
        optCard('smc4-nc-a', 20, A, 'ノード A · 成熟', 'gray') +
        optCard('smc4-nc-b', 410, B, 'ノード B · 先端', 'blue') +
        I('smc4-nc-chart', 20, 198, hd('ノード B による追加利益（$M）と生涯数量（個）') + chartBg, { w: 520, cls: 'card gray hidden' }) +
        I(RES, 560, 198, '', { w: 220, cls: 'card gray hidden' }) +
        moral('smc4-nc-moral', '主要顧客が高い価格を確約する場合に限り、ノード B へ移る'),
      steps: [
        { line: at('# 顧客事例：新しいノードへ移るべきか？', 'Kitsune の問い：次のチップ KL-8 はノード B を使うべきか？'),
          say: 'Kitsune はあなたに 1 つの問いへの答えを依頼します。次のチップ <b>KL-8</b> を、より新しく先端的なプロセスノードに移すべきでしょうか？',
          run: function (a) {
            a.show('smc4-nc-a smc4-nc-b');
            ['a', 'b'].forEach(function (o) { a.hide('smc4-nc-' + o + '-f0 smc4-nc-' + o + '-f2 smc4-nc-' + o + '-f3 smc4-nc-' + o + '-f4'); });
          }, wait: 3600 },
        { line: at('# 2 つの選択肢（例の数字）', '- ノード A（成熟）：ウェーハ $4,000 · ダイ 80 mm² · 設計とマスク $5M', '- ノード B（先端）：ウェーハ $7,500 · ダイ 40 mm² · 設計とマスク $30M'),
          say: 'ノード B のウェーハはほぼ 2 倍の価格ですが、ダイは<b>半分</b>の面積に縮みます。設計とマスクは $5M から <b>$30M</b> に跳ね上がります。',
          run: function (a) {
            ['a', 'b'].forEach(function (o) { a.show('smc4-nc-' + o + '-f0 smc4-nc-' + o + '-f2'); });
          }, wait: 4400 },
        { line: at('# 良品ダイ 1 個のコスト（D0 = 1 cm² あたり 0.1）', '- ノード A：総数 809 × 92.3% → 良品 746 → $5.36', '- ノード B：総数 1,661 × 96.1% → 良品 1,595 → $4.70'),
          say: '基礎編の歩留まりモデルを使います。ノード A は良品ダイ 746 個で <b>$5.36</b>、ノード B は 1,595 個で <b>$4.70</b> です。',
          run: function (a) {
            ['a', 'b'].forEach(function (o) { a.show('smc4-nc-' + o + '-f3 smc4-nc-' + o + '-f4'); });
            a.flash('smc4-nc-a-f4 smc4-nc-b-f4');
          }, wait: 4400 },
        { line: at('- 削減額：チップ 1 個あたり $0.66'),
          say: 'つまりノード B ではチップ 1 個の製造コストが <b>$0.66</b> 安くなります。',
          run: function (a) { a.show(RES); res(a, 'green', hd('チップ 1 個あたり') + field('削減額', usd(SAVE, 2))); }, wait: 3400 },
        { line: at('# 損益分岐数量', '- 追加の先行費用：$30M − $5M = $25M'),
          say: 'しかしノード B は先行費用が <b>$25M</b> 多くかかります。追加利益を生涯数量に対してプロットすると、−$25M から始まります。',
          run: function (a) {
            a.show('smc4-nc-chart');
            res(a, 'gray', hd('先行費用') + field('追加費用', M(EXTRA)) + field('削減額 / 個', usd(SAVE, 2)));
          }, wait: 4000 },
        { line: at('- コストだけ：$25M ÷ $0.66 = 3,790 万個'),
          say: 'コストだけなら線はゆっくり上がり、$25M ÷ $0.66 = <b>3,790 万個</b>でゼロを越えます。',
          run: function (a) {
            a.draw('smc4-nc-l1'); a.later(700, function () { a.show('smc4-nc-b1'); });
            res(a, 'gray', hd('コストだけ') + field('損益分岐', (BE1 / 1e6).toFixed(1) + 'M'));
          }, wait: 4200 },
        { line: at('- 計画：2,000 万個 → コストだけでは割に合わない'),
          say: 'Kitsune は約 <b>2,000 万個</b>の販売を計画しています。コストだけでは、ノード B は元が取れません。',
          run: function (a) {
            a.show('smc4-nc-plan');
            res(a, 'red', hd('コストだけ') + field('損益分岐', (BE1 / 1e6).toFixed(1) + 'M') + field('計画', '20M') + field('判定', '不可'));
          }, wait: 4000 },
        { line: at('# 顧客にとっての価値を加える', '- 消費電力 40% 減 → 顧客はチップ 1 個に $1.00 多く払う', '- 1 個あたり $1.66 の利得 → 損益分岐は 1,510 万個'),
          say: 'しかしノード B は<b>消費電力が 40% 少なく</b>、カメラメーカー 2 社が $1.00 多く払うと言っています。チップ 1 個の利得は $1.66 になり、損益分岐は <b>1,510 万個</b>です。',
          run: function (a) {
            a.draw('smc4-nc-l2'); a.later(700, function () { a.show('smc4-nc-b2'); });
            res(a, 'green', hd('上乗せ価格あり') + field('利得 / 個', usd(GAIN, 2)) + field('損益分岐', (BE2 / 1e6).toFixed(1) + 'M'));
          }, wait: 4600 },
        { line: at('- 2,000 万個なら：製品寿命全体で +$8.2M。ただし市場投入は 6 か月遅れる'),
          say: '2,000 万個なら製品寿命全体で <b>+$8.2M</b> ですが、設計は 6 か月長くかかります。リスクもリターンも本物です。',
          run: function (a) {
            res(a, 'green', hd('上乗せ価格あり') + field('損益分岐', (BE2 / 1e6).toFixed(1) + 'M') + field('2,000 万個で', '+' + M(NET)) + field('発売時期', '+6 か月'));
          }, wait: 4400 },
        { line: at('# 推奨', '- 主要顧客 2 社が高い価格を確約するなら、ノード B へ移る'),
          say: 'あなたの助言：主要顧客 2 社が高い価格を確約する<b>場合に限り</b>ノード B へ移る。そうでなければノード A にとどまる。',
          run: function (a) { a.show('smc4-nc-moral'); }, wait: 3800 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'semi-excursion': {
      facts: [
        ['エクスカーション', '工程が通常の範囲から外れ、ウェーハがリスクにさらされること'],
        ['ホールド', 'ロットや装置が先へ進んだり処理したりするのを止める MES の状態'],
        ['処置', '疑わしい材料への判断：出荷可、再加工、廃棄'],
        ['8D', '8 つの規律（チームと封じ込めから根本原因と再発防止まで）で問題を解決する報告書'],
        ['再認定', '装置が生産に戻る前に、再び正しく動くことを証明すること']
      ],
      pitfalls: [
        '先に装置を直し、すでにその装置を通ったウェーハをすべて探すのを忘れる。',
        '根本原因がすべてわかるまで顧客に伝えない。',
        '再発防止の手を打たずにインシデントを閉じ、また同じことが起きる。'
      ],
      uses: [
        '歩留まりエンジニア向けの当番対応手順書を書く。',
        'SPC と MES を連携させ、装置が自動でホールドされるようにする。',
        '顧客からの 8D の要求に、意見ではなくデータで答える。'
      ],
      interview: [
        { q: 'ファブの装置がずれ始めたら、最初に何をしますか？', a: '被害を止めます。新しいロットが流れないよう装置をホールドします。それから、ずれの開始以降にその装置を通ったロットをすべて探し、ホールドするか追跡します。' },
        { q: '根本原因がわかる前に顧客に伝えるのはなぜですか？', a: '顧客はすでに疑わしい材料をテストやパッケージしているかもしれません。早く伝えれば顧客も保留でき、市場不良よりはるかに安く済みます。' }
      ]
    },
    'semi-japan': {
      facts: [
        ['前工程 / 後工程', '前工程（ウェーハ製造）/ 後工程（組立とテスト）'],
        ['歩留まり', '歩留まり'],
        ['4M変更', '4M 変更：人、機械、材料、方法。顧客は事前の通知を求める'],
        ['稟議', '複数の管理職に回して承認を得る書面の提案'],
        ['九州', 'チップ工場が多いことから「シリコンアイランド」と呼ばれることが多い']
      ],
      pitfalls: [
        '一度の良い打ち合わせで早く決まると期待する：承認には時間がかかる。',
        '日本の工場のチームに品質データを英語だけで送る。',
        '工程の小さな変更を、報告するほどでもないと扱う。'
      ],
      uses: [
        '日本の自動車部品メーカー向けにサプライヤー認定の資料一式を準備する。',
        '九州や北海道のファブで IT やデータのプロジェクトを計画する。',
        '海外の技術チームに 4M 変更管理を説明する。'
      ],
      interview: [
        { q: '4M 変更管理とは何ですか？', a: '部品を作る際の人、機械、材料、方法を変える前に顧客に伝え、品質への影響を確認してもらうことです。' },
        { q: 'チップのサプライチェーンで日本企業が強い分野を 2 つ挙げてください。', a: 'シリコンウェーハやフォトレジストなどの材料と、いくつかの種類の製造装置です。イメージセンサーやパワー半導体などのデバイスも強みです。' }
      ]
    },
    'semi-node-case': {
      facts: [
        ['プロセスノード', '製造技術の世代。新しいノードほどトランジスタを高密度に詰め込める'],
        ['NRE', '非反復エンジニアリング費用（NRE）：設計、マスク、認定にかかる一度きりの費用'],
        ['損益分岐数量', '追加の先行費用 ÷ 1 個あたりの利得'],
        ['マスクセット', '1 つの設計のためのフォトマスク一式。先端ノードでははるかに高価'],
        ['発売時期', '発売が遅れると、競合に採用（デザインウィン）を奪われることがある']
      ],
      pitfalls: [
        '良品ダイ 1 個のコストではなく、ウェーハ価格を比べる。',
        '設計とマスクにかかる一度きりの費用を無視する。',
        'どの顧客も確約していない上乗せ価格を当てにする。'
      ],
      uses: [
        '新しいチップのノードを選ぶ。',
        '既存製品をシュリンクするかどうか決める。',
        '取締役会や顧客向けに簡単なビジネスケースを作る。'
      ],
      interview: [
        { q: 'ノード B はチップ 1 個あたり $0.50 安く、先行費用は $20M 多くかかります。損益分岐数量は？', a: '$20M ÷ $0.50 = 4,000 万個。' },
        { q: '新しいノードで小さなダイにしても、誤った選択になりうるのはなぜですか？', a: '設計とマスクの一度きりの費用が計画数量で回収できないかもしれず、設計期間が長くなって顧客を失うこともあるからです。' }
      ]
    }
  });
})();
