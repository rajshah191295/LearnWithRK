/* Negotiation track — Advanced lessons (level 'adv'): tough tactics, multi-party negotiation,
 * negotiating across cultures. Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes');
 * each step highlights the note line(s) it illustrates (0-indexed, looked up by text with `at`, which throws
 * if a line is missing, so notes and steps cannot drift apart).
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest; texts,
 * tones, moods and positions are set directly), so a deep link or fast-forward lands on the same picture.
 * People are simple schematic SVG figures; all names and companies are fictional.
 * All numbers on stage come from fixed data below, with checks that throw if they drift.
 * CSS: advanced.css (every class and id prefixed ng3-). */
(function () {
  'use strict';
  var I = LL.item;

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
        if (hit < 0) throw new Error(name + ': note line not found: ' + arguments[k]);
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
  var sum = function (xs) { return xs.reduce(function (s, v) { return s + v; }, 0); };
  /* mark row k of a list as on, others dim (k < 0: all plain) */
  var focus = function (a, pre, n, k) {
    range(n).forEach(function (j) {
      a.rm(pre + j, 'ng3-on ng3-dim');
      if (k >= 0) a.add(pre + j, j === k ? 'ng3-on' : 'ng3-dim');
    });
  };

  /* ---- a person: head, body, eyes, three mouths (ok / happy / sad), optional tie ---- */
  var FIG = '<svg class="ng3-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="ng3-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<path class="ng3-tie" d="M32 40 L28.5 46 L32 58 L35.5 46 Z"/>' +
    '<circle class="ng3-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="ng3-eye" cx="27" cy="18.5" r="1.8"/><circle class="ng3-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="ng3-mo ng3-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="ng3-mo ng3-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="ng3-mo ng3-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b>' + name + '</b>' + (role ? '<small>' + role + '</small>' : ''), { w: 64, cls: 'ng3-fig ' + (cls || 'gray') + ' hidden' });
  };
  var mood = function (a, id, m) { a.rm(id, 'ng3-hap ng3-sad'); if (m) a.add(id, 'ng3-' + m); };
  /* speech bubble; tail: bl / br (down-left / down-right) */
  var bub = function (id, x, y, w, tail, cls) { return I(id, x, y, '', { w: w, cls: 'ng3-bub ng3-' + tail + ' ' + (cls || 'gray') + ' hidden' }); };
  var tag = function (id, x, y, w, cls, html) { return I(id, x, y, html || '', { w: w, cls: 'ng3-tag ' + (cls || 'gray') + ' hidden' }); };
  var who = function (name, html) { return '<small>' + name + '</small>' + html; };

  var S = [];

  /* ======================= 1. Tough tactics ======================= */
  var ttCode = [
    '# 強硬な戦術とその対応',
    '戦術に名前を付け、挑発に乗らない',
    '（Fisher & Ury：「交渉の柔術」）',
    '',
    '# あなたの準備',
    '- BATNA：競合の見積もり $40k',
    '- 撤退ライン：$44k（競合 + 切り替えコスト $4k）',
    '- 市場データ：この範囲で $36k–$42k',
    '',
    '# よくある強硬戦術',
    '- 極端なアンカー：ありえない最初の数字',
    '- 期限付きオファー：「今日の午後 5 時までに署名を」',
    '- グッドコップ・バッドコップ',
    '- 受けるか、やめるか',
    '- ニブル：「イエス」の後の小さな追加要求',
    '',
    '# 反射的に反応せず、対応する',
    '- 間を置く：「バルコニーに上がる」（Ury）',
    '- 落ち着いて名前を付ける：「…のようですね」',
    '- アンカー：間を取らず、データでアンカーを設定し直す',
    '- 期限：理由を聞き、本物か確かめる',
    '- グッド/バッドコップ：1 つのチームとして扱う',
    '- 最終提示：BATNA と比べる',
    '- ニブル：交換条件にする「X を追加するなら…」',
    '',
    '# 結果',
    '- $41k: 市場レンジ内、撤退ライン未満',
    '',
    '# 席を立つべき時を知る',
    '- 悪い合意より合意なしのほうがよい',
    '- 礼儀を保ち、扉は開けておく'
  ];
  var ttAt = finder(ttCode, 'tough-tactics');
  /* prices in $k per year (fixed data) */
  var TT = { min: 30, max: 95, batna: 40, sw: 4, mkt: [36, 42], anchor: 90, expl: 48, final: 46, deal: 41, nib: 2 };
  var TT_WALK = TT.batna + TT.sw;
  var TT_ROOM = TT_WALK - TT.deal;
  if (TT_WALK !== 44 || TT_ROOM !== 3 || TT.deal < TT.mkt[0] || TT.deal > TT.mkt[1] ||
      TT.final <= TT_WALK || TT.expl <= TT_WALK || TT.anchor > TT.max) throw new Error('tough-tactics: data');
  var ttPct = function (v) { return ((v - TT.min) / (TT.max - TT.min) * 100).toFixed(2) + '%'; };
  var TT_ROWS = [
    ['極端なアンカー', 'データでアンカーを設定し直す'],
    ['期限付きオファー', '理由を聞き、確かめる'],
    ['グッドコップ・バッドコップ', '1 つのチームとして扱う'],
    ['受けるか、やめるか', 'BATNA と比べる'],
    ['ニブル', '交換条件に：もし…なら…']
  ];
  /* row states: 0 hidden, 1 tactic only, 2 tactic + response; `cur` = row in focus */
  var ttRows = function (a, st, cur) {
    st.forEach(function (s, k) {
      var id = 'ng3-t-r' + k;
      if (s) a.show(id); else a.hide(id);
      if (s === 2) a.show(id + 'x'); else a.hide(id + 'x');
      a.rm(id, 'ng3-on'); if (k === cur) a.add(id, 'ng3-on');
    });
  };
  var ttPtr = function (a, v, label, t) {
    if (v === null) { a.hide('ng3-t-ptr'); return; }
    a.show('ng3-t-ptr'); a.css('ng3-t-ptr', 'left', ttPct(v)); a.text('ng3-t-pl', label); tone(a, 'ng3-t-ptr', t);
  };
  /* Victor's bubble sits low over his head, or high when Grace speaks too */
  var vicSay = function (a, html, hi) { a.move('ng3-t-bv', 584, hi ? 108 : 186); a.text('ng3-t-bv', who('Victor', html)); };
  var TT_ALL = ['ng3-t-asha', 'ng3-t-vic', 'ng3-t-gra', 'ng3-t-rul', 'ng3-t-prep', 'ng3-t-card', 'ng3-t-ba', 'ng3-t-bv', 'ng3-t-bg',
    'ng3-t-pause', 'ng3-t-res', 'ng3-t-moral'];
  var TT_BASE = 'ng3-t-asha ng3-t-vic ng3-t-rul ng3-t-prep ng3-t-card ';
  S.push({
    level: 'adv', id: 'tough-tactics', title: '強硬な戦術とその対応', pillar: '強硬戦術', file: 'tough-tactics.md',
    tag: '極端なアンカー、期限付きオファー、グッドコップ・バッドコップ：戦術に<b>名前を付け</b>、データと BATNA で応じます。',
    code: ttCode.join('\n'),
    html:
      I('ng3-t-rul', 30, 14, '<div class="ng3-bar">' +
          '<span class="ng3-band" style="left:' + ttPct(TT.mkt[0]) + ';width:calc(' + ttPct(TT.mkt[1]) + ' - ' + ttPct(TT.mkt[0]) + ')">' +
            '<i>市場 $' + TT.mkt[0] + 'k–$' + TT.mkt[1] + 'k</i></span>' +
          '<span class="ng3-walk" style="left:' + ttPct(TT_WALK) + '"><i>撤退ライン $' + TT_WALK + 'k</i></span>' +
          '<span class="ng3-ptr hidden" id="ng3-t-ptr"><b id="ng3-t-pl"></b></span>' +
        '</div>', { w: 590, h: 84, cls: 'ng3-rul hidden' }) +
      I('ng3-t-prep', 20, 106, '<div class="hd">Asha の準備</div>' +
        '<div class="ng3-kv"><span>BATNA</span><b>競合 $' + TT.batna + 'k</b></div>', { w: 196, cls: 'card blue hidden' }) +
      I('ng3-t-card', 232, 112, '<div class="hd">戦術 → 対応</div>' + TT_ROWS.map(function (r, k) {
        return '<div class="ng3-tr hidden" id="ng3-t-r' + k + '"><b>' + r[0] + '</b><span id="ng3-t-r' + k + 'x" class="hidden">→ ' + r[1] + '</span></div>';
      }).join(''), { w: 336, cls: 'card amber hidden' }) +
      fig('ng3-t-asha', 70, 288, 'Asha', '購入担当 · ShopCo', 'blue') +
      fig('ng3-t-vic', 604, 288, 'Victor', '営業', 'amber') +
      fig('ng3-t-gra', 704, 288, 'Grace', '営業マネージャー', 'red ng3-mgr') +
      bub('ng3-t-ba', 20, 186, 204, 'bl', 'blue') +
      bub('ng3-t-bv', 584, 186, 208, 'bl', 'amber') +
      bub('ng3-t-bg', 584, 186, 208, 'br', 'red') +
      tag('ng3-t-pause', 20, 222, 204, 'purple', '⏸ バルコニーに上がる<br>深呼吸 · まだ対案を出さない') +
      tag('ng3-t-res', 232, 326, 336, 'green', '合意 $' + TT.deal + 'k · 市場レンジ内 · $' + TT_ROOM + 'k 撤退ラインを下回る') +
      moral('ng3-t-moral', '戦術に名前を付け、データに立ち返り、BATNA は手元に持っておく'),
    steps: [
      { line: ttAt('# 強硬', '戦術に名前を付け', '（Fisher'), say: 'Asha は Victor からサポート契約を購入します。強硬な戦術が来るかもしれません。必要なスキルは、挑発に乗らずに戦術に<b>名前を付ける</b>ことです。', run: function (a) {
        mood(a, 'ng3-t-asha ng3-t-vic ng3-t-gra', null);
        a.text('ng3-t-ba', who('Asha', '1 年間のサポート契約についてお話ししましょう。'));
        paint(a, TT_ALL, 'ng3-t-asha ng3-t-vic ng3-t-ba');
      }, wait: 3400 },
      { line: ttAt('# あなたの準備', '- BATNA：', '- 撤退ライン：', '- 市場データ：'), say: '彼女が準備したのは、<b>競合の見積もり</b> $' + TT.batna + 'k（彼女の BATNA）、切り替えコストを含めた<b>撤退ライン</b> $' + TT_WALK + 'k、そして市場データです。', run: function (a) {
        mood(a, 'ng3-t-asha ng3-t-vic ng3-t-gra', null); ttPtr(a, null); ttRows(a, [0, 0, 0, 0, 0], -1);
        paint(a, TT_ALL, 'ng3-t-asha ng3-t-vic ng3-t-rul ng3-t-prep');
      }, wait: 4000 },
      { line: ttAt('- 極端なアンカー'), say: 'Victor は <b>$' + TT.anchor + 'k</b> から切り出します。市場の 2 倍以上です。<b>極端なアンカー</b>は交渉全体を上へ引きずろうとします。', run: function (a) {
        mood(a, 'ng3-t-asha', 'sad'); mood(a, 'ng3-t-vic', null);
        ttPtr(a, TT.anchor, '相手の要求 $' + TT.anchor + 'k', 'red'); ttRows(a, [1, 0, 0, 0, 0], 0);
        vicSay(a, '当社の標準価格は <b>$' + TT.anchor + ',000</b>.');
        paint(a, TT_ALL, TT_BASE + 'ng3-t-bv');
      }, wait: 3800 },
      { line: ttAt('- 間を置く：'), say: 'Asha はすぐには対案を出しません。<b>バルコニーに上がり</b>（William Ury の言葉）、答える前に落ち着いて外から状況を眺めます。', run: function (a) {
        mood(a, 'ng3-t-asha ng3-t-vic', null);
        ttPtr(a, TT.anchor, '相手の要求 $' + TT.anchor + 'k', 'red'); ttRows(a, [1, 0, 0, 0, 0], 0);
        paint(a, TT_ALL, TT_BASE + 'ng3-t-pause');
      }, wait: 3600 },
      { line: ttAt('- 落ち着いて名前を付ける', '- アンカー：間を取らず'), say: '彼女は $' + TT.anchor + 'k との間を取ることはしません。<b>データでアンカーを設定し直し</b>、その数字の根拠を尋ねます。', run: function (a) {
        mood(a, 'ng3-t-asha ng3-t-vic', null);
        ttPtr(a, TT.anchor, '相手の要求 $' + TT.anchor + 'k', 'red'); ttRows(a, [2, 0, 0, 0, 0], 0);
        a.text('ng3-t-ba', who('Asha', 'この範囲の見積もりは <b>$' + TT.mkt[0] + '–' + TT.mkt[1] + 'k</b> です。どうやって $' + TT.anchor + 'k?'));
        paint(a, TT_ALL, TT_BASE + 'ng3-t-ba');
        a.flash('ng3-t-rul');
      }, wait: 4000 },
      { line: ttAt('- 期限付きオファー', '- 期限：'), say: '次は<b>期限付きオファー</b>です：$' + TT.expl + 'k、ただし今日だけ。Asha は急がず、その期限を<b>確かめます</b>。', run: function (a) {
        mood(a, 'ng3-t-asha ng3-t-vic', null);
        ttPtr(a, TT.expl, '相手の提示 $' + TT.expl + 'k', 'amber'); ttRows(a, [2, 2, 0, 0, 0], 1);
        vicSay(a, '$' + TT.expl + 'k です。ただし<b>今日の午後 5 時までに署名</b>いただける場合に限ります。');
        a.text('ng3-t-ba', who('Asha', '午後 5 時に何が変わるのですか？良いオファーなら明日でも良いはずです。'));
        paint(a, TT_ALL, TT_BASE + 'ng3-t-bv ng3-t-ba');
      }, wait: 4200 },
      { line: ttAt('- グッドコップ・バッドコップ', '- グッド/バッドコップ：'), say: '<b>グッドコップ・バッドコップ</b>：Grace が強硬役、Victor が味方役を演じます。Asha は 2 人を<b>1 つのチーム</b>として扱います。', run: function (a) {
        mood(a, 'ng3-t-asha ng3-t-vic', null); mood(a, 'ng3-t-gra', 'sad');
        ttPtr(a, TT.expl, '相手の提示 $' + TT.expl + 'k', 'amber'); ttRows(a, [2, 2, 2, 0, 0], 2);
        vicSay(a, '私はあなたの味方ですが、上司が厳しくて…', true);
        a.text('ng3-t-bg', who('Grace', '$' + TT.expl + 'k でもすでに破格です。'));
        a.text('ng3-t-ba', who('Asha', 'お二人とも同じ会社の代表です。一緒に 1 つの答えを見つけましょう。'));
        paint(a, TT_ALL, TT_BASE + 'ng3-t-gra ng3-t-bv ng3-t-bg ng3-t-ba');
      }, wait: 4400 },
      { line: ttAt('- 受けるか、やめるか', '- 最終提示：', '- 悪い合意より'), say: '「<b>受けるか、やめるか</b>：$' + TT.final + 'k」。これは彼女の撤退ライン $' + TT_WALK + 'k を上回るので、BATNA のほうが有利です。彼女はそれを丁寧に伝えます。', run: function (a) {
        mood(a, 'ng3-t-asha ng3-t-vic', null); mood(a, 'ng3-t-gra', 'sad');
        ttPtr(a, TT.final, '最終提示 $' + TT.final + 'k', 'red'); ttRows(a, [2, 2, 2, 2, 0], 3);
        a.text('ng3-t-bg', who('Grace', '<b>$' + TT.final + 'k。受けるか、やめるかです。</b>'));
        a.text('ng3-t-ba', who('Asha', 'それなら、$' + TT.batna + 'k の選択肢のほうが有利です。それでも御社とご一緒したい気持ちはあります。'));
        paint(a, TT_ALL, TT_BASE + 'ng3-t-gra ng3-t-bg ng3-t-ba');
      }, wait: 4400 },
      { line: ttAt('# 結果', '- $41k:'), say: '本物の BATNA があると交渉が変わります。Victor が再提示します：<b>$' + TT.deal + 'k</b>（2 年契約）。市場レンジ内で、撤退ラインより $' + TT_ROOM + 'k 低い金額です。', run: function (a) {
        mood(a, 'ng3-t-asha ng3-t-vic', 'hap'); mood(a, 'ng3-t-gra', null);
        ttPtr(a, TT.deal, '合意 $' + TT.deal + 'k', 'green'); ttRows(a, [2, 2, 2, 2, 0], -1);
        vicSay(a, 'お待ちください。2 年契約なら年 <b>$' + TT.deal + 'k</b> でいかがでしょう？');
        paint(a, TT_ALL, TT_BASE + 'ng3-t-gra ng3-t-bv ng3-t-res');
      }, wait: 4200 },
      { line: ttAt('- ニブル：「イエス」の後', '- ニブル：交換', '- 礼儀を保ち'), say: '「イエス」の後に<b>ニブル</b>（小さな追加要求）が来ます：「トレーニングは別途 $' + TT.nib + 'k です」。Asha はただ譲るのではなく<b>交換条件</b>にし、友好的な態度を保ちます。', run: function (a) {
        mood(a, 'ng3-t-asha ng3-t-vic', 'hap'); mood(a, 'ng3-t-gra', null);
        ttPtr(a, TT.deal, '合意 $' + TT.deal + 'k', 'green'); ttRows(a, [2, 2, 2, 2, 2], 4);
        vicSay(a, 'あ、それとトレーニングは別途 $' + TT.nib + 'k ですが、よろしいですね？');
        a.text('ng3-t-ba', who('Asha', 'トレーニングを追加するなら、2 年間とも価格を固定してください。'));
        paint(a, TT_ALL, TT_BASE + 'ng3-t-gra ng3-t-bv ng3-t-ba ng3-t-moral');
      }, wait: 4600 }
    ]
  });

  /* ======================= 2. Multi-party negotiation ======================= */
  var mpCode = [
    '# 多者間交渉',
    '当事者が増えると、利害も可能な合意も増える',
    '（そして合意が失敗する道も増える）',
    '',
    '# 当事者のマッピングから',
    '- 誰が決める？誰が阻止できる？誰が影響を受ける？',
    '- 各当事者の利害と BATNA',
    '',
    '# 連合（coalition）',
    '- どの部分グループも独自に合意できる',
    '- 当事者は手を組んで力を得る',
    '- 対抗する連合がメンバーを奪い合う',
    '- 合意は全メンバーの代替案を上回る必要がある',
    '',
    '# プロセスを運営する',
    '- 中身より先にプロセスを合意する',
    '- 共有テキストは 1 つ（単一テキスト方式）',
    '- 味方になりそうな相手から、1 人ずつ話す',
    '- 合意形成を目指し、安易な多数決を避ける',
    '',
    '# うまく締めくくる',
    '- 確認：全体の合意がどの小さな合意よりも有利',
    '- 誰が何をいつまでにやるかを書き出す',
    '（Raiffa、Lax & Sebenius、Fisher の単一テキスト）'
  ];
  var mpAt = finder(mpCode, 'multi-party');
  /* three firms consider sharing one warehouse. Savings in $k per month for each group (fixed data). */
  var MP_P = [
    ['m', 'Mei', 'ShopCo', 'blue', '保管コストの削減', '自社倉庫を維持'],
    ['t', 'Tom', 'FreshFarm', 'green', '冷蔵保管', '自社の冷蔵室を維持'],
    ['r', 'Ravi', 'CityLink', 'amber', '安定した取扱量', '自社の配送拠点を維持']
  ];
  var MP_V = { m: 0, t: 0, r: 0, mt: 30, mr: 24, tr: 18, mtr: 48 };
  var MP_SPLIT = { m: 20, t: 16, r: 12 };
  var MP_PAIRS = ['mt', 'mr', 'tr'];
  var mpGet = function (g) { return sum(g.split('').map(function (c) { return MP_SPLIT[c]; })); };
  (function () {
    var ok = mpGet('mtr') === MP_V.mtr && MP_V.mtr === 48;
    MP_PAIRS.forEach(function (g) { if (mpGet(g) < MP_V[g] || MP_V[g] >= MP_V.mtr) ok = false; });
    'mtr'.split('').forEach(function (c) { if (MP_SPLIT[c] < MP_V[c]) ok = false; });
    if (!ok) throw new Error('multi-party: data');
  })();
  var MP_NAME = { m: 'Mei', t: 'Tom', r: 'Ravi' };
  var gName = function (g) { return g.split('').map(function (c) { return MP_NAME[c]; }).join(' + '); };
  var MP_ROWS = MP_PAIRS.concat(['mtr', 'm']);
  var MP_MAX = MP_V.mtr;
  /* figure positions: slot x, row y; ring boxes [left, top, width, height] */
  var MP_Y = 290, MP_SLOT = [30, 150, 286];
  var MP_RING = { mt: [12, 270, 222, 124], mr: [12, 270, 222, 124], all: [12, 270, 354, 124] };
  /* layout: who stands in which slot, which ring, who is left out */
  var mpPlace = function (a, order, ring, out) {
    order.split('').forEach(function (c, k) { a.move('ng3-m-' + c, MP_SLOT[k], MP_Y); mood(a, 'ng3-m-' + c, c === out ? 'sad' : null); });
    if (!ring) { a.hide('ng3-m-ring'); return; }
    var r = MP_RING[ring];
    a.show('ng3-m-ring'); a.move('ng3-m-ring', r[0], r[1]); a.css('ng3-m-ring', 'width', r[2] + 'px'); a.css('ng3-m-ring', 'height', r[3] + 'px');
    tone(a, 'ng3-m-ring', ring === 'all' ? 'green' : 'blue');
  };
  /* one speech bubble, placed over slot k */
  var mpSay = function (a, k, name, html, t) {
    var right = k === 2;
    a.move('ng3-m-b', right ? MP_SLOT[k] + 74 - 230 : MP_SLOT[k] - 12, 180);
    a.rm('ng3-m-b', 'ng3-bl ng3-br'); a.add('ng3-m-b', right ? 'ng3-br' : 'ng3-bl'); tone(a, 'ng3-m-b', t);
    a.text('ng3-m-b', who(name, html));
  };
  var MP_PROC = ['まずプロセスを合意する', '1 つの共有テキスト：v1 → v2 → v3', '味方から先に、1 人ずつ', '安易な投票ではなく合意形成'];
  var MP_ALL = ['ng3-m-m', 'ng3-m-t', 'ng3-m-r', 'ng3-m-ring', 'ng3-m-b', 'ng3-m-map', 'ng3-m-val', 'ng3-m-proc', 'ng3-m-split', 'ng3-m-sign', 'ng3-m-moral'];
  var MP_FIGS = 'ng3-m-m ng3-m-t ng3-m-r ';
  S.push({
    level: 'adv', id: 'multi-party', title: '多者間交渉', pillar: '連合', file: 'multi-party.md',
    tag: '3 者以上になると、<b>連合</b>ができては崩れます。全員を整理し、公正なプロセスを進め、合意がどの小さな合意よりも有利か確認しましょう。',
    code: mpCode.join('\n'),
    html:
      I('ng3-m-ring', MP_RING.all[0], MP_RING.all[1], '<span class="ng3-ringl" id="ng3-m-rl"></span>',
        { w: MP_RING.all[2], h: MP_RING.all[3], cls: 'ng3-ring blue hidden' }) +
      MP_P.map(function (p, k) { return fig('ng3-m-' + p[0], MP_SLOT[k], MP_Y, p[1], p[2], p[3]); }).join('') +
      bub('ng3-m-b', 18, 180, 230, 'bl', 'gray') +
      I('ng3-m-map', 392, 56, '<div class="hd">当事者マップ</div>' + MP_P.map(function (p) {
        return '<div class="ng3-pm ' + p[3] + '"><b>' + p[1] + '</b><span>望み：' + p[4] + '</span><i>BATNA: ' + p[5] + ' · 節約 $0</i></div>';
      }).join(''), { w: 388, cls: 'card gray hidden' }) +
      I('ng3-m-val', 392, 56, '<div class="hd">月間の節約額（$k）</div>' + MP_ROWS.map(function (g, k) {
        var v = MP_V[g];
        return '<div class="ng3-vr" id="ng3-m-v' + k + '"><span>' + (g.length === 1 ? '単独' : g.length === 3 ? '3 社全員' : gName(g)) + '</span>' +
          '<i class="ng3-vb ' + (g.length === 3 ? 'green' : 'blue') + '" style="width:' + Math.round(v / MP_MAX * 150) + 'px"></i><b>$' + v + 'k</b></div>';
      }).join(''), { w: 388, cls: 'card blue hidden' }) +
      I('ng3-m-proc', 392, 238, '<div class="hd">プロセス</div>' + MP_PROC.map(function (t, k) {
        return '<div class="ng3-li" id="ng3-m-p' + k + '"><b>' + (k + 1) + '</b> ' + t + '</div>';
      }).join(''), { w: 388, cls: 'card purple hidden' }) +
      I('ng3-m-split', 392, 238, '<div class="hd">$' + MP_V.mtr + 'k の配分 · 検証済み</div>' +
        '<div class="ng3-row">' + MP_P.map(function (p) { return '<span class="chip ' + p[3] + '">' + p[1] + ' $' + MP_SPLIT[p[0]] + 'k</span>'; }).join('') + '</div>' +
        MP_PAIRS.map(function (g) {
          return '<div class="ng3-chk">' + gName(g) + ': ' + g.split('').map(function (c) { return MP_SPLIT[c]; }).join(' + ') +
            ' = <b>' + mpGet(g) + '</b> ≥ ' + MP_V[g] + ' （ペア単独） <i>✓</i></div>';
        }).join(''), { w: 388, cls: 'card green hidden' }) +
      tag('ng3-m-sign', 392, 238, 388, 'green', '✓ 締結 · Mei が賃貸契約を担当（3/1） · Tom が冷蔵室を設置（3/15） · Ravi が配送ルートを設定（4/1）') +
      moral('ng3-m-moral', 'すべての当事者を整理し、公正なプロセスを進め、全体の合意をどのサイドディールよりも有利にする'),
    steps: [
      { line: mpAt('# 多者間', '当事者が増える', '（そして'), say: '3 社はそれぞれ自前のスペースを借りています。1 つの倉庫を共有すれば節約できますが、3 者になると<b>利害が増え</b>、失敗する道も増えます。', run: function (a) {
        mpPlace(a, 'mtr', null, '');
        mpSay(a, 1, 'Tom', '1 つの倉庫を共有したらどうでしょう？', 'green');
        paint(a, MP_ALL, MP_FIGS + 'ng3-m-b');
      }, wait: 3800 },
      { line: mpAt('# 当事者のマッピング', '- 誰が決める', '- 各当事者の利害'), say: 'まず<b>当事者を整理</b>します：誰が決めるか、誰が阻止できるか、それぞれが何を望むか、それぞれの BATNA は何か。', run: function (a) {
        mpPlace(a, 'mtr', null, '');
        paint(a, MP_ALL, MP_FIGS + 'ng3-m-map');
      }, wait: 4000 },
      { line: mpAt('- どの部分グループも'), say: '3 社のうち<b>2 社</b>だけで、残る 1 社抜きの合意もできます。グループごとに生み出す価値が違います。', run: function (a) {
        mpPlace(a, 'mtr', null, ''); focus(a, 'ng3-m-v', MP_ROWS.length, -1);
        paint(a, MP_ALL, MP_FIGS + 'ng3-m-val');
      }, wait: 4000 },
      { line: mpAt('- 当事者は手を組んで'), say: 'Mei と Tom が<b>手を組みます</b>：2 社で $' + MP_V.mt + 'k の節約です。Ravi は取り残され、何も得られません。', run: function (a) {
        mpPlace(a, 'mtr', 'mt', 'r'); a.text('ng3-m-rl', gName('mt') + ' · $' + MP_V.mt + 'k');
        focus(a, 'ng3-m-v', MP_ROWS.length, 0);
        mpSay(a, 1, 'Tom', '私たち 2 社だけでは？月に <b>$' + MP_V.mt + 'k</b> 節約できます。', 'green');
        paint(a, MP_ALL, MP_FIGS + 'ng3-m-val ng3-m-ring ng3-m-b');
      }, wait: 4000 },
      { line: mpAt('- 対抗する連合'), say: 'Ravi は<b>対抗する連合</b>で反撃します：パイは小さいけれど、Mei の取り分は大きくなります。ペアは不安定です。', run: function (a) {
        mpPlace(a, 'mrt', 'mr', 't'); a.text('ng3-m-rl', gName('mr') + ' · $' + MP_V.mr + 'k');
        focus(a, 'ng3-m-v', MP_ROWS.length, 1);
        mpSay(a, 1, 'Ravi', 'Tom は外しましょう。私たちの <b>$' + MP_V.mr + 'k</b> のうち、$16k はあなたの取り分です。', 'amber');
        paint(a, MP_ALL, MP_FIGS + 'ng3-m-val ng3-m-ring ng3-m-b');
      }, wait: 4200 },
      { line: mpAt('- 合意は全メンバーの代替案を上回る'), say: '<b>3 社全員</b>がそろって初めて $' + MP_V.mtr + 'k を節約でき、どのペアよりも多くなります。ただし配分は、それぞれが他で得られる額を上回る必要があります。', run: function (a) {
        mpPlace(a, 'mtr', 'all', ''); a.text('ng3-m-rl', '3 社全体 · $' + MP_V.mtr + 'k');
        focus(a, 'ng3-m-v', MP_ROWS.length, 3);
        mpSay(a, 0, 'Mei', '一緒なら最も節約できます。全員がもっと得をできないでしょうか？', 'blue');
        paint(a, MP_ALL, MP_FIGS + 'ng3-m-val ng3-m-ring ng3-m-b');
      }, wait: 4200 },
      { line: mpAt('- 中身より先にプロセスを合意', '- 共有テキストは 1 つ'), say: '数字より先に<b>プロセス</b>を合意します。次に<b>1 つの共有テキスト</b>で進めます：全員が同じ草案にコメントします。', run: function (a) {
        mpPlace(a, 'mtr', 'all', ''); a.text('ng3-m-rl', '3 社全体 · $' + MP_V.mtr + 'k');
        focus(a, 'ng3-m-v', MP_ROWS.length, 3); focus(a, 'ng3-m-p', MP_PROC.length, -1);
        a.hide('ng3-m-p2 ng3-m-p3');
        paint(a, MP_ALL, MP_FIGS + 'ng3-m-val ng3-m-ring ng3-m-proc');
      }, wait: 4200 },
      { line: mpAt('- 味方になりそうな相手から', '- 合意形成を目指し'), say: 'まず<b>味方になりそうな相手</b>と 1 人ずつ話します。そして<b>合意形成</b>を目指します：2 対 1 の投票は敗者を生み、その敗者が後で妨害するかもしれません。', run: function (a) {
        mpPlace(a, 'mtr', 'all', ''); a.text('ng3-m-rl', '3 社全体 · $' + MP_V.mtr + 'k');
        focus(a, 'ng3-m-v', MP_ROWS.length, 3); a.show('ng3-m-p2 ng3-m-p3'); focus(a, 'ng3-m-p', MP_PROC.length, -1);
        mpSay(a, 2, 'Ravi', 'ルートが固定されるなら、それで構いません。', 'amber');
        paint(a, MP_ALL, MP_FIGS + 'ng3-m-val ng3-m-ring ng3-m-proc ng3-m-b');
      }, wait: 4200 },
      { line: mpAt('- 確認：全体の合意'), say: '配分：Mei $' + MP_SPLIT.m + 'k、Tom $' + MP_SPLIT.t + 'k、Ravi $' + MP_SPLIT.r + 'k。<b>どのペア</b>も単独で組むより多く得られるので、どんなサイドディールもこれに勝てません。', run: function (a) {
        mpPlace(a, 'mtr', 'all', ''); a.text('ng3-m-rl', '3 社全体 · $' + MP_V.mtr + 'k');
        mood(a, 'ng3-m-m ng3-m-t ng3-m-r', 'hap'); focus(a, 'ng3-m-v', MP_ROWS.length, -1);
        paint(a, MP_ALL, MP_FIGS + 'ng3-m-val ng3-m-ring ng3-m-split');
      }, wait: 4600 },
      { line: mpAt('- 誰が何をいつまでに', '（Raiffa'), say: 'うまく締めくくる：<b>誰が何をいつまでにやるか</b>を書き出します。当事者が多いと、あいまいな合意はすぐに崩れます。', run: function (a) {
        mpPlace(a, 'mtr', 'all', ''); a.text('ng3-m-rl', '3 社全体 · $' + MP_V.mtr + 'k');
        mood(a, 'ng3-m-m ng3-m-t ng3-m-r', 'hap'); focus(a, 'ng3-m-v', MP_ROWS.length, -1);
        paint(a, MP_ALL, MP_FIGS + 'ng3-m-val ng3-m-ring ng3-m-sign ng3-m-moral');
      }, wait: 4200 }
    ]
  });

  /* ======================= 3. Negotiating across cultures ======================= */
  var ccCode = [
    '# 異文化間の交渉',
    '同じ取引でも、ゲームのルールが違う',
    '（Erin Meyer『The Culture Map』、E. T. Hall）',
    '',
    '# 違いが出やすい尺度',
    '- コミュニケーション：明示的 ↔ 暗示的',
    '- 意思決定：トップダウン ↔ 合意形成',
    '- 信頼：タスクベース ↔ 関係ベース',
    '- 反対意見：率直に示す ↔ 対立を避ける',
    '（人それぞれ。ステレオタイプではなく尺度で考える）',
    '',
    '# 日本のビジネススタイル（よくある傾向）',
    '- 会議は決める場ではなく確認の場であることが多い',
    '- 沈黙と「検討します」には忍耐が必要',
    '- 根回し（nemawashi）：事前に 1 対 1 で話す',
    '- 稟議（ringi）：書面の提案、多くの押印',
    '',
    '# すべきこと',
    '- 時間に余裕を持つ：滑り出しは遅く、実行は速い',
    '- 資料は早めに書面で共有する',
    '- 取引だけでなく関係を築く',
    '- プロセスを尋ねる：「他にどなたの合意が必要ですか？」',
    '- その場でイエスかノーを迫らない'
  ];
  var ccAt = finder(ccCode, 'cross-cultural-negotiation');
  /* culture scales: position 0 (left end) .. 100 (right end). Sam's firm vs the Kintsu team (typical, not every person) */
  var CC_SC = [
    ['コミュニケーション', '明示的', '暗黙的', 20, 82],
    ['意思決定', 'top-down', '合意重視', 15, 88],
    ['信頼', 'タスク', '関係', 22, 72],
    ['反対意見', '率直', '避ける', 25, 80]
  ];
  /* nemawashi: one-to-one talks before the meeting */
  var CC_NM = [
    ['月', 'Sato ↔ Kato', '自社システムに合うか？'],
    ['火', 'Sato ↔ Ono', '予算とリスク'],
    ['水', 'Ono ↔ Mori', '事業部の優先度'],
    ['木', '会議', '合意済みの内容を確認']
  ];
  /* ringi stamps, in approval order */
  var CC_ST = [['担当', 'staff', '加藤', 'Kato'], ['課長', 'section mgr', '佐藤', 'Sato'], ['部長', 'dept mgr', '小野', 'Ono'], ['本部長', 'division head', '森', 'Mori']];
  /* illustrative timelines in weeks: decide, implement, rework */
  var CC_TL = [['トップダウン、急ぎ', 'red', [1, 9, 4]], ['まず合意形成', 'green', [6, 6, 0]]];
  var CC_TOT = CC_TL.map(function (t) { return sum(t[2]); });
  var CC_DO = ['毎回の会議前に書面の要約（英語 + 日本語）を送る', 'チームと夕食。本題の前に雑談', '尋ねる：「他にどなたの合意が必要ですか？」', 'その場でイエスかノーを迫らない。後で 1 対 1 でフォロー'];
  (function () {
    var ok = CC_SC.length === 4 && CC_ST.length === 4 && CC_TOT[0] === 14 && CC_TOT[1] === 12;
    CC_SC.forEach(function (s) { if (!(s[3] >= 0 && s[3] <= 100 && s[4] >= 0 && s[4] <= 100 && s[3] < s[4])) ok = false; });
    if (!ok) throw new Error('cross-cultural-negotiation: data');
  })();
  var CC_W = 14; /* weeks shown on the timeline */
  var ccStamps = function (a, n) {
    range(CC_ST.length).forEach(function (k) { if (k < n) a.add('ng3-c-s' + k, 'ng3-done'); else a.rm('ng3-c-s' + k, 'ng3-done'); });
    if (n >= CC_ST.length) a.show('ng3-c-ok'); else a.hide('ng3-c-ok');
  };
  var ccDo = function (a, n, cur) {
    range(CC_DO.length).forEach(function (k) { if (k < n) a.show('ng3-c-d' + k); else a.hide('ng3-c-d' + k); });
    focus(a, 'ng3-c-d', CC_DO.length, cur);
  };
  /* Japanese-side bubble over figure k (0 Sato, 1 Ono, 2 Kato) */
  var CC_X = [440, 552, 664];
  var ccJp = function (a, k, name, html, t) {
    a.move('ng3-c-bj', k === 2 ? CC_X[k] + 74 - 236 : CC_X[k] - 10, 196);
    a.rm('ng3-c-bj', 'ng3-bl ng3-br'); a.add('ng3-c-bj', k === 2 ? 'ng3-br' : 'ng3-bl'); tone(a, 'ng3-c-bj', t);
    a.text('ng3-c-bj', who(name, html));
  };
  var CC_ALL = ['ng3-c-sam', 'ng3-c-sato', 'ng3-c-ono', 'ng3-c-kato', 'ng3-c-bs', 'ng3-c-bj', 'ng3-c-sc', 'ng3-c-nm', 'ng3-c-rg', 'ng3-c-tl', 'ng3-c-do', 'ng3-c-pat', 'ng3-c-moral'];
  var CC_FIGS = 'ng3-c-sam ng3-c-sato ng3-c-ono ng3-c-kato ';
  var ccMoods = function (a, sam, jp) { mood(a, 'ng3-c-sam', sam); mood(a, 'ng3-c-sato ng3-c-ono ng3-c-kato', jp); };
  S.push({
    level: 'adv', id: 'cross-cultural-negotiation', title: '異文化間の交渉', pillar: '文化', file: 'cross-cultural.md',
    tag: '意思決定、信頼、反対意見の示し方は文化によって異なります。多くの日本のチームでは<b>根回し</b>、<b>稟議</b>、そして忍耐が鍵です。',
    code: ccCode.join('\n'),
    html:
      I('ng3-c-sc', 20, 14, '<div class="hd">4 つの尺度で見る 2 チーム <i class="ng3-lg blue">● Sam の会社</i> <i class="ng3-lg purple">● Kintsu チーム</i></div>' +
        CC_SC.map(function (s) {
          return '<div class="ng3-sc"><b>' + s[0] + '</b><span class="ng3-end">' + s[1] + '</span>' +
            '<span class="ng3-trk"><i class="ng3-dot blue" style="left:' + s[3] + '%"></i><i class="ng3-dot purple" style="left:' + s[4] + '%"></i></span>' +
            '<span class="ng3-end">' + s[2] + '</span></div>';
        }).join(''), { w: 584, cls: 'card gray hidden' }) +
      I('ng3-c-nm', 20, 14, '<div class="hd">根回し（nemawashi） · 「根を回して準備する」</div>' + CC_NM.map(function (r, k) {
        return '<div class="ng3-nm' + (k === CC_NM.length - 1 ? ' ng3-last' : '') + '"><i>' + r[0] + '</i><b>' + r[1] + '</b><span>' + r[2] + '</span></div>';
      }).join(''), { w: 584, cls: 'card purple hidden' }) +
      I('ng3-c-rg', 20, 14, '<div class="hd">稟議書（ringi-sho） · 起案：社員 200 名分の CloudDesk 導入</div><div class="ng3-stamps">' + CC_ST.map(function (s, k) {
        return '<div class="ng3-stamp" id="ng3-c-s' + k + '"><small>' + s[0] + '</small><i>' + s[2] + '</i><span>' + s[1] + '<br>' + s[3] + '</span></div>';
      }).join('') + '<div class="ng3-ok hidden" id="ng3-c-ok">承認<small>決裁済み</small></div></div>', { w: 584, cls: 'card red hidden' }) +
      I('ng3-c-tl', 20, 14, '<div class="hd">同じプロジェクト、2 つの進め方（例示、週）</div>' + CC_TL.map(function (t, k) {
        var seg = ['決定', '実行', '手戻り'];
        return '<div class="ng3-tl"><b>' + t[0] + '</b><span class="ng3-tlb">' + t[2].map(function (w, j) {
          return w ? '<i class="ng3-seg ng3-s' + j + '" style="width:' + (w / CC_W * 100).toFixed(2) + '%">' + (w < 2 ? '' : seg[j] + ' ') + w + '</i>' : '';
        }).join('') + '</span><em class="' + t[1] + '">' + CC_TOT[k] + ' 週</em></div>';
      }).join('') + '<div class="ng3-note">滑り出しは遅く、実行は速い：関係者がすでに納得している</div>', { w: 584, cls: 'card green hidden' }) +
      I('ng3-c-do', 20, 14, '<div class="hd">Sam が今すること</div>' + CC_DO.map(function (t, k) {
        return '<div class="ng3-li hidden" id="ng3-c-d' + k + '"><b>' + (k + 1) + '</b> ' + t + '</div>';
      }).join(''), { w: 584, cls: 'card blue hidden' }) +
      fig('ng3-c-sam', 40, 290, 'Sam', 'ベンダー', 'blue') +
      fig('ng3-c-sato', CC_X[0], 290, 'Sato', 'section mgr', 'purple') +
      fig('ng3-c-ono', CC_X[1], 290, 'Ono', 'マネージャー', 'amber ng3-mgr') +
      fig('ng3-c-kato', CC_X[2], 290, 'Kato', 'エンジニア', 'green') +
      bub('ng3-c-bs', 20, 196, 236, 'bl', 'blue') +
      bub('ng3-c-bj', 430, 196, 236, 'bl', 'purple') +
      tag('ng3-c-pat', 262, 320, 160, 'gray', '⏱ 沈黙… 忍耐') +
      moral('ng3-c-moral', '相手のプロセスを知り、時間をかけ、人を文化としてではなく一人の人として扱う'),
    steps: [
      { line: ccAt('# 異文化間', '同じ取引'), say: 'Sam は日本企業の Kintsu にソフトウェアを販売しています。最初の会議がうまくいったので、Sam は<b>今日の署名</b>を求めます。', run: function (a) {
        ccMoods(a, 'hap', null);
        a.text('ng3-c-bs', who('Sam', '素晴らしい会議でした！<b>今日署名</b>できますか？'));
        paint(a, CC_ALL, CC_FIGS + 'ng3-c-bs');
      }, wait: 3600 },
      { line: ccAt('（Erin Meyer', '# 違いが出やすい', '- コミュニケーション', '- 意思決定', '- 信頼', '- 反対意見'), say: 'Erin Meyer の<b>カルチャーマップ</b>は、チームを尺度上に位置付けます。ここでは 2 つのチームが、<b>意思決定</b>、信頼、反対意見の示し方で大きく離れています。', run: function (a) {
        ccMoods(a, null, null);
        paint(a, CC_ALL, CC_FIGS + 'ng3-c-sc');
      }, wait: 4400 },
      { line: ccAt('（人それぞれ'), say: 'これは<b>傾向</b>であって、規則ではありません。Sato がとても率直なこともあれば、Sam が合意形成を好むこともあります。尺度は人にレッテルを貼るためではなく、より良い質問をするために使いましょう。', run: function (a) {
        ccMoods(a, null, null);
        paint(a, CC_ALL, CC_FIGS + 'ng3-c-sc');
        a.flash('ng3-c-sc');
      }, wait: 4000 },
      { line: ccAt('- 会議は決める場ではなく', '- 沈黙と'), say: 'Sato は「<b>検討します</b>」と答え、沈黙が続きます。多くの日本企業では、会議は決める場ではなく<b>確認する</b>場です。', run: function (a) {
        ccMoods(a, 'sad', null);
        a.text('ng3-c-bs', who('Sam', '<b>今日署名</b>できますか？'));
        ccJp(a, 0, 'Sato', '検討します。<br>kentou shimasu · 「考えておきます」', 'purple');
        paint(a, CC_ALL, CC_FIGS + 'ng3-c-sc ng3-c-bs ng3-c-bj ng3-c-pat');
      }, wait: 4400 },
      { line: ccAt('- 根回し'), say: '<b>根回し</b>（nemawashi、「根を回して準備する」）：決定の前に関係者が<b>1 対 1</b> で話しておくので、会議で驚きが起きません。', run: function (a) {
        ccMoods(a, null, null);
        paint(a, CC_ALL, CC_FIGS + 'ng3-c-nm');
      }, wait: 4200 },
      { line: ccAt('- 稟議'), say: '<b>稟議</b>（ringi）：書面の提案が上の役職へ回り、承認者ごとに<b>印鑑</b>を集めます。ここまでで 2 つです。', run: function (a) {
        ccMoods(a, null, null); ccStamps(a, 2);
        paint(a, CC_ALL, CC_FIGS + 'ng3-c-rg');
      }, wait: 4200 },
      { line: ccAt('- 時間に余裕を持つ'), say: '<b>決定</b>までは遅くても、<b>実行</b>は速いことが多いです。この例では、合計 12 週間に対し、急いで手戻りが出た場合は 14 週間です。', run: function (a) {
        ccMoods(a, null, null);
        paint(a, CC_ALL, CC_FIGS + 'ng3-c-tl');
      }, wait: 4400 },
      { line: ccAt('- 資料は早めに', '- 取引だけでなく関係'), say: 'Sam は合わせます：<b>書面</b>の資料を早めに出し（根回しと稟議の中で回覧されます）、取引だけでなく<b>関係づくり</b>にも時間を使います。', run: function (a) {
        ccMoods(a, 'hap', 'hap'); ccDo(a, 2, -1);
        a.text('ng3-c-bs', who('Sam', '毎回の会議の前に、英語と日本語で要約をお送りします。'));
        paint(a, CC_ALL, CC_FIGS + 'ng3-c-do ng3-c-bs');
      }, wait: 4400 },
      { line: ccAt('- プロセスを尋ねる', '- その場でイエスかノー'), say: 'Sam はイエスを迫る代わりに、<b>プロセスを尋ねます</b>。これで Sato が、Sam が取引を前に進める手助けをできるようになります。', run: function (a) {
        ccMoods(a, null, 'hap'); ccDo(a, 4, 2);
        a.text('ng3-c-bs', who('Sam', '他にどなたの合意が必要で、何があればその方々の助けになりますか？'));
        ccJp(a, 0, 'Sato', '本部長の Mori です。コスト比較があると助かります。', 'purple');
        paint(a, CC_ALL, CC_FIGS + 'ng3-c-do ng3-c-bs ng3-c-bj');
      }, wait: 4600 },
      { line: ccAt('- 稟議', '- 時間に余裕を持つ'), say: '6 週目に最後の<b>印鑑</b>が押され、取引が承認されます。全員がすでに納得しているので、すぐに始められます。', run: function (a) {
        ccMoods(a, 'hap', 'hap'); ccStamps(a, CC_ST.length);
        paint(a, CC_ALL, CC_FIGS + 'ng3-c-rg ng3-c-moral');
      }, wait: 4400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'tough-tactics': {
      facts: [
        ['交渉の柔術', 'Fisher & Ury（『Getting to Yes』）：戦術に正面から押し返さず、身をかわして利害と基準へ話を向け直す'],
        ['バルコニーに上がる', 'William Ury（『Getting Past No』）：反応する前に間を置き、外からの視点を持つ'],
        ['極端なアンカー', '公正な価値から大きく離れた最初の数字。「間を取る」交渉を始めると、対案がその数字に引き寄せられる'],
        ['期限付きオファー', '比較検討をさせないための人為的な期限'],
        ['ニブル', '合意の後、相手がもう引き返せないと感じている時に出される小さな追加要求']
      ],
      pitfalls: [
        '極端なアンカーに自分も極端な数字で対抗すること。双方とも現実から遠く離れてしまいます。',
        '怒ったり、同じ戦術でやり返したりすること。状況がエスカレートし、冷静に考えられなくなります。',
        '実際には持っていない BATNA でハッタリをかけること。見抜かれると信用を失います。',
        '相手を非難すること（「それは安っぽい手口だ」）。人ではなく戦術に名前を付けましょう。'
      ],
      uses: [
        '強引なセールストークを使うベンダーからの購入。',
        '「今日だけ」の価格が付いた車、不動産、契約の購入。',
        '上司が強硬役を演じる社内の予算交渉。',
        '自分の側の強硬な癖に気づき、それをやめること。'
      ],
      interview: [
        { q: '相手が「最終提示です。受けるか、やめるかです」と言ってきました。どうしますか？', a: '落ち着いて、撤退ラインと BATNA と比較します。それより悪ければ、丁寧にそう伝えて扉は開けておきます。多くの場合、より良い提示が続きます。それより良ければ、受け入れてもかまいません。' },
        { q: 'ありえない最初の提示にはどう答えますか？', a: '直接対案を出さないことです。間を置いてから、客観的なデータ（市場の見積もり、ベンチマーク）でアンカーを設定し直し、相手がその数字に至った根拠を尋ねます。' }
      ]
    },
    'multi-party': {
      facts: [
        ['連合', 'より大きな交渉の中で力を得るために、共に行動することに合意した部分グループ'],
        ['安定した合意', 'どの部分グループも単独ではより良い結果を得られない配分（ゲーム理論では「コア」に属する配分）'],
        ['単一テキスト方式', '1 つの共有草案をラウンドごとに改善していく方法。Roger Fisher の発案で、キャンプ・デービッド合意（1978 年）で使われた'],
        ['阻止連合', '自ら合意を作ることはできないが、合意を止めることはできるグループ'],
        ['順序付け', 'Lax & Sebenius：最初に誰に働きかけるかを選び、早い段階の合意で勢いをつける']
      ],
      pitfalls: [
        '多数の 1 対 1 の交渉として扱い、他者どうしのサイドディールを見落とすこと。',
        '多数決を強行すること。票で負けた当事者が実行を妨害するかもしれません。',
        '各部分グループが単独で得られる額を確認せずに、価値を均等に分けること。',
        '多くの人が動く必要があるのに、役割と期日をあいまいにしておくこと。'
      ],
      uses: [
        '企業間のジョイントベンチャーや共有サービス。',
        '複数の部門が 1 つの予算を共有するプロジェクト。',
        '業界団体、標準化団体、官民の取引。',
        '多くのステークホルダーが関わる家族や地域の意思決定。'
      ],
      interview: [
        { q: '3 社のパートナーのうち 2 社が、あなた抜きでサイドディールを結ぼうとしています。どうしますか？', a: '全員がそろって初めて生まれる価値を示し、2 社それぞれがサイドディールより多く得られる配分を提案します。それができなければ、自分の BATNA を改善します。' },
        { q: 'なぜ安易な多数決を避けるべきなのですか？', a: '負けた当事者が後で抵抗したり妨害したりするかもしれないからです。合意形成は時間がかかりますが、全員が実行する合意になります。' }
      ]
    },
    'cross-cultural-negotiation': {
      facts: [
        ['カルチャーマップ（The Culture Map）', 'Erin Meyer（2014 年）：8 つの尺度。例：コミュニケーション、意思決定、信頼、反対意見'],
        ['高コンテクストと低コンテクスト', 'Edward T. Hall：意味のどれだけが明示的な言葉ではなく文脈に込められているか'],
        ['根回し（nemawashi）', '会議の前に 1 対 1 で非公式に合意を作ること。文字どおりには「根の周りを回る」'],
        ['稟議（ringi）', '書面の提案（稟議書）を回覧し、上の役職へ順に承認の印鑑（はんこ）を集めること'],
        ['検討します（kentou shimasu）', '「検討します」：文字どおりの場合もあるが、丁寧な「今はやめておきます」であることが多い。後で確認する']
      ],
      pitfalls: [
        'ステレオタイプ化：日本人（あるいはどの国の人でも）の相手は皆同じように振る舞うと思い込むこと。',
        '沈黙を同意と受け取ること、あるいは沈黙を値引きで埋めること。',
        '実際のプロセスが会議の外で進んでいるのに、会議の場で決定を迫ること。',
        '「ただの雑談だ」として関係づくりの時間を省くこと。'
      ],
      uses: [
        '日本企業への販売や日本企業との提携。',
        '一方がトップダウンで、もう一方が合意形成で意思決定するグローバルチーム。',
        '承認ルートを含めたスケジュールの計画。',
        '提案を聞くのではなく読む人のために書面の要約を用意すること。'
      ],
      interview: [
        { q: '日本の顧客が「検討します」と言って黙ってしまいました。次はどうしますか？', a: 'イエスを迫らないことです。軽い次のステップに合意し、書面の資料を送り、窓口の担当者に 1 対 1 で、他に誰の合意が必要か、何があればその人たちの助けになるかを尋ねます。' },
        { q: 'なぜ合意形成による意思決定は、全体で見ると速くなることがあるのですか？', a: '関係者が早い段階で懸念を出す（根回し、稟議）ので、承認された後は手戻りや抵抗がほとんどなく実行が進むからです。' }
      ]
    }
  });
})();
