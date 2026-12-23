/* Japanese for IT Work track — Foundations (level 'core'): core IT vocabulary, reading a spec (仕様書),
 * status updates (進捗報告).
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); each step highlights the
 * note line(s) it illustrates (0-indexed, looked up by text with `at`, which throws if a line is missing).
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest), so a
 * deep link or fast-forward lands on the same picture as live playback.
 * Japanese is always shown with a reading (Hepburn romaji with macrons) and an English meaning.
 * All sentences, specs and reports are original; every person, company and project is fictional
 * (vendor: Ruri Dev ルリ開発, client: Kotori Transport コトリ運輸, project: a delivery booking system).
 * This track teaches IT work vocabulary and documents; keigo, email and phone manners live in Business
 * Japanese, and the SI phases (要件定義 → 検収) in Methodologies › The Japanese SI Process.
 * CSS: core.css (every class and id prefixed jit-a-). */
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
        if (hit < 0) throw new Error('japanese-it ' + name + ': note line not found: ' + arguments[k]);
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
  /* highlight rows pre0..pre(n-1): indexes in `on` get jit-a-on; the rest get jit-a-off when dim is set */
  var lit = function (a, pre, n, on, dim) {
    for (var k = 0; k < n; k++) {
      a.rm(pre + k, 'jit-a-on jit-a-off');
      if (on.indexOf(k) !== -1) a.add(pre + k, 'jit-a-on');
      else if (dim) a.add(pre + k, 'jit-a-off');
    }
  };
  /* a key phrase: Japanese, reading, English */
  var jp = function (j, r, e) {
    return '<span class="jit-a-jp">' + j + '</span>' + (r ? '<span class="jit-a-ro">' + r + '</span>' : '') + (e ? '<span class="jit-a-en">' + e + '</span>' : '');
  };
  var li = function (j, r, e) { return '<div class="jit-a-li">' + jp(j, r, e) + '</div>'; };
  var strip = function (id) { return I(id, 110, 14, '', { w: 580, cls: 'jit-a-strip purple hidden' }); };
  var tag = function (id, x, y, w, cls) { return I(id, x, y, '', { w: w, cls: 'jit-a-tag ' + (cls || 'gray') + ' hidden' }); };

  /* ---- a person: head, body, eyes, mouth (ok / happy / worried), optional tie ---- */
  var FIG = '<svg class="jit-a-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="jit-a-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<path class="jit-a-tie" d="M32 40 L28.5 46 L32 58 L35.5 46 Z"/>' +
    '<circle class="jit-a-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="jit-a-eye" cx="27" cy="18.5" r="1.8"/><circle class="jit-a-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="jit-a-mo jit-a-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="jit-a-mo jit-a-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="jit-a-mo jit-a-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b>' + name + '</b><small>' + (role || '') + '</small>', { w: 64, cls: 'jit-a-fig ' + (cls || 'gray') + ' hidden' });
  };
  var mood = function (a, id, m) { a.rm(id, 'jit-a-hap jit-a-sad'); if (m) a.add(id, 'jit-a-' + m); };

  var S = [];

  /* ======================= 1. Core IT vocabulary ======================= */
  /* four word families: key, heading, tone, words [Japanese, reading, English] */
  var VG = [
    { h: 'Work verbs · noun + する', t: 'blue', w: [
      ['実装', 'jissō', 'implement, build'], ['修正', 'shūsei', 'fix, change'], ['対応', 'taiō', 'handle, deal with'],
      ['確認', 'kakunin', 'check, confirm'], ['反映', 'han’ei', 'apply (to an env)']] },
    { h: 'Environments', t: 'green', w: [
      ['本番環境', 'honban kankyō', 'production'], ['検証環境', 'kenshō kankyō', 'staging, test env'], ['開発環境', 'kaihatsu kankyō', 'development env'],
      ['本番反映', 'honban han’ei', 'release to production'], ['切り戻し', 'kirimodoshi', 'roll back']] },
    { h: 'Problems', t: 'red', w: [
      ['不具合', 'fuguai', 'defect, bug'], ['障害', 'shōgai', 'outage, failure'], ['原因', 'gen’in', 'cause'],
      ['切り分け', 'kiriwake', 'isolating the cause'], ['影響範囲', 'eikyō han’i', 'scope of impact']] },
    { h: 'Status', t: 'amber', w: [
      ['未着手', 'michakushu', 'not started'], ['対応中', 'taiōchū', 'in progress'], ['完了', 'kanryō', 'done'],
      ['保留', 'horyū', 'on hold'], ['〜済み', '-zumi', 'already …ed']] }
  ];
  if (VG.length !== 4 || VG.some(function (g) { return g.w.length !== 5; })) throw new Error('it-vocabulary: word data');
  /* katakana: [word, reading, meaning, twist?] */
  var VK = [
    ['デプロイ', 'depuroi', 'deploy', 0], ['マージ', 'māji', 'merge', 0], ['プルリク', 'pururiku', 'pull request (short for プルリクエスト)', 0], ['ログ', 'rogu', 'log', 0],
    ['エビデンス', 'ebidensu', 'proof a test passed: screenshots, logs', 1], ['マスタ', 'masuta', 'master data (a reference table)', 1],
    ['ベンダー', 'bendā', 'the contracted development company', 1], ['リスケ', 'risuke', 'reschedule (short for リスケジュール)', 1]
  ];
  if (VK.filter(function (k) { return k[3]; }).length !== 4) throw new Error('it-vocabulary: katakana data');
  /* the chat message, as pieces; a piece with a gloss index is highlighted */
  var VC = [['検証環境', 0], ['への', -1], ['反映', 1], ['が', -1], ['完了', 2], ['しました。', -1], ['動作確認', 3], ['をお願いします。', -1],
    ['不具合', 4], ['があれば、', -1], ['エビデンス', 5], ['を付けて', -1], ['起票', 6], ['してください。', -1]];
  var VCG = [['検証環境', 'kenshō kankyō', 'staging'], ['反映', 'han’ei', 'apply'], ['完了', 'kanryō', 'done'], ['動作確認', 'dōsa kakunin', 'check it works'],
    ['不具合', 'fuguai', 'defect'], ['エビデンス', 'ebidensu', 'proof'], ['起票', 'kihyō', 'file a ticket']];
  if (VC.filter(function (p) { return p[1] >= 0; }).length !== VCG.length) throw new Error('it-vocabulary: chat data');
  /* the ticket board: [id, Japanese title, English, status index into the Status family 0..3] */
  var VT = [['T-101', 'ログイン画面', 'roguin gamen · login screen', 2], ['T-102', '予約一覧', 'yoyaku ichiran · booking list', 1], ['T-103', 'CSV出力', 'CSV shutsuryoku · CSV export', 0],
    ['T-104', 'メール通知', 'mēru tsūchi · email notice', 3], ['T-105', '予約キャンセル', 'yoyaku kyanseru · cancel booking', 1], ['T-106', 'パスワード再設定', 'pasuwādo saisettei · password reset', 2]];
  var VT_N = [0, 1, 2, 3].map(function (s) { return VT.filter(function (t) { return t[3] === s; }).length; });
  if (VT_N.join() !== '1,2,2,1') throw new Error('it-vocabulary: board counts');
  /* patterns: [label, noun, suffix, result, reading, English] */
  var VP = [
    ['noun + する', '修正', 'する', '修正する', 'shūsei suru', 'to fix'],
    ['noun + 中', '確認', '中', '確認中', 'kakunin-chū', 'being checked now'],
    ['noun + 済み', '確認', '済み', '確認済み', 'kakunin-zumi', 'already checked']
  ];

  var vbCode = ['# IT用語 IT yōgo · words you hear every day', '- Learn them in families, not one by one', ''];
  VG.forEach(function (g) {
    vbCode.push('# ' + g.h);
    g.w.forEach(function (w) { vbCode.push(w[0] + ' ' + w[1] + ' · ' + w[2]); });
    vbCode.push('');
  });
  vbCode = vbCode.concat([
    '# Katakana · mostly what you expect',
    'デプロイ・マージ・プルリク・ログ',
    '# Katakana with a Japan-IT twist',
    'エビデンス · proof a test passed',
    'マスタ · master data table',
    'ベンダー · the contracted dev company',
    'リスケ · reschedule',
    '',
    '# Two more you will see daily',
    '動作確認 dōsa kakunin · check it works',
    '起票 kihyō · file a ticket',
    '',
    '# Patterns',
    '〜中 -chū · in progress: 確認中',
    '〜済み -zumi · done: 修正済み, 確認済み'
  ]);
  var vbAt = finder(vbCode, 'it-vocabulary');
  var vgLines = function (g) { return [vbAt('# ' + VG[g].h)].concat(VG[g].w.map(function (w) { return vbAt(w[0] + ' ' + w[1]); })); };

  var VB_ALL = ['jit-a-v1-st', 'jit-a-v1-g0', 'jit-a-v1-g1', 'jit-a-v1-g2', 'jit-a-v1-g3', 'jit-a-v1-kt', 'jit-a-v1-ch', 'jit-a-v1-gl',
    'jit-a-v1-bd', 'jit-a-v1-pt', 'jit-a-v1-tg', 'jit-a-v1-moral'];
  var VB_G = 'jit-a-v1-st jit-a-v1-g0 jit-a-v1-g1 jit-a-v1-g2 jit-a-v1-g3';
  /* families: `upTo` = last family whose words are shown; `now` = the family in focus */
  var vbFam = function (a, upTo, now) {
    VG.forEach(function (g, k) {
      a.rm('jit-a-v1-g' + k, 'jit-a-now jit-a-dim');
      if (now >= 0) a.add('jit-a-v1-g' + k, k === now ? 'jit-a-now' : 'jit-a-dim');
      lit(a, 'jit-a-v1-w' + k + '-', 5, k <= upTo ? [0, 1, 2, 3, 4] : [], true);
    });
  };
  var vbFamStep = function (k, say) {
    return { line: vgLines(k), say: say, run: function (a) {
      var g = VG[k];
      a.text('jit-a-v1-st', jp(g.w[0][0] + '・' + g.w[1][0] + '・' + g.w[2][0], g.w[0][1] + ' · ' + g.w[1][1] + ' · ' + g.w[2][1], g.h));
      vbFam(a, k, k);
      paint(a, VB_ALL, VB_G);
      VG[k].w.forEach(function (w, j) { a.later(200 + j * 220, function () { a.flash('jit-a-v1-w' + k + '-' + j); }); });
    }, wait: 4200 };
  };
  var vbChat = function (a, on) {
    VC.forEach(function (p, k) { if (p[1] >= 0) { a.rm('jit-a-v1-p' + k, 'jit-a-on'); if (on) a.add('jit-a-v1-p' + k, 'jit-a-on'); } });
  };

  S.push({
    level: 'core', id: 'it-vocabulary', title: 'Core IT Vocabulary', pillar: 'Vocabulary', file: 'it-vocabulary.md',
    tag: 'The <b>20 words</b> a Japanese dev team uses every day, in four families — plus katakana that means something different at work.',
    code: vbCode.join('\n'),
    html: strip('jit-a-v1-st') +
      VG.map(function (g, k) {
        return I('jit-a-v1-g' + k, k % 2 ? 405 : 20, k < 2 ? 66 : 232, '<div class="hd">' + g.h + '</div>' + g.w.map(function (w, j) {
          return '<div class="jit-a-w" id="jit-a-v1-w' + k + '-' + j + '"><span class="jit-a-jp">' + w[0] + '</span><span class="jit-a-ro">' + w[1] + '</span><span class="jit-a-en">' + w[2] + '</span></div>';
        }).join(''), { w: 375, cls: 'card jit-a-fam ' + g.t + ' hidden' });
      }).join('') +
      I('jit-a-v1-kt', 20, 66, '<div class="jit-a-kt"><div><div class="hd">mostly what you expect</div>' +
        VK.filter(function (k) { return !k[3]; }).map(function (k) { return '<div class="jit-a-w">' + jp(k[0], k[1]) + '<span class="jit-a-en">' + k[2] + '</span></div>'; }).join('') +
        '</div><div class="jit-a-tw"><div class="hd">a Japan-IT twist ⚠</div>' +
        VK.filter(function (k) { return k[3]; }).map(function (k) { return '<div class="jit-a-w">' + jp(k[0], k[1]) + '<span class="jit-a-en">' + k[2] + '</span></div>'; }).join('') +
        '</div></div>' + li('テスト結果のエビデンスを添付してください。', 'tesuto kekka no ebidensu o tenpu shite kudasai', '“Please attach the proof (screenshots, logs) of your test results.”'),
        { w: 760, cls: 'card purple hidden' }) +
      I('jit-a-v1-ch', 20, 66, '<div class="jit-a-chh"><i>田</i><b>田中 Tanaka</b><small>PM · Ruri Dev · #kotori-booking</small></div>' +
        '<div class="jit-a-msg">' + VC.map(function (p, k) { return '<span' + (p[1] >= 0 ? ' id="jit-a-v1-p' + k + '" class="jit-a-hw"' : '') + '>' + p[0] + '</span>'; }).join('') + '</div>' +
        '<div class="jit-a-ro jit-a-blk">kenshō kankyō e no han’ei ga kanryō shimashita. dōsa kakunin o onegai shimasu. fuguai ga areba, ebidensu o tsukete kihyō shite kudasai.</div>' +
        '<div class="jit-a-en">“The changes are now on staging. Please check that it works. If you find a defect, file a ticket with proof.”</div>',
        { w: 760, cls: 'card blue hidden' }) +
      I('jit-a-v1-gl', 20, 266, '<div class="jit-a-gl">' + VCG.map(function (g) {
        return '<div><span class="jit-a-jp">' + g[0] + '</span><span class="jit-a-ro">' + g[1] + '</span><span class="jit-a-en">' + g[2] + '</span></div>';
      }).join('') + '</div>', { w: 760, cls: 'hidden' }) +
      I('jit-a-v1-bd', 20, 66, '<div class="jit-a-board">' + VG[3].w.slice(0, 4).map(function (s, k) {
        return '<div class="jit-a-col" id="jit-a-v1-c' + k + '"><div class="jit-a-colh">' + jp(s[0], s[1]) + '<em>' + VT_N[k] + '</em><span class="jit-a-en">' + s[2] + '</span></div>' +
          VT.filter(function (t) { return t[3] === k; }).map(function (t) { return '<div class="jit-a-tk"><b>' + t[0] + '</b> ' + t[1] + '<small>' + t[2] + '</small></div>'; }).join('') + '</div>';
      }).join('') + '</div>', { w: 760, cls: 'hidden' }) +
      I('jit-a-v1-pt', 20, 76, '<div class="hd">three patterns cover most status talk</div>' + VP.map(function (p, k) {
        return '<div class="jit-a-fx" id="jit-a-v1-x' + k + '"><span class="jit-a-lb">' + p[0] + '</span><span class="jit-a-pc">' + p[1] + '</span><span class="jit-a-op">+</span>' +
          '<span class="jit-a-pc">' + p[2] + '</span><span class="jit-a-op">→</span><span class="jit-a-pc jit-a-res">' + p[3] + '</span>' +
          '<span class="jit-a-fxe"><span class="jit-a-ro">' + p[4] + '</span><span class="jit-a-en">' + p[5] + '</span></span></div>';
      }).join('') + li('不具合No.12は修正済みで、今は確認中です。', 'fuguai nanbā jūni wa shūsei-zumi de, ima wa kakunin-chū desu', '“Defect No. 12 is fixed and is being checked now.”'),
        { w: 760, cls: 'card blue hidden' }) +
      tag('jit-a-v1-tg', 200, 330, 400, 'amber') +
      moral('jit-a-v1-moral', 'Learn IT words in families — and read the status suffixes 〜中 and 〜済み'),
    steps: [
      { line: vbAt('# IT用語', '- Learn them in families'), say: 'A Japanese dev team’s chat is full of the same <b>20 words</b>. They fall into <b>four families</b>: work verbs, environments, problems and status.', run: function (a) {
        a.text('jit-a-v1-st', jp('IT用語', 'IT yōgo', 'IT vocabulary at work'));
        vbFam(a, -1, -1);
        paint(a, VB_ALL, VB_G);
      }, wait: 3600 },
      vbFamStep(0, '<b>Work verbs</b> are kanji nouns that take <b>する</b>: 実装する (implement), 修正する (fix). <b>反映</b> means putting changes onto an environment.'),
      vbFamStep(1, 'Every team has at least three <b>environments</b>. <b>本番</b> (honban) is production — the word also means “the real performance”.'),
      vbFamStep(2, '<b>不具合</b> is one defect; <b>障害</b> is a failure users feel. <b>切り分け</b> is narrowing down where the cause is.'),
      vbFamStep(3, '<b>Status</b> words fill every ticket and report. <b>〜済み</b> (zumi) after a noun means “already done”.'),
      { line: vbAt('# Katakana · mostly', 'デプロイ・マージ', '# Katakana with a Japan-IT twist', 'エビデンス', 'マスタ', 'ベンダー', 'リスケ'), say: 'Most katakana is easy for English speakers. But <b>エビデンス</b> means test proof, and <b>リスケ</b> is a shortened “reschedule”.', run: function (a) {
        a.text('jit-a-v1-st', jp('カタカナ語', 'katakana-go', 'loanwords — some with a twist'));
        paint(a, VB_ALL, 'jit-a-v1-st jit-a-v1-kt');
      }, wait: 4400 },
      { line: vbAt('# Two more', '動作確認', '起票', '検証環境 kenshō', '反映 han', '完了 kanryō'), say: 'Now read a real-looking message. Seven of the words are from this lesson: <b>反映</b>, <b>動作確認</b>, <b>起票</b>…', run: function (a) {
        a.text('jit-a-v1-st', jp('チャットを読む', 'chatto o yomu', 'reading a team message'));
        vbChat(a, false);
        paint(a, VB_ALL, 'jit-a-v1-st jit-a-v1-ch jit-a-v1-gl');
        a.later(500, function () { vbChat(a, true); });
      }, wait: 4600 },
      { line: vbAt('# Status', '未着手', '対応中', '完了 kanryō', '保留'), say: 'On the ticket board the status words become columns. Here: <b>' + VT_N[1] + '</b> tickets 対応中, <b>' + VT_N[2] + '</b> 完了, ' + VT_N[0] + ' 未着手 and ' + VT_N[3] + ' 保留.', run: function (a) {
        a.text('jit-a-v1-st', jp('チケットボード', 'chiketto bōdo', 'the ticket board · ' + VT.length + ' tickets'));
        a.text('jit-a-v1-tg', '保留 horyū = paused on purpose, waiting for an answer');
        paint(a, VB_ALL, 'jit-a-v1-st jit-a-v1-bd jit-a-v1-tg');
        a.flash('jit-a-v1-c1');
      }, wait: 4200 },
      { line: vbAt('# Patterns', '〜中 -chū', '〜済み -zumi'), say: 'Three patterns turn any work noun into a status: <b>する</b> (do it), <b>〜中</b> (doing it), <b>〜済み</b> (done).', run: function (a) {
        a.text('jit-a-v1-st', jp('修正中 → 修正済み', 'shūsei-chū → shūsei-zumi', 'being fixed → fixed'));
        paint(a, VB_ALL, 'jit-a-v1-st jit-a-v1-pt jit-a-v1-moral');
        lit(a, 'jit-a-v1-x', 3, [], false);
        a.later(400, function () { a.add('jit-a-v1-x0', 'jit-a-on'); });
        a.later(1100, function () { a.add('jit-a-v1-x1', 'jit-a-on'); });
        a.later(1800, function () { a.add('jit-a-v1-x2', 'jit-a-on'); });
      }, wait: 4400 }
    ]
  });

  /* ======================= 2. Reading a spec (仕様書) ======================= */
  var spCode = [
    '# 仕様書 shiyōsho · a specification',
    '版数 hansū · version (read the latest)',
    '改訂履歴 kaitei rireki · revision history',
    '',
    '# Usual sections',
    '概要 gaiyō · overview',
    '前提条件 zentei jōken · preconditions',
    '画面項目定義 gamen kōmoku teigi · screen items',
    '入力チェック nyūryoku chekku · validation',
    'エラーメッセージ · error messages',
    '対象外 taishōgai · out of scope',
    '',
    '# The item table',
    '項目名 kōmokumei · field name',
    '必須 hissu · required / 任意 nin’i · optional',
    '型 kata · type · 桁数 ketasū · length',
    '備考 bikō · remarks (read them!)',
    '全角 zenkaku · full-width: ＡＢＣ１２３',
    '半角 hankaku · half-width: ABC123',
    '',
    '# Boundaries · the classic trap',
    '以上 ijō · ≥ (includes the number)',
    '以下 ika · ≤ (includes)',
    '未満 miman · < (does NOT include)',
    '超 chō · > (does NOT include)',
    '以内 inai · within (includes)',
    '',
    '# Spec sentence endings',
    '〜とする to suru · “shall be”',
    '〜こと koto · “must” (a requirement)',
    '〜場合 baai · “if / in the case of”',
    '〜を除く・除き o nozoku · “excluding”',
    '',
    '# Flags to question',
    '未定 mitei · not decided (TBD)',
    '要確認 yō kakunin · needs checking',
    '別紙参照 besshi sanshō · see attached'
  ];
  var spAt = finder(spCode, 'reading-specs');
  /* revision history: [version, date, change, English] */
  var SP_H = [['1.0', '2026/10/05', '初版', 'first edition'], ['1.1', '2026/10/19', '郵便番号チェックを追加', 'postcode check added'], ['1.2', '2026/11/02', '備考の桁数を変更', 'remarks length changed']];
  /* sections: [Japanese, reading, English] */
  var SP_S = [['1. 概要', 'gaiyō', 'overview'], ['2. 前提条件', 'zentei jōken', 'preconditions'], ['3. 画面項目定義', 'gamen kōmoku teigi', 'screen items'],
    ['4. 入力チェック', 'nyūryoku chekku', 'validation'], ['5. エラーメッセージ一覧', 'erā messēji ichiran', 'error messages'], ['6. 対象外', 'taishōgai', 'out of scope']];
  /* item table: [field, reading, English, required 1/0, type, length, remarks, remarks English] */
  var SP_T = [
    ['氏名', 'shimei', 'name', 1, '全角', '20', '—', ''],
    ['郵便番号', 'yūbin bangō', 'postcode', 1, '半角数字', '7', 'ハイフンなし', 'no hyphen'],
    ['電話番号', 'denwa bangō', 'phone', 1, '半角数字', '10〜11', 'ハイフンなし', 'no hyphen'],
    ['お届け希望日', 'otodoke kibōbi', 'delivery date', 1, '日付', '—', '翌日以降', 'tomorrow or later'],
    ['備考', 'bikō', 'remarks', 0, '全角', '200', '要確認', 'needs checking']
  ];
  var SP_REQ = SP_T.filter(function (r) { return r[3]; }).length;
  if (SP_T.length !== 5 || SP_REQ !== 4 || SP_H.length !== 3) throw new Error('reading-specs: table data');
  /* boundary rule: パスワードは8文字以上、20文字未満 -> valid lengths */
  var SP_MIN = 8, SP_MAX = 20, SP_FROM = 6, SP_TO = 21;
  var spOk = function (n) { return n >= SP_MIN && n < SP_MAX; };
  var SP_CELLS = []; for (var n = SP_FROM; n <= SP_TO; n++) SP_CELLS.push(n);
  var SP_VALID = SP_CELLS.filter(spOk).length;
  if (SP_VALID !== 12 || spOk(20) || !spOk(8) || !spOk(19)) throw new Error('reading-specs: boundary maths');
  /* boundary words: [word, reading, symbol, includes?, example] */
  var SP_B = [['以上', 'ijō', '≥', 1, '8文字以上 → 8, 9, 10 …'], ['以下', 'ika', '≤', 1, '20文字以下 → … 19, 20'],
    ['未満', 'miman', '<', 0, '20文字未満 → … 18, 19'], ['超', 'chō', '>', 0, '8文字超 → 9, 10 …'], ['以内', 'inai', '≤', 1, '30日以内 → up to day 30']];
  /* spec sentences: [pattern, Japanese, reading, English] */
  var SP_E = [
    ['〜とする', 'お届け希望日の初期値は翌日とする。', 'otodoke kibōbi no shokichi wa yokujitsu to suru', '“The default delivery date shall be tomorrow.”'],
    ['〜こと', '郵便番号は半角数字7桁のみ受け付けること。', 'yūbin bangō wa hankaku sūji nana-keta nomi uketsukeru koto', '“The postcode must accept only 7 half-width digits.”'],
    ['〜を除き', '年末年始（12/30〜1/3）を除き、毎日配送可能とする。', 'nenmatsu nenshi o nozoki, mainichi haisō kanō to suru', '“Delivery is possible every day, except the New Year break (12/30–1/3).”']
  ];
  var SP_ALL = ['jit-a-s2-st', 'jit-a-s2-doc', 'jit-a-s2-sd', 'jit-a-s2-tb', 'jit-a-s2-zh', 'jit-a-s2-nl', 'jit-a-s2-bw', 'jit-a-s2-ex',
    'jit-a-s2-if', 'jit-a-s2-lg', 'jit-a-s2-ar', 'jit-a-s2-moral'];
  var spSide = function (a, hd, body, t) {
    a.text('jit-a-s2-sd', '<div class="hd">' + hd + '</div>' + body);
    tone(a, 'jit-a-s2-sd', t || 'blue');
  };
  /* doc highlight: which history rows / section rows are lit, and whether flags show */
  var spDoc = function (a, hist, secs, flags) {
    lit(a, 'jit-a-s2-h', SP_H.length, hist, hist.length > 0);
    lit(a, 'jit-a-s2-s', SP_S.length, secs, secs.length > 0);
    if (flags) a.add('jit-a-s2-doc', 'jit-a-flags'); else a.rm('jit-a-s2-doc', 'jit-a-flags');
  };
  var spTb = function (a, cols) {
    ['c0', 'c1', 'c2', 'c3', 'c4'].forEach(function (c, k) {
      a.rm('jit-a-s2-tb', 'jit-a-' + c);
      if (cols.indexOf(k) !== -1) a.add('jit-a-s2-tb', 'jit-a-' + c);
    });
  };

  S.push({
    level: 'core', id: 'reading-specs', title: 'Reading a Spec (仕様書)', pillar: 'Specs', file: 'reading-specs.md',
    tag: 'Find your way round a Japanese <b>仕様書</b>: version history, the item table, <b>全角/半角</b>, and the 以上 / 未満 boundary trap.',
    code: spCode.join('\n'),
    html: strip('jit-a-s2-st') +
      I('jit-a-s2-doc', 20, 62, '<div class="jit-a-doch"><b>予約入力画面 仕様書</b><small>配送予約システム · コトリ運輸様 · 版数 1.2</small></div>' +
        '<div class="jit-a-lab">改訂履歴 kaitei rireki</div>' +
        SP_H.map(function (h, k) { return '<div class="jit-a-hr" id="jit-a-s2-h' + k + '"><b>' + h[0] + '</b><i>' + h[1] + '</i><span>' + h[2] + '</span><small>' + h[3] + '</small></div>'; }).join('') +
        '<div class="jit-a-lab">目次 mokuji · contents</div>' +
        SP_S.map(function (s, k) { return '<div class="jit-a-sr" id="jit-a-s2-s' + k + '"><b>' + s[0] + '</b><span class="jit-a-ro">' + s[1] + '</span><small>' + s[2] + '</small>' +
          (k === 4 ? '<em class="jit-a-flag">別紙参照</em>' : k === 5 ? '<em class="jit-a-flag">未定</em>' : k === 2 ? '<em class="jit-a-flag">要確認</em>' : '') + '</div>'; }).join(''),
        { w: 460, cls: 'card gray hidden' }) +
      I('jit-a-s2-sd', 500, 62, '', { w: 280, cls: 'card blue jit-a-side hidden' }) +
      I('jit-a-s2-tb', 20, 62, '<div class="hd">3. 画面項目定義 gamen kōmoku teigi · screen items</div><div class="jit-a-tbl jit-a-s2-tbl">' +
        '<div class="jit-a-th">No</div><div class="jit-a-th jit-a-k0">項目名 · field</div><div class="jit-a-th jit-a-k1">必須</div><div class="jit-a-th jit-a-k2">型 · type</div><div class="jit-a-th jit-a-k3">桁数</div><div class="jit-a-th jit-a-k4">備考 · remarks</div>' +
        SP_T.map(function (r, k) {
          return '<div class="jit-a-no">' + (k + 1) + '</div><div class="jit-a-k0"><b>' + r[0] + '</b><small>' + r[1] + ' · ' + r[2] + '</small></div>' +
            '<div class="jit-a-k1 jit-a-mk">' + (r[3] ? '〇' : '—') + '</div><div class="jit-a-k2">' + r[4] + '</div><div class="jit-a-k3">' + r[5] + '</div>' +
            '<div class="jit-a-k4">' + r[6] + (r[7] ? '<small>' + r[7] + '</small>' : '') + '</div>';
        }).join('') + '</div>', { w: 760, cls: 'card gray hidden' }) +
      I('jit-a-s2-zh', 20, 346, '<div class="jit-a-zh"><div class="jit-a-no2"><b>１２３４５６７</b><span>全角 zenkaku</span><em>✗ rejected</em></div>' +
        '<div class="jit-a-yes2"><b>1234567</b><span>半角 hankaku</span><em>✓ accepted</em></div></div>', { w: 760, cls: 'hidden' }) +
      I('jit-a-s2-nl', 20, 62, '<div class="hd">パスワードは' + SP_MIN + '文字以上、' + SP_MAX + '文字未満とすること。</div>' +
        '<div class="jit-a-ro jit-a-blk">pasuwādo wa hachi-moji ijō, nijū-moji miman to suru koto</div><div class="jit-a-en">“The password must be at least 8 and fewer than 20 characters.”</div>' +
        '<div class="jit-a-line">' + SP_CELLS.map(function (n) { return '<i id="jit-a-s2-n' + n + '" class="' + (spOk(n) ? 'jit-a-ok' : 'jit-a-ng') + '">' + n + '</i>'; }).join('') + '</div>' +
        '<div class="jit-a-nlb"><span>↑ 8 以上: 8 is IN</span><b>' + SP_VALID + ' valid lengths (8 … 19)</b><span>20 未満: 20 is OUT ↑</span></div>', { w: 760, cls: 'card purple hidden' }) +
      I('jit-a-s2-bw', 20, 250, '<div class="jit-a-bw">' + SP_B.map(function (b) {
        return '<div class="' + (b[3] ? 'jit-a-inc' : 'jit-a-exc') + '"><b>' + b[0] + '</b><span class="jit-a-ro">' + b[1] + '</span><em>' + b[2] + '</em><small>' + (b[3] ? 'includes' : 'excludes') + '</small><span class="jit-a-bx">' + b[4] + '</span></div>';
      }).join('') + '</div>', { w: 760, cls: 'hidden' }) +
      I('jit-a-s2-ex', 20, 62, '<div class="hd">spec sentence endings · read them as rules</div>' + SP_E.map(function (e, k) {
        return '<div class="jit-a-pat" id="jit-a-s2-e' + k + '"><b>' + e[0] + '</b><div>' + jp(e[1], e[2], e[3]) + '</div></div>';
      }).join(''), { w: 760, cls: 'card blue hidden' }) +
      I('jit-a-s2-if', 20, 62, '<div class="hd">4. 入力チェック · one rule</div>' + li('郵便番号が未入力の場合、エラーメッセージE001を表示すること。',
        'yūbin bangō ga minyūryoku no baai, erā messēji E001 o hyōji suru koto', '“If the postcode is empty (未入力 minyūryoku), show error message E001.”'), { w: 760, cls: 'card blue hidden' }) +
      I('jit-a-s2-ar', 380, 172, '↓ 〜場合 = if', { w: 120, cls: 'jit-a-arr hidden' }) +
      I('jit-a-s2-lg', 160, 206, '<div class="hd">what you build</div><pre class="jit-a-pre">if postcode == "":\n    show_error("E001")\nelif not is_7_digits(postcode):\n    show_error("E002")</pre>' +
        '<div class="jit-a-en">E002 comes from the 半角数字 7桁 rule in the item table.</div>', { w: 480, cls: 'card green hidden' }) +
      moral('jit-a-s2-moral', 'Latest version first · read the 備考 · check every 以上 / 未満 · list the flags'),
    steps: [
      { line: spAt('# 仕様書', '版数'), say: 'Kiran gets a <b>仕様書</b> (shiyōsho) for the booking screen. First look at the cover: system, client and <b>版数</b> — the version.', run: function (a) {
        a.text('jit-a-s2-st', jp('仕様書', 'shiyōsho', 'a specification document'));
        spDoc(a, [], [], false);
        spSide(a, 'the cover tells you', li('配送予約システム', 'haisō yoyaku shisutemu', 'delivery booking system') + li('コトリ運輸様', 'Kotori Un’yu-sama', 'the client, with 様') + li('版数 1.2', 'hansū', 'version 1.2'), 'blue');
        paint(a, SP_ALL, 'jit-a-s2-st jit-a-s2-doc jit-a-s2-sd');
      }, wait: 3800 },
      { line: spAt('改訂履歴'), say: 'Read the <b>改訂履歴</b> (revision history) before anything else: version 1.2 changed the remarks length. Old printouts may be wrong.', run: function (a) {
        a.text('jit-a-s2-st', jp('改訂履歴', 'kaitei rireki', 'revision history'));
        spDoc(a, [2], [], false);
        spSide(a, 'what changed in 1.2?', li('備考の桁数を変更', 'bikō no ketasū o henkō', '“changed the length of the remarks field”') +
          '<div class="jit-a-note">初版 shohan = first edition. Check you are reading the newest 版.</div>', 'amber');
        paint(a, SP_ALL, 'jit-a-s2-st jit-a-s2-doc jit-a-s2-sd');
      }, wait: 4000 },
      { line: spAt('# Usual sections', '概要', '前提条件', '対象外'), say: 'Most specs share these sections. Read <b>概要</b> (overview), then <b>対象外</b> (out of scope) so you know what <b>not</b> to build.', run: function (a) {
        a.text('jit-a-s2-st', jp('目次', 'mokuji', 'table of contents'));
        spDoc(a, [], [0, 1, 5], false);
        spSide(a, 'a good reading order', '<ol class="jit-a-ol"><li><b>概要</b> what and why</li><li><b>前提条件</b> what must already be true</li><li><b>対象外</b> what is NOT included</li><li><b>画面項目定義</b> the details</li></ol>', 'blue');
        paint(a, SP_ALL, 'jit-a-s2-st jit-a-s2-doc jit-a-s2-sd');
      }, wait: 4200 },
      { line: spAt('# The item table', '項目名', '型 kata', '備考 bikō'), say: 'The heart of the spec is the <b>item table</b>: one row per field — name, required, type, length and <b>備考</b> (remarks). Rules hide in 備考.', run: function (a) {
        a.text('jit-a-s2-st', jp('画面項目定義', 'gamen kōmoku teigi', 'the screen item table'));
        spTb(a, [0, 3, 4]);
        paint(a, SP_ALL, 'jit-a-s2-st jit-a-s2-tb');
      }, wait: 4200 },
      { line: spAt('必須 hissu', '全角 zenkaku', '半角 hankaku'), say: '〇 in <b>必須</b> means required: ' + SP_REQ + ' of ' + SP_T.length + ' fields here. <b>半角数字</b> means half-width digits — a full-width １２３ is a different character.', run: function (a) {
        a.text('jit-a-s2-st', jp('必須・全角・半角', 'hissu · zenkaku · hankaku', 'required · full-width · half-width'));
        spTb(a, [1, 2]);
        paint(a, SP_ALL, 'jit-a-s2-st jit-a-s2-tb jit-a-s2-zh');
      }, wait: 4400 },
      { line: spAt('# Boundaries', '以上 ijō', '未満 miman'), say: '<b>以上</b> includes the number; <b>未満</b> does not. “8以上、20未満” allows <b>' + SP_VALID + '</b> lengths: 8 to 19. Test 7, 8, 19 and 20.', run: function (a) {
        a.text('jit-a-s2-st', jp('以上・未満', 'ijō · miman', '≥ and <'));
        paint(a, SP_ALL, 'jit-a-s2-st jit-a-s2-nl jit-a-s2-bw');
        [7, 8, 19, 20].forEach(function (n, k) { a.later(400 + k * 400, function () { a.flash('jit-a-s2-n' + n); }); });
      }, wait: 4600 },
      { line: spAt('# Spec sentence endings', '〜とする', '〜こと', '〜を除く'), say: 'Specs use fixed endings. <b>〜とする</b> states a decision; <b>〜こと</b> is a requirement — read both as “must”.', run: function (a) {
        a.text('jit-a-s2-st', jp('〜とする・〜こと', 'to suru · koto', '“shall be” · “must”'));
        lit(a, 'jit-a-s2-e', SP_E.length, [], false);
        paint(a, SP_ALL, 'jit-a-s2-st jit-a-s2-ex');
        SP_E.forEach(function (e, k) { a.later(300 + k * 700, function () { a.add('jit-a-s2-e' + k, 'jit-a-on'); }); });
      }, wait: 4400 },
      { line: spAt('〜場合', '入力チェック'), say: '<b>〜場合</b> (baai) is an <b>if</b>. A validation rule turns straight into code — and the item table gives you the next check.', run: function (a) {
        a.text('jit-a-s2-st', jp('〜場合 → if', 'baai', 'from spec to code'));
        paint(a, SP_ALL, 'jit-a-s2-st jit-a-s2-if jit-a-s2-ar jit-a-s2-lg');
      }, wait: 4200 },
      { line: spAt('# Flags to question', '未定', '要確認', '別紙参照'), say: 'Finally, mark the <b>flags</b>: 未定 (not decided), 要確認 (needs checking), 別紙参照 (see another file). Each one becomes a question.', run: function (a) {
        a.text('jit-a-s2-st', jp('未定・要確認', 'mitei · yō kakunin', 'flags to ask about'));
        spDoc(a, [], [2, 4, 5], true);
        spSide(a, 'turn flags into questions', li('未定', 'mitei', 'not decided yet (TBD)') + li('要確認', 'yō kakunin', 'needs to be confirmed') + li('別紙参照', 'besshi sanshō', 'see the separate sheet') +
          '<div class="jit-a-note">Ask early — Advanced › Asking about Specs.</div>', 'amber');
        paint(a, SP_ALL, 'jit-a-s2-st jit-a-s2-doc jit-a-s2-sd jit-a-s2-moral');
      }, wait: 4400 }
    ]
  });

  /* ======================= 3. Status updates (進捗報告) ======================= */
  var stCode = [
    '# 進捗報告 shinchoku hōkoku · status update',
    '- Weekly, to the client PM, same format',
    '',
    '# Five sections, in this order',
    '1. 全体状況 zentai jōkyō · overall',
    '2. 今週の実績 konshū no jisseki · done',
    '3. 来週の予定 raishū no yotei · next',
    '4. 課題・リスク kadai · risuku · issues',
    '5. 相談事項 sōdan jikō · decisions needed',
    '',
    '# Status marks',
    '〇 maru · on track',
    '△ sankaku · at risk',
    '× batsu · serious problem',
    '',
    '# Progress words',
    '進捗率 shinchokuritsu · % complete',
    '人日 ninnichi · person-days',
    '予定通り yotei dōri · on schedule',
    '〜遅れています okurete imasu · behind',
    '前倒し maedaoshi · ahead of plan',
    '',
    '# Past vs future',
    '完了しました · done (fact)',
    '着手します chakushu shimasu · will start',
    '〜見込みです mikomi · expected to',
    '懸念 kenen · a concern, a worry',
    '',
    '# Reason + recovery',
    '〜に時間がかかったため · because … took time',
    'リカバリ策 rikabari-saku · recovery plan',
    '',
    '# Bad news early',
    '悪い報告ほど早く · the worse, the sooner'
  ];
  var stAt = finder(stCode, 'status-updates');
  /* tasks: [Japanese, English, person-days, planned %, actual %] */
  var ST_T = [['ログイン画面', 'login screen', 4, 100, 100], ['予約画面', 'booking screen', 6, 80, 50], ['予約API', 'booking API', 5, 60, 60], ['単体テスト', 'unit tests', 5, 0, 0]];
  var ST_PD = ST_T.reduce(function (s, t) { return s + t[2]; }, 0);
  var ST_PLAN = ST_T.reduce(function (s, t) { return s + t[2] * t[3]; }, 0) / ST_PD;
  var ST_ACT = ST_T.reduce(function (s, t) { return s + t[2] * t[4]; }, 0) / ST_PD;
  var ST_GAP = (ST_PLAN - ST_ACT) * ST_PD / 100;   /* person-days behind */
  /* mark: 〇 when on plan, △ when behind */
  var stMark = function (t) { return t[4] >= t[3] ? '〇' : '△'; };
  if (ST_PD !== 20 || ST_PLAN !== 59 || ST_ACT !== 50 || Math.abs(ST_GAP - 1.8) > 1e-9 || Math.round(ST_GAP) !== 2) throw new Error('status-updates: progress maths');
  if (ST_T.map(stMark).join('') !== '〇△〇〇') throw new Error('status-updates: marks');
  /* report sections: [label, Japanese, reading, English] */
  var ST_R = [
    ['全体状況', '全体：△ 約' + Math.round(ST_GAP) + '人日の遅れ。12/11のリリースは予定通りの見込みです。', 'zentai: sankaku. yaku ni-ninnichi no okure. jūni-gatsu jūichi-nichi no rirīsu wa yotei dōri no mikomi desu', 'Overall: △ about 2 person-days behind. The 12/11 release is still expected on time.'],
    ['今週の実績', 'ログイン画面の実装が完了しました。', 'roguin gamen no jissō ga kanryō shimashita', 'The login screen is implemented.'],
    ['来週の予定', '予約画面の実装を完了し、単体テストに着手します。', 'yoyaku gamen no jissō o kanryō shi, tantai tesuto ni chakushu shimasu', 'We will finish the booking screen and start unit tests.'],
    ['課題・リスク', '予約画面の仕様確認に時間がかかったため、遅れが出ています。', 'yoyaku gamen no shiyō kakunin ni jikan ga kakatta tame, okure ga dete imasu', 'Checking the booking-screen spec took time, so we are behind.'],
    ['相談事項', 'キャンセル期限の仕様について、12/1までにご回答いただけますでしょうか。', 'kyanseru kigen no shiyō ni tsuite, jūni-gatsu tsuitachi made ni go-kaitō itadakemasu deshō ka', 'Could you answer the cancel-deadline question by 12/1?']
  ];
  var ST_ALL = ['jit-a-r3-st', 'jit-a-r3-rp', 'jit-a-r3-sd', 'jit-a-r3-moral'];
  var stRep = function (a, shown, on) {
    for (var k = 0; k < ST_R.length; k++) {
      a.rm('jit-a-r3-r' + k, 'jit-a-on jit-a-off jit-a-gone jit-a-skel');
      if (k >= shown) a.add('jit-a-r3-r' + k, 'jit-a-gone');
      else if (on.length) a.add('jit-a-r3-r' + k, on.indexOf(k) !== -1 ? 'jit-a-on' : 'jit-a-off');
    }
  };
  var stSide = function (a, hd, body, t) { a.text('jit-a-r3-sd', '<div class="hd">' + hd + '</div>' + body); tone(a, 'jit-a-r3-sd', t || 'blue'); };
  var stTable = function (bars) {
    return '<div class="jit-a-tbl jit-a-r3-tbl"><div class="jit-a-th">タスク task</div><div class="jit-a-th">人日</div><div class="jit-a-th">予定</div><div class="jit-a-th">実績</div><div class="jit-a-th"></div>' +
      ST_T.map(function (t) {
        var m = stMark(t);
        return '<div><b>' + t[0] + '</b><small>' + t[1] + '</small></div><div>' + t[2] + '</div><div>' + t[3] + '%</div><div>' + t[4] + '%</div><div class="jit-a-mk ' + (m === '〇' ? 'jit-a-mok' : 'jit-a-mrisk') + '">' + m + '</div>';
      }).join('') + '</div>' + (bars ? '' : '<div class="jit-a-note">〇 on track · △ at risk · × serious. Many Japanese reports use these marks instead of green / amber / red.</div>');
  };
  var stBars = function () {
    return '<div class="jit-a-pb"><span>予定 yotei · plan</span><i><u style="width:' + ST_PLAN + '%"></u></i><b>' + ST_PLAN + '%</b></div>' +
      '<div class="jit-a-pb jit-a-act"><span>実績 jisseki · actual</span><i><u style="width:' + ST_ACT + '%"></u></i><b>' + ST_ACT + '%</b></div>' +
      '<div class="jit-a-calc">(' + ST_PLAN + ' − ' + ST_ACT + ')% × ' + ST_PD + '人日<br>= <b>' + ST_GAP.toFixed(1) + '人日</b> → 約' + Math.round(ST_GAP) + '人日の遅れ <small>yaku ni-ninnichi no okure · about 2 person-days behind</small></div>';
  };

  S.push({
    level: 'core', id: 'status-updates', title: 'Status Updates (進捗報告)', pillar: 'Reporting', file: 'status-updates.md',
    tag: 'Write a weekly <b>進捗報告</b>: bottom line first, 〇△× marks, a progress % you can defend, and bad news early with a recovery plan.',
    code: stCode.join('\n'),
    html: strip('jit-a-r3-st') +
      I('jit-a-r3-rp', 20, 62, '<div class="jit-a-mailh"><span>To: 久保様 (Kubo-sama) · コトリ運輸</span><b>件名：【配送予約システム】週次進捗報告（11/27）</b></div>' +
        ST_R.map(function (r, k) {
          return '<div class="jit-a-rr" id="jit-a-r3-r' + k + '"><em>' + (k + 1) + '. ' + r[0] + '</em><span class="jit-a-jp">' + r[1] + '</span><span class="jit-a-ro">' + r[2] + '</span><span class="jit-a-en">' + r[3] + '</span></div>';
        }).join(''), { w: 480, cls: 'card gray hidden' }) +
      I('jit-a-r3-sd', 516, 62, '', { w: 264, cls: 'card blue jit-a-side hidden' }) +
      moral('jit-a-r3-moral', 'Bottom line first · numbers you can show · reason + recovery · ask early'),
    steps: [
      { line: stAt('# 進捗報告', '- Weekly'), say: 'Every Friday Kiran sends a <b>進捗報告</b> (shinchoku hōkoku) to Kubo-sama, the client’s PM. Same format every week, so changes stand out.', run: function (a) {
        a.text('jit-a-r3-st', jp('進捗報告', 'shinchoku hōkoku', 'a status update'));
        stRep(a, 0, []);
        stSide(a, 'the subject line', '<div class="jit-a-li">' + jp('【配送予約システム】', '', 'project name in 【 】 brackets') + '</div><div class="jit-a-li">' + jp('週次進捗報告（11/27）', 'shūji shinchoku hōkoku', 'weekly status report + date') + '</div>' +
          '<div class="jit-a-note">Kiran, Ruri Dev → Kubo-sama, Kotori Transport. Keigo and email manners: Business Japanese.</div>', 'blue');
        paint(a, ST_ALL, 'jit-a-r3-st jit-a-r3-rp jit-a-r3-sd');
      }, wait: 3800 },
      { line: stAt('# Five sections', '1. 全体状況', '2. 今週の実績', '3. 来週の予定', '4. 課題', '5. 相談事項'), say: 'The report has <b>five sections</b>: overall, done this week, next week, issues and risks, and things the client must decide.', run: function (a) {
        a.text('jit-a-r3-st', jp('五つの項目', 'itsutsu no kōmoku', 'five sections'));
        stRep(a, 5, []);
        for (var k = 0; k < 5; k++) a.add('jit-a-r3-r' + k, 'jit-a-skel');
        stSide(a, 'why this order?', '<div class="jit-a-note">The reader sees the answer (全体状況) in the first line, and what they must do (相談事項) at the end.</div>', 'blue');
        paint(a, ST_ALL, 'jit-a-r3-st jit-a-r3-rp jit-a-r3-sd');
      }, wait: 4000 },
      { line: stAt('1. 全体状況', '△ sankaku', '〜見込みです'), say: '<b>Bottom line first.</b> One line: the mark (△), how far behind, and whether the release date moves.', run: function (a) {
        a.text('jit-a-r3-st', jp('全体状況', 'zentai jōkyō', 'the overall status'));
        stRep(a, 5, [0]);
        stSide(a, 'useful phrases', '<div class="jit-a-li">' + jp('予定通り', 'yotei dōri', 'on schedule') + '</div><div class="jit-a-li">' + jp('〜日遅れています', '… nichi okurete imasu', '… days behind') + '</div><div class="jit-a-li">' + jp('前倒し', 'maedaoshi', 'ahead of plan') + '</div>', 'amber');
        paint(a, ST_ALL, 'jit-a-r3-st jit-a-r3-rp jit-a-r3-sd');
      }, wait: 4200 },
      { line: stAt('# Status marks', '〇 maru', '△ sankaku', '× batsu'), say: 'Back it with a task table. Japanese reports often use <b>〇 △ ×</b> instead of green, amber, red. Only the booking screen is behind.', run: function (a) {
        a.text('jit-a-r3-st', jp('〇・△・×', 'maru · sankaku · batsu', 'on track · at risk · problem'));
        stRep(a, 5, [0]);
        stSide(a, 'tasks this week', stTable(false), 'gray');
        paint(a, ST_ALL, 'jit-a-r3-st jit-a-r3-rp jit-a-r3-sd');
      }, wait: 4200 },
      { line: stAt('進捗率', '人日'), say: 'Weight each task by its <b>人日</b> (person-days): plan ' + ST_PLAN + '%, actual ' + ST_ACT + '%. The gap × ' + ST_PD + ' 人日 = ' + ST_GAP.toFixed(1) + ' → “about 2 person-days behind”.', run: function (a) {
        a.text('jit-a-r3-st', jp('進捗率', 'shinchokuritsu', 'progress rate'));
        stRep(a, 5, [0]);
        stSide(a, 'show the maths', stBars(), 'purple');
        paint(a, ST_ALL, 'jit-a-r3-st jit-a-r3-rp jit-a-r3-sd');
      }, wait: 4600 },
      { line: stAt('4. 課題', '〜に時間がかかったため', 'リカバリ策'), say: 'Behind? Give the <b>reason</b> (〜ため) as a fact, then the <b>recovery plan</b> (リカバリ策) — not just an apology.', run: function (a) {
        a.text('jit-a-r3-st', jp('理由とリカバリ策', 'riyū to rikabari-saku', 'reason and recovery plan'));
        stRep(a, 5, [3]);
        stSide(a, 'recovery, in one line', '<div class="jit-a-li">' + jp('リカバリ策として、来週から1名追加します。', 'rikabari-saku to shite, raishū kara ichi-mei tsuika shimasu', '“As a recovery plan, we add one person from next week.”') + '</div>' +
          '<div class="jit-a-li">' + jp('テスト期間が短くなる懸念があります。', 'tesuto kikan ga mijikaku naru kenen ga arimasu', '“There is a concern the test period gets shorter.”') + '</div>', 'red');
        paint(a, ST_ALL, 'jit-a-r3-st jit-a-r3-rp jit-a-r3-sd');
      }, wait: 4600 },
      { line: stAt('2. 今週の実績', '3. 来週の予定', '完了しました', '着手します'), say: '<b>実績</b> uses the past (完了しました, a fact). <b>予定</b> uses plans and expectations: 着手します, 〜予定です, 〜見込みです.', run: function (a) {
        a.text('jit-a-r3-st', jp('実績と予定', 'jisseki to yotei', 'done vs planned'));
        stRep(a, 5, [1, 2]);
        stSide(a, 'how sure are you?', '<div class="jit-a-sure"><div class="green"><b>完了しました</b><small>kanryō shimashita · done</small></div><div class="blue"><b>完了する予定です</b><small>kanryō suru yotei desu · planned</small></div>' +
          '<div class="amber"><b>完了する見込みです</b><small>kanryō suru mikomi desu · expected</small></div></div>', 'blue');
        paint(a, ST_ALL, 'jit-a-r3-st jit-a-r3-rp jit-a-r3-sd');
      }, wait: 4400 },
      { line: stAt('5. 相談事項'), say: 'End with <b>相談事項</b>: what you need from the client, with a <b>date</b>. A question without a deadline tends to wait a week.', run: function (a) {
        a.text('jit-a-r3-st', jp('相談事項', 'sōdan jikō', 'things to decide together'));
        stRep(a, 5, [4]);
        stSide(a, 'a good request has', '<ol class="jit-a-ol"><li>the topic: <b>キャンセル期限の仕様</b></li><li>the deadline: <b>12/1までに</b></li><li>why it matters: blocks the booking screen</li></ol>', 'green');
        paint(a, ST_ALL, 'jit-a-r3-st jit-a-r3-rp jit-a-r3-sd');
      }, wait: 4200 },
      { line: stAt('# Bad news early', '悪い報告ほど早く'), say: '<b>悪い報告ほど早く</b> — the worse the news, the sooner. Don’t wait for Friday: a delay told early is a plan; told late it is a surprise.', run: function (a) {
        a.text('jit-a-r3-st', jp('悪い報告ほど早く', 'warui hōkoku hodo hayaku', 'the worse the news, the sooner'));
        stRep(a, 5, [0]);
        stSide(a, 'tell your PM on the day', li('予約画面の件で、遅れが出そうです。15分ほどご相談できますか。', 'yoyaku gamen no ken de, okure ga desō desu. jūgo-fun hodo go-sōdan dekimasu ka', '“About the booking screen: it looks like we’ll slip. Can we talk for 15 minutes?”') + '<div class="jit-a-note">報連相 (hō-ren-sō): Japanese Culture › Ho-Ren-So &amp; Nemawashi.</div><div class="jit-a-note">The 進捗 slot in a meeting: Intermediate › Regular IT Meetings.</div>', 'gray');
        paint(a, ST_ALL, 'jit-a-r3-st jit-a-r3-rp jit-a-r3-sd jit-a-r3-moral');
      }, wait: 4200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'it-vocabulary': {
      facts: [
        ['Kanji + する', 'most IT verbs are Sino-Japanese nouns: 実装する, 修正する, 対応する; the bare noun also works as a label (修正: fix)'],
        ['本番 honban', 'production; also used alone: 本番に出す (put into production), 本番DB'],
        ['不具合 vs 障害', '不具合 is a defect in the product; 障害 is a failure in service that users feel (an outage, an incident). Many teams also say バグ in chat'],
        ['〜中 / 〜済み', '確認中 = being checked; 確認済み = already checked. Both appear in ticket fields and reports'],
        ['エビデンス', 'in Japanese IT this usually means the screenshots or logs that prove a test passed, often kept per test case']
      ],
      pitfalls: [
        'Reading 反映 as “reflect” in English sense: at work it means the change is now applied (to an environment, a document, a list).',
        'Using 障害 for a small bug: it can sound alarming; use 不具合.',
        'Assuming katakana = English: マスタ, リスケ and エビデンス have workplace meanings.',
        'Mixing up 完了 (finished) and 対応済み (handled, maybe by a workaround) in status reports.'
      ],
      uses: [
        'Ticket statuses: 未着手 → 対応中 → 確認中 → 完了.',
        'Chat: 「本番反映は今夜22時です。」 (The production release is tonight at 22:00.)',
        'Stand-up: 「昨日は不具合の切り分けをしていました。」 (Yesterday I was isolating the cause of a defect.)'
      ],
      interview: [
        { q: 'What is the difference between 検証環境 and 本番環境?', a: '検証環境 (kenshō kankyō) is the staging / test environment where we check changes; 本番環境 (honban kankyō) is production, which real users use.' },
        { q: 'A colleague writes 「修正済みです」. What do they mean?', a: 'The fix is already done (修正 + 済み). You can now check it, often on the 検証環境.' }
      ]
    },
    'reading-specs': {
      facts: [
        ['仕様書 shiyōsho', 'a specification; in SI projects screen specs often sit inside 基本設計書 (basic design) — see Methodologies › The Japanese SI Process'],
        ['全角 / 半角', 'full-width vs half-width characters; Japanese input methods can produce either, so specs say which one a field accepts'],
        ['以上 / 以下', 'include the number: 8以上 = 8 or more'],
        ['未満 / 超', 'exclude the number: 20未満 = 19 or less (for whole numbers); 8超 (or 8を超える) = 9 or more'],
        ['〜こと / 〜とする', 'spec-style endings for requirements and decisions; read both as “must / shall”']
      ],
      pitfalls: [
        'Reading an old version: always check 版数 and 改訂履歴 first.',
        'Treating 未満 like 以下 — an off-by-one bug at the boundary.',
        'Skipping 備考: rules like “no hyphen” or “tomorrow or later” often live there.',
        'Guessing when you see 未定 or 要確認 instead of asking.'
      ],
      uses: [
        'Writing test cases: boundary values 7, 8, 19, 20 for “8以上、20未満”.',
        'Turning 〜場合 rules into validation code and error messages.',
        'Building a 確認事項 (question) list from every flag in the spec.'
      ],
      interview: [
        { q: 'The spec says 「備考は200文字以内とすること」. Is 200 characters allowed?', a: 'Yes. 以内 (inai) includes the number, so up to and including 200 characters.' },
        { q: 'What does 半角数字 mean for a postcode field?', a: 'Half-width digits (0–9 as in ASCII). Full-width digits like １２３ should be rejected or converted, as the spec says.' }
      ]
    },
    'status-updates': {
      facts: [
        ['進捗報告', 'a regular progress report; often weekly, by email or as a slide in the 定例 meeting'],
        ['〇 △ ×', 'common status marks in Japanese documents: 〇 good / on track, △ partly / at risk, × no / problem'],
        ['人日 ninnichi', 'person-days, the usual unit for effort (also 人月 ningetsu, person-months)'],
        ['見込み mikomi', 'an expectation based on facts; softer than a promise, firmer than a guess'],
        ['リカバリ策', 'the plan to get back on schedule: add people, change order, reduce scope by agreement']
      ],
      pitfalls: [
        'Starting with background and burying the delay at the end.',
        'Saying 「頑張ります」 (I will try hard) instead of a concrete recovery plan.',
        'Reporting % complete from gut feeling; show the tasks and weights.',
        'Holding bad news until the weekly report: tell your PM as soon as you know.'
      ],
      uses: [
        'Weekly email to the client PM; the same text becomes the 進捗 slot in the 定例.',
        'A daily one-liner in chat: 「本日：予約画面 70% → 80%。予定通りです。」',
        'Escalating early: 「〜の件で遅れが出そうです。15分ほどご相談できますか。」'
      ],
      interview: [
        { q: 'You are 3 days behind. What goes in the 全体状況 line?', a: 'The mark (△ or ×), the size of the delay (3日の遅れ), and whether the milestone moves — e.g. 「リリース日は予定通りの見込みです」 with the recovery plan below.' },
        { q: 'What is the difference between 予定です and 見込みです?', a: '予定 is the plan (what we intend); 見込み is what we now expect based on the facts, so it fits forecasts like a release date.' }
      ]
    }
  });
})();
