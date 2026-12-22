/* Mindfulness & Wellbeing track — Intermediate lessons (level 'mid'): a simple mindfulness practice,
 * noticing & reframing thoughts, movement & energy. General education, not medical advice.
 * Stage is 800 x 450 px; the right-hand panel is a NOTES panel (lang: 'notes'). Each step highlights the
 * note line(s) it illustrates, looked up by text with `at` (it throws if a looked-up line is missing,
 * so notes and steps cannot drift apart). People are simple schematic SVG figures; moods change the mouth.
 * Every step sets its end state directly (a.later runs immediately while fast-forwarding), so a deep
 * link lands on the same picture as live playback. Numbers on stage come from fixed data below, with
 * checks that throw if they drift. CSS: intermediate.css (wb2-*). */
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
        if (hit < 0) throw new Error(name + ': note line not found');
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };

  /* ---- a person: head, body, open or closed eyes, three mouths (ok / happy / sad) ---- */
  var FIG = '<svg class="wb2-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="wb2-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<circle class="wb2-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="wb2-eye" cx="27" cy="18.5" r="1.8"/><circle class="wb2-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="wb2-shut" d="M24.5 18.5 Q27 20.5 29.5 18.5"/><path class="wb2-shut" d="M34.5 18.5 Q37 20.5 39.5 18.5"/>' +
    '<path class="wb2-mo wb2-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="wb2-mo wb2-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="wb2-mo wb2-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b>' + name + '</b><small>' + (role || '') + '</small>', { w: 64, cls: 'wb2-fig ' + (cls || 'gray') });
  };
  var mood = function (a, id, m) { a.rm(id, 'wb2-hap wb2-sad'); if (m) a.add(id, 'wb2-' + m); };
  var talk = function (a, id, html) { a.text(id, html); a.show(id); a.flash(id); };

  var S = [];

  /* ======================= 1. A Simple Mindfulness Practice ======================= */
  var mpCode = [
    '# シンプルなマインドフルネスの実践',
    'マインドフルネス：今この瞬間に、',
    '  意図的に、評価や判断をせずに注意を向けること',
    '（Jon Kabat-Zinn の MBSR コースで広く知られるようになった）',
    '',
    '# 準備（1 分）',
    '- 楽に座る。背筋は伸ばすが、力まない',
    '- タイマーをセット：最初は 5 分で十分',
    '- アンカーを選ぶ：鼻かお腹で感じる呼吸',
    '',
    '# ループ',
    '1 アンカー：呼吸に注意を置く',
    '2 さまよう：心がそれる（これは普通のこと）',
    '3 気づく：「あ、考えている」',
    '4 戻る：やさしく呼吸に戻る',
    '',
    '# 戻るたびに 1 レップ',
    '- 筋トレと同じ：気づくことこそが練習',
    '- 「雑念の多い」セッション = 多くのレップであり、失敗ではない',
    '',
    '# 自分にやさしく',
    '- 「自分は下手だ」も、ただの思考の 1 つ',
    '- ラベル付けして戻る。自分を責めない',
    '',
    '# 定着させる',
    '- 毎日同じ時間に（例：朝のコーヒーの後）',
    '- 日常での練習：マインドフルな 1 杯や散歩',
    '- つらさが強まったら、中断して支援を求める',
    '（一般的な教育情報であり、医学的助言ではありません）'
  ];
  var mpAt = finder(mpCode, 'mindfulness-practice');
  /* a 5-minute session: the mind wanders 4 times; each return is one rep */
  var SESSION = 300, WANDER = [40, 95, 170, 240];
  if (WANDER.length !== 4 || WANDER.some(function (t, k) { return t <= 0 || t >= SESSION || (k && t <= WANDER[k - 1]); }))
    throw new Error('mindfulness-practice: data');
  var fmt = function (s) { return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); };
  var LOOP = [['アンカー', '呼吸', 'blue'], ['さまよう', 'それる', 'amber'], ['気づく', '「考えている」', 'purple'], ['戻る', 'やさしく', 'green']];
  var mpLoop = function (a, k) { for (var j = 0; j < LOOP.length; j++) a.rm('wb2-mp-l' + j, 'wb2-on'); if (k >= 0) a.add('wb2-mp-l' + k, 'wb2-on'); };
  var mpTime = function (a, t) {
    a.css('wb2-mp-fill', 'width', (t / SESSION * 100) + '%');
    a.text('wb2-mp-tm', '⏱ ' + fmt(t) + ' / ' + fmt(SESSION) + (t === SESSION ? ' ✓' : '') + ' · アンカー：呼吸');
  };
  var mpThink = function (a, html) { a.show('wb2-mp-d1 wb2-mp-d2'); talk(a, 'wb2-mp-th', '<i class="wb2-btag">考え</i>' + html); };
  S.push({
    level: 'mid', id: 'mindfulness-practice', title: 'シンプルなマインドフルネスの実践', pillar: 'マインドフルネス', file: 'mindfulness-practice.md',
    tag: 'アンカー、さまよう、気づく、戻る：注意を戻すたびに <b>1 レップ</b>です。',
    code: mpCode.join('\n'),
    html:
      I('wb2-mp-tm', 20, 44, '', { cls: 'chip blue big wb2-timer hidden' }) +
      I('wb2-mp-ring', 130, 110, '', { w: 180, h: 180, cls: 'wb2-ring blue hidden' }) +
      fig('wb2-mp-asha', 188, 168, 'Asha', '練習中', 'blue hidden') +
      I('wb2-mp-d1', 256, 150, '', { w: 12, h: 12, cls: 'wb2-dot purple hidden' }) +
      I('wb2-mp-d2', 246, 166, '', { w: 8, h: 8, cls: 'wb2-dot purple hidden' }) +
      I('wb2-mp-th', 270, 96, '', { w: 196, cls: 'wb2-bub wb2-th purple hidden' }) +
      I('wb2-mp-tag', 312, 168, '', { cls: 'wb2-tag purple hidden' }) +
      I('wb2-mp-tl', 20, 312, '<div class="hd">5 分間のセッション 1 回</div>' +
        '<div class="wb2-tl"><span class="wb2-tlf" id="wb2-mp-fill" style="width:0%"></span>' +
        WANDER.map(function (t, k) {
          return '<span class="wb2-mk amber hidden" id="wb2-mp-m' + k + '" style="left:' + (t / SESSION * 100) + '%">' + (k + 1) + '</span>';
        }).join('') + '</div>' +
        '<div class="wb2-tls"><span>0:00</span><span>さまよう → 気づく → 戻る</span><span>' + fmt(SESSION) + '</span></div>',
        { w: 440, cls: 'card blue hidden' }) +
      I('wb2-mp-loop', 490, 46, '<div class="hd">練習のループ</div>' + LOOP.map(function (l, k) {
        return '<div class="wb2-row ' + l[2] + '" id="wb2-mp-l' + k + '"><i>' + (k + 1) + '</i><b>' + l[0] + '</b><small>' + l[1] + '</small></div>';
      }).join(''), { w: 290, cls: 'card gray hidden' }) +
      I('wb2-mp-reps', 490, 248, '<div class="hd">戻った回数 = レップ数</div><div class="wb2-kv"><b class="wb2-big green" id="wb2-mp-rn">0</b>' +
        '<span>戻るたびに注意力が鍛えられる</span></div>', { w: 290, cls: 'card green hidden' }) +
      I('wb2-mp-tips', 490, 336, '<div class="row"><span class="chip blue">毎日同じ時間に</span><span class="chip green">マインドフルな 1 杯</span></div>' +
        '<div class="row"><span class="chip amber">つらいとき？ 中断 · 支援を求める</span></div>', { w: 290, cls: 'hidden' }) +
      moral('wb2-mp-moral', '心はさまようものです。気づいて戻ることこそが練習です。'),
    steps: [
      { line: mpAt('マインドフルネス：今この', '意図的に', '（Jon Kabat'), say: '<b>マインドフルネス</b>とは、今この瞬間に、意図的に、<b>評価や判断をせずに</b>注意を向けることです。', run: function (a) {
        a.show('wb2-mp-asha wb2-mp-ring wb2-mp-loop'); mpLoop(a, -1);
      }, wait: 3000 },
      { line: mpAt('# 準備', '- 楽に座る', '- タイマーをセット', '- アンカーを選ぶ'), say: 'Asha は楽に座り、<b>5 分</b>のタイマーをセットして、<b>アンカー</b>として呼吸の感覚を選びます。', run: function (a) {
        a.show('wb2-mp-tm wb2-mp-tl'); mpTime(a, 0); a.add('wb2-mp-asha', 'wb2-calm');
      }, wait: 3200 },
      { line: mpAt('1 アンカー'), say: '彼女は呼吸に注意を置きます。吸って…吐いて。変える必要はなく、ただ<b>感じる</b>だけです。', run: function (a) {
        a.add('wb2-mp-ring', 'wb2-br'); a.rm('wb2-mp-ring', 'wb2-dim'); mpLoop(a, 0); mpTime(a, 20);
      }, wait: 3400 },
      { line: mpAt('2 さまよう'), say: '0:40 に、心がメールのことへ<b>さまよいます</b>。これは心の自然な働きで、失敗ではありません。', run: function (a) {
        mpThink(a, 'Ken のメールに返信したっけ？');
        a.rm('wb2-mp-ring', 'wb2-br'); a.add('wb2-mp-ring', 'wb2-dim'); mpLoop(a, 1); mpTime(a, WANDER[0]);
        a.show('wb2-mp-m0'); tone(a, 'wb2-mp-m0', 'amber');
      }, wait: 3400 },
      { line: mpAt('3 気づく'), say: '彼女はそれに<b>気づき</b>、「あ、<b>考えている</b>」とやさしくラベルを付けます。', run: function (a) {
        a.text('wb2-mp-tag', '考えている'); tone(a, 'wb2-mp-tag', 'purple'); a.show('wb2-mp-tag'); a.flash('wb2-mp-tag'); mpLoop(a, 2);
      }, wait: 3000 },
      { line: mpAt('4 戻る', '# 戻るたびに 1 レップ'), say: 'そして、やさしく呼吸に<b>戻ります</b>。この 1 回の戻りが <b>1 レップ</b>で、ウエイトを 1 回持ち上げるのと同じです。', run: function (a) {
        a.hide('wb2-mp-th wb2-mp-d1 wb2-mp-d2 wb2-mp-tag');
        a.add('wb2-mp-ring', 'wb2-br'); a.rm('wb2-mp-ring', 'wb2-dim'); mpLoop(a, 3);
        tone(a, 'wb2-mp-m0', 'green'); a.show('wb2-mp-reps'); a.set('wb2-mp-rn', '1');
      }, wait: 3400 },
      { line: mpAt('- 筋トレと同じ', '- 「雑念の多い」セッション'), say: 'これが何度も起こります：<b>' + WANDER.length + ' 回さまよい</b>、つまり<b>' + WANDER.length + ' レップ</b>です。雑念の多いセッションは失敗ではなく、良いトレーニングです。', run: function (a) {
        mpLoop(a, -1);
        WANDER.forEach(function (t, k) { a.later(250 * k, function () { a.show('wb2-mp-m' + k); tone(a, 'wb2-mp-m' + k, 'green'); }); });
        mpTime(a, SESSION); a.set('wb2-mp-rn', String(WANDER.length));
      }, wait: 3600 },
      { line: mpAt('# 自分にやさしく', '- 「自分は下手だ」', '- ラベル付け'), say: 'よくある考え：「自分はこれが<b>下手</b>だ」。それもただの思考の 1 つです。ラベルを付けて、<b>やさしく</b>戻りましょう。', run: function (a) {
        mpThink(a, '自分はこれが下手だ…');
        a.text('wb2-mp-tag', '評価 · ただの思考'); tone(a, 'wb2-mp-tag', 'amber'); a.show('wb2-mp-tag'); a.flash('wb2-mp-tag');
      }, wait: 3400 },
      { line: mpAt('# 定着させる', '- 毎日同じ時間に', '- 日常での練習', '- つらさが強まったら', '（一般的な教育情報'), say: '習慣にしましょう：毎日<b>同じ時間</b>に行い、日常の中でも練習します。練習でつらさが強まったら、中断して<b>支援を求めて</b>ください。', run: function (a) {
        a.hide('wb2-mp-th wb2-mp-d1 wb2-mp-d2 wb2-mp-tag'); a.show('wb2-mp-tips'); a.flash('wb2-mp-tips');
        a.rm('wb2-mp-asha', 'wb2-calm'); mood(a, 'wb2-mp-asha', 'hap');
      }, wait: 3600 },
      { say: '心はさまようものです。<b>気づいて戻ること</b>こそが練習です。', run: function (a) {
        a.show('wb2-mp-moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 2. Noticing & Reframing Thoughts ======================= */
  var rfCode = [
    '# 思考に気づき、捉え直す',
    'ABC モデル（Albert Ellis。CBT で使われる）：',
    'A  きっかけの出来事（Activating event）：起きたこと',
    'B  信念（Belief）：それについての考え',
    'C  結果（Consequence）：感情と行動',
    '（A だけでなく B が、C の多くを左右する）',
    '',
    '# 1. 自動思考を捉える',
    '- 速く、もっともらしく、極端なことが多い',
    '- 感情の強さを評価：0–100',
    '',
    '# 2. 一歩引いて見る',
    '「私は、…という考えを抱いていることに気づいている」',
    '',
    '# 3. 思考のわなに名前を付ける',
    '- 破局的思考：最悪の事態に飛躍する',
    '- 心の読みすぎ：他人の考えを決めつける',
    '- （他にも：全か無か思考、レッテル貼り）',
    '',
    '# 4. 根拠を確かめる',
    '- その考えを支える根拠は？',
    '- 支えない根拠は？',
    '',
    '# 5. バランスの取れた考え',
    '- 現実的に。無理にポジティブにしない',
    '- 感情を再評価する',
    '',
    '# 6. 役立つ行動を 1 つ取る',
    '',
    '# 助けを求めるタイミング',
    '- 落ち込みや不安が 2 週間以上ほぼ毎日続く',
    '- 自分を傷つける考え：今すぐ助けを求める',
    '  （医師、危機相談窓口、救急サービス）'
  ];
  var rfAt = finder(rfCode, 'reframing-thoughts');
  /* feeling intensity before and after reframing (0-100), and the evidence */
  var FEEL = [80, 40];
  var EV_FOR = ['短いメッセージで、用件が書かれていない'];
  var EV_AG = ['前回の評価は良かった', 'Mira はよく短い打ち合わせを入れる', '警告のサインや苦情はない'];
  if (FEEL[0] - FEEL[1] !== 40 || EV_FOR.length !== 1 || EV_AG.length !== 3) throw new Error('reframing-thoughts: data');
  var rfFeel = function (a, k, t) { a.css('wb2-rf-mi', 'width', FEEL[k] + '%'); a.set('wb2-rf-mv', FEEL[k] + ' / 100'); tone(a, 'wb2-rf-meter', t); };
  var abc = function (id, x, w, letter, name) {
    return I(id, x, 44, '<div class="hd">' + letter + ' · ' + name + '</div><div class="wb2-note" id="' + id + '-t">…</div>',
      { w: w, h: 106, cls: 'card wb2-abc gray hidden' });
  };
  S.push({
    level: 'mid', id: 'reframing-thoughts', title: '思考に気づき、捉え直す', pillar: '思考', file: 'reframing-thoughts.md',
    tag: '<b>自動思考</b>を捉え、根拠と照らし合わせて、より<b>バランスの取れた</b>考えを見つけます。',
    code: rfCode.join('\n'),
    html:
      abc('wb2-rf-a', 20, 130, 'A', '出来事') +
      I('wb2-rf-ar1', 151, 84, '→', { cls: 'label hidden' }) +
      abc('wb2-rf-b', 166, 146, 'B', '考え') +
      I('wb2-rf-ar2', 313, 84, '→', { cls: 'label hidden' }) +
      abc('wb2-rf-c', 328, 132, 'C', '感情') +
      I('wb2-rf-traps', 20, 162, '<span class="chip red">破局的思考</span> <span class="chip red">心の読みすぎ</span>', { w: 440, cls: 'hidden' }) +
      fig('wb2-rf-ravi', 40, 244, 'Ravi', '開発者', 'blue hidden') +
      I('wb2-rf-d1', 112, 238, '', { w: 8, h: 8, cls: 'wb2-dot red hidden' }) +
      I('wb2-rf-d2', 124, 224, '', { w: 12, h: 12, cls: 'wb2-dot red hidden' }) +
      I('wb2-rf-th', 140, 204, '', { w: 320, cls: 'wb2-bub wb2-th red hidden' }) +
      I('wb2-rf-say', 20, 196, '', { w: 300, cls: 'wb2-bub wb2-bl blue hidden' }) +
      I('wb2-rf-meter', 140, 300, '<div class="wb2-mv"><span>不安（自己評価）</span><b id="wb2-rf-mv">0 / 100</b></div>' +
        '<div class="wb2-meter"><i id="wb2-rf-mi" style="width:0%"></i></div>', { w: 320, cls: 'card red hidden' }) +
      I('wb2-rf-ev', 490, 46, '<div class="hd">根拠を確かめる</div><div class="wb2-sub">考えを支える根拠</div>' +
        EV_FOR.map(function (e, k) { return '<div class="wb2-row red wb2-ev" id="wb2-rf-f' + k + '"><i>+</i>' + e + '</div>'; }).join('') +
        '<div class="wb2-sub">支えない根拠</div>' +
        EV_AG.map(function (e, k) { return '<div class="wb2-row green wb2-ev hidden" id="wb2-rf-g' + k + '"><i>–</i>' + e + '</div>'; }).join(''),
        { w: 290, cls: 'card amber hidden' }) +
      I('wb2-rf-bal', 490, 292, '<div class="hd">バランスの取れた考え</div><div class="wb2-note">「たぶんプロジェクトの話だろう。 ' +
        'フィードバックなら、受け止めて学べる。」</div>', { w: 290, cls: 'card green hidden' }) +
      moral('wb2-rf-moral', '思考は事実ではなく推測：確かめてから行動する'),
    steps: [
      { line: rfAt('ABC モデル', 'A  きっかけ', 'B  信念', 'C  結果', '（A だけでなく B'), say: '<b>ABC</b> モデル：出来事（A）は、それについての考え（B）を<b>通して</b>感情（C）につながります。', run: function (a) {
        a.show('wb2-rf-a wb2-rf-b wb2-rf-c wb2-rf-ar1 wb2-rf-ar2 wb2-rf-ravi');
        a.set('wb2-rf-a-t', 'Mira（マネージャー）：「明日、少し話せますか？」'); tone(a, 'wb2-rf-a', 'blue');
      }, wait: 3400 },
      { line: rfAt('# 1. 自動思考を捉える', '- 速く、もっともらしく'), say: 'Ravi の<b>自動思考</b>が素早く浮かび、本当のように感じられます：「まずいことになった」。', run: function (a) {
        a.show('wb2-rf-d1 wb2-rf-d2'); tone(a, 'wb2-rf-th', 'red');
        talk(a, 'wb2-rf-th', '<i class="wb2-btag">自動思考</i>まずいことになった。クビにされるんだ。');
        a.set('wb2-rf-b-t', 'まずいことになった。'); tone(a, 'wb2-rf-b', 'red'); mood(a, 'wb2-rf-ravi', 'sad');
      }, wait: 3400 },
      { line: rfAt('C  結果', '- 感情の強さを評価'), say: '続いて感情が生じます：不安で胸が締めつけられ、集中できません。彼はその強さを<b>評価</b>します：100 点中 ' + FEEL[0] + ' 点です。', run: function (a) {
        a.set('wb2-rf-c-t', '不安、胸の締めつけ、集中できない'); tone(a, 'wb2-rf-c', 'red');
        a.show('wb2-rf-meter'); rfFeel(a, 0, 'red');
      }, wait: 3400 },
      { line: rfAt('# 2. 一歩引いて', '「私は、'), say: '彼は<b>一歩引いて</b>みます：「私は、…という考えを抱いていることに気づいている」。考えは彼が抱いているものであって、事実ではありません。', run: function (a) {
        tone(a, 'wb2-rf-th', 'gray');
        talk(a, 'wb2-rf-th', '<i class="wb2-btag">気づき</i>私は、「まずいことになった」という考えを抱いていることに気づいている。');
      }, wait: 3400 },
      { line: rfAt('# 3. 思考のわなに名前を付ける', '- 破局的思考', '- 心の読みすぎ'), say: '彼は<b>思考のわな</b>に名前を付けます：最悪の事態への飛躍と、Mira の考えの決めつけです。', run: function (a) {
        a.show('wb2-rf-traps'); a.flash('wb2-rf-traps');
      }, wait: 3200 },
      { line: rfAt('# 4. 根拠を確かめる', '- その考えを支える', '- 支えない'), say: '彼は<b>根拠を確かめます</b>。考えを支える根拠が ' + EV_FOR.length + ' 点、支えない根拠が ' + EV_AG.length + ' 点です。', run: function (a) {
        a.show('wb2-rf-ev');
        EV_AG.forEach(function (e, k) { a.later(400 + 350 * k, function () { a.show('wb2-rf-g' + k); }); });
      }, wait: 3600 },
      { line: rfAt('# 5. バランスの取れた', '- 現実的に。無理に'), say: '<b>バランスの取れた</b>考え：現実的で、無理にポジティブにはしません。フィードバックの可能性も認めます。', run: function (a) {
        a.show('wb2-rf-bal'); a.flash('wb2-rf-bal');
        a.set('wb2-rf-b-t', 'たぶんプロジェクトの話。'); tone(a, 'wb2-rf-b', 'green');
        tone(a, 'wb2-rf-th', 'green'); talk(a, 'wb2-rf-th', '<i class="wb2-btag">バランス</i>たぶんプロジェクトの話だろう。フィードバックなら受け止められる。');
      }, wait: 3600 },
      { line: rfAt('- 感情を再評価'), say: '彼は感情を<b>再評価</b>します： ' + FEEL[0] + ' → ' + FEEL[1] + '。まだ少し緊張していますが、それで大丈夫です。', run: function (a) {
        rfFeel(a, 1, 'amber'); mood(a, 'wb2-rf-ravi', null);
        a.set('wb2-rf-c-t', '少し緊張、集中できる'); tone(a, 'wb2-rf-c', 'amber');
      }, wait: 3200 },
      { line: rfAt('# 6. 役立つ行動を 1 つ'), say: 'そして<b>役立つ行動</b>を 1 つ：準備できるように、何の打ち合わせか尋ねます。', run: function (a) {
        a.hide('wb2-rf-th wb2-rf-d1 wb2-rf-d2'); mood(a, 'wb2-rf-ravi', 'hap');
        talk(a, 'wb2-rf-say', '「もちろんです！準備したいので、何の件か教えてもらえますか？」');
      }, wait: 3200 },
      { line: rfAt('# 助けを求めるタイミング', '- 落ち込みや不安', '- 自分を傷つける', '（医師'), say: 'これはセルフヘルプのスキルであり、治療ではありません。落ち込みや不安が<b>数週間</b>続くなら医師に相談してください。自傷の考えがあるときは<b>今すぐ</b>助けが必要です。', run: function (a) {
        a.show('wb2-rf-moral');
      }, wait: 4000 }
    ]
  });

  /* ======================= 3. Movement & Energy ======================= */
  /* an example week (moderate minutes, Mon..Sun) and strength days, checked against the WHO range */
  var DAYS = ['月', '火', '水', '木', '金', '土', '日'];
  var WEEK = [30, 20, 30, 0, 30, 40, 0], STRENGTH = [1, 5], ENERGY = [4, 7];
  var SNACKS = [10, 11, 12.5, 14, 15, 16], LUNCH = 2;
  var TOTAL = WEEK.reduce(function (s, m) { return s + m; }, 0);
  if (TOTAL !== 150 || TOTAL > 300 || STRENGTH.length < 2 || WEEK.length !== 7 || ENERGY[1] <= ENERGY[0]) throw new Error('movement-energy: data');
  var wk = function (from, to) {
    return '  ' + DAYS.slice(from, to).map(function (d, k) { return d + ' ' + WEEK[from + k]; }).join(' · ');
  };
  var meCode = [
    '# 運動とエネルギー',
    '- 長時間の座りっぱなし：体がこわばり、エネルギーが落ちる',
    '- 短い運動で、エネルギーと気分が上がることが多い',
    '',
    '# ムーブメントスナック（こまめな運動）',
    '- 30–60 分ごと：2–5 分体を動かす',
    '- 立つ、伸びをする、階段を使う、水を汲みに行く',
    '- 昼食後に歩く（10 分）',
    '',
    '# トークテスト（強度）',
    '- 低強度：歌える',
    '- 中強度：話せるが、歌えない',
    '- 高強度：数語しか話せない',
    '',
    '# WHO ガイドライン（成人、2020 年）',
    '- 週 150–300 分の中強度運動',
    '  （または高強度運動 75–150 分）',
    '- 筋力トレーニングを週 2 日以上',
    '- 座る時間を減らす。少しの運動でも無駄にならない',
    '',
    '# 1 週間の例（分）',
    wk(0, 4),
    wk(4, 7) + ' = ' + TOTAL + ' min',
    '',
    '# 小さく始める',
    '- 習慣に組み合わせる：昼食後に歩く',
    '- 歩きながらの 1on1、通話は立って',
    '',
    '# 安全第一',
    '- 少しずつ増やす',
    '- まず医師に相談する：持病がある、',
    '  痛みやめまいがある、妊娠中の場合',
    '- 次の場合は中止：胸の痛み、気が遠くなる感じ'
  ];
  var meAt = finder(meCode, 'movement-energy');
  var BAT_IN = 86; /* inner height of the battery in px */
  var meBat = function (a, k, t) {
    a.css('wb2-me-batf', 'height', Math.round(BAT_IN * ENERGY[k] / 10) + 'px'); tone(a, 'wb2-me-batf', t);
    a.set('wb2-me-bv', ENERGY[k] + '/10'); tone(a, 'wb2-me-batl', t);
  };
  var hourPct = function (h) { return ((h - 9) / 8 * 100) + '%'; };
  var BAR_MAX = 40, BAR_PX = 86;
  S.push({
    level: 'mid', id: 'movement-energy', title: '運動とエネルギー', pillar: '身体', file: 'movement-energy.md',
    tag: '1 日を通した短い<b>ムーブメントスナック</b>と、週 ' + TOTAL + '+ 分の運動は、多くの場合エネルギーと気分を高めます。',
    code: meCode.join('\n'),
    html:
      I('wb2-me-sit', 20, 44, '', { cls: 'chip gray hidden' }) +
      fig('wb2-me-lena', 50, 150, 'Lena', 'アナリスト', 'purple hidden') +
      I('wb2-me-bat', 164, 136, '<span class="wb2-batf gray" id="wb2-me-batf" style="height:0px"></span>', { w: 56, h: 100, cls: 'wb2-bat hidden' }) +
      I('wb2-me-batl', 132, 244, 'エネルギー <b id="wb2-me-bv">–</b><br>自己評価', { w: 120, cls: 'wb2-batl gray hidden' }) +
      I('wb2-me-talk', 256, 44, '<div class="hd">トークテスト</div>' +
        '<div class="wb2-row blue"><b>低強度</b><small>歌える</small></div>' +
        '<div class="wb2-row green"><b>中強度</b><small>話せるが歌えない</small></div>' +
        '<div class="wb2-row amber"><b>高強度</b><small>数語だけ</small></div>', { w: 204, cls: 'card blue hidden' }) +
      I('wb2-me-idea', 256, 44, '<div class="hd">小さく始める</div>' +
        '<div class="wb2-row green">昼食後に歩く</div><div class="wb2-row green">歩きながらの 1on1</div>' +
        '<div class="wb2-row green">通話は立って</div>', { w: 204, cls: 'card green hidden' }) +
      I('wb2-me-safe', 256, 44, '<div class="hd">安全第一</div><div class="wb2-note">少しずつ増やしましょう。次の場合はまず医師に相談してください： ' +
        '持病、痛み、めまいがある、または妊娠中。胸の痛みや気が遠くなる感じがあれば<b>中止</b>してください。</div>', { w: 204, cls: 'card red hidden' }) +
      I('wb2-me-day', 20, 300, '<div class="hd">ある勤務日 · ムーブメントスナック</div><div class="wb2-day">' +
        SNACKS.map(function (h, k) {
          return '<span class="wb2-snk hidden' + (k === LUNCH ? ' wb2-lunch' : '') + '" id="wb2-me-s' + k + '" style="left:' + hourPct(h) + '"></span>';
        }).join('') + '</div><div class="wb2-hrs">' +
        [9, 11, 13, 15, 17].map(function (h) { return '<span style="left:' + hourPct(h) + '">' + h + ':00</span>'; }).join('') + '</div>',
        { w: 440, cls: 'card green hidden' }) +
      I('wb2-me-week', 490, 46, '<div class="hd">1 週間の例 · 中強度の分数</div><div class="wb2-chart">' +
        WEEK.map(function (m, k) {
          return '<div class="wb2-col"><em>' + m + '</em><span class="wb2-bar" id="wb2-me-b' + k + '" style="height:0px"></span></div>';
        }).join('') + '</div><div class="wb2-days">' + DAYS.map(function (d) { return '<span>' + d + '</span>'; }).join('') + '</div>' +
        '<div class="wb2-str">' + DAYS.map(function (d, k) {
          return '<span>' + (STRENGTH.indexOf(k) !== -1 ? '<b class="hidden" id="wb2-me-st' + k + '">S</b>' : '') + '</span>';
        }).join('') + '</div>' +
        '<div class="wb2-tot"><span>合計</span><b class="green" id="wb2-me-tot">0 分</b></div>', { w: 290, cls: 'card green hidden' }) +
      I('wb2-me-who', 490, 296, '<div class="hd">WHO ガイドライン · 成人</div>' +
        '<div class="wb2-row green"><b>150–300</b>分 中強度 / 週</div>' +
        '<div class="wb2-row purple"><b>週 2 日以上</b>筋力トレーニング</div>', { w: 290, cls: 'card gray hidden' }) +
      moral('wb2-me-moral', '少しずつ、こまめに動く：エネルギーはあとからついてくる'),
    steps: [
      { line: meAt('# 運動とエネルギー', '- 長時間の座りっぱなし'), say: 'Lena は 2 時間以上座りっぱなしです。体が<b>こわばり</b>、エネルギーが落ちています：10 点中およそ ' + ENERGY[0] + ' 点です。', run: function (a) {
        a.show('wb2-me-sit wb2-me-lena wb2-me-bat wb2-me-batl'); a.text('wb2-me-sit', '⏱ 座りっぱなし 2 時間 10 分'); tone(a, 'wb2-me-sit', 'gray');
        mood(a, 'wb2-me-lena', 'sad'); meBat(a, 0, 'amber');
      }, wait: 3200 },
      { line: meAt('- 短い運動', '- 30–60 分ごと', '- 立つ、伸びをする'), say: '彼女は<b>ムーブメントスナック</b>を取ります：立ち上がり、伸びをして、3 分歩きます。多くの人は気分が上向きます：10 点中 ' + ENERGY[1] + ' 点です。', run: function (a) {
        a.set('wb2-me-sit', '🚶 3 分動いた'); tone(a, 'wb2-me-sit', 'green');
        mood(a, 'wb2-me-lena', 'hap'); meBat(a, 1, 'green');
      }, wait: 3400 },
      { line: meAt('# ムーブメントスナック（こまめな運動）', '- 昼食後に歩く'), say: '1 日に分散させます：およそ<b>1 時間ごと</b>に短く動き、さらに昼食後に 10 分歩きます。', run: function (a) {
        a.show('wb2-me-day');
        SNACKS.forEach(function (h, k) { a.later(200 * k, function () { a.show('wb2-me-s' + k); }); });
      }, wait: 3400 },
      { line: meAt('# トークテスト', '- 低強度', '- 中強度', '- 高強度'), say: '「中強度」とはどのくらい？ <b>トークテスト</b>を使います：話せるが、歌えない程度です。', run: function (a) {
        a.show('wb2-me-talk'); a.flash('wb2-me-talk');
      }, wait: 3200 },
      { line: meAt('# WHO ガイドライン', '- 週 150–300 分', '（または高強度運動 75–150', '- 座る時間を減らす'), say: '<b>WHO</b>（2020 年）は、成人に週 150–300 分の中強度の活動を勧め、少しの運動でも無駄にならないとしています。', run: function (a) {
        a.show('wb2-me-who'); a.flash('wb2-me-who');
      }, wait: 3400 },
      { line: meAt('# 1 週間の例', '月 ', '金 '), say: '小さな積み重ねが合計になります： ' + WEEK.join(' + ') + ' = <b>' + TOTAL + ' 分</b>。ウォーキングも含まれます。', run: function (a) {
        a.show('wb2-me-week');
        a.later(300, function () {
          WEEK.forEach(function (m, k) { a.css('wb2-me-b' + k, 'height', Math.round(m / BAR_MAX * BAR_PX) + 'px'); });
          a.set('wb2-me-tot', TOTAL + ' 分 ✓');
        });
      }, wait: 3600 },
      { line: meAt('- 筋力トレーニング'), say: '週 2 日以上、<b>筋力トレーニング</b>を加えます：自重スクワット、トレーニングバンド、買い物袋を運ぶことなど。', run: function (a) {
        STRENGTH.forEach(function (d) { a.show('wb2-me-st' + d); a.flash('wb2-me-st' + d); });
      }, wait: 3200 },
      { line: meAt('# 小さく始める', '- 習慣に組み合わせる', '- 歩きながらの 1on1'), say: '<b>小さく</b>始めて、すでにある習慣に運動を組み合わせましょう。', run: function (a) {
        a.hide('wb2-me-talk wb2-me-safe'); a.show('wb2-me-idea'); a.flash('wb2-me-idea');
      }, wait: 3200 },
      { line: meAt('# 安全第一', '- 少しずつ', '- まず医師に相談', '痛みやめまい', '- 次の場合は中止'), say: '<b>安全第一</b>：少しずつ増やし、持病がある場合は医師に相談し、体調が悪くなったら中止しましょう。', run: function (a) {
        a.hide('wb2-me-talk wb2-me-idea'); a.show('wb2-me-safe'); a.flash('wb2-me-safe');
      }, wait: 3600 },
      { line: meAt('- 座る時間を減らす'), say: '少しずつ、<b>こまめに</b>動きましょう。エネルギーはあとからついてきます。', run: function (a) {
        a.show('wb2-me-moral');
      }, wait: 3400 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ---------------- Go deeper ---------------- */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'mindfulness-practice': {
      facts: [
        ['定義', '今この瞬間に、意図的に、評価や判断をせずに注意を向けること'],
        ['MBSR', 'マインドフルネスストレス低減法（Mindfulness-Based Stress Reduction）：1979 年に Jon Kabat-Zinn が開発した 8 週間のコース'],
        ['MBCT', 'マインドフルネス認知療法（Mindfulness-Based Cognitive Therapy）：マインドフルネスと CBT を組み合わせたもの。英国の NICE は、うつ病の再発予防に役立つとして推奨している'],
        ['アンカー', '安定して注意を向けられる対象なら何でもよい：呼吸、音、床に触れる足の感覚'],
        ['形式的誤謬と非形式的誤謬', 'フォーマル = 時間を決めて座る練習。インフォーマル = 日常の作業（お茶、散歩、皿洗い）に十分な注意を向ける練習'],
        ['エビデンス', 'レビュー研究では、ストレスや不安に対して平均すると控えめな効果が見られる。効果には個人差がある']
      ],
      pitfalls: [
        '目標は心を空っぽにすることだと考えること。目標は、気づいて戻ることです。',
        '心がさまよったことで自分を責めること：注意力ではなく緊張が高まります。',
        'いきなり長いセッションをすること。たまの 1 時間より、安定した 5 分のほうが効果的です。',
        '強いつらさを無理に我慢して続けること。人によっては（例：トラウマを経験した後）、訓練を受けた指導者やセラピストが必要な場合があります。目を開けたままにしたり、音をアンカーにしたりすると安心できることがあります。'
      ],
      uses: [
        '会議や難しいメールの前の 1 分間のリセット。',
        'ストレスの多い日に、緊張に早めに気づく。',
        '思考と闘わずに、再び眠りにつく。',
        '毎日のきっかけとして、コーヒーの最初の一口をマインドフルに味わう。'
      ],
      interview: [
        { q: '友人が「瞑想なんてできない。頭がまったく止まらない」と言います。何と伝えますか？', a: 'それは普通のことです。心はさまようものです。気づいて戻るたびに 1 レップなので、雑念の多いセッションも立派な練習です。まずは 3–5 分から始めましょう。' },
        { q: '練習を中断して支援を受けるべきなのは、どんなときですか？', a: '強いつらさ、フラッシュバック、パニックが起きたときです。中断して心を落ち着かせ（目を開ける、足の感覚を感じる）、資格のある専門家に相談します。' }
      ]
    },
    'reframing-thoughts': {
      facts: [
        ['ABC モデル', 'Albert Ellis（REBT）：きっかけの出来事（Activating event）→ 信念（Belief）→ 結果（Consequence）'],
        ['認知療法', 'Aaron Beck：自動思考と「認知の歪み」が感情を形づくる。CBT はこれを土台にしている'],
        ['思考記録', 'CBT のワークシート：状況、考え、感情（0–100）、支持する根拠／反する根拠、バランスの取れた考え、再評価'],
        ['よくあるわな', '破局的思考、心の読みすぎ、全か無か思考、レッテル貼り、「べき」思考'],
        ['脱フュージョン', '「私は、…という考えを抱いていることに気づいている」と言うことで、考えとの距離が生まれる（ACT 由来）'],
        ['万能薬ではない', 'セルフヘルプのツールはウェルビーイングを支えるが、専門的な治療の代わりにはならない']
      ],
      pitfalls: [
        '無理なポジティブ思考（「すべて最高！」）：本当だと感じられることはほとんどありません。',
        '一日中すべての考えに反論すること。強くてしつこい考えに対して使いましょう。',
        '根拠の確認を飛ばして、いきなり新しい考えに移ること。',
        '行動が必要な現実の問題を無視するために、捉え直しを使うこと。'
      ],
      uses: [
        'マネージャーや顧客からのあいまいなメッセージ。',
        'ミスやつらい会議の後の反すう。',
        'プレゼン前の緊張（「みんなに役立たずだと思われる」）。',
        '数週間かけて、自分の思考のわなのパターンに気づく。'
      ],
      interview: [
        { q: 'バランスの取れた考えとポジティブ思考の違いは何ですか？', a: 'バランスの取れた考えは、不都合な部分も含めて根拠に合っています。ポジティブ思考は根拠を無視することがあるため、うそっぽく感じられ、定着しにくいのです。' },
        { q: '思考記録だけでは不十分なのは、どんなときですか？', a: '落ち込みや不安が数週間続く、または日常生活に影響しているとき、あるいは自傷の考えが少しでもあるときです。その場合は医師やメンタルヘルスの専門家に相談し、緊急なら危機相談窓口に連絡してください。' }
      ]
    },
    'movement-energy': {
      facts: [
        ['WHO 2020（成人）', '週 150–300 分の中強度、または 75–150 分の高強度の有酸素運動、またはその組み合わせ'],
        ['強さ', '週 2 日以上の筋力トレーニング'],
        ['座位時間', 'WHO は、座位時間を減らし、強度を問わず身体活動に置き換えることを勧めている'],
        ['トークテスト', '中強度：話せるが歌えない。高強度：息継ぎの間に数語しか話せない'],
        ['高齢者', 'ガイドラインでは、週 3 日以上のバランストレーニング（転倒予防）が加わる'],
        ['気分', '多くの研究が、定期的な運動と気分や睡眠の改善との関連を示している']
      ],
      pitfalls: [
        '全か無か：ジムに行く時間がないからと、散歩まで省くこと。',
        '長いブランクの後にいきなりやりすぎて、筋肉痛やけがをすること。',
        '胸の痛み、気が遠くなる感じ、いつもと違う息切れなどの警告サインを無視すること。',
        '罰のように行うこと。楽しめて続けられる活動を選びましょう。'
      ],
      uses: [
        'デスクワークが長い日に、1 時間ごとに 3 分動く。',
        '会議室ではなく、歩きながらの 1on1。',
        '午後のエネルギーの落ち込みを和らげるため、昼食後に 10 分歩く。',
        '自宅で週 2 回、短い筋力トレーニングを行う。'
      ],
      interview: [
        { q: '1 日 15 分しか時間がない人でも、ガイドラインを満たせますか？', a: 'はい。15 分 × 7 日 = 105 分なので、長めの散歩を何回か加えるか、高強度の運動（2 倍としてカウント）を使いましょう。少しの運動でも無駄になりません。' },
        { q: '運動を始める前に医師に相談すべきなのは誰ですか？', a: '心臓病などの持病がある人、痛みやめまいがある人、妊娠中の人、長い間運動していなかった人です。いずれの場合も少しずつ増やしましょう。' }
      ]
    }
  });
})();
