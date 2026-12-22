/* Leadership & Strategy track — Intermediate lessons (level 'mid'): delegation, decision rights (RACI),
 * leading with a coaching style. Stage is 800 x 450 px; the right-hand panel is a NOTES panel (lang: 'notes').
 * Each step highlights the note line(s) it illustrates, looked up by text with `at` (it throws if a looked-up
 * line is missing, so notes and steps cannot drift apart). Numbers on stage (hours, RACI counts, talk time)
 * come from fixed data below, checked with throws. People are simple schematic SVG figures (managers wear a tie).
 * Every step sets its end state directly (a.later runs immediately while fast-forwarding), so a deep link
 * lands on the same picture as live playback. CSS: intermediate.css (ld2-*). */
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

  /* ---- a person: head, body, eyes, three mouths (ok / happy / sad), optional tie ---- */
  var FIG = '<svg class="ld2-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="ld2-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<path class="ld2-tie" d="M32 40 L28.5 46 L32 58 L35.5 46 Z"/>' +
    '<circle class="ld2-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="ld2-eye" cx="27" cy="18.5" r="1.8"/><circle class="ld2-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="ld2-mo ld2-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="ld2-mo ld2-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="ld2-mo ld2-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b>' + name + '</b><small>' + (role || '') + '</small>', { w: 64, cls: 'ld2-fig ' + (cls || 'gray') });
  };
  var mood = function (a, id, m) { a.rm(id, 'ld2-hap ld2-sad'); if (m) a.add(id, 'ld2-' + m); };
  /* speech bubble; tail: bl / br (down-left / down-right); th = thought bubble */
  var bub = function (id, x, y, w, tail, cls) { return I(id, x, y, '', { w: w, cls: 'ld2-bub ld2-' + tail + ' ' + (cls || 'gray') + ' hidden' }); };
  var talk = function (a, id, tag, html) { a.text(id, '<span class="ld2-btag">' + tag + '</span>' + html); a.show(id); a.flash(id); };

  var S = [];

  /* ======================= 1. Delegation that Works ======================= */
  var dgCode = [
    '# 機能する権限委譲',
    '成果を任せる（タスクだけでなく）',
    '理由：人を育てる、時間を空ける、チームを拡大する',
    '',
    '# 何を任せるか',
    '- 繰り返し発生する、よく知っている仕事',
    '- ストレッチ業務：人を育てる少し難しい仕事',
    '- 手元に残す：給与、人の問題、慎重を要する判断',
    '',
    '# レベルを人に合わせる',
    '1 指示：私が決め、あなたが実行する',
    '2 提案：あなたが提案し、私が決める',
    '3 相談：私に確認したうえで、あなたが決める',
    '4 実行・報告：あなたが決め、後で私に伝える',
    '5 任せる：あなたが決め、報告は不要',
    '',
    '# 明確な引き継ぎ',
    '- 成果：「完了」とはどういう状態か',
    '- なぜ重要か',
    '- 期限と制約（予算、品質）',
    '- 権限レベル（1–5）',
    '- 確認のタイミング',
    '',
    '# 落とし穴',
    '- 丸投げ：背景の説明も支援もない',
    '- マイクロマネジメント：張り付き、仕事を取り上げる',
    '- 逆委譲：問題が上司に戻ってくる',
    '  質問：「あなたならどうしますか？」',
    '',
    '# フォローアップ',
    '- 合意した時点で確認する（常にではなく）',
    '- 責任はあなたに、手柄は相手に'
  ];
  var dgAt = finder(dgCode, 'delegation');
  /* Asha's jobs: name, hours per week, who takes it (-1 = Asha keeps it), delegation level */
  var JOBS = [
    ['週次の進捗報告', 4, 0, 2],
    ['ベンダーへのフォロー', 5, 1, 4],
    ['スプリントデモの準備', 3, 0, 3],
    ['チームの 1on1', 5, -1, 0],
    ['給与の査定', 3, -1, 0],
    ['予算承認', 4, -1, 0]
  ];
  var OTHER = 28, WMAX = 60;
  var WEEK0 = OTHER + JOBS.reduce(function (s, j) { return s + j[1]; }, 0);
  var FREED = JOBS.reduce(function (s, j) { return s + (j[2] >= 0 ? j[1] : 0); }, 0);
  var WEEK1 = WEEK0 - FREED;
  if (WEEK0 !== 52 || FREED !== 12 || WEEK1 !== 40) throw new Error('delegation: data');
  var LADDER = [
    ['1', '指示', '私が決め、あなたが実行'],
    ['2', '提案', 'あなたが提案し、私が決める'],
    ['3', '相談', 'あなたが確認してから決める'],
    ['4', '実行・報告', 'あなたが決め、後で報告'],
    ['5', '任せる', 'あなたが決め、報告不要']
  ];
  var LTONE = ['gray', 'blue', 'purple', 'green', 'amber'];
  var dgY = function (k) { return 168 + k * 29; };
  var dgWeek = function (a, h, t) {
    a.css('ld2-dg-fill', 'width', Math.round(h / WMAX * 100) + '%');
    tone(a, 'ld2-dg-week', t);
    a.set('ld2-dg-wh', h + 'h');
  };
  var dgLadder = function (a, on) {
    LADDER.forEach(function (l, k) { if (on.indexOf(k + 1) !== -1) a.add('ld2-dg-r' + k, 'ld2-on'); else a.rm('ld2-dg-r' + k, 'ld2-on'); });
  };
  S.push({
    level: 'mid', id: 'delegation', title: '機能する権限委譲', pillar: '権限委譲', file: 'delegation.md',
    tag: '明確な指示と合意した確認ポイントを添えて、適切な<b>レベル</b>で<b>成果</b>を任せます。',
    code: dgCode.join('\n'),
    html:
      fig('ld2-dg-asha', 84, 46, 'Asha', 'チームリーダー', 'blue ld2-mgr hidden') +
      fig('ld2-dg-leo', 262, 46, 'Leo', '報告書は初担当', 'green hidden') +
      fig('ld2-dg-mei', 386, 46, 'Mei', '在籍 4 年', 'purple hidden') +
      I('ld2-dg-kp', 20, 148, '残す', { w: 210, cls: 'ld2-col amber hidden' }) +
      I('ld2-dg-hf', 240, 148, '任せる', { w: 210, cls: 'ld2-col green hidden' }) +
      JOBS.map(function (j, k) {
        return I('ld2-dg-t' + k, 20, dgY(k), '<b>' + j[0] + '</b><span>' + j[1] + 'h</span><i id="ld2-dg-l' + k + '" class="hidden">L' + j[3] + '</i>',
          { w: 210, cls: 'ld2-task gray hidden' });
      }).join('') +
      I('ld2-dg-week', 20, 346, '<div class="ld2-wl"><span>Asha の 1 週間</span><b id="ld2-dg-wh">' + WEEK0 + 'h</b></div>' +
        '<div class="ld2-bar"><i id="ld2-dg-fill" style="width:' + Math.round(WEEK0 / WMAX * 100) + '%"></i></div>', { w: 430, cls: 'ld2-week red hidden' }) +
      I('ld2-dg-lad', 470, 46, '<div class="hd">委譲のレベル</div>' + LADDER.map(function (l, k) {
        return '<div class="ld2-rung ' + LTONE[k] + '" id="ld2-dg-r' + k + '"><i>' + l[0] + '</i><b>' + l[1] + '</b><span>' + l[2] + '</span></div>';
      }).join(''), { w: 310, cls: 'card gray hidden' }) +
      I('ld2-dg-brief', 470, 46, '<div class="hd">引き継ぎ · 進捗報告 → Leo</div>' +
        '<div class="ld2-li"><b>成果</b><span>金曜 16 時に報告を送付</span></div>' +
        '<div class="ld2-li"><b>理由</b><span>顧客が計画に使う</span></div>' +
        '<div class="ld2-li"><b>制約</b><span>同じ形式、1 ページ</span></div>' +
        '<div class="ld2-li"><b>権限</b><span>L2：あなたが提案し、私が決める</span></div>' +
        '<div class="ld2-li"><b>確認</b><span>水曜に草案 · 金曜に最終版</span></div>', { w: 310, cls: 'card blue hidden' }) +
      I('ld2-dg-chat', 470, 46, '<div class="hd">上向きの委譲</div>' +
        '<div class="ld2-say green"><b>Leo</b><span>2 チームから数字が届いていません。どうすればいいですか？</span></div>' +
        '<div class="ld2-say blue"><b>Asha</b><span>あなたならどうしますか？</span></div>' +
        '<div class="ld2-say green"><b>Leo</b><span>注記を付けて今日送り、その後で催促します。</span></div>', { w: 310, cls: 'card gray hidden' }) +
      I('ld2-dg-traps', 470, 254, '<div class="hd">落とし穴</div>' +
        '<div class="ld2-trap red" id="ld2-dg-x0"><i>✗</i><b>丸投げ</b><span>背景の説明も支援もない</span></div>' +
        '<div class="ld2-trap red" id="ld2-dg-x1"><i>✗</i><b>マイクロマネジメント</b><span>張り付き、仕事を取り上げる</span></div>' +
        '<div class="ld2-trap amber hidden" id="ld2-dg-x2"><i>↩</i><b>逆委譲</b><span>問題が戻ってくる</span></div>', { w: 310, cls: 'card red hidden' }) +
      I('ld2-dg-follow', 470, 46, '<div class="hd">フォローアップ</div>' +
        '<div class="ld2-li"><b>水曜</b><span>Leo の草案：10 分で確認</span></div>' +
        '<div class="ld2-li"><b>金曜</b><span>報告を送付 ✓</span></div>' +
        '<div class="ld2-li"><b>チームチャット</b><span>「いい報告でした、Leo」</span></div>', { w: 310, cls: 'card green hidden' }) +
      moral('ld2-dg-moral', '成果・レベル・確認ポイントを渡し、責任は自分が持つ'),
    steps: [
      { line: dgAt('成果を任せる', '理由：人を育てる'), say: 'Asha は小さなチームのリーダーです。6 つの仕事を抱え、1 週間の労働時間は <b>' + WEEK0 + ' 時間</b>です。チームは Asha の対応を待っています。', run: function (a) {
        a.show('ld2-dg-asha ld2-dg-week'); mood(a, 'ld2-dg-asha', 'sad'); dgWeek(a, WEEK0, 'red');
        JOBS.forEach(function (j, k) { a.later(k * 160, function () { a.show('ld2-dg-t' + k); }); });
      }, wait: 3200 },
      { line: dgAt('# 何を任せるか', '- 繰り返し', '- ストレッチ業務', '- 手元に残す：給与'), say: '仕事を仕分けます。繰り返しの仕事とストレッチ業務は任せられます。給与、人の問題、慎重を要する判断は Asha の手元に<b>残します</b>。', run: function (a) {
        a.show('ld2-dg-leo ld2-dg-mei ld2-dg-kp ld2-dg-hf');
        var d = 0, kp = 0;
        JOBS.forEach(function (j, k) {
          if (j[2] >= 0) { a.move('ld2-dg-t' + k, 240, dgY(d)); tone(a, 'ld2-dg-t' + k, 'green'); d++; }
          else { a.move('ld2-dg-t' + k, 20, dgY(kp)); tone(a, 'ld2-dg-t' + k, 'amber'); kp++; }
        });
      }, wait: 3400 },
      { line: dgAt('# レベルを人に', '1 指示', '2 提案', '3 相談', '4 実行', '5 任せる'), say: '権限委譲は「全部か無か」ではありません。1（指示）から 5（任せる）までの<b>レベル</b>を選びます。', run: function (a) {
        a.show('ld2-dg-lad');
        LADDER.forEach(function (l, k) { a.later(k * 220, function () { a.flash('ld2-dg-r' + k); }); });
      }, wait: 3000 },
      { line: dgAt('2 提案', '3 相談', '4 実行'), say: 'Leo は報告書の担当が初めてなので<b>レベル 2</b>：Leo が提案し、Asha が決めます。Mei はベンダーをよく知っているので<b>レベル 4</b>です。', run: function (a) {
        dgLadder(a, [2, 3, 4]);
        JOBS.forEach(function (j, k) { if (j[2] >= 0) { a.show('ld2-dg-l' + k); tone(a, 'ld2-dg-l' + k, LTONE[j[3] - 1]); } });
        a.add('ld2-dg-mei', 'glow');
      }, wait: 3600 },
      { line: dgAt('# 明確な引き継ぎ', '- 成果', '- なぜ重要か', '- 期限と制約', '- 権限レベル', '- 確認のタイミング'), say: '明確な引き継ぎには、<b>成果</b>、その重要性、制約、権限レベル、<b>確認</b>のタイミングを含めます。', run: function (a) {
        a.hide('ld2-dg-lad'); a.rm('ld2-dg-mei', 'glow'); a.show('ld2-dg-brief'); a.flash('ld2-dg-brief');
        a.add('ld2-dg-t0', 'glow'); a.add('ld2-dg-leo', 'glow');
      }, wait: 3800 },
      { line: dgAt('# 落とし穴', '- 丸投げ', '- マイクロマネジメント'), say: '2 つの落とし穴。<b>丸投げ</b>：背景のない仕事。<b>マイクロマネジメント</b>：張り付いたうえで、仕事を取り上げてしまうこと。', run: function (a) {
        a.rm('ld2-dg-t0 ld2-dg-leo', 'glow'); a.show('ld2-dg-traps'); a.flash('ld2-dg-traps', 'shake');
      }, wait: 3400 },
      { line: dgAt('- 逆委譲', '質問：「あなたなら'), say: '3 つ目の落とし穴は、問題が<b>上に戻ってくる</b>ことです。Asha が「あなたならどうしますか？」と聞くと、仕事は Leo のもとに残ります。', run: function (a) {
        a.hide('ld2-dg-brief'); a.show('ld2-dg-chat ld2-dg-x2'); a.flash('ld2-dg-chat');
        mood(a, 'ld2-dg-leo', 'hap');
      }, wait: 3800 },
      { line: dgAt('# フォローアップ', '- 合意した時点で確認', '- 責任はあなたに'), say: '合意した時点で確認し、手柄は Leo に渡します。Asha の 1 週間は <b>' + WEEK0 + 'h</b> → <b>' + WEEK1 + 'h</b>.', run: function (a) {
        a.hide('ld2-dg-chat ld2-dg-traps'); a.show('ld2-dg-follow'); a.flash('ld2-dg-follow');
        dgWeek(a, WEEK1, 'green'); mood(a, 'ld2-dg-asha', 'hap'); mood(a, 'ld2-dg-mei', 'hap');
      }, wait: 3600 },
      { say: '<b>成果</b>を、適切な<b>レベル</b>で、確認ポイントを決めて任せます。責任はあなたに残ります。', run: function (a) {
        a.show('ld2-dg-moral');
      }, wait: 3400 }
    ]
  });

  /* ======================= 2. Decision Rights (RACI) ======================= */
  var drCode = [
    '# 意思決定権（RACI）',
    '「誰が決めるか」が曖昧だと、遅延、',
    '手戻り、対立が起きる',
    '',
    '# 決定事項と人を並べる',
    '- 行：主要な決定やタスク',
    '- 列：人または役割',
    '',
    '# 4 つの文字',
    'R 実行責任：作業を行う',
    'A 説明責任：結果に責任を持ち、最終的な可否を決める',
    'C 相談先：事前に意見を聞く（双方向）',
    'I 報告先：事後に知らせる（一方向）',
    '',
    '# 行をチェック',
    '- 各行に A はちょうど 1 つ',
    '- 各行に R は 1 つ以上',
    '- C は少なく：C が増えるほど時間がかかる',
    '',
    '# 列をチェック',
    '- R が多すぎる：誰かが過負荷',
    '- A が多い：ボトルネック',
    '- 文字なし：その人は必要か？',
    '',
    '# 実際に運用する',
    '- 一緒に合意し、共有する',
    '- 見直し：チームやプロジェクトが変わったとき',
    '- 類似ツール：DACI、RAPID'
  ];
  var drAt = finder(drCode, 'decision-rights');
  var PEOPLE = [['Lena', 'プロダクト', 'blue'], ['Omar', 'テックリード', 'green'], ['Yui', 'デザイン', 'purple'], ['Sam', 'マーケティング', 'amber'], ['Ruth', 'ディレクター', 'gray']];
  var RACI = [
    ['リリース日', ['R', 'C', 'I', 'C', 'A']],
    ['アプリのデザイン', ['A', 'C', 'R', 'I', '']],
    ['技術スタック', ['I', 'AR', 'C', '', '']],
    ['ローンチキャンペーン', ['C', 'I', 'C', 'R', 'A']]
  ];
  var LET = { R: 'blue', A: 'purple', C: 'amber', I: 'green' };
  var has = function (cell, L) { return cell.indexOf(L) !== -1; };
  var rowA = RACI.map(function (r) { return r[1].filter(function (c) { return has(c, 'A'); }).length; });
  var rowR = RACI.map(function (r) { return r[1].filter(function (c) { return has(c, 'R'); }).length; });
  var colR = PEOPLE.map(function (p, k) { return RACI.filter(function (r) { return has(r[1][k], 'R'); }).length; });
  var colA = PEOPLE.map(function (p, k) { return RACI.filter(function (r) { return has(r[1][k], 'A'); }).length; });
  if (rowA.join() !== '1,1,1,1' || rowR.join() !== '1,1,1,1' || colR.join() !== '1,1,1,1,0' || colA.join() !== '1,1,0,0,2' ||
      RACI[0][1][0] !== 'R' || RACI[0][1][1] !== 'C' || RACI[0][1][4] !== 'A') throw new Error('decision-rights: data');
  var MFIG = function (p, k) {
    return '<div class="ld2-mh ' + p[2] + (k === 4 ? ' ld2-mgr' : '') + '">' + FIG + '<b>' + p[0] + '</b><small>' + p[1] + '</small></div>';
  };
  var mx = '<div class="ld2-mx" id="ld2-dr-mxg"><div class="ld2-mc ld2-corner">決定 ↓ · 担当 →</div>' + PEOPLE.map(MFIG).join('') + '<div class="ld2-mc ld2-ck"></div>' +
    RACI.map(function (r, i) {
      return '<div class="ld2-mc ld2-rl ld2-w' + i + '" id="ld2-dr-rl' + i + '">' + r[0] + '</div>' + r[1].map(function (c) {
        return '<div class="ld2-mc ld2-cell ld2-w' + i + '">' + c.split('').map(function (L) { return '<span class="ld2-k' + L + ' ' + LET[L] + '">' + L + '</span>'; }).join('') + '</div>';
      }).join('') + '<div class="ld2-mc ld2-ck green" id="ld2-dr-ck' + i + '">' + (rowA[i] === 1 && rowR[i] >= 1 ? '✓' : '✗') + '</div>';
    }).join('') +
    '<div class="ld2-mc ld2-rl ld2-foot">1 人あたり</div>' + PEOPLE.map(function (p, k) {
      return '<div class="ld2-mc ld2-foot' + (colA[k] > 1 ? ' amber' : '') + '"><span>' + colR[k] + 'R</span><span>' + colA[k] + 'A</span></div>';
    }).join('') + '<div class="ld2-mc ld2-foot"></div></div>';
  var drShow = function (a, L) { a.add('ld2-dr-mx', 'ld2-s' + L); };
  var drLeg = function (a, k) { a.show('ld2-dr-g' + k); a.flash('ld2-dr-g' + k); };
  var drNote = function (a, t, hd, html) { a.show('ld2-dr-note'); tone(a, 'ld2-dr-note', t); a.text('ld2-dr-nh', hd); a.set('ld2-dr-nb', html); };
  S.push({
    level: 'mid', id: 'decision-rights', title: '意思決定権（RACI）', pillar: '意思決定権', file: 'decision-rights.md',
    tag: '<b>誰が決めるか</b>を見える化します。決定ごとに説明責任者は 1 人、適切な相談先と報告先を決めます。',
    code: drCode.join('\n'),
    html:
      fig('ld2-dr-lena', 100, 214, 'Lena', 'プロダクトリード', 'blue hidden') +
      fig('ld2-dr-omar', 330, 214, 'Omar', 'テックリード', 'green hidden') +
      bub('ld2-dr-bl', 70, 118, 190, 'bl', 'blue') +
      bub('ld2-dr-bo', 300, 118, 190, 'bl', 'green') +
      I('ld2-dr-q', 175, 330, 'リリース日：誰が決める？', { cls: 'ld2-tag red hidden' }) +
      I('ld2-dr-mx', 16, 46, mx, { w: 480, cls: 'hidden' }) +
      I('ld2-dr-leg', 508, 46, '<div class="hd">4 つの文字</div>' +
        [['R', '実行責任', '作業を行う'], ['A', '説明責任', '結果に責任 · 最終的な可否'], ['C', '相談先', '事前に聞く · 双方向'], ['I', '報告先', '事後に伝える · 一方向']].map(function (g, k) {
          return '<div class="ld2-lg ' + LET[g[0]] + ' hidden" id="ld2-dr-g' + k + '"><i>' + g[0] + '</i><b>' + g[1] + '</b><span>' + g[2] + '</span></div>';
        }).join(''), { w: 272, cls: 'card gray hidden' }) +
      I('ld2-dr-note', 508, 284, '<div class="hd" id="ld2-dr-nh">–</div><div class="ld2-nb" id="ld2-dr-nb"></div>', { w: 272, cls: 'card gray hidden' }) +
      moral('ld2-dr-moral', '決定ごとに A は 1 つ。作業を始める前に文字の割り当てに合意する'),
    steps: [
      { line: drAt('「誰が決めるか」が曖昧', '手戻り、対立が起きる'), say: 'Lena と Omar は、どちらも<b>自分が</b>リリース日を決めると思っています。意思決定権が曖昧だと、遅延や対立が起きます。', run: function (a) {
        a.show('ld2-dr-lena ld2-dr-omar ld2-dr-q');
        talk(a, 'ld2-dr-bl', 'Lena', 'リリース日は私が決めます。');
        a.later(600, function () { talk(a, 'ld2-dr-bo', 'Omar', 'いいえ、それは技術的な判断です。私が決めます。'); });
        mood(a, 'ld2-dr-lena', 'sad'); mood(a, 'ld2-dr-omar', 'sad');
      }, wait: 3400 },
      { line: drAt('# 決定事項', '- 行：主要', '- 列：人'), say: '表を作ります。主要な<b>決定事項</b>を縦に、<b>人</b>を横に並べます。', run: function (a) {
        a.hide('ld2-dr-lena ld2-dr-omar ld2-dr-bl ld2-dr-bo ld2-dr-q');
        a.show('ld2-dr-mx ld2-dr-leg'); a.flash('ld2-dr-mx');
      }, wait: 3000 },
      { line: drAt('R 実行責任'), say: '<b>R</b> は実行責任（Responsible）：作業を行う人です。Lena がリリース計画を作り、Yui がデザインを担当します。', run: function (a) {
        drShow(a, 'R'); drLeg(a, 0);
      }, wait: 3200 },
      { line: drAt('A 説明責任', '- 各行に A'), say: '<b>A</b> は説明責任（Accountable）：結果に責任を持ち、最終的な可否を決めます。各行に<b>1 つだけ</b>です。', run: function (a) {
        drShow(a, 'A'); drLeg(a, 1);
      }, wait: 3400 },
      { line: drAt('C 相談先'), say: '<b>C</b> は相談先（Consulted）：決定の<b>前に</b>意見を聞く相手です。双方向のやり取りなので、C が増えるほど時間がかかります。', run: function (a) {
        drShow(a, 'C'); drLeg(a, 2);
      }, wait: 3200 },
      { line: drAt('I 報告先'), say: '<b>I</b> は報告先（Informed）：決定の<b>後に</b>知らせる相手です。一方向なので、速くて手間もかかりません。', run: function (a) {
        drShow(a, 'I'); drLeg(a, 3);
      }, wait: 3000 },
      { line: drAt('# 行をチェック', '- 各行に A', '- 各行に R', '- C は少なく'), say: '各行をチェックします。<b>A はちょうど 1 つ</b>、R は 1 つ以上、C は多すぎないこと。4 行すべて合格です。', run: function (a) {
        a.add('ld2-dr-mx', 'ld2-sck');
        RACI.forEach(function (r, i) { a.later(i * 200, function () { a.flash('ld2-dr-ck' + i); }); });
        drNote(a, 'green', '行チェック', '<b>' + rowA.filter(function (n) { return n === 1; }).length + ' / ' + RACI.length + '</b> 行で、A がちょうど 1 つ、R が 1 つ以上あります。');
      }, wait: 3400 },
      { line: drAt('# 列をチェック', '- R が多すぎる', '- A が多い', '- 文字なし'), say: '各列をチェックします。作業は分散しています。Ruth は A を <b>' + colA[4] + ' つ</b>持っています。問題はありませんが、決定待ちの滞留には注意します。', run: function (a) {
        a.add('ld2-dr-mx', 'ld2-sft');
        drNote(a, 'amber', '列チェック', '各人が R を担うのは最大 <b>' + Math.max.apply(null, colR) + '</b> 行です。Ruth は <b>' + colA[4] + '</b> 行で A：ボトルネックの可能性があります。');
      }, wait: 3600 },
      { line: drAt('A 説明責任', 'C 相談先', 'R 実行責任'), say: '以前の対立は解決しました。Lena が日付を<b>提案</b>し（R）、Omar が<b>助言</b>し（C）、Ruth が<b>決定</b>します（A）。', run: function (a) {
        a.add('ld2-dr-mx', 'ld2-hl0');
        drNote(a, 'blue', 'リリース日', '<b>Lena</b> が提案（R） · <b>Omar</b> が助言（C） · <b>Ruth</b> が決定（A） · <b>Yui</b> は報告を受ける（I）。');
      }, wait: 3800 },
      { line: drAt('# 実際に運用する', '- 一緒に合意', '- 見直し', '- 類似ツール'), say: '表は<b>みんなで</b>合意して共有し、状況が変わったら見直します。DACI や RAPID も似たツールです。', run: function (a) {
        a.show('ld2-dr-moral');
      }, wait: 3600 }
    ]
  });

  /* ======================= 3. Leading with a Coaching Style ======================= */
  var csCode = [
    '# コーチング型のリーダーシップ',
    '6 つのスタイル（Goleman, 2000）：指示型、',
    'ビジョン型、関係重視型、民主型、',
    'ペースセッター型、コーチング型',
    'コーチング型：最も使われにくい',
    '',
    '# 指示する vs 問いかける',
    '- 指示は速いが、相手はあまり学ばない',
    '- 問いかけはスキルと当事者意識を育てる',
    '',
    '# GROW（Whitmore）',
    'G 目的：「どうなれば良い結果ですか？」',
    'R 現状：「今、何が起きていますか？」',
    'O 選択肢：「何ができますか？ ほかには？」',
    'W 進め方：「何を、いつやりますか？」',
    '',
    '# 指示すべきとき',
    '- 危機や安全上の問題',
    '- 新人でスキルが足りない',
    '- 事実をすぐ知りたいだけのとき',
    '',
    '# 習慣',
    '- まず問い、助言は後で（必要なら）',
    '- もう少し長く黙って待つ',
    '- 「ほかには？」',
    '- アイデアは命令でなく選択肢として示す'
  ];
  var csAt = finder(csCode, 'coaching-style');
  var STYLES = ['指示型', 'ビジョン型', '関係重視型', '民主型', 'ペースセッター型', 'コーチング'];
  /* share of talking time, % [Maya, Ravi] */
  var TALK = { tell: [80, 20], coach: [30, 70] };
  if (TALK.tell[0] + TALK.tell[1] !== 100 || TALK.coach[0] + TALK.coach[1] !== 100 || STYLES.length !== 6) throw new Error('coaching-style: data');
  var GROW = [
    ['G', '目的', 'どうなれば良い結果ですか？', 'blue'],
    ['R', '現状', '今、何が起きていますか？', 'purple'],
    ['O', '選択肢', '何ができますか？ ほかには？', 'amber'],
    ['W', '進め方', '何を、いつやりますか？', 'green']
  ];
  var csTalk = function (a, k) {
    var t = TALK[k];
    a.show('ld2-cs-talk');
    a.css('ld2-cs-tm', 'width', t[0] + '%'); a.css('ld2-cs-tr', 'width', t[1] + '%');
    a.set('ld2-cs-tmv', 'Maya ' + t[0] + '%'); a.set('ld2-cs-trv', 'Ravi ' + t[1] + '%');
  };
  var csRow = function (a, k) {
    a.show('ld2-cs-grow');
    GROW.forEach(function (g, j) { if (j === k) a.add('ld2-cs-g' + j, 'ld2-on'); else a.rm('ld2-cs-g' + j, 'ld2-on'); if (j <= k) a.rm('ld2-cs-g' + j, 'ld2-dim'); });
  };
  S.push({
    level: 'mid', id: 'coaching-style', title: 'コーチング型のリーダーシップ', pillar: 'コーチング', file: 'coaching-style.md',
    tag: '指示する前に問いかけます。<b>GROW</b> を使い、相手が自分で問題を解き、答えを自分のものにできるようにします。',
    code: csCode.join('\n'),
    html:
      I('ld2-cs-sty', 20, 46, '<div class="ld2-sty">' + STYLES.map(function (s, k) {
        return '<span id="ld2-cs-s' + k + '" class="' + (k === 5 ? 'green' : k === 0 ? 'red' : 'gray') + '">' + s + '</span>';
      }).join('') + '</div>', { w: 430, cls: 'hidden' }) +
      fig('ld2-cs-maya', 34, 222, 'Maya', 'チームリーダー', 'blue ld2-mgr hidden') +
      fig('ld2-cs-ravi', 380, 222, 'Ravi', '開発者', 'green hidden') +
      bub('ld2-cs-bm', 20, 128, 210, 'bl', 'blue') +
      bub('ld2-cs-br', 236, 128, 214, 'br', 'green') +
      I('ld2-cs-talk', 20, 336, '<div class="ld2-wl"><span>話す時間</span></div><div class="ld2-split">' +
        '<i id="ld2-cs-tm" class="blue" style="width:50%"><b id="ld2-cs-tmv">Maya</b></i><i id="ld2-cs-tr" class="green" style="width:50%"><b id="ld2-cs-trv">Ravi</b></i></div>',
        { w: 430, cls: 'ld2-week gray hidden' }) +
      I('ld2-cs-grow', 470, 46, '<div class="hd">GROW</div>' + GROW.map(function (g, k) {
        return '<div class="ld2-gw ' + g[3] + ' ld2-dim" id="ld2-cs-g' + k + '"><i>' + g[0] + '</i><b>' + g[1] + '</b><span>“' + g[2] + '”</span></div>';
      }).join(''), { w: 310, cls: 'card gray hidden' }) +
      I('ld2-cs-opt', 470, 282, '<div class="hd">Ravi の選択肢</div>' +
        '<div class="ld2-op hidden" id="ld2-cs-o0"><i>1</i>テスト決済で購入手続きをデモする</div>' +
        '<div class="ld2-op hidden" id="ld2-cs-o1"><i>2</i>決済チームに助けを求める</div>' +
        '<div class="ld2-op hidden" id="ld2-cs-o2"><i>3</i>デモを来週に延期する</div>', { w: 310, cls: 'card amber hidden' }) +
      I('ld2-cs-when', 470, 46, '<div class="hd">指示 ← → 問いかけ</div>' +
        '<div class="ld2-scale"><span>指示</span><i></i><span>質問</span></div>' +
        '<div class="ld2-wn red"><b>指示</b><span>障害や安全上の問題</span></div>' +
        '<div class="ld2-wn amber"><b>教える</b><span>その仕事が初めて</span></div>' +
        '<div class="ld2-wn green"><b>コーチ</b><span>力はあるが行き詰まっている</span></div>', { w: 310, cls: 'card gray hidden' }) +
      I('ld2-cs-hab', 470, 256, '<div class="hd">習慣</div>' +
        '<div class="ld2-op"><i>?</i>まず問い、助言は後で</div>' +
        '<div class="ld2-op"><i>…</i>もう少し長く黙って待つ</div>' +
        '<div class="ld2-op"><i>+</i>「ほかには？」</div>', { w: 310, cls: 'card green hidden' }) +
      moral('ld2-cs-moral', '指示する前に問いかける：自分で見つけた答えこそ自分のものになる'),
    steps: [
      { line: csAt('6 つのスタイル', 'ビジョン型、関係重視型', 'ペースセッター型、コーチング型', 'コーチング型：'), say: 'Goleman は<b>6 つ</b>のリーダーシップスタイルを見出しました。優れたリーダーはこれらを使い分けます。<b>コーチング型</b>は最も使われにくいスタイルです。', run: function (a) {
        a.show('ld2-cs-sty ld2-cs-maya ld2-cs-ravi');
        STYLES.forEach(function (s, k) { a.later(k * 180, function () { a.flash('ld2-cs-s' + k); }); });
        a.add('ld2-cs-s5', 'ld2-on');
      }, wait: 3400 },
      { line: csAt('# 指示する vs 問いかける'), say: 'Ravi が問題を持ってきました。Maya はつい<b>答えを教え</b>たくなります。', run: function (a) {
        mood(a, 'ld2-cs-ravi', 'sad');
        talk(a, 'ld2-cs-br', 'Ravi', '顧客デモが金曜に間に合いません。どうすればいいですか？');
        a.later(700, function () { a.add('ld2-cs-bm', 'ld2-th'); talk(a, 'ld2-cs-bm', 'Maya の心の声', '解決策はわかっている。Ravi に教えてしまおう…'); });
      }, wait: 3400 },
      { line: csAt('- 指示は速い'), say: '指示は<b>速く</b>、正しい場合もあります。しかし Maya がほとんど話し、Ravi はあまり学びません。', run: function (a) {
        a.rm('ld2-cs-bm', 'ld2-th'); talk(a, 'ld2-cs-bm', 'Maya', '追加機能は外して、購入手続きを直して、Omar に聞いて。');
        a.hide('ld2-cs-br'); csTalk(a, 'tell'); mood(a, 'ld2-cs-ravi', null);
      }, wait: 3400 },
      { line: csAt('- 問いかけは', '# GROW', 'G 目的'), say: '<b>G</b> は目的（Goal）。Maya は指示する代わりに問いかけます。良い結果とはどんな状態でしょうか？', run: function (a) {
        a.rm('ld2-cs-bm', 'ld2-th'); csRow(a, 0);
        talk(a, 'ld2-cs-bm', 'Maya', '金曜にどうなっていれば良い結果ですか？');
        a.later(600, function () { talk(a, 'ld2-cs-br', 'Ravi', '顧客が購入手続きを最初から最後まで動くのを確認できることです。'); });
      }, wait: 3600 },
      { line: csAt('R 現状'), say: '<b>R</b> は現状（Reality）：今の事実と、これまでに試したことです。', run: function (a) {
        csRow(a, 1);
        talk(a, 'ld2-cs-bm', 'Maya', '今、何が起きていますか？ 何を試しましたか？');
        a.later(600, function () { talk(a, 'ld2-cs-br', 'Ravi', '決済のステップで失敗します。2 回やり直しました。'); });
      }, wait: 3600 },
      { line: csAt('O 選択肢', '- 「ほかには？」'), say: '<b>O</b> は選択肢（Options）：複数のアイデアを出します。「<b>ほかには？</b>」が最良の案を引き出すことがよくあります。', run: function (a) {
        csRow(a, 2); a.show('ld2-cs-opt');
        talk(a, 'ld2-cs-bm', 'Maya', '何ができますか？ …ほかには？');
        a.later(500, function () { talk(a, 'ld2-cs-br', 'Ravi', 'テスト決済…、あるいは決済チームに相談するか。'); });
        [0, 1, 2].forEach(function (k) { a.later(400 + k * 300, function () { a.show('ld2-cs-o' + k); }); });
      }, wait: 3800 },
      { line: csAt('W 進め方'), say: '<b>W</b> は進め方（Way forward）：Ravi が手順と時期を決めます。今は Ravi がほとんど話し、計画を<b>自分のもの</b>にしています。', run: function (a) {
        csRow(a, 3); a.add('ld2-cs-o0 ld2-cs-o1', 'ld2-pick');
        talk(a, 'ld2-cs-bm', 'Maya', 'どれを、いつまでにやりますか？');
        a.later(500, function () { talk(a, 'ld2-cs-br', 'Ravi', 'テスト決済は今日、決済チームとは明日 10 時に。'); });
        csTalk(a, 'coach'); mood(a, 'ld2-cs-ravi', 'hap'); mood(a, 'ld2-cs-maya', 'hap');
      }, wait: 4000 },
      { line: csAt('# 指示すべき', '- 危機', '- 新人', '- 事実'), say: 'コーチングが常に正しいわけではありません。<b>危機</b>のときや、その仕事が初めての人には、まず指示するか教えます。', run: function (a) {
        a.hide('ld2-cs-grow ld2-cs-opt ld2-cs-bm ld2-cs-br'); a.show('ld2-cs-when'); a.flash('ld2-cs-when');
        a.rm('ld2-cs-s5', 'ld2-on'); a.add('ld2-cs-s0 ld2-cs-s5', 'ld2-on');
      }, wait: 3600 },
      { line: csAt('# 習慣', '- まず問い', '- もう少し', '- 「ほかには？」', '- アイデアは'), say: '小さな習慣：まず問いかけ、もう少し長く黙って待ち、アイデアは命令ではなく<b>選択肢</b>として示します。', run: function (a) {
        a.show('ld2-cs-hab ld2-cs-moral'); a.flash('ld2-cs-hab');
      }, wait: 3800 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'delegation': {
      facts: [
        ['権限委譲', '仕事を行い判断する<b>権限</b>を相手に与えつつ、責任は自分が持ち続けること'],
        ['階層', 'よく使われる段階：指示 → 提案 → 相談 → 実行・報告 → 任せる。信頼とスキルが育つにつれてレベルを上げる'],
        ['状況対応型リーダーシップ', 'Hersey & Blanchard：<b>その</b>仕事に対する相手のスキルと意欲に合わせて、スタイル（指示、コーチ、支援、委任）を変える'],
        ['モンキー', 'Oncken & Wass（HBR, 1974）「Who’s Got the Monkey?」：上司のもとに戻ってきた問題は、見えない仕事として積み上がる'],
        ['引き継ぎメモ', '成果、理由、制約、権限、確認ポイント：何時間もの手戻りを防ぐ 5 行']
      ],
      pitfalls: [
        '退屈な仕事だけを任せる。人はストレッチ業務でも成長します。',
        '仕事は任せても、やり遂げるための権限を与えない。',
        '「好きなやり方でやって」と言いながら、結果を却下する。',
        '経験に関係なく、全員に同じレベルで任せる。'
      ],
      uses: [
        '前の仕事をまだフルタイムでこなしている新任リーダー。',
        'ストレッチ業務で将来のチームリーダーを育てる。',
        '休暇や休職の間も品質を落とさずにカバーする。',
        '計画、採用、1on1 のための時間をつくる。'
      ],
      interview: [
        { q: '何を誰に任せるかをどう決めますか？', a: '自分の仕事を書き出し、自分がやるべきもの（給与、人の問題、慎重を要する判断）は手元に残し、繰り返しの仕事とストレッチ業務を任せます。その仕事に対する相手の経験に合わせてレベルを決め、確認のタイミングに合意します。' },
        { q: 'メンバーが問題を何度もあなたに戻してきます。どうしますか？', a: '答える前に「あなたならどうしますか？」と聞き、次回は 1〜2 個の案を持ってくるよう合意します。判断力が確かだとわかるにつれて、決定レベルを上げていきます。' }
      ]
    },
    'decision-rights': {
      facts: [
        ['RACI', 'Responsible（実行責任）、Accountable（説明責任）、Consulted（相談先）、Informed（報告先）：決定やタスクと人を対応させた表'],
        ['A は 1 つ', '各行の説明責任者はちょうど 1 人。A が 2 つあると、実際には誰も決めていない'],
        ['C と I の違い', '相談先は決定の前に双方向で、報告先は決定の後に一方向で関わる'],
        ['DACI', 'Driver（推進者）、Approver（承認者）、Contributors（貢献者）、Informed（報告先）：製品の意思決定でよく使われる類似の表'],
        ['RAPID', 'Bain のモデル：Recommend（提案）、Agree（合意）、Perform（実行）、Input（意見）、Decide（決定）。提案する人と決める人を分ける']
      ],
      pitfalls: [
        '「念のため」全員を C にする。意思決定が極端に遅くなります。',
        '表を一人で作り、チームと合意しない。',
        '摩擦を生む意思決定ではなく、細かなタスクすべてに使う。',
        '組織変更やプロジェクトの新フェーズの後も更新しない。'
      ],
      uses: [
        '最初の意見の対立が起きる前の、プロジェクトのキックオフ。',
        '2 人のリーダーがどちらも自分に決定権があると思っている、チーム横断の仕事。',
        '新しいマネージャーやメンバーのオンボーディング。',
        '次回は誰が決めるかに合意して、繰り返す対立を解消する。'
      ],
      interview: [
        { q: '2 人のシニアメンバーが、どちらも決定権を主張しています。どう解決しますか？', a: 'その決定についての RACI を用意して 2 人を集めます。説明責任者を 1 人に決め、もう 1 人は決定前にしっかり意見を言える相談先にします。合意できない場合に限り、共通の上司にエスカレーションします。' },
        { q: '実行責任（Responsible）と説明責任（Accountable）の違いは何ですか？', a: '実行責任者は作業を行い、説明責任者は結果に責任を持って最終的な可否を決めます。1 人が両方を兼ねることもできますが、各行の A はちょうど 1 つでなければなりません。' }
      ]
    },
    'coaching-style': {
      facts: [
        ['6 つのスタイル', 'Goleman「Leadership That Gets Results」（HBR, 2000）：強制型／指示型、権威型／ビジョン型、関係重視型、民主型、ペースセッター型、コーチング型'],
        ['コーチング型', '相手の成長に焦点を当てる。最も使われにくいスタイルだが、チームの雰囲気を良くする傾向がある'],
        ['GROW', 'Goal（目的）、Reality（現状）、Options（選択肢）、Way forward（進め方、または Will）。John Whitmore の『Coaching for Performance』で広まった'],
        ['指示 vs 問いかけ', '指示は危機や初心者に、問いかけは力があるのに行き詰まっている人に向く'],
        ['「ほかには？」', '2 つ目、3 つ目のより良いアイデアを引き出すことが多い、シンプルな追加の質問']
      ],
      pitfalls: [
        '答えを 1 つ決めたまま、誘導的な質問をする。',
        '明確な指示がすぐに必要な危機の最中にコーチングする。',
        '事実を知りたいだけのときでも、すべての 1on1 をコーチングにしてしまう。',
        'W を飛ばす。良い会話をしても、合意した次の一歩がない。'
      ],
      uses: [
        'メンバーが問題を持ってきたときの 1on1。',
        'シニアエンジニアをリーダーに育てる。',
        '評価面談：本人に自分の計画を見つけてもらう。',
        'インシデントレビューの後、担当者が対策を選ぶのを支援する。'
      ],
      interview: [
        { q: 'コーチング型を使わないのはどんなときですか？', a: '危機や安全上の問題があるとき、またはその仕事が初めてでスキルが足りない人の場合です。そのときはまず指示するか教え、経験を積むにつれてコーチングに戻します。' },
        { q: 'コーチングの対話の流れを説明してください。', a: 'GROW です。目的に合意し、現状とこれまで試したことを探り、「ほかには？」で複数の選択肢を引き出し、最後に本人が選んだ具体的な次の一歩と日付で締めくくります。' }
      ]
    }
  });
})();
