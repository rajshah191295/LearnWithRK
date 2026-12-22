/* Cross-Cultural Collaboration track — Intermediate lessons (level 'mid'): building trust,
 * decision styles, time & scheduling. Stage is 800 x 450 px; the right-hand panel is a NOTES panel
 * (lang: 'notes'). Each step highlights the note line(s) it illustrates, looked up by text with `at`
 * (it throws if a looked-up line is missing, so notes and steps cannot drift apart).
 * People are simple schematic SVG figures (leads wear a tie); moods change the mouth.
 * Every step sets its end state directly (a.later runs immediately while fast-forwarding),
 * so a deep link lands on the same picture as live playback. CSS: intermediate.css (cc2-*). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };

  /* at('text a', 'text b') -> index (or array of indexes) of the first note line containing each text */
  var finder = function (lines, name) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error(name + ': note line not found');
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };

  /* ---- a person: head, body, eyes, three mouths (ok / happy / sad), optional tie ---- */
  var FIG = '<svg class="cc2-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="cc2-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<path class="cc2-tie" d="M32 40 L28.5 46 L32 58 L35.5 46 Z"/>' +
    '<circle class="cc2-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="cc2-eye" cx="27" cy="18.5" r="1.8"/><circle class="cc2-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="cc2-mo cc2-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="cc2-mo cc2-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="cc2-mo cc2-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b>' + name + '</b><small>' + (role || '') + '</small>',
      { w: 64, cls: 'cc2-fig ' + (cls || 'gray') });
  };
  var mood = function (a, id, m) { a.rm(id, 'cc2-hap cc2-sad'); if (m) a.add(id, 'cc2-' + m); };
  /* speech bubble; tail: bl / br (down-left / down-right); th = thought bubble (dashed, no tail) */
  var bub = function (id, x, y, w, tail, cls) { return I(id, x, y, '', { w: w, cls: 'cc2-bub cc2-' + tail + ' ' + (cls || 'gray') + ' hidden' }); };
  var talk = function (a, id, html) { a.text(id, html); a.show(id); a.flash(id); };

  var S = [];

  /* ======================= 1. Building Trust ======================= */
  var tsCode = [
    '# 2 種類の信頼',
    '認知的信頼：頭から',
    '  「あなたの仕事を信頼している」',
    '情緒的信頼：心から',
    '  「あなたという人を信頼している」',
    '（Erin Meyer『The Culture Map』：信頼のスケール）',
    '',
    '# タスクベースの信頼',
    '- 一緒によい仕事をすることで築かれる',
    '- 確実、期限どおり、有能 = 信頼される',
    '- すぐに始まり、終わるのも簡単',
    '',
    '# 関係ベースの信頼',
    '- 共に過ごす時間で築かれる：食事、雑談、身の上話',
    '- 築くのに時間がかかり、問題があっても続く',
    '- 仕事は関係の後からついてくる',
    '',
    '# スタイルが出会うとき',
    '- すぐ本題に入ると冷たく感じられる',
    '- 長い雑談は時間の無駄に感じられる',
    '',
    '# あなたがタスクベースなら',
    '- つながる時間を作る：コーヒー、食事',
    '- 自分のことを少し話す',
    '- 初回の打ち合わせを急がない',
    '',
    '# あなたが関係ベースなら',
    '- 早めに成果を見せる。仕事に語らせる',
    '- 率直さは失礼ではない',
    '- 最初は個人的な話が少ないものと考える',
    '',
    '# 両方を築く',
    '- タスクベースの人のように成果を出す',
    '- 関係ベースの人のようにつながる',
    '（人それぞれ。国の違いより個人差のほうが大きい）'
  ];
  var tsAt = finder(tsCode, 'trust-styles');
  /* Ravi's trust in Lena, 0-100: [head (cognitive), heart (affective)] after each event */
  var TS_START = [20, 10];
  var TS_EV = [
    ['期限どおりに草案を提出', 25, 0],
    ['通話：いきなり本題へ', 0, -5],
    ['オンラインコーヒー、身の上話', 0, 25],
    ['バグをその日のうちに修正', 15, 0],
    ['現地訪問での夕食', 0, 20]
  ];
  var TS_LV = [TS_START.slice()];
  TS_EV.forEach(function (e, k) { TS_LV.push([TS_LV[k][0] + e[1], TS_LV[k][1] + e[2]]); });
  var TS_END = TS_LV[TS_LV.length - 1];
  if (TS_EV.length !== 5 || TS_END[0] !== 60 || TS_END[1] !== 50) throw new Error('trust-styles: data');
  var tsLv = function (a, k) {
    var v = TS_LV[k];
    a.css('cc2-ts-f0', 'width', v[0] + '%'); a.css('cc2-ts-f1', 'width', v[1] + '%');
    a.set('cc2-ts-v0', String(v[0])); a.set('cc2-ts-v1', String(v[1]));
  };
  var tsLog = function (a, k) { a.show('cc2-ts-e' + k); a.flash('cc2-ts-e' + k); };
  var tsEvt = function (a, html, t) { a.show('cc2-ts-evt'); a.text('cc2-ts-evt-t', html); tone(a, 'cc2-ts-evt', t); a.flash('cc2-ts-evt'); };
  var sgn = function (n) { return (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n); };
  S.push({
    level: 'mid', id: 'trust-styles', title: '信頼を築く', pillar: '信頼', file: 'trust-styles.md',
    tag: '<b>頭</b>からの信頼（よい仕事）と<b>心</b>からの信頼（共に過ごす時間）。タスクベースの文化と関係ベースの文化では、その重みが異なります。',
    code: tsCode.join('\n'),
    html:
      I('cc2-ts-scale', 20, 46, '<div class="cc2-pins"><span class="cc2-pin blue" style="left:14%">Lena</span><span class="cc2-pin purple" style="left:80%">Ravi</span></div>' +
        '<div class="cc2-track"></div><div class="cc2-scl"><span>タスクベース</span><span>関係ベース</span></div>', { w: 440, cls: 'hidden' }) +
      fig('cc2-ts-lena', 60, 250, 'Lena', 'プロジェクトリード', 'blue hidden') +
      fig('cc2-ts-ravi', 330, 250, 'Ravi', 'クライアント側リード', 'purple cc2-mgr hidden') +
      I('cc2-ts-tl', 20, 112, '', { w: 190, cls: 'cc2-bub cc2-th blue hidden' }) +
      I('cc2-ts-tr', 240, 112, '', { w: 210, cls: 'cc2-bub cc2-th purple hidden' }) +
      bub('cc2-ts-bl', 20, 178, 190, 'bl', 'blue') +
      bub('cc2-ts-br', 220, 178, 200, 'br', 'purple') +
      I('cc2-ts-evt', 134, 292, '<span class="cc2-tag" id="cc2-ts-evt-t"></span>', { w: 196, cls: 'cc2-evt gray hidden' }) +
      I('cc2-ts-card', 490, 46, '<div class="hd">Ravi から Lena への信頼</div>' +
        '<div class="cc2-mtr blue"><div class="cc2-ml"><b>頭</b><span>認知的</span><i id="cc2-ts-v0">' + TS_START[0] + '</i></div>' +
        '<div class="cc2-bar"><span id="cc2-ts-f0" style="width:' + TS_START[0] + '%"></span></div></div>' +
        '<div class="cc2-mtr green"><div class="cc2-ml"><b>心</b><span>情緒的</span><i id="cc2-ts-v1">' + TS_START[1] + '</i></div>' +
        '<div class="cc2-bar"><span id="cc2-ts-f1" style="width:' + TS_START[1] + '%"></span></div></div>' +
        '<div class="cc2-sub">起きたこと</div>' +
        TS_EV.map(function (e, k) {
          var d = e[1] || e[2], t = d < 0 ? 'red' : e[1] ? 'blue' : 'green';
          return '<div class="cc2-log ' + t + ' hidden" id="cc2-ts-e' + k + '"><i>' + sgn(d) + '</i><b>' + (e[1] ? '頭' : '心') + '</b>' + e[0] + '</div>';
        }).join(''),
        { w: 290, cls: 'card gray hidden' }) +
      I('cc2-ts-tip', 20, 122, '<span class="chip green">✓ 小さな成果を出す</span><span class="chip purple">✓ つながる：時間、食事</span>', { w: 196, cls: 'cc2-stack hidden' }) +
      moral('cc2-ts-moral', '成果はタスクベースの人のように、つながりは関係ベースの人のように'),
    steps: [
      { line: tsAt('認知的信頼', '「あなたの仕事を信頼', '情緒的信頼', '「あなたという人を', '（Erin Meyer'), say: '信頼には 2 種類あります。<b>頭</b>からの信頼（「あなたの仕事はよい」）と、<b>心</b>からの信頼（「あなたのことを知っている」）です。', run: function (a) {
        a.show('cc2-ts-lena cc2-ts-ravi cc2-ts-card cc2-ts-scale'); tsLv(a, 0);
      }, wait: 3200 },
      { line: tsAt('- 一緒によい仕事をすることで', '- 確実、期限どおり', '- すぐに始まり'), say: '<b>タスクベース</b>の文化では、信頼はよい仕事から育ちます。Lena がしっかりした草案を期限どおりに送ると、<b>頭</b>のメーターが上がります。', run: function (a) {
        talk(a, 'cc2-ts-bl', '約束どおり、草案です。');
        tsEvt(a, sgn(TS_EV[0][1]) + ' 頭 · 期限どおり', 'blue');
        mood(a, 'cc2-ts-lena', 'hap'); tsLv(a, 1); tsLog(a, 0);
      }, wait: 3400 },
      { line: tsAt('- 共に過ごす時間で築かれる', '- 築くのに時間がかかり', '- 仕事は関係の後から'), say: '<b>関係ベース</b>の文化では、信頼は共に過ごす時間から育ちます。Ravi は草案に満足していますが、Lena が<b>どんな人</b>なのかはまだわかりません。', run: function (a) {
        a.hide('cc2-ts-bl cc2-ts-evt');
        talk(a, 'cc2-ts-br', 'よい草案ですね。ありがとう。');
        a.later(600, function () { talk(a, 'cc2-ts-tr', '仕事はいい…でも、彼女のことはまだよく知らない。'); });
      }, wait: 3400 },
      { line: tsAt('# スタイルが出会うとき', '- すぐ本題に入ると'), say: '最初のビデオ通話。Lena は<b>いきなり本題</b>に入ります。Ravi にはそれが冷たく感じられ、<b>心</b>のメーターが下がります。', run: function (a) {
        a.hide('cc2-ts-br cc2-ts-tr'); mood(a, 'cc2-ts-lena', null);
        talk(a, 'cc2-ts-bl', 'こんにちは！ では議題を進めましょう。');
        a.later(600, function () { talk(a, 'cc2-ts-tr', '仕事の話だけ。少し冷たいな。'); mood(a, 'cc2-ts-ravi', 'sad'); });
        tsEvt(a, sgn(TS_EV[1][2]) + ' 心 · 雑談なし', 'red'); tsLv(a, 2); tsLog(a, 1);
      }, wait: 3600 },
      { line: tsAt('- 長い雑談'), say: '次の通話で、Ravi は家族や週末の話を 15 分します。Lena は<b>時間の無駄</b>ではないかと心配になります。', run: function (a) {
        a.hide('cc2-ts-bl cc2-ts-tr cc2-ts-evt'); mood(a, 'cc2-ts-ravi', 'hap');
        talk(a, 'cc2-ts-br', '週末はどうでした？ うちの娘が…');
        a.later(600, function () { talk(a, 'cc2-ts-tl', '締め切りがあるのに…'); mood(a, 'cc2-ts-lena', 'sad'); });
      }, wait: 3400 },
      { line: tsAt('# あなたがタスクベースなら', '- つながる時間を作る', '- 自分のことを少し', '- 初回の打ち合わせを'), say: 'Lena は歩み寄ります。議題なしの<b>オンラインコーヒー</b>を設け、自分のことも少し話します。<b>心</b>のメーターが上がります。', run: function (a) {
        a.hide('cc2-ts-tl cc2-ts-br'); mood(a, 'cc2-ts-lena', 'hap'); mood(a, 'cc2-ts-ravi', 'hap');
        talk(a, 'cc2-ts-bl', 'コーヒーでも話しませんか？ 今日は議題なしで。');
        a.later(600, function () { talk(a, 'cc2-ts-br', 'いいですね！'); });
        tsEvt(a, sgn(TS_EV[2][2]) + ' 心 · コーヒーチャット', 'green'); tsLv(a, 3); tsLog(a, 2);
      }, wait: 3600 },
      { line: tsAt('# 両方を築く', '- タスクベースの人のように', '- 関係ベースの人のように'), say: '彼女は<b>両方</b>を続けます。バグをその日のうちに直し（頭）、現地訪問では夕食を共にします（心）。', run: function (a) {
        a.hide('cc2-ts-bl cc2-ts-br');
        tsEvt(a, sgn(TS_EV[3][1]) + ' 頭 · 素早い修正', 'blue'); tsLv(a, 4); tsLog(a, 3);
        a.later(900, function () { tsEvt(a, sgn(TS_EV[4][2]) + ' 心 · チームの夕食', 'green'); tsLv(a, 5); tsLog(a, 4); });
      }, wait: 3800 },
      { line: tsAt('# あなたが関係ベースなら', '- 早めに成果を見せる', '- 率直さは', '- 最初は個人的な話が少ない'), say: '逆の場合も同じです。<b>関係ベース</b>の人は、早めに成果を見せ、率直さを失礼と受け取らないようにできます。', run: function (a) {
        a.hide('cc2-ts-evt'); a.show('cc2-ts-tip'); a.flash('cc2-ts-tip');
        talk(a, 'cc2-ts-tr', 'Lena が率直なのは、私の時間を尊重しているからだ。');
      }, wait: 3600 },
      { line: tsAt('（人それぞれ'), say: '国はあくまで出発点にすぎません。<b>人それぞれ</b>です。成果はタスクベースの人のように、つながりは関係ベースの人のように。', run: function (a) {
        a.hide('cc2-ts-tr'); a.show('cc2-ts-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 2. Decision Styles ======================= */
  var dsCode = [
    '# 2 つの決め方',
    '合意志向：グループで合意し、それから動く',
    'トップダウン：1 人が決め、全員が動く',
    '（Erin Meyer『The Culture Map』：決断のスケール）',
    '',
    '# 合意志向',
    '- 根回し（Nemawashi）：会議の前に 1 対 1 で話す',
    '- 稟議（Ringi）：提案書が回覧され承認を得る',
    '- 決まるまでは遅い（「大文字の D」の決定）',
    '- その後は足並みのそろった速い実行。変更は難しい',
    '',
    '# トップダウン',
    '- 上司が決める。手短に意見を聞いてからが多い',
    '- 決まるのが速い（「小文字の d」の決定）',
    '- 決定は見直せる（事実が変われば）',
    '',
    '# スタイルが出会うとき',
    '- 合意志向は「遅い、決められない」と見える',
    '- トップダウンは「強引」に見える',
    '- 決定が変わると信頼できないと見える',
    '',
    '# 決め方に合意する',
    '- 誰が決める？ 誰に相談する？',
    '- いつまでに？ 最終決定か、変更可能か？',
    '- 書き留め、会議の前に共有する',
    '',
    '# 覚えておくこと',
    '- どちらのスタイルにも優劣はない',
    '- 多くのチームはテーマごとに使い分ける'
  ];
  var dsAt = finder(dsCode, 'decision-styles');
  /* illustrative project, in weeks: [decide, act]. Same finish, different shape. */
  var DS_WEEKS = 10;
  var DS_CON = [6, 4], DS_TOP = [1, 9], DS_REV = [3, 5];
  if (DS_CON[0] + DS_CON[1] !== DS_WEEKS || DS_TOP[0] + DS_TOP[1] !== DS_WEEKS ||
      DS_REV.some(function (w) { return w <= DS_TOP[0] || w >= DS_WEEKS; })) throw new Error('decision-styles: data');
  var pct = function (w) { return (w / DS_WEEKS * 100) + '%'; };
  /* ringi route: Lisa drafts, Omar stamps, Haru (lead) stamps last */
  var DS_FX = [120, 210, 30];
  var dsDoc = function (a, k) { a.move('cc2-ds-doc', DS_FX[k] - 23, 158); };
  var dsStamp = function (a, n) { for (var k = 0; k < 3; k++) { if (k < n) a.add('cc2-ds-st' + k, 'cc2-on'); else a.rm('cc2-ds-st' + k, 'cc2-on'); } a.set('cc2-ds-stn', n + ' / 3'); };
  var CHECK = ['誰が決める？ 誰に相談する？', 'いつまでに決める？', '最終決定か、変更可能か？', '書面にし、早めに共有'];
  S.push({
    level: 'mid', id: 'decision-styles', title: '意思決定のスタイル', pillar: '意思決定', file: 'decision-styles.md',
    tag: '<b>合意志向</b>のチームはまず合意してから素早く動き、<b>トップダウン</b>のチームは素早く決めて後から調整します。どう決めるかを合意しておきましょう。',
    code: dsCode.join('\n'),
    html: svg(
      wire('cc2-ds-n0', 'M 152 252 Q 197 212 242 252', { cls: 'dashed cc2-nw', marker: 'none' }) +
      wire('cc2-ds-n1', 'M 152 252 Q 107 212 62 252', { cls: 'dashed cc2-nw', marker: 'none' })) +
      I('cc2-ds-zc', 20, 56, '合意志向 · Haru のチーム', { cls: 'cc2-tag amber hidden' }) +
      I('cc2-ds-zt', 296, 56, 'トップダウン · Dev のチーム', { cls: 'cc2-tag purple hidden' }) +
      fig('cc2-ds-haru', 30, 262, 'Haru', 'チームリーダー', 'amber cc2-mgr hidden') +
      fig('cc2-ds-lisa', 120, 262, 'Lisa', 'アナリスト', 'green hidden') +
      fig('cc2-ds-omar', 210, 262, 'Omar', 'エンジニア', 'blue hidden') +
      fig('cc2-ds-dev', 370, 262, 'Dev', 'ディレクター', 'purple cc2-mgr hidden') +
      I('cc2-ds-doc', DS_FX[0] - 23, 158, '<b>稟議 ringi</b><span>プラン B の提案</span><div class="cc2-stamps">' +
        [0, 1, 2].map(function (k) { return '<i id="cc2-ds-st' + k + '"></i>'; }).join('') + '<em id="cc2-ds-stn">0 / 3</em></div>', { w: 110, cls: 'cc2-doc amber hidden' }) +
      bub('cc2-ds-bh', 20, 186, 210, 'bl', 'amber') +
      bub('cc2-ds-bd', 250, 186, 200, 'br', 'purple') +
      I('cc2-ds-th', 20, 112, '', { w: 210, cls: 'cc2-bub cc2-th amber hidden' }) +
      I('cc2-ds-td', 250, 112, '', { w: 200, cls: 'cc2-bub cc2-th purple hidden' }) +
      I('cc2-ds-tl', 490, 46, '<div class="hd">同じプロジェクト、2 つの形</div>' +
        '<div class="cc2-row"><b class="amber">合意型</b><div class="cc2-lane">' +
          '<span class="cc2-seg cc2-dec hidden" id="cc2-ds-c0" style="width:' + pct(DS_CON[0]) + '">決定</span>' +
          '<span class="cc2-seg cc2-act hidden" id="cc2-ds-c1" style="width:' + pct(DS_CON[1]) + '">実行</span></div></div>' +
        '<div class="cc2-row"><b class="purple">トップダウン</b><div class="cc2-lane">' +
          '<span class="cc2-seg cc2-dec hidden" id="cc2-ds-t0" style="width:' + pct(DS_TOP[0]) + '"></span>' +
          '<span class="cc2-seg cc2-act hidden" id="cc2-ds-t1" style="width:' + pct(DS_TOP[1]) + '">実行</span>' +
          DS_REV.map(function (w, k) { return '<i class="cc2-rev hidden" id="cc2-ds-r' + k + '" style="left:' + pct(w) + '">↻</i>'; }).join('') +
        '</div></div>' +
        '<div class="cc2-axis"><span>第 0 週</span><span>' + DS_WEEKS + ' 週目</span></div>' +
        '<div class="cc2-note" id="cc2-ds-nt">–</div>',
        { w: 290, cls: 'card gray hidden' }) +
      I('cc2-ds-ck', 490, 220, '<div class="hd">決め方を合意する</div>' + CHECK.map(function (c, k) {
        return '<div class="cc2-ck green" id="cc2-ds-k' + k + '"><i>✓</i>' + c + '</div>';
      }).join(''), { w: 290, cls: 'card green hidden' }) +
      moral('cc2-ds-moral', '決める前に、どう決めるかを合意する'),
    steps: [
      { line: dsAt('合意志向：グループで', 'トップダウン：1 人が', '（Erin Meyer'), say: '決め方は 2 つあります。<b>合意志向</b>（グループで合意し、それから動く）と<b>トップダウン</b>（1 人が決め、全員が動く）です。', run: function (a) {
        a.show('cc2-ds-zc cc2-ds-zt cc2-ds-haru cc2-ds-lisa cc2-ds-omar cc2-ds-dev cc2-ds-tl');
        a.set('cc2-ds-nt', 'Haru のチームと Dev のチームが共同プロジェクトを始めます。');
      }, wait: 3200 },
      { line: dsAt('- 根回し'), say: 'Haru のチームは合意で決めます。会議の前に、Lisa は一人ひとりと<b>1 対 1</b>で話します。<b>根回し</b>（nemawashi）、つまり「根を回して準備する」ことです。', run: function (a) {
        a.draw('cc2-ds-n0'); a.later(400, function () { a.draw('cc2-ds-n1'); });
        talk(a, 'cc2-ds-bh', 'Lisa：「プラン B についてご意見を伺えますか？」');
      }, wait: 3400 },
      { line: dsAt('- 稟議', '- 決まるまでは遅い'), say: '続いて<b>稟議</b>（ringi）の提案書が回覧されます。Omar が押印し、最後に Haru が押印します。<b>' + DS_CON[0] + ' 週間</b>かかりますが、全員が納得しています。', run: function (a) {
        a.hide('cc2-ds-bh'); a.rm('cc2-ds-n0 cc2-ds-n1', 'drawn'); a.show('cc2-ds-doc');
        dsDoc(a, 0); dsStamp(a, 0);
        a.later(500, function () { dsDoc(a, 1); dsStamp(a, 1); });
        a.later(1000, function () { dsDoc(a, 2); dsStamp(a, 2); });
        a.later(1500, function () { dsStamp(a, 3); a.show('cc2-ds-c0'); a.flash('cc2-ds-c0'); a.set('cc2-ds-nt', '合意志向：決定は週 ' + DS_CON[0] + '.'); });
      }, wait: 3800 },
      { line: dsAt('- その後は足並みのそろった'), say: 'いったん決まれば、実行は<b>速く、足並みもそろいます</b>。全員がすでに合意しているからです。決定は固く、変えるのは困難です。', run: function (a) {
        a.hide('cc2-ds-doc'); a.show('cc2-ds-c1'); a.flash('cc2-ds-c1');
        mood(a, 'cc2-ds-haru', 'hap'); mood(a, 'cc2-ds-lisa', 'hap'); mood(a, 'cc2-ds-omar', 'hap');
        a.set('cc2-ds-nt', '合意志向： ' + DS_CON[1] + ' 週間のスムーズな実行。');
      }, wait: 3200 },
      { line: dsAt('# トップダウン', '- 上司が決める', '- 決まるのが速い'), say: 'Dev のチームは<b>トップダウン</b>です。Dev は手短に意見を聞き、最初の会議で決めます。週 ' + DS_TOP[0] + '.', run: function (a) {
        talk(a, 'cc2-ds-bd', 'プラン B で行く。月曜から始めよう。');
        a.show('cc2-ds-t0'); a.flash('cc2-ds-t0'); a.add('cc2-ds-dev', 'glow');
        a.set('cc2-ds-nt', 'トップダウン：決定は週 ' + DS_TOP[0] + '.');
      }, wait: 3200 },
      { line: dsAt('- 決定は見直せる'), say: '新しい事実が出てくると、Dev は計画を<b>調整</b>します。どちらのチームも ' + DS_WEEKS + ' 週間で完了します。結果は同じで、形が違うだけです。', run: function (a) {
        a.rm('cc2-ds-dev', 'glow');
        talk(a, 'cc2-ds-bd', '新しいデータが出た。プラン C に切り替えよう。');
        a.show('cc2-ds-t1'); a.flash('cc2-ds-t1');
        DS_REV.forEach(function (w, k) { a.later(300 + k * 300, function () { a.show('cc2-ds-r' + k); a.flash('cc2-ds-r' + k); }); });
        a.set('cc2-ds-nt', 'どちらも ' + DS_WEEKS + ' 週間で完了（例示）。');
      }, wait: 3600 },
      { line: dsAt('# スタイルが出会うとき', '- 合意志向は', '- トップダウンは', '- 決定が変わると'), say: '合同会議でスタイルがぶつかります。Dev は<b>今日</b>決めたいのに、Haru は<b>チームに確認</b>しなければなりません。お互いに相手を誤解します。', run: function (a) {
        talk(a, 'cc2-ds-bd', '今日決められますか？');
        a.later(500, function () { talk(a, 'cc2-ds-bh', 'まずチームに確認する必要があります。'); });
        a.later(1000, function () {
          talk(a, 'cc2-ds-td', '遅すぎる。なぜ決められないんだ？'); talk(a, 'cc2-ds-th', '強引すぎる。しかも計画をころころ変える。');
          mood(a, 'cc2-ds-haru', 'sad'); mood(a, 'cc2-ds-dev', 'sad');
        });
      }, wait: 4000 },
      { line: dsAt('# 決め方に合意する', '- 誰が決める？', '- いつまでに？', '- 書き留め'), say: '解決策：決める前に、<b>どう</b>決めるかを合意します。誰が決め、誰に相談し、いつまでに決め、後から変えられるのかを。', run: function (a) {
        a.hide('cc2-ds-bh cc2-ds-bd cc2-ds-th cc2-ds-td');
        mood(a, 'cc2-ds-haru', 'hap'); mood(a, 'cc2-ds-dev', 'hap');
        a.show('cc2-ds-ck');
        CHECK.forEach(function (c, k) { a.later(k * 300, function () { a.flash('cc2-ds-k' + k); }); });
      }, wait: 3800 },
      { line: dsAt('- どちらのスタイルにも', '- 多くのチームは'), say: 'どちらのスタイルにも優劣はなく、多くのチームはテーマごとに使い分けています。決める前に、<b>どう</b>決めるかを合意しましょう。', run: function (a) {
        a.show('cc2-ds-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Time & Scheduling ======================= */
  var tmCode = [
    '# 時間の 2 つのとらえ方',
    '直線型：一度に 1 つずつ、順番に',
    '柔軟型：多くのことを同時に、臨機応変に',
    '（Erin Meyer『The Culture Map』：スケジューリングのスケール）',
    '',
    '# 直線型の習慣',
    '- 計画を立て、計画どおりに進める',
    '- 時間どおりに始め、時間どおりに終える',
    '- 割り込みは邪魔に感じる',
    '',
    '# 柔軟型の習慣',
    '- 計画は目安。状況に応じて変える',
    '- 人と緊急の用件が優先',
    '- 複数のことを並行するのが普通',
    '',
    '# 10:00 の会議',
    '- 直線型：10:00 は 10:00 ちょうど',
    '- 柔軟型：10:00 ごろ。緊急の用件が先',
    '- アジェンダ：厳密な順番 vs ゆるやかなリスト',
    '',
    '# 「金曜日までに」',
    '- 直線型：確かな約束',
    '- 柔軟型：目標（動くこともある）',
    '- 確認：固定か、柔軟か？',
    '',
    '# チームで合意する',
    '- 「時間どおり」を定義する（例：2 分以内）',
    '- 締め切りを区別する：厳守か目安か',
    '- 遅れは当日ではなく早めに知らせる',
    '- バッファを持つ（想定外に備えて）',
    '',
    '# どちらにも強みがある',
    '- 直線型：予測しやすく、計画しやすい',
    '- 柔軟型：適応力があり、対応が速い'
  ];
  var tmAt = finder(tmCode, 'time-styles');
  /* a morning 9:00-13:00 (240 min): [label key, start, minutes, tone]. Rows must tile 0..240 with no gaps. */
  var TM_DAY = 240;
  var TM_LIN = [['A', 0, 90, 'blue'], ['B', 90, 90, 'blue'], ['C', 180, 60, 'blue']];
  var TM_FLX = [['A', 0, 40, 'green'], ['!', 40, 30, 'amber'], ['B', 70, 50, 'green'], ['A', 120, 40, 'green'], ['C', 160, 50, 'green'], ['B', 210, 30, 'green']];
  var tiles = function (row) { var t = 0; return row.every(function (b) { var ok = b[1] === t; t += b[2]; return ok; }) && t === TM_DAY; };
  /* the 10:00 meeting agenda, minutes */
  var TM_AG = [['状況報告', 10], ['リリース計画', 20], ['予算', 20], ['次のステップ', 10]];
  var TM_AG_SUM = TM_AG.reduce(function (s, r) { return s + r[1]; }, 0);
  var TM_LATE = 7;
  if (!tiles(TM_LIN) || !tiles(TM_FLX) || TM_AG_SUM !== 60) throw new Error('time-styles: data');
  var gantt = function (p, row) {
    return row.map(function (b, k) {
      return '<span class="cc2-blk ' + b[3] + ' hidden" id="' + p + k + '" style="left:' + (b[1] / TM_DAY * 100) + '%;width:' + (b[2] / TM_DAY * 100) + '%">' + b[0] + '</span>';
    }).join('');
  };
  var tmRow = function (a, p, n) { for (var k = 0; k < n; k++) (function (k) { a.later(k * 220, function () { a.show(p + k); a.flash(p + k); }); })(k); };
  var tmAg = function (a, k) { for (var j = 0; j < TM_AG.length; j++) { if (j === k) a.add('cc2-tm-a' + j, 'cc2-on'); else a.rm('cc2-tm-a' + j, 'cc2-on'); } };
  var tmClock = function (a, t, c) { a.set('cc2-tm-clk-t', t); tone(a, 'cc2-tm-clk', c); };
  var mm = function (n) { return (n < 10 ? '0' : '') + n; };
  var AGREE = ['「時間どおり」= 2 分以内', '締め切りは厳守か目安かを明示', '遅れは早めに知らせる', 'バッファを持つ'];
  S.push({
    level: 'mid', id: 'time-styles', title: '時間とスケジュール', pillar: '時間', file: 'time-styles.md',
    tag: '<b>直線型</b>の時間：一度に 1 つずつ、予定どおりに。<b>柔軟型</b>の時間：状況に応じて変える。「10:00」や「金曜日」といった同じ言葉でも、意味が違うことがあります。',
    code: tmCode.join('\n'),
    html:
      I('cc2-tm-clk', 170, 56, '<span class="cc2-clk"></span><b id="cc2-tm-clk-t">09:58</b>', { w: 120, cls: 'cc2-clock gray hidden' }) +
      fig('cc2-tm-mia', 60, 250, 'Mia', '直線型の習慣', 'blue hidden') +
      fig('cc2-tm-kir', 330, 250, 'Kiran', '柔軟型の習慣', 'green hidden') +
      I('cc2-tm-tl', 20, 112, '', { w: 200, cls: 'cc2-bub cc2-th blue hidden' }) +
      I('cc2-tm-tr', 236, 112, '', { w: 216, cls: 'cc2-bub cc2-th green hidden' }) +
      bub('cc2-tm-bl', 20, 178, 200, 'bl', 'blue') +
      bub('cc2-tm-br', 236, 178, 200, 'br', 'green') +
      I('cc2-tm-tag', 150, 300, '', { w: 160, cls: 'cc2-evt gray hidden' }) +
      I('cc2-tm-gt', 490, 46, '<div class="hd">ある朝、2 つのスタイル</div>' +
        '<div class="cc2-row"><b class="blue">直線型</b><div class="cc2-lane">' + gantt('cc2-tm-l', TM_LIN) + '</div></div>' +
        '<div class="cc2-row"><b class="green">柔軟型</b><div class="cc2-lane">' + gantt('cc2-tm-f', TM_FLX) + '</div></div>' +
        '<div class="cc2-axis"><span>9:00</span><span>11:00</span><span>13:00</span></div>',
        { w: 290, cls: 'card gray hidden' }) +
      I('cc2-tm-ag', 490, 222, '<div class="hd">10:00 の会議 · アジェンダ</div>' + TM_AG.map(function (r, k) {
        return '<div class="cc2-ag" id="cc2-tm-a' + k + '"><i>' + (k + 1) + '</i><span>' + r[0] + '</span><b>' + r[1] + ' 分</b></div>';
      }).join('') + '<div class="cc2-ag cc2-tot"><i></i><span>合計</span><b>' + TM_AG_SUM + ' 分</b></div>', { w: 290, cls: 'card blue hidden' }) +
      I('cc2-tm-ok', 490, 222, '<div class="hd">チームの時間の取り決め</div>' + AGREE.map(function (c, k) {
        return '<div class="cc2-ck green" id="cc2-tm-k' + k + '"><i>✓</i>' + c + '</div>';
      }).join(''), { w: 290, cls: 'card green hidden' }) +
      I('cc2-tm-str', 20, 160, '<span class="chip blue">直線型：予測しやすい</span> <span class="chip green">柔軟型：適応しやすい</span>', { w: 440, cls: 'hidden', style: 'text-align:center;' }) +
      moral('cc2-tm-moral', 'チームにとって「時間どおり」と「金曜日までに」が何を意味するかを言葉にする'),
    steps: [
      { line: tmAt('直線型：一度に 1 つ', '柔軟型：多くのこと', '（Erin Meyer'), say: '時間のとらえ方は 2 つあります。<b>直線型</b>（一度に 1 つずつ、順番に）と<b>柔軟型</b>（多くのことを同時に、臨機応変に）です。', run: function (a) {
        a.show('cc2-tm-mia cc2-tm-kir cc2-tm-gt');
      }, wait: 3000 },
      { line: tmAt('- 計画を立て、', '- 時間どおりに始め、時間どおりに終える', '- 割り込みは'), say: 'Mia は<b>直線的</b>に働きます。タスク A、次に B、次に C と、それぞれの時間枠で進めます。割り込みは問題に感じられます。', run: function (a) {
        tmRow(a, 'cc2-tm-l', TM_LIN.length); mood(a, 'cc2-tm-mia', 'hap');
        talk(a, 'cc2-tm-bl', 'A、次に B、次に C。13:00 までに完了。');
      }, wait: 3200 },
      { line: tmAt('- 計画は目安', '- 人と緊急の', '- 複数のこと'), say: 'Kiran は<b>柔軟</b>に働きます。9:40 にクライアントから電話があり、Kiran はまずその対応をしてから、タスクを行き来します。それでも 3 つとも終わります。', run: function (a) {
        a.hide('cc2-tm-bl'); tmRow(a, 'cc2-tm-f', TM_FLX.length); mood(a, 'cc2-tm-kir', 'hap');
        talk(a, 'cc2-tm-br', 'クライアントが先！ それから A、B、C に戻る。');
      }, wait: 3400 },
      { line: tmAt('# 10:00 の会議', '- 直線型：10:00 は'), say: '10:00 の会議。Mia は 09:58 に <b>' + TM_AG_SUM + '分</b>のアジェンダを持って参加します。Kiran はまだクライアント対応中です。', run: function (a) {
        a.hide('cc2-tm-br'); mood(a, 'cc2-tm-kir', null); mood(a, 'cc2-tm-mia', null);
        a.show('cc2-tm-clk cc2-tm-ag'); tmClock(a, '09:58', 'blue'); tmAg(a, -1);
        a.add('cc2-tm-kir', 'cc2-away');
        a.later(700, function () { tmClock(a, '10:' + mm(TM_LATE - 2), 'amber'); talk(a, 'cc2-tm-tl', '10:00 を過ぎた。Kiran はどこ？'); mood(a, 'cc2-tm-mia', 'sad'); });
      }, wait: 3600 },
      { line: tmAt('- 柔軟型：10:00 ごろ'), say: 'Kiran は 10:' + mm(TM_LATE) + 'に参加します。「クライアントに呼ばれていて」。Kiran にとってはそれが<b>正しい優先順位</b>でしたが、Mia には<b>失礼</b>に感じられます。', run: function (a) {
        a.rm('cc2-tm-kir', 'cc2-away'); tmClock(a, '10:' + mm(TM_LATE), 'red');
        talk(a, 'cc2-tm-br', 'ごめんなさい！ クライアントに呼ばれていて。');
        a.later(600, function () { talk(a, 'cc2-tm-tr', 'クライアントを助けるほうが大事だった。'); });
      }, wait: 3600 },
      { line: tmAt('- アジェンダ：厳密な順番'), say: 'Mia が項目 1 を進めている最中に、Kiran は<b>予算</b>（項目 3）の話に飛びます。Mia にとってアジェンダは順番であり、Kiran にとってはゆるやかなリストです。', run: function (a) {
        a.hide('cc2-tm-tl cc2-tm-tr'); tmClock(a, '10:12', 'gray');
        tmAg(a, 0);
        a.later(500, function () { talk(a, 'cc2-tm-br', '予算について手短に…'); tmAg(a, 2); a.flash('cc2-tm-a2', 'shake'); });
        a.later(900, function () { talk(a, 'cc2-tm-bl', 'まだ項目 1 の途中です。'); });
      }, wait: 3600 },
      { line: tmAt('# 「金曜日までに」', '- 直線型：確かな', '- 柔軟型：目標', '- 確認：固定か'), say: '「<b>金曜日までに</b>送ってもらえますか？」「もちろん！」Mia は<b>約束</b>と受け取り、Kiran は<b>目標</b>のつもりです。固定か柔軟かを確認しましょう。', run: function (a) {
        a.hide('cc2-tm-clk'); tmAg(a, -1); mood(a, 'cc2-tm-mia', null);
        talk(a, 'cc2-tm-bl', '金曜日までに送ってもらえますか？');
        a.later(500, function () { talk(a, 'cc2-tm-br', 'もちろん！'); });
        a.later(900, function () { talk(a, 'cc2-tm-tl', '金曜日 = 約束。'); talk(a, 'cc2-tm-tr', '金曜日 = 目標。'); });
        a.later(1200, function () { a.show('cc2-tm-tag'); a.text('cc2-tm-tag', '<span class="cc2-tag">固定か、柔軟か？</span>'); tone(a, 'cc2-tm-tag', 'amber'); a.flash('cc2-tm-tag'); });
      }, wait: 3800 },
      { line: tmAt('# チームで合意する', '- 「時間どおり」を定義する', '- 締め切りを区別する', '- 遅れは', '- バッファを持つ'), say: '解決策は短い<b>チームの取り決め</b>です。「時間どおり」の意味、どの締め切りが厳守か、そして遅れを早めに知らせること。', run: function (a) {
        a.hide('cc2-tm-bl cc2-tm-br cc2-tm-tl cc2-tm-tr cc2-tm-tag cc2-tm-ag'); a.show('cc2-tm-ok');
        mood(a, 'cc2-tm-mia', 'hap'); mood(a, 'cc2-tm-kir', 'hap');
        AGREE.forEach(function (c, k) { a.later(k * 300, function () { a.flash('cc2-tm-k' + k); }); });
      }, wait: 3800 },
      { line: tmAt('# どちらにも強みがある', '- 直線型：予測しやすく', '- 柔軟型：適応力があり'), say: 'どちらにも強みがあります。直線型は<b>予測しやすく</b>、柔軟型は<b>適応しやすい</b>のです。自分たちの時間に関する言葉が何を意味するかを言葉にしましょう。', run: function (a) {
        a.show('cc2-tm-str cc2-tm-moral');
      }, wait: 3600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'trust-styles': {
      facts: [
        ['認知的信頼', '相手のスキルと信頼性に対する確信：「頭から」'],
        ['情緒的信頼', '相手との親しさと思いやり：「心から」'],
        ['信頼のスケール', 'Erin Meyer の『The Culture Map（異文化理解力）』は、文化をタスクベースから関係ベースまでの軸に位置づけます。例：米国やデンマークはタスクベース寄り、インド、中国、ブラジルは関係ベース寄りのことが多い'],
        ['桃とココナッツ', 'よく使われるたとえ：すぐに友好的だが親しくなるには時間がかかる文化（桃）と、最初は控えめだが一度打ち解けると温かい文化（ココナッツ）がある'],
        ['仕事での混ざり合い', '関係ベースの環境では、仕事上の信頼と個人的な信頼を切り離しにくいことが多い']
      ],
      pitfalls: [
        '関係ベースの相手との雑談を「時間の節約」のためにすべて省くこと。',
        'タスクベースの同僚の率直さやあっさりした別れ際を、関心のなさと受け取ること。',
        '夕食 1 回で十分だと考えること。情緒的信頼は繰り返しの接触で育つ。',
        '国の平均で 1 人の人を判断すること。個人差は大きい。'
      ],
      uses: [
        '新しいオフショアチームや顧客チームとのプロジェクト立ち上げ。',
        '現地訪問の計画：会議だけでなく食事の時間も確保する。',
        'リモートチーム：短く定期的な「議題なし」のコーヒー通話。',
        'ミスの後の信頼回復：素早く直し（頭）、率直に話す（心）。'
      ],
      interview: [
        { q: 'あなたはタスクベースで、関係ベースの相手と仕事を始めます。何を変えますか？', a: '確実な成果は出し続けつつ、関係づくりに時間を投資します。通話は個人的な話から始め、自分のことも少し話し、食事の誘いには応じ、初回の打ち合わせを急がないようにします。' },
        { q: '関係ベースの信頼が問題に強いのはなぜですか？', a: '直近の成果だけでなく、相手を知り大切に思うことに基づいているため、1 度の納期遅れで消えることはありません。同じ理由で、築くのに時間がかかります。' }
      ]
    },
    'decision-styles': {
      facts: [
        ['決断のスケール', 'Erin Meyer による合意志向からトップダウンまでの軸。例：日本やスウェーデンは合意志向、インドや中国はトップダウン、米国はその中間のことが多い'],
        ['根回し（nemawashi）', '「根回し（preparing the roots）」：正式な会議の前に、1 対 1 で静かに話して合意を作ること'],
        ['稟議（ringi）', '回覧されて承認印（ハンコ）を集める書面の提案。通常、最後は上位者で終わる'],
        ['大文字の D / 小文字の d', '合意志向の決定は遅いが固い（大文字の D）。トップダウンの決定は速く、変更されうる（小文字の d）'],
        ['隠れた混在', '多くのトップダウン文化でも非公式な相談は行われ、多くの合意志向の文化にも明確な最終承認者がいる']
      ],
      pitfalls: [
        '合意志向のチームに「この会議で決めてしまおう」と迫ること。',
        'トップダウンの上司の決定は永久に最終だと思い込み、変わったときに裏切られたと感じること。',
        '沈黙や「確認します」を同意と受け取ること。',
        '上司が 1 人で決めるものと考えているチームで、全員の承認を待つこと。'
      ],
      uses: [
        '本社と海外チームの共同プロジェクト。',
        'プロジェクト立ち上げ時に RACI や決定ログを作成する。',
        'スケジュール計画：相談が当たり前の場合は、その時間を加える。',
        '準備できるよう提案を早めに送る（メールでの根回し）。'
      ],
      interview: [
        { q: '相手チームが「社内で確認が必要です」と言い続けます。どうしますか？', a: 'それを相手のプロセスとして受け入れます。誰が関わり、いつまでに決定する見込みかを尋ね、資料を早めに送り、1 対 1 で質問に答えると申し出ます。それに合わせてスケジュールを組みます。' },
        { q: '混成チームで意思決定スタイルの衝突を避けるには？', a: '決定プロセスを最初に合意します。誰が決め、誰に相談し、期限はいつか、決定を見直せるのか。それを書面にして共有します。' }
      ]
    },
    'time-styles': {
      facts: [
        ['スケジューリングのスケール', 'Erin Meyer による直線型の時間から柔軟型の時間までの軸。例：ドイツ、スイス、日本は直線型、インド、ブラジル、ナイジェリアは柔軟型のことが多い'],
        ['モノクロニック / ポリクロニック', 'Edward T. Hall による、一度に 1 つのことをするか、多くのことを同時にするかを表す古い用語'],
        ['直線型の強み', '予測しやすい計画、確実な会議、多くの人の間で調整しやすい'],
        ['柔軟型の強み', '変化への素早い対応。人と緊急の用件を最優先できる'],
        ['状況による違い', '同じ人でも、仕事では直線型で家庭では柔軟型だったり、顧客には厳格で社内ではゆるやかだったりする']
      ],
      pitfalls: [
        '「金曜日までに」が誰にとっても同じ意味だと思い込むこと。',
        '何があったのか尋ねずに、遅刻を無礼と受け取ること。',
        'アジェンダに固執しすぎて、緊急の問題に時間を割けないこと。',
        '柔軟型の相手に依存する計画にバッファを設けないこと。'
      ],
      uses: [
        '多国籍チームの会議ルールづくり。',
        'プロジェクト計画：厳守の締め切りと目標を区別する。',
        '状況報告：遅れの兆しを早めに知らせてもらう。',
        '厳格なスケジュールを守る相手と臨機応変に動く相手が混在する顧客案件。'
      ],
      interview: [
        { q: 'チームメイトがよく会議に 5〜10 分遅れて参加します。どうしますか？', a: '個別に、責めずに何が妨げになっているかを尋ね、この会議でなぜ時間厳守が大切かを説明し、チームのルール（例：2 分以内に参加する、遅れる場合はメッセージを送る）を合意します。' },
        { q: '文化を越えて締め切りを明確にするには？', a: '日付とタイムゾーンを伝え、厳守か目標か、その理由も伝えます。そして、リスクがあれば当日ではなく早めに知らせてもらうよう頼みます。' }
      ]
    }
  });
})();
