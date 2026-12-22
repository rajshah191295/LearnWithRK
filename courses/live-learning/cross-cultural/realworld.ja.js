/* Cross-Cultural Collaboration track — Real world lessons (level 'pro'):
 * Japan–India collaboration, leading a multicultural team, a team collaboration playbook.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); each step highlights the
 * note line(s) it illustrates (0-indexed, looked up by text with `at`, which throws if a line is missing).
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest), so a
 * deep link or fast-forward lands on the same picture as live playback.
 * People are simple schematic SVG figures; all names and companies are fictional.
 * Patterns described here are common tendencies, never rules about any one person.
 * CSS: realworld.css (every class and id prefixed cc4-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  var sum = function (xs) { return xs.reduce(function (s, v) { return s + v; }, 0); };
  /* minutes after midnight -> "13:30" */
  var hm = function (m) { m = ((m % 1440) + 1440) % 1440; return Math.floor(m / 60) + ':' + ('0' + (m % 60)).slice(-2); };

  /* step line lookup: at('text a', 'text b') -> index (or array of indexes) of the first note line containing each text */
  var finder = function (lines, who) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error('cross-cultural realworld ' + who + ': note line not found: ' + arguments[k]);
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

  /* ---- a person: head, body, eyes, three mouths (ok / happy / sad), optional tie for leads ---- */
  var FIG = '<svg class="cc4-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="cc4-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<path class="cc4-tie" d="M32 40 L28.5 46 L32 58 L35.5 46 Z"/>' +
    '<circle class="cc4-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="cc4-eye" cx="27" cy="18.5" r="1.8"/><circle class="cc4-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="cc4-mo cc4-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="cc4-mo cc4-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="cc4-mo cc4-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b>' + name + '</b>' + (role ? '<small>' + role + '</small>' : ''), { w: 64, cls: 'cc4-fig ' + (cls || 'gray') + ' hidden' });
  };
  var mood = function (a, id, m) { a.rm(id, 'cc4-hap cc4-sad'); if (m) a.add(id, 'cc4-' + m); };
  /* speech bubble; tail: l / r (pointing left / right) */
  var bub = function (id, x, y, w, tail, cls) { return I(id, x, y, '', { w: w, cls: 'cc4-bub cc4-t' + tail + ' ' + (cls || 'gray') + ' hidden' }); };
  var li = function (html, cls) { return '<div class="cc4-li' + (cls ? ' ' + cls : '') + '">' + html + '</div>'; };

  var S = [];

  /* ======================= 1. Japan–India collaboration ======================= */
  /* working hours, minutes after local midnight; JST = IST + 3:30 */
  var JI_TOKYO = [9 * 60, 18 * 60], JI_PUNE = [9 * 60 + 30, 18 * 60 + 30], JI_OFF = 3 * 60 + 30;
  var JI_PUNEJ = [JI_PUNE[0] + JI_OFF, JI_PUNE[1] + JI_OFF];
  var JI_WIN = [Math.max(JI_TOKYO[0], JI_PUNEJ[0]), Math.min(JI_TOKYO[1], JI_PUNEJ[1])];
  var JI_WINH = (JI_WIN[1] - JI_WIN[0]) / 60;
  if (hm(JI_WIN[0]) !== '13:00' || hm(JI_WIN[1]) !== '18:00' || JI_WINH !== 5) throw new Error('japan-india-teams: hours data');
  var jiCode = [
    '# 日本–インドの協働',
    '（よくある傾向。人や会社によって異なる）',
    '',
    '# 勤務時間 · IST = JST − 3:30',
    '東京 ' + hm(JI_TOKYO[0]) + '–' + hm(JI_TOKYO[1]) + ' JST · Pune ' + hm(JI_PUNE[0]) + '–' + hm(JI_PUNE[1]) + ' IST',
    '共有時間帯: ' + hm(JI_WIN[0]) + '–' + hm(JI_WIN[1]) + ' JST (' + JI_WINH + ' h)',
    '- 共有時間帯に会議し、終わりに引き継ぐ',
    '',
    '# 報告',
    '日本側は早めでこまめな報告を期待しがち',
    '- 悪い知らせほど早く、事実と選択肢を添えて',
    '- 日報（nippō）: 短い日次報告',
    '',
    '# 「はい」と沈黙',
    '「はい」は「聞きました」の意味で、「完了」とは限らない',
    '- 何を・誰が・いつまでに、を書面で確認',
    '',
    '# Quality',
    '- 完成の定義（DoD）+ チェックリストを合意',
    '- セルフレビューしてから送る',
    '',
    '# 仕様と質問',
    '- 書かれていない前提 → QA表',
    '- 早めに質問し、1 営業日以内に回答',
    '',
    '# インド側へのヒント',
    '- 早めに報告。正確な数字。時間厳守',
    '- 「確認して 15:00 JST までに連絡します」。「はい」だけで済ませない',
    '',
    '# 日本側へのヒント',
    '- 書かれていないことを書く: 背景、理由、例',
    '- 明確なフィードバック。良い点も伝える',
    '- 取引だけでなく関係を築く: カメラオン、訪問',
    '',
    '# ブリッジSE（Bridge SE）',
    '- 橋渡し: 言葉、背景、双方のスタイル'
  ];
  var jiAt = finder(jiCode, 'japan-india-teams');
  /* hours chart: axis 8:00–23:00 JST */
  var JI_AX = [8 * 60, 23 * 60];
  var jiPct = function (m) { return (100 * (m - JI_AX[0]) / (JI_AX[1] - JI_AX[0])).toFixed(2) + '%'; };
  var jiBar = function (lab, sub, r, t) {
    return '<div class="cc4-hrow"><span class="cc4-hl">' + lab + (sub ? '<small>' + sub + '</small>' : '') + '</span><span class="cc4-htr">' +
      '<i class="' + t + '" style="left:' + jiPct(r[0]) + ';width:calc(' + jiPct(r[1]) + ' - ' + jiPct(r[0]) + ')">' + hm(r[0]) + '–' + hm(r[1]) + '</i></span></div>';
  };
  var jiHours = function () {
    return '<div class="hd">勤務時間 · すべて JST で表示</div>' +
      jiBar('東京', 'JST', JI_TOKYO, 'purple') +
      jiBar('Pune', hm(JI_PUNE[0]) + '–' + hm(JI_PUNE[1]) + ' IST', JI_PUNEJ, 'blue') +
      jiBar('共有', JI_WINH + ' 時間', JI_WIN, 'green') +
      '<div class="cc4-hrow"><span class="cc4-hl"></span><span class="cc4-htr cc4-ax">' + [9, 12, 15, 18, 21].map(function (h) {
        return '<em style="left:' + jiPct(h * 60) + '">' + h + '</em>';
      }).join('') + '</span></div>' +
      li('スタンドアップと意思決定は共有時間帯の<b>中</b>で行い、終わりに Pune から東京へ作業を引き継ぎます。');
  };
  /* same issue found on day 2 — two habits. 0 none, 1 update, 2 issue found (kept quiet), 3 surprise, 4 issue + options */
  var JI_TL = [
    { n: '黙って直し、最後に報告', d: [0, 2, 0, 0, 3] },
    { n: '早めに報告、選択肢付き', d: [1, 4, 1, 1, 1] }
  ];
  var JI_DOT = { 0: ['gray', '—'], 1: ['green', '報告'], 2: ['amber', '課題を発見'], 3: ['red', '想定外: 遅延'], 4: ['amber', '課題 + 選択肢 2 つ'] };
  var jiUpd = JI_TL.map(function (r) { return r.d.filter(function (v) { return v === 1 || v === 4; }).length; });
  if (jiUpd[0] !== 0 || jiUpd[1] !== 5) throw new Error('japan-india-teams: timeline data');
  var jiTimeline = function () {
    return '<div class="hd">2 日目に同じ問題 · 2 つの習慣</div>' + JI_TL.map(function (r, i) {
      return '<div class="cc4-tln">' + r.n + ' <b>· ' + jiUpd[i] + ' updates</b></div><div class="cc4-days">' + r.d.map(function (v, k) {
        return '<span class="cc4-wk ' + JI_DOT[v][0] + '"><i></i><em>D' + (k + 1) + '</em><small>' + JI_DOT[v][1] + '</small></span>';
      }).join('') + '</div>';
    }).join('');
  };
  /* daily report: the date must really be a Thursday; progress is computed */
  var JI_DATE = new Date(2027, 0, 14), JI_DONE = 3, JI_TOTAL = 4;
  if (JI_DATE.getDay() !== 4) throw new Error('japan-india-teams: date data');
  var JI_PCT = Math.round(100 * JI_DONE / JI_TOTAL);
  if (JI_PCT !== 75) throw new Error('japan-india-teams: progress data');
  var JI_DSTR = (JI_DATE.getMonth() + 1) + '/' + JI_DATE.getDate() + ' (木)';
  var jiNippo = function () {
    return '<div class="hd">日報 · ' + JI_DSTR + '</div>' +
      '<div class="field"><i>完了</i><b>ログイン API: ' + JI_DONE + ' / ' + JI_TOTAL + ' エンドポイント (' + JI_PCT + '%)</b></div>' +
      '<div class="field"><i>予定</i><b>エンドポイント ' + JI_TOTAL + ' + 単体テスト</b></div>' +
      '<div class="field"><i>課題</i><b>パスワードルールが不明 → Q-07</b></div>' +
      '<div class="field"><i>状況</i><b class="cc4-amb">金曜までに Q-07 の回答があれば予定どおり</b></div>' +
      li('問題がなくても毎日 5 行。想定外をなくします。');
  };
  var JI_DOD = ['仕様と QA表の回答に合致', 'チームのチェックリストでセルフレビュー', '単体テストに合格', '画面確認: ラベル、誤字、レイアウト', 'クライアント向けの修正ログを更新'];
  var jiDod = function (a, n) { range(JI_DOD.length).forEach(function (k) { if (k < n) a.add('cc4-a-d' + k, 'cc4-ok'); else a.rm('cc4-a-d' + k, 'cc4-ok'); }); };
  var JI_QA = [
    ['Q-07', 'パスワードルール: 最小文字数は？', '1/13', '8 文字以上、数字 1 つ', '回答済み', 'green'],
    ['Q-08', 'エラー文言: 日本語、英語、または両方？', '1/14', '—', '未回答 · 期限 1/15', 'amber']
  ];
  var jiQa = function () {
    return '<div class="hd">Q&amp;A シート · QA表</div><div class="cc4-qa"><span>番号</span><span>質問</span><span>質問日</span><span>回答</span>' +
      JI_QA.map(function (q) {
        return '<b>' + q[0] + '</b><em>' + q[1] + '</em><span>' + q[2] + '</span><em class="' + q[5] + '">' + q[3] + '<small>' + q[4] + '</small></em>';
      }).join('') + '</div>' +
      li('共有リスト 1 つで、チャットに埋もれず、未解決の項目が双方に見えます。');
  };
  var JI_ALL = ['cc4-a-rt', 'cc4-a-rp', 'cc4-a-sato', 'cc4-a-mori', 'cc4-a-priya', 'cc4-a-arjun', 'cc4-a-card', 'cc4-a-bs', 'cc4-a-ba', 'cc4-a-yes', 'cc4-a-ken', 'cc4-a-kc', 'cc4-a-moral'];
  var JI_BASE = 'cc4-a-rt cc4-a-rp cc4-a-sato cc4-a-mori cc4-a-priya cc4-a-arjun';
  var JI_FIGS = 'cc4-a-sato cc4-a-mori cc4-a-priya cc4-a-arjun';
  /* reset shared state; hot: 't' Tokyo, 'p' Pune, '' none */
  var jiReset = function (a, hot) {
    a.rm('cc4-a-rt cc4-a-rp', 'cc4-hot');
    if (hot === 't') a.add('cc4-a-rt', 'cc4-hot');
    if (hot === 'p') a.add('cc4-a-rp', 'cc4-hot');
    mood(a, JI_FIGS, null);
    a.rm('cc4-a-w0 cc4-a-w1', 'drawn');
  };
  var jiCard = function (a, t, html) { a.text('cc4-a-card', html); tone(a, 'cc4-a-card', t); };
  S.push({
    level: 'pro', id: 'japan-india-teams', title: '日本–インドの協働', pillar: 'チーム', file: 'japan-india.md',
    tag: '2 つの強い仕事文化。<b>勤務時間、報告、品質、質問</b>のルールを合意し、双方から歩み寄ります。',
    code: jiCode.join('\n'),
    html: svg(wire('cc4-a-w0', 'M 330 176 L 200 176', {}) + wire('cc4-a-w1', 'M 470 176 L 600 176', {})) +
      I('cc4-a-rt', 16, 52, '<span class="region-l">東京 · Sakura Systems</span>', { w: 176, h: 286, cls: 'region cc4-reg purple hidden' }) +
      I('cc4-a-rp', 608, 52, '<span class="region-l">Pune · Lotus Tech</span>', { w: 176, h: 286, cls: 'region cc4-reg blue hidden' }) +
      fig('cc4-a-sato', 72, 86, 'Sato', '課長 · クライアント PM', 'purple cc4-mgr') +
      fig('cc4-a-mori', 72, 212, 'Mori', 'QA リーダー', 'purple') +
      fig('cc4-a-priya', 664, 86, 'Priya', 'チームリーダー', 'blue cc4-mgr') +
      fig('cc4-a-arjun', 664, 212, 'Arjun', '開発者', 'blue') +
      I('cc4-a-card', 208, 52, '', { w: 384, cls: 'card gray cc4-card hidden' }) +
      bub('cc4-a-bs', 210, 76, 300, 'l', 'purple') +
      bub('cc4-a-ba', 290, 186, 300, 'r', 'blue') +
      I('cc4-a-yes', 208, 276, '', { w: 384, cls: 'card amber cc4-card hidden' }) +
      fig('cc4-a-ken', 368, 120, 'Kenji', 'ブリッジSE', 'green cc4-mgr') +
      I('cc4-a-kc', 222, 236, '<div class="hd">ブリッジSE（Bridge SE）</div>' +
        li('日本語 + 英語。双方の仕事の進め方を知っている') +
        li('書かれていない背景を、書かれた仕様に変える') +
        li('唯一の窓口ではない。チーム同士も直接話す'), { w: 356, cls: 'card green hidden' }) +
      moral('cc4-a-moral', '双方が歩み寄る: 書かれていないことを書き、早めに報告し、書面で確認する'),
    steps: [
      { line: jiAt('# 日本–インド', '（よくある傾向'), say: '東京の Sakura Systems が、Pune の Lotus Tech にログインモジュールの開発を依頼します。2 つの強い仕事文化があり、ここで見るパターンは<b>よくある傾向で、普遍的ではありません</b>。', run: function (a) {
        jiReset(a, '');
        jiCard(a, 'gray', '<div class="hd">プロジェクト · 予約アプリのログインモジュール</div>' +
          li('<b>Sakura Systems</b>（東京）: クライアント兼プロダクトオーナー') +
          li('<b>Lotus Tech</b>（Pune）: モジュールを設計・開発') +
          li('双方とも優秀。摩擦の多くは<b>「当たり前」の違い</b>から生まれる') +
          li('どのパターンもレッテルではなく、相手に確かめる問いとして扱う'));
        paint(a, JI_ALL, JI_BASE + ' cc4-a-card');
      }, wait: 4200 },
      { line: jiAt('# 勤務時間', '東京 ', '共有時間帯', '- 共有時間帯に会議'), say: 'インドは日本より<b>3 時間半遅れています</b>。東京の 9–18 時と Pune の 9:30–18:30 IST が重なるのは<b>' + JI_WINH + '時間</b>。時間帯は ' + hm(JI_WIN[0]) + '–' + hm(JI_WIN[1]) + ' JST です。', run: function (a) {
        jiReset(a, '');
        jiCard(a, 'green', jiHours());
        paint(a, JI_ALL, JI_BASE + ' cc4-a-card');
      }, wait: 4400 },
      { line: jiAt('# 報告', '日本側は', '- 悪い知らせほど早く'), say: '多くの日本のマネージャーは<b>悪い知らせを早く</b>聞きたいと考えます。問題を黙って直して期限に報告すると不意打ちに感じられ、2 日目に選択肢を添えて報告すれば信頼が生まれます。', run: function (a) {
        jiReset(a, 'p');
        jiCard(a, 'amber', jiTimeline());
        paint(a, JI_ALL, JI_BASE + ' cc4-a-card');
        a.send('cc4-a-priya', 'cc4-a-sato', '課題 + 選択肢 2 つ');
      }, wait: 4600 },
      { line: jiAt('- 日報'), say: '短い<b>日報</b>（nippō）: 完了、次の作業、課題、状況。問題がなくても、正確な数字で毎日書きます。', run: function (a) {
        jiReset(a, 'p');
        jiCard(a, 'blue', jiNippo());
        paint(a, JI_ALL, JI_BASE + ' cc4-a-card');
        a.send('cc4-a-priya', 'cc4-a-sato', '日報');
      }, wait: 4200 },
      { line: jiAt('# 「はい」', '「はい」は', '- 何を'), say: 'すばやい<b>「はい」</b>は「聞きました」や「やってみます」の意味かもしれません。東京ではそれが約束として受け取られました。確認してから、回答する時刻を書面で伝えるほうが良いでしょう。', run: function (a) {
        jiReset(a, '');
        a.text('cc4-a-bs', 'ログイン画面は<b>金曜日</b>までに準備できますか？');
        a.text('cc4-a-ba', '「はい、問題ありません！」<small>Sato の受け止め: 確約。Arjun の意図: やってみます。</small>');
        a.text('cc4-a-yes', '<div class="hd">約束できることを言う</div>' +
          li('✗ 「はい、問題ありません」。結局、金曜日に遅れる', 'cc4-no') +
          li('✓ 「工数を確認します。<b>本日 15:00 JST</b> までにお返事します。」', 'cc4-yes'));
        mood(a, 'cc4-a-sato', 'hap');
        paint(a, JI_ALL, JI_BASE + ' cc4-a-bs cc4-a-ba cc4-a-yes');
      }, wait: 4800 },
      { line: jiAt('# Quality', '- 完成の定義', '- セルフレビュー'), say: '多くの日本のクライアントにとって、誤字やレイアウトの乱れは注意不足と受け取られます。<b>完成の定義（Definition of Done）</b>を合意し、送る前にセルフレビューします。', run: function (a) {
        jiReset(a, 't');
        jiCard(a, 'green', '<div class="hd">完成の定義 · ログイン画面</div>' + JI_DOD.map(function (d, k) {
          return '<div class="cc4-li cc4-chk" id="cc4-a-d' + k + '"><i></i>' + d + '</div>';
        }).join(''));
        jiDod(a, 0);
        paint(a, JI_ALL, JI_BASE + ' cc4-a-card');
        range(JI_DOD.length).forEach(function (k) { a.later(300 + k * 380, function () { jiDod(a, k + 1); }); });
        a.later(300 + JI_DOD.length * 380, function () { mood(a, 'cc4-a-mori', 'hap'); });
      }, wait: 4600 },
      { line: jiAt('# 仕様', '- 書かれていない', '- 早めに質問'), say: '仕様には、東京では「誰もが知っている」ために<b>書かれていない</b>ことがよくあります。推測せず、共有の<b>Q&amp;A シート</b>に質問を記録し、1 営業日以内に回答します。', run: function (a) {
        jiReset(a, '');
        jiCard(a, 'purple', jiQa());
        paint(a, JI_ALL, JI_BASE + ' cc4-a-card');
        a.send('cc4-a-arjun', 'cc4-a-mori', 'Q-08');
      }, wait: 4600 },
      { line: jiAt('# インド側', '- 早めに報告', '- 「確認して'), say: '<b>インド側</b>へのヒント: 正確な数字で早めに報告し、時間を守り、すばやい「はい」ではなく確認したうえでの回答を約束します。', run: function (a) {
        jiReset(a, 'p');
        jiCard(a, 'blue', '<div class="hd">日本のクライアントと働く</div>' +
          li('<b>早めに</b>報告。悪い知らせを先に、選択肢を添えて') +
          li('正確な数字と日付。相手のフォーマットに合わせる') +
          li('時間厳守。会議には 1 分前に参加') +
          li('「確認して 15:00 JST までに返信します」は「はい」に勝る') +
          li('推測せず、足りない背景を尋ねる'));
        paint(a, JI_ALL, JI_BASE + ' cc4-a-card');
      }, wait: 4400 },
      { line: jiAt('# 日本側', '- 書かれていないことを書く', '- 明確なフィードバック', '- 取引だけでなく関係'), say: '<b>日本側</b>へのヒント: 背景と「なぜ」を書き出し、明確なフィードバック（良い点も含めて）を伝え、関係づくりに時間をかけます。', run: function (a) {
        jiReset(a, 't');
        jiCard(a, 'purple', '<div class="hd">インドのチームと働く</div>' +
          li('書かれていないことを書く: 背景、<b>理由</b>、例') +
          li('変えるべき点を明確に伝える。良い点も') +
          li('質問にはすぐ答える。1 日待たせれば 1 日を失う') +
          li('カメラオン、訪問、雑談。信頼は人間関係でもある') +
          li('「質問はありますか？」だけでなく「何が難しいですか？」と聞く'));
        paint(a, JI_ALL, JI_BASE + ' cc4-a-card');
      }, wait: 4400 },
      { line: jiAt('# ブリッジSE', '- 橋渡し'), say: '多くのプロジェクトでは、両方の言語とスタイルを知る<b>ブリッジSE</b>を置きます。チームの間の壁ではなく、橋渡し役です。', run: function (a) {
        jiReset(a, '');
        a.draw('cc4-a-w0 cc4-a-w1');
        mood(a, JI_FIGS + ' cc4-a-ken', 'hap');
        paint(a, JI_ALL, JI_BASE + ' cc4-a-ken cc4-a-kc cc4-a-moral');
      }, wait: 4200 }
    ]
  });

  /* ======================= 2. Leading a multicultural team ======================= */
  var ML_TEAM = [
    ['A', 'Aiko', '大阪', 'purple'],
    ['R', 'Ravi', 'チェンナイ', 'amber'],
    ['L', 'Lena', 'ベルリン', 'blue'],
    ['D', 'Diego', 'サンパウロ', 'green'],
    ['S', 'Sam', 'Chicago', 'gray']
  ];
  /* team survey: each person rates their own style 1–10 on four of Erin Meyer's Culture Map scales (fictional data) */
  var ML_SC = [
    ['コミュニケーション', 'ローコンテクスト', 'ハイコンテクスト', [8, 6, 2, 6, 3], 'コミュニケーション'],
    ['評価 · フィードバック', '直接的', '間接的', [8, 6, 1, 5, 4], 'フィードバック'],
    ['意思決定', '合意型', 'トップダウン', [3, 7, 4, 6, 7], '意思決定'],
    ['スケジューリング', '直線的な時間', '柔軟な時間', [2, 6, 2, 7, 3], 'スケジューリング']
  ];
  var ML_SPREAD = ML_SC.map(function (s) { return Math.max.apply(null, s[3]) - Math.min.apply(null, s[3]); });
  var ML_BIG = ML_SPREAD.indexOf(Math.max.apply(null, ML_SPREAD));
  if (ML_SPREAD.join() !== '6,7,4,5' || ML_BIG !== 1) throw new Error('multicultural-leadership: survey data');
  /* speaking minutes in a 30-minute meeting, before and after round-robin + pre-read */
  var ML_TALK = { before: [1, 3, 11, 6, 9], after: [5, 6, 7, 6, 6] };
  if (sum(ML_TALK.before) !== 30 || sum(ML_TALK.after) !== 30) throw new Error('multicultural-leadership: talk data');
  var mlCode = [
    '# 多文化チームを率いる',
    '国籍ではなく、人を把握する',
    '',
    '# 1. マップ：チームの文化（Erin Meyer の尺度）',
    '- 各自が自分のスタイルを 1–10 で評価',
    '- 最大の差 = 摩擦が始まるところ',
    '',
    '# 2. フィードバック',
    '- 各人に好むフィードバックの受け方を聞く',
    '- 同じメッセージで、包み方を調整',
    '',
    '# 3. 意思決定',
    '- 議論の前に決め方を伝える',
    '',
    '# 4. 会議',
    '- 事前資料は 24 時間前、発言は順番に',
    '- 書いた意見も発言と同じく重視',
    '',
    '# 5. 時間',
    '- すべての期限にハード/ソフトを明記',
    '',
    '# 6. 信頼は両面で',
    '- タスクの信頼: 約束したことを届ける',
    '- 関係の信頼: 1:1 ミーティング、交流の時間',
    '',
    '# 7. 公平さ',
    '- 持ち回り: 会議の時間帯と目立つ仕事',
    '- 違いをチームの規範にする'
  ];
  var mlAt = finder(mlCode, 'multicultural-leadership');
  var mlPos = function (v) { return (100 * (v - 1) / 9).toFixed(2) + '%'; };
  var mlChart = function () {
    return '<div class="hd">チームマップ · 自己評価 1–10</div>' + ML_SC.map(function (s, r) {
      var lo = Math.min.apply(null, s[3]), hi = Math.max.apply(null, s[3]), seen = {};
      return '<div class="cc4-sc" id="cc4-b-r' + r + '"><div class="cc4-scn"><b>' + s[0] + '</b><span>' + s[1] + ' ← → ' + s[2] + '</span><em>差 ' + ML_SPREAD[r] + '</em></div>' +
        '<div class="cc4-sct"><i class="cc4-spr" style="left:' + mlPos(lo) + ';width:calc(' + mlPos(hi) + ' - ' + mlPos(lo) + ')"></i>' +
        s[3].map(function (v, p) {
          var n = seen[v] || 0; seen[v] = n + 1;
          return '<b class="cc4-dot ' + ML_TEAM[p][3] + '" style="left:calc(' + mlPos(v) + ' + ' + (n * 13) + 'px)">' + ML_TEAM[p][0] + '</b>';
        }).join('') + '</div></div>';
    }).join('');
  };
  var mlTalk = function () {
    var max = Math.max.apply(null, ML_TALK.before.concat(ML_TALK.after));
    var bar = function (v, t) { return '<i class="' + t + '" style="width:' + Math.round(100 * v / max) + '%"></i><em>' + v + '</em>'; };
    return '<div class="hd">発言時間（分） · 30 分の会議</div><div class="cc4-tk"><span></span><small>導入前</small><small>導入後</small>' +
      ML_TEAM.map(function (m, k) {
        return '<b>' + m[1] + '</b><span class="cc4-tkb">' + bar(ML_TALK.before[k], 'gray') + '</span><span class="cc4-tkb">' + bar(ML_TALK.after[k], m[3]) + '</span>';
      }).join('') + '</div>' +
      li('事前資料 + 順番の発言 + 書き込み用のチャット欄で、全員の声が入ります。');
  };
  var ML_ALL = ['cc4-b-chart', 'cc4-b-side', 'cc4-b-moral'].concat(ids('cc4-b-p', ML_TEAM.length));
  var ML_FIGS = ids('cc4-b-p', ML_TEAM.length).join(' ');
  /* stage of the chart: 0 no dots, 1 dots, 2 dots + gaps; hi = highlighted scale row (-1 none); glow = person indexes */
  var mlSet = function (a, st, hi, glow) {
    a.rm('cc4-b-chart', 'cc4-st1 cc4-st2'); if (st) a.add('cc4-b-chart', 'cc4-st' + st);
    range(ML_SC.length).forEach(function (r) { a.rm('cc4-b-r' + r, 'cc4-on cc4-big'); if (r === hi) a.add('cc4-b-r' + r, 'cc4-on'); if (st === 2 && r === ML_BIG) a.add('cc4-b-r' + r, 'cc4-big'); });
    a.rm(ML_FIGS, 'cc4-glow'); mood(a, ML_FIGS, null);
    (glow || []).forEach(function (p) { a.add('cc4-b-p' + p, 'cc4-glow'); });
  };
  var mlSide = function (a, t, html) { a.text('cc4-b-side', html); tone(a, 'cc4-b-side', t); };
  var ML_ON = 'cc4-b-chart cc4-b-side ' + ML_FIGS;
  S.push({
    level: 'pro', id: 'multicultural-leadership', title: '多文化チームを率いる', pillar: 'リーダーシップ', file: 'leading-team.md',
    tag: '<b>一人ひとりの</b>スタイルを把握し、最大の差を見つけ、明確で共有された規範でリードします。',
    code: mlCode.join('\n'),
    html: I('cc4-b-chart', 20, 16, mlChart(), { w: 470, cls: 'card gray cc4-chart hidden' }) +
      ML_TEAM.map(function (m, k) { return fig('cc4-b-p' + k, 44 + k * 92, 276, m[1], m[2], m[3]); }).join('') +
      I('cc4-b-side', 512, 52, '', { w: 270, cls: 'card gray cc4-side hidden' }) +
      moral('cc4-b-moral', '一人ひとりに合わせ、そのうえでチームのルールを明文化する'),
    steps: [
      { line: mlAt('# 多文化チーム', '人を把握'), say: '5 人、5 都市、1 つのプロダクトチーム。国籍はせいぜいヒントにすぎません。パスポートではなく<b>人を把握</b>します。', run: function (a) {
        mlSet(a, 0, -1, []);
        mlSide(a, 'gray', '<div class="hd">新しいチーム</div>' +
          li('Aiko · Ravi · Lena · Diego · Sam') + li('5 都市、3 タイムゾーン、1 プロダクト') +
          li('誰もが、フィードバック・意思決定・計画について異なる「普通」の中で育ってきた') +
          li('あなたの仕事: その違いを摩擦ではなく強みにすること'));
        paint(a, ML_ALL, 'cc4-b-side ' + ML_FIGS);
      }, wait: 4200 },
      { line: mlAt('# 1. マップ', '- 各自が'), say: '各自が Erin Meyer のカルチャーマップ（Culture Map）の尺度上に<b>自分自身</b>を位置づけます。1 から 10 で答える簡単なチームアンケートです。', run: function (a) {
        mlSet(a, 1, -1, []);
        mlSide(a, 'blue', '<div class="hd">カルチャーマップ · Erin Meyer</div>' +
          li('8 つの尺度のうち、このチームに重要な 4 つを使う') +
          li('自己評価は会話のきっかけ。テストの点数ではない') +
          li('位置は<b>相対的</b>。「直接的」とは、他の人より直接的という意味にすぎない'));
        paint(a, ML_ALL, ML_ON);
      }, wait: 4400 },
      { line: mlAt('- 最大の差'), say: '各尺度の<b>ばらつき</b>を見ます。最大の差はフィードバック（' + ML_SPREAD[ML_BIG] + ' ポイント）で、ここが最も気持ちが傷つきやすいところです。', run: function (a) {
        mlSet(a, 2, -1, []);
        mlSide(a, 'red', '<div class="hd">差 = 摩擦のリスク</div>' + ML_SC.map(function (s, r) {
          return '<div class="field"><i>' + s[4] + '</i><b' + (r === ML_BIG ? ' class="cc4-red"' : '') + '>' + ML_SPREAD[r] + '</b></div>';
        }).join('') + li('最大の差から始める: <b>フィードバック</b>'));
        paint(a, ML_ALL, ML_ON);
      }, wait: 4400 },
      { line: mlAt('# 2. フィードバック', '- 各人に', '- 同じメッセージ'), say: 'Lena（1）は率直なフィードバックを好み、Aiko（8）は柔らかく個別に伝えられるのを好みます。<b>メッセージ</b>は同じにして、<b>包み方</b>を調整します。', run: function (a) {
        mlSet(a, 2, 1, [0, 2]);
        mlSide(a, 'blue', '<div class="hd">同じメッセージ、2 つの包み方</div>' +
          li('<b>Lena</b>: 「デモにバグが 2 つありました。金曜日までに直してください。」') +
          li('<b>Aiko</b>、1:1 で: 「デモはわかりやすかったです。小さなバグが 2 つあるので、金曜日までに直せそうですか？」') +
          li('どちらも同じ事実と期限を聞く。各人に「フィードバックはどう受けたいですか？」と聞く'));
        paint(a, ML_ALL, ML_ON);
      }, wait: 4800 },
      { line: mlAt('# 3. 意思決定', '- 議論の前に決め方'), say: 'Ravi と Sam はリーダーが決めるものと考え、Aiko はまず全員が合意するものと考えています。議論を始める前に、<b>どう</b>決めるかを伝えます。', run: function (a) {
        mlSet(a, 2, 2, [0, 1, 4]);
        mlSide(a, 'purple', '<div class="hd">決め方を明示する</div>' +
          li('全員の意見を聞いたうえで<b>私が決める</b>（木曜日まで）') +
          li('全員で<b>合意して決める</b>（時間がかかる）') +
          li('<b>あなたが決める</b>（担当者に委ねる）') +
          li('決まったら、反対した人も含めて全員がコミットする'));
        paint(a, ML_ALL, ML_ON);
      }, wait: 4600 },
      { line: mlAt('# 4. 会議', '- 事前資料', '- 書いた意見'), say: '自由討論では、Lena と Sam が 30 分中 20 分話していました。事前資料、順番の発言、書いた意見で<b>発言のバランス</b>が取れます。', run: function (a) {
        mlSet(a, 2, -1, []);
        mlSide(a, 'green', mlTalk());
        paint(a, ML_ALL, ML_ON);
      }, wait: 4800 },
      { line: mlAt('# 5. 時間', '- すべての期限'), say: 'Diego と Ravi は期限を動かせる目標と見なし、Aiko と Lena は固定と見なします。期限ごとに<b>ハード</b>か<b>ソフト</b>かを明記します。', run: function (a) {
        mlSet(a, 2, 3, [1, 3]);
        mlSide(a, 'amber', '<div class="hd">ハードかソフトか？</div>' +
          li('<b>ハード</b>: クライアントへのデモ、金 17:00 CET。動かせない') +
          li('<b>ソフト</b>: 社内ドラフト、目標は水曜。ずれるなら前日までに知らせて') +
          li('すべての期限にタイムゾーンを書く'));
        paint(a, ML_ALL, ML_ON);
      }, wait: 4400 },
      { line: mlAt('# 6. 信頼', '- タスクの信頼', '- 関係の信頼'), say: '<b>成果</b>で信頼する人もいれば、<b>人柄を知って</b>信頼する人もいます。両方でリードしましょう。', run: function (a) {
        mlSet(a, 2, -1, []);
        mlSide(a, 'purple', '<div class="hd">2 種類の信頼</div>' +
          li('<b>タスク</b>: 約束を守り、進捗を共有し、一貫性を保つ') +
          li('<b>関係</b>: 定期的な 1:1、仕事以外のことも聞く') +
          li('リモート？ 通話の最初の 5 分の雑談は無駄な時間ではない'));
        paint(a, ML_ALL, ML_ON);
      }, wait: 4400 },
      { line: mlAt('# 7. 公平さ', '- 持ち回り', '- 違いを'), say: '不便な会議時間と目立つ仕事を持ち回りにし、チーム<b>独自の規範</b>を書き出します。それが次のレッスンのプレイブックです。', run: function (a) {
        mlSet(a, 2, -1, []);
        mood(a, ML_FIGS, 'hap');
        mlSide(a, 'green', '<div class="hd">公平で明示的に</div>' +
          li('早朝/深夜の会議枠を持ち回りにする') +
          li('目立つ、キャリアにつながる仕事を分け合う') +
          li('人前で、名前を挙げて功績を認める') +
          li('書き出す: フィードバック、意思決定、期限 → チームの規範'));
        paint(a, ML_ALL, ML_ON + ' cc4-b-moral');
      }, wait: 4400 }
    ]
  });

  /* ======================= 3. A team collaboration playbook ======================= */
  var PB_STAND = 13 * 60 + 30;   /* stand-up in JST */
  if (hm(PB_STAND - JI_OFF) !== '10:00') throw new Error('collaboration-playbook: stand-up data');
  if (PB_STAND < JI_WIN[0] || PB_STAND >= JI_WIN[1]) throw new Error('collaboration-playbook: stand-up outside window');
  /* response times, hours */
  var PB_RESP = [['チャット', '急ぎ / ブロッカー', 2, '時間（共有時間帯内）'], ['メール', '意思決定、正式な依頼', 1, '営業日'], ['チケット', 'すべてのタスクとバグ', 1, '営業日'], ['会議', '議論の場（その場だけで決めない）', 0, '']];
  var PB_SEC = [
    ['目的と役割', '6 月までにログインモジュール · パートごとに担当者 1 人 · ブリッジSE: Kenji'],
    ['経路', 'チャット: 急ぎ、返信 ≤ ' + PB_RESP[0][2] + ' 時間 · メール: 意思決定 · タスクはチケットで'],
    ['会議と時間帯', '共有時間帯 ' + hm(JI_WIN[0]) + '–' + hm(JI_WIN[1]) + ' JST · スタンドアップ ' + hm(PB_STAND) + ' JST = ' + hm(PB_STAND - JI_OFF) + ' IST'],
    ['言葉', 'シンプルな英語 · 慣用句なし · JP/EN 用語集 · 書き残す'],
    ['意思決定', '担当者が決定 · ブロック > 1 日 → リーダー · > 3 日 → マネージャー'],
    ['品質とフィードバック', '完成の定義 · チェックリスト · フィードバックは 1:1、双方向'],
    ['Calendar', '両国の祝日を 1 つのカレンダーに · 休暇前にバッファ'],
    ['見直し', '4 週間ごとにヘルスチェック · 更新: v1 → v2']
  ];
  /* health check (scores ×10, 1–5 scale): week 0 and week 4 */
  var PB_HC = [['期待が明確', 24, 38], ['回答が速い', 20, 36], ['話を聞いてもらえている', 28, 36], ['一度で正しく', 24, 34]];
  var PB_AVG = [1, 2].map(function (c) { return sum(PB_HC.map(function (r) { return r[c]; })) / PB_HC.length / 10; });
  if (PB_AVG[0] !== 2.4 || PB_AVG[1] !== 3.6) throw new Error('collaboration-playbook: health data');
  /* scenario: a bug reported Friday 17:30 JST */
  var PB_BUG = 17 * 60 + 30;
  var PB_SCN = [
    [PB_BUG, 'Mori（東京）がチケットを起票 + チャットで連絡', 2],
    [PB_BUG + 15, 'Arjun（Pune）が返信: 「対応中、21:00 JST までに更新します」', 2],
    [PB_BUG + 150, '修正完了、DoD に照らしてセルフレビュー済み', 6],
    [PB_BUG + 210, '引き継ぎメモ。東京は月曜 9:00 にレビュー', 5]
  ];
  if (hm(PB_BUG - JI_OFF) !== '14:00' || PB_SCN[1][0] - PB_SCN[0][0] > PB_RESP[0][2] * 60) throw new Error('collaboration-playbook: scenario data');
  if (PB_SCN[PB_SCN.length - 1][0] > JI_PUNEJ[1]) throw new Error('collaboration-playbook: scenario after Pune hours');
  var pbCode = [
    '# チームのプレイブック · 東京 × Pune',
    'チームで一緒に書く働き方の取り決め',
    '',
    '1 目的と役割: ゴール、担当者、ブリッジSE',
    '2 チャネル: チャットは急ぎ ≤ ' + PB_RESP[0][2] + ' 時間 · メール ≤ 1 日',
    '3 会議: 共有時間帯 ' + hm(JI_WIN[0]) + '–' + hm(JI_WIN[1]) + ' JST',
    '  stand-up ' + hm(PB_STAND) + ' JST = ' + hm(PB_STAND - JI_OFF) + ' IST',
    '4 言語: シンプルな英語、用語集',
    '5 意思決定: 誰が決めるか、いつエスカレーションするか',
    '6 品質: 完成の定義、フィードバックの規範',
    '7 カレンダー: 両国の祝日',
    '8 見直し: 4 週間ごとのヘルスチェック',
    '',
    '# 検証する',
    '- 実際のシナリオをルールに沿って試す',
    '',
    '# 生きた文書に保つ',
    '- 測定・話し合い・更新: v1 → v2'
  ];
  var pbAt = finder(pbCode, 'collaboration-playbook');
  if (pbCode.filter(function (l) { return /^\d /.test(l); }).length !== PB_SEC.length) throw new Error('collaboration-playbook: sections');
  var PB_ALL = ['cc4-c-doc', 'cc4-c-side', 'cc4-c-moral'];
  /* n sections written; cur = highlighted section index (-1 none); use = sections used in the scenario */
  var pbDoc = function (a, n, cur, use, ver) {
    PB_SEC.forEach(function (s, k) {
      var id = 'cc4-c-s' + k;
      a.rm(id, 'cc4-off cc4-cur cc4-use');
      if (k >= n) a.add(id, 'cc4-off');
      if (k === cur) a.add(id, 'cc4-cur');
      if ((use || []).indexOf(k) >= 0) a.add(id, 'cc4-use');
    });
    a.text('cc4-c-ver', ver ? 'v2 · 見直し後に更新' : 'v1 · 下書き ' + n + ' / ' + PB_SEC.length);
  };
  var pbSide = function (a, t, html) { a.text('cc4-c-side', html); tone(a, 'cc4-c-side', t); };
  var pbStep = function (k, line, say, t, html) {
    return { line: line, say: say, run: function (a) {
      pbDoc(a, k + 1, k);
      pbSide(a, t, html);
      paint(a, PB_ALL, 'cc4-c-doc cc4-c-side');
      a.flash('cc4-c-s' + k);
    }, wait: 4400 };
  };
  S.push({
    level: 'pro', id: 'collaboration-playbook', title: 'チーム協働のプレイブック', pillar: 'チーム', file: 'playbook.md',
    tag: '善意を<b>書面の働き方の取り決め</b>に変えます。チャネル、時間帯、言語、意思決定、品質を決め、見直します。',
    code: pbCode.join('\n'),
    html: I('cc4-c-doc', 20, 14, '<div class="cc4-doch"><b>チームのプレイブック · 東京 × Pune</b><span id="cc4-c-ver"></span></div><div class="cc4-pbg">' +
        PB_SEC.map(function (s, k) {
          return '<div class="cc4-sec" id="cc4-c-s' + k + '"><b><i>' + (k + 1) + '</i>' + s[0] + '</b><span>' + s[1] + '</span></div>';
        }).join('') + '</div>', { w: 470, cls: 'cc4-doc hidden' }) +
      I('cc4-c-side', 510, 52, '', { w: 272, cls: 'card gray cc4-side hidden' }) +
      moral('cc4-c-moral', 'ルールを一緒に合意し、書き出し、学びに合わせて更新する'),
    steps: [
      { line: pbAt('# チームのプレイブック', '働き方の取り決め'), say: '2 か国にまたがると、善意だけでは足りません。<b>プレイブック</b>（働き方の取り決め）はチームの「当たり前」を書き出したもので、上から渡すのではなく一緒に作ります。', run: function (a) {
        pbDoc(a, 0, -1);
        pbSide(a, 'gray', '<div class="hd">なぜ書き出すのか？</div>' +
          li('それぞれの「普通」は相手からは見えない') +
          li('書かれたルールなら、第二言語でも、いつでも読める') +
          li('両拠点が参加する 1 回のワークショップで作る（60–90 分）') +
          li('短く: 1 ページ、8 セクション'));
        paint(a, PB_ALL, 'cc4-c-doc cc4-c-side');
      }, wait: 4400 },
      pbStep(0, pbAt('1 目的'), 'まず<b>目的と役割</b>から: 共有のゴール、誰が何を担当するか、誰が 2 拠点の橋渡しをするか。', 'blue',
        '<div class="hd">1 · 目的と役割</div>' + li('両拠点が言える共有のゴールを 1 つ') + li('モジュールやタスクごとに、名前のある担当者を 1 人') + li('ブリッジSE は背景の理解を助ける。担当者同士も直接話す')),
      pbStep(1, pbAt('2 チャネル'), '<b>どのチャネルを何に使うか</b>と、返信の速さを合意します。これが見えない不満の最大の原因です。', 'purple',
        '<div class="hd">2 · チャネルと返信時間</div>' + PB_RESP.map(function (r) {
          return li('<b>' + r[0] + '</b> · ' + r[1] + '<span class="cc4-rt">' + (r[2] ? '≤ ' + r[2] + ' ' + r[3] : 'まずアジェンダ') + '</span>');
        }).join('')),
      pbStep(2, pbAt('3 会議', '  stand-up'), '会議は<b>' + JI_WINH + '時間の共有時間帯</b>に入れます。スタンドアップは ' + hm(PB_STAND) + ' JST 開始で、Pune では ' + hm(PB_STAND - JI_OFF) + ' です。', 'green',
        '<div class="hd">3 · 会議と時間帯</div>' + li('共有時間帯 ' + hm(JI_WIN[0]) + '–' + hm(JI_WIN[1]) + ' JST') + li('スタンドアップ ' + hm(PB_STAND) + ' JST = ' + hm(PB_STAND - JI_OFF) + ' IST、15 分') +
        li('アジェンダは 24 時間前、議事録は当日中に') + li('時刻には必ずゾーンを書く: JST / IST')),
      pbStep(3, pbAt('4 言語'), '両拠点の多くの人にとって、英語は<b>第二言語</b>です。シンプルに話し、要点は書き残します。', 'amber',
        '<div class="hd">4 · 言語</div>' + li('短い文。慣用句やスラングは使わない') + li('プロジェクト用語の共有 JP/EN 用語集') + li('要点は口頭だけでなく、チャットやスライドにも') + li('「もう一度言ってもらえますか？」はいつでも歓迎')),
      pbStep(4, pbAt('5 意思決定'), '<b>誰が決めるか</b>と、ブロックされたタスクをいつエスカレーションするかを決めます。悪い知らせが早く届くようにするためです。', 'red',
        '<div class="hd">5 · 意思決定とエスカレーション</div>' + li('担当者が意見を聞いたうえで決める') +
        '<div class="cc4-lad"><span class="green">ブロック</span><span class="amber">&gt; 1 日 → チームリーダー</span><span class="red">&gt; 3 日 → 双方のマネージャー</span></div>' +
        li('早めのエスカレーションは義務であり、苦情ではない')),
      pbStep(5, pbAt('6 品質'), '<b>完成の定義</b>と、フィードバックの伝え方（個別に、具体的に、双方向で）を書きます。', 'green',
        '<div class="hd">6 · 品質とフィードバック</div>' + li('完成の定義もレビューチェックリストも 1 つに') + li('フィードバックは 1:1 で、具体的に、例を添えて') + li('東京 → Pune <b>と</b> Pune → 東京')),
      pbStep(6, pbAt('7 カレンダー'), '両国の<b>祝日</b>を 1 つの共有カレンダーに入れ、長期休暇の前にはバッファを計画します。', 'purple',
        '<div class="hd">7 · カレンダー</div>' + li('<b>日本</b>: ゴールデンウィーク、お盆、年末年始') + li('<b>インド</b>: ディワリ、ホーリー、地域の祝日') + li('長期休暇の直前にリリース日を置かない')),
      { line: pbAt('# 検証する', '- 実際のシナリオ'), say: 'ルールを試します: <b>金曜 ' + hm(PB_BUG) + ' JST</b> にバグが報告されます（Pune では' + hm(PB_BUG - JI_OFF) + ' です）。次に何をするかはプレイブックに書いてあり、誰も推測する必要はありません。', run: function (a) {
        pbDoc(a, PB_SEC.length - 1, -1, [1, 4, 5]);
        pbSide(a, 'blue', '<div class="hd">シナリオ · 金曜日</div>' + PB_SCN.map(function (s) {
          return '<div class="cc4-scn2"><b>' + hm(s[0]) + ' JST</b><span>' + s[1] + ' <em>§' + s[2] + '</em></span></div>';
        }).join(''));
        paint(a, PB_ALL, 'cc4-c-doc cc4-c-side');
      }, wait: 4800 },
      { line: pbAt('8 見直し', '# 生きた文書に保つ', '- 測定'), say: '4 週間後に短い<b>ヘルスチェック</b>を行うと、5 点満点の平均が ' + PB_AVG[0].toFixed(1) + ' から ' + PB_AVG[1].toFixed(1) + ' に上がりました。最も低い点数を話し合い、プレイブックを更新します。', run: function (a) {
        pbDoc(a, PB_SEC.length, PB_SEC.length - 1, null, true);
        pbSide(a, 'green', '<div class="hd">ヘルスチェック · 1–5</div><div class="cc4-hc"><span></span><small>0 週目</small><small>4 週目</small>' +
          PB_HC.map(function (r) {
            return '<b>' + r[0] + '</b><span class="cc4-hcb"><i class="gray" style="width:' + (r[1] * 2) + '%"></i><em>' + (r[1] / 10).toFixed(1) + '</em></span>' +
              '<span class="cc4-hcb"><i class="green" style="width:' + (r[2] * 2) + '%"></i><em>' + (r[2] / 10).toFixed(1) + '</em></span>';
          }).join('') + '<b>平均</b><span class="cc4-hcb"><em>' + PB_AVG[0].toFixed(1) + '</em></span><span class="cc4-hcb"><em>' + PB_AVG[1].toFixed(1) + '</em></span></div>');
        paint(a, PB_ALL, 'cc4-c-doc cc4-c-side cc4-c-moral');
      }, wait: 4800 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'japan-india-teams': {
      facts: [
        ['時差', 'インド（IST、UTC+5:30）は日本（JST、UTC+9）より 3 時間 30 分遅れています。どちらの国も夏時間を採用していないため、時差は一年中変わりません'],
        ['共有時間帯', '通常の勤務時間が重なるのは約 4–5 時間で、日本の午後とインドの午前にあたる'],
        ['報連相 ho-ren-so', '報告・連絡・相談。多くの日本のマネージャーはこまめな報告と、悪い知らせを早く聞くことを期待する'],
        ['ブリッジSE', '日本のオフショア案件でよくある役割。クライアントとオフショアチームの間で、言語・仕様・仕事の進め方を橋渡しするエンジニア'],
        ['Q&A シート（QA表）', '仕様に関する質問に番号を付け、日付・回答・状況とともに管理する共有リスト。多くの日本のクライアントが求める']
      ],
      pitfalls: [
        'すべての「はい」を約束と受け取ること。あるいは工数を確認する前に「はい」と言うこと。',
        '「東京なら誰でも知っている」背景に頼った仕様。',
        '問題を黙って直し、期限になって初めて報告すること。',
        'チャットで質問して埋もれること。回答に何日もかかること。',
        'これらのパターンを個人についての事実として扱うこと。必ず本人に確かめましょう。'
      ],
      uses: [
        '日本のクライアントとインドのベンダーによるオフショア開発契約のキックオフ。',
        'インドのエンジニアが日本のチームに加わるとき、または日本のマネージャーがインドのチームを率いるとき。',
        'プロジェクトの最初の週に、日報と QA表を用意するとき。'
      ],
      interview: [
        { q: '日本のクライアントから、その機能が金曜日までに準備できるか聞かれました。確信がありません。何と答えますか？', a: '「チームと工数を確認します。本日 15:00 JST までにお返事します。」と答え、時間どおりに、守れる日付を返信します。金曜日が無理なら選択肢を示します。' },
        { q: '日本の PM として、インドのチームが期待どおりの成果を出せるよう、どう支援しますか？', a: '背景と理由を書き出し、「完成」の例を示し、質問には 1 日以内に答え、良い点も含めて明確なフィードバックを伝え、ビデオ通話や訪問で個人的な関係を築きます。' }
      ]
    },

    'multicultural-leadership': {
      facts: [
        ['カルチャーマップ（The Culture Map）', 'Erin Meyer の 8 つの尺度: コミュニケーション、評価、説得、リード、決断、信頼、見解の相違、スケジューリング'],
        ['相対的な位置', '重要なのは絶対的な点数ではなく、互いと比べてどこに位置するか'],
        ['アップグレーダー / ダウングレーダー', '「絶対に」「少し」などの言葉は批判を強めたり和らげたりする。文化が違えば受け取り方も違う'],
        ['2 種類の信頼', 'タスクベース（確実な仕事から）と関係ベース（相手を知ることから）'],
        ['明示的な規範', '多様なチームは、明確な仕事の進め方を共有していれば同質なチームを上回ることが多い。共有していなければ下回ることが多い']
      ],
      pitfalls: [
        '自分がされたいやり方で、全員をリードすること。',
        '国籍から個人のスタイルを決めつけること。',
        '話の速い人に会議を支配させ、それを「自由討論」と呼ぶこと。',
        '不便な会議時間をいつも同じ人に押しつけること。',
        '意思決定の方法を、何も言わずに変えること。'
      ],
      uses: [
        '複数の国にまたがるチームを率いる最初の 1 か月。',
        'チームワークショップでの、カルチャーマップの尺度を使ったチームアンケートと話し合い。',
        '事前資料、順番の発言、書いた意見を取り入れた週次会議の再設計。'
      ],
      interview: [
        { q: 'あるメンバーはとても率直なフィードバックをし、別のメンバーはそれを傷つくと感じています。どうしますか？', a: 'それぞれと 1:1 で話します。誰も責めずにスタイルの違いを説明します。チームの規範を合意し（例: 批判は個別に、例と提案を添えて）、率直な人には事実はそのままに、包み方を調整するよう頼みます。' },
        { q: '静かなメンバーの声を確実に聞くにはどうしますか？', a: '事前資料を送り、順番に発言してもらい、チャットや文書での意見も受け付け、名前を呼んで意見を求め、1:1 でフォローします。' }
      ]
    },

    'collaboration-playbook': {
      facts: [
        ['働き方の取り決め', 'チームチャーター、チームプレイブックとも呼ばれる。チームが一緒に働くための明示的なルール'],
        ['一緒に作る', '人は自分が書くのに関わったルールに従う。両拠点がワークショップに参加すべき'],
        ['主なセクション', '目的と役割、チャネルと返信時間、会議と時間帯、言語、意思決定とエスカレーション、品質とフィードバック、カレンダー、見直し'],
        ['ヘルスチェック', '短く定期的なアンケート（例: 1–5 の点数）。取り決めのどこを改善すべきかがわかる'],
        ['生きた文書', 'バージョン管理し、数週間ごとに見直す。新メンバーは最初の週に読む']
      ],
      pitfalls: [
        '一方がプレイブックを書いて、もう一方に送ること。',
        '誰も読まない 20 ページの文書。1 ページに収めること。',
        '数字のないルール: 「共有時間帯内に 2 時間以内に返信」ではなく「すぐ返信」。',
        '一度書いたきり見直さないこと。',
        'タイムゾーンのない時刻。'
      ],
      uses: [
        '新しいオフショアまたはニアショアのプロジェクトのキックオフ。',
        '同じ誤解（遅い回答、突然の遅延）を繰り返しているチーム。',
        '新メンバーのオンボーディング: プレイブックが最初に読む資料。'
      ],
      interview: [
        { q: '2 か国にまたがるチームの働き方の取り決めには、何を入れますか？', a: '目的と役割、返信時間付きのチャネル、共有の会議時間帯と両方のゾーンでの時刻、言語のルール、意思決定の方法とエスカレーションのタイミング、完成の定義とフィードバックの規範、共有の祝日カレンダー、見直しの周期です。' },
        { q: 'プレイブックが機能しているかどうか、どうやってわかりますか？', a: '実際のシナリオで試し、数週間ごとに短いヘルスチェックを行い、一番低い点数を一緒に見て、プレイブックを更新します。' }
      ]
    }
  });
})();
