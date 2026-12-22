/* Cross-Cultural Collaboration track — Advanced lessons (level 'adv'):
 * remote teams across time zones, working in a shared second language, conflict across cultures.
 * Stage is 800 x 450 px. The right-hand panel is a NOTES panel (lang: 'notes'); each step highlights the
 * note line(s) it illustrates (0-indexed, looked up by text with `at`).
 * Every step paints its full end state (paint() shows exactly the listed items and hides the rest), so a
 * deep link or fast-forward lands on the same picture as live playback.
 * People are simple schematic SVG figures; all names, teams and companies are fictional.
 * CSS: advanced.css (every class and id prefixed cc3-). */
(function () {
  'use strict';
  var I = LL.item;

  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };

  /* step line lookup: at('text a', 'text b') -> index (or array of indexes) of the first note line containing each text */
  var finder = function (lines, name) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error('cross-cultural ' + name + ': note line not found: ' + arguments[k]);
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
  var sum = function (xs) { return xs.reduce(function (s, v) { return s + v; }, 0); };

  /* ---- a person: head, body, eyes, three mouths (ok / happy / sad), optional tie for managers ---- */
  var FIG = '<svg class="cc3-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="cc3-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<path class="cc3-tie" d="M32 40 L28.5 46 L32 58 L35.5 46 Z"/>' +
    '<circle class="cc3-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="cc3-eye" cx="27" cy="18.5" r="1.8"/><circle class="cc3-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="cc3-mo cc3-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="cc3-mo cc3-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="cc3-mo cc3-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, name, role, cls) {
    return I(id, x, y, FIG + '<b>' + name + '</b>' + (role ? '<small>' + role + '</small>' : ''), { w: 64, cls: 'cc3-fig ' + (cls || 'gray') + ' hidden' });
  };
  var mood = function (a, id, m) { a.rm(id, 'cc3-hap cc3-sad'); if (m) a.add(id, 'cc3-' + m); };
  /* speech bubble; tail: bl / br (down-left / down-right) */
  var bub = function (id, x, y, w, tail, cls) { return I(id, x, y, '', { w: w, cls: 'cc3-bub cc3-' + tail + ' ' + (cls || 'gray') + ' hidden' }); };
  var strip = function (id, x, y, w, cls) { return I(id, x, y, '', { w: w, cls: 'cc3-strip ' + (cls || 'purple') + ' hidden' }); };
  var li = function (html, cls) { return '<div class="cc3-li' + (cls ? ' ' + cls : '') + '">' + html + '</div>'; };

  var S = [];

  /* ======================= 1. Remote teams across time zones ======================= */
  var tzCode = [
    '# リモートチームとタイムゾーン',
    '東京 UTC+9 · ベンガルール UTC+5:30 · ベルリン UTC+1（冬時間）',
    '',
    '# 重なり時間を見つける',
    '- 全員の勤務時間を 1 つの時計（UTC）に並べる',
    '- 重なり時間 = 全員が勤務中の時間',
    '- 守る：意思決定と議論のために確保する',
    '',
    '# 非同期を基本に',
    '- 書き留める：決定・理由・担当者・次の一手',
    '- 終業時の引き継ぎメモ：完了 / 次 / ブロック中',
    '- 「フォロー・ザ・サン」：時計とともに仕事が移る',
    '',
    '# 公平な会議',
    '- 持ち回り：不便な時間帯を交代で担当する',
    '- 録画する：欠席者にはメモを共有する',
    '',
    '# 返信のルール',
    '- 返信期限を決める（例：1 営業日以内）',
    '- 緊急 = 電話、それ以外 = メッセージ',
    '- 勤務時間外を尊重する：予約送信を使う'
  ];
  var tzAt = finder(tzCode, 'remote-time-zones');
  /* [name, city, UTC offset in hours, tone]; everyone works 09:00–18:00 local */
  var TZ = [
    ['Haruki', '東京', 9, 'purple'],
    ['Priya', 'ベンガルール', 5.5, 'amber'],
    ['Lena', 'ベルリン', 1, 'blue']
  ];
  var TZ_DAY = [9, 18];
  var tzSpan = function (c) { return [TZ_DAY[0] - c[2], TZ_DAY[1] - c[2]]; };          /* working hours in UTC */
  var tzOver = function (list) {
    var lo = Math.max.apply(null, list.map(function (c) { return tzSpan(c)[0]; }));
    var hi = Math.min.apply(null, list.map(function (c) { return tzSpan(c)[1]; }));
    return hi > lo ? [lo, hi] : null;
  };
  var tzLen = function (s) { return s ? s[1] - s[0] : 0; };
  var tzFmt = function (h) { h = ((h % 24) + 24) % 24; var m = Math.round((h - Math.floor(h)) * 60); return ('0' + Math.floor(h)).slice(-2) + ':' + ('0' + m).slice(-2); };
  var TZ_ALL3 = tzOver(TZ);
  var TZ_PAIRS = [[0, 1], [1, 2], [0, 2]].map(function (p) { return { p: p, h: tzLen(tzOver([TZ[p[0]], TZ[p[1]]])) }; });
  /* hours of the day when at least one person is working (spans are contiguous here: 0–9, 3.5–12.5, 8–17) */
  var TZ_COVER = Math.max.apply(null, TZ.map(function (c) { return tzSpan(c)[1]; })) - Math.min.apply(null, TZ.map(function (c) { return tzSpan(c)[0]; }));
  if (tzLen(TZ_ALL3) !== 1 || TZ_ALL3[0] !== 8 || TZ_PAIRS[0].h !== 5.5 || TZ_PAIRS[1].h !== 4.5 || TZ_PAIRS[2].h !== 1 || TZ_COVER !== 17) throw new Error('remote-time-zones: overlap data');
  /* the "same moment" in step 1 */
  var TZ_NOW = 8.5;
  var tzPart = function (h) { return h < 12 ? '朝' : h < 16 ? '午後' : '終業間際'; };
  if (tzFmt(TZ_NOW + TZ[0][2]) !== '17:30' || tzFmt(TZ_NOW + TZ[1][2]) !== '14:00' || tzFmt(TZ_NOW + TZ[2][2]) !== '09:30') throw new Error('remote-time-zones: clock data');
  /* weekly 1-hour meeting: fixed 09:00 UTC vs a 3-week rotation */
  var TZ_FIXED = [9, 9, 9], TZ_ROT = [9, 7, 8];
  var tzOut = function (slot, c) { var s = slot + c[2]; s = ((s % 24) + 24) % 24; return s < TZ_DAY[0] || s + 1 > TZ_DAY[1]; };
  var tzTally = function (slots) { return TZ.map(function (c) { return slots.filter(function (s) { return tzOut(s, c); }).length; }); };
  var TZ_FT = tzTally(TZ_FIXED), TZ_RT = tzTally(TZ_ROT);
  if (TZ_FT.join() !== '3,0,0' || TZ_RT.join() !== '1,0,1') throw new Error('remote-time-zones: rotation data');

  /* grid geometry */
  var TZ_X0 = 190, TZ_PX = 23, TZ_RY = [112, 160, 208], TZ_BH = 34;
  var TZ_GRID = ['cc3-tregion', 'cc3-tax'].concat(ids('cc3-tl', 3), ids('cc3-tb', 3));
  var TZ_ALL = TZ_GRID.concat(ids('cc3-tf', 3), ids('cc3-tc', 3), ['cc3-tnow', 'cc3-tband', 'cc3-tloc', 'cc3-tpairs', 'cc3-tcore',
    'cc3-tdoc', 'cc3-thand', 'cc3-tcov', 'cc3-trot', 'cc3-trec', 'cc3-tnorm', 'cc3-tmoral']);
  var tzGrid = TZ_GRID.join(' ');
  var tzFigY = function (a, y) { range(3).forEach(function (k) { a.move('cc3-tf' + k, 120 + k * 248, y); }); };
  S.push({
    level: 'adv', id: 'remote-time-zones', title: 'タイムゾーンをまたぐリモートチーム', pillar: 'リモートワーク', file: 'time-zones.md',
    tag: '<b>重なり時間</b>を見つけて守り、それ以外は<b>非同期</b>で進めます。会議は公平に、返信のルールは明確に。',
    code: tzCode.join('\n'),
    html:
      /* step 1: three people, one moment */
      strip('cc3-tnow', 150, 20, 500, 'gray') +
      TZ.map(function (c, k) {
        return fig('cc3-tf' + k, 120 + k * 248, 120, c[0], c[1] + ' · UTC' + (c[2] % 1 ? '+' + Math.floor(c[2]) + ':30' : '+' + c[2]), c[3]) +
          I('cc3-tc' + k, 72 + k * 248, 250, '<b>' + tzFmt(TZ_NOW + c[2]) + '</b><small>' + tzPart(TZ_NOW + c[2]) + '</small>', { w: 160, cls: 'cc3-clock ' + c[3] + ' hidden' });
      }).join('') +
      /* the grid */
      I('cc3-tregion', 20, 48, '<span class="region-l">勤務時間 09:00–18:00（現地時間）· UTC で表示</span>', { w: 760, h: 214, cls: 'region hidden' }) +
      I('cc3-tax', 0, 0, '<span class="cc3-axl" style="left:40px;top:84px">UTC →</span>' + range(9).map(function (k) {
        return '<span class="cc3-axl" style="left:' + (TZ_X0 + k * 3 * TZ_PX - 18) + 'px;top:84px">' + (k === 8 ? '24:00' : tzFmt(k * 3)) + '</span>' +
          '<i class="cc3-tick" style="left:' + (TZ_X0 + k * 3 * TZ_PX) + 'px;top:102px;height:146px"></i>';
      }).join(''), { w: 800, h: 450, cls: 'cc3-axis hidden' }) +
      TZ.map(function (c, k) {
        var sp = tzSpan(c);
        return I('cc3-tl' + k, 38, TZ_RY[k] + 7, '<b>' + c[1] + '</b> <small>' + c[0] + '</small>', { w: 150, cls: 'cc3-rowl ' + c[3] + ' hidden' }) +
          I('cc3-tb' + k, TZ_X0 + sp[0] * TZ_PX, TZ_RY[k], tzFmt(TZ_DAY[0]) + '–' + tzFmt(TZ_DAY[1]) + ' 現地時間', { w: (sp[1] - sp[0]) * TZ_PX, h: TZ_BH, cls: 'cc3-bar ' + c[3] + ' hidden' });
      }).join('') +
      I('cc3-tband', TZ_X0 + TZ_ALL3[0] * TZ_PX - 2, TZ_RY[0] - 8, '', { w: tzLen(TZ_ALL3) * TZ_PX + 4, h: TZ_RY[2] + TZ_BH - TZ_RY[0] + 16, cls: 'cc3-band hidden' }) +
      I('cc3-tloc', 40, 278, '<div class="hd">' + tzLen(TZ_ALL3) + ' 時間の共通時間（毎日' + tzFmt(TZ_ALL3[0]) + '–' + tzFmt(TZ_ALL3[1]) + ' UTC）</div><div class="cc3-row">' +
        TZ.map(function (c) { return '<span class="chip ' + c[3] + '"><b>' + c[1] + '</b> ' + tzFmt(TZ_ALL3[0] + c[2]) + '–' + tzFmt(TZ_ALL3[1] + c[2]) + '</span>'; }).join('') + '</div>', { w: 720, cls: 'card green hidden' }) +
      I('cc3-tpairs', 40, 278, '<div class="hd">ペアごとの重なり時間</div><div class="cc3-row">' + TZ_PAIRS.map(function (p) {
        return '<span class="chip ' + (p.h >= 4 ? 'green' : 'amber') + '">' + TZ[p.p[0]][1] + '+' + TZ[p.p[1]][1] + ' <b>' + p.h + ' h</b></span>';
      }).join('') + '<span class="chip green">3 拠点すべて <b>' + tzLen(TZ_ALL3) + ' h</b></span></div>', { w: 720, cls: 'card gray hidden' }) +
      I('cc3-tcore', 200, 372, 'コアタイム → 意思決定とライブの議論だけに使う', { w: 400, cls: 'cc3-tag green hidden' }) +
      I('cc3-tcov', 40, 278, '<div class="hd">フォロー・ザ・サン</div><div class="cc3-p">誰かが働いている時間は毎日 <b>' + TZ_COVER + ' / 24 時間</b>。引き継ぎメモがあれば、次の人は会議なしで作業を続けられます。</div>', { w: 720, cls: 'card blue hidden' }) +
      /* async decision record */
      I('cc3-tdoc', 130, 34, '<div class="hd">決定ログ · チェックアウト刷新</div>' +
        '<div class="field"><i>決定</i><b>新しいチェックアウトを、まずユーザーの 10% に公開する</b></div>' +
        '<div class="field"><i>理由</i><b>リスクを抑えつつ、実データから学べる</b></div>' +
        '<div class="field"><i>担当者</i><b>Priya</b></div>' +
        '<div class="field"><i>次の一手</i><b>Lena が木曜までに 10% フラグを設定する</b></div>' +
        '<div class="cc3-p cc3-muted">誰でも自分の朝に読めます。会議は不要です。</div>', { w: 540, cls: 'card purple hidden' }) +
      I('cc3-thand', 130, 18, '<div class="hd">引き継ぎ · Haruki → Priya · ' + tzFmt(TZ_DAY[1]) + ' 東京時間</div>' +
        li('<b>✓ 完了</b> 決済フォームのテストが通過') +
        li('<b>→ 次</b> モバイルのクーポン欄を修正') +
        li('<b>⚠ ブロック中</b> Lena から新しい API キーが必要') +
        li('<b>? 質問</b> タブレットは旧レイアウトのままにする？'), { w: 540, cls: 'card amber hidden' }) +
      /* fair meetings */
      I('cc3-trot', 100, 30, '<div class="hd">週次チームコール · 1 時間 · 持ち回りの時間帯</div>' +
        '<div class="cc3-tbl"><span class="cc3-th">週</span><span class="cc3-th">UTC</span>' + TZ.map(function (c) { return '<span class="cc3-th">' + c[1] + '</span>'; }).join('') +
        TZ_ROT.map(function (s, w) {
          return '<span class="cc3-td"><b>W' + (w + 1) + '</b></span><span class="cc3-td">' + tzFmt(s) + '</span>' + TZ.map(function (c) {
            return '<span class="cc3-td ' + (tzOut(s, c) ? 'cc3-out' : 'cc3-in') + '">' + tzFmt(s + c[2]) + (tzOut(s, c) ? ' ✗' : '') + '</span>';
          }).join('');
        }).join('') +
        '<span class="cc3-td cc3-sum cc3-span2">勤務時間外</span>' + TZ_RT.map(function (n) { return '<span class="cc3-td cc3-sum"><b>' + n + '</b> / 3 回</span>'; }).join('') +
        '</div><div class="cc3-p cc3-muted">代わりに毎週 ' + tzFmt(TZ_FIXED[0]) + ' UTC に固定すると： ' + TZ[0][1] + ' は <b>' + TZ_FT[0] + ' / 3 週</b>で遅くまで残ることになります。</div>', { w: 600, cls: 'card gray hidden' }) +
      I('cc3-trec', 150, 330, '+ 録画 · メモを共有 · 質問は事前に書面で集める', { w: 500, cls: 'cc3-tag blue hidden' }) +
      I('cc3-tnorm', 130, 30, '<div class="hd">チームの返信ルール</div>' +
        li('<b>チャット / メール</b> 1 営業日以内に返信（自分の営業日で）') +
        li('<b>緊急</b> 本番障害や顧客のブロック → 電話') +
        li('<b>勤務時間外</b> 予約送信。朝まで返信は不要') +
        li('<b>ステータス</b> プロフィールに勤務時間を表示'), { w: 540, cls: 'card blue hidden' }) +
      moral('cc3-tmoral', '重なり時間を守り、それ以外は書き残し、不便さは分かち合う'),
    steps: [
      { line: tzAt('# リモート', '東京 UTC+9'), say: '1 つのチームに 3 つの都市。<b>同じ瞬間</b>に、Haruki は 1 日を終えようとしていて、Priya は昼食後、Lena は始業したばかりです。', run: function (a) {
        a.text('cc3-tnow', '同じ瞬間 · <b>' + tzFmt(TZ_NOW) + ' UTC</b>');
        tzFigY(a, 120);
        TZ.forEach(function (c, k) { mood(a, 'cc3-tf' + k, null); });
        paint(a, TZ_ALL, 'cc3-tnow ' + ids('cc3-tf', 3).join(' ') + ' ' + ids('cc3-tc', 3).join(' '));
      }, wait: 3800 },
      { line: tzAt('- 全員の勤務時間'), say: '全員の <b>09:00–18:00</b> を 1 つの時計に並べます。UTC で見ると、3 人の勤務時間はそれぞれ違う位置にあります。', run: function (a) {
        paint(a, TZ_ALL, tzGrid);
      }, wait: 3600 },
      { line: tzAt('- 重なり時間 ='), say: '<b>重なり時間</b>は 3 本のバーがすべて重なる部分です。1 日わずか <b>' + tzLen(TZ_ALL3) + ' 時間</b>だけ。東京にとっては遅く、ベルリンにとっては早い時間です。', run: function (a) {
        paint(a, TZ_ALL, tzGrid + ' cc3-tband cc3-tloc');
        a.flash('cc3-tband');
      }, wait: 4200 },
      { line: tzAt('- 守る'), say: '2 拠点ずつなら重なりはもっと長くなります。唯一の共通時間は<b>意思決定と議論</b>に使い、状況報告は書面で行います。', run: function (a) {
        paint(a, TZ_ALL, tzGrid + ' cc3-tband cc3-tpairs cc3-tcore');
      }, wait: 4000 },
      { line: tzAt('# 非同期', '- 書き留め'), say: '基本は非同期です。<b>決定・理由・担当者・次の一手</b>を書き残せば、誰も通話を待つ必要がありません。', run: function (a) {
        paint(a, TZ_ALL, 'cc3-tdoc');
      }, wait: 3800 },
      { line: tzAt('- 終業時の引き継ぎ'), say: 'Haruki は終業時に<b>引き継ぎメモ</b>を残します。完了、次、ブロック中、そして質問があればそれも。', run: function (a) {
        tzFigY(a, 262);
        TZ.forEach(function (c, k) { mood(a, 'cc3-tf' + k, k < 2 ? 'hap' : null); });
        paint(a, TZ_ALL, 'cc3-thand ' + ids('cc3-tf', 3).join(' '));
        a.send('cc3-tf0', 'cc3-tf1', '引き継ぎ');
      }, wait: 3800 },
      { line: tzAt('- 「フォロー・ザ・サン」'), say: '<b>フォロー・ザ・サン</b>：東京からベンガルールへ、ベンガルールからベルリンへ。仕事は 1 日 ' + TZ_COVER + ' 時間進み続けます。', run: function (a) {
        paint(a, TZ_ALL, tzGrid + ' cc3-tcov');
        a.send('cc3-tb0', 'cc3-tb1', 'メモ');
        a.later(800, function () { a.send('cc3-tb1', 'cc3-tb2', 'メモ'); });
      }, wait: 3800 },
      { line: tzAt('- 持ち回り', '- 録画する'), say: '誰かの勤務時間外にコールを置くしかないときは、時間帯を<b>持ち回り</b>にします。いつも同じ人が遅くまで残らずに済みます。', run: function (a) {
        paint(a, TZ_ALL, 'cc3-trot cc3-trec');
      }, wait: 4200 },
      { line: tzAt('- 返信期限を決める', '- 緊急 =', '- 勤務時間外を尊重する'), say: '<b>返信期限</b>と、何を緊急とするかを決めておきます。そうすれば、真夜中に返信しなければと感じる人はいなくなります。', run: function (a) {
        paint(a, TZ_ALL, 'cc3-tnorm cc3-tmoral');
      }, wait: 4000 }
    ]
  });

  /* ======================= 2. Working in a shared second language ======================= */
  var slCode = [
    '# 共通の第二言語で働く',
    '多くのメンバーにとって英語は第 2・第 3 言語',
    '',
    '# 明快に書き、明快に話す',
    '- 短い文：1 文に 1 つの考え',
    '- 率直な言葉（平易な言葉）：慣用句、スラング、スポーツの比喩は使わない',
    '- 1 語の動詞を選ぶ：「push back」ではなく「delay」',
    '- 日付と数値は誤読されない書き方にする',
    '',
    '# 会議では',
    '- ペースを落とす：間を取り、相手が話し終えるのを待つ',
    '- アジェンダとスライドを事前に共有する',
    '- 理解の確認はオープンな質問で',
    '  「わかりましたか？」ではなく「最初に何をしますか？」',
    '',
    '# 会議の後',
    '- 書面のまとめ：決定事項・担当者・期日',
    '',
    '# マインドセット',
    '- なまり ≠ 能力、流暢さ ≠ 実力',
    '- ネイティブスピーカーこそ、最も合わせる必要があることが多い',
    '- 翻訳ツールは役立つ。重要な用語は確認する'
  ];
  var slAt = finder(slCode, 'non-native-english');
  /* [name, place, first language, native English?, tone] */
  var SL_P = [
    ['Aiko', '大阪', '日本語', 0, 'purple'],
    ['Rohan', 'Pune', 'マラーティー語', 0, 'amber'],
    ['Marta', 'サンパウロ', 'ポルトガル語', 0, 'green'],
    ['Tom', 'リーズ', '英語', 1, 'blue']
  ];
  var SL_NON = SL_P.filter(function (p) { return !p[3]; }).length;
  if (SL_NON !== 3) throw new Error('non-native-english: people data');
  /* dates, checked to be the stated weekdays */
  var SL_MON = ['January', 'February', '3 月', '4 月'], SL_WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var slDate = function (d) { return SL_WD[d.getDay()] + ' ' + d.getDate() + ' ' + SL_MON[d.getMonth()]; };
  var SL_OLD = new Date(2027, 2, 3), SL_NEW = new Date(2027, 2, 10), SL_DUE = new Date(2027, 1, 22), SL_MEET = new Date(2027, 1, 23);
  if (SL_OLD.getDay() !== 3 || SL_NEW.getDay() !== 3 || SL_DUE.getDay() !== 1 || SL_MEET.getDay() !== 2) throw new Error('non-native-english: date data');
  /* the messy message: [brackets] mark idioms */
  var SL_BEFORE = 'Hey folks, just a [heads-up] — we’re going to [push back] the go-live [a tad], so let’s [touch base] early next week and [circle back] on the [ballpark] numbers.';
  var SL_AFTER = 'Hello team. We will move the launch from ' + slDate(SL_OLD) + ' to ' + slDate(SL_NEW) + '. Please send your cost estimates by ' + slDate(SL_DUE) + '. We will decide on ' + slDate(SL_MEET) + '.';
  var slIdioms = function (t) { return (t.match(/\[[^\]]+\]/g) || []).length; };
  var slStats = function (t) {
    var plain = t.replace(/[\[\]]/g, '');
    var sents = plain.split(/[.!?](?:\s|$)/).filter(function (s) { return s.trim(); });
    var words = plain.split(/\s+/).filter(function (w) { return /[A-Za-z0-9]/.test(w); }).length;
    return { s: sents.length, w: words, avg: Math.round(words / sents.length) };
  };
  var SL_SB = slStats(SL_BEFORE), SL_SA = slStats(SL_AFTER);
  if (slIdioms(SL_BEFORE) !== 6 || SL_SB.s !== 1 || SL_SB.w !== 28 || SL_SA.s !== 4 || SL_SA.w !== 31 || SL_SA.avg !== 8) throw new Error('non-native-english: message data');
  var slMark = function (t) { return t.replace(/\[([^\]]+)\]/g, '<span class="cc3-idiom">$1</span>'); };
  var SL_SWAP = [['push back', 'delay / move'], ['touch base', 'talk / meet'], ['circle back', 'return to'], ['heads-up', 'note / warning'], ['ballpark', 'rough'], ['a tad', '少し']];
  /* share of talk time in a 30-minute call, % */
  var SL_TALK = [
    { n: 'before', v: [10, 15, 20, 55] },
    { n: 'after', v: [20, 25, 25, 30] }
  ];
  SL_TALK.forEach(function (r) { if (sum(r.v) !== 100) throw new Error('non-native-english: talk data'); });
  var SL_ALL = ids('cc3-ef', 4).concat(ids('cc3-el', 4), ['cc3-estrip', 'cc3-emsg', 'cc3-eaiko', 'cc3-ebub', 'cc3-ecnt', 'cc3-eswap', 'cc3-eafter',
    'cc3-estat', 'cc3-edate', 'cc3-etalk', 'cc3-eagenda', 'cc3-eq1', 'cc3-eq2', 'cc3-esum', 'cc3-emind', 'cc3-emoral']);
  var slMsg = function (a, dim, mark) {
    if (dim) a.add('cc3-emsg', 'cc3-dim'); else a.rm('cc3-emsg', 'cc3-dim');
    if (mark) a.add('cc3-emsg', 'cc3-mark'); else a.rm('cc3-emsg', 'cc3-mark');
  };
  S.push({
    level: 'adv', id: 'non-native-english', title: '共通の第二言語で働く', pillar: '言葉', file: 'shared-english.md',
    tag: 'グローバルチームの多くは<b>第二言語</b>で仕事をしています。平易な言葉、短い文、書面のまとめは全員の助けになります。',
    code: slCode.join('\n'),
    html: strip('cc3-estrip', 130, 20, 540, 'blue') +
      SL_P.map(function (p, k) {
        return fig('cc3-ef' + k, 118 + k * 180, 122, p[0], p[1], p[4]) +
          I('cc3-el' + k, 70 + k * 180, 250, '第一言語： ' + p[2], { w: 160, cls: 'cc3-tag ' + (p[3] ? 'blue' : 'gray') + ' hidden' });
      }).join('') +
      I('cc3-emsg', 40, 26, '<div class="hd">Tom · #launch</div><div class="cc3-msg">' + slMark(SL_BEFORE) + '</div>', { w: 640, cls: 'card gray cc3-msgc hidden' }) +
      fig('cc3-eaiko', 110, 280, 'Aiko', '2 回読み直す', 'purple') +
      bub('cc3-ebub', 70, 180, 310, 'bl', 'purple') +
      I('cc3-ecnt', 420, 196, '<span class="chip red"><b>' + slIdioms(SL_BEFORE) + '</b> 個の慣用句</span><span class="chip amber"><b>' + SL_SB.w + '</b> 語 · <b>' + SL_SB.s + '</b> 文</span>', { w: 340, cls: 'cc3-row hidden' }) +
      I('cc3-eswap', 40, 184, '<div class="hd">慣用句と句動詞を平易な言葉に置き換える</div><div class="cc3-swap">' + SL_SWAP.map(function (s) {
        return '<span><s>' + s[0] + '</s> → <b>' + s[1] + '</b></span>';
      }).join('') + '</div>', { w: 720, cls: 'card green hidden' }) +
      I('cc3-eafter', 40, 160, '<div class="hd">書き直し後</div><div class="cc3-msg">' + SL_AFTER.replace(/\. /g, '.<br>') + '</div>', { w: 640, cls: 'card green cc3-msgc hidden' }) +
      I('cc3-estat', 40, 330, '<span class="chip amber">1 文あたりの語数 <b>' + SL_SB.avg + ' → ' + SL_SA.avg + '</b></span><span class="chip red">慣用句 <b>' + slIdioms(SL_BEFORE) + ' → ' + slIdioms(SL_AFTER) + '</b></span><span class="chip green">すべての日付に曜日つき</span>', { w: 720, cls: 'cc3-row hidden' }) +
      I('cc3-edate', 110, 30, '<div class="hd">誤読されるおそれは？</div>' +
        '<div class="cc3-dt"><span class="cc3-big">03/04/2027</span><span class="chip amber">4 月 3 日？（日が先）</span><span class="chip amber">3 月 4 日？（月が先）</span></div>' +
        '<div class="cc3-dt"><span class="cc3-big">1.500</span><span class="chip amber">1.5 のこと？</span><span class="chip amber">1500 のこと？</span></div>' +
        '<div class="cc3-dt"><span class="cc3-big">at 3</span><span class="chip amber">誰の 3 時？</span></div>' +
        li('<b>こう書く</b> ' + slDate(SL_OLD) + ' 2027 · 1,500 個 · 15:00 IST（UTC+5:30）', 'cc3-yes'), { w: 580, cls: 'card gray hidden' }) +
      I('cc3-etalk', 110, 24, '<div class="hd">発言時間の割合 · 30 分のコール</div>' + SL_TALK.map(function (r) {
        return '<div class="cc3-tk"><span class="cc3-tkn">' + r.n + '</span><span class="cc3-tks">' + r.v.map(function (v, k) {
          return '<i class="' + SL_P[k][4] + '" style="width:' + Math.round(v * 4.8) + 'px">' + (v >= 15 ? SL_P[k][0] + ' ' : '') + v + '%</i>';
        }).join('') + '</span></div>';
      }).join(''), { w: 580, cls: 'card gray hidden' }) +
      I('cc3-eagenda', 110, 228, '<div class="hd">変えたこと</div>' +
        li('アジェンダとスライドを前日に送付 → 準備する時間ができる') +
        li('Tom はゆっくり話し、質問のたびに 3 秒待つ') +
        li('「Aiko さん、どう思いますか？」— 直接的で親しみのある呼びかけ'), { w: 580, cls: 'card blue hidden' }) +
      I('cc3-eq1', 40, 40, '<div class="hd">✗ クローズドな質問</div>' +
        li('<b>Tom</b> 「わかりましたか？」') + li('<b>Aiko</b> 「はい。」') +
        '<div class="cc3-p cc3-muted">「はい」は「わかりました」ではなく「聞こえました」の意味かもしれません。みんなの前で「いいえ」と言う人はほとんどいません。</div>', { w: 350, h: 236, cls: 'card red hidden' }) +
      I('cc3-eq2', 410, 40, '<div class="hd">✓ オープンな質問</div>' +
        li('<b>Tom</b> 「最初に何をしますか？」') + li('<b>Rohan</b> 「金曜日までに見積もりを送ります。」') + li('<b>Tom</b> 「ありがとう。ただ、正しい期限は ' + slDate(SL_DUE) + '。」') +
        '<div class="cc3-p cc3-muted">答えを聞けば何が伝わったかがわかり、間違いも早く見つかります。</div>', { w: 350, h: 236, cls: 'card green hidden' }) +
      I('cc3-esum', 130, 30, '<div class="hd">まとめ · ローンチのコール · ' + slDate(SL_MEET) + '</div>' +
        '<div class="field"><i>決定</i><b>ローンチの新しい日程： ' + slDate(SL_NEW) + '</b></div>' +
        '<div class="field"><i>担当者</i><b>Rohan：コスト見積もり</b></div>' +
        '<div class="field"><i>期限</i><b>' + slDate(SL_DUE) + '、17:00 IST</b></div>' +
        '<div class="field"><i>未決</i><b>Marta がブラジルの祝日を確認</b></div>' +
        '<div class="cc3-p cc3-muted">短い行と平易な言葉。読みやすく、翻訳ツールにも貼り付けやすくなります。</div>', { w: 540, cls: 'card purple hidden' }) +
      I('cc3-emind', 60, 100, '<div class="cc3-tiles">' +
        '<div class="cc3-tile purple"><b>なまり ≠ 能力</b><span>文法ではなくアイデアで判断する</span></div>' +
        '<div class="cc3-tile blue"><b>ネイティブも合わせる</b><span>明快な英語はスキル。「レベルを下げる」ことではない</span></div>' +
        '<div class="cc3-tile green"><b>ツールを活用</b><span>翻訳を使い、重要な用語と数値は再確認する</span></div></div>', { w: 680, cls: 'cc3-plain hidden' }) +
      moral('cc3-emoral', '平易な言葉、短い文、オープンな質問、書面のまとめ'),
    steps: [
      { line: slAt('# 共通の第二言語', '多くのメンバー'), say: 'このチームでは <b>' + SL_NON + ' / ' + SL_P.length + '</b> 人が、英語を第二（または第三）言語として使って働いています。', run: function (a) {
        a.text('cc3-estrip', 'チームの言語：英語 · <b>' + SL_NON + ' / ' + SL_P.length + '</b> 人が第 2 言語として使用');
        SL_P.forEach(function (p, k) { mood(a, 'cc3-ef' + k, 'hap'); });
        paint(a, SL_ALL, 'cc3-estrip ' + ids('cc3-ef', 4).join(' ') + ' ' + ids('cc3-el', 4).join(' '));
      }, wait: 3600 },
      { line: slAt('- 率直な言葉'), say: 'Tom のメッセージは親しみやすいものの、<b>慣用句</b>だらけです。Aiko は 2 回読んでも、まだ自信が持てません。', run: function (a) {
        slMsg(a, false, true);
        a.text('cc3-ebub', '「push back」は早めること？遅らせること？「a tad」って何？それに「ballpark」は？');
        mood(a, 'cc3-eaiko', 'sad');
        paint(a, SL_ALL, 'cc3-emsg cc3-eaiko cc3-ebub cc3-ecnt');
      }, wait: 4200 },
      { line: slAt('- 1 語の動詞'), say: '句動詞や慣用句は翻訳しにくいものです。<b>平易な 1 語の動詞</b>のほうが、たいていわかりやすくなります。', run: function (a) {
        slMsg(a, false, true);
        paint(a, SL_ALL, 'cc3-emsg cc3-eswap');
      }, wait: 3800 },
      { line: slAt('- 短い文'), say: '書き直し後：<b>短い文</b>で 1 文に 1 つの考え、日付は正確に。語数は増えますが、ずっと読みやすくなります。', run: function (a) {
        slMsg(a, true, false);
        paint(a, SL_ALL, 'cc3-emsg cc3-eafter cc3-estat');
      }, wait: 4200 },
      { line: slAt('- 日付と数値'), say: '日付・数値・時刻の読み方は世界で異なります。<b>誤読されない</b>ように書きましょう。', run: function (a) {
        paint(a, SL_ALL, 'cc3-edate');
      }, wait: 4000 },
      { line: slAt('- ペースを落とす', '- アジェンダ'), say: 'コールでは、ネイティブスピーカーが一番多く話しがちです。<b>ゆっくり話す</b>、間を取る、アジェンダを早めに送る。これで変わります。', run: function (a) {
        paint(a, SL_ALL, 'cc3-etalk cc3-eagenda');
      }, wait: 4200 },
      { line: slAt('- 理解の確認', '「最初に何を'), say: '「わかりましたか？」と聞けば、ほぼ必ず「はい」が返ってきます。<b>オープンな質問</b>なら、本当に伝わったことがわかります。', run: function (a) {
        paint(a, SL_ALL, 'cc3-eq1 cc3-eq2');
      }, wait: 4400 },
      { line: slAt('- 書面のまとめ'), say: 'コールの後は短い<b>書面のまとめ</b>を送ります。第二言語では、聞くより読むほうが楽だからです。', run: function (a) {
        paint(a, SL_ALL, 'cc3-esum');
      }, wait: 3800 },
      { line: slAt('- なまり', '- ネイティブスピーカー', '- 翻訳ツール'), say: 'なまりではなくアイデアで判断します。明快な英語は<b>全員</b>の仕事であり、多くの場合、一番変わるべきなのはネイティブスピーカーです。', run: function (a) {
        paint(a, SL_ALL, 'cc3-emind cc3-emoral');
      }, wait: 4000 }
    ]
  });

  /* ======================= 3. Conflict across cultures ======================= */
  var cfCode = [
    '# 文化をまたぐ対立',
    '同じ出来事、異なる受け取り方',
    '',
    '# 反対意見の表し方スケール（Erin Meyer）',
    '対立型 ←→ 対立回避型',
    '- 率直な議論は健全にも…攻撃にも感じられる',
    '- 位置は相対的：誰から見るかで変わる',
    '',
    '# 早めに気づく',
    '- サイン：沈黙、短くなる返信、「大丈夫です」',
    '- 上司を通すのは「直接言うのはリスクが高すぎる」という意味のことも',
    '',
    '# 4 つのステップ',
    '1. まず個別に：グループではなく 1:1 で話す',
    '2. 行動を描写する：人柄ではなく行動 + 影響を伝える',
    '3. 相手の見方を聞く：「あなたからはどう見えましたか？」',
    '4. チームのルールを合意し、書き残す',
    '',
    '# ツール',
    '- アイデアと人を切り分ける',
    '- 中立の橋渡し役：信頼が低いときに',
    '- 個人から切り離す：事前の読み物、匿名の意見'
  ];
  var cfAt = finder(cfCode, 'cross-cultural-conflict');
  /* people on this team on the disagreeing scale: 0 = very confrontational, 100 = avoids confrontation */
  var CF_SC = [['Ivo', 10, 'gray'], ['Lukas', 25, 'blue'], ['Sofia', 50, 'green'], ['Ananya', 70, 'amber'], ['Kenji', 85, 'purple']];
  var CF_X0 = 90, CF_W = 620;
  var cfX = function (v) { return CF_X0 + v / 100 * CF_W; };
  var CF_D_AN = CF_SC[3][1] - CF_SC[1][1], CF_D_IVO = CF_SC[1][1] - CF_SC[0][1];
  if (CF_D_AN !== 45 || CF_D_IVO !== 15) throw new Error('cross-cultural-conflict: scale data');
  /* Ananya's replies in the team channel during the week: [day, words, sample] */
  var CF_REP = [['Mon', 48, 'キャッシュ層をプッシュしました。設計の説明はいつでもどうぞ！'], ['Tue', 35, '（レビューの後）コメントを確認します。'],
    ['Wed', 20, '対応中です。'], ['Thu', 6, '了解。'], ['Fri', 1, '大丈夫']];
  for (var r = 1; r < CF_REP.length; r++) if (!(CF_REP[r][1] < CF_REP[r - 1][1])) throw new Error('cross-cultural-conflict: reply data');
  var CF_BMAX = 300;
  var CF_CHAIN = [['Ananya', '開発者 · プネー', 'amber'], ['Meera', 'Ananya の上司', 'amber cc3-mgr'], ['Jonas', 'Lukas の上司', 'blue cc3-mgr'], ['Lukas', '開発者 · ミュンヘン', 'blue']];
  var CF_ALL = ['cc3-ccom', 'cc3-clk', 'cc3-can', 'cc3-cbl', 'cc3-cba', 'cc3-chead', 'cc3-cscale', 'cc3-cends', 'cc3-cnote', 'cc3-crel',
    'cc3-creply', 'cc3-csig', 'cc3-cesc', 'cc3-cbj', 'cc3-ccall', 'cc3-cpriv', 'cc3-cbi', 'cc3-cnorm', 'cc3-ctools', 'cc3-cmoral']
    .concat(ids('cc3-cd', CF_SC.length), ids('cc3-cq', 4));
  var CF_SCALE = 'cc3-chead cc3-cscale cc3-cends ' + ids('cc3-cd', CF_SC.length).join(' ');
  var CF_CALL = 'cc3-ccall cc3-clk cc3-can';
  var cfHi = function (a, k) { range(CF_SC.length).forEach(function (j) { if (j === k || (k === -2 && (j === 0 || j === 1 || j === 3))) a.add('cc3-cd' + j, 'cc3-on'); else a.rm('cc3-cd' + j, 'cc3-on'); }); };
  var cfPos = function (a, call) {
    if (call) { a.move('cc3-clk', 200, 250); a.move('cc3-can', 560, 250); a.move('cc3-cbl', 200, 50); a.move('cc3-cba', 296, 140); }
    else { a.move('cc3-clk', 110, 270); a.move('cc3-can', 626, 270); a.move('cc3-cbl', 40, 150); a.move('cc3-cba', 440, 150); }
  };
  S.push({
    level: 'adv', id: 'cross-cultural-conflict', title: '文化をまたぐ対立', pillar: '対立', file: 'conflict.md',
    tag: '同じコメントでも<b>率直</b>とも<b>攻撃</b>とも受け取れます。サインに早く気づき、個別に関係を修復しましょう。',
    code: cfCode.join('\n'),
    html:
      I('cc3-ccom', 190, 18, '<div class="hd"># team-review · コードレビュー</div><div class="cc3-p"><b>Lukas：</b>このアプローチは間違っています。キャッシュ層は書き直す必要があります。</div>', { w: 420, cls: 'card gray hidden' }) +
      fig('cc3-clk', 110, 270, 'Lukas', '開発者 · ミュンヘン', 'blue') +
      fig('cc3-can', 626, 270, 'Ananya', '開発者 · プネー', 'amber') +
      bub('cc3-cbl', 40, 150, 320, 'bl', 'blue') +
      bub('cc3-cba', 440, 150, 320, 'br', 'amber') +
      /* the scale */
      strip('cc3-chead', 170, 20, 460, 'purple') +
      I('cc3-cscale', CF_X0, 160, '', { w: CF_W, h: 10, cls: 'cc3-scale hidden' }) +
      I('cc3-cends', 0, 0, '<span class="cc3-end" style="left:' + CF_X0 + 'px;top:126px">← 対立型</span>' +
        '<span class="cc3-end cc3-r" style="left:' + (CF_X0 + CF_W - 260) + 'px;top:126px">対立回避型 →</span>', { w: 800, h: 450, cls: 'cc3-axis hidden' }) +
      CF_SC.map(function (p, k) {
        return I('cc3-cd' + k, cfX(p[1]) - 17, 154, '<i></i><b>' + p[0] + '</b>', { w: 34, cls: 'cc3-dot ' + p[2] + ' hidden' });
      }).join('') +
      I('cc3-cnote', 150, 236, '点 = このチームのメンバー（国別スコアではありません）。個人差があります', { w: 500, cls: 'cc3-tag gray hidden' }) +
      I('cc3-crel', 90, 236, li('<b>Ananya から見ると</b> Lukas は ' + CF_D_AN + ' ポイント左にいる → <b>かなりぶっきらぼう</b>に見える') +
        li('<b>Ivo から見ると</b> Lukas は ' + CF_D_IVO + ' ポイント右にいる → <b>かなり慎重</b>に見える') +
        '<div class="cc3-p cc3-muted">同じ Lukas、同じ言葉。変わったのは見る人だけです。</div>', { w: 620, cls: 'card purple hidden' }) +
      /* signals */
      I('cc3-creply', 100, 26, '<div class="hd">#team での Ananya の返信 · 1 通あたりの語数</div>' + CF_REP.map(function (d) {
        return '<div class="cc3-rp"><span class="cc3-rpd">' + d[0] + '</span><span class="cc3-rpb"><i style="width:' + Math.max(4, Math.round(d[1] / CF_REP[0][1] * CF_BMAX)) + 'px"></i><b>' + d[1] + '</b></span><span class="cc3-rps">' + d[2] + '</span></div>';
      }).join(''), { w: 600, cls: 'card amber hidden' }) +
      I('cc3-csig', 100, 300, '<span class="chip amber">通話中の沈黙</span><span class="chip amber">短くなる返信</span><span class="chip amber">「大丈夫です」</span><span class="chip amber">カメラオフ</span>', { w: 600, cls: 'cc3-row hidden' }) +
      /* escalation chain */
      CF_CHAIN.map(function (p, k) { return fig('cc3-cq' + k, 90 + k * 190, 250, p[0], p[1], p[2]); }).join('') +
      I('cc3-cesc', 40, 30, '<div class="hd">Ananya → Meera → Jonas → Lukas</div><div class="cc3-p">多くの人にとって、上司を通して伝えるのは<b>安全で礼儀正しい</b>方法です。陰でこそこそ動いているわけではありません。</div>', { w: 360, cls: 'card amber hidden' }) +
      bub('cc3-cbj', 420, 120, 300, 'br', 'blue') +
      /* 1:1 call */
      I('cc3-ccall', 120, 26, '<span class="region-l">1:1 のビデオ通話 · 2 人だけ</span>', { w: 560, h: 364, cls: 'region hidden' }) +
      I('cc3-cpriv', 270, 356, 'チームチャンネルではなく', { w: 260, cls: 'cc3-tag green hidden' }) +
      I('cc3-cbi', 140, 64, li('✗ <b>人柄</b> 「あなたは繊細すぎる。」', 'cc3-no') + li('✓ <b>行動 + 影響</b> 「私のコメントは公開の場で、しかもぶっきらぼうでした。みんなの前で批判されたように感じたかもしれません。」', 'cc3-yes'), { w: 520, cls: 'card gray hidden' }) +
      I('cc3-cnorm', 110, 26, '<div class="hd">チームのルール · コードレビュー</div>' +
        li('<b>1</b> コメント = 質問 + 理由 + 提案') +
        li('<b>2</b> 設計上の大きな懸念：まず短い通話、その後チャンネルへ') +
        li('<b>3</b> 人ではなくコードについて話す：「この関数は…」') +
        li('<b>4</b> 誰でも頼んでよい：「もっと率直に言って」「もう少し柔らかく言って」') +
        '<div class="cc3-p cc3-muted">チームの wiki に記載 · 新メンバーは 1 週目に読む</div>', { w: 580, cls: 'card green hidden' }) +
      I('cc3-ctools', 40, 100, '<div class="cc3-tiles">' +
        '<div class="cc3-tile blue"><b>アイデア ≠ 人</b><span>「このアイデアを検証しよう」— 「あなたのアイデアは間違い」ではなく</span></div>' +
        '<div class="cc3-tile purple"><b>橋渡し役</b><span>信頼が低いときは、双方が信頼する人が助けになる</span></div>' +
        '<div class="cc3-tile green"><b>個人から切り離す</b><span>事前資料、書面のコメント、匿名の意見</span></div></div>', { w: 720, cls: 'cc3-plain hidden' }) +
      moral('cc3-cmoral', 'サインを読み、個別に話し、行動について伝え、ルールを合意する'),
    steps: [
      { line: cfAt('# 文化をまたぐ対立', '同じ出来事'), say: 'Lukas が短いレビューコメントを残します。<b>同じ言葉に、2 通りの受け取り方</b>：役に立つ率直さか、公開の場での批判か。', run: function (a) {
        cfPos(a, false);
        a.text('cc3-cbl', '率直で役に立つ指摘だ。彼女ではなく、コードの話だよ。');
        a.text('cc3-cba', 'チーム全員の前で私の仕事を批判された。');
        mood(a, 'cc3-clk', null); mood(a, 'cc3-can', 'sad');
        paint(a, CF_ALL, 'cc3-ccom cc3-clk cc3-can cc3-cbl cc3-cba');
      }, wait: 4200 },
      { line: cfAt('# 反対意見', '対立型 ←'), say: 'Erin Meyer の<b>反対意見の表し方スケール</b>：オープンで直接的な議論から、表立った対立を避けるスタイルまで。', run: function (a) {
        a.text('cc3-chead', '反対意見の表し方スケール · <b>Erin Meyer</b>');
        cfHi(a, -1);
        paint(a, CF_ALL, CF_SCALE + ' cc3-cnote');
      }, wait: 3800 },
      { line: cfAt('- 率直な議論', '- 位置は相対的'), say: '位置は<b>相対的</b>です。Ananya から見ると Lukas はかなりぶっきらぼうですが、Ivo から見ると同じ Lukas が慎重に見えます。', run: function (a) {
        a.text('cc3-chead', '反対意見の表し方スケール · <b>Erin Meyer</b>');
        cfHi(a, -2);
        paint(a, CF_ALL, CF_SCALE + ' cc3-crel');
      }, wait: 4400 },
      { line: cfAt('- サイン'), say: '対立は声高には現れません。<b>どんどん短くなる返信</b>、そして「大丈夫です」として現れます。', run: function (a) {
        paint(a, CF_ALL, 'cc3-creply cc3-csig');
      }, wait: 4200 },
      { line: cfAt('- 上司を通す'), say: 'Ananya は自分の上司に伝え、その上司が Lukas の上司に連絡します。Lukas は驚きますが、多くの人にとってこれは<b>礼儀正しい</b>やり方です。', run: function (a) {
        a.text('cc3-cbj', '「なぜ直接言ってくれなかったんだ？」');
        range(4).forEach(function (k) { mood(a, 'cc3-cq' + k, k === 0 ? 'sad' : null); });
        paint(a, CF_ALL, ids('cc3-cq', 4).join(' ') + ' cc3-cesc cc3-cbj');
        a.send('cc3-cq0', 'cc3-cq1', '懸念');
        a.later(800, function () { a.send('cc3-cq1', 'cc3-cq2', '懸念'); });
        a.later(1600, function () { a.send('cc3-cq2', 'cc3-cq3', '懸念'); });
      }, wait: 4400 },
      { line: cfAt('1. まず個別に'), say: 'ステップ 1：Lukas は<b>個別の 1:1</b> 通話を申し出ます。関係の修復は、人目のないところで行います。', run: function (a) {
        cfPos(a, true);
        a.text('cc3-cbl', '「今日 15 分ほど時間ありますか？レビューをどう感じたか聞かせてほしいんです。」');
        mood(a, 'cc3-clk', null); mood(a, 'cc3-can', null);
        paint(a, CF_ALL, CF_CALL + ' cc3-cbl cc3-cpriv');
      }, wait: 3800 },
      { line: cfAt('2. 行動を描写する'), say: 'ステップ 2：<b>行動とその影響</b>を伝えます。人にレッテルを貼ってはいけません。', run: function (a) {
        cfPos(a, true);
        mood(a, 'cc3-clk', null); mood(a, 'cc3-can', null);
        paint(a, CF_ALL, CF_CALL + ' cc3-cbi cc3-cpriv');
      }, wait: 4200 },
      { line: cfAt('3. 相手の見方を聞く'), say: 'ステップ 3：<b>尋ねて、聴く</b>。Ananya には、Lukas の知らない設計上の理由がありました。', run: function (a) {
        cfPos(a, true);
        a.text('cc3-cbl', '「あなたの側からはどう見えましたか？」');
        a.text('cc3-cba', '「失敗したところをみんなに見られた気がしました。古い API の制限を考慮していたので、キャッシュはこういう作りになっているんです。」');
        mood(a, 'cc3-clk', null); mood(a, 'cc3-can', null);
        paint(a, CF_ALL, CF_CALL + ' cc3-cbl cc3-cba');
        a.later(1400, function () { mood(a, 'cc3-clk', 'hap'); mood(a, 'cc3-can', 'hap'); });
      }, wait: 4600 },
      { line: cfAt('4. チームのルールを合意'), say: 'ステップ 4：学んだことを<b>書面のチームルール</b>にして、次のレビューが全員にとってうまくいくようにします。', run: function (a) {
        paint(a, CF_ALL, 'cc3-cnorm');
      }, wait: 4200 },
      { line: cfAt('- アイデアと人を', '- 中立の橋渡し', '- 個人から切り離す'), say: '役立つツール：<b>アイデア</b>と人を切り分ける、<b>橋渡し役</b>を立てる、意見を個人から切り離す。', run: function (a) {
        paint(a, CF_ALL, 'cc3-ctools cc3-cmoral');
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  /* ======================= Go deeper ======================= */
  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'remote-time-zones': {
      facts: [
        ['重なる時間', '全員が勤務中の時間帯。アジア・ヨーロッパ・南北アメリカにまたがると、1 時間か、まったくないこともある'],
        ['UTC', '計画に使う共通の時計。各自の現地時間を並べて表示するツールを使うとミスを防げる'],
        ['夏時間（サマータイム）', 'ヨーロッパと米国は年 2 回（それぞれ別の日に）時計を切り替えるが、日本とインドは切り替えない。そのため重なり時間がずれる'],
        ['非同期ファースト', '書面の決定事項、引き継ぎメモ、録画したデモがあれば、誰かが寝ている間も仕事が進む'],
        ['フォロー・ザ・サン', '毎日の終業時に仕事を地域から地域へ渡していく方式。明確な引き継ぎがあって初めて機能する']
      ],
      pitfalls: [
        '会議をいつも本社の都合のよい時間に設定する。',
        '返信が遅いのをやる気のなさと受け取る。相手の地域は夜かもしれない。',
        '書面で済む状況報告に、共通の時間を使ってしまう。',
        '祝日を忘れる：日本のゴールデンウィーク、インドのディワリ、ヨーロッパのクリスマス。',
        '相手の時間で 23:00 にメッセージを送り、「すぐ」の返信を期待する。'
      ],
      uses: [
        '全拠点の勤務時間と祝日を表示するチームカレンダー。',
        'ある地域を締め出すコールの代わりに、チャットで毎日書面のスタンドアップ。',
        '終業時の引き継ぎテンプレート：完了 / 次 / ブロック中 / 質問。'
      ],
      interview: [
        { q: 'チームが東京・ベンガルール・ベルリンにまたがっています。会議をどう組み立てますか？', a: 'UTC で勤務時間を並べて重なり時間（約 1 時間）を見つけ、それを意思決定に使います。状況報告は非同期で行い、勤務時間外の枠は持ち回りにし、コールは録画して書面のメモを残します。' },
        { q: '非同期の働き方で意思決定が遅くならないようにするには？', a: '依頼には背景をすべて書き、明確な質問を添えます。返信期限のルールと決定の締め切りを決め、異論がなければ誰が決めるのか、担当者を明示します。' }
      ]
    },

    'non-native-english': {
      facts: [
        ['グローバル英語', '仕事で英語を使う人の大半は、第二・第三言語として話している'],
        ['慣用句', '「touch base」や「ballpark」のような表現は直訳できず、混乱を招くことがある'],
        ['句動詞', '動詞 + 不変化詞（「put off」「push back」）は複数の意味を持つことが多い。1 語の動詞のほうが明快'],
        ['聞き取りの負担', '第二言語で聞くのは疲れる。書面のフォローアップと間を取ることで負担が減る'],
        ['日付の書式', '日-月-年、月-日-年、年-月-日はどれも一般的。安全のため、月は略さず名前で書く']
      ],
      pitfalls: [
        '「はい」を理解した証拠とみなす。',
        '簡単に言う代わりに、速く、大きな声で話す。',
        'なまりや文法で同僚のスキルを判断する。',
        '地元のスラングやスポーツネタだらけの、長くて冗談まじりのメッセージ。',
        'みんなの前で誰かの英語を訂正する。'
      ],
      uses: [
        'コールの前日にアジェンダとスライドを送る。',
        '毎回の会議を書面のまとめで締めくくる：決定事項・担当者・期日。',
        'プロジェクト用語の小さな用語集を合意し、全員とすべての翻訳ツールが同じ言葉を使うようにする。'
      ],
      interview: [
        { q: '英語を第二言語として使うチームに向けて、コミュニケーションをどう明快にしますか？', a: '短い文と平易な 1 語の動詞を使い、慣用句は避けます。日付は月を略さず正確に書き、アジェンダは事前に送り、オープンな質問で理解を確認し、コールのたびに書面のまとめを送ります。' },
        { q: '会議でほとんど発言しない同僚がいます。何を試せますか？', a: '資料を早めに共有し、質問の後に間を取り、名前を呼んで親しみを込めて発言を促します。書面で意見を出す選択肢も用意し、1:1 で意見を聞きます。' }
      ]
    },

    'cross-cultural-conflict': {
      facts: [
        ['反対意見の表し方スケール', 'Erin Meyer の『The Culture Map（異文化理解力）』より：反対意見をどれだけ率直に表すか。対立型から対立回避型まで'],
        ['相対的な位置', '相手がどれほど率直に見えるかは、見る人がスケールのどこにいるかで決まる'],
        ['面子', '多くの文化では、人前で相手に恥をかかせないことが重視される。個別に修復すれば面子が守られる'],
        ['間接的なエスカレーション', '上司や第三者を通して懸念を伝えるのは、不誠実ではなく、相手を尊重した選択でありうる'],
        ['行動 + 影響', '具体的な行動とその影響を伝えるほうが、人柄への評価より受け入れやすい']
      ],
      pitfalls: [
        '沈黙を同意とみなしたり、落ち着いた「大丈夫です」を「問題なし」と受け取ったりする。',
        '公の場で起きた対立を公の場で修復しようとする。面子をさらに失わせることがある。',
        '尋ねる代わりに、国籍で人を説明する（「あの人たちはいつもそうだ」）。',
        '相手にレッテルを貼る：「繊細すぎる」「攻撃的すぎる」。',
        '1 件の出来事は解決しても、ルールを合意しないので同じことが繰り返される。'
      ],
      uses: [
        'コードレビューのルール：質問 + 理由 + 提案。大きな懸念はまず通話で。',
        '2 拠点間の信頼が低いときの、信頼された橋渡し役。',
        '振り返りで匿名または書面の意見を集め、控えめな人の声も届くようにする。'
      ],
      interview: [
        { q: '厳しい会議の後、別のオフィスの同僚が黙り込んでしまいました。どうしますか？', a: 'サインに気づき、個別に声をかけます。何が起きたか、どんな影響があったかもしれないかを伝え、相手からどう見えたかを尋ね、次回どう対処するかを一緒に合意します。' },
        { q: 'とても率直な人と対立を避ける人が混在するチームで、意見の相違にどう対処しますか？', a: 'ルールを明文化します。アイデアと人を切り分け、書面や匿名の意見を使い、大きな懸念はまず 1:1 で伝え、「もっと率直に」「もっと柔らかく」と誰でも頼めるようにします。' }
      ]
    }
  });
})();
