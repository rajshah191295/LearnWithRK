/* Education & EdTech track: Foundations lessons (level 'core').
 * Who pays and who uses in each education market, the education value chain, and how EdTech companies make money.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel; every notes line has a fixed key and steps find
 * their lines by key with `N.at('key')` (throws if a key is missing), so the Japanese copy stays aligned.
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest; wires() draws
 * exactly the listed wires), so a deep link or a jump lands on the same picture as playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * Sentences with numbers use f('text {0}', value), so each sentence is one string to translate.
 * People, companies and figures are fictional examples. Japan facts are structural, as of 2026.
 * CSS: core.css (shared kit classes tedtech-, this level's ids tedtech-c*). */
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
  var li = function (html, cls) { return '<div class="tedtech-li' + (cls ? ' ' + cls : '') + '">' + html + '</div>'; };
  var moral = function (id, x, y, w, text) { return I(id, x, y, '<span>' + text + '</span>', { w: w, cls: 'moral tedtech-moral hidden' }); };
  var jp = function (j, r, e) { return '<span class="tedtech-jp">' + j + '</span> <span class="tedtech-ro">' + r + '</span>' + (e ? ' <span class="tedtech-en">· ' + e + '</span>' : ''); };
  var notes = function (name, rows) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (i < 0) throw new Error('edtech ' + name + ': notes key not found: ' + arguments[k]);
          out.push(i);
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
  var side = function (a, id, html) { a.text(id, html); };

  var S = [];

  /* ======================= 1. Who pays, who decides, who uses ======================= */
  var wp = notes('edu-who-pays', [
    ['h1', '# 誰が払い、誰が決め、誰が使うか'],
    ['q1', 'どの市場でも3つの問いをする'],
    ['b1', ''],
    ['h2', '# 5つの市場'],
    ['s0', '公立学校:納税者が払い、教育委員会が決める'],
    ['s1', '学習塾:保護者が払い、生徒が使う'],
    ['s2', '大学:授業料、補助金、研究費'],
    ['s3', '企業研修:企業がスキルのために払う'],
    ['s4', '個人向けアプリ:学習者が3役すべて'],
    ['b2', ''],
    ['h3', '# それぞれの売り方'],
    ['m1', '入札(B2G)、ライセンス(B2B)、アプリストア(B2C)'],
    ['b3', ''],
    ['h4', '# なぜ大事か'],
    ['w1', '5市場中4市場で払う人と使う人が違う'],
    ['w2', '買う人に売り、使う人のために設計する'],
    ['w3', '予算と学年暦がペースを決める']
  ]);
  /* [segment, payer, decider, user, how sold, Japanese, reading, tone] */
  var WP = [
    ['公立学校', '納税者(行政経由)', '教育委員会', '生徒と教員', '公共入札(B2G)', '公立学校', 'kouritsu gakkou', 'blue'],
    ['学習塾', '保護者', '保護者', '生徒', '地域の教室、口コミ', '学習塾', 'gakushuu juku', 'amber'],
    ['大学', '学生、国、研究費', '情報部門と教員', '学生と教員', 'キャンパスライセンス(B2B)', '大学', 'daigaku', 'purple'],
    ['企業研修', '企業', '人事・研修部門', '社員', '法人契約(B2B)', '企業研修', 'kigyou kenshuu', 'green'],
    ['個人向けアプリ', '学習者本人', '学習者本人', '学習者本人', 'アプリストア、フリーミアム(B2C)', '個人向け学習アプリ', 'kojin-muke gakushuu apuri', 'red']
  ];
  var WP_GAP = WP.filter(function (r) { return r[1] !== r[3]; }).length;
  if (WP.length !== 5 || WP_GAP !== 4) throw new Error('edu-who-pays: data');
  var WP_Y = function (k) { return 66 + k * 58; };
  var WP_S = ids('tedtech-c1-s', 5), WP_P = ids('tedtech-c1-p', 5), WP_D = ids('tedtech-c1-d', 5), WP_U = ids('tedtech-c1-u', 5);
  var WP_H = ['tedtech-c1-h0', 'tedtech-c1-h1', 'tedtech-c1-h2', 'tedtech-c1-h3'];
  var WP_ALL = WP_S.concat(WP_P, WP_D, WP_U, WP_H, ['tedtech-c1-side', 'tedtech-c1-gap', 'tedtech-c1-moral']);
  var wpRows = function (n) { var out = []; for (var k = 0; k < n; k++) out.push(WP_S[k], WP_P[k], WP_D[k], WP_U[k]); return WP_H.join(' ') + ' ' + out.join(' '); };
  /* mode: 'base' | 'sold' | 'jp' */
  var wpCells = function (a, mode) {
    a.text('tedtech-c1-h2', mode === 'sold' ? '売り方' : '誰が決めるか');
    WP.forEach(function (r, k) {
      a.text(WP_S[k], mode === 'jp' ? '<b>' + r[5] + '</b>' : '<b>' + r[0] + '</b>');
      a.text(WP_D[k], mode === 'sold' ? r[4] : r[2]);
    });
  };
  var wpGap = function (a, on) {
    var all = WP_P.concat(WP_U), hit = [];
    WP.forEach(function (r, k) { if (r[1] !== r[3]) hit.push(WP_P[k], WP_U[k]); });
    mark(a, all, on ? hit : [], 'tedtech-on');
  };
  var wpHtml = function () {
    var cols = [[20, 140], [170, 110], [290, 110], [410, 104]];
    var h = ['市場', '誰が払うか', '誰が決めるか', '誰が使うか'].map(function (t, c) {
      return I(WP_H[c], cols[c][0], 34, t, { w: cols[c][1], cls: 'tedtech-hdr hidden' });
    }).join('');
    return h + WP.map(function (r, k) {
      var y = WP_Y(k), o = { h: 50 };
      return I(WP_S[k], cols[0][0], y, '<b>' + r[0] + '</b>', { w: cols[0][1], h: 50, cls: 'tedtech-cell tedtech-c1-seg ' + r[7] + ' hidden' }) +
        I(WP_P[k], cols[1][0], y, r[1], { w: cols[1][1], h: o.h, cls: 'tedtech-cell red hidden' }) +
        I(WP_D[k], cols[2][0], y, r[2], { w: cols[2][1], h: o.h, cls: 'tedtech-cell gray hidden' }) +
        I(WP_U[k], cols[3][0], y, r[3], { w: cols[3][1], h: o.h, cls: 'tedtech-cell blue hidden' });
    }).join('');
  };
  S.push({
    level: 'core', id: 'edu-who-pays', title: '誰が払い、誰が決め、誰が使うか', pillar: '市場', file: 'who-pays.md',
    tag: '教育は1つではなく5つの市場です。その多くで、<b>払う</b>人と製品を<b>使う</b>人は別人です。',
    code: wp.code,
    html: wpHtml() +
      I('tedtech-c1-gap', 20, 360, f('{1}市場中{0}市場で払う人と使う人が違う', WP_GAP, WP.length), { w: 494, cls: 'tedtech-tag red hidden' }) +
      I('tedtech-c1-side', 530, 34, '', { w: 250, cls: 'card gray tedtech-side hidden' }) +
      moral('tedtech-c1-moral', 0, 402, 800, '決める人に売り、学ぶ人のために設計する'),
    steps: [
      { line: wp.at('h1', 'q1'), say: '教育向けに何かを作る前に、3つ問いましょう。<b>誰が払う</b>か、誰が購入を<b>決める</b>か、毎日<b>誰が使う</b>かです。', run: function (a) {
        wpCells(a, 'base'); wpGap(a, false);
        side(a, 'tedtech-c1-side', hd('3つの問い') + li('<b>払う</b>:お金がどの予算から出るか。') + li('<b>決める</b>:誰が発注書に署名するか。') + li('<b>使う</b>:誰が毎日開くか。'));
        paint(a, WP_ALL, WP_H.join(' ') + ' tedtech-c1-side');
      }, wait: 3800 },
      { line: wp.at('s0'), say: '<b>公立学校</b>では納税者が行政を通じて払い、<b>教育委員会</b>が決め、生徒と教員が使います。', run: function (a) {
        wpCells(a, 'base'); wpGap(a, false);
        side(a, 'tedtech-c1-side', hd('公立学校') + li('購入は<b>公的な会計年度</b>(日本では4月〜3月)に沿います。') + li('購入は<b>入札</b>によることが多く、ルールが厳しく準備期間も長いです。'));
        paint(a, WP_ALL, wpRows(1) + ' tedtech-c1-side');
        a.flash(WP_S[0]);
      }, wait: 4000 },
      { line: wp.at('s1'), say: '<b>学習塾</b>では保護者が月謝を払って塾を選び、生徒が授業を受けます。', run: function (a) {
        wpCells(a, 'base'); wpGap(a, false);
        side(a, 'tedtech-c1-side', hd('学習塾') + li('放課後の民間の授業で、<b>入試</b>対策が多いです。') + li('保護者は<b>結果</b>(合格や点数)で判断します。'));
        paint(a, WP_ALL, wpRows(2) + ' tedtech-c1-side');
        a.flash(WP_S[1]);
      }, wait: 4000 },
      { line: wp.at('s2'), say: '<b>大学</b>は授業料、国の補助金、研究費を組み合わせます。システムを選ぶのは情報部門と教員の委員会です。', run: function (a) {
        wpCells(a, 'base'); wpGap(a, false);
        side(a, 'tedtech-c1-side', hd('大学') + li('1つの決定に多くの声:情報部門、教員、学生課。') + li('一度選んだシステムは<b>何年も</b>使われます。'));
        paint(a, WP_ALL, wpRows(3) + ' tedtech-c1-side');
        a.flash(WP_S[2]);
      }, wait: 4000 },
      { line: wp.at('s3'), say: '<b>企業研修</b>では企業がスキルやコンプライアンス研修に払い、人事がツールを選び、社員が受講します。', run: function (a) {
        wpCells(a, 'base'); wpGap(a, false);
        side(a, 'tedtech-c1-side', hd('企業研修') + li('事業目的で購入:<b>スキル</b>、オンボーディング、必須のコンプライアンス研修。') + li('学習者は忙しい大人:短いレッスンが勝ちます。'));
        paint(a, WP_ALL, wpRows(4) + ' tedtech-c1-side');
        a.flash(WP_S[3]);
      }, wait: 4000 },
      { line: wp.at('s4'), say: '<b>個人向けアプリ</b>では1人が払い、決め、学びます。買うのは速いですが、やめるのも速いです。', run: function (a) {
        wpCells(a, 'base'); wpGap(a, false);
        side(a, 'tedtech-c1-side', hd('個人向けアプリ') + li('語学アプリ、試験対策、趣味の講座。') + li('多くは<b>フリーミアム</b>:無料で始め、有料で全機能。'));
        paint(a, WP_ALL, wpRows(5) + ' tedtech-c1-side');
        a.flash(WP_S[4]);
      }, wait: 3800 },
      { line: wp.at('w1', 'w2'), say: f('<b>{1}市場中{0}市場</b>で、払う人は使う人ではありません。ある人を納得させ、別の人を喜ばせる必要があります。', WP_GAP, WP.length), run: function (a) {
        wpCells(a, 'base'); wpGap(a, true);
        side(a, 'tedtech-c1-side', hd('2種類の相手') + li('<b>買う人</b>は証拠を求めます:成果、安全、価格。') + li('<b>使う人</b>は簡単で時間をかける価値があることを求めます。'));
        paint(a, WP_ALL, wpRows(5) + ' tedtech-c1-side tedtech-c1-gap');
      }, wait: 4200 },
      { line: wp.at('h3', 'm1', 'w3'), say: 'そのため市場ごとに<b>売り方が違います</b>:公共入札、キャンパスや法人のライセンス、アプリストア。', run: function (a) {
        wpCells(a, 'sold'); wpGap(a, false);
        side(a, 'tedtech-c1-side', hd('販売の進め方') + li('<b>B2G</b>:行政向け。遅く、ルールが多い。') + li('<b>B2B</b>:教育機関や企業向け。') + li('<b>B2C</b>:個人向け。'));
        paint(a, WP_ALL, wpRows(5) + ' tedtech-c1-side');
        a.flash(WP_D.join(' '));
      }, wait: 4200 },
      { line: wp.at('h2'), say: '日本の市場レポートでは、これらの市場名に出会います。', run: function (a) {
        wpCells(a, 'jp'); wpGap(a, false);
        side(a, 'tedtech-c1-side', hd('日本語では') + li(jp('公立学校', 'kouritsu gakkou', 'public school')) + li(jp('学習塾', 'gakushuu juku', 'cram school')) +
          li(jp('教育委員会', 'kyouiku iinkai', 'board of education')) + li(jp('企業研修', 'kigyou kenshuu', 'corporate training')));
        paint(a, WP_ALL, wpRows(5) + ' tedtech-c1-side tedtech-c1-moral');
      }, wait: 4200 }
    ]
  });

  /* ======================= 2. The education value chain ======================= */
  var vc = notes('edu-value-chain', [
    ['h1', '# 教育のバリューチェーン'],
    ['l0', '1. 基準:何を学ぶべきか'],
    ['l1', '2. コンテンツ:教科書、動画、問題'],
    ['l2', '3. 提供:教員、授業、LMS'],
    ['l3', '4. 練習と支援:宿題、個別指導'],
    ['l4', '5. 評価:小テスト、試験'],
    ['l5', '6. 資格と成果:卒業証書、仕事'],
    ['b1', ''],
    ['h2', '# 2種類の評価'],
    ['fo', '形成的評価:学習の途中で、指導を調整するため'],
    ['su', '総括的評価:最後に、成績や認定のため'],
    ['b2', ''],
    ['h3', '# まとめ'],
    ['t1', 'EdTechは1つの環に売る'],
    ['t2', 'しかしチェーン全体に合う必要がある']
  ]);
  /* [stage, who does it, where EdTech plugs in, tone] */
  var VC = [
    ['基準', '文部科学省、試験機関', 'カリキュラム対応、コンテンツを基準にタグ付け', 'gray'],
    ['コンテンツ', '出版社、教員', 'デジタル教科書、動画、問題バンク', 'blue'],
    ['提供', '教員、講師', 'LMS、授業ツール、動画授業', 'purple'],
    ['練習と支援', '塾、家庭教師、保護者', '練習アプリ、AIチューター', 'amber'],
    ['評価', '教員、試験機関', 'オンラインテスト、自動採点、分析', 'red'],
    ['資格と成果', '学校、企業', 'デジタル証明書とバッジ', 'green']
  ];
  if (VC.length !== 6) throw new Error('edu-value-chain: data');
  var VC_X = function (k) { return 20 + k * 132; };
  var VC_B = ids('tedtech-c2-b', 6), VC_W = ids('tedtech-c2-w', 6), VC_E = ids('tedtech-c2-e', 6), VC_A = ids('tedtech-c2-a', 5);
  var VC_WIRES = VC_A.concat(['tedtech-c2-loop']);
  var VC_ALL = VC_B.concat(VC_W, VC_E, ['tedtech-c2-lw', 'tedtech-c2-le', 'tedtech-c2-ll', 'tedtech-c2-note', 'tedtech-c2-moral']);
  var vcUpTo = function (n, extra) {
    var on = [];
    for (var k = 0; k < n; k++) on.push(VC_B[k], VC_W[k], VC_E[k]);
    return on.join(' ') + ' tedtech-c2-lw tedtech-c2-le tedtech-c2-note' + (extra ? ' ' + extra : '');
  };
  var vcArrows = function (n) { return VC_A.slice(0, Math.max(0, n - 1)).join(' '); };
  var vcOn = function (a, k) { mark(a, VC_B, k < 0 ? [] : [VC_B[k]], 'tedtech-on'); };
  var vcNote = function (a, h, t) { a.text('tedtech-c2-note', hd(h) + li(t)); };
  var vcStep = function (k, line, say, h, t) {
    return { line: line, say: say, run: function (a) {
      vcOn(a, k); vcNote(a, h, t);
      paint(a, VC_ALL, vcUpTo(k + 1));
      wires(a, VC_WIRES, vcArrows(k + 1));
    }, wait: 3800 };
  };
  S.push({
    level: 'core', id: 'edu-value-chain', title: '教育のバリューチェーン', pillar: '市場', file: 'value-chain.md',
    tag: '学びは<b>基準</b>から<b>成果</b>まで6つの環を通ります。どのEdTech製品もそのどれかに属します。',
    code: vc.code,
    html: svg(VC_A.map(function (id, k) { var x = VC_X(k) + 118; return wire(id, 'M ' + x + ' 106 L ' + (x + 13) + ' 106', {}); }).join('') +
        wire('tedtech-c2-loop', 'M ' + (VC_X(4) + 59) + ' 62 L ' + (VC_X(4) + 59) + ' 38 L ' + (VC_X(2) + 59) + ' 38 L ' + (VC_X(2) + 59) + ' 60', { cls: 'dashed' })) +
      I('tedtech-c2-ll', VC_X(2) + 70, 14, '結果が指導に戻る', { w: 250, cls: 'tedtech-cap tedtech-c hidden' }) +
      VC.map(function (r, k) {
        return I(VC_B[k], VC_X(k), 64, '<small>' + (k + 1) + '</small><b>' + r[0] + '</b>', { w: 118, h: 84, cls: 'tedtech-box ' + r[3] + ' hidden' }) +
          I(VC_W[k], VC_X(k), 160, r[1], { w: 118, h: 46, cls: 'tedtech-cell gray hidden' }) +
          I(VC_E[k], VC_X(k), 214, r[2], { w: 118, h: 64, cls: 'tedtech-cell purple hidden' });
      }).join('') +
      I('tedtech-c2-lw', 20, 286, '灰色:誰が担うか', { w: 250, cls: 'tedtech-tag gray hidden' }) +
      I('tedtech-c2-le', 284, 286, '紫:EdTechが入る所', { w: 300, cls: 'tedtech-tag purple hidden' }) +
      I('tedtech-c2-note', 20, 322, '', { w: 760, cls: 'card gray tedtech-side hidden' }) +
      moral('tedtech-c2-moral', 0, 404, 800, 'EdTechは1つの環に売るが、チェーン全体に合う必要がある'),
    steps: [
      vcStep(0, vc.at('h1', 'l0'), '始まりは<b>基準</b>:各年齢で何を知るべきかです。日本では国の<b>学習指導要領</b>です。', '基準',
        '日本の学習指導要領は文部科学省が定め、およそ10年ごとに改訂されます。コンテンツをそれにタグ付けしたツールは学校に売りやすくなります。'),
      vcStep(1, vc.at('l1'), '<b>コンテンツ</b>は基準を教科書、動画、問題に変えます。日本の学校の教科書は国の検定に合格する必要があります。', 'コンテンツ',
        '出版社が教科書を書き、教員は自作のプリントを足します。デジタル教科書や問題バンクがEdTech版です。'),
      vcStep(2, vc.at('l2'), '<b>提供</b>は授業そのものです。授業、講義、そしてコースがオンラインに置かれる<b>LMS</b>です。', '提供',
        'LMS(学習管理システム)はコースのページ、課題、成績簿を持ちます。他の多くのツールがつながる中心です。'),
      vcStep(3, vc.at('l3'), '<b>練習と支援</b>は授業の周りで起こります。宿題、塾、家庭教師、練習アプリです。', '練習と支援',
        'この環は最大の個人向け市場です。家庭が追加の練習にお金を払います。AIチューターもここで競います。'),
      vcStep(4, vc.at('l4'), '<b>評価</b>は学んだことを確かめます。短い小テストから全国規模の入試まであります。', '評価',
        'オンラインテストは採点の時間を減らし、データを生みます。データが役立つのは問題がよく設計されているときだけです(中級を参照)。'),
      vcStep(5, vc.at('l5'), '最後に<b>資格</b>(卒業証書、学位、証明書)が<b>成果</b>、つまり次の学校や仕事につながります。', '資格と成果',
        '企業や大学は資格を信頼します。デジタル証明書なら確認も共有も簡単です。'),
      { line: vc.at('h2', 'fo'), say: '評価の結果は<b>指導に戻す</b>べきです。こう使う小テストは<b>形成的</b>評価です。', run: function (a) {
        vcOn(a, 4); vcNote(a, 'フィードバックのループ', '形成的評価は学習の途中で行います。教員は穴を見て、次の授業を変えます。');
        paint(a, VC_ALL, vcUpTo(6, 'tedtech-c2-ll'));
        wires(a, VC_WIRES, VC_WIRES.join(' '));
      }, wait: 4000 },
      { line: vc.at('su'), say: '期末テストや入試は<b>総括的</b>評価です。成績を付けたり認定したりし、指導を変えることはあまりありません。', run: function (a) {
        vcOn(a, 5); vcNote(a, '総括的評価', '総括的評価は最後に判定します。重大な結果(成績、合否)を伴うので、セキュリティと公平さが最も重要です。');
        paint(a, VC_ALL, vcUpTo(6, 'tedtech-c2-ll'));
        wires(a, VC_WIRES, VC_WIRES.join(' '));
      }, wait: 4000 },
      { line: vc.at('h3', 't1', 't2'), say: '1つの環に売る製品も<b>他の環に合う</b>必要があります。対応する基準、つながるLMS、備える試験です。', run: function (a) {
        vcOn(a, -1); vcNote(a, 'チェーンに合わせる', 'どの製品にも問う:どの基準、どのコンテンツ、どのLMS、どの評価、どの成果?');
        paint(a, VC_ALL, vcUpTo(6, 'tedtech-c2-ll tedtech-c2-moral'));
        wires(a, VC_WIRES, VC_WIRES.join(' '));
      }, wait: 4200 }
    ]
  });

  /* ======================= 3. How EdTech makes money ======================= */
  var rv = notes('edtech-revenue', [
    ['h1', '# EdTechの稼ぎ方'],
    ['b1', ''],
    ['h2', '# 個人向けアプリ(B2C)、Hikari Learn'],
    ['c1', '月間アクティブ学習者:20,000人'],
    ['c2', '有料:5% = 1,000人、月¥1,200'],
    ['c3', 'MRR = 1,000 × ¥1,200 = ¥1.2 million'],
    ['c4', '解約率 月8%:平均継続12.5か月'],
    ['c5', 'LTV ¥15,000 対 CAC ¥6,000 = 2.5×'],
    ['b2', ''],
    ['h3', '# 学校ライセンス(B2B)'],
    ['s1', '40校 × 500人 × 年¥3,000'],
    ['s2', 'ARR = ¥60 million、更新率92%'],
    ['s3', '販売サイクル 約9か月'],
    ['b3', ''],
    ['h4', '# まとめ'],
    ['t1', '個人はすぐ買い、すぐやめる'],
    ['t2', '機関はゆっくり買い、長く続ける']
  ]);
  var RV = { mal: 20000, conv: 5, price: 1200, churn: 8, cac: 6000, schools: 40, students: 500, fee: 3000, renew: 92, cycle: 9 };
  var RV_PAID = RV.mal * RV.conv / 100, RV_MRR = RV_PAID * RV.price, RV_ARR = RV_MRR * 12;
  var RV_LIFE = 100 / RV.churn, RV_LTV = RV.price * RV_LIFE, RV_RATIO = RV_LTV / RV.cac;
  var RV_B2B = RV.schools * RV.students * RV.fee, RV_SEATS = RV.schools * RV.students;
  if (RV_PAID !== 1000 || RV_MRR !== 1200000 || RV_ARR !== 14400000 || RV_LIFE !== 12.5 || RV_LTV !== 15000 || RV_RATIO !== 2.5 ||
    RV_B2B !== 60000000 || RV_SEATS !== 20000) throw new Error('edtech-revenue: data');
  var RV_BW = 220, RV_PW = Math.max(14, Math.round(RV_BW * RV.conv / 100));
  var RV_CW = Math.round(RV_BW * RV_ARR / RV_B2B);
  var RV_ALL = ['tedtech-c3-hc', 'tedtech-c3-hb', 'tedtech-c3-l0', 'tedtech-c3-b0', 'tedtech-c3-l1', 'tedtech-c3-b1', 'tedtech-c3-mrr', 'tedtech-c3-arr',
    'tedtech-c3-ltv', 'tedtech-c3-cac', 'tedtech-c3-s0', 'tedtech-c3-s1', 'tedtech-c3-s2', 'tedtech-c3-barr', 'tedtech-c3-ren', 'tedtech-c3-side', 'tedtech-c3-moral'];
  var RV_C = 'tedtech-c3-hc tedtech-c3-l0 tedtech-c3-b0 tedtech-c3-l1 tedtech-c3-b1 tedtech-c3-mrr tedtech-c3-arr tedtech-c3-ltv tedtech-c3-cac';
  var RV_B = 'tedtech-c3-hb tedtech-c3-s0 tedtech-c3-s1 tedtech-c3-s2 tedtech-c3-barr tedtech-c3-ren';
  var kpi = function (label, value, note) { return '<small>' + label + '</small><b>' + value + '</b>' + (note ? '<i>' + note + '</i>' : ''); };
  var rvSide = function (a, html) { side(a, 'tedtech-c3-side', html); };
  var cmpBar = function (label, w, t, v) {
    return '<div class="tedtech-cap" style="margin-top:6px">' + label + '</div><div class="tedtech-bar ' + t + '" style="position:relative;width:' + w + 'px;height:22px"><span>' + v + '</span></div>';
  };
  S.push({
    level: 'core', id: 'edtech-revenue', title: 'EdTechの稼ぎ方', pillar: 'ビジネス', file: 'revenue.md',
    tag: 'よくある2つのモデルを並べます。<b>個人向けサブスクリプション</b>と<b>生徒単位の学校ライセンス</b>、そしてそれぞれが成り立つかを決める数字です。',
    code: rv.code,
    html:
      I('tedtech-c3-hc', 20, 18, '個人向けアプリ(B2C)', { w: 240, cls: 'tedtech-tag red hidden' }) +
      I('tedtech-c3-hb', 278, 18, '学校ライセンス(B2B)', { w: 230, cls: 'tedtech-tag blue hidden' }) +
      I('tedtech-c3-l0', 20, 56, f('月間アクティブ学習者 {0}人', num(RV.mal)), { w: 240, cls: 'tedtech-cap hidden' }) +
      I('tedtech-c3-b0', 20, 76, '', { w: RV_BW, h: 22, cls: 'tedtech-bar gray hidden' }) +
      I('tedtech-c3-l1', 20, 106, f('有料 {0}人({1}%)', num(RV_PAID), RV.conv), { w: 240, cls: 'tedtech-cap hidden' }) +
      I('tedtech-c3-b1', 20, 126, '', { w: RV_PW, h: 22, cls: 'tedtech-bar red hidden' }) +
      I('tedtech-c3-mrr', 20, 162, kpi('MRR', '¥' + num(RV_MRR / 1e6, 1) + 'M', f('{0} × ¥{1}', num(RV_PAID), num(RV.price))), { w: 115, cls: 'tedtech-kpi red hidden' }) +
      I('tedtech-c3-arr', 145, 162, kpi('ARR', '¥' + num(RV_ARR / 1e6, 1) + 'M', 'MRR × 12'), { w: 115, cls: 'tedtech-kpi red hidden' }) +
      I('tedtech-c3-ltv', 20, 252, kpi('LTV', '¥' + num(RV_LTV), f('¥{0} × {1}か月', num(RV.price), RV_LIFE)), { w: 115, cls: 'tedtech-kpi amber hidden' }) +
      I('tedtech-c3-cac', 145, 252, kpi('LTV ÷ CAC', RV_RATIO + '×', f('CAC ¥{0}', num(RV.cac))), { w: 115, cls: 'tedtech-kpi amber hidden' }) +
      I('tedtech-c3-s0', 278, 56, kpi('学校数', String(RV.schools), ''), { w: 72, cls: 'tedtech-kpi tedtech-sm blue hidden' }) +
      I('tedtech-c3-s1', 357, 56, kpi('1校の生徒', String(RV.students), ''), { w: 72, cls: 'tedtech-kpi tedtech-sm blue hidden' }) +
      I('tedtech-c3-s2', 436, 56, kpi('生徒1人', '¥' + num(RV.fee), '年額'), { w: 72, cls: 'tedtech-kpi tedtech-sm blue hidden' }) +
      I('tedtech-c3-barr', 278, 162, kpi('ARR', '¥' + num(RV_B2B / 1e6) + 'M', f('{0}席 × ¥{1}', num(RV_SEATS), num(RV.fee))), { w: 230, cls: 'tedtech-kpi blue hidden' }) +
      I('tedtech-c3-ren', 278, 252, kpi('更新率', RV.renew + '%', f('販売サイクル 約{0}か月', RV.cycle)), { w: 230, cls: 'tedtech-kpi green hidden' }) +
      I('tedtech-c3-side', 528, 18, '', { w: 252, cls: 'card gray tedtech-side hidden' }) +
      moral('tedtech-c3-moral', 0, 402, 800, '個人はすぐ買ってすぐやめ、機関はゆっくり買って長く続ける'),
    steps: [
      { line: rv.at('h1'), say: 'EdTech企業の稼ぎ方はいくつかの型に分かれます。架空の2製品、個人向けアプリ<b>Hikari Learn</b>とその<b>学校版</b>を追いましょう。', run: function (a) {
        rvSide(a, hd('2つのモデル') + li('<b>B2C</b>:学習者がそれぞれ契約。') + li('<b>B2B</b>:学校が生徒1人あたり年額を払う。'));
        paint(a, RV_ALL, 'tedtech-c3-hc tedtech-c3-hb tedtech-c3-side');
      }, wait: 3600 },
      { line: rv.at('h2', 'c1', 'c2'), say: f('アプリは<b>フリーミアム</b>です。毎月{0}人が使い、<b>{1}%</b>が全機能のために払います。', num(RV.mal), RV.conv), run: function (a) {
        rvSide(a, hd('フリーミアム') + li('無料レッスンが学習者を呼び込みます。') + li(f('払うのは{1}人中{0}人だけ。<b>転換率</b>は{2}%です。', num(RV_PAID), num(RV.mal), RV.conv)));
        paint(a, RV_ALL, 'tedtech-c3-hc tedtech-c3-hb tedtech-c3-l0 tedtech-c3-b0 tedtech-c3-l1 tedtech-c3-b1 tedtech-c3-side');
        a.flash('tedtech-c3-b1');
      }, wait: 3800 },
      { line: rv.at('c3'), say: f('月次経常収益(<b>MRR</b>)は{0} × ¥{1} = <b>¥{2}</b>、年間では¥{3} million(ARR)です。', num(RV_PAID), num(RV.price), num(RV_MRR), num(RV_ARR / 1e6, 1)), run: function (a) {
        rvSide(a, hd('経常収益') + li('<b>MRR</b>:月次経常収益。') + li('<b>ARR</b>:年間経常収益 = MRR × 12。'));
        paint(a, RV_ALL, 'tedtech-c3-hc tedtech-c3-hb tedtech-c3-l0 tedtech-c3-b0 tedtech-c3-l1 tedtech-c3-b1 tedtech-c3-mrr tedtech-c3-arr tedtech-c3-side');
        a.flash('tedtech-c3-mrr tedtech-c3-arr');
      }, wait: 3800 },
      { line: rv.at('c4', 'c5'), say: f('しかし有料会員の<b>{0}%</b>が毎月解約するので、平均継続は約{1}か月。生涯価値は¥{2}で、獲得コストの<b>{3}×</b>しかありません。', RV.churn, RV_LIFE, num(RV_LTV), RV_RATIO), run: function (a) {
        rvSide(a, hd('ユニットエコノミクス') + li(f('<b>LTV</b>(顧客生涯価値)= 価格 × 平均継続期間 = ¥{0}。', num(RV_LTV))) +
          li(f('<b>CAC</b>(顧客獲得コスト)= 広告や販促で¥{0}。', num(RV.cac))) + li('投資家はLTVがCACの<b>3×</b>以上あるかをよく見ます。', 'tedtech-bad'));
        paint(a, RV_ALL, RV_C + ' tedtech-c3-hb tedtech-c3-side');
        a.flash('tedtech-c3-cac');
      }, wait: 4400 },
      { line: rv.at('h3', 's1'), say: f('学校版は<b>生徒1人あたり年額</b>です:{0}校 × {1}人 × ¥{2}。', RV.schools, RV.students, num(RV.fee)), run: function (a) {
        rvSide(a, hd('席単位のライセンス') + li('学校は在籍する全生徒分を払います。使っていてもいなくても。') + li('1つの契約で数百人の学習者が一度に来ます。'));
        paint(a, RV_ALL, RV_C + ' tedtech-c3-hb tedtech-c3-s0 tedtech-c3-s1 tedtech-c3-s2 tedtech-c3-side');
        a.flash('tedtech-c3-s0 tedtech-c3-s1 tedtech-c3-s2');
      }, wait: 3800 },
      { line: rv.at('s2', 's3'), say: f('つまり<b>ARR ¥{0} million</b>で、{1}%の学校が更新します。難点は、販売に約<b>{2}か月</b>かかり、会計年度に合わせる必要があることです。', num(RV_B2B / 1e6), RV.renew, RV.cycle), run: function (a) {
        rvSide(a, hd('遅いが、離れにくい') + li('教員はツールを前提に授業を組むので、乗り換えは大変です。') + li('予算は何か月も前に決まります。時期を逃すと1年待ちです。', 'tedtech-bad'));
        paint(a, RV_ALL, RV_C + ' ' + RV_B + ' tedtech-c3-side');
        a.flash('tedtech-c3-barr tedtech-c3-ren');
      }, wait: 4200 },
      { line: rv.at('h1'), say: 'ほかのモデルもよくあります:<b>講座ごとの料金</b>、試験や証明書の手数料、マーケットプレイスの手数料、サービス付きの端末販売。', run: function (a) {
        rvSide(a, hd('ほかのモデル') + li('<b>講座ごと</b>:1講座ごとに1回払う。') + li('<b>試験と証明書の手数料</b>。') + li('<b>マーケットプレイス</b>:各教員の売上から手数料。') + li('<b>ハードウェア+サービス</b>:端末、設定、サポート。'));
        paint(a, RV_ALL, RV_C + ' ' + RV_B + ' tedtech-c3-side');
      }, wait: 4000 },
      { line: rv.at('s2', 'c3'), say: f('並べると、学校版は同じ人数の学習者からアプリの約<b>{0}×</b>の収益を上げます。', num(RV_B2B / RV_ARR, 1)), run: function (a) {
        rvSide(a, hd('ARRの比較') + cmpBar('個人向けアプリ', RV_CW, 'red', '¥' + num(RV_ARR / 1e6, 1) + 'M') + cmpBar('学校ライセンス', RV_BW, 'blue', '¥' + num(RV_B2B / 1e6) + 'M') +
          li(f('どちらも約{0}人に届きます。', num(RV.mal))));
        paint(a, RV_ALL, RV_C + ' ' + RV_B + ' tedtech-c3-side');
      }, wait: 4000 },
      { line: rv.at('h4', 't1', 't2'), say: '個人向け製品はスピードと広がりで、機関向け製品は<b>継続</b>で勝ちます。多くの企業は最終的に両方を行います。', run: function (a) {
        rvSide(a, hd('慎重に選ぶ') + li('B2C:マーケティング、素早い製品改善、解約対策。') + li('B2B:粘り強い営業、調達、研修とサポート。'));
        paint(a, RV_ALL, RV_C + ' ' + RV_B + ' tedtech-c3-side tedtech-c3-moral');
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'edu-who-pays': {
      facts: [['支払者', 'お金がどの予算から出るか:納税者、保護者、企業、学習者本人'], ['決定者(購入者)', '誰が発注書に署名するか:教育委員会、保護者、人事、大学の情報部門'],
        ['利用者', '毎日製品を使う人:生徒、教員、社員'], ['B2G / B2B / B2C', '行政、機関や企業、個人のいずれに売るか']],
      pitfalls: ['買う人のチェックリストだけを見て設計し、契約後に生徒や教員が製品を避けてしまう。', '公立学校の案件が数週間で決まると期待する。予算は何か月も前に決まり、入札にも時間がかかります。',
        '「教育」を1つの市場として扱い、全市場に同じ価格と同じ営業チームを使う。'],
      uses: ['EdTechスタートアップの市場規模推定:市場ごとに別々に見積もる。', '市場投入の計画:保護者、教育委員会、人事部門それぞれに違うメッセージ。'],
      interview: [{ q: '公立学校への販売は、なぜ個人への販売より遅いのですか?', a: '公的なお金は決まった会計年度と調達ルール(多くは入札)に従い、複数の人の承認が必要で、使う人(生徒や教員)は買う人ではないため、両方に価値を示す必要があるからです。' }]
    },
    'edu-value-chain': {
      facts: [['学習指導要領', '日本の学校の国の教育課程の基準。およそ10年ごとに改訂'], ['形成的評価', '学習の途中で確認し、指導を調整すること'],
        ['総括的評価', '最後に判定すること:成績、証明書、合否'], ['資格', '他者が信頼する卒業証書、学位、証明書、バッジ']],
      pitfalls: ['カリキュラムに対応しないコンテンツを作り、教員が授業に組み込めない。', '総括的テストを形成的に使おうとする。結果が届くのが遅すぎて指導を変えられません。'],
      uses: ['製品の位置づけ:「国のカリキュラムに対応し、学校のLMSにつながる練習ツールです」。', '提携:コンテンツ企業がLMSベンダーと組んで教室に届く。'],
      interview: [{ q: '形成的評価と総括的評価の違いは何ですか?', a: '形成的評価は学習の途中で行い、指導に生かします(短い小テスト、コメント付きの下書き)。総括的評価は最後に成績や認定のために判定します(期末試験、入試)。' }]
    },
    'edtech-revenue': {
      facts: [['MRR / ARR', 'サブスクリプションとライセンスによる月次/年間の経常収益'], ['転換率', '無料ユーザーのうち有料になる割合'],
        ['解約率', '一定期間に解約する有料顧客の割合'], ['LTV ÷ CAC', '顧客生涯価値と顧客獲得コストの比。3×がよくある目標']],
      pitfalls: ['アクティブな有料学習者ではなく、ダウンロード数を数える。', '季節性を無視する:個人向け学習アプリは試験後や休暇中に利用者が減りがちです。', '研修とサポートの費用を入れずに学校ライセンスの価格を決める。'],
      uses: ['EdTech企業の取締役会向け報告:MRR、解約率、売上継続率(NRR)。', '個人向けアプリに学校版を加えるかの判断。'],
      interview: [{ q: '個人向け学習アプリの月間解約率が8%です。何を意味しますか?', a: '平均的な有料学習者は約1 ÷ 0.08 = 12.5か月続くので、生涯価値は価格 × 12.5です。獲得コストがそれに近ければ成長は現金を燃やすだけなので、広告を増やす前に継続(習慣、進捗、試験の目標)を改善します。' }]
    }
  });
})();
