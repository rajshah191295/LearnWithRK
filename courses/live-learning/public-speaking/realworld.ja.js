/* Public Speaking track: Real-world lessons (level 'pro'): bad news at an all-hands, speaking at work in Japan,
 * panels and moderating. Stage is 800 x 450 px. NOTES panel lines are looked up by fixed keys (N.at).
 * Every step paints its full end state (K.paint), so a deep link lands on the same picture as playback.
 * Every class and id starts with pbs (CSS: realworld.css; shared kit in core.css).
 * People, companies, events and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  /* fmt('{0} of {1}', a, b): whole sentences stay one string, so they translate as one */
  var fmt = function (s) { var g = arguments; return s.replace(/\{(\d)\}/g, function (m, i) { return g[+i + 1]; }); };
  var notes = function (name, rows) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var j = keys.indexOf(arguments[k]);
          if (j < 0 || !arguments[k]) throw new Error(name + ': note key not found: ' + arguments[k]);
          out.push(j);
        }
        return out;
      }
    };
  };
  /* kit('pbs1a-'): it() places an item (hidden at first) and remembers its id; paint(a, 'x y') shows exactly x and y */
  var kit = function (pre) {
    var ids = [];
    var P = function (s) { return s.split(' ').filter(Boolean).map(function (x) { return pre + x; }); };
    return {
      it: function (id, x, y, html, o) { o = o || {}; ids.push(pre + id); o.cls = (o.cls || '') + ' hidden'; return I(pre + id, x, y, html, o); },
      P: function (s) { return P(s).join(' '); },
      paint: function (a, shown) {
        var on = P(shown);
        var off = ids.filter(function (id) { return on.indexOf(id) < 0; });
        if (off.length) a.hide(off.join(' '));
        if (on.length) a.show(on.join(' '));
      }
    };
  };
  var moralHtml = function (text) { return '<span>' + text + '</span>'; };
  /* a small person: body, head, eyes and three mouths (ok / happy / sad) */
  var FIG = '<svg class="pbs-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="pbs-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/><circle class="pbs-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="pbs-eye" cx="27" cy="18.5" r="1.8"/><circle class="pbs-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="pbs-mo pbs-mo-ok" d="M27 26.5 L37 26.5"/><path class="pbs-mo pbs-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="pbs-mo pbs-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var figHtml = function (name, role) { return FIG + '<b>' + name + '</b><small>' + role + '</small>'; };
  var mood = function (a, id, m) { a.rm(id, 'pbs-hap pbs-sad'); if (m) a.add(id, 'pbs-' + m); };

  var S = [];

  /* ======================= 1. Bad News at an All-Hands ======================= */
  (function () {
    var K = kit('pbs4a-'), it = K.it;
    var N = notes('all-hands-news', [
      ['h', '# 全社集会で悪いニュースを伝える'],
      ['h1', '早く、平易に、計画とともに言う'],
      ['', ''],
      ['bf', '# 集会の前に'],
      ['bf1', '- チームリーダーと影響を受けるチームに先に伝える'],
      ['bf2', '- 見出しを平易な 1 文で書く'],
      ['', ''],
      ['or', '# 順番'],
      ['or1', '- 1. 見出し：何が変わったか'],
      ['or2', '- 2. 理由を平易な言葉で'],
      ['or3', '- 3. あなたにとって何を意味するか'],
      ['or4', '- 4. 次に何が起きるか、日付付きで'],
      ['or5', '- 5. まだわかっていないこと'],
      ['', ''],
      ['de', '# 伝え方'],
      ['de1', '- ジョークなし、ごまかしなし、責任転嫁なし'],
      ['de2', '- 見出しのあとに間をおく'],
      ['', ''],
      ['qa', '# Q&A'],
      ['qa1', '- いちばん難しい質問から受ける'],
      ['qa2', '- 守れる約束だけをする'],
      ['', ''],
      ['tk', '# まとめ'],
      ['tk1', '- 平易に、早く、計画と正直な空白とともに']
    ]);
    var STAFF = 120, DOTS = 20, PER = STAFF / DOTS, BEFORE = 13, AFTER = 6;
    var D0 = Date.UTC(2027, 3, 14), D1 = Date.UTC(2027, 5, 9);
    var WEEKS = (D1 - D0) / 864e5 / 7, FIX = 6, TEST = 2;
    var pc = function (n) { return Math.round(n / DOTS * 100); };
    if (PER !== 6 || WEEKS !== 8 || FIX + TEST !== WEEKS || pc(BEFORE) !== 65 || pc(AFTER) !== 30) throw new Error('all-hands-news: data drifted');
    var BLOCKS = [
      ['1 · 見出し', 'Kitebay Go のリリースは 4 月 14 日ではなく 6 月 9 日です。'],
      ['2 · 理由', fmt('セキュリティレビューでログインの不具合が見つかりました。きちんと直すのに {0} 週間、テストにさらに {1} 週間かかります。', FIX, TEST)],
      ['3 · あなたへ', '営業は 6 月までベータ版でデモを。サポートの研修は 5 月に移ります。'],
      ['4 · 次', '修正完了 5 月 26 日 · 毎週月曜に報告 · リリース 6 月 9 日。'],
      ['5 · まだ不明', '大阪のパートナー向けリリースも延びるかどうか。4 月 30 日までに回答します。']
    ];
    var dots = '';
    for (var d = 0; d < DOTS; d++) dots += '<i id="pbs4a-d' + d + '"></i>';
    var html =
      it('ttl', 20, 8, fmt('Kitebay Systems · 全社集会 · 社員 {0} 人 · 話し手：プロダクト責任者の Sana', STAFF), { cls: 'pbs-lab' }) +
      it('tl', 20, 30, '<div class="hd">リリース日</div><div class="pbs4a-tl"><span class="pbs4a-m">4 月</span><span class="pbs4a-m">5 月</span><span class="pbs4a-m">6 月</span>' +
        '<b class="pbs4a-pin" id="pbs4a-pin">リリース</b></div><div class="pbs-cap" id="pbs4a-tc"></div>', { w: 250, cls: 'card gray' }) +
      it('mood', 20, 160, '<div class="hd">' + fmt('不安？ · ● = {0} 人', PER) + '</div><div class="pbs4a-dots">' + dots + '</div>' +
        '<div class="pbs-cap" id="pbs4a-mc"></div>', { w: 250, cls: 'card amber' }) +
      it('pre', 20, 282, '<div class="hd">先に聞くのは誰か</div><span class="chip blue">09:00 チームリーダー</span> <span class="chip blue">09:30 営業とサポート</span> <span class="chip green">11:00 全社集会</span>', { w: 250, cls: 'card blue' }) +
      it('draft', 290, 30, '<div class="hd">最初の下書き</div><div class="pbs4a-sl">1 · 今四半期は大きく前進！</div><div class="pbs4a-sl">2–8 · 新機能、グラフ、感謝</div>' +
        '<div class="pbs4a-sl pbs4a-bad">9 · 「スケジュールの一部調整」</div>', { w: 490, cls: 'card red' }) +
      BLOCKS.map(function (b, i) {
        return it('b' + i, 290, 30 + i * 56, '<div class="hd">' + b[0] + '</div>' + b[1], { w: 490, cls: 'card ' + ['red', 'gray', 'blue', 'green', 'purple'][i] + ' pbs4a-blk' });
      }).join('') +
      it('spin', 290, 326, '<span class="chip red">✗「ワクワクするチャンス」</span> <span class="chip red">✗「セキュリティのせいで遅れた」</span> <span class="chip green">✓ 間 · 3 秒</span>', { w: 490, cls: 'pbs-chips' }) +
      it('q', 290, 326, '<b>「ボーナスの目標は変わりますか？」</b> → 「いいえ。今年の目標はそのままです。金曜までに書面で確認します。」', { w: 490, cls: 'pbs-box purple' }) +
      I('pbs4a-moral', 0, 398, moralHtml('平易に、早く、計画と正直な空白とともに'), { w: 800, cls: 'moral hidden' });
    var mood = function (a, n) {
      for (var k = 0; k < DOTS; k++) a[k < n ? 'add' : 'rm']('pbs4a-d' + k, 'pbs4a-w');
      a.text('pbs4a-mc', fmt('{1} 個中 {0} 個が不安（{2}%）', n, DOTS, pc(n)));
    };
    var date = function (a, moved) {
      a[moved ? 'add' : 'rm']('pbs4a-pin', 'pbs4a-moved');
      a.text('pbs4a-tc', moved ? fmt('4 月 14 日 → 6 月 9 日：<b>{0} 週間</b>遅れ', WEEKS) : '予定：4 月 14 日');
      tone(a, 'pbs4a-tl', moved ? 'red' : 'gray');
    };
    var blocks = function (n) { return [0, 1, 2, 3, 4].slice(0, n).map(function (k) { return 'b' + k; }).join(' '); };
    S.push({
      level: 'pro', id: 'all-hands-news', title: '全社集会で悪いニュースを伝える', pillar: 'リーダーシップ', file: 'all-hands-news.md',
      tag: 'リリースが 8 週間延びます。<b>早く平易に</b>、決まった順番で、日付と正直な空白を添えて伝え、難しい質問を受けましょう。',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h', 'h1'), say: fmt('Kitebay の新アプリは 4 月 14 日から 6 月 9 日に延期しなければなりません。うわさはすでに広がり、集会の前に社員の <b>{0}%</b> が不安だと答えています。', pc(BEFORE)), run: function (a) {
          K.paint(a, 'ttl tl mood'); date(a, false); mood(a, BEFORE);
        }, wait: 4000 },
        { line: N.at('bf', 'bf1'), say: 'Sana はまず<b>チームリーダーに</b>伝え、次に今日顧客に答えなければならない営業とサポートに伝えます。誰もうわさで知ることはありません。', run: function (a) {
          K.paint(a, 'ttl tl mood pre'); date(a, false); mood(a, BEFORE);
        }, wait: 3800 },
        { line: N.at('bf2'), say: '最初の下書きでは、9 枚目に「スケジュールの調整」として隠れていました。みんなは 8 枚のスライドの間、落とし穴を待つことになります。', run: function (a) {
          K.paint(a, 'ttl tl mood pre draft'); date(a, false); mood(a, BEFORE);
        }, wait: 3800 },
        { line: N.at('or', 'or1'), say: '彼女は書き直します。<b>見出しが最初</b>、両方の日付を入れた平易な 1 文です。', run: function (a) {
          K.paint(a, 'ttl tl mood pre ' + blocks(1)); date(a, true); mood(a, BEFORE);
        }, wait: 3800 },
        { line: N.at('or2'), say: fmt('次に<b>理由</b>を平易な言葉で：ログインの不具合、きちんと直すのに {0} 週間、テストに {1} 週間。専門用語も言い訳もなしです。', FIX, TEST), run: function (a) {
          K.paint(a, 'ttl tl mood pre ' + blocks(2)); date(a, true); mood(a, BEFORE);
        }, wait: 4000 },
        { line: N.at('or3'), say: '次は<b>あなたにとっての意味</b>を、チームごとに。多くの人が本当に聞きに来たのはここです。', run: function (a) {
          K.paint(a, 'ttl tl mood pre ' + blocks(3)); date(a, true); mood(a, BEFORE);
        }, wait: 3800 },
        { line: N.at('or4', 'or5'), say: 'それから<b>日付付き</b>の計画と、<b>まだわからないこと</b>を、答えの期日とともに。正直な空白は、完璧な話より信頼を生みます。', run: function (a) {
          K.paint(a, 'ttl tl mood pre ' + blocks(5)); date(a, true); mood(a, BEFORE);
        }, wait: 4200 },
        { line: N.at('de', 'de1', 'de2'), say: 'ごまかしなし、セキュリティチームのせいにしない、ジョークなし。見出しのあとに<b>間をおき</b>、受け止める時間をつくります。', run: function (a) {
          K.paint(a, 'ttl tl mood pre spin ' + blocks(5)); date(a, true); mood(a, BEFORE);
        }, wait: 4000 },
        { line: N.at('qa', 'qa1', 'qa2'), say: fmt('いちばん難しい質問から受け、自分がコントロールできることだけを約束します。集会後のアンケートでは、不安が {0}% から <b>{1}%</b> に下がりました。', pc(BEFORE), pc(AFTER)), run: function (a) {
          K.paint(a, 'ttl tl mood pre q ' + blocks(5)); date(a, true); mood(a, AFTER);
        }, wait: 4400 },
        { line: N.at('tk', 'tk1'), say: '悪いニュースは時間とともに悪化します。<b>早く平易に</b>言い、日付付きの計画を示し、わからないことには正直でいましょう。', run: function (a) {
          K.paint(a, 'ttl tl mood pre q moral ' + blocks(5)); date(a, true); mood(a, AFTER);
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 2. Speaking at Work in Japan ======================= */
  (function () {
    var K = kit('pbs4b-'), it = K.it;
    var N = notes('speaking-japan', [
      ['h', '# 日本の職場で話す'],
      ['h1', 'スキルは同じ、儀式が違う'],
      ['', ''],
      ['ch', '# 朝礼：朝のミーティングでの話'],
      ['ch1', '- 多くは 1〜3 分、メンバーが順番に'],
      ['ch2', '- あいさつ、話題、短いエピソード、学び、「以上です」'],
      ['', ''],
      ['si', '# 自己紹介'],
      ['si1', '- 名前、チーム、役割を 1 行で'],
      ['si2', '- 「よろしくお願いします」とおじぎで締める'],
      ['', ''],
      ['qa', '# 日本の会場での Q&A'],
      ['qa1', '- 大きな会場では、最初は手がほとんど挙がらないことも'],
      ['qa2', '- 最初の質問を司会者と決めておく'],
      ['qa3', '- チャット、カード、終了後の会話を用意する'],
      ['', ''],
      ['in', '# 通訳と一緒に'],
      ['in1', '- 短く区切って話し、間をおく'],
      ['in2', '- 逐次通訳では時間がおよそ 2 倍になる'],
      ['in3', '- スライドと重要な用語を事前に送る'],
      ['', ''],
      ['tk', '# まとめ'],
      ['tk1', '- 儀式を尊重し、静かな会場と通訳に備える']
    ]);
    var SEG = [5, 10, 25, 15, 5], LBL = ['おはようございます', '話題', 'ストーリー', '学び', '以上です'], TONE = ['gray', 'blue', 'amber', 'green', 'gray'];
    var CHOREI = SEG.reduce(function (s, v) { return s + v; }, 0);
    var ROOM = 40, CHAT = 7, AFTER = 4, SLOT = 20, CONTENT = SLOT / 2, CHUNKS = 5;
    if (CHOREI !== 60 || CONTENT !== 10 || ROOM % 10 !== 0) throw new Error('speaking-japan: data drifted');
    var segHtml = SEG.map(function (s, i) {
      return '<b class="pbs4b-seg ' + TONE[i] + '" style="flex:' + s + ' 1 auto" id="pbs4b-sg' + i + '"><span>' + LBL[i] + '</span><em>' + fmt('{0} s', s) + '</em></b>';
    }).join('');
    var dots = '';
    for (var d = 0; d < ROOM; d++) dots += '<i id="pbs4b-d' + d + '"></i>';
    var turns = '';
    for (var c = 0; c < CHUNKS * 2; c++) turns += '<i class="' + (c % 2 ? 'pbs4b-ip' : 'pbs4b-me') + '" id="pbs4b-t' + c + '"></i>';
    var html =
      it('spk', 30, 30, figHtml('Alex', 'エンジニア'), { w: 64, cls: 'pbs-fig blue' }) +
      it('cho', 130, 20, '<div class="hd">' + fmt('朝礼スピーチ · {0} 秒', CHOREI) + '</div><div class="pbs4b-bar">' + segHtml + '</div>' +
        '<div class="pbs-cap">話題：今週の電車の遅れ → 雨の日は 10 分早く出る</div>', { w: 650, cls: 'card gray' }) +
      it('si', 20, 140, '<div class="hd">自己紹介</div>' +
        '<div class="pbs4b-li">「Alex Moreau です。」</div><div class="pbs4b-li">決済チーム、バックエンド担当</div>' +
        '<div class="pbs4b-li">「API の速度なら聞いてください。」</div><div class="pbs4b-li pbs4b-jp">よろしくお願いします + おじぎ</div>', { w: 230, cls: 'card purple' }) +
      it('qa', 270, 140, '<div class="hd">' + fmt('Q&amp;A · {0} 人', ROOM) + '</div><div class="pbs4b-dots">' + dots + '</div><div class="pbs-cap" id="pbs4b-qc"></div>', { w: 250, cls: 'card amber' }) +
      it('ip', 540, 140, '<div class="hd">通訳と一緒に</div><div class="pbs4b-turns">' + turns + '</div>' +
        '<div class="pbs4b-key"><span class="pbs4b-me"></span>Alex <span class="pbs4b-ip"></span>通訳</div><div class="pbs-cap" id="pbs4b-ic"></div>', { w: 240, cls: 'card blue' }) +
      it('note', 20, 330, '習慣は会社やチームによって違います。まずいくつか朝礼を見て、何が普通か同僚に聞きましょう。', { w: 760, cls: 'pbs-box gray' }) +
      I('pbs4b-moral', 0, 398, moralHtml('儀式を尊重し、静かな会場と通訳に備えよう'), { w: 800, cls: 'moral hidden' });
    var segs = function (a, n) { for (var k = 0; k < SEG.length; k++) a[k < n ? 'rm' : 'add']('pbs4b-sg' + k, 'pbs-dim'); };
    var hands = function (a, n, cap) {
      for (var k = 0; k < ROOM; k++) a[k < n ? 'add' : 'rm']('pbs4b-d' + k, 'pbs4b-up');
      a.text('pbs4b-qc', cap);
    };
    var talk = function (a, n, cap) {
      for (var k = 0; k < CHUNKS * 2; k++) a[k < n ? 'add' : 'rm']('pbs4b-t' + k, 'pbs4b-on');
      a.text('pbs4b-ic', cap);
    };
    var QA0 = '質問はありますか？ …（沈黙）';
    var QA1 = '司会者が最初に質問し、続いて 3 人が手を挙げる';
    var QA2 = fmt('挙手 3 · チャット {0} · 終了後に {1} 人', CHAT, AFTER);
    var IP1 = '短い区切り → 間 → 通訳';
    var IP2 = fmt('{0} 分の枠に入る内容は約 {1} 分', SLOT, CONTENT);
    S.push({
      level: 'pro', id: 'speaking-japan', title: '日本の職場で話す', pillar: '日本', file: 'speaking-japan.md',
      tag: '<b>朝礼</b>の話、自己紹介、静かな Q&amp;A、<b>通訳</b>との仕事。同じスキルを日本の職場に合わせます。',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h', 'h1'), say: 'Alex は Sakura Systems の東京オフィスに入ったばかりです。話すのは上手ですが、話すことにまつわる<b>儀式</b>は初めてです。', run: function (a) {
          K.paint(a, 'spk'); mood(a, 'pbs4b-spk', null);
        }, wait: 3400 },
        { line: N.at('ch', 'ch1'), say: '多くのチームは<b>朝礼</b>、つまり朝のミーティングで一日を始めます。メンバーが順番に短い話をし、多くは 1〜3 分です。', run: function (a) {
          K.paint(a, 'spk cho'); segs(a, 0);
        }, wait: 3800 },
        { line: N.at('ch2'), say: fmt('{0} 秒のよくある型：あいさつ、小さな話題、短いエピソード、学び、そして締めの「以上です」。', CHOREI), run: function (a) {
          K.paint(a, 'spk cho'); segs(a, 0);
          if (a.instant) { segs(a, SEG.length); return; }
          SEG.forEach(function (s, k) { a.later(450 * k, function () { segs(a, k + 1); }); });
        }, wait: 4200 },
        { line: N.at('si', 'si1', 'si2'), say: '<b>自己紹介</b>は短く：名前、チーム、役割を 1 行で、そして「よろしくお願いします」と軽くおじぎ。', run: function (a) {
          K.paint(a, 'spk cho si'); segs(a, SEG.length);
        }, wait: 4000 },
        { line: N.at('qa', 'qa1'), say: fmt('{0} 人の社内技術勉強会で「質問はありますか？」と聞きます。沈黙。大きな会場では、最初の 1 人になるのをためらう人が多いのです。', ROOM), run: function (a) {
          K.paint(a, 'spk cho si qa'); segs(a, SEG.length); hands(a, 0, QA0); mood(a, 'pbs4b-spk', 'sad');
        }, wait: 4000 },
        { line: N.at('qa2'), say: '次の回では、<b>最初の質問を司会者と</b>決めておきます。誰かが最初に聞くと、さらに 3 人が手を挙げます。', run: function (a) {
          K.paint(a, 'spk cho si qa'); segs(a, SEG.length); hands(a, 3, QA1); mood(a, 'pbs4b-spk', null);
        }, wait: 3800 },
        { line: N.at('qa3'), say: fmt('さらに<b>チャットチャンネル</b>を開き、終了後も残ります。チャットに {0} 件の質問が届き、{1} 人が直接聞きに来ます。', CHAT, AFTER), run: function (a) {
          K.paint(a, 'spk cho si qa'); segs(a, SEG.length); hands(a, 3, QA2); mood(a, 'pbs4b-spk', 'hap');
        }, wait: 4200 },
        { line: N.at('in', 'in1'), say: '顧客訪問では<b>通訳</b>と一緒に話します。1〜2 文話して間をおき、通訳が続けるのを待ちます。', run: function (a) {
          K.paint(a, 'spk cho si qa ip'); segs(a, SEG.length); hands(a, 3, QA2); mood(a, 'pbs4b-spk', 'hap');
          if (a.instant) { talk(a, CHUNKS * 2, IP1); return; }
          talk(a, 0, IP1); for (var k = 0; k < CHUNKS * 2; k++) (function (k) { a.later(300 * k, function () { talk(a, k + 1, IP1); }); })(k);
        }, wait: 4200 },
        { line: N.at('in2', 'in3'), say: fmt('どの区切りも 2 回話されるので、<b>{0} 分</b>の枠に入る彼の内容は約 <b>{1} 分</b>だけです。スライドと重要な用語は事前に送ります。', SLOT, CONTENT), run: function (a) {
          K.paint(a, 'spk cho si qa ip note'); segs(a, SEG.length); hands(a, 3, QA2); talk(a, CHUNKS * 2, IP2); mood(a, 'pbs4b-spk', 'hap');
        }, wait: 4400 },
        { line: N.at('tk', 'tk1'), say: '基本のスキルは変わりません。<b>儀式を尊重し</b>、静かな会場に備え、通訳が入るときは内容を半分にしましょう。', run: function (a) {
          K.paint(a, 'spk cho si qa ip note moral'); segs(a, SEG.length); hands(a, 3, QA2); talk(a, CHUNKS * 2, IP2); mood(a, 'pbs4b-spk', 'hap');
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 3. Panels: Speaking and Moderating ======================= */
  (function () {
    var K = kit('pbs4c-'), it = K.it;
    var N = notes('panel-moderate', [
      ['h', '# パネル：登壇とモデレート'],
      ['h1', 'パネルは聴衆も参加できる会話'],
      ['', ''],
      ['mo', '# モデレーターの計画'],
      ['mo1', '- パネリストに事前説明：テーマ、質問、時間配分'],
      ['mo2', '- 紹介は短く 1 人 1 行、経歴の読み上げはしない'],
      ['mo3', '- 時間を守り、発言時間を公平に'],
      ['', ''],
      ['st', '# 舵取り'],
      ['st1', '- 名前を呼んで聞き、最初に答える人を変える'],
      ['st2', '- 丁寧に割って入る：「ここで Mei さんにも聞いてみましょう」'],
      ['st3', '- 約 3 分の 1 を聴衆の質問に残す'],
      ['', ''],
      ['pa', '# パネリストとして'],
      ['pa1', '- 60〜90 秒で、要点は 1 つ'],
      ['pa2', '- ほかの人の発言に重ねる：「Ken さんの話に付け加えると…」'],
      ['pa3', '- 人ではなく考えに反対する'],
      ['', ''],
      ['cl', '# 締め'],
      ['cl1', '- 1 人 1 行：会場が持ち帰ること'],
      ['', ''],
      ['tk', '# まとめ'],
      ['tk1', '- 時間を計画し、発言を分け合い、持ち帰りで締める']
    ]);
    var AG = [['紹介', 5, 'gray'], ['ディスカッション', 22, 'blue'], ['聴衆の Q&A', 15, 'amber'], ['締め', 3, 'green']];
    var TOTAL = AG.reduce(function (s, x) { return s + x[1]; }, 0);
    var PAN = ['Ken', 'Mei', 'Tom'];
    var EARLY = [6, 2, 2], FINAL = [8, 7, 7];
    var sum = function (v) { return v.reduce(function (s, x) { return s + x; }, 0); };
    if (TOTAL !== 45 || Math.round(AG[2][1] / TOTAL * 3) !== 1 || sum(EARLY) !== 10 || sum(FINAL) !== AG[1][1]) throw new Error('panel-moderate: data drifted');
    var SC = 16;   // px per minute on the agenda bar (45 min = 720 px)
    var html =
      it('ttl', 20, 8, fmt('DevHarbor Tokyo · {0} 分のパネル · 「カスタマーサポートの AI」', TOTAL), { cls: 'pbs-lab' }) +
      it('ag', 20, 30, '<div class="pbs4c-ag">' + AG.map(function (x, i) {
        return '<b class="pbs4c-seg ' + x[2] + '" id="pbs4c-a' + i + '" style="width:' + (x[1] * SC) + 'px"><span>' + x[0] + '</span><em>' + fmt('{0} 分', x[1]) + '</em></b>';
      }).join('') + '</div>', { w: 760, cls: 'card gray' }) +
      it('rina', 30, 128, figHtml('Rina', 'モデレーター'), { w: 64, cls: 'pbs-fig purple' }) +
      PAN.map(function (p, i) { return it('p' + i, 150 + i * 110, 128, figHtml(p, ['CTO', 'サポート責任者', '創業者'][i]), { w: 64, cls: 'pbs-fig ' + ['blue', 'green', 'amber'][i] }); }).join('') +
      it('bub', 70, 92, '', { w: 300, cls: 'pbs-bub pbs-bl purple' }) +
      it('brief', 20, 230, '<div class="hd">1 週間前の事前説明</div>テーマ · 質問 5 つ · 時間配分 · 30 分の通話', { w: 380, cls: 'card purple' }) +
      it('air', 450, 110, '<div class="hd" id="pbs4c-ah"></div>' + PAN.map(function (p, i) {
        return '<div class="pbs-bar"><span>' + p + '</span><i><em id="pbs4c-w' + i + '" class="' + ['blue', 'green', 'amber'][i] + '"></em></i><b id="pbs4c-v' + i + '"></b></div>';
      }).join(''), { w: 330, cls: 'card gray' }) +
      it('tip', 20, 300, '', { w: 760, cls: 'pbs-box blue' }) +
      I('pbs4c-moral', 0, 398, moralHtml('時間を計画し、発言を分け合い、持ち帰りで締めよう'), { w: 800, cls: 'moral hidden' });
    var air = function (a, v, head, t) {
      var tot = sum(v);
      v.forEach(function (m, i) { a.css('pbs4c-w' + i, 'width', Math.round(m / tot * 100) + '%'); a.text('pbs4c-v' + i, fmt('{0} 分', m)); });
      a.text('pbs4c-ah', head); tone(a, 'pbs4c-air', t);
    };
    var agenda = function (a, n, now) { for (var k = 0; k < AG.length; k++) { a[k < n ? 'rm' : 'add']('pbs4c-a' + k, 'pbs-dim'); a[k === now ? 'add' : 'rm']('pbs4c-a' + k, 'pbs4c-now'); } };
    var say = function (a, html) { a.text('pbs4c-bub', html); };
    var tip = function (a, html, t) { a.text('pbs4c-tip', html); tone(a, 'pbs4c-tip', t); };
    var FIG = 'rina p0 p1 p2';
    var H1 = fmt('発言時間、最初の {0} 分', sum(EARLY)), H2 = fmt('発言時間、ディスカッション全体（{0} 分）', sum(FINAL));
    S.push({
      level: 'pro', id: 'panel-moderate', title: 'パネル：登壇とモデレート', pillar: 'イベント', file: 'panel-moderate.md',
      tag: '良いパネルは計画されています。事前説明、時間配分、公平な<b>発言時間</b>、聴衆のための余地。パネリストは答えを短くし、互いの話に重ねます。',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h', 'h1'), say: fmt('Rina は東京の開発者カンファレンスで {0} 分のパネルを司会します。ゲストは Ken、Mei、Tom の 3 人です。', TOTAL), run: function (a) {
          K.paint(a, 'ttl ' + FIG); agenda(a, 0, -1);
        }, wait: 3600 },
        { line: N.at('mo', 'mo1'), say: '1 週間前、30 分の通話で<b>パネリストに事前説明</b>をします。テーマ、5 つの質問、時間配分。ステージで驚くことはありません。', run: function (a) {
          K.paint(a, 'ttl brief ' + FIG); agenda(a, 0, -1);
        }, wait: 3800 },
        { line: N.at('mo2'), say: 'ステージでの紹介は<b>1 人 1 行</b>。名前、役割、ここにいる理由です。経歴を読み上げる人はいません。', run: function (a) {
          K.paint(a, 'ttl ag bub ' + FIG); agenda(a, 1, 0); say(a, '「Mei さんは 40 人のサポートチームを率い、実際の問い合わせで AI を試してきました。」');
        }, wait: 4000 },
        { line: N.at('mo3'), say: fmt('時間配分：紹介 {0} 分、ディスカッション {1} 分、聴衆との Q&amp;A {2} 分、締め {3} 分。', AG[0][1], AG[1][1], AG[2][1], AG[3][1]), run: function (a) {
          K.paint(a, 'ttl ag ' + FIG); agenda(a, 4, -1);
        }, wait: 4000 },
        { line: N.at('st', 'st1'), say: fmt('開始 10 分で、Ken が <b>{1} 分中 {0} 分</b>話しています。Rina は次の質問を名前を呼んで Mei に振り、Ken がまた最初に答えないようにします。', EARLY[0], sum(EARLY)), run: function (a) {
          K.paint(a, 'ttl ag air ' + FIG); agenda(a, 4, 1); air(a, EARLY, H1, 'red');
        }, wait: 4200 },
        { line: N.at('st2'), say: 'Ken が長い話を始めると、彼女は<b>丁寧に割って入ります</b>。「いい例ですね。ここで Mei さんにも聞いてみましょう」。最後には発言時間が公平になります。', run: function (a) {
          K.paint(a, 'ttl ag air bub ' + FIG); agenda(a, 4, 1); air(a, FINAL, H2, 'green'); say(a, '「Ken さん、いい例ですね。ここで Mei さんにも聞いてみましょう。」');
        }, wait: 4200 },
        { line: N.at('st3'), say: fmt('パネルの約 3 分の 1 にあたる <b>{0} 分</b>を聴衆に残します。聴衆の質問は、いちばん良い部分になることが多いのです。', AG[2][1]), run: function (a) {
          K.paint(a, 'ttl ag air ' + FIG); agenda(a, 4, 2); air(a, FINAL, H2, 'green');
        }, wait: 3800 },
        { line: N.at('pa', 'pa1', 'pa2'), say: '良いパネリストは<b>60〜90 秒</b>で要点を 1 つ答え、互いの話に重ねます。「Ken さんの話に付け加えると…」。', run: function (a) {
          K.paint(a, 'ttl ag air tip ' + FIG); agenda(a, 4, 2); air(a, FINAL, H2, 'green');
          tip(a, 'Mei：「Ken さんの話に付け加えると、AI が返信の下書きを作っても、送るのは人です。」<b> · 70 秒 · 要点 1 つ</b>', 'blue');
        }, wait: 4200 },
        { line: N.at('pa3', 'cl', 'cl1'), say: 'Tom は Ken ではなく、<b>考え</b>に反対します。最後に Rina は、会場が持ち帰れる 1 行を各ゲストに求めます。', run: function (a) {
          K.paint(a, 'ttl ag air tip ' + FIG); agenda(a, 4, 3); air(a, FINAL, H2, 'green');
          tip(a, 'Tom：「私は違う見方です。難しいチケットではなく、簡単なものから始めるべきです。」→ 締め：1 人 1 つの持ち帰り', 'green');
        }, wait: 4200 },
        { line: N.at('tk', 'tk1'), say: 'パネルがうまくいくのは、誰かが<b>時間を計画し</b>、発言を公平に分け合い、時間切れではなく持ち帰りで締めるときです。', run: function (a) {
          K.paint(a, 'ttl ag air tip moral ' + FIG); agenda(a, 4, -1); air(a, FINAL, H2, 'green');
          tip(a, 'Tom：「私は違う見方です。難しいチケットではなく、簡単なものから始めるべきです。」→ 締め：1 人 1 つの持ち帰り', 'green');
        }, wait: 3600 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'all-hands-news': {
      facts: [
        ['全社集会（タウンホール）', '会社や部門全体の集まり。経営陣からの報告と自由な Q&A があることが多い'],
        ['カスケード（段階的な伝達）', '全員より少し前に、リーダーと最も影響を受けるチームに伝え、質問に答えられるようにすること'],
        ['見出しを最初に', '良いニュースのあとではなく、最初に変化を平易な 1 文で伝える'],
        ['わかっていること / わからないこと', '何が決まり、何が決まっていないか、未決の点にいつ答えるかをはっきり言う'],
        ['フォローアップ', '集会のすぐあとに送る、書面の要約と約束した答え']
      ],
      pitfalls: [
        '良いニュースのスライドのあとにニュースを埋もれさせる：人は情報をもらったのではなく、操られたと感じる。',
        '会場が不誠実と受け取るごまかしの言葉（「ワクワクするチャンス」）。',
        '人前でほかのチームや個人を責める。',
        '「誰も影響を受けません」のように、コントロールできないことを約束する。'
      ],
      uses: [
        '遅延、予算削減、組織再編、サービス障害。',
        '運営会議で、マイルストーンの遅れを顧客に伝える。',
        'リリースの失敗や失注のあとのチームミーティング。'
      ],
      interview: [
        { q: '部門全体にプロジェクトの遅れをどう発表しますか？', a: 'まずリーダーと影響を受けるチームに伝え、変化を 1 文で切り出し、理由を平易に説明し、各チームにとっての意味を言い、日付付きの計画を示し、まだ決まっていないことを認め、いちばん難しい質問から受けます。' },
        { q: 'まだ答えてはいけない質問をされました。何と言いますか？', a: 'まだお伝えできないと正直に言い、いつ、どのように共有されるかを説明し、推測やほのめかしは避けます。' }
      ]
    },
    'speaking-japan': {
      facts: [
        ['朝礼（chōrei）', '多くの日本の職場で行われる朝のミーティング。メンバーが順番に短い話をする職場もある'],
        ['自己紹介（jiko shōkai）', '名前、チームや会社、役割について少し。普通は短い'],
        ['よろしくお願いします', '紹介やお願いを締めるときに使う決まり文句。英語にぴったりの訳はない'],
        ['以上です', '「以上です」：職場で報告や短い話を締めるよくある言い方'],
        ['逐次通訳', '話し手が区切り、そのあと通訳が話す。1 人で話すときのおよそ 2 倍の時間がかかる']
      ],
      pitfalls: [
        '改まった場で、長くてジョークの多い自己紹介をする。',
        '「質問はありますか？」のあとの沈黙を、関心がないと受け取る。',
        '通訳が訳しきれない、慣用句とジョークだらけの長い文。',
        '通訳付きの 20 分の話を、20 分の内容として計画する。'
      ],
      uses: [
        '日本のチームでの最初の週：朝礼の当番と自己紹介。',
        '東京オフィスの社内技術発表や勉強会。',
        '逐次通訳を使う顧客訪問やセミナー。'
      ],
      interview: [
        { q: '日本の顧客チームに発表し、誰も質問しませんでした。どうしますか？', a: 'うまくいかなかったとは決めつけません。メールやチャットで質問を受けると伝え、終了後も気軽な質問のために残り、次回は場を開くために最初の質問を司会者と決めておきます。' },
        { q: '通訳を通して発表する準備はどうしますか？', a: 'スライドと重要な用語の一覧を事前に送り、話の前に通訳と会い、枠の約半分の内容で計画し、短く完結した区切りで間をおいて話します。' }
      ]
    },
    'panel-moderate': {
      facts: [
        ['モデレーター', 'パネルを進行する：紹介、質問、時間、公平な発言時間、聴衆の Q&A'],
        ['事前説明の通話', 'イベント前にパネリストとテーマ、質問、時間配分を合わせる短い通話'],
        ['発言時間（エアタイム）', '各パネリストが話す時間。モデレーターがおおよそ釣り合うようにする'],
        ['ブリッジング', '自分の意見を加える前に、ほかのパネリストの話に重ねる'],
        ['締めの一巡', '最後に各パネリストが短い持ち帰りを 1 つ言う']
      ],
      pitfalls: [
        '長い経歴の読み上げ：最初の質問の前に 5 分が消える。',
        'どの質問も、パネル全員に同じ順番で聞く。',
        '1 人のパネリストが独占する、またはモデレーターがゲストより話す。',
        '聴衆の質問の時間が残らない。'
      ],
      uses: [
        'カンファレンスのパネル、ミートアップ、社内イベント。',
        '複数の話し手がいる顧客ラウンドテーブルやウェビナー。',
        '採用イベントや、卒業生パネルのある大学での講演。'
      ],
      interview: [
        { q: 'パネルの司会中、1 人のゲストが独占しています。どうしますか？', a: '次の質問を名前を呼んで別のゲストに振り、独占しているゲストの話が長くなったら丁寧に割って入ります。「いい例ですね。ここで Mei さんにも聞いてみましょう」。事前説明の通話でも発言時間について伝えておきます。' },
        { q: 'パネリストとしてどう準備しますか？', a: 'テーマと聞かれそうな質問を把握し、それぞれに明確な要点 1 つとストーリー 1 つを用意し、答えは約 1 分にとどめ、締めの持ち帰りとして 1 行を準備します。' }
      ]
    }
  });
})();
