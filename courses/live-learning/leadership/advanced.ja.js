/* Leadership & Strategy track — Advanced lessons (level 'adv'): leading change (Kotter's 8 steps),
 * strategy basics (where to play, how to win), influence & organisational politics.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); each step highlights the
 * note line(s) it illustrates (0-indexed, looked up by text with `at`, which throws if a line is missing).
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest), so a
 * deep link or fast-forward lands on the same picture as live playback.
 * People are simple schematic SVG figures; all names and companies are fictional.
 * CSS: advanced.css (every class and id prefixed ld3-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };

  /* at('text a', 'text b') -> index (or array of indexes) of the first note line containing each text */
  var finder = function (lines, name) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error('leadership ' + name + ': note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };

  /* show exactly the ids in `on` (space separated) among the toggleable ids `all` */
  var paint = function (a, all, on) {
    var keep = {};
    on.split(/\s+/).filter(Boolean).forEach(function (k) { keep[k] = 1; });
    var off = all.filter(function (k) { return !keep[k]; });
    if (off.length) a.hide(off);
    if (on.trim()) a.show(on.trim());
  };
  var cls = function (a, list, c, on) { list.forEach(function (id, k) { if (on(k)) a.add(id, c); else a.rm(id, c); }); };

  /* ---- a person: head, body, eyes, three mouths (ok / happy / sad), optional tie for managers ---- */
  var FIG = '<svg class="ld3-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="ld3-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<path class="ld3-tie" d="M32 40 L28.5 46 L32 58 L35.5 46 Z"/>' +
    '<circle class="ld3-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="ld3-eye" cx="27" cy="18.5" r="1.8"/><circle class="ld3-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="ld3-mo ld3-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="ld3-mo ld3-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="ld3-mo ld3-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  /* small figure (44 px) for charts */
  var fig = function (id, x, y, name, role, c) {
    return I(id, x, y, FIG + '<b>' + name + '</b>' + (role ? '<small>' + role + '</small>' : ''), { w: 44, cls: 'ld3-fig ' + (c || 'gray') + ' hidden' });
  };
  var mood = function (a, id, m) { a.rm(id, 'ld3-hap ld3-sad'); if (m) a.add(id, 'ld3-' + m); };
  /* a tiny team member icon */
  var MINI = '<svg viewBox="0 0 20 24" aria-hidden="true"><circle cx="10" cy="6.5" r="5"/><path d="M1.5 24 C1.5 16 5 13 10 13 C15 13 18.5 16 18.5 24 Z"/></svg>';

  var S = [];

  /* ======================= 1. Leading change (Kotter) ======================= */
  var lcCode = [
    '# Kotter の変革の 8 ステップ',
    '1. 生み出す：危機意識',
    '2. 育てる：変革を導く推進チーム',
    '3. 描く：戦略的なビジョン',
    '4. 募る：自ら動く有志の仲間',
    '5. 取り除く：行動を妨げる障壁',
    '6. 挙げる：短期的な成果',
    '7. 維持する：変革の勢い',
    '8. 定着させる：変革を組織に根づかせる',
    '',
    '# 変革がよく失敗する理由',
    '- 危機意識がない：「今のままで十分」',
    '- 変革を告知するだけで、説明しない',
    '- 勝利宣言が早すぎる',
    '',
    '# 人が動く速さはそれぞれ違う',
    '- アーリーアダプター、中間の多数派、懐疑派',
    '- 抵抗に耳を傾ける：そこには情報があることが多い',
    '',
    '# コツ',
    '- 仕事の大半は、ローンチ前のステップ 1–4 にある'
  ];
  var lcAt = finder(lcCode, 'leading-change');
  /* the 8 stairs: [short name, tone] — blue: create the climate, green: engage & enable, purple: sustain */
  var LC_ST = [
    ['危機意識', 'blue'], ['推進チーム', 'blue'], ['ビジョン', 'blue'],
    ['有志の仲間', 'green'], ['障壁の除去', 'green'], ['短期的な成果', 'green'],
    ['勢いの維持', 'purple'], ['定着させる', 'purple']
  ];
  var LC_TEAM = 20;
  /* people on board after each of the 10 steps (fixed data) */
  var LC_ON = [1, 2, 4, 6, 9, 12, 15, 18, 19, 19];
  var LC_PILOT = { before: 3.0, after: 1.2, rival: 1.0 };
  (function () {
    for (var k = 1; k < LC_ON.length; k++) if (LC_ON[k] < LC_ON[k - 1]) throw new Error('leading-change: adoption data');
    if (LC_ON[LC_ON.length - 1] > LC_TEAM || LC_ST.length !== 8) throw new Error('leading-change: team data');
    if (!(LC_PILOT.after < LC_PILOT.before && LC_PILOT.rival < LC_PILOT.before)) throw new Error('leading-change: pilot data');
  })();
  var LC_STAIRS = ids('c1-s', 8);
  var LC_ALL = ['c1-strip', 'c1-side', 'c1-team', 'c1-cnt', 'c1-leg', 'c1-bub', 'c1-moral'].concat(LC_STAIRS);
  var LC_BASE = 'c1-strip c1-side c1-team c1-cnt c1-leg ' + LC_STAIRS.join(' ');
  /* stair state: k < now done, k === now current */
  var lcStairs = function (a, now) {
    cls(a, LC_STAIRS, 'ld3-done', function (k) { return k < now; });
    cls(a, LC_STAIRS, 'ld3-now', function (k) { return k === now; });
  };
  var lcTeam = function (a, step) {
    var on = LC_ON[step];
    range(LC_TEAM).forEach(function (k) {
      var id = 'c1-p' + k;
      a.rm(id, 'ld3-on ld3-core ld3-doubt');
      if (k < on) a.add(id, 'ld3-on');
      if (step >= 2 && k < 4) a.add(id, 'ld3-core');
      if (step === 9 && k === LC_TEAM - 1) a.add(id, 'ld3-doubt');
    });
    a.text('c1-cnt', '<b>' + on + '</b> / ' + LC_TEAM + ' 人が賛同');
    tone(a, 'c1-cnt', on >= 18 ? 'green' : on >= 9 ? 'amber' : 'gray');
  };
  var lcSide = function (a, hd, body) { a.text('c1-side', '<div class="hd">' + hd + '</div>' + body); };
  var li = function (t, c) { return '<div class="ld3-li' + (c ? ' ' + c : '') + '">' + t + '</div>'; };
  var lcStep = function (now, hd, body) {
    return function (a) {
      lcStairs(a, now); lcSide(a, hd, body); lcTeam(a, now + 1);
      paint(a, LC_ALL, LC_BASE);
    };
  };
  S.push({
    level: 'adv', id: 'leading-change', title: '変革をリードする（Kotter の 8 ステップ）', pillar: '変化', file: 'leading-change.md',
    tag: '大きな変革が失敗する原因は、計画ではなく<b>人</b>であることがほとんどです。Kotter の 8 ステップは、人を巻き込みながら進める方法です。',
    code: lcCode.join('\n'),
    html: I('c1-strip', 20, 14, '<b>ShopCo サポート部門</b> · 20 人が共有メールからチケットシステムへ移行', { w: 600, cls: 'ld3-strip hidden' }) +
      LC_ST.map(function (s, k) {
        return I('c1-s' + k, 20 + k * 24, 356 - k * 40, '<b>' + (k + 1) + '</b><span>' + s[0] + '</span>', { w: 214, h: 34, cls: 'ld3-stair ' + s[1] + ' hidden' });
      }).join('') +
      I('c1-leg', 262, 356, '<span class="blue">● 土台づくり</span><span class="green">● 巻き込み</span><span class="purple">● 定着</span>', { w: 160, cls: 'ld3-leg hidden' }) +
      I('c1-side', 446, 62, '', { w: 334, cls: 'card gray ld3-side hidden' }) +
      I('c1-team', 446, 262, range(LC_TEAM).map(function (k) { return '<i id="c1-p' + k + '" class="ld3-mini">' + MINI + '</i>'; }).join(''), { w: 334, cls: 'ld3-team hidden' }) +
      I('c1-cnt', 516, 348, '', { w: 194, cls: 'ld3-tag gray hidden' }) +
      I('c1-bub', 446, 340, '<b>懐疑派：</b>「複雑な案件はどうするの？ メモが必要です。」', { w: 334, cls: 'ld3-bub ld3-up amber hidden' }) +
      moral('c1-moral', 'まず危機意識、次に早い成果、そして仕事のやり方に根づかせる'),
    steps: [
      { line: lcAt('# Kotter', '- 仕事の大半'), say: 'Maya は 20 人のサポートチームを率いています。顧客の待ち時間が長すぎます。新しいチケットシステムを入れたいのですが、ツールだけでは何も変わりません。変えるのは人です。', run: function (a) {
        lcStairs(a, -1); lcTeam(a, 0);
        lcSide(a, '現状', li('顧客は返信まで <b>' + LC_PILOT.before.toFixed(1) + ' 日</b>待っています。') + li('Maya は共有のチケットキューを 1 つにしたいと考えている。') + li('Kotter：8 ステップを、おおよそ順番に。'));
        paint(a, LC_ALL, LC_BASE);
      }, wait: 3800 },
      { line: lcAt('1. 生み出す'), say: '<b>ステップ 1 · 危機意識。</b>パニックではなく、正直な事実を共有します。現状維持のほうが変わるよりも危険である理由を示します。', run: lcStep(0, '1 · 危機意識を生み出す',
        li('自社の返信時間：<b>' + LC_PILOT.before.toFixed(1) + ' 日</b>、競合：<b>' + LC_PILOT.rival.toFixed(1) + ' 日</b>。') + li('今月、主要顧客 2 社から苦情があった。') + li('データと顧客の生の声を見せる。')), wait: 3800 },
      { line: lcAt('2. 育てる'), say: '<b>ステップ 2 · 推進チーム。</b>権限、スキル、信頼を備えた少人数のグループです。尊敬されているベテラン担当者も加えます。', run: lcStep(1, '2 · 推進チーム',
        li('Maya（リーダー）+ 信頼されているベテラン担当者の Ken') + li('IT 部門の Sara · チームリード 1 名') + li('組み合わせ：<b>権限</b>、<b>専門性</b>、<b>信頼性</b>')), wait: 3800 },
      { line: lcAt('3. 描く'), say: '<b>ステップ 3 · ビジョン。</b>1 分で言えるほど短い、未来の姿を描きます。', run: lcStep(2, '3 · ビジョン',
        '<div class="ld3-quote">「すべての顧客に、1 日以内にきちんとした回答を届ける」</div>' + li('明確で短く、繰り返しやすい') + li('どのツールかだけでなく、<b>なぜ</b>かを語る')), wait: 3800 },
      { line: lcAt('4. 募る'), say: '<b>ステップ 4 · 有志の仲間。</b>何度も説明し、質問を歓迎し、推進役（チャンピオン）として自ら手を挙げてもらいます。', run: lcStep(3, '4 · 有志の仲間',
        li('チームミーティング + オープンな Q&amp;A、その後 1:1 でも繰り返す') + li('6 人のチャンピオンが最初に試すことを志願') + li('必要だと感じる 10 倍は伝える')), wait: 3800 },
      { line: lcAt('5. 取り除く'), say: '<b>ステップ 5 · 障壁。</b>新しいやり方を難しくしているもの（ルール、時間、スキル）を取り除きます。', run: lcStep(4, '5 · 障壁を取り除く',
        li('旧ルール：すべての返信をリーダーが承認 → 簡単なチケットでは廃止', 'ld3-x') + li('研修時間を勤務シフトに組み込む') + li('Ken が現場で質問に答える')), wait: 3800 },
      { line: lcAt('6. 挙げる'), say: '<b>ステップ 6 · 早い成果。</b>数週間で、目に見える正直な成果を出します。そして、それを支えた人たちをたたえます。', run: lcStep(5, '6 · 短期的な成果',
        '<div class="ld3-bars"><span>導入前</span><i style="width:' + Math.round(LC_PILOT.before / 3 * 180) + 'px" class="red"></i><b>' + LC_PILOT.before.toFixed(1) + ' d</b>' +
        '<span>パイロット</span><i style="width:' + Math.round(LC_PILOT.after / 3 * 180) + 'px" class="green"></i><b>' + LC_PILOT.after.toFixed(1) + ' d</b></div>' +
        li('4 週間後のパイロットグループの返信時間') + li('チャンピオンに名前を挙げて感謝する')), wait: 3800 },
      { line: lcAt('7. 維持する', '- 勝利宣言'), say: '<b>ステップ 7 · 続ける。</b>早すぎる勝利宣言はしません。得た信頼を使って、次の課題を解決します。', run: lcStep(6, '7 · 勢いを維持する',
        li('チーム全体に展開する') + li('次：引き継ぎ、レポート、セルフサービス') + li('✗ パイロット後に「完了！」→ 古い習慣が戻る', 'ld3-x')), wait: 3800 },
      { line: lcAt('8. 定着させる'), say: '<b>ステップ 8 · 定着させる。</b>採用、オンボーディング、指標、昇進に組み込み、「ここでの仕事のやり方」にします。', run: lcStep(7, '8 · 定着させる',
        li('新入社員は 1 週目にツールを学ぶ') + li('毎月のレビューで必ず返信時間を確認') + li('チャンピオンがチームリードになる')), wait: 3800 },
      { line: lcAt('- アーリーアダプター', '- 抵抗に耳を傾ける'), say: '懐疑的な人が 1 人残っています。さらに押すのではなく、<b>耳を傾けます</b>。複雑な案件への懸念が、システムを良くします。', run: function (a) {
        lcStairs(a, 8); lcTeam(a, 9);
        lcSide(a, '抵抗は情報である', li('人によって受け入れる速さは違う') + li('質問する：「どうなれば、あなたにとってうまくいきますか？」') + li('改善：複雑なチケット用のメモ欄'));
        paint(a, LC_ALL, LC_BASE.replace(' c1-cnt c1-leg', '') + ' c1-bub c1-moral');
      }, wait: 4400 }
    ]
  });

  /* ======================= 2. Strategy basics ======================= */
  var sbCode = [
    '# 戦略 = 選択であり、願望リストではない',
    '戦略とは、勝つための選択の集まり',
    '目標（「20% 成長」）は戦略ではない',
    '',
    '# Playing to Win（Lafley & Martin）',
    '1. 勝利の志 · 勝つとはどういうことか？',
    '2. どこで戦うか · 顧客、地域、チャネル',
    '3. どう勝つか · 顧客が私たちを選ぶ理由',
    '4. 能力 · 私たちが卓越すべきこと',
    '5. マネジメントシステム · 指標と定例の仕組み',
    '',
    '# Rumelt の「良い戦略の核（カーネル）」',
    '- 診断 · 本当は何が起きているのか？',
    '- 基本方針 · 全体としての取り組み方',
    '- 一貫した行動 · 互いにかみ合う施策',
    '',
    '# 戦略をテストする',
    '- ノーと言う：何を「やらない」のか？',
    '- 反対も理にかなうか？ それなら本当の選択である'
  ];
  var sbAt = finder(sbCode, 'strategy-basics');
  var SB_CAS = [
    ['勝利の志', '勝つとは何か'],
    ['どこで戦うか', 'どの顧客か'],
    ['どう勝つか', '選ばれる理由'],
    ['能力', '何に秀でるべきか'],
    ['マネジメントシステム', '指標と定例の仕組み']
  ];
  /* candidate segments: [name, market size 1-5, our fit 1-5] — score = size × fit */
  var SB_SEG = [
    ['フリーランス', 4, 3], ['小規模店舗', 4, 5], ['カフェ・飲食店', 3, 5],
    ['中堅企業', 5, 1], ['海外市場', 4, 2], ['非営利団体', 2, 3]
  ];
  var sbScore = SB_SEG.map(function (s) { return s[1] * s[2]; });
  var SB_PLAY = [1, 2];   /* the two segments we choose */
  (function () {
    var top = sbScore.map(function (v, k) { return [v, k]; }).sort(function (x, y) { return y[0] - x[0]; });
    if (top[0][1] !== SB_PLAY[0] || top[1][1] !== SB_PLAY[1] || top[1][0] <= top[2][0]) throw new Error('strategy-basics: segment data');
  })();
  /* positioning map: [name, price 0-10, ease of setup 0-10] */
  var SB_RIV = [['BigBooks', 8, 3], ['CheapCalc', 2, 2], ['ProLedger', 7, 7]];
  var SB_US = ['LedgerLite', 3, 9];
  (function () {
    SB_RIV.forEach(function (r) { if (r[1] < 5 && r[2] > 5) throw new Error('strategy-basics: map data'); });
    if (!(SB_US[1] < 5 && SB_US[2] > 5)) throw new Error('strategy-basics: map data');
  })();
  var MAP = { x: 300, y: 70, w: 450, h: 262 };
  var mx = function (p) { return Math.round(MAP.x + 20 + p / 10 * (MAP.w - 40)); };
  var my = function (e) { return Math.round(MAP.y + MAP.h - 24 - e / 10 * (MAP.h - 48)); };
  var SB_CASID = ids('c2-c', 5), SB_SEGID = ids('c2-g', 6);
  var SB_ALL = ['c2-strip', 'c2-goal', 'c2-bad', 'c2-good', 'c2-asp', 'c2-wtp', 'c2-map', 'c2-us', 'c2-htw', 'c2-cap', 'c2-sys',
    'c2-k0', 'c2-k1', 'c2-k2', 'c2-test', 'c2-moral'].concat(SB_CASID, SB_SEGID, ids('c2-r', SB_RIV.length));
  var SB_CAS_ON = SB_CASID.join(' ');
  var sbCas = function (a, now) {
    cls(a, SB_CASID, 'ld3-done', function (k) { return k < now; });
    cls(a, SB_CASID, 'ld3-now', function (k) { return k === now; });
    a.rm('c2-a0 c2-a1', 'drawn');
  };
  var sbSegs = function (a, chosen) {
    SB_SEGID.forEach(function (id, k) {
      var pick = SB_PLAY.indexOf(k) !== -1;
      a.rm(id, 'ld3-pick ld3-no');
      if (chosen) a.add(id, pick ? 'ld3-pick' : 'ld3-no');
    });
  };
  var card = function (id, x, y, w, c, html) { return I(id, x, y, html, { w: w, cls: 'card ' + c + ' ld3-side hidden' }); };
  S.push({
    level: 'adv', id: 'strategy-basics', title: '戦略の基本：どこで戦い、どう勝つか', pillar: '戦略', file: 'strategy.md',
    tag: '戦略とは<b>選択</b>の集まりです。どこで戦うか、どう勝つか、そして何をやらないかを決めます。',
    code: sbCode.join('\n'),
    html: svg(wire('c2-a0', 'M 530 150 L 530 168', {}) + wire('c2-a1', 'M 530 254 L 530 272', {})) +
      I('c2-strip', 20, 14, '<b>LedgerLite</b> · より大きな競合 3 社を持つシンプルな会計アプリ', { w: 600, cls: 'ld3-strip hidden' }) +
      SB_CAS.map(function (c, k) {
        return I('c2-c' + k, 20, 62 + k * 62, '<b>' + (k + 1) + '</b><span>' + c[0] + '<small>' + c[1] + '</small></span>', { w: 240, h: 52, cls: 'ld3-cas purple hidden' });
      }).join('') +
      /* step 1: a goal is not a strategy */
      I('c2-goal', 300, 90, '<small>来年の計画</small><b>目標：売上 20% 増</b>', { w: 440, cls: 'ld3-big gray hidden' }) +
      I('c2-bad', 300, 196, '✗ まだ選択がない → 戦略ではなく願望', { w: 440, cls: 'ld3-tag red hidden' }) +
      I('c2-good', 300, 246, '✓ 戦略 = 勝てる可能性を高める選択', { w: 440, cls: 'ld3-tag green hidden' }) +
      card('c2-asp', 300, 90, 450, 'purple', '<div class="hd">1 · 勝利の志</div><div class="ld3-quote">「地域の小さな個人商店にとって、第一候補の会計アプリになる」</div>' +
        li('選択の指針になるほど具体的') + li('勝利 = 単なる「成長」ではなく、顧客が私たちを選ぶこと')) +
      SB_SEG.map(function (s, k) {
        var c = k % 3, r = Math.floor(k / 3);
        return I('c2-g' + k, 290 + c * 164, 68 + r * 112, '<b>' + s[0] + '</b><small>規模 ' + s[1] + ' × 適合度 ' + s[2] + ' = <em>' + sbScore[k] + '</em></small>' +
          '<i class="ld3-sbar"><i style="width:' + Math.round(sbScore[k] / 25 * 100) + '%"></i></i><span class="ld3-stamp">参入</span><span class="ld3-stamp ld3-nost">今は見送り</span>', { w: 152, h: 98, cls: 'ld3-seg hidden' });
      }).join('') +
      I('c2-wtp', 290, 300, 'どこで戦うか：小規模店舗 + カフェ。残りに<b>ノー</b>と言うことで集中できる。', { w: 480, cls: 'ld3-tag green hidden' }) +
      /* step 5: positioning map */
      I('c2-map', MAP.x, MAP.y, '<span class="ld3-ax ld3-axx">価格：低 → 高</span><span class="ld3-ax ld3-axy">導入のしやすさ ↑</span><i class="ld3-gap"></i>', { w: MAP.w, h: MAP.h, cls: 'ld3-map hidden' }) +
      SB_RIV.map(function (r, k) { return I('c2-r' + k, mx(r[1]) - 50, my(r[2]) - 12, r[0], { w: 100, cls: 'ld3-dot gray hidden' }); }).join('') +
      I('c2-us', mx(SB_US[1]) - 56, my(SB_US[2]) - 12, SB_US[0], { w: 112, cls: 'ld3-dot green ld3-us hidden' }) +
      I('c2-htw', 300, 360, 'どう勝つか：店舗にとって最も簡単で手頃な選択肢になる', { w: 450, cls: 'ld3-tag green hidden' }) +
      card('c2-cap', 300, 80, 450, 'blue', '<div class="hd">4 · 卓越すべき能力</div>' +
        li('<b>10 分で導入</b> · ガイド付きで、会計士は不要') + li('<b>店舗向け</b> · レジと銀行からデータを取り込める') + li('<b>親身なサポート</b> · 実際の人が、地域の言語で対応') +
        li('✗ 不要：従業員 500 人規模の給与計算、多国間の税務', 'ld3-x')) +
      card('c2-sys', 300, 80, 450, 'amber', '<div class="hd">5 · マネジメントシステム</div>' +
        li('指標：導入時間の中央値 &lt; 10 分') + li('指標：月ごとの獲得店舗数 · 解約率 &lt; 2%') + li('定例：チームで毎月の戦略レビュー') + li('予算は古い習慣ではなく、選択に従う')) +
      /* step 8: Rumelt's kernel */
      card('c2-k0', 300, 64, 460, 'red', '<div class="hd">診断</div><div class="ld3-p">小規模店舗には会計ツールが難しすぎる。大手の競合はより大きな企業を追っている。</div>') +
      card('c2-k1', 300, 170, 460, 'purple', '<div class="hd">基本方針</div><div class="ld3-p">始めやすく使い続けやすい、最も簡単なツールになって小規模店舗を獲得する。</div>') +
      card('c2-k2', 300, 276, 460, 'green', '<div class="hd">一貫した行動</div><div class="ld3-p">10 分で導入 · レジ連携 · 店舗に優しい価格 · 地域密着のサポート</div>') +
      card('c2-test', 300, 80, 460, 'gray', '<div class="hd">反対も理にかなうか？</div>' +
        li('「小規模店舗に集中」↔「大企業に集中」→ どちらも理にかなう → <b>本当の選択</b> ✓', 'ld3-ok') +
        li('「顧客第一」↔「顧客を無視する」→ ばかげている → <b>選択ではない</b>', 'ld3-x') +
        li('<b>やらない</b>ことを書き出し、それを守る')) +
      moral('c2-moral', 'どこで戦い、どう勝つかを選び、残りにはノーと言う'),
    steps: [
      { line: sbAt('戦略とは', '目標（'), say: 'LedgerLite の計画には「20% 成長」とあります。それは<b>目標</b>です。戦略は、選択を通じて<b>どうやって</b>達成するかを示します。', run: function (a) {
        sbCas(a, -1); sbSegs(a, false);
        paint(a, SB_ALL, 'c2-strip c2-goal c2-bad c2-good');
      }, wait: 3800 },
      { line: sbAt('# Playing to Win', '1. 勝利の志'), say: '<b>Playing to Win</b> は、互いにつながった 5 つの選択が順に流れる構造です。最初は、私たちにとって<b>勝利</b>とは何かを決めます。', run: function (a) {
        sbCas(a, 0); sbSegs(a, false);
        paint(a, SB_ALL, 'c2-strip c2-asp ' + SB_CAS_ON);
      }, wait: 4000 },
      { line: sbAt('2. どこで戦うか'), say: '<b>どこで戦うか：</b>選択肢を挙げ、それぞれを「市場規模 × 自社との適合度」で採点します。', run: function (a) {
        sbCas(a, 1); sbSegs(a, false);
        paint(a, SB_ALL, 'c2-strip ' + SB_CAS_ON + ' ' + SB_SEGID.join(' '));
      }, wait: 4000 },
      { line: sbAt('2. どこで戦うか', '- ノーと言う'), say: '最も適合する 2 つを選びます。小規模店舗（' + sbScore[1] + '）とカフェ（' + sbScore[2] + '）です。難しいのは、それ以外に<b>ノー</b>と言うことです。', run: function (a) {
        sbCas(a, 1); sbSegs(a, true);
        paint(a, SB_ALL, 'c2-strip c2-wtp ' + SB_CAS_ON + ' ' + SB_SEGID.join(' '));
      }, wait: 4200 },
      { line: sbAt('3. どう勝つか'), say: '<b>どう勝つか：</b>その顧客はなぜ私たちを選ぶのでしょうか？ マップには空いている場所があります。簡単<b>かつ</b>手頃な価格です。', run: function (a) {
        sbCas(a, 2); sbSegs(a, true);
        paint(a, SB_ALL, 'c2-strip c2-map c2-us c2-htw ' + SB_CAS_ON + ' ' + ids('c2-r', SB_RIV.length).join(' '));
      }, wait: 4200 },
      { line: sbAt('4. 能力'), say: '<b>能力：</b>そこで勝つために、何に卓越する必要があるでしょうか？ また、何をやめられるでしょうか？', run: function (a) {
        sbCas(a, 3); sbSegs(a, true);
        paint(a, SB_ALL, 'c2-strip c2-cap ' + SB_CAS_ON);
      }, wait: 4000 },
      { line: sbAt('5. マネジメント'), say: '<b>マネジメントシステム：</b>指標、定例の仕組み、予算によって、選択を毎月生きたものに保ちます。', run: function (a) {
        sbCas(a, 4); sbSegs(a, true);
        paint(a, SB_ALL, 'c2-strip c2-sys ' + SB_CAS_ON);
      }, wait: 4000 },
      { line: sbAt('# Rumelt', '- 診断', '- 基本方針', '- 一貫した行動'), say: 'Rumelt の<b>カーネル（核）</b>で論理を確かめます。正直な診断、1 つの基本方針、そして互いにかみ合う行動です。', run: function (a) {
        sbCas(a, 5); sbSegs(a, true);
        a.draw('c2-a0 c2-a1');
        paint(a, SB_ALL, 'c2-strip c2-k0 c2-k1 c2-k2 ' + SB_CAS_ON);
      }, wait: 4400 },
      { line: sbAt('- 反対も', '- ノーと言う'), say: '簡単なテストです。選んだことの<b>反対</b>も理にかなうなら、本当の選択をしたことになります。', run: function (a) {
        sbCas(a, 5); sbSegs(a, true);
        paint(a, SB_ALL, 'c2-strip c2-test c2-moral ' + SB_CAS_ON);
      }, wait: 4400 }
    ]
  });

  /* ======================= 3. Influence & organisational politics ======================= */
  var ipCode = [
    '# 社内政治 = 物事が実際に決まる仕組み',
    'どの組織にも、公式の地図と非公式の地図がある',
    '社内政治を無視しても、なくなりはしない',
    '',
    '# パワーの源泉（French & Raven）',
    '- 地位パワー：正当、報酬、強制',
    '- 個人パワー：専門、準拠（人から信頼される）',
    '- リーダーにとって最も効くのは 専門 + 準拠',
    '',
    '# ステークホルダーをマッピング：パワー × 関心',
    '- 権力 高・関心度 高 → 密接に関与する',
    '- 権力 高・関心度 低 → 満足を保つ',
    '- 権力 低・関心度 高 → 情報を共有し続ける',
    '- 権力 低・関心度 低 → 様子を見る',
    '',
    '# 味方を増やす',
    '- 1:1 で話す：大きな会議の前に',
    '- 必要になる前に関係を築く',
    '',
    '# 健全な社内政治と不健全な社内政治',
    '✓ 功績を分かち合い、約束を守り、オープンでいる',
    '✗ 陰口、隠れた思惑、手柄の横取り'
  ];
  var ipAt = finder(ipCode, 'influence-politics');
  /* people: key -> [name, role, x, y, tone] (top-left of a 44 px figure) */
  var IP_P = {
    L: ['Lena', 'プロダクト担当 VP', 368, 36, 'amber'],
    B: ['Bo', '財務パートナー', 90, 36, 'gray'],
    O: ['Omar', '決済マネージャー', 170, 160, 'blue'],
    H: ['Hana', '検索マネージャー', 368, 160, 'blue'],
    D: ['Dev', 'デザインリード · あなた', 566, 160, 'green'],
    R: ['Rosa', 'シニアエンジニア', 170, 284, 'blue'],
    K: ['Kai', 'エンジニア', 368, 284, 'blue'],
    M: ['Mei', 'デザイナー', 566, 284, 'green']
  };
  var IP_KEYS = 'LBOHDRKM'.split('');
  var IP_FORMAL = [['L', 'O'], ['L', 'H'], ['L', 'D'], ['O', 'R'], ['H', 'K'], ['D', 'M']];
  /* who goes to whom for advice (informal network) */
  var IP_INF = [['R', 'K'], ['R', 'H'], ['R', 'M'], ['R', 'L'], ['K', 'M'], ['B', 'L']];
  var ipDeg = {};
  IP_INF.forEach(function (e) { ipDeg[e[0]] = (ipDeg[e[0]] || 0) + 1; ipDeg[e[1]] = (ipDeg[e[1]] || 0) + 1; });
  (function () {
    IP_KEYS.forEach(function (k) { if (k !== 'R' && (ipDeg[k] || 0) >= ipDeg.R) throw new Error('influence-politics: network data'); });
  })();
  /* Dev's power profile, 0-5 */
  var IP_POW = [['正当', 2, 'pos'], ['報酬', 1, 'pos'], ['強制', 0, 'pos'], ['専門', 4, 'per'], ['準拠', 4, 'per']];
  var ipSum = function (g) { return IP_POW.filter(function (p) { return p[2] === g; }).reduce(function (s, p) { return s + p[1]; }, 0); };
  var IP_POS = ipSum('pos'), IP_PER = ipSum('per');
  if (IP_POS !== 3 || IP_PER !== 8) throw new Error('influence-politics: power data');
  /* stakeholders: [name, power 1-5, interest 1-5] — high means >= 3 */
  var IP_STK = [['Lena', 5, 4], ['Rosa', 4, 5], ['Hana', 4, 4], ['Omar', 4, 2], ['Bo', 4, 1], ['Mei', 2, 5], ['Kai', 2, 3], ['運用窓口', 1, 2]];
  var ipQ = function (s) { return (s[1] >= 3 ? 'H' : 'L') + (s[2] >= 3 ? 'H' : 'L'); };
  var IP_QN = { HH: 0, HL: 0, LH: 0, LL: 0 };
  IP_STK.forEach(function (s) { IP_QN[ipQ(s)]++; });
  if (IP_QN.HH !== 3 || IP_QN.HL !== 2 || IP_QN.LH !== 2 || IP_QN.LL !== 1) throw new Error('influence-politics: stakeholder data');
  var GR = { x: 40, y: 40, w: 400, h: 340 };
  var gx = function (i) { return Math.round(GR.x + (i - 0.5) / 5 * GR.w); };
  var gy = function (p) { return Math.round(GR.y + GR.h - (p - 0.5) / 5 * GR.h); };
  var ipC = function (k) { var p = IP_P[k]; return [p[2] + 22, p[3] + 22]; };
  var IP_FIG = IP_KEYS.map(function (k) { return 'p3-' + k; });
  var IP_FW = ids('p3-f', IP_FORMAL.length), IP_IW = ids('p3-i', IP_INF.length);
  var IP_ORDER = [['R', 1], ['H', 2], ['O', 3], ['L', 4]];
  var IP_ALL = ['p3-cpos', 'p3-cper', 'p3-bars', 'p3-grid', 'p3-side', 'p3-note', 'p3-hub', 'p3-ok', 'p3-cgood', 'p3-cbad', 'p3-moral']
    .concat(IP_FIG, ids('p3-s', IP_STK.length), ids('p3-n', IP_ORDER.length));
  var IP_ORG = IP_FIG.join(' ');
  var ipWires = function (a, formal, inf) {
    IP_FW.forEach(function (id) { if (formal) a.draw(id); else a.rm(id, 'drawn'); });
    IP_IW.forEach(function (id) { if (inf) a.draw(id); else a.rm(id, 'drawn'); });
  };
  var ipMoods = function (a, hap) { IP_KEYS.forEach(function (k) { mood(a, 'p3-' + k, hap.indexOf(k) !== -1 ? 'hap' : null); }); };
  var ipHub = function (a, on) { if (on) a.add('p3-R', 'ld3-hubf'); else a.rm('p3-R', 'ld3-hubf'); };
  var ipStk = function (a, on) {
    IP_STK.forEach(function (s, k) { tone(a, 'p3-s' + k, on ? { HH: 'red', HL: 'amber', LH: 'blue', LL: 'gray' }[ipQ(s)] : 'gray'); });
  };
  var QUAD = [['密接に関与する', 'red', 'HH'], ['満足を保つ', 'amber', 'HL'], ['情報を共有し続ける', 'blue', 'LH'], ['様子を見る', 'gray', 'LL']];
  var ipNames = function (q) { return IP_STK.filter(function (s) { return ipQ(s) === q; }).map(function (s) { return s[0]; }).join(', '); };
  S.push({
    level: 'adv', id: 'influence-politics', title: '影響力と社内政治', pillar: '影響力', file: 'influence.md',
    tag: '意思決定は、組織図と同じくらい<b>非公式</b>の地図に沿って進みます。それを読み解き、誠実に影響力を得ましょう。',
    code: ipCode.join('\n'),
    html: svg(
      IP_FORMAL.map(function (e, k) {
        var b = IP_P[e[0]], r = IP_P[e[1]], x1 = b[2] + 22, y1 = b[3] + 80, x2 = r[2] + 22, y2 = r[3] - 4, ym = Math.round((y1 + y2) / 2);
        return wire('p3-f' + k, 'M ' + x1 + ' ' + y1 + ' V ' + ym + ' H ' + x2 + ' V ' + y2, { marker: 'none', cls: 'ld3-fw' });
      }).join('') +
      IP_INF.map(function (e, k) {
        var p = ipC(e[0]), q = ipC(e[1]), cx = Math.round((p[0] + q[0]) / 2 + (q[1] - p[1]) * 0.25), cy = Math.round((p[1] + q[1]) / 2 - (q[0] - p[0]) * 0.25);
        return wire('p3-i' + k, 'M ' + p[0] + ' ' + p[1] + ' Q ' + cx + ' ' + cy + ' ' + q[0] + ' ' + q[1], { marker: 'none', cls: 'ld3-iw' });
      }).join('')) +
      IP_KEYS.map(function (k) { var p = IP_P[k]; return fig('p3-' + k, p[2], p[3], p[0], p[1], p[4] + (k === 'L' || k === 'O' || k === 'H' ? ' ld3-mgr' : '')); }).join('') +
      I('p3-hub', 40, 262, 'ハブ：<b>' + ipDeg.R + '</b> 人が Rosa に助言を求める', { w: 120, cls: 'ld3-tag purple ld3-wrap hidden' }) +
      IP_ORDER.map(function (o, k) { var p = IP_P[o[0]]; return I('p3-n' + k, p[2] + 40, p[3] - 6, String(o[1]), { w: 24, h: 24, cls: 'ld3-num hidden' }); }).join('') +
      I('p3-note', 100, 380, '', { w: 600, cls: 'ld3-tag gray hidden' }) +
      I('p3-ok', 430, 56, '「承認します。Rosa と Hana がすでに支持しています。」', { w: 210, cls: 'ld3-bub ld3-left green hidden' }) +
      /* power sources */
      card('p3-cpos', 40, 60, 340, 'blue', '<div class="hd">地位パワー · 役職によって与えられる</div>' +
        li('<b>正当パワー</b> · 肩書き、公式の権限') + li('<b>報酬パワー</b> · 給与、昇進、称賛を与えられる') + li('<b>強制パワー</b> · 罰したり、阻止したりできる')) +
      card('p3-cper', 420, 60, 340, 'green', '<div class="hd">個人パワー · 自ら獲得するもの</div>' +
        li('<b>専門パワー</b> · 人が必要とするスキルと知識') + li('<b>準拠パワー</b> · 人から好かれ、信頼される') + li('肩書きがなくても、チームを越えて届く')) +
      I('p3-bars', 40, 236, '<div class="hd">Dev のパワーの内訳（0–5）</div>' + IP_POW.map(function (p) {
        return '<div class="ld3-pw ' + (p[2] === 'pos' ? 'blue' : 'green') + '"><span>' + p[0] + '</span><i><i style="width:' + (p[1] * 20) + '%"></i></i><b>' + p[1] + '</b></div>';
      }).join('') + '<div class="ld3-pwsum"><span class="blue">地位パワー <b>' + IP_POS + '</b></span><span class="green">個人パワー <b>' + IP_PER + '</b></span></div>', { w: 720, cls: 'card gray ld3-side hidden' }) +
      /* stakeholder grid */
      I('p3-grid', GR.x, GR.y, '<i class="ld3-qv" style="left:' + (gx(2.5) - GR.x) + 'px"></i><i class="ld3-qh" style="top:' + (gy(2.5) - GR.y) + 'px"></i>' +
        '<span class="ld3-ql" style="left:8px;top:8px">満足を保つ</span><span class="ld3-ql" style="right:8px;top:8px">密接に関与する</span>' +
        '<span class="ld3-ql" style="left:8px;bottom:8px">様子を見る</span><span class="ld3-ql" style="right:8px;bottom:8px">情報を共有し続ける</span>' +
        '<span class="ld3-ax ld3-axx">関心 →</span><span class="ld3-ax ld3-axy">パワー ↑</span>', { w: GR.w, h: GR.h, cls: 'ld3-map ld3-grid hidden' }) +
      IP_STK.map(function (s, k) { return I('p3-s' + k, gx(s[2]) - 8, gy(s[1]) - 8, '<i></i><span>' + s[0] + '</span>', { w: 90, cls: 'ld3-sd gray hidden' }); }).join('') +
      I('p3-side', 470, 60, '', { w: 310, cls: 'card gray ld3-side hidden' }) +
      card('p3-cgood', 40, 60, 340, 'green', '<div class="hd">✓ 健全な社内政治</div>' +
        li('必要になる前に関係を築く') + li('功績を惜しみなく分かち合う') + li('約束を守り、自分の目的をオープンにする') + li('会議の場で反対し、決まったらコミットする')) +
      card('p3-cbad', 420, 60, 340, 'red', '<div class="hd">✗ 不健全な社内政治</div>' +
        li('陰口と責任のなすりつけ') + li('隠れた思惑、会議での不意打ち') + li('他人の仕事の手柄を横取りする') + li('人を利用し、用が済んだら切り捨てる')) +
      moral('p3-moral', '獲得したパワー（専門性と信頼）は、肩書きよりも遠くまで届く'),
    steps: [
      { line: ipAt('# 社内政治', 'どの組織にも'), say: 'デザインリードの Dev は、すべてのプロダクトチームで 1 つのデザインシステムを共有したいと考えています。予算を決めるのは Lena です。これが<b>公式</b>の地図です。', run: function (a) {
        ipWires(a, true, false); ipMoods(a, []); ipHub(a, false);
        a.text('p3-note', '公式の地図：誰が誰に報告するか');
        paint(a, IP_ALL, IP_ORG + ' p3-note');
      }, wait: 4000 },
      { line: ipAt('どの組織にも', '社内政治を無視しても'), say: '次は<b>非公式</b>の地図です。人が実際に誰に助言を求めているかを示します。Rosa は誰の上司でもありませんが、ハブになっています。', run: function (a) {
        ipWires(a, true, true); ipMoods(a, []); ipHub(a, true);
        a.text('p3-note', '非公式の地図：破線 =「誰が誰に助言を求めるか」');
        paint(a, IP_ALL, IP_ORG + ' p3-note p3-hub');
      }, wait: 4400 },
      { line: ipAt('# パワーの源泉', '- 地位パワー', '- 個人パワー'), say: 'French &amp; Raven：<b>地位パワー</b>は役職に伴うもの、<b>個人パワー</b>は自ら獲得するものです。', run: function (a) {
        ipWires(a, false, false); ipHub(a, false);
        paint(a, IP_ALL, 'p3-cpos p3-cper');
      }, wait: 4000 },
      { line: ipAt('- リーダーにとって'), say: 'Dev は他のチームに命令できません（地位パワー ' + IP_POS + '）。しかし、人々は Dev の専門性を信頼しています（個人パワー ' + IP_PER + '）。使うべきてこはこれです。', run: function (a) {
        ipWires(a, false, false); ipHub(a, false);
        paint(a, IP_ALL, 'p3-cpos p3-cper p3-bars');
      }, wait: 4400 },
      { line: ipAt('# ステークホルダーをマッピング'), say: '各ステークホルダーを<b>パワー</b>と<b>関心</b>でマッピングします。Rosa に注目してください。非公式のパワーも重要です。', run: function (a) {
        ipWires(a, false, false); ipStk(a, false);
        a.text('p3-side', '<div class="hd">この意思決定で重要なのは誰か？</div>' + li('パワー：実現させたり、阻止したりできるか？') + li('関心：どれだけ影響を受けるか？') + li('1–5 で採点し、配置する'));
        tone(a, 'p3-side', 'gray');
        paint(a, IP_ALL, 'p3-grid p3-side ' + ids('p3-s', IP_STK.length).join(' '));
      }, wait: 4200 },
      { line: ipAt('- 権力 高・関心度 高', '- 権力 高・関心度 低', '- 権力 低・関心度 高', '- 権力 低・関心度 低'), say: '象限ごとに計画は異なります。時間をかけるべきは、パワーと関心の両方が高いところです。', run: function (a) {
        ipWires(a, false, false); ipStk(a, true);
        a.text('p3-side', '<div class="hd">象限ごとの計画</div>' + QUAD.map(function (q) {
          return '<div class="ld3-li ' + q[1] + ' ld3-q"><b>' + q[0] + '</b> · ' + ipNames(q[2]) + '</div>';
        }).join(''));
        tone(a, 'p3-side', 'purple');
        paint(a, IP_ALL, 'p3-grid p3-side ' + ids('p3-s', IP_STK.length).join(' '));
      }, wait: 4400 },
      { line: ipAt('# 味方を増やす', '- 1:1 で話す'), say: 'Dev は<b>1:1</b>で支持を集めます。まず Rosa（ハブ）、次に Hana と Omar、そして最後に Lena へ提案します。', run: function (a) {
        ipWires(a, true, true); ipMoods(a, ['R', 'H', 'D']); ipHub(a, true);
        a.text('p3-note', 'まず聞く：移行の手間についての Rosa の懸念が計画を形づくった');
        paint(a, IP_ALL, IP_ORG + ' p3-note ' + ids('p3-n', IP_ORDER.length).join(' '));
      }, wait: 4400 },
      { line: ipAt('# 健全な', '✓ 功績を', '✗ 陰口', '- 必要になる前に'), say: '社内政治は<b>健全</b>にも有害にもなります。違いは、オープンさ、功績の共有、そして約束を守ることです。', run: function (a) {
        ipWires(a, false, false); ipHub(a, false);
        paint(a, IP_ALL, 'p3-cgood p3-cbad');
      }, wait: 4200 },
      { line: ipAt('社内政治を無視しても', '- リーダーにとって'), say: '会議は短時間で終わります。主要な人たちはすでに賛成しています。Lena が承認します。不意打ちはありません。', run: function (a) {
        ipWires(a, true, true); ipMoods(a, ['R', 'H', 'D', 'L', 'O']); ipHub(a, false);
        paint(a, IP_ALL, IP_ORG + ' p3-ok p3-moral');
      }, wait: 4600 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'leading-change': {
      facts: [
        ['Kotter のモデル', 'John Kotter は『Leading Change』（1996）で 8 ステップを示した。後の版では、並行して進められる「アクセラレーター」と呼んでいる'],
        ['危機意識', '最初のステップで、最も飛ばされがち。最大の敵は表立った抵抗ではなく、現状への満足（慢心）'],
        ['推進チーム', '変革を推進するのに十分な地位、専門性、信頼性、リーダーシップを持つグループ'],
        ['短期的な成果', '目に見え、はっきりしていて、変革と明確に結びついている。懐疑派を味方に変え、勢いを守る'],
        ['その他のモデル', 'Lewin（解凍 – 変革 – 再凍結）、ADKAR（認知、欲求、知識、能力、定着）、Bridges（終わり、ニュートラルゾーン、新たな始まり）']
      ],
      pitfalls: [
        'なぜ重要なのかを人々が理解する前にツールを導入する。',
        '上級管理職だけの「推進チーム」で、信頼される現場の声がいない。',
        '説明に 10 分かかるビジョン。',
        'パイロット後に勝利宣言し、古い習慣が静かに戻る。',
        '抵抗をフィードバックではなく、性格の欠点として扱う。'
      ],
      uses: [
        '新しいツール、プロセス、チーム体制の導入。',
        'チームの統合や組織再編。',
        'コードレビューや引き継ぎのやり方など、仕事の慣習を変える。'
      ],
      interview: [
        { q: 'あなたがリードした変革について教えてください。もう一度やるなら、何を変えますか？', a: '構成を決めて話します。自分が生み出した危機意識、誰が協力したか、ビジョン、最初の成果、そして何が定着させたか。良い振り返りの例：ローンチ前に、危機意識づくりと話を聞くことにもっと時間をかけるべきでした。' },
        { q: '尊敬されているベテランが、あなたの変革に抵抗しています。どうしますか？', a: '1:1 で会い、何を心配しているかを聞きます。その懸念が、計画の本当の穴を示していることがよくあります。可能であれば、その解決に本人を巻き込みます。話を聞いてもらえた懐疑派は、強力なチャンピオンになることが多いです。' }
      ]
    },

    'strategy-basics': {
      facts: [
        ['Playing to Win', 'A. G. Lafley と Roger Martin（2013）：互いにつながった 5 つの選択。志、どこで戦うか、どう勝つか、能力、マネジメントシステム'],
        ['Good Strategy / Bad Strategy', 'Richard Rumelt（2011）：カーネル（核）は診断、基本方針、一貫した行動。「美辞麗句」や目標は戦略ではない'],
        ['Porter', 'Michael Porter：戦略とは独自のポジションを選び、何をやらないかを決めること。競争優位は活動同士の適合から生まれる'],
        ['反対テスト', '選択の反対がばかげているなら（「私たちは品質を重視する」）、それは本当の選択ではない'],
        ['チームレベル', '戦略は CEO だけのものではない。チームも、顧客、強み、やめることを選べる']
      ],
      pitfalls: [
        '目標や予算を戦略と呼ぶ。',
        'すべての人に応えようとする。「ノー」がなければ集中もない。',
        'そこで勝てる納得のいく理由がないまま、どこで戦うかを選ぶ。',
        '指標、予算、定例の仕組みが何も変わらない戦略資料。',
        '診断が変わっても選択を見直さない。'
      ],
      uses: [
        '製品やチームの年間計画。',
        'どの顧客要望にノーと言うかの判断。',
        'OKR を設定する前に 1 ページの戦略を書く。'
      ],
      interview: [
        { q: '目標と戦略の違いは何ですか？', a: '目標は、20% 成長のような望む結果です。戦略は、その結果を実現しやすくする選択の集まりです。どこで戦うか、どう勝つか、何をやらないかを決めます。' },
        { q: '自分のチームの戦略をどう書きますか？', a: 'まず正直な診断から始めます。次に、誰に価値を届け、なぜ選ばれるのか、何に卓越すべきか、何をやめるかを決めます。反対テストで確認し、指標と結びつけます。' }
      ]
    },

    'influence-politics': {
      facts: [
        ['French & Raven（1959）', 'パワーの 5 つの基盤：正当、報酬、強制、専門、準拠。後に情報パワーが加えられた'],
        ['非公式ネットワーク', '助言や信頼のネットワークは組織図と異なることが多い。ハブや仲介役は肩書き以上の影響力を持つ'],
        ['権力・関心度グリッド', 'ステークホルダーマップ（Mendelow によるものとされることが多い）：密接に関与、満足を保つ、情報を共有し続ける、様子を見る'],
        ['返報性', '影響力は、まず相手を助けることから育つ。早めに築いた関係は、必要なときに頼りになる'],
        ['政治は中立', '利害の異なる人々が意思決定に至る方法である。秘密主義と私利私欲によって有害になる']
      ],
      pitfalls: [
        '組織図が実際の決定者を示していると思い込む。',
        '何か必要なときだけステークホルダーに会う。',
        '大きな会議で上位者に不意打ちを食らわせる。',
        '最初に強制パワーを使う。生まれるのはコミットメントではなく、服従である。',
        'パワーは高いが関心は低い人を無視する。その人はそれでも決定を阻止できる。'
      ],
      uses: [
        '部門横断の取り組みのために予算や支援を得る。',
        '新しい組織に入り、物事の決まり方を学ぶ。',
        '多くのステークホルダーがいるプロジェクトのコミュニケーションを計画する。'
      ],
      interview: [
        { q: '公式な権限がないのに、どうやって物事を進めますか？', a: '誰がパワーと関心を持っているかをマッピングし、早めに関係を築き、会議の前に 1:1 で話し、懸念を聞いて調整します。そして、肩書きではなく専門性と信頼を頼りにします。' },
        { q: '社内政治にどう対処しますか？', a: '自分の目的をオープンにし、功績を分かち合い、約束を守り、陰口を避けます。非公式のネットワークを把握し、不意を突かれるのではなく、適切な人を早めに巻き込みます。' }
      ]
    }
  });
})();
