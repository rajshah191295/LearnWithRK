/* Communication & Influence track — Real world lessons (level 'pro'): briefing a senior leader,
 * the one-page proposal, communicating in a crisis.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); each step highlights the
 * note line(s) it illustrates (0-indexed, looked up by text with `at`, which throws if a line is missing).
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest), so a
 * deep link or fast-forward lands on the same picture as live playback.
 * People are simple schematic SVG figures; all names and companies are fictional.
 * CSS: realworld.css (every class and id prefixed cm4-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };

  /* step line lookup: at('text a', 'text b') -> index (or array of indexes) of the first note line containing each text */
  var finder = function (lines, who) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error('communication realworld ' + who + ': note line not found: ' + arguments[k]);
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
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var sum = function (arr, f) { return arr.reduce(function (s, v) { return s + (f ? f(v) : v); }, 0); };
  var money = function (n) { return '$' + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var clock = function (m) { var t = 540 + m; return ('0' + Math.floor(t / 60)).slice(-2) + ':' + ('0' + (t % 60)).slice(-2); };

  /* ---- a person: head, body, eyes, three mouths (ok / happy / sad), optional tie for managers ---- */
  var FIG = '<svg class="cm4-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="cm4-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<path class="cm4-tie" d="M32 40 L28.5 46 L32 58 L35.5 46 Z"/>' +
    '<circle class="cm4-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="cm4-eye" cx="27" cy="18.5" r="1.8"/><circle class="cm4-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="cm4-mo cm4-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="cm4-mo cm4-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="cm4-mo cm4-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b>' + name + '</b>' + (role ? '<small>' + role + '</small>' : ''), { w: 64, cls: 'cm4-fig ' + (cls || 'gray') + ' hidden' });
  };
  var mood = function (a, id, m) { a.rm(id, 'cm4-hap cm4-sad'); if (m) a.add(id, 'cm4-' + m); };
  /* speech bubble; tail: bl / br (down-left / down-right) */
  var bub = function (id, x, y, w, tail, cls) { return I(id, x, y, '', { w: w, cls: 'cm4-bub cm4-' + tail + ' ' + (cls || 'gray') + ' hidden' }); };

  var S = [];

  /* ======================= 1. Briefing a senior leader ======================= */
  var ebCode = [
    '# 上級リーダーへのブリーフィング · 2 分',
    '結論を最初に：要点を 1 文で言う',
    '相手にとっての意味：なぜ相手にとって重要か',
    'ひと目でわかるステータス：緑 / 黄 / 赤',
    'リスク：起こりうる問題 + 自分たちの対応',
    '依頼：明確な決定 1 つ、または必要な支援',
    '次のステップ：何が、いつ起きるか',
    '',
    '# 臨む前に',
    '- 経緯は削る。詳細は補足メモへ',
    '- 数字は丸める。時間を計る',
    '',
    '# 会議の場で',
    '- 聞かれた質問に簡潔に答える',
    '- 「まだわかりません。15 時までに確認します」',
    '- 締め：決定事項を繰り返す',
    '- 当日中に書面でフォローアップ'
  ];
  var ebAt = finder(ebCode, 'executive-briefing');
  /* project facts (fixed data) — every number on stage is derived from these */
  var EB = { plan: 7, launch: 14, pilots: 10, bugs: 14, fixed: 11, budget: 92, scope: 95 };
  var EB_OPEN = EB.bugs - EB.fixed, EB_SLIP = EB.launch - EB.plan, EB_LATE = EB.launch - EB.pilots;
  if (EB_OPEN !== 3 || EB_SLIP !== 7 || EB_LATE !== 4) throw new Error('executive-briefing: project data');
  /* Sam's messy notes, in the order things happened, and where each one ends up */
  var EB_NOTES = [
    ['1 月にキックオフ、チームは 6 人', 'cut'],
    ['2 月 3 日：ベンダーが API を変更', 'risk'],
    ['同期モジュールを作り直した（2 週間）', 'back'],
    ['テストでバグ ' + EB.bugs + ' 件を発見、 ' + EB.fixed + ' 件を修正', 'stat'],
    ['リリースは 3 月 ' + EB.launch + ' 日になりそう。当初予定は 3 月 ' + EB.plan + ' 日', 'head'],
    ['パイロット顧客 2 社の開始日は 3 月 ' + EB.pilots + ' 日', 'so'],
    ['テスター不足。Platform チームに 2 人の空き', 'ask'],
    ['予算 ' + EB.budget + '% 消化、スコープ ' + EB.scope + '% 完了', 'stat']
  ];
  /* slot key -> [order in the briefing, tag text, tone] */
  var EB_SLOT = {
    head: [0, '→ 結論', 'blue'], so: [1, '→ 相手にとっての意味', 'purple'], stat: [2, '→ ステータス', 'green'],
    risk: [3, '→ リスク', 'amber'], ask: [4, '→ 依頼', 'red'], next: [5, '→ 次のステップ', 'gray'],
    cut: [5, '✗ カット', 'gray'], back: [5, '→ 補足メモ', 'gray']
  };
  var EB_RAG = [['スコープ', EB.scope + '% 完了', 'green'], ['期間', '+1 週間', 'amber'], ['予算', EB.budget + '% 消化', 'green'], ['品質', EB_OPEN + ' 件のバグが未解決', 'amber']];
  var EB_ROWS = [
    ['head', '結論', 'リリースは 1 週間延びて <b>3 月' + EB.launch + ' 日</b> になります。この日程を守るには <b>テスター 2 人</b>が必要です。'],
    ['so', '相手にとっての意味', 'パイロット顧客 2 社の開始が ' + EB_LATE + ' 日遅れます。今週中に私から先方に伝えます。'],
    ['stat', 'ステータス', '<span class="cm4-rag">' + EB_RAG.map(function (r) { return '<span class="chip ' + r[2] + '">' + r[0] + ' · ' + r[1] + '</span>'; }).join('') + '</span>'],
    ['risk', 'リスク', 'ベンダーの API が再び変わる可能性 → 契約テスト + 毎週のベンダー定例。'],
    ['ask', '尋ねる', 'Platform チームからテスター 2 人を 2 週間、承認してください — <b>金曜までに</b>。'],
    ['next', '次のステップ', 'Go / No-Go 判断は 3 月 ' + (EB.launch - 1) + ' 日。その後メモをお送りします。']
  ];
  /* the 2-minute budget, in seconds */
  var EB_TIME = [['head', 15, 'blue'], ['so', 15, 'purple'], ['stat', 20, 'green'], ['risk', 20, 'amber'], ['ask', 20, 'red'], ['next', 10, 'gray'], ['q', 20, 'gray']];
  var EB_STORY = [20, 25, 30, 30];   /* seconds of history Sam spends before reaching the point */
  if (sum(EB_TIME, function (t) { return t[1]; }) !== 120 || sum(EB_STORY) !== 105) throw new Error('executive-briefing: time data');
  var EB_TW = 344, EB_PX = EB_TW / 120;
  var mmss = function (s) { return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); };
  var ebTimer = function (n) {
    /* n < 0: story-first draft; otherwise the first n briefing segments are used */
    var segs, used, cap;
    if (n < 0) {
      used = sum(EB_STORY);
      segs = '<i class="gray cm4-hatch" style="width:' + Math.round(used * EB_PX) + 'px">経緯</i>';
      cap = '<b>' + mmss(used) + '</b> を経緯に費やしても、まだ要点に届かない';
    } else {
      var part = EB_TIME.slice(0, n);
      used = sum(part, function (t) { return t[1]; });
      segs = part.map(function (t) { return '<i class="' + t[2] + '" style="width:' + Math.round(t[1] * EB_PX) + 'px"></i>'; }).join('');
      cap = n === EB_TIME.length - 1 ? '<b>' + mmss(used) + '</b> + 質疑 0:20 = 2:00'
        : n === EB_TIME.length ? '質疑も収まる：<b>2:00</b>' : '<b>' + mmss(used) + '</b> 使用（2:00 中）';
    }
    return '<div class="cm4-tcap">⏱ ' + cap + '</div><div class="cm4-tbar">' + segs + '</div>';
  };
  /* tags on Sam's notes: show where each note went, for slots up to `upto` */
  var ebTags = function (a, upto) {
    EB_NOTES.forEach(function (nt, k) {
      var s = EB_SLOT[nt[1]], on = s[0] <= upto;
      a.text('e1-t' + k, on ? s[1] : '');
      tone(a, 'e1-t' + k, on ? s[2] : null);
      if (on) a.add('e1-n' + k, 'cm4-used'); else a.rm('e1-n' + k, 'cm4-used');
      if (on && nt[1] === 'cut') a.add('e1-n' + k, 'cm4-cut'); else a.rm('e1-n' + k, 'cm4-cut');
    });
  };
  var ebRows = function (a, upto) {
    EB_ROWS.forEach(function (r, k) {
      if (k <= upto) a.rm('e1-r' + k, 'cm4-off'); else a.add('e1-r' + k, 'cm4-off');
      if (k === upto) a.add('e1-r' + k, 'cm4-now'); else a.rm('e1-r' + k, 'cm4-now');
    });
  };
  var EB_ALL = ['e1-notes', 'e1-brief', 'e1-tm', 'e1-sam', 'e1-dana', 'e1-bd', 'e1-bs', 'e1-mail', 'e1-moral'];
  var EB_TALK = 'e1-sam e1-dana e1-bd e1-bs e1-tm';
  var ebBuild = function (k) {
    return function (a) {
      a.move('e1-notes', 30, 16);
      ebTags(a, k); ebRows(a, k);
      a.text('e1-tm', ebTimer(k + 1));
      paint(a, EB_ALL, 'e1-notes e1-brief e1-tm');
      a.flash('e1-r' + k);
    };
  };
  S.push({
    level: 'pro', id: 'executive-briefing', title: '上級リーダーへのブリーフィング', pillar: '上層部向け', file: 'briefing.md',
    tag: '忙しいリーダーとの 2 分間：<b>結論ファースト</b>、次にステータス、リスク、そして明確な依頼を 1 つ。',
    code: ebCode.join('\n'),
    html: I('e1-notes', 420, 48, '<div class="hd">Sam のメモ · 起きた順</div>' + EB_NOTES.map(function (nt, k) {
      return '<div id="e1-n' + k + '" class="cm4-note"><span>' + nt[0] + '</span><em id="e1-t' + k + '" class="cm4-mt"></em></div>';
    }).join(''), { w: 370, cls: 'card gray hidden' }) +
      I('e1-brief', 414, 40, '<div class="hd">2 分間のブリーフィング</div>' + EB_ROWS.map(function (r, k) {
        return '<div id="e1-r' + k + '" class="cm4-brow cm4-off ' + EB_SLOT[r[0]][2] + '"><i>' + r[1] + '</i><span>' + r[2] + '</span></div>';
      }).join(''), { w: 362, cls: 'card blue hidden' }) +
      I('e1-tm', 30, 330, '', { w: 370, cls: 'cm4-tmr hidden' }) +
      fig('e1-dana', 50, 214, 'Dana', 'VP', 'purple cm4-mgr') +
      fig('e1-sam', 320, 214, 'Sam', 'プロジェクトリーダー', 'blue') +
      bub('e1-bd', 30, 26, 340, 'bl', 'purple') +
      bub('e1-bs', 40, 118, 350, 'br', 'blue') +
      I('e1-mail', 30, 40, '', { w: 370, cls: 'card green cm4-mail hidden' }) +
      moral('e1-moral', '要点から話し、依頼は 1 つ、そして書面でフォローアップ'),
    steps: [
      { line: ebAt('# 上級リーダーへのブリーフィング'), say: 'VP の Dana の持ち時間は <b>2 分</b>。Sam は話を最初から始めてしまい、要点に届く前に時間切れになります。', run: function (a) {
        a.move('e1-notes', 420, 48); ebTags(a, -1); ebRows(a, -1);
        a.text('e1-bd', '「取締役会の前に 2 分だけあります。状況は？」');
        a.text('e1-bs', '「ええと、1 月に 6 人のチームでキックオフして、それから 2 月にベンダーが…」');
        a.text('e1-tm', ebTimer(-1));
        mood(a, 'e1-dana', 'sad'); mood(a, 'e1-sam', null);
        paint(a, EB_ALL, EB_TALK + ' e1-notes');
      }, wait: 4200 },
      { line: ebAt('結論を最初に'), say: '<b>結論ファースト</b>：ニュースと必要なことを 1 文で。メモの中から探すと、5 番目の項目でした。', run: ebBuild(0), wait: 3800 },
      { line: ebAt('相手にとっての意味'), say: '<b>相手にとっての意味</b>：なぜ<b>相手</b>にとって重要かを伝えます。ここでは、パイロット顧客 2 社の開始が 4 日遅れることです。', run: ebBuild(1), wait: 3600 },
      { line: ebAt('ひと目でわかるステータス'), say: '<b>ひと目でわかるステータス</b>：4 つの色付きチップは、20 秒で詳細な段落以上のことを伝えます。', run: ebBuild(2), wait: 3600 },
      { line: ebAt('リスク：'), say: '<b>リスク</b>：何がうまくいかない可能性があるかを示し、同時に自分たちの対応も伝えます。', run: ebBuild(3), wait: 3600 },
      { line: ebAt('依頼：'), say: '<b>依頼</b>：期日つきの明確な決定を 1 つ。明確な依頼なら、リーダーはすぐに動けます。', run: ebBuild(4), wait: 3600 },
      { line: ebAt('次のステップ：', '- 経緯は削る', '- 数字は丸める'), say: '<b>次のステップ</b>で報告を締めます。経緯はカットし、作り直しの話は補足メモへ。全体が余裕をもって時間内に収まります。', run: ebBuild(5), wait: 4200 },
      { line: ebAt('- 聞かれた質問に', '- 「まだわかりません'), say: '会議の場では、<b>聞かれた質問</b>に簡潔に答えます。わからなければ正直にそう言い、回答する時刻を伝えます。', run: function (a) {
        ebTags(a, 5); ebRows(a, 5); a.rm('e1-r5', 'cm4-now');
        a.text('e1-tm', ebTimer(EB_TIME.length));
        a.text('e1-bd', '「Platform は本当にテスターを 2 人出せるの？」');
        a.text('e1-bs', '「まだわかりません。先方のリーダーに確認して、15 時までにご連絡します。」');
        mood(a, 'e1-dana', null); mood(a, 'e1-sam', null);
        paint(a, EB_ALL, EB_TALK + ' e1-brief');
      }, wait: 4200 },
      { line: ebAt('- 締め：決定事項を', '- 当日中に書面で'), say: '最後に決定事項を繰り返し、その日のうちに<b>書面で送ります</b>。', run: function (a) {
        ebTags(a, 5); ebRows(a, 5); a.rm('e1-r5', 'cm4-now');
        a.text('e1-tm', ebTimer(EB_TIME.length));
        a.text('e1-mail', '<div class="hd">フォローアップ · 当日</div>' +
          '<div class="cm4-li"><b>件名：</b>決定 — テスター 2 人承認、リリースは 3 月 ' + EB.launch + ' 日</div>' +
          '<div class="cm4-li">Dana さん、ありがとうございます。合意どおり、Platform からテスター 2 人を 2 週間お借りします。</div>' +
          '<div class="cm4-li">次のステップ：3 月 ' + (EB.launch - 1) + ' 日に Go / No-Go 判断。その際に改めてご報告します。</div>');
        mood(a, 'e1-dana', 'hap');
        paint(a, EB_ALL, 'e1-brief e1-mail e1-tm e1-moral');
      }, wait: 4200 }
    ]
  });

  /* ======================= 2. The one-page proposal ======================= */
  var opCode = [
    '# 1 ページ提案書',
    'タイトル = 求める決定',
    '要約：課題・提案・依頼を 3 行で',
    '',
    '# 短い 6 つのセクション',
    '1. 課題 — 根拠とともに',
    '2. 提案 — 何を、誰が、いつ',
    '3. 効果とコスト — 数字で',
    '4. 選択肢の比較（「何もしない」を含む）',
    '5. リスク — どう対処するか',
    '6. 依頼 + 次のステップ（期日つき）',
    '',
    '# 検証する',
    '- 30 秒の流し読み：タイトル + 要約 + 依頼',
    '- 形容詞は削り、数字は残す',
    '- 詳細は付録へ'
  ];
  var opAt = finder(opCode, 'one-page-proposal');
  /* the business case (fixed data) */
  var OP = { tickets: 1200, statusPct: 40, wait: 26, target: 8, agents: 10, hrs: 3, weeks: 48, rate: 40, setup: 6000, yearly: 18000 };
  var OP_STATUS = OP.tickets * OP.statusPct / 100;
  var OP_SAVE = OP.agents * OP.hrs * OP.weeks * OP.rate;
  var OP_COST = OP.setup + OP.yearly;
  var OP_NET = OP_SAVE - OP_COST;
  var OP_PAYBACK = Math.ceil(OP_COST / (OP_SAVE / 12));
  if (OP_STATUS !== 480 || OP_SAVE !== 57600 || OP_COST !== 24000 || OP_NET !== 33600 || OP_PAYBACK !== 5) throw new Error('one-page-proposal: business data');
  var OP_START = new Date(2027, 3, 1), OP_END = new Date(2027, 3, 29);
  if ((OP_END - OP_START) / 864e5 !== 28) throw new Error('one-page-proposal: pilot dates');
  var OP_OPTS = [
    ['A · 何もしない', '$0', OP.wait + ' h', 'red'],
    ['B · 担当者を 2 人採用', '$110k/年', '~10 h', 'amber'],
    ['C · パイロット ✓', '$' + OP_COST / 1000 + 'k（1 年目）', '< 10 h', 'green']
  ];
  var OP_SECS = [
    ['title', '', '4 週間のセルフサービス・パイロットを承認 (' + money(OP_COST) + ')'],
    ['sum', '要約', '顧客は最初の返信まで ' + OP.wait + ' 時間待っています。 ' + OP.statusPct + '% が「注文はどこ？」という問い合わせです。ヘルプセンター + 自動返信で 10 時間未満に短縮できます。依頼： ' + money(OP_COST) + ' + 4 月 1 日からのパイロット。'],
    ['prob', '1 · 課題', '最初の返信まで ' + OP.wait + ' 時間 (目標 ' + OP.target + ' h). ' + OP_STATUS + ' / ' + OP.tickets.toLocaleString('en-US') + ' 件の月間チケットが注文状況の問い合わせ。'],
    ['prop', '2 · 提案', 'ヘルプセンター + 注文状況の自動返信。責任者：Rina（サポートリーダー）。パイロット：1 製品ライン、4 週間。'],
    ['ben', '3 · 効果とコスト', '年間 ' + money(OP_SAVE) + ' の削減。費用は初期 ' + money(OP.setup) + ' + 年額 ' + money(OP.yearly) + '。約' + OP_PAYBACK + ' か月で回収。'],
    ['opt', '4 · 選択肢', '<span class="cm4-opts">' + OP_OPTS.map(function (o) {
      return '<span class="' + o[3] + '"><b>' + o[0] + '</b><em>' + o[1] + ' · 待ち ' + o[2] + '</em></span>';
    }).join('') + '</span>'],
    ['risk', '5 · リスク', '顧客が使わない → まずパイロットで利用状況を測定。担当者の不安 → 浮いた時間は複雑な案件に回す。'],
    ['ask', '6 · 依頼', '<b>3 月 15 日までに決定：</b> ' + money(OP_COST) + ' とパイロットの承認。4 月 1 日キックオフ、4 月 29 日に結果報告。']
  ];
  var OP_SIDE = [
    ['誰が読むか？', 'Lee（オペレーション責任者）：会議の合間の 5 分で、ページの上部だけを見て決めます。1 ページの提案書は、何が重要かを<b>あなた</b>に選ばせます。'],
    ['タイトル = 決定', '「サポート改善」ではなく、求める決定そのものをタイトルに。要約では課題・提案・依頼を 3 行で伝えます。'],
    ['課題と根拠', '読み手が確認できる数字を。「大きな」「ひどい」といった形容詞は不要です。26 時間という数字がすべてを語ります。'],
    ['提案', '具体的に何を、誰が責任を持ち、いつ行うか。小さな<b>パイロット</b>なら「はい」と言いやすくなります。'],
    ['効果とコスト', '<div class="cm4-calc">' +
      '<div>' + OP.agents + ' 人 × ' + OP.hrs + ' h × ' + OP.weeks + ' 週 × $' + OP.rate + '</div><div>= <b>' + money(OP_SAVE) + '</b>（年間削減額）</div>' +
      '<div>費用 ' + money(OP.setup) + ' + ' + money(OP.yearly) + ' = <b>' + money(OP_COST) + '</b></div>' +
      '<div>1 年目の純効果：<b>' + money(OP_NET) + '</b></div>' +
      '<div>' + money(OP_COST) + ' ÷ ' + money(OP_SAVE / 12) + '/月 ≈ <b>' + OP_PAYBACK + ' か月</b></div></div>'],
    ['検討した選択肢', '必ず<b>何もしない</b>を含めます。現実的な代替案を示すと、よく考えたこと、そしてなぜ自分の案が最善かが読み手に伝わります。'],
    ['リスク', '読み手より先にリスクを挙げ、それぞれに対策を添えます。信頼につながります。'],
    ['依頼', '何を、いつまでに決めてほしいか、そして次に何が起きるか。期日がなければ、提案はいつまでも待たされます。'],
    ['30 秒流し読みテスト', 'タイトル、要約、依頼だけを読みます。それだけで Lee は「はい」と言えるでしょうか？ 言えなければ書き直します。']
  ];
  if (OP_SIDE.length !== OP_SECS.length + 1) throw new Error('one-page-proposal: side notes');
  /* sections 0..upto are filled; `now` (array of indexes) are highlighted */
  var opSecs = function (a, upto, now) {
    OP_SECS.forEach(function (s, k) {
      var on = upto === 'skim' ? now.indexOf(k) >= 0 : k <= upto;
      if (on) a.rm('p2-s' + k, 'cm4-off'); else a.add('p2-s' + k, 'cm4-off');
      if (now.indexOf(k) >= 0) a.add('p2-s' + k, 'cm4-now'); else a.rm('p2-s' + k, 'cm4-now');
    });
  };
  var opSide = function (a, k) { a.text('p2-side', '<div class="hd">' + OP_SIDE[k][0] + '</div><div class="cm4-p">' + OP_SIDE[k][1] + '</div>'); };
  var OP_ALL = ['p2-page', 'p2-side', 'p2-moral'];
  /* section k (the title step also fills the summary); side note k+1 for the title, k otherwise */
  var opStep = function (k, line, say, wait) {
    var upto = k === 0 ? 1 : k, now = k === 0 ? [0, 1] : [k];
    return { line: line, say: say, run: function (a) {
      opSecs(a, upto, now); opSide(a, k === 0 ? 1 : k);
      paint(a, OP_ALL, 'p2-page p2-side');
      now.forEach(function (j) { a.flash('p2-s' + j); });
    }, wait: wait || 3800 };
  };
  var OP_SKIM = [0, 1, OP_SECS.length - 1];
  S.push({
    level: 'pro', id: 'one-page-proposal', title: '1 ページ提案書', pillar: '書く', file: 'proposal.md',
    tag: '決定に必要なすべてを <b>1 ページ</b>に：課題、提案、数字、選択肢、リスク、そして期日つきの依頼。',
    code: opCode.join('\n'),
    html: I('p2-page', 24, 12, OP_SECS.map(function (s, k) {
      return '<div id="p2-s' + k + '" class="cm4-sec cm4-off' + (k === 0 ? ' cm4-title' : '') + '">' + (s[1] ? '<i>' + s[1] + '</i>' : '') + '<span>' + s[2] + '</span></div>';
    }).join(''), { w: 476, cls: 'cm4-page hidden' }) +
      I('p2-side', 516, 56, '', { w: 262, cls: 'card purple hidden' }) +
      moral('p2-moral', '1 ページ、1 つの決定、確認できる数字'),
    steps: [
      { line: opAt('# 1 ページ提案書'), say: 'Rina はサポートのパイロットの予算を求めています。読み手はページの上部で判断するので、ページの形は決まっています。', run: function (a) {
        opSecs(a, -1, []); opSide(a, 0);
        paint(a, OP_ALL, 'p2-page p2-side');
      }, wait: 3800 },
      opStep(0, opAt('タイトル =', '要約：'), '<b>タイトルは求める決定</b>そのもの。要約では課題・提案・依頼を 3 行で伝えます。'),
      opStep(2, opAt('1. 課題'), '根拠のある<b>課題</b>：26 時間の待ち時間と、月 480 件の注文状況チケット。'),
      opStep(3, opAt('2. 提案'), '<b>提案</b>：何を、誰が責任を持ち、いつ行うか。承認しやすい小さなパイロットとして。'),
      opStep(4, opAt('3. 効果'), '数字で示す<b>効果とコスト</b>：$24,000 に対して年間 $57,600 の削減、約 5 か月で回収。', 4400),
      opStep(5, opAt('4. 選択肢'), '「何もしない」を含む<b>検討した選択肢</b>で、自分の案が優れている理由を示します。'),
      opStep(6, opAt('5. リスク'), '<b>リスク</b>には、それぞれ対策を。読み手より先に挙げましょう。'),
      opStep(7, opAt('6. 依頼'), '<b>依頼</b>：決定、期日、そして次のステップ。'),
      { line: opAt('- 30 秒の流し読み', '- 形容詞は削り', '- 詳細は'), say: '<b>流し読みテスト</b>：タイトル + 要約 + 依頼だけで「はい」と言えるべきです。それ以外はすべて補足です。', run: function (a) {
        opSecs(a, 'skim', OP_SKIM); opSide(a, OP_SIDE.length - 1);
        paint(a, OP_ALL, 'p2-page p2-side p2-moral');
      }, wait: 4400 }
    ]
  });

  /* ======================= 3. Communicating in a crisis ======================= */
  var ccCode = [
    '# 危機のときのコミュニケーション',
    '完璧さより速さ：最初の発信は数分以内に',
    '',
    '# 第 1 報 · 4 つの要素',
    '1. 何が起きたか（わかっていること）',
    '2. 誰が影響を受けるか',
    '3. 対応状況（いま何をしているか）',
    '4. 次の更新はいつか',
    '',
    '# ルール',
    '- 事実だけを伝え、まだわからないことはそう言う',
    '- 発信者は 1 人、情報源は 1 つ',
    '- 同じ事実を、相手に合わせて伝える',
    '- 決まったリズムで更新する（新情報がなくても）',
    '- 誠実に謝罪し、責任を転嫁しない',
    '',
    '# 事後',
    '- 「解決」の連絡：何が起きたか・影響・対策・次',
    '- 非難しないレビュー → 何を変えるか'
  ];
  var ccAt = finder(ccCode, 'crisis-communication');
  /* incident timeline, minutes after 09:00: [minutes, short label, tone] */
  var CC_EV = [[5, '発生', 'red'], [12, 'アラート', 'red'], [20, '第 1 報', 'blue'], [50, '更新', 'blue'], [80, '更新', 'blue'], [101, '復旧', 'green'], [110, '解決', 'green']];
  var CC_MSGS = [2, 3, 4, 6];   /* indexes of the events that are messages */
  var CC_REPLY = CC_EV[2][0] - CC_EV[1][0];
  var CC_GAPS = CC_MSGS.slice(1).map(function (e, k) { return CC_EV[e][0] - CC_EV[CC_MSGS[k]][0]; });
  var CC_DOWN = CC_EV[5][0] - CC_EV[0][0];
  if (CC_REPLY !== 8 || CC_REPLY > 10 || CC_GAPS.some(function (g) { return g > 30; }) || CC_DOWN !== 96) throw new Error('crisis-communication: timeline data');
  var CC_DUR = Math.floor(CC_DOWN / 60) + ' 時間 ' + (CC_DOWN % 60) + ' 分';
  var CC_X0 = 20, CC_PX = 700 / 120;
  var ccX = function (m) { return Math.round(CC_X0 + m * CC_PX); };
  var CC_FIRST = [
    ['何が起きたか', '本日 ' + clock(CC_EV[0][0]) + '以降、チェックアウトでのカード決済の多くが失敗しています。'],
    ['影響を受ける人', 'カードで支払うお客様。すでに完了した注文は問題ありません。'],
    ['対応状況', 'チームが現在対応中です。時間をおいて再度お試しいただくか、ウォレット決済をご利用ください。'],
    ['次回の更新', '遅くとも ' + clock(CC_EV[3][0]) + ' まで。復旧すればそれより早くお知らせします。']
  ];
  var CC_AUD = [
    ['顧客', 'blue', ['今どうすればいい？', '時間をおいて再試行するか、ウォレットで支払う', 'お客様の注文データは安全です']],
    ['社内チーム', 'green', ['どこを見ればいい？', 'チャネルは 1 つ：#incident', 'サポートはステータスページの文面を使う']],
    ['リーダー', 'purple', ['規模は？ 期間は？', 'カード決済が停止、開始 ' + clock(CC_EV[0][0]), '判断：メールキャンペーンを一時停止するか？']]
  ];
  var CC_CH = [['サポートチーム', 44], ['SNS', 98], ['営業', 152], ['リーダー', 206]];
  var CC_REVIEW = [
    '何が起きたか、分単位で？',
    'それぞれの判断は、その時点ではなぜ妥当だったのか？',
    '何が発見や修正を難しくしたか？',
    '何を変えるか — 担当者 + 期日は？'
  ];
  var ccTl = function (a, upto, gaps) {
    CC_EV.forEach(function (e, k) {
      if (k <= upto) a.rm('c3-e' + k, 'cm4-off'); else a.add('c3-e' + k, 'cm4-off');
      if (k === upto) a.add('c3-e' + k, 'cm4-now'); else a.rm('c3-e' + k, 'cm4-now');
    });
    if (gaps) a.show(ids('c3-g', CC_GAPS.length)); else a.hide(ids('c3-g', CC_GAPS.length));
  };
  var ccPair = function (a, hb, bad, hg, good) {
    a.text('c3-bad', '<div class="hd">✗ ' + hb + '</div><div class="cm4-quote">' + bad + '</div>');
    a.text('c3-good', '<div class="hd">✓ ' + hg + '</div><div class="cm4-quote">' + good + '</div>');
  };
  var ccWires = function (a, on) { range(CC_CH.length).forEach(function (k) { if (on) a.draw('c3-w' + k); else a.rm('c3-w' + k, 'drawn'); }); };
  var CC_ALL = ['c3-tl', 'c3-alarm', 'c3-msg', 'c3-side', 'c3-bad', 'c3-good', 'c3-mei', 'c3-page', 'c3-same', 'c3-done', 'c3-rev', 'c3-moral']
    .concat(ids('c3-r', 3), ids('c3-ch', CC_CH.length), ids('c3-a', CC_AUD.length));
  var ccMsg = function (a, rows, head) {
    a.text('c3-msg', '<div class="hd">' + head + '</div>' + rows.map(function (r, k) {
      return '<div class="cm4-mrow"><i>' + (k + 1) + '</i><span><b>' + r[0] + '</b> ' + r[1] + '</span></div>';
    }).join(''));
  };
  S.push({
    level: 'pro', id: 'crisis-communication', title: '危機のときのコミュニケーション', pillar: '危機対応', file: 'incident-comms.md',
    tag: '問題が起きたら：<b>早く</b>話し、<b>事実</b>に徹し、<b>発信者は 1 人</b>にして、決まったリズムで更新します。',
    code: ccCode.join('\n'),
    html: svg(CC_CH.map(function (c, k) {
      return wire('c3-w' + k, 'M 392 150 C 430 150, 430 ' + (c[1] + 16) + ', 466 ' + (c[1] + 16), {});
    }).join('')) +
      I('c3-tl', 30, 318, '<div class="cm4-axis"></div>' + CC_EV.map(function (e, k) {
        return '<div id="c3-e' + k + '" class="cm4-ev cm4-off ' + e[2] + '" style="left:' + ccX(e[0]) + 'px"><em>' + e[1] + '</em><i></i><small>' + clock(e[0]) + '</small></div>';
      }).join('') + CC_GAPS.map(function (g, k) {
        var x0 = ccX(CC_EV[CC_MSGS[k]][0]), x1 = ccX(CC_EV[CC_MSGS[k + 1]][0]);
        return '<div id="c3-g' + k + '" class="cm4-gap hidden" style="left:' + x0 + 'px;width:' + (x1 - x0) + 'px">' + g + ' 分</div>';
      }).join(''), { w: 740, h: 70, cls: 'cm4-tline hidden' }) +
      I('c3-alarm', 30, 24, '<div class="hd">⚠ ' + clock(CC_EV[1][0]) + ' · アラート</div><div class="cm4-p">チェックアウトでのカード決済が失敗しています。原因：不明。</div>', { w: 290, cls: 'card red hidden' }) +
      bub('c3-r0', 360, 50, 300, 'bl', 'gray') + bub('c3-r1', 380, 132, 300, 'br', 'gray') + bub('c3-r2', 340, 214, 300, 'bl', 'gray') +
      I('c3-msg', 30, 14, '', { w: 450, cls: 'card blue hidden' }) +
      I('c3-side', 506, 56, '', { w: 270, cls: 'card gray hidden' }) +
      I('c3-bad', 30, 48, '', { w: 360, h: 160, cls: 'card red hidden' }) +
      I('c3-good', 410, 48, '', { w: 360, h: 160, cls: 'card green hidden' }) +
      fig('c3-mei', 80, 104, 'Mei', 'インシデント責任者', 'purple cm4-mgr') +
      I('c3-page', 212, 104, '<div class="hd">ステータスページ</div><div class="cm4-p">唯一の信頼できる情報源 — 全員がここにリンク</div>', { w: 180, cls: 'card purple hidden' }) +
      CC_CH.map(function (c, k) { return I('c3-ch' + k, 470, c[1], c[0] + ' → 同じ文面', { w: 240, cls: 'cm4-tag blue hidden' }); }).join('') +
      I('c3-same', 120, 10, '同じ事実：カード決済が ' + clock(CC_EV[0][0]) + ' から停止 · 原因不明 · 注文は安全', { w: 560, cls: 'cm4-tag purple hidden' }) +
      CC_AUD.map(function (au, k) {
        return I('c3-a' + k, 30 + k * 250, 60, '<div class="hd">' + au[0] + '</div><div class="cm4-q">“' + au[2][0] + '”</div>' +
          au[2].slice(1).map(function (t) { return '<div class="cm4-li">' + t + '</div>'; }).join(''), { w: 236, cls: 'card ' + au[1] + ' hidden' });
      }).join('') +
      I('c3-done', 30, 14, '', { w: 450, cls: 'card green hidden' }) +
      I('c3-rev', 30, 24, '<div class="hd">非難しないレビュー · 2 日後</div>' + CC_REVIEW.map(function (q, k) {
        return '<div class="cm4-li"><b>' + (k + 1) + '</b> ' + q + '</div>';
      }).join('') + '<div class="cm4-li cm4-no">✗「誰のせいか？」ではない — 責められるのを恐れると、人は問題を隠す</div>', { w: 470, cls: 'card purple hidden' }) +
      moral('c3-moral', '早く、事実で、1 つの声で、定期的に — そして非難せずに学ぶ'),
    steps: [
      { line: ccAt('# 危機のときのコミュニケーション'), say: '09:12、ParcelPal でカード決済が失敗。会社が<b>沈黙</b>している間、人々は推測でその空白を埋めます。', run: function (a) {
        ccTl(a, 1, false); ccWires(a, false);
        a.text('c3-r0', '<small>顧客 · SNS</small>「ParcelPal 落ちてる？？ ハッキングされた？」');
        a.text('c3-r1', '<small>サポート担当 · チャット</small>「お客様から電話が来ています。何と伝えれば？」');
        a.text('c3-r2', '<small>営業</small>「大口顧客から問い合わせです。うち側の問題ですか？」');
        paint(a, CC_ALL, 'c3-tl c3-alarm c3-r0 c3-r1 c3-r2');
      }, wait: 4200 },
      { line: ccAt('完璧さより速さ', '1. 何が起きたか', '2. 誰が影響を受けるか', '3. 対応状況', '4. 次の更新'), say: '<b>第 1 報</b>はアラートの 8 分後に出ます。完璧ではありませんが、4 つの要素がそろっています。', run: function (a) {
        ccTl(a, 2, false); ccWires(a, false);
        ccMsg(a, CC_FIRST, clock(CC_EV[2][0]) + ' · 第 1 報');
        a.text('c3-side', '<div class="hd">' + CC_REPLY + ' 分後（アラートから）</div><div class="cm4-p">すべての答えがそろうことはありません。わかっていること、していること、そして<b>次にいつ話すか</b>を伝えましょう。それが一番人を落ち着かせます。</div>');
        paint(a, CC_ALL, 'c3-tl c3-msg c3-side');
      }, wait: 4400 },
      { line: ccAt('- 事実だけ'), say: '<b>事実だけ。</b>原因を推測すると役に立ちそうに思えますが、外れた推測は後で撤回することになり、信頼も一緒に失われます。', run: function (a) {
        ccTl(a, 2, false); ccWires(a, false);
        ccPair(a, '推測', '“ハッカーによるサイバー攻撃のようですが、ご心配なく、5 分で直ります！”',
          '事実 + まだわからないこと', '“原因はまだわかっていません。確認でき次第お伝えします。次回の更新は ' + clock(CC_EV[3][0]) + '.”');
        paint(a, CC_ALL, 'c3-tl c3-bad c3-good');
      }, wait: 4200 },
      { line: ccAt('- 発信者は 1 人'), say: '<b>発信者は 1 人、情報源は 1 つ</b>：Mei がステータスページに更新を書き、すべてのチームがそこにリンクします。', run: function (a) {
        ccTl(a, 2, false); ccWires(a, true);
        mood(a, 'c3-mei', null);
        paint(a, CC_ALL, 'c3-tl c3-mei c3-page ' + ids('c3-ch', CC_CH.length).join(' '));
      }, wait: 4000 },
      { line: ccAt('- 同じ事実を、相手に合わせて'), say: '<b>同じ事実、異なるニーズ</b>：顧客はどうすればよいかを、チームはどこを見ればよいかを、リーダーは規模と判断事項を知りたいのです。', run: function (a) {
        ccTl(a, 2, false); ccWires(a, false);
        paint(a, CC_ALL, 'c3-tl c3-same ' + ids('c3-a', CC_AUD.length).join(' '));
      }, wait: 4400 },
      { line: ccAt('- 決まったリズムで更新'), say: '<b>決まったリズム</b>：伝えることが「まだ対応中」だけでも、30 分ごとに更新します。', run: function (a) {
        ccTl(a, 4, true); ccWires(a, false);
        ccMsg(a, [['ステータス', '一部のカード決済がまだ失敗しています。'], ['進捗', '問題のサービスを特定し、変更をロールバックしています。'], ['次回の更新', '遅くとも ' + clock(CC_EV[5][0] + 9) + '.']], clock(CC_EV[4][0]) + ' · 更新');
        a.text('c3-side', '<div class="hd">リズム：間隔 ' + Math.max.apply(null, CC_GAPS) + ' 分</div><div class="cm4-p">沈黙は最悪の想像を招きます。約束した更新が時間どおりに届けば、新情報がなくても信頼が生まれます。</div>');
        paint(a, CC_ALL, 'c3-tl c3-msg c3-side');
      }, wait: 4200 },
      { line: ccAt('- 誠実に謝罪'), say: '<b>誠実に謝罪</b>し、責任を引き受けます。サプライヤーに責任を転嫁すると、たとえ関与していても言い訳に聞こえます。', run: function (a) {
        ccTl(a, 5, true); ccWires(a, false);
        ccPair(a, '言い訳', '「決済パートナーのシステムによりご不便をおかけしたことをお詫びします。」',
          '誠実で具体的', '「申し訳ありません。停止時間は ' + CC_DUR + '。その間、多くのお客様がカードで支払えませんでした。これは私たちの責任です。今後の改善内容は次のとおりです。」');
        paint(a, CC_ALL, 'c3-tl c3-bad c3-good');
      }, wait: 4400 },
      { line: ccAt('- 「解決」の連絡'), say: '復旧したら<b>解決</b>の連絡を送ります：何が起きたか、影響、対策、そして今後のこと。', run: function (a) {
        ccTl(a, 6, false); ccWires(a, false);
        a.text('c3-done', '<div class="hd">' + clock(CC_EV[6][0]) + ' · 解決</div>' + [
          ['何が起きたか', '決済サービスへの変更により、カード決済が停止しました。'],
          ['影響（Impact）', 'カード決済の失敗時間帯 ' + clock(CC_EV[0][0]) + ' ～ ' + clock(CC_EV[5][0]) + ' (' + CC_DUR + ').'],
          ['対策', '変更をロールバックし、チェックアウトは復旧しました。'],
          ['次のステップ', '今週中に詳細なレビューを行い、変更点をまとめてお知らせします。']
        ].map(function (r, k) { return '<div class="cm4-mrow"><i>' + (k + 1) + '</i><span><b>' + r[0] + '</b> ' + r[1] + '</span></div>'; }).join(''));
        a.text('c3-side', '<div class="hd">障害時間： ' + CC_DUR + '</div><div class="cm4-p">' + CC_MSGS.length + ' 回の発信。最初はアラートの ' + CC_REPLY + ' 分後、その後は ' + Math.max.apply(null, CC_GAPS) + ' 分ごと。誰も推測する必要はありませんでした。</div>');
        paint(a, CC_ALL, 'c3-tl c3-done c3-side');
      }, wait: 4200 },
      { line: ccAt('- 非難しないレビュー'), say: 'その後、<b>非難しないレビュー</b>で、何が起きたか、何を変えるかを問います。誰を罰するかではありません。', run: function (a) {
        ccTl(a, 6, false); ccWires(a, false);
        paint(a, CC_ALL, 'c3-tl c3-rev c3-moral');
      }, wait: 4400 }
    ]
  });
  if (CC_FIRST.length !== 4) throw new Error('crisis-communication: first message parts');

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'executive-briefing': {
      facts: [
        ['BLUF（結論ファースト）', '「Bottom line up front（結論を先に）」— 軍隊の文書作法で、今ではビジネスでも一般的：結論や依頼を最初に置く'],
        ['ピラミッド原則', 'Barbara Minto の考え方：まず答えを示し、その下に裏付けとなるポイントをまとめる'],
        ['RAG ステータス', 'スコープ・時間・予算・品質を赤 / 黄 / 緑で表す — 「進み具合は？」に答える、速くて共通の言葉'],
        ['依頼', '決定、リソース、または後ろ盾。期日つきの明確な依頼 1 つは、曖昧な依頼をいくつも出すより行動につながりやすい'],
        ['補足メモ', '経緯や詳細も大切 — 短い付録やフォローアップのメッセージに残しておく']
      ],
      pitfalls: [
        '起きた順に話してしまい、要点が最後になる — あるいは最後まで出てこない。',
        '悪い知らせを途中に埋もれさせる。リーダーは通常、早く率直に聞きたいものです。',
        '選択肢や提言のないまま問題だけを持ち込む。',
        '答えがわからないときに、期限を決めてフォローすると約束せず、推測で答える。',
        '決定事項を確認せずに終わり、双方の記憶が食い違う。'
      ],
      uses: [
        '廊下やエレベーター、リーダーの会議の冒頭での 2 分間の報告。',
        'ステータスメールの最初の数行：結論、ステータス、リスク、依頼。',
        '問題のエスカレーション：課題、影響、選択肢、そして自分の提言。'
      ],
      interview: [
        { q: 'VP と話せるのは 2 分、プロジェクトは遅れています。どのように構成しますか？', a: 'まず結論（新しい日程と必要なこと）、相手にとっての意味、ひと目でわかるステータス、主なリスクと対応、期日つきの明確な依頼 1 つ、次のステップ — そして書面でフォローアップします。' },
        { q: 'リーダーから、答えのわからないことを聞かれました。何と言いますか？', a: 'まだわからないと伝え、いつまでに確認して戻るかを具体的に示します — そして実際にそうします。' }
      ]
    },

    'one-page-proposal': {
      facts: [
        ['1 ページ', '制約があるから取捨選択が必要になる。決定に関係ないものは付録へ'],
        ['決定をタイトルに', '「4 週間のパイロットを承認（$24,000）」なら、何を求められているかが読み手にすぐ伝わる'],
        ['選択肢', '「何もしない」を含めると、行動しないコストと、代替案を検討したことが伝わる'],
        ['投資回収期間', 'コスト ÷ 月間効果 — 多くのリーダーが最初に見る、シンプルで確認しやすい数字'],
        ['ナラティブ・メモ', 'スライドの代わりに短い文書の提案を使い、会議の冒頭で読む企業もある']
      ],
      pitfalls: [
        '「サポート改善」のような曖昧なタイトルで、依頼が見えない。',
        '確認できる数字ではなく形容詞（「大幅な削減」）で効果を書く。',
        '選択肢が 1 つだけ — すでに決まっているように見える。',
        '決定の期日がなく、提案が何か月も放置される。',
        '1 ページに収めるために小さな文字で詰め込む — 代わりに削りましょう。'
      ],
      uses: [
        '予算、人員、ツールを求めるとき。',
        '上司や他チームにプロセス変更を提案するとき。',
        '意思決定会議の 1〜2 日前に送る事前資料。'
      ],
      interview: [
        { q: '1 ページ提案書にはどのようなセクションを入れますか？', a: '決定を示すタイトル、3 行の要約、そして根拠のある課題、提案、数字で示す効果とコスト、検討した選択肢、対策つきのリスク、期日と次のステップつきの依頼です。' },
        { q: '提案書を送る前に、どのように確認しますか？', a: '30 秒の流し読みテスト：タイトル、要約、依頼だけを読んで「はい」と言えるか？ その後、形容詞を削り、すべての数字を確認し、詳細を付録に移します。' }
      ]
    },

    'crisis-communication': {
      facts: [
        ['第 1 報', '遅くて完璧より、速くて不完全な方がよい。多くのチームは数時間ではなく数分以内を目指す'],
        ['4 つの要素', '何が起きたか、誰が影響を受けるか、何をしているか、次の更新はいつか'],
        ['唯一の信頼できる情報源（single source of truth）', 'ステータスページやチャネルは 1 つ、更新を書くのは 1 人（または小さなチーム）'],
        ['頻度', '約束した定期的な更新リズム — 新情報がなくても守る'],
        ['非難しないレビュー', '誰を罰するかではなく、仕組みと判断に目を向けるインシデント後のレビュー。人々が経緯をすべて共有できる']
      ],
      pitfalls: [
        'すべてがわかるまで何も言わずに待つ。',
        '原因を推測し、後で公に訂正する羽目になる。',
        'チームごとに顧客へ違う回答をする。',
        '「ご不便をおかけして申し訳ありません」— 曖昧で受け身、不誠実と受け取られがち。',
        '復旧したら黙ってしまい、何を変えるかのまとめがない。'
      ],
      uses: [
        'サービス障害、データの問題、製品のリコール。',
        '社内の危機：基幹システムの停止、組織再編の情報漏れ、安全上のインシデント。',
        '大口顧客との締め切りを守れなかったとき — 同じ 4 つの要素の第 1 報が使えます。'
      ],
      interview: [
        { q: 'サービスが停止しました。第 1 報には何を入れますか？', a: '起きたとわかっていること、誰が影響を受けるか、今何をしていて相手は何ができるか、そして次の更新がいつか。事実だけを伝え、まだわからないことはそう言います。' },
        { q: 'インシデント後に非難しないレビューを行うのはなぜですか？', a: '責められるのを恐れると人は詳細を隠し、本当の原因が残ってしまいます。非難しないレビューでは、仕組みと判断がどのようにインシデントにつながったかを見て、具体的な変更・担当者・期日で締めくくります。' }
      ]
    }
  });
})();
