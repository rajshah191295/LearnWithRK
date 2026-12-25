/* Sales & Pre-sales for Engineers track: Foundations lessons (level 'core').
 * The pre-sales role and the funnel, discovery, qualifying a deal, features vs value.
 * Stage is 800 x 450 px. The right panel is a NOTES panel; step `line` numbers are 0-indexed lines of `code`
 * (a translation keeps one line per line, so the numbers stay right in every language).
 * Every step repaints its full end state through draw(a, k): SPX.stage() shows exactly the items whose
 * range includes step k, so a deep link or a jump lands on the same picture as playback.
 * Every class and id starts with spx- (CSS: core.css holds the shared parts).
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  /* ---------- shared helpers for all four level files (window.SPX) ---------- */
  var SP = window.SPX = {};
  SP.TONES = 'gray blue green red amber purple';
  SP.tone = function (a, ids, t) { a.rm(ids, SP.TONES); if (t) a.add(ids, t); };
  SP.moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  /* a person: round face with initials, name and role */
  SP.av = function (id, x, y, ini, name, role, t) {
    return I(id, x, y, '<i class="spx-face">' + ini + '</i><b>' + name + '</b><small>' + role + '</small>', { w: 104, cls: 'spx-av ' + (t || 'gray') + ' hidden' });
  };
  SP.mood = function (a, id, m) { a.rm(id, 'spx-hap spx-sad'); if (m) a.add(id, 'spx-' + m); };
  SP.bub = function (id, x, y, w, t, html) { return I(id, x, y, html || '', { w: w, cls: 'spx-bub ' + (t || 'gray') + ' hidden' }); };
  /* plan = { id: [from, to] }: the item is visible for steps from <= k < to (to omitted = to the end) */
  SP.stage = function (a, plan, k) {
    var on = [], off = [];
    Object.keys(plan).forEach(function (id) {
      var r = plan[id], vis = k >= r[0] && (r.length < 2 || k < r[1]);
      (vis ? on : off).push(id);
    });
    if (off.length) a.hide(off.join(' '));
    if (on.length) a.show(on.join(' '));
  };
  SP.lesson = function (d) {
    return {
      level: d.level, id: d.id, title: d.title, pillar: d.pillar, file: d.file, tag: d.tag,
      code: d.code.join('\n'), html: d.html,
      steps: d.steps.map(function (s, k) {
        return { line: s.line, say: s.say, wait: s.wait || 3400, run: function (a) { d.draw(a, k); } };
      })
    };
  };
  SP.yen = function (n) { return '¥' + n.toLocaleString('en-US'); };
  SP.sum = function (xs) { return xs.reduce(function (s, x) { return s + x; }, 0); };

  var S = [];

  /* ======================= 1. The Pre-sales Engineer ======================= */
  var FUN = [200, 60, 24, 10, 4];                    /* leads, qualified, demos, proposals, won (one quarter) */
  var FUN_L = ['見込み客', '有望', 'デモ', '提案', '受注'];
  var CONV = FUN.map(function (n, i) { return i ? Math.round(n / FUN[i - 1] * 100) : 100; });
  var WIN = Math.round(FUN[4] / FUN[3] * 100), ALLWIN = Math.round(FUN[4] / FUN[0] * 100);
  if (CONV.join() !== '100,30,40,42,40' || WIN !== 40 || ALLWIN !== 2) throw new Error('presales-role: data drifted');
  var fnRow = function (i) {
    return I('spx-fn-r' + i, 340, 78 + i * 46,
      '<span class="spx-fl">' + FUN_L[i] + '</span><div class="spx-bar"><i class="blue" id="spx-fn-f' + i + '"></i></div>' +
      '<b>' + FUN[i] + '</b><em id="spx-fn-c' + i + '">' + (i ? CONV[i] + '%' : '') + '</em>', { w: 440, cls: 'spx-fr hidden' });
  };
  S.push(SP.lesson({
    level: 'core', id: 'presales-role', title: 'プリセールスエンジニア', pillar: '基礎', file: 'presales-role.md',
    tag: 'プリセールスエンジニアは<b>技術面での勝利</b>を担います。解決策が合うことを、正直に示すことです。',
    code: [
      '# プリセールスエンジニア',
      '営業チームの技術担当の半分',
      '',
      '# 商談にいる人',
      '- アカウントエグゼクティブ（AE）：商談と価格を担う',
      '- プリセールス / ソリューションエンジニア（SE）：技術面の勝利を担う',
      '- 顧客：購買担当、ユーザー、IT、予算を持つ人',
      '',
      '# ファネル',
      '- 見込み客 → 有望 → デモ → 提案 → 受注',
      '- どの段階でも商談は減る：それが普通',
      '- 受注率 = 受注 ÷ 提案',
      '',
      '# SE が一番役立つところ',
      '- ヒアリング：本当の問題を見つける',
      '- デモと検証：相手の環境で動くと示す',
      '- 提案：スコープ、見積、リスク',
      '',
      '# 信頼こそが商品',
      '- 本当に分からないときは「分かりません、確認します」',
      '- デリバリーが作れないものは決して約束しない'
    ],
    html:
      I('spx-fn-team', 20, 24, '<div class="hd">商談チーム</div>', { w: 300, h: 362, cls: 'card gray spx-c hidden' }) +
      SP.av('spx-fn-ae', 40, 62, 'AE', 'ケン', '営業担当', 'amber') +
      SP.av('spx-fn-se', 176, 62, 'SE', 'あなた', 'プリセールス', 'blue') +
      I('spx-fn-o1', 34, 168, '商談と価格を担う', { w: 128, cls: 'spx-note amber hidden' }) +
      I('spx-fn-o2', 170, 168, '技術面の勝利を担う', { w: 128, cls: 'spx-note blue hidden' }) +
      I('spx-fn-cust', 34, 206, '<div class="hd">顧客側</div><div class="row"><span class="chip">購買担当</span><span class="chip">ユーザー</span><span class="chip">IT</span><span class="chip">予算を持つ人</span></div>', { w: 272, cls: 'card purple spx-c hidden' }) +
      I('spx-fn-t1', 34, 322, '✓「まだ分かりません。確認します。」', { w: 272, cls: 'spx-tip green hidden' }) +
      I('spx-fn-t2', 34, 354, '✗ 作れないものを約束する', { w: 272, cls: 'spx-tip red hidden' }) +
      I('spx-fn-fh', 340, 34, '<div class="hd">営業ファネル · 四半期</div>', { w: 440, cls: 'spx-cap hidden' }) +
      FUN.map(function (n, i) { return fnRow(i); }).join('') +
      I('spx-fn-win', 340, 318, '受注率 = 4 ÷ 10 = <b>40%</b> · 見込みから受注 = 4 ÷ 200 = <b>2%</b>', { w: 440, cls: 'card green spx-c hidden' }) +
      SP.moral('spx-fn-moral', '本当の問題を解いて信頼を得る'),
    steps: [
      { line: [0, 1], say: '<b>プリセールスエンジニア</b>（ソリューションエンジニア、SE とも呼ぶ）は、営業チームの技術担当の半分です。' },
      { line: [3, 4, 5], say: '<b>アカウントエグゼクティブ</b>は商談と価格を担います。SE は<b>技術面の勝利</b>、つまり解決策が合うことを示す役割です。' },
      { line: [6], say: '顧客側が一人だけということはまずありません。購買担当、ユーザー、IT、そして<b>予算</b>を持つ人がいます。' },
      { line: [8, 9], say: '商談は<b>ファネル</b>を進みます。ある四半期に 200 件の見込み客が入り、先へ進むのは一部だけです。' },
      { line: [10], say: 'どの段階でも商談は減ります。200 件中 60 件が有望（30%）、24 件がデモ、10 件が提案へ。それが<b>普通</b>です。' },
      { line: [11], say: '受注率 = 受注 ÷ 提案 = 4 ÷ 10 = <b>40%</b>。最初の見込みから受注までなら、わずか 2% です。', wait: 3800 },
      { line: [13, 14, 15, 16], say: 'SE が一番役立つのは中盤です。<b>ヒアリング</b>、デモと検証、そして提案のスコープと見積です。' },
      { line: [18, 19, 20], say: '信頼こそが商品です。本当に分からないときは<b>「分かりません、確認します」</b>と言い、作れないものは決して約束しません。' },
      { say: '一番多く話すことではなく、<b>本当の問題</b>を解くことで信頼を得ましょう。' }
    ],
    draw: function (a, k) {
      var plan = {
        'spx-fn-team': [0], 'spx-fn-se': [0], 'spx-fn-ae': [1], 'spx-fn-o1': [1], 'spx-fn-o2': [1], 'spx-fn-cust': [2],
        'spx-fn-fh': [3], 'spx-fn-win': [5], 'spx-fn-t1': [7], 'spx-fn-t2': [7], 'spx-fn-moral': [8]
      };
      FUN.forEach(function (n, i) { plan['spx-fn-r' + i] = [3]; });
      SP.stage(a, plan, k);
      FUN.forEach(function (n, i) {
        a.css('spx-fn-f' + i, 'width', k >= 3 ? (n / FUN[0] * 100) + '%' : '0%');
        if (k >= 4) a.show('spx-fn-c' + i); else a.hide('spx-fn-c' + i);
        a.rm('spx-fn-r' + i, 'spx-se');
        if (k >= 6 && i >= 1 && i <= 3) a.add('spx-fn-r' + i, 'spx-se');
      });
      SP.tone(a, 'spx-fn-r3 spx-fn-r4', k === 5 ? 'green' : null);
      a.rm('spx-fn-se', 'glow'); if (k === 1 || k === 6) a.add('spx-fn-se', 'glow');
      if (k === 5) a.flash('spx-fn-win');
    }
  }));

  /* ======================= 2. Discovery ======================= */
  var INV = 2400, MIN_EACH = 6, REWORK_PCT = 4, STAFF_H = 160;   /* invoices a month, minutes each, % reworked, hours per person-month */
  var HOURS = INV * MIN_EACH / 60, STAFF = HOURS / STAFF_H, REWORK = INV * REWORK_PCT / 100;
  if (HOURS !== 240 || STAFF !== 1.5 || REWORK !== 96) throw new Error('discovery: data drifted');
  var dsCard = function (i, head, body, t) {
    return I('spx-ds-k' + i, 150 + i * 158, 120, '<div class="hd">' + head + '</div><div class="spx-body">' + body + '</div>', { w: 146, h: 140, cls: 'card ' + t + ' spx-c hidden' });
  };
  S.push(SP.lesson({
    level: 'core', id: 'discovery', title: 'ヒアリング：見せる前に聞く', pillar: 'ヒアリング', file: 'discovery.md',
    tag: '何かを見せる前に、<b>現状</b>からお金と時間で表した<b>影響</b>まで掘り下げます。',
    code: [
      '# ヒアリング（ディスカバリー）',
      '売り込む前に問題を理解する',
      '',
      '# よくある罠',
      '- エンジニアは製品を説明したがる',
      '- 会話の 70% を話しても、何も学べない',
      '',
      '# 症状から影響まで掘る',
      '- 現状：今はどうやっている？',
      '- 問題：何がうまくいかない？どのくらいの頻度で？',
      '- 影響：会社にとっていくらの損？',
      '- 理想：うまくいったらどうなる？',
      '',
      '# 良い質問',
      '- オープン：「流れを教えてください…」「…のときはどうなりますか」',
      '- 深掘り：「例を挙げていただけますか？」',
      '- 数字にする：「週に何時間ですか？」',
      '',
      '# 会話の締め',
      '- 聞いた内容を言い直して確認する',
      '- 次の一歩と日付を決める'
    ],
    html:
      SP.av('spx-ds-se', 22, 26, 'SE', 'あなた', 'プリセールス', 'blue') +
      SP.av('spx-ds-cu', 22, 176, 'RT', 'リエ', 'キトラ社 経理', 'amber') +
      I('spx-ds-talk', 150, 26, '<div class="hd">会話で話しているのは誰？</div><div class="spx-split"><i class="blue" id="spx-ds-p0"></i><i class="amber" id="spx-ds-p1"></i></div>' +
        '<div class="spx-lr"><span id="spx-ds-l0"></span><span id="spx-ds-l1"></span></div>', { w: 620, cls: 'card gray spx-c hidden' }) +
      dsCard(0, '現状', '担当者が PDF を見ながら請求書を一件ずつ手入力', 'gray') +
      dsCard(1, '問題', '月 2,400 件の請求書。4%（96 件）は手直しが必要', 'red') +
      dsCard(2, '影響', '2,400 × 6 分 = 月 <b>240 h</b> ≈ 1.5 人分', 'amber') +
      dsCard(3, '理想', '請求書が届いたその日に計上される', 'green') +
      I('spx-ds-q', 150, 274, '<span class="chip blue">「流れを教えてください…」</span><span class="chip blue">「たとえば？」</span><span class="chip blue">「月に何件ですか？」</span>', { w: 620, cls: 'row spx-chips hidden' }) +
      SP.bub('spx-ds-pb', 150, 322, 400, 'blue', 'つまり、請求書の入力に月 240 時間かかり、96 件に手直しが要る。合っていますか？') +
      I('spx-ds-nx', 570, 330, '<b>次：</b>火曜にリエさんと上司の方へデモ', { w: 200, cls: 'card green spx-c hidden' }) +
      SP.moral('spx-ds-moral', '見せる前に聞く：痛みとその値段を見つける'),
    steps: [
      { line: [0, 1], say: 'リエさんは<b>キトラ物流</b>で経理を担当しています。何かを見せる前に、SE は彼女の問題を理解する必要があります。' },
      { line: [3, 4, 5], say: '罠：エンジニアが製品を説明し、会話の<b>70%</b>を話してしまう。リエさんは帰り、何も分かりませんでした。' },
      { line: [7, 8], say: 'より良いやり方：SE は質問して聞き、話すのは 30% だけ。まず<b>現状</b>：今はどうやっていますか？' },
      { line: [9], say: '次に<b>問題</b>を数字で：月 2,400 件の請求書のうち 4%、96 件に手直しが必要です。' },
      { line: [10], say: '<b>影響</b>：2,400 × 6 分 = 月 240 時間。約 1.5 人がこれだけをしている計算です。', wait: 3800 },
      { line: [11], say: '彼女が望む<b>理想</b>：請求書をその日のうちに計上すること。これがデモの目標になります。' },
      { line: [13, 14, 15, 16], say: '良い質問は<b>オープン</b>で、例を求め、あいまいな痛みを数字に変えます。' },
      { line: [18, 19], say: '聞いた内容を<b>言い直して</b>締めます。誤解していれば、デモの後ではなく今、彼女が直してくれます。' },
      { line: [20], say: 'そして、日付と適切な参加者を決めた具体的な<b>次の一歩</b>に合意します。' },
      { say: '見せる前に聞く：<b>痛み</b>とその値段を見つけましょう。' }
    ],
    draw: function (a, k) {
      SP.stage(a, {
        'spx-ds-se': [0], 'spx-ds-cu': [0], 'spx-ds-talk': [1], 'spx-ds-k0': [2], 'spx-ds-k1': [3], 'spx-ds-k2': [4], 'spx-ds-k3': [5],
        'spx-ds-q': [6], 'spx-ds-pb': [7], 'spx-ds-nx': [8], 'spx-ds-moral': [9]
      }, k);
      var se = k >= 2 ? 30 : 70;
      a.css('spx-ds-p0', 'width', se + '%'); a.css('spx-ds-p1', 'width', (100 - se) + '%');
      a.text('spx-ds-l0', 'あなた ' + se + '%'); a.text('spx-ds-l1', 'リエ ' + (100 - se) + '%');
      SP.mood(a, 'spx-ds-cu', k === 1 ? 'sad' : k >= 7 ? 'hap' : null);
      SP.tone(a, 'spx-ds-talk', k === 1 ? 'red' : k >= 2 ? 'green' : 'gray');
    }
  }));

  /* ======================= 3. Qualifying a Deal ======================= */
  var QA = [2, 2, 2, 1], QB = [0, 1, 2, 0], QMAX = 8, QBAR = 6;
  var TA = SP.sum(QA), TB = SP.sum(QB);
  var SE_H = 120, POC_H = 40;
  if (TA !== 7 || TB !== 3 || !(TA >= QBAR && TB < QBAR) || SE_H / POC_H !== 3) throw new Error('qualification: data drifted');
  var BANT = ['予算', '決裁権', '必要性', '時期'];
  var NOTE_A = ['今年度の予算が承認済み', 'IT 部長と面談済み', '在庫の誤りで売上を失う', '日付はまだ未定'];
  var NOTE_B = ['予算はまだない', '興味を持ったエンジニア一人', 'レポートに何日もかかる', '「たぶん来年」'];
  var dots = function (n) { return '<span class="spx-dots">' + [0, 1].map(function (j) { return '<i class="' + (j < n ? 'spx-dot-full' : '') + '"></i>'; }).join('') + '</span>'; };
  var qlCard = function (p, x, name, notes, sc, total) {
    return I('spx-ql-' + p, x, 26, '<div class="hd">' + name + '</div>' +
      BANT.map(function (b, i) {
        return '<div class="spx-sr" id="spx-ql-' + p + i + '"><span>' + b + '</span><em>' + notes[i] + '</em>' + dots(sc[i]) + '</div>';
      }).join('') +
      '<div class="spx-sr spx-tot" id="spx-ql-' + p + 't"><span>スコア</span><em></em><b>' + total + ' / ' + QMAX + '</b></div>', { w: 350, cls: 'card gray spx-c hidden' });
  };
  S.push(SP.lesson({
    level: 'core', id: 'qualification', title: '商談の見極め', pillar: '見極め', file: 'qualification.md',
    tag: '何週間も使う前に、各見込み客を<b>予算、決裁権、必要性、時期</b>で採点します。',
    code: [
      '# 商談の見極め',
      'すべての見込み客が何週間もの労力に値するわけではない',
      '',
      '# BANT：最初の簡単なチェック',
      '- 予算：お金は確保されている？',
      '- 決裁権：誰が承認する？',
      '- 必要性：痛みは本物で、急ぎ？',
      '- 時期：いつまでに解決したい？',
      '',
      '# 採点する',
      '- 0 = いいえ、1 = 不明、2 = はい',
      '- 8 点中 6 点以上：追う',
      '- 6 点未満：関係を保ち、あとで見直す',
      '',
      '# MEDDICC：大きな商談向け',
      '- 指標、経済的購買者、判断基準',
      '- 決定プロセス、痛みの特定',
      '- チャンピオン、競合',
      '',
      '# なぜ大事か',
      '- SE の時間は営業で一番足りない資源'
    ],
    html:
      qlCard('a', 30, 'ホシミ・リテール', NOTE_A, QA, TA) +
      qlCard('b', 420, 'タヌキ・ラボ', NOTE_B, QB, TB) +
      I('spx-ql-va', 30, 262, '追う：デモ + 検証', { w: 350, cls: 'spx-verdict green hidden' }) +
      I('spx-ql-vb', 420, 262, '関係を保つ：来四半期に見直す', { w: 350, cls: 'spx-verdict amber hidden' }) +
      I('spx-ql-md', 30, 310, '<div class="hd">MEDDICC</div><div class="row"><span class="chip purple">指標</span><span class="chip purple">経済的購買者</span><span class="chip purple">判断基準</span><span class="chip purple">決定プロセス</span><span class="chip purple">痛みの特定</span><span class="chip purple">チャンピオン</span><span class="chip purple">競合</span></div>', { w: 740, cls: 'card purple spx-c hidden' }) +
      I('spx-ql-tm', 30, 310, '<div class="hd">今月の SE の時間：120</div><div class="spx-split"><i class="green" style="width:33.3%"></i><i class="blue" style="width:66.7%"></i></div>' +
        '<div class="spx-lr"><span>40 h：ホシミのデモ + 検証</span><span>80 h：ほかの有望案件</span></div>', { w: 740, cls: 'card blue spx-c hidden' }) +
      SP.moral('spx-ql-moral', '早めに見極める：勝てる所に時間を使う'),
    steps: [
      { line: [0, 1], say: '同じ週に見込み客が 2 件来ました。SE は両方にフルのデモと<b>概念実証（PoC）</b>をする余裕はありません。' },
      { line: [3, 4], say: '<b>BANT</b> は最初の簡単なチェックです。予算：ホシミは承認済み、タヌキはまだありません。' },
      { line: [5], say: '<b>決裁権</b>：誰が承認できる？ ホシミは IT 部長が参加、タヌキは興味を持ったエンジニア一人だけでした。' },
      { line: [6], say: '<b>必要性</b>：どちらも本当の痛みがあります。ホシミは在庫の誤りで売上を失い、タヌキはレポートに何日もかかります。' },
      { line: [7], say: '<b>時期</b>：どちらも確定した日付はなく、タヌキは「たぶん来年」。不明は 1 点、いいえは 0 点です。' },
      { line: [9, 10, 11, 12], say: 'ホシミは<b>8 点中 7 点</b>：追います。タヌキは 3 点：関係を保ち、来四半期に見直します。', wait: 3800 },
      { line: [14, 15, 16, 17], say: '大きく長い商談では<b>MEDDICC</b>を使うチームもあります。チャンピオン、決定プロセス、競合が加わります。', wait: 3800 },
      { line: [19, 20], say: 'なぜやるのか？ SE の時間は<b>限られて</b>います。今月は 120 時間、デモと検証 1 件で 40 時間を使います。' },
      { say: '早めに見極める：<b>勝てる</b>所に時間を使いましょう。' }
    ],
    draw: function (a, k) {
      SP.stage(a, {
        'spx-ql-a': [0], 'spx-ql-b': [0], 'spx-ql-va': [5], 'spx-ql-vb': [5], 'spx-ql-md': [6, 7], 'spx-ql-tm': [7], 'spx-ql-moral': [8]
      }, k);
      [0, 1, 2, 3].forEach(function (i) {
        var vis = k >= i + 1;
        ['a', 'b'].forEach(function (p) { if (vis) a.rm('spx-ql-' + p + i, 'spx-dim'); else a.add('spx-ql-' + p + i, 'spx-dim'); });
      });
      if (k >= 5) a.rm('spx-ql-at spx-ql-bt', 'spx-dim'); else a.add('spx-ql-at spx-ql-bt', 'spx-dim');
      SP.tone(a, 'spx-ql-a', k >= 5 ? 'green' : 'gray');
      SP.tone(a, 'spx-ql-b', k >= 5 ? 'amber' : 'gray');
    }
  }));

  /* ======================= 4. Features, Benefits, Value ======================= */
  var CALLS = 8, CALL_H = 3, RATE = 6000, ERRS = 5, ERR_COST = 20000;
  var V1 = CALLS * CALL_H * RATE, V2 = ERRS * ERR_COST, VM = V1 + V2, VY = VM * 12;
  if (V1 !== 144000 || V2 !== 100000 || VM !== 244000 || VY !== 2928000) throw new Error('value-ladder: data drifted');
  S.push(SP.lesson({
    level: 'core', id: 'value-ladder', title: '機能、効果、価値', pillar: '価値', file: 'value-ladder.md',
    tag: '<b>機能</b>から<b>効果</b>へ、そして買い手が予算に書ける<b>価値</b>へと登ります。',
    code: [
      '# 機能、効果、価値',
      '顧客が買うのは機能ではなく成果',
      '',
      '# はしご',
      '- 機能：それが何か、何をするか',
      '- 効果：利用者にとって何が変わるか',
      '- 価値：会社にとっていくらになるか',
      '',
      '# 数字にする',
      '- 削減時間 × 時間単価',
      '- 防いだミス × 1 件あたりのコスト',
      '- 顧客自身の数字を使う',
      '',
      '# 相手の言葉で言う',
      '- 「〜できるので…」が機能を効果に変える',
      '- 価値の一つ一つをヒアリングで聞いた痛みに結びつける',
      '',
      '# 正直に',
      '- 前提を見せる',
      '- 疑われる大きな数字より、信頼される控えめな数字'
    ],
    html:
      svg(wire('spx-vl-w0', 'M 180 290 L 180 254') + wire('spx-vl-w1', 'M 180 170 L 180 134')) +
      I('spx-vl-f', 30, 292, '<div class="hd">機能</div>失敗したバッチ処理を自動で再実行', { w: 300, cls: 'card gray spx-c hidden' }) +
      I('spx-vl-b', 30, 172, '<div class="hd">効果</div>夜間バッチが誰も起こさずに終わる', { w: 300, cls: 'card blue spx-c hidden' }) +
      I('spx-vl-v', 30, 52, '<div class="hd">価値</div><span id="spx-vl-vt">それはいくらになる？</span>', { w: 300, cls: 'card green spx-c hidden' }) +
      I('spx-vl-c', 380, 30, '<div class="hd">月あたりの価値</div>' +
        '<div class="field" id="spx-vl-c1"><i>呼び出し：8 × 3 h × ¥6,000</i><b>¥144,000</b></div>' +
        '<div class="field" id="spx-vl-c2"><i>ミス：5 × ¥20,000</i><b>¥100,000</b></div>' +
        '<div class="field" id="spx-vl-c3"><i>月の合計</i><b>¥244,000</b></div>', { w: 390, cls: 'card green spx-c hidden' }) +
      I('spx-vl-src', 380, 186, '<span class="chip">呼び出し 8 回：相手の当番記録</span><span class="chip">¥6,000/h：相手の単価</span>', { w: 390, cls: 'row spx-chips hidden' }) +
      I('spx-vl-so', 380, 256, '自動再実行<b>なので</b>、夜間バッチの間もチームはぐっすり眠れます。', { w: 390, cls: 'spx-bub blue hidden' }) +
      I('spx-vl-tr', 380, 318, '<div class="spx-trow"><span>年 ¥2.9M · 相手の数字</span><div class="spx-bar"><i class="green" style="width:15%"></i></div><b>✓</b></div>' +
        '<div class="spx-trow"><span>年 ¥20M · 「業界平均」</span><div class="spx-bar"><i class="red" style="width:100%"></i></div><b>?</b></div>', { w: 390, cls: 'card gray spx-c hidden' }) +
      SP.moral('spx-vl-moral', '相手の数字で価値を売る'),
    steps: [
      { line: [0, 1], say: 'エンジニアは機能が好きです。でも買い手は<b>お金を使う</b>理由を説明しなければならず、機能一覧ではそれができません。' },
      { line: [3, 4], say: 'はしごの一番下から始めます。<b>機能</b>：失敗したバッチ処理が自動で再実行されます。' },
      { line: [5], say: '<b>効果</b>：人にとって何が変わる？ 夜間バッチが終わり、午前 3 時に誰も呼び出されません。' },
      { line: [6], say: '<b>価値</b>：会社にとっていくらになる？ 答えるには数字が要ります。' },
      { line: [8, 9], say: '削減時間 × 時間単価：呼び出し 8 回 × 3 時間 × ¥6,000 = 月 <b>¥144,000</b>。', wait: 3800 },
      { line: [10], say: '防いだミス × 1 件のコスト：5 × ¥20,000 = ¥100,000。合わせて<b>月 ¥244,000</b>、年に約 ¥2.9M です。', wait: 4000 },
      { line: [11], say: 'どの数字も<b>顧客自身</b>のデータから：当番の記録と時間単価です。' },
      { line: [13, 14, 15], say: '相手の言葉で言います。<b>「〜なので…」</b>が、機能と相手が話した痛みを結びます。' },
      { line: [17, 18, 19], say: '正直に。相手の数字からの控えめな ¥2.9M は、<b>疑われる</b>「業界平均」の ¥20M に勝ります。', wait: 3800 },
      { say: '相手の数字で<b>価値</b>を売りましょう。' }
    ],
    draw: function (a, k) {
      SP.stage(a, {
        'spx-vl-f': [0], 'spx-vl-b': [2], 'spx-vl-v': [3], 'spx-vl-c': [4], 'spx-vl-src': [6], 'spx-vl-so': [7], 'spx-vl-tr': [8], 'spx-vl-moral': [9]
      }, k);
      if (k >= 2) a.draw('spx-vl-w0'); else a.rm('spx-vl-w0', 'drawn');
      if (k >= 3) a.draw('spx-vl-w1'); else a.rm('spx-vl-w1', 'drawn');
      if (k >= 5) a.rm('spx-vl-c2 spx-vl-c3', 'spx-dim'); else a.add('spx-vl-c2 spx-vl-c3', 'spx-dim');
      a.text('spx-vl-vt', k >= 5 ? '<b>' + SP.yen(VY) + '</b>（年間）' : k >= 4 ? '<b>' + SP.yen(V1) + '</b>（月間、ここまで）' : 'それはいくらになる？');
      a.rm('spx-vl-f', 'glow'); if (k === 1) a.add('spx-vl-f', 'glow');
    }
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'presales-role': {
      facts: [
        ['アカウントエグゼクティブ（AE）', '顧客との関係、売上予測、取引条件を担う営業担当'],
        ['プリセールス / ソリューションエンジニア（SE）', '商談の技術専門家：ヒアリング、デモ、概念実証、ソリューション設計、見積'],
        ['技術面の勝利', '顧客の技術チームが、解決策がニーズを満たすと認めた時点'],
        ['パイプライン', '進行中のすべての商談と、それぞれの段階。ファネルは同じデータを段階ごとに描いたもの'],
        ['受注率', '受注数 ÷ ある段階（多くは提案）に達した商談数。どの段階かを必ず言う']
      ],
      pitfalls: [
        '歩く取扱説明書になる：なぜ大事かを聞かずに、機能の質問すべてに答える。',
        '商談に勝つためにロードマップの機能や期日を約束し、ツケをデリバリーに回す。',
        '失注を振り返る教訓ではなく、隠すべき失敗として扱う。'
      ],
      uses: [
        'ソフトウェアやクラウドのベンダーは、一定規模以上の商談に AE と SE を組ませる。',
        'システムインテグレーターは、プロジェクトの範囲決めや入札の技術部分にプリセールスを使う。',
        'サポート、コンサル、開発からプリセールスに移るエンジニアは多く、ビジネス力をつけて戻る人もいる。'
      ],
      interview: [
        { q: 'アカウントエグゼクティブとプリセールスエンジニアの違いは？', a: 'AE は関係、商談、価格を担います。SE は技術面の勝利を担います。問題を理解し、合うことを見せて証明し、解決策の範囲を正直に決めることです。' },
        { q: '顧客に、ない機能を求められました。何と言いますか？', a: '何のために必要かを聞き、別の方法で本当のニーズを満たせるか確かめます。無理なら、今はないとはっきり言います。製品部門の確認なしに約束はしません。' }
      ]
    },
    'discovery': {
      facts: [
        ['ヒアリング（ディスカバリー）の打ち合わせ', '何かを提案する前に、顧客の現状、問題、影響、目標を理解するための打ち合わせ'],
        ['SPIN', 'Neil Rackham による有名な質問モデル：状況、問題、示唆、解決の効果'],
        ['オープンな質問', 'はい・いいえで答えられない質問：「…のときはどうなりますか？」'],
        ['言い直し（プレイバック）', '聞いた内容を要約し、顧客が確認・修正できるようにすること'],
        ['発話の比率', '会話で各側が話す割合。ヒアリングでは顧客が一番多く話すべき']
      ],
      pitfalls: [
        '顧客に「見せてもらえますか？」と言われ、最初の打ち合わせでいきなりデモをする。',
        'あいまいな痛み（「遅い」）を、頻度、時間、コストを聞かずに受け入れる。',
        '台本どおりの質問を並べ、興味深い答えを深掘りしない。'
      ],
      uses: [
        'ヒアリングの数字が、提案書の価値の根拠になる。',
        '聞いた痛みが、デモで見せる 2〜3 の場面を決める。',
        '打ち合わせ後の言い直しメールが、問題の共通の記録になる。'
      ],
      interview: [
        { q: 'ヒアリングの打ち合わせはどう進めますか？', a: '仮説をいくつか用意し、現状から問題、影響、望む結果へとオープンな質問をし、痛みを数字にし、言い直して確認し、日付つきの次の一歩に合意します。' },
        { q: '顧客がデモだけを求めています。どうしますか？', a: '短い概要を見せ、そのあと 2〜3 の質問をして、相手にとって大事なところをデモで見せます。相手の時間の節約になると説明すれば、多くの人は受け入れます。' }
      ]
    },
    'qualification': {
      facts: [
        ['BANT', '予算、決裁権、必要性、時期：最初の簡単な見極め'],
        ['MEDDICC', '指標、経済的購買者、判断基準、決定プロセス、痛みの特定、チャンピオン、競合'],
        ['経済的購買者', '支出を承認できる人。最初に会う人より上の立場のことが多い'],
        ['チャンピオン', '顧客社内であなたの解決策を望み、社内手続きを手伝ってくれる人'],
        ['関係を保つ（ナーチャリング）', '準備ができていない見込み客と、デモや PoC の時間を使わずに連絡を保つ']
      ],
      pitfalls: [
        '友好的な会話をすべて有望案件と呼び、売上予測が願望になる。',
        '見極めを一度きりの関門とし、商談が進むたびに見直さない。',
        '早く切りすぎる：「予算がない」は「まだない」のこともある。切らずに関係を保つ。'
      ],
      uses: [
        '営業チームは毎週のパイプライン会議で見極めの点数を確認する。',
        'SE のマネージャーは、どの商談に概念実証をするかの判断に使う。',
        'CRM ツールには、大きな案件ごとに MEDDICC の項目があることが多い。'
      ],
      interview: [
        { q: 'MEDDICC は BANT に何を加えますか？', a: '決定がどう行われるかを見ます。根拠となる指標、経済的購買者、判断基準と決定プロセス、痛み、チャンピオン、競合です。大きく長い商談に向いています。' },
        { q: '営業の相方が、予算のない商談で PoC をしたがっています。どうしますか？', a: 'まず足りない事実を聞きます。予算を持つのは誰で、いつ決まるのか。見極めが進むまでは、相手に合わせたデモなど軽い一歩を提案します。' }
      ]
    },
    'value-ladder': {
      facts: [
        ['機能', '製品が何か、何をするか'],
        ['効果', 'その機能によって利用者にとって何が変わるか'],
        ['価値', 'その変化が会社にとっていくらになるか。できればお金か時間で'],
        ['ビジネスケース', '購入のコストと価値を比べる短い文書'],
        ['回収期間', 'コスト ÷ 月あたりの価値 = 購入が元を取るまでの月数']
      ],
      pitfalls: [
        '顧客が確かめられないベンダーや「業界」の数字を使う。',
        'あり得る効果をすべて足し、信じられない合計にする。',
        '前提を隠す。買い手の財務部門はどうせ見つける。'
      ],
      uses: [
        'チャンピオンは、あなたの価値の数字を社内の稟議に写す。',
        '価値の根拠が、どの機能にデモの時間を使うかを決める。',
        '稼働後に同じ数字を測り直し、価値が本物だったことを示す。'
      ],
      interview: [
        { q: '機能を価値に変えてください：「シングルサインオン」。', a: '機能：SSO。効果：社員のログインは一つになり、IT のパスワードリセットが減ります。価値：たとえば月のパスワード問い合わせ件数 × 1 件の分数 × 時間単価。ヘルプデスクの数字を使います。' },
        { q: 'なぜ顧客自身の数字を使うのですか？', a: '信頼でき、社内で説明できるからです。誰も認めない大きな数字より、信じられる小さな数字のほうが価値があります。' }
      ]
    }
  });
})();
