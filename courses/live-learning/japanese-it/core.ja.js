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
    { h: '作業の動詞 · 名詞 + する', t: 'blue', w: [
      ['実装', 'jissō', 'implement, build'], ['修正', 'shūsei', 'fix, change'], ['対応', 'taiō', 'handle, deal with'],
      ['確認', 'kakunin', 'check, confirm'], ['反映', 'han’ei', 'apply (to an env)']] },
    { h: '環境', t: 'green', w: [
      ['本番環境', 'honban kankyō', 'production'], ['検証環境', 'kenshō kankyō', 'staging, test env'], ['開発環境', 'kaihatsu kankyō', 'development env'],
      ['本番反映', 'honban han’ei', 'release to production'], ['切り戻し', 'kirimodoshi', 'roll back']] },
    { h: '問題点', t: 'red', w: [
      ['不具合', 'fuguai', 'defect, bug'], ['障害', 'shōgai', 'outage, failure'], ['原因', 'gen’in', 'cause'],
      ['切り分け', 'kiriwake', 'isolating the cause'], ['影響範囲', 'eikyō han’i', 'scope of impact']] },
    { h: 'ステータス', t: 'amber', w: [
      ['未着手', 'michakushu', '未着手'], ['対応中', 'taiōchū', 'in progress'], ['完了', 'kanryō', 'done'],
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
    ['名詞 + する', '修正', 'する', '修正する', 'shūsei suru', 'to fix'],
    ['名詞 + 中', '確認', '中', '確認中', 'kakunin-chū', 'being checked now'],
    ['名詞 + 済み', '確認', '済み', '確認済み', 'kakunin-zumi', 'already checked']
  ];

  var vbCode = ['# IT用語 IT yōgo · 毎日耳にする言葉', '- グループごとに覚える（1 語ずつではなく）', ''];
  VG.forEach(function (g) {
    vbCode.push('# ' + g.h);
    g.w.forEach(function (w) { vbCode.push(w[0] + ' ' + w[1] + ' · ' + w[2]); });
    vbCode.push('');
  });
  vbCode = vbCode.concat([
    '# カタカナ語 · ほぼ想像どおり',
    'デプロイ・マージ・プルリク・ログ',
    '# 日本の IT 特有の意味を持つカタカナ語',
    'エビデンス · テスト合格の証拠',
    'マスタ · マスターデータの表',
    'ベンダー · 委託先の開発会社',
    'リスケ · 日程の再調整',
    '',
    '# 毎日見かけるあと 2 語',
    '動作確認 dōsa kakunin · 動くことを確かめる',
    '起票 kihyō · チケットを登録する',
    '',
    '# パターン',
    '〜中 -chū · 進行中：確認中',
    '〜済み -zumi · 完了：修正済み, 確認済み'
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
    level: 'core', id: 'it-vocabulary', title: 'IT 基本用語', pillar: '語彙', file: 'it-vocabulary.md',
    tag: '日本の開発チームが毎日使う <b>20 語</b>を、4 つのグループで覚えます。仕事では意味が変わるカタカナ語も扱います。',
    code: vbCode.join('\n'),
    html: strip('jit-a-v1-st') +
      VG.map(function (g, k) {
        return I('jit-a-v1-g' + k, k % 2 ? 405 : 20, k < 2 ? 66 : 232, '<div class="hd">' + g.h + '</div>' + g.w.map(function (w, j) {
          return '<div class="jit-a-w" id="jit-a-v1-w' + k + '-' + j + '"><span class="jit-a-jp">' + w[0] + '</span><span class="jit-a-ro">' + w[1] + '</span><span class="jit-a-en">' + w[2] + '</span></div>';
        }).join(''), { w: 375, cls: 'card jit-a-fam ' + g.t + ' hidden' });
      }).join('') +
      I('jit-a-v1-kt', 20, 66, '<div class="jit-a-kt"><div><div class="hd">ほぼ予想どおりの意味</div>' +
        VK.filter(function (k) { return !k[3]; }).map(function (k) { return '<div class="jit-a-w">' + jp(k[0], k[1]) + '<span class="jit-a-en">' + k[2] + '</span></div>'; }).join('') +
        '</div><div class="jit-a-tw"><div class="hd">日本の IT 特有の意味 ⚠</div>' +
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
      I('jit-a-v1-pt', 20, 76, '<div class="hd">進捗の話はほぼ 3 つの型で足りる</div>' + VP.map(function (p, k) {
        return '<div class="jit-a-fx" id="jit-a-v1-x' + k + '"><span class="jit-a-lb">' + p[0] + '</span><span class="jit-a-pc">' + p[1] + '</span><span class="jit-a-op">+</span>' +
          '<span class="jit-a-pc">' + p[2] + '</span><span class="jit-a-op">→</span><span class="jit-a-pc jit-a-res">' + p[3] + '</span>' +
          '<span class="jit-a-fxe"><span class="jit-a-ro">' + p[4] + '</span><span class="jit-a-en">' + p[5] + '</span></span></div>';
      }).join('') + li('不具合No.12は修正済みで、今は確認中です。', 'fuguai nanbā jūni wa shūsei-zumi de, ima wa kakunin-chū desu', '“Defect No. 12 is fixed and is being checked now.”'),
        { w: 760, cls: 'card blue hidden' }) +
      tag('jit-a-v1-tg', 200, 330, 400, 'amber') +
      moral('jit-a-v1-moral', 'IT 用語はグループで覚え、ステータスを表す 〜中 と 〜済み を読み取る'),
    steps: [
      { line: vbAt('# IT用語', '- グループごとに覚える'), say: '日本の開発チームのチャットには、同じ <b>20 語</b>がくり返し出てきます。作業の動詞、環境、問題、ステータスの<b>4 つのグループ</b>に分けられます。', run: function (a) {
        a.text('jit-a-v1-st', jp('IT用語', 'IT yōgo', 'IT vocabulary at work'));
        vbFam(a, -1, -1);
        paint(a, VB_ALL, VB_G);
      }, wait: 3600 },
      vbFamStep(0, '<b>作業の動詞</b>は、<b>する</b> が付く漢語の名詞です：実装する（implement）、修正する（fix）。<b>反映</b>は、変更を環境に適用することです。'),
      vbFamStep(1, 'どのチームにも少なくとも 3 つの<b>環境</b>があります。<b>本番</b>（honban）は production のことです。この語には「本番の舞台・演技」という意味もあります。'),
      vbFamStep(2, '<b>不具合</b>は 1 つの欠陥、<b>障害</b>はユーザーが影響を感じる故障です。<b>切り分け</b>は、原因がどこにあるかを絞り込むことです。'),
      vbFamStep(3, '<b>ステータス</b>を表す言葉は、あらゆるチケットや報告に出てきます。名詞の後の <b>〜済み</b>（zumi）は「すでに完了した」という意味です。'),
      { line: vbAt('# カタカナ語 · ほぼ', 'デプロイ・マージ', '# 日本の IT 特有の意味を持つカタカナ語', 'エビデンス', 'マスタ', 'ベンダー', 'リスケ'), say: 'カタカナ語の多くは英語話者にとって簡単です。ただし <b>エビデンス</b>はテストの証跡を意味し、<b>リスケ</b>は「reschedule」を縮めた言葉です。', run: function (a) {
        a.text('jit-a-v1-st', jp('カタカナ語', 'katakana-go', '外来語（一部は意味が違う）'));
        paint(a, VB_ALL, 'jit-a-v1-st jit-a-v1-kt');
      }, wait: 4400 },
      { line: vbAt('# 毎日見かける', '動作確認', '起票', '検証環境 kenshō', '反映 han', '完了 kanryō'), say: '実際によくあるメッセージを読んでみましょう。そのうち 7 語はこのレッスンで学んだ言葉です：<b>反映</b>、<b>動作確認</b>、<b>起票</b>…', run: function (a) {
        a.text('jit-a-v1-st', jp('チャットを読む', 'chatto o yomu', 'reading a team message'));
        vbChat(a, false);
        paint(a, VB_ALL, 'jit-a-v1-st jit-a-v1-ch jit-a-v1-gl');
        a.later(500, function () { vbChat(a, true); });
      }, wait: 4600 },
      { line: vbAt('# ステータス', '未着手', '対応中', '完了 kanryō', '保留'), say: 'チケットボードでは、ステータスの言葉がそのまま列になります。ここでは対応中が <b>' + VT_N[1] + '</b> 件、<b>' + VT_N[2] + '</b> 完了, ' + VT_N[0] + ' 未着手、 ' + VT_N[3] + ' 保留.', run: function (a) {
        a.text('jit-a-v1-st', jp('チケットボード', 'chiketto bōdo', 'the ticket board · ' + VT.length + ' tickets'));
        a.text('jit-a-v1-tg', '保留 horyū = 回答待ちなどのため、意図的に止めている状態');
        paint(a, VB_ALL, 'jit-a-v1-st jit-a-v1-bd jit-a-v1-tg');
        a.flash('jit-a-v1-c1');
      }, wait: 4200 },
      { line: vbAt('# パターン', '〜中 -chū', '〜済み -zumi'), say: '3 つのパターンで、どんな作業名詞もステータスになります：<b>する</b>（行う）、<b>〜中</b>（行っている）、<b>〜済み</b>（完了した）。', run: function (a) {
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
    '# 仕様書 shiyōsho · 仕様を記した文書',
    '版数 hansū · バージョン（最新版を読む）',
    '改訂履歴 kaitei rireki · 変更の記録',
    '',
    '# よくある章立て',
    '概要 gaiyō · 全体の説明',
    '前提条件 zentei jōken · 事前に満たすべき条件',
    '画面項目定義 gamen kōmoku teigi · 画面の項目',
    '入力チェック nyūryoku chekku · 入力値の検証',
    'エラーメッセージ · エラー時に表示する文',
    '対象外 taishōgai · 範囲に含まれない内容',
    '',
    '# 項目定義の表',
    '項目名 kōmokumei · 項目の名前',
    '必須 hissu · 必ず入力 / 任意 nin’i · 入力は自由',
    '型 kata · データの型 · 桁数 ketasū · 長さ',
    '備考 bikō · 補足（必ず読む！）',
    '全角 zenkaku · 全角文字：ＡＢＣ１２３',
    '半角 hankaku · 半角文字：ABC123',
    '',
    '# 境界値 · 定番のわな',
    '以上 ijō · ≥（その数を含む）',
    '以下 ika · ≤（含む）',
    '未満 miman · <（含まない）',
    '超 chō · >（含まない）',
    '以内 inai · 範囲内（含む）',
    '',
    '# 仕様書の文末表現',
    '〜とする to suru · 決定事項（shall be）',
    '〜こと koto · 要求事項（must）',
    '〜場合 baai · 条件（if / in the case of）',
    '〜を除く・除き o nozoku · 除外（excluding）',
    '',
    '# 質問すべきフラグ',
    '未定 mitei · まだ決まっていない（TBD）',
    '要確認 yō kakunin · 確認が必要',
    '別紙参照 besshi sanshō · 別の資料を参照'
  ];
  var spAt = finder(spCode, 'reading-specs');
  /* revision history: [version, date, change, English] */
  var SP_H = [['1.0', '2026/10/05', '初版', 'first edition'], ['1.1', '2026/10/19', '郵便番号チェックを追加', 'postcode check added'], ['1.2', '2026/11/02', '備考の桁数を変更', 'remarks length changed']];
  /* sections: [Japanese, reading, English] */
  var SP_S = [['1. 概要', 'gaiyō', 'overview'], ['2. 前提条件', 'zentei jōken', 'preconditions'], ['3. 画面項目定義', 'gamen kōmoku teigi', 'screen items'],
    ['4. 入力チェック', 'nyūryoku chekku', 'validation'], ['5. エラーメッセージ一覧', 'erā messēji ichiran', 'error messages'], ['6. 対象外', 'taishōgai', '範囲外']];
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
    ['未満', 'miman', '<', 0, '20文字未満 → … 18, 19'], ['超', 'chō', '>', 0, '8文字超 → 9, 10 …'], ['以内', 'inai', '≤', 1, '30日以内 → 30 日目まで']];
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
    level: 'core', id: 'reading-specs', title: '仕様書の読み方', pillar: '仕様', file: 'reading-specs.md',
    tag: '日本語の<b>仕様書</b>を読みこなします：改訂履歴、項目定義の表、<b>全角/半角</b>、そして 以上 / 未満 の境界のわな。',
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
      I('jit-a-s2-zh', 20, 346, '<div class="jit-a-zh"><div class="jit-a-no2"><b>１２３４５６７</b><span>全角 zenkaku</span><em>✗ 受け付けない</em></div>' +
        '<div class="jit-a-yes2"><b>1234567</b><span>半角 hankaku</span><em>✓ 受け付ける</em></div></div>', { w: 760, cls: 'hidden' }) +
      I('jit-a-s2-nl', 20, 62, '<div class="hd">パスワードは' + SP_MIN + '文字以上、' + SP_MAX + '文字未満とすること。</div>' +
        '<div class="jit-a-ro jit-a-blk">pasuwādo wa hachi-moji ijō, nijū-moji miman to suru koto</div><div class="jit-a-en">“The password must be at least 8 and fewer than 20 characters.”</div>' +
        '<div class="jit-a-line">' + SP_CELLS.map(function (n) { return '<i id="jit-a-s2-n' + n + '" class="' + (spOk(n) ? 'jit-a-ok' : 'jit-a-ng') + '">' + n + '</i>'; }).join('') + '</div>' +
        '<div class="jit-a-nlb"><span>↑ 8 以上：8 を含む</span><b>' + SP_VALID + ' 通りの有効な長さ（8 … 19）</b><span>20 未満：20 は含まない ↑</span></div>', { w: 760, cls: 'card purple hidden' }) +
      I('jit-a-s2-bw', 20, 250, '<div class="jit-a-bw">' + SP_B.map(function (b) {
        return '<div class="' + (b[3] ? 'jit-a-inc' : 'jit-a-exc') + '"><b>' + b[0] + '</b><span class="jit-a-ro">' + b[1] + '</span><em>' + b[2] + '</em><small>' + (b[3] ? '含む' : '含まない') + '</small><span class="jit-a-bx">' + b[4] + '</span></div>';
      }).join('') + '</div>', { w: 760, cls: 'hidden' }) +
      I('jit-a-s2-ex', 20, 62, '<div class="hd">仕様書の文末表現 · ルールとして読む</div>' + SP_E.map(function (e, k) {
        return '<div class="jit-a-pat" id="jit-a-s2-e' + k + '"><b>' + e[0] + '</b><div>' + jp(e[1], e[2], e[3]) + '</div></div>';
      }).join(''), { w: 760, cls: 'card blue hidden' }) +
      I('jit-a-s2-if', 20, 62, '<div class="hd">4. 入力チェック · ルールの例</div>' + li('郵便番号が未入力の場合、エラーメッセージE001を表示すること。',
        'yūbin bangō ga minyūryoku no baai, erā messēji E001 o hyōji suru koto', '“If the postcode is empty (未入力 minyūryoku), show error message E001.”'), { w: 760, cls: 'card blue hidden' }) +
      I('jit-a-s2-ar', 380, 172, '↓ 〜場合 = if', { w: 120, cls: 'jit-a-arr hidden' }) +
      I('jit-a-s2-lg', 160, 206, '<div class="hd">実装するもの</div><pre class="jit-a-pre">if postcode == "":\n    show_error("E001")\nelif not is_7_digits(postcode):\n    show_error("E002")</pre>' +
        '<div class="jit-a-en">E002 は、項目定義の表にある 半角数字 7桁 のルールから来ています。</div>', { w: 480, cls: 'card green hidden' }) +
      moral('jit-a-s2-moral', 'まず最新版 · 備考を読む · 以上 / 未満 をすべて確認 · フラグを一覧にする'),
    steps: [
      { line: spAt('# 仕様書', '版数'), say: 'Kiran は予約画面の<b>仕様書</b>（shiyōsho）を受け取ります。まず表紙を見ます：システム名、顧客名、そして<b>版数</b>（バージョン）です。', run: function (a) {
        a.text('jit-a-s2-st', jp('仕様書', 'shiyōsho', 'a specification document'));
        spDoc(a, [], [], false);
        spSide(a, '表紙からわかること', li('配送予約システム', 'haisō yoyaku shisutemu', 'delivery booking system') + li('コトリ運輸様', 'Kotori Un’yu-sama', 'the client, with 様') + li('版数 1.2', 'hansū', 'version 1.2'), 'blue');
        paint(a, SP_ALL, 'jit-a-s2-st jit-a-s2-doc jit-a-s2-sd');
      }, wait: 3800 },
      { line: spAt('改訂履歴'), say: '何よりも先に<b>改訂履歴</b>を読みます。版数 1.2 では備考の桁数が変わりました。古い印刷物は間違っているかもしれません。', run: function (a) {
        a.text('jit-a-s2-st', jp('改訂履歴', 'kaitei rireki', 'revision history'));
        spDoc(a, [2], [], false);
        spSide(a, '1.2 で何が変わった？', li('備考の桁数を変更', 'bikō no ketasū o henkō', '“changed the length of the remarks field”') +
          '<div class="jit-a-note">初版 shohan = 最初の版。最新の 版 を読んでいるか確認しましょう。</div>', 'amber');
        paint(a, SP_ALL, 'jit-a-s2-st jit-a-s2-doc jit-a-s2-sd');
      }, wait: 4000 },
      { line: spAt('# よくある章立て', '概要', '前提条件', '対象外'), say: '多くの仕様書には共通の章があります。<b>概要</b>を読み、次に<b>対象外</b>を読んで、何を作ら<b>ない</b>のかを把握します。', run: function (a) {
        a.text('jit-a-s2-st', jp('目次', 'mokuji', 'table of contents'));
        spDoc(a, [], [0, 1, 5], false);
        spSide(a, 'おすすめの読む順番', '<ol class="jit-a-ol"><li><b>概要</b> 何を・なぜ</li><li><b>前提条件</b> すでに成り立っているべきこと</li><li><b>対象外</b> 含まれないもの</li><li><b>画面項目定義</b> 詳細</li></ol>', 'blue');
        paint(a, SP_ALL, 'jit-a-s2-st jit-a-s2-doc jit-a-s2-sd');
      }, wait: 4200 },
      { line: spAt('# 項目定義の表', '項目名', '型 kata', '備考 bikō'), say: '仕様書の中心は<b>項目定義の表</b>です。1 行が 1 項目で、項目名・必須・型・桁数・<b>備考</b>が並びます。ルールは備考に隠れています。', run: function (a) {
        a.text('jit-a-s2-st', jp('画面項目定義', 'gamen kōmoku teigi', 'the screen item table'));
        spTb(a, [0, 3, 4]);
        paint(a, SP_ALL, 'jit-a-s2-st jit-a-s2-tb');
      }, wait: 4200 },
      { line: spAt('必須 hissu', '全角 zenkaku', '半角 hankaku'), say: '<b>必須</b> 欄の 〇 は必須項目の印です（ここでは ' + SP_REQ + ' / ' + SP_T.length + ' 項目）。<b>半角数字</b>は半角の数字のことで、全角の １２３ は別の文字です。', run: function (a) {
        a.text('jit-a-s2-st', jp('必須・全角・半角', 'hissu · zenkaku · hankaku', 'required · full-width · half-width'));
        spTb(a, [1, 2]);
        paint(a, SP_ALL, 'jit-a-s2-st jit-a-s2-tb jit-a-s2-zh');
      }, wait: 4400 },
      { line: spAt('# 境界値', '以上 ijō', '未満 miman'), say: '<b>以上</b>はその数を含み、<b>未満</b>は含みません。「8以上、20未満」で許される長さは <b>' + SP_VALID + '</b> 通り、8 から 19 までです。7、8、19、20 をテストしましょう。', run: function (a) {
        a.text('jit-a-s2-st', jp('以上・未満', 'ijō · miman', '≥ and <'));
        paint(a, SP_ALL, 'jit-a-s2-st jit-a-s2-nl jit-a-s2-bw');
        [7, 8, 19, 20].forEach(function (n, k) { a.later(400 + k * 400, function () { a.flash('jit-a-s2-n' + n); }); });
      }, wait: 4600 },
      { line: spAt('# 仕様書の文末表現', '〜とする', '〜こと', '〜を除く'), say: '仕様書には決まった文末表現があります。<b>〜とする</b>は決定事項、<b>〜こと</b>は要求事項を表します。どちらも「必ず守るもの（must）」として読みます。', run: function (a) {
        a.text('jit-a-s2-st', jp('〜とする・〜こと', 'to suru · koto', '“shall be” · “must”'));
        lit(a, 'jit-a-s2-e', SP_E.length, [], false);
        paint(a, SP_ALL, 'jit-a-s2-st jit-a-s2-ex');
        SP_E.forEach(function (e, k) { a.later(300 + k * 700, function () { a.add('jit-a-s2-e' + k, 'jit-a-on'); }); });
      }, wait: 4400 },
      { line: spAt('〜場合', '入力チェック'), say: '<b>〜場合</b>（baai）は <b>if</b> です。入力チェックのルールはそのままコードになります。そして項目定義の表から、次のチェックがわかります。', run: function (a) {
        a.text('jit-a-s2-st', jp('〜場合 → if', 'baai', '仕様からコードへ'));
        paint(a, SP_ALL, 'jit-a-s2-st jit-a-s2-if jit-a-s2-ar jit-a-s2-lg');
      }, wait: 4200 },
      { line: spAt('# 質問すべきフラグ', '未定', '要確認', '別紙参照'), say: '最後に<b>フラグ</b>に印を付けます：未定（まだ決まっていない）、要確認（確認が必要）、別紙参照（別ファイルを参照）。それぞれが質問になります。', run: function (a) {
        a.text('jit-a-s2-st', jp('未定・要確認', 'mitei · yō kakunin', '質問すべきフラグ'));
        spDoc(a, [], [2, 4, 5], true);
        spSide(a, '印を質問に変える', li('未定', 'mitei', 'not decided yet (TBD)') + li('要確認', 'yō kakunin', 'needs to be confirmed') + li('別紙参照', 'besshi sanshō', 'see the separate sheet') +
          '<div class="jit-a-note">早めに質問しましょう — 上級 › 仕様の確認事項。</div>', 'amber');
        paint(a, SP_ALL, 'jit-a-s2-st jit-a-s2-doc jit-a-s2-sd jit-a-s2-moral');
      }, wait: 4400 }
    ]
  });

  /* ======================= 3. Status updates (進捗報告) ======================= */
  var stCode = [
    '# 進捗報告 shinchoku hōkoku · 状況の報告',
    '- 毎週、顧客の PM へ、同じ形式で',
    '',
    '# 5 つの項目をこの順番で',
    '1. 全体状況 zentai jōkyō · 全体',
    '2. 今週の実績 konshū no jisseki · 完了したこと',
    '3. 来週の予定 raishū no yotei · 次にやること',
    '4. 課題・リスク kadai · risuku · 問題点',
    '5. 相談事項 sōdan jikō · 判断してほしいこと',
    '',
    '# ステータス記号',
    '〇 maru · 順調',
    '△ sankaku · 要注意',
    '× batsu · 重大な問題',
    '',
    '# 進捗の言葉',
    '進捗率 shinchokuritsu · 完了の割合（%）',
    '人日 ninnichi · 1 人が 1 日でする作業量',
    '予定通り yotei dōri · 計画どおり',
    '〜遅れています okurete imasu · 遅れている',
    '前倒し maedaoshi · 計画より早い',
    '',
    '# 過去と未来',
    '完了しました · 完了（事実）',
    '着手します chakushu shimasu · これから始める',
    '〜見込みです mikomi · 〜する見通し',
    '懸念 kenen · 心配な点',
    '',
    '# 理由 + リカバリ',
    '〜に時間がかかったため · 〜に時間を要したので',
    'リカバリ策 rikabari-saku · 遅れを取り戻す計画',
    '',
    '# 悪い知らせほど早く',
    '悪い報告ほど早く · 悪いほど早く伝える'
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
      }).join('') + '</div>' + (bars ? '' : '<div class="jit-a-note">〇 順調 · △ 要注意 · × 重大。日本の報告書の多くは、緑・黄・赤の代わりにこの記号を使います。</div>');
  };
  var stBars = function () {
    return '<div class="jit-a-pb"><span>予定 yotei · plan</span><i><u style="width:' + ST_PLAN + '%"></u></i><b>' + ST_PLAN + '%</b></div>' +
      '<div class="jit-a-pb jit-a-act"><span>実績 jisseki · actual</span><i><u style="width:' + ST_ACT + '%"></u></i><b>' + ST_ACT + '%</b></div>' +
      '<div class="jit-a-calc">(' + ST_PLAN + ' − ' + ST_ACT + ')% × ' + ST_PD + '人日<br>= <b>' + ST_GAP.toFixed(1) + '人日</b> → 約' + Math.round(ST_GAP) + '人日の遅れ <small>yaku ni-ninnichi no okure · about 2 person-days behind</small></div>';
  };

  S.push({
    level: 'core', id: 'status-updates', title: '進捗報告', pillar: '報告', file: 'status-updates.md',
    tag: '週次の<b>進捗報告</b>を書きます：結論を先に、〇△× の記号、根拠を示せる進捗率、そして悪い知らせはリカバリ策と一緒に早めに伝えます。',
    code: stCode.join('\n'),
    html: strip('jit-a-r3-st') +
      I('jit-a-r3-rp', 20, 62, '<div class="jit-a-mailh"><span>To: 久保様 (Kubo-sama) · コトリ運輸</span><b>件名：【配送予約システム】週次進捗報告（11/27）</b></div>' +
        ST_R.map(function (r, k) {
          return '<div class="jit-a-rr" id="jit-a-r3-r' + k + '"><em>' + (k + 1) + '. ' + r[0] + '</em><span class="jit-a-jp">' + r[1] + '</span><span class="jit-a-ro">' + r[2] + '</span><span class="jit-a-en">' + r[3] + '</span></div>';
        }).join(''), { w: 480, cls: 'card gray hidden' }) +
      I('jit-a-r3-sd', 516, 62, '', { w: 264, cls: 'card blue jit-a-side hidden' }) +
      moral('jit-a-r3-moral', '結論を先に · 示せる数字 · 理由 + リカバリ · 早めに相談'),
    steps: [
      { line: stAt('# 進捗報告', '- 毎週'), say: '毎週金曜日、Kiran は顧客の PM である Kubo 様に<b>進捗報告</b>（shinchoku hōkoku）を送ります。毎週同じ形式なので、変化が目立ちます。', run: function (a) {
        a.text('jit-a-r3-st', jp('進捗報告', 'shinchoku hōkoku', 'a status update'));
        stRep(a, 0, []);
        stSide(a, '件名', '<div class="jit-a-li">' + jp('【配送予約システム】', '', '【 】で囲んだプロジェクト名') + '</div><div class="jit-a-li">' + jp('週次進捗報告（11/27）', 'shūji shinchoku hōkoku', 'weekly status report + date') + '</div>' +
          '<div class="jit-a-note">Kiran（Ruri Dev）→ Kubo 様（Kotori Transport）。敬語やメールのマナーは「ビジネス日本語」で扱います。</div>', 'blue');
        paint(a, ST_ALL, 'jit-a-r3-st jit-a-r3-rp jit-a-r3-sd');
      }, wait: 3800 },
      { line: stAt('# 5 つの項目', '1. 全体状況', '2. 今週の実績', '3. 来週の予定', '4. 課題', '5. 相談事項'), say: '報告は<b>5 つの項目</b>で構成されます：全体状況、今週の実績、来週の予定、課題・リスク、そして顧客に判断してもらう事項です。', run: function (a) {
        a.text('jit-a-r3-st', jp('五つの項目', 'itsutsu no kōmoku', 'five sections'));
        stRep(a, 5, []);
        for (var k = 0; k < 5; k++) a.add('jit-a-r3-r' + k, 'jit-a-skel');
        stSide(a, 'なぜこの順番？', '<div class="jit-a-note">読み手は最初の行で答え（全体状況）を知り、最後に自分がすべきこと（相談事項）を知ります。</div>', 'blue');
        paint(a, ST_ALL, 'jit-a-r3-st jit-a-r3-rp jit-a-r3-sd');
      }, wait: 4000 },
      { line: stAt('1. 全体状況', '△ sankaku', '〜見込みです'), say: '<b>結論を先に。</b>1 行で：記号（△）、どれだけ遅れているか、リリース日が動くかどうか。', run: function (a) {
        a.text('jit-a-r3-st', jp('全体状況', 'zentai jōkyō', 'the overall status'));
        stRep(a, 5, [0]);
        stSide(a, '便利なフレーズ', '<div class="jit-a-li">' + jp('予定通り', 'yotei dōri', 'on schedule') + '</div><div class="jit-a-li">' + jp('〜日遅れています', '… nichi okurete imasu', '… days behind') + '</div><div class="jit-a-li">' + jp('前倒し', 'maedaoshi', 'ahead of plan') + '</div>', 'amber');
        paint(a, ST_ALL, 'jit-a-r3-st jit-a-r3-rp jit-a-r3-sd');
      }, wait: 4200 },
      { line: stAt('# ステータス記号', '〇 maru', '△ sankaku', '× batsu'), say: 'タスク表で裏付けます。日本の報告書では、緑・黄・赤の代わりに <b>〇 △ ×</b> がよく使われます。遅れているのは予約画面だけです。', run: function (a) {
        a.text('jit-a-r3-st', jp('〇・△・×', 'maru · sankaku · batsu', 'on track · at risk · problem'));
        stRep(a, 5, [0]);
        stSide(a, '今週のタスク', stTable(false), 'gray');
        paint(a, ST_ALL, 'jit-a-r3-st jit-a-r3-rp jit-a-r3-sd');
      }, wait: 4200 },
      { line: stAt('進捗率', '人日'), say: '各タスクを<b>人日</b>（person-days）で重み付けします。予定 ' + ST_PLAN + '%、実績 ' + ST_ACT + '%。差 × ' + ST_PD + ' 人日 = ' + ST_GAP.toFixed(1) + ' → 「約 2 人日の遅れ」。', run: function (a) {
        a.text('jit-a-r3-st', jp('進捗率', 'shinchokuritsu', 'progress rate'));
        stRep(a, 5, [0]);
        stSide(a, '計算を見せる', stBars(), 'purple');
        paint(a, ST_ALL, 'jit-a-r3-st jit-a-r3-rp jit-a-r3-sd');
      }, wait: 4600 },
      { line: stAt('4. 課題', '〜に時間がかかったため', 'リカバリ策'), say: '遅れている？ まず<b>理由</b>（〜ため）を事実として述べ、次に<b>リカバリ策</b>を示します。謝るだけでは足りません。', run: function (a) {
        a.text('jit-a-r3-st', jp('理由とリカバリ策', 'riyū to rikabari-saku', 'reason and recovery plan'));
        stRep(a, 5, [3]);
        stSide(a, 'リカバリ策を 1 行で', '<div class="jit-a-li">' + jp('リカバリ策として、来週から1名追加します。', 'rikabari-saku to shite, raishū kara ichi-mei tsuika shimasu', '“As a recovery plan, we add one person from next week.”') + '</div>' +
          '<div class="jit-a-li">' + jp('テスト期間が短くなる懸念があります。', 'tesuto kikan ga mijikaku naru kenen ga arimasu', '“There is a concern the test period gets shorter.”') + '</div>', 'red');
        paint(a, ST_ALL, 'jit-a-r3-st jit-a-r3-rp jit-a-r3-sd');
      }, wait: 4600 },
      { line: stAt('2. 今週の実績', '3. 来週の予定', '完了しました', '着手します'), say: '<b>実績</b>は過去形で書きます（完了しました、事実）。<b>予定</b>は計画や見通しで書きます：着手します、〜予定です、〜見込みです。', run: function (a) {
        a.text('jit-a-r3-st', jp('実績と予定', 'jisseki to yotei', 'done vs planned'));
        stRep(a, 5, [1, 2]);
        stSide(a, 'どのくらい確かか？', '<div class="jit-a-sure"><div class="green"><b>完了しました</b><small>kanryō shimashita · done</small></div><div class="blue"><b>完了する予定です</b><small>kanryō suru yotei desu · planned</small></div>' +
          '<div class="amber"><b>完了する見込みです</b><small>kanryō suru mikomi desu · expected</small></div></div>', 'blue');
        paint(a, ST_ALL, 'jit-a-r3-st jit-a-r3-rp jit-a-r3-sd');
      }, wait: 4400 },
      { line: stAt('5. 相談事項'), say: '最後は<b>相談事項</b>です。顧客にお願いしたいことを<b>期日</b>付きで書きます。期限のない質問は 1 週間待たされがちです。', run: function (a) {
        a.text('jit-a-r3-st', jp('相談事項', 'sōdan jikō', 'things to decide together'));
        stRep(a, 5, [4]);
        stSide(a, 'よい依頼に含まれるもの', '<ol class="jit-a-ol"><li>テーマ：<b>キャンセル期限の仕様</b></li><li>期限：<b>12/1までに</b></li><li>重要な理由：予約画面の作業が止まっている</li></ol>', 'green');
        paint(a, ST_ALL, 'jit-a-r3-st jit-a-r3-rp jit-a-r3-sd');
      }, wait: 4200 },
      { line: stAt('# 悪い知らせほど早く', '悪い報告ほど早く'), say: '<b>悪い報告ほど早く</b> — 悪い知らせほど早く伝えます。金曜日まで待たないこと。早く伝えた遅れは計画になり、遅く伝えた遅れは不意打ちになります。', run: function (a) {
        a.text('jit-a-r3-st', jp('悪い報告ほど早く', 'warui hōkoku hodo hayaku', 'the worse the news, the sooner'));
        stRep(a, 5, [0]);
        stSide(a, 'その日のうちに PM に伝える', li('予約画面の件で、遅れが出そうです。15分ほどご相談できますか。', 'yoyaku gamen no ken de, okure ga desō desu. jūgo-fun hodo go-sōdan dekimasu ka', '“About the booking screen: it looks like we’ll slip. Can we talk for 15 minutes?”') + '<div class="jit-a-note">報連相 (hō-ren-sō)：日本文化 › 報連相と根回し。</div><div class="jit-a-note">会議での 進捗 の枠：中級 › IT の定例会議。</div>', 'gray');
        paint(a, ST_ALL, 'jit-a-r3-st jit-a-r3-rp jit-a-r3-sd jit-a-r3-moral');
      }, wait: 4200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'it-vocabulary': {
      facts: [
        ['漢語 + する', 'IT の動詞の多くは漢語の名詞 + する です：実装する、修正する、対応する。名詞だけでもラベルとして使えます（修正：fix）'],
        ['本番 honban', 'production（本番環境）のこと。単独でも使います：本番に出す（本番環境に出す）、本番DB'],
        ['不具合 vs 障害', '不具合 は製品の欠陥、障害 はユーザーが影響を感じるサービスの故障（停止やインシデント）。チャットでは バグ と言うチームも多い'],
        ['〜中 / 〜済み', '確認中 = 確認している途中、確認済み = 確認が終わった。どちらもチケットの項目や報告に出てくる'],
        ['エビデンス', '日本の IT では通常、テストに合格したことを証明するスクリーンショットやログを指す。テストケースごとに保管することが多い']
      ],
      pitfalls: [
        '反映 を英語の “reflect” の意味で読むこと。仕事では、変更が（環境、文書、一覧に）適用されたことを意味します。',
        '小さなバグに 障害 を使うこと。大げさに聞こえるので、不具合 を使います。',
        'カタカナ語 = 英語と思い込むこと。マスタ、リスケ、エビデンス には職場特有の意味があります。',
        '進捗報告で 完了（終わった）と 対応済み（暫定対応の場合もある）を混同すること。'
      ],
      uses: [
        'チケットのステータス：未着手 → 対応中 → 確認中 → 完了。',
        'チャット：「本番反映は今夜22時です。」 (The production release is tonight at 22:00.)',
        '朝会：「昨日は不具合の切り分けをしていました。」 (Yesterday I was isolating the cause of a defect.)'
      ],
      interview: [
        { q: '検証環境 と 本番環境 の違いは何ですか？', a: '検証環境（kenshō kankyō）は変更を確認するためのステージング／テスト環境、本番環境（honban kankyō）は実際のユーザーが使う production 環境です。' },
        { q: '同僚が「修正済みです」と書きました。どういう意味ですか？', a: '修正はすでに終わっています（修正 + 済み）。多くの場合、検証環境 で確認できる状態です。' }
      ]
    },
    'reading-specs': {
      facts: [
        ['仕様書 shiyōsho', '仕様を記した文書。SI プロジェクトでは、画面仕様は 基本設計書 の中にあることが多い — 開発手法 › 日本の SI プロセス を参照'],
        ['全角 / 半角', '全角文字と半角文字。日本語の入力方式ではどちらも入力できるため、仕様書ではその項目がどちらを受け付けるかを明記する'],
        ['以上 / 以下', 'その数を含む：8以上 = 8 またはそれより大きい'],
        ['未満 / 超', 'その数を含まない：20未満 = 19 以下（整数の場合）、8超（または 8を超える）= 9 以上'],
        ['〜こと / 〜とする', '要求事項や決定事項を表す、仕様書特有の文末表現。どちらも「must / shall（〜しなければならない）」として読む']
      ],
      pitfalls: [
        '古い版を読んでしまうこと。必ず最初に 版数 と 改訂履歴 を確認します。',
        '未満 を 以下 と同じに扱うこと。境界で 1 つずれるバグになります。',
        '備考 を読み飛ばすこと。「ハイフンなし」「翌日以降」のようなルールは備考にあることが多いです。',
        '未定 や 要確認 を見たときに、質問せずに推測すること。'
      ],
      uses: [
        'テストケースの作成：「8以上、20未満」なら境界値 7、8、19、20。',
        '〜場合 のルールを、入力チェックのコードやエラーメッセージに落とし込む。',
        '仕様書のフラグをすべて拾い、確認事項（質問）の一覧を作る。'
      ],
      interview: [
        { q: '仕様書に「備考は200文字以内とすること」とあります。200 文字は許されますか？', a: 'はい。以内（inai）はその数を含むので、200 文字ちょうどまで許されます。' },
        { q: '郵便番号の項目で、半角数字 とはどういう意味ですか？', a: '半角の数字（ASCII の 0〜9）です。１２３ のような全角数字は、仕様書の指定に従って拒否するか変換します。' }
      ]
    },
    'status-updates': {
      facts: [
        ['進捗報告', '定期的な進捗の報告。週次が多く、メールで送るか、定例 会議のスライドにする'],
        ['〇 △ ×', '日本の文書でよく使うステータス記号：〇 良い／順調、△ 一部／要注意、× だめ／問題あり'],
        ['人日 ninnichi', '工数の一般的な単位で、1 人が 1 日でする作業量（人月 ningetsu＝1 人が 1 か月でする作業量 も使う）'],
        ['見込み mikomi', '事実に基づく見通し。約束より柔らかく、推測より確か'],
        ['リカバリ策', 'スケジュールを取り戻す計画：人を増やす、順番を変える、合意のうえで範囲を減らす']
      ],
      pitfalls: [
        '背景説明から始めて、遅れを最後に埋もれさせること。',
        '具体的なリカバリ策の代わりに「頑張ります」 (I will try hard) と言うこと。',
        '進捗率を感覚で報告すること。タスクと重みを示しましょう。',
        '悪い知らせを週次報告まで抱えておくこと。わかった時点で PM に伝えましょう。'
      ],
      uses: [
        '顧客 PM への週次メール。同じ文面が 定例 の 進捗 の枠にもなる。',
        'チャットでの毎日の一行報告：「本日：予約画面 70% → 80%。予定通りです。」',
        '早めのエスカレーション：「〜の件で遅れが出そうです。15分ほどご相談できますか。」'
      ],
      interview: [
        { q: '3 日遅れています。全体状況 の行には何を書きますか？', a: '記号（△ または ×）、遅れの大きさ（3日の遅れ）、マイルストーンが動くかどうかです。例：「リリース日は予定通りの見込みです」と書き、その下にリカバリ策を示します。' },
        { q: '予定です と 見込みです の違いは何ですか？', a: '予定 は計画（そうするつもりのこと）、見込み は事実に基づいて今予想していることです。そのため、リリース日のような予測に向いています。' }
      ]
    }
  });
})();
