/* Elderly & Nursing Care track — Real world lessons (level 'pro'): a client project at a care group, the Japan
 * market and its workforce gap, and an incident at a care billing vendor.
 * Stage is 800 x 450 px; NOTES panel; steps find their note lines by full text (the finder throws if missing).
 * Every step paints its full end state (paint() / wires()), so a deep link or a jump matches playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * Rules and national figures are described as of 2026. People, companies and project figures are fictional.
 * General education, not legal, medical or financial advice. CSS: realworld.css + core.css (prefix telderlycar-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'telderlycar-p-', K = 'telderlycar-';
  var $ = function (k) { return P + k; };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var keys = function (p, n) { return range(n).map(function (k) { return p + k; }); };
  /* f('Units {0} of {1}', 5, 9): whole sentences stay one string for translation */
  var f = function (s) { var args = arguments; return s.replace(/\{(\d+)\}/g, function (m, i) { return args[+i + 1]; }); };
  var num = function (n) { return n.toLocaleString('en-US'); };
  var yen = function (n) { return '¥' + num(n); };
  var hd = function (t) { return '<div class="hd">' + t + '</div>'; };
  var li = function (h) { return '<div class="' + K + 'li">' + h + '</div>'; };
  var finder = function (name, lines) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = lines.indexOf(arguments[k]);
        if (hit < 0) throw new Error('elderly-care ' + name + ': note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out;
    };
  };
  /* item registry: every stage item of the current lesson starts hidden and is listed for paint() */
  var reg = [], wreg = [];
  var begin = function () { reg = []; wreg = []; };
  var X = function (k, x, y, html, o) {
    o = o || {}; reg.push(k);
    return I($(k), x, y, html, { w: o.w, h: o.h, style: o.style, cls: (o.cls || '') + ' hidden' });
  };
  var node = function (k, x, y, w, h, t, s, tone) { return X(k, x, y, '<b>' + t + '</b>' + (s ? '<small>' + s + '</small>' : ''), { w: w, h: h, cls: K + 'node ' + tone }); };
  var card = function (k, x, y, w, html, tone) { return X(k, x, y, html, { w: w, cls: 'card ' + K + 'card ' + tone }); };
  var tag = function (k, x, y, w, html, tone) { return X(k, x, y, html, { w: w, cls: K + 'tag ' + (tone || 'gray') }); };
  var cap = function (k, x, y, w, html) { return X(k, x, y, html, { w: w, cls: K + 'cap' }); };
  var blk = function (k, x, y, w, h, b, s, tone) { return X(k, x, y, '<b>' + b + '</b>' + (s ? '<span>' + s + '</span>' : ''), { w: w, h: h, cls: K + 'blk ' + tone }); };
  var big = function (k, x, y, w, b, s, tone) { return X(k, x, y, b + (s ? '<small>' + s + '</small>' : ''), { w: w, cls: K + 'big ' + (tone || '') }); };
  /* one bar row: label (w lw) + bar (width bw) + optional value after the bar */
  var barRow = function (k, x, y, lw, bw, h, label, val, tone) {
    return X(k + 'l', x, y, label, { w: lw, h: h, cls: K + 'blab' }) +
      X(k, x + lw + 10, y, '', { w: Math.max(6, bw), h: h, cls: K + 'bar ' + tone }) +
      X(k + 'v', x + lw + 16 + Math.max(6, bw), y, val, { w: 110, h: h, cls: K + 'val' });
  };
  var W = function (k, d, o) { wreg.push(k); return wire($(k), d, o); };
  var paint = function (a, all, on) {
    var off = all.filter(function (k) { return on.indexOf(k) < 0; });
    if (off.length) a.hide(off.map($).join(' '));
    if (on.length) a.show(on.map($).join(' '));
  };
  var wires = function (a, all, on) { all.forEach(function (k) { if (on.indexOf(k) >= 0) a.draw($(k)); else a.rm($(k), 'drawn'); }); };
  var mark = function (a, all, on, c) { all.forEach(function (k) { if (on.indexOf(k) >= 0) a.add($(k), K + c); else a.rm($(k), K + c); }); };
  /* expand 'x*' shorthands: 'v*' with n=5 -> v0..v4, plus the bar row label/value parts with 'r#' */
  var rows = function (p, n) { var r = []; range(n).forEach(function (k) { r.push(p + k, p + k + 'l', p + k + 'v'); }); return r; };
  /* lesson(o): o.notes (array), o.html, o.wires (svg inner), o.moral, o.steps [{ at: [...], say, side, on: [...], w: [...], fx, wait }] */
  var lesson = function (o) {
    var at = finder(o.id, o.notes);
    var all = reg.concat(['side', 'moral']), wall = wreg.slice();
    var html = (wall.length ? svg(o.wires) : '') + o.html +
      I($('side'), 470, 30, '', { w: 310, cls: 'card gray ' + K + 'side hidden' }) +
      I($('moral'), 20, 396, '<span>' + o.moral + '</span>', { w: 760, cls: 'moral ' + K + 'moral hidden' });
    return {
      level: o.level, id: o.id, title: o.title, pillar: o.pillar, file: o.file, tag: o.tag,
      code: o.notes.join('\n'), html: html,
      steps: o.steps.map(function (s) {
        return {
          line: at.apply(null, s.at), say: s.say, wait: s.wait || 3800,
          run: function (a) {
            var on = s.on.slice();
            if (s.side) { a.text($('side'), s.side); on.push('side'); }
            if (s.moral) on.push('moral');
            paint(a, all, on); wires(a, wall, s.w || []);
            if (o.reset) o.reset(a);
            if (s.fx) s.fx(a);
          }
        };
      })
    };
  };

  var S = [];

  /* ======================= 10. Client project: going digital at a care group ======================= */
  var DG_SITES = 6, DG_RES = 420, DG_STAFF = 380;
  /* minutes per care worker per shift: [task, before, after, tone] */
  var DG_T = [['記録を書く', 60, 35, 'blue'], ['PCへの転記', 20, 0, 'red'], ['申し送り', 25, 15, 'purple']];
  var DG_B = sum(DG_T.map(function (t) { return t[1]; })), DG_A = sum(DG_T.map(function (t) { return t[2]; }));
  var DG_OT0 = 1200, DG_OT1 = 700, DG_WAGE = 2000, DG_SAVE = (DG_OT0 - DG_OT1) * DG_WAGE;
  var DG_RUN = 600000, DG_NET = DG_SAVE - DG_RUN, DG_ONE = 8000000, DG_PAY = DG_ONE / DG_NET;
  var DG_RET0 = 4.0, DG_RET1 = 1.0;
  if (DG_B !== 105 || DG_A !== 50 || DG_SAVE !== 1000000 || DG_NET !== 400000 || DG_PAY !== 20) throw new Error('ec-pro-rollout: data');
  var DG_W = [['試行', '施設1 · 3か月', 'blue'], ['第1弾', '施設2〜3', 'green'], ['第2弾', '施設4〜6', 'amber'], ['定着', '紙をやめる', 'purple']];
  begin();
  S.push(lesson({
    level: 'pro', id: 'ec-pro-rollout', title: '顧客プロジェクト：介護グループのデジタル化', pillar: '顧客プロジェクト', file: 'rollout.md',
    tag: '6施設の介護グループが紙からタブレットに移ります。成否を決めるのは<b>タイムスタディ</b>、<b>試行</b>、そして<b>人</b>です。',
    notes: [
      '# 顧客：みどりケアグループ（架空）',
      '介護施設6か所、入所者420人、職員380人',
      '紙の記録、FAX、返戻4.0%、残業',
      '',
      '# 調査：タイムスタディ',
      '職員1人1シフトあたり：書類仕事105分',
      '',
      '# 目指す姿',
      'タブレット → 介護記録 → 請求 → 国保連',
      '',
      '# 1施設で試行',
      '書類仕事 105 → 50分、返戻 4.0% → 1.0%',
      '',
      '# 人が先',
      '- 夜勤職員は監視を心配した',
      '- 年配の職員はタブレットを不安に思った',
      '- フロアの推進役が自分のチームに教えた',
      '',
      '# 段階的な展開',
      '試行 → 第1弾 → 第2弾 → 定着',
      '',
      '# 事業計画',
      '残業 1,200 → 700時間 = 月¥1,000,000',
      '運用費¥600,000を引く。初期費用¥8M。回収20か月',
      '',
      '# リスク',
      '- ネットワーク停止：紙に書き、あとで入力',
      '- ロックイン：契約にデータ出力の条項',
      '',
      '# まとめ',
      'まず測り、小さく試し、夜勤を味方にする'
    ],
    wires: W('aw0', 'M 130 90 L 160 90', {}) + W('aw1', 'M 320 90 L 290 90', {}) + W('aw2', 'M 225 120 L 225 196', {}) +
      W('aw3', 'M 290 226 L 320 226', {}) +
      range(3).map(function (k) { return W('ww' + k, 'M ' + (122 + k * 106) + ' 76 L ' + (126 + k * 106) + ' 76', {}); }).join(''),
    html:
      card('cl', 20, 40, 420, hd('みどりケアグループ（架空）') + li(f('介護施設{0}か所 · 入所者{1}人 · 職員{2}人', DG_SITES, DG_RES, num(DG_STAFF))) +
        li('目標：書類仕事、返戻、残業を減らす'), 'green') +
      tag('pn0', 20, 170, 420, '紙の介護記録を、あとでPCに入力し直す', 'red') +
      tag('pn1', 20, 210, 420, 'ケアマネジャーとのサービス票はFAX', 'red') +
      tag('pn2', 20, 250, 420, f('返戻{0}% · 月の残業{1}時間', DG_RET0.toFixed(1), num(DG_OT0)), 'red') +
      cap('bh', 20, 40, 420, '介護職員1人1シフトあたりの書類仕事（分）：導入前') +
      DG_T.map(function (t, k) { return barRow('b' + k, 20, 76 + k * 42, 140, t[1] * 3, 32, t[0], f('{0}分', t[1]), t[3]); }).join('') +
      big('bt', 20, 216, 420, f('{0}分', DG_B), '1人1シフトあたり · 2時間近く', 'red') +
      node('tab', 20, 60, 110, 60, 'タブレット', 'ベッドサイドで記録', 'blue') +
      node('rec', 160, 60, 130, 60, '介護記録', 'クラウドのシステム', 'green') +
      node('sen', 320, 60, 120, 60, 'ベッドセンサー', '夜間のアラート', 'gray') +
      node('bil', 160, 196, 130, 60, '請求', '単位 → 請求', 'purple') +
      node('fed', 320, 196, 120, 60, '国保連', '国保連', 'red') +
      tag('tdl', 20, 290, 420, 'さらに：ケアプランデータ連携でケアマネジャーとのFAXをなくす', 'gray') +
      cap('ah', 20, 40, 420, '試行施設、3か月後：1人1シフトあたりの分数') +
      DG_T.map(function (t, k) { return barRow('a' + k, 20, 76 + k * 42, 140, t[2] * 3, 32, t[0], f('{0}分', t[2]), t[3]); }).join('') +
      big('at', 20, 216, 205, f('{0}分', DG_A), f('以前は{0}分', DG_B), 'green') +
      big('ar', 235, 216, 205, DG_RET1.toFixed(1) + '%', f('返戻 · 以前は{0}%', DG_RET0.toFixed(1)), 'green') +
      card('pp', 20, 40, 420, hd('職員の声とチームの対応') +
        li('「センサーは私たちを見張るため」→ 夜勤チームだけが見る。入所者のためで、責めるためには使わない') +
        li('「タブレットは使えない」→ 大きなボタン、音声入力、練習時間に給料') +
        li('<b>フロアの推進役</b>：信頼される職員がフロアに1人、ほかの人に教える'), 'amber') +
      DG_W.map(function (w, k) { return blk('w' + k, 20 + k * 106, 48, 102, 56, w[0], w[1], w[2]); }).join('') +
      card('wc', 20, 130, 420, hd('各段階のルール') + li('稼働開始は平日。長い休みの前は避ける') +
        li('2週間は紙とタブレットを並行し、その後紙をやめる') + li('go/no-go：記録がそろい、請求が一致し、職員の準備ができている'), 'blue') +
      cap('ch', 20, 40, 420, 'グループの事業計画（月あたり）') +
      barRow('c0', 20, 76, 140, Math.round(DG_SAVE / 6000), 34, '削減した残業', yen(DG_SAVE), 'green') +
      barRow('c1', 20, 120, 140, DG_RUN / 6000, 34, '運用費', yen(DG_RUN), 'red') +
      barRow('c2', 20, 164, 140, Math.round(DG_NET / 6000), 34, '純削減', yen(DG_NET), 'blue') +
      big('cp', 20, 220, 420, f('{0}か月', DG_PAY), f('回収期間 · 初期費用{0} ÷ 月{1}', yen(DG_ONE), yen(DG_NET)), 'blue') +
      card('rk', 20, 40, 420, hd('リスクと対策') + li('<b>ネットワーク停止</b>：フロアごとに印刷した用紙、24時間以内に入力') +
        li('<b>ベンダーロックイン</b>：契約で全データを出力できる') +
        li('<b>個人情報</b>：タブレットにロック、役割ごとのアクセス、私物スマホで撮影しない') +
        li('<b>返戻が減るのは</b>記録が計画と一致する場合だけ：毎週確認'), 'gray'),
    moral: 'まず測り、小さく試し、夜勤を味方にする',
    steps: [
      { at: ['# 顧客：みどりケアグループ（架空）', '介護施設6か所、入所者420人、職員380人', '紙の記録、FAX、返戻4.0%、残業'],
        on: ['cl', 'pn0', 'pn1', 'pn2'],
        say: f('顧客の<b>みどりケアグループ</b>は{0}施設を運営しています。記録は紙で、入力し直しています。請求の{1}%が返戻され、残業も多い状態です。', DG_SITES, DG_RET0.toFixed(1)),
        side: hd('あなたの役割') + li('「デジタル化」のために雇われたITコンサルタント。') +
          li('本当の目標：ケアの時間を取り戻し、職員が辞めないこと。') },
      { at: ['# 調査：タイムスタディ', '職員1人1シフトあたり：書類仕事105分'], on: ['bh', 'bt'].concat(rows('b', 3)),
        say: f('まず<b>測ります</b>。1週間のタイムスタディで、1人1シフトあたり<b>{0}分</b>の書類仕事があり、そのうち{1}分は転記だけだとわかりました。', DG_B, DG_T[1][1]),
        side: hd('タイムスタディ') + li('日勤と夜勤の職員に付き添って観察します。') + li('意見ではなく分数を数えます。') +
          li('この基準値があとで結果を証明します。') },
      { at: ['# 目指す姿', 'タブレット → 介護記録 → 請求 → 国保連'], on: ['tab', 'rec', 'sen', 'bil', 'fed', 'tdl'], w: ['aw0', 'aw1', 'aw2', 'aw3'],
        say: '設計：職員は<b>タブレット</b>で1回だけ記録し、同じ記録が<b>請求</b>と国保連への請求に使われます。センサーは夜間の画面へ。',
        side: hd('システムを選ぶ') + li('記録、請求、データ連携をまとめた介護ソフトを1つ。') +
          li('まず全居室にWi-Fi。'),
        fx: function (a) { a.send($('tab'), $('rec'), '▪'); a.later(600, function () { a.send($('rec'), $('bil'), '▪'); }); a.later(1200, function () { a.send($('bil'), $('fed'), 'claim'); }); } },
      { at: ['# 1施設で試行', '書類仕事 105 → 50分、返戻 4.0% → 1.0%'], on: ['ah', 'at', 'ar'].concat(rows('a', 3)),
        say: f('試行施設で3か月後：書類仕事は<b>{0} → {1}分</b>、返戻は<b>{2}% → {3}%</b>になりました。', DG_B, DG_A, DG_RET0.toFixed(1), DG_RET1.toFixed(1)),
        side: hd('返戻が減った理由') + li('毎週、記録を計画と照らし合わせています。') +
          li('転記による入力ミスがなくなりました。') },
      { at: ['# 人が先', '- 夜勤職員は監視を心配した', '- 年配の職員はタブレットを不安に思った', '- フロアの推進役が自分のチームに教えた'], on: ['pp'],
        say: '難しいのは人です。夜勤職員は<b>監視</b>を、年配の職員は<b>タブレット</b>を不安に思いました。信頼される<b>フロアの推進役</b>がチームに教えました。',
        side: hd('チェンジマネジメント') + li('まず聞き、それぞれの不安に具体的な変更で答えます。') +
          li('練習時間に給料を払います。休憩中の学習は失敗します。') },
      { at: ['# 段階的な展開', '試行 → 第1弾 → 第2弾 → 定着'], on: keys('w', 4).concat(['wc']), w: keys('ww', 3),
        say: 'ほかの施設は<b>段階的に</b>続き、それぞれgo/no-goの確認をします。2週間は紙も並行し、その後やめます。',
        side: hd('日本でのタイミング') + li('ゴールデンウィーク、お盆、年末年始は避けます。') +
          li('月の最初の10日間は避けます。請求を送っている時期です。') },
      { at: ['# 事業計画', '残業 1,200 → 700時間 = 月¥1,000,000', '運用費¥600,000を引く。初期費用¥8M。回収20か月'],
        on: ['ch', 'cp'].concat(rows('c', 3)),
        say: f('残業が{0}時間 × {1} = 月<b>{2}</b>減ります。運用費を引いて<b>{3}</b>の純削減で、初期費用は<b>{4}か月</b>で回収できます。', DG_OT0 - DG_OT1, yen(DG_WAGE), yen(DG_SAVE), yen(DG_NET), DG_PAY),
        side: hd('お金以外の効果') + li('離職が減る：採用と研修には大きな費用がかかります。') +
          li('テクノロジー活用の加算の可能性（2024年）。') + li('両方を示しますが、計画は確実な削減で立てます。') },
      { at: ['# リスク', '- ネットワーク停止：紙に書き、あとで入力', '- ロックイン：契約にデータ出力の条項'], on: ['rk'],
        say: '失敗に備えます。ネットワーク停止時の<b>紙の代替手段</b>、ロックインを防ぐ<b>データ出力</b>の条項、厳しい<b>個人情報</b>のルールです。',
        side: hd('ケアは止められない') + li('システムが動いても動かなくても、入所者にはケアが必要です。') +
          li('代替手段を訓練で試します。') },
      { at: ['# まとめ', 'まず測り、小さく試し、夜勤を味方にする'], on: ['tab', 'rec', 'sen', 'bil', 'fed'], w: ['aw0', 'aw1', 'aw2', 'aw3'], moral: true,
        say: '介護のデジタル化は、<b>まず測り</b>、<b>小さく試し</b>、<b>夜勤</b>の人たちを味方にすると成功します。',
        side: hd('覚えておくこと') + li('基準値：書類仕事105分。') + li('試行：50分、返戻1.0%。') +
          li('残業だけで20か月で回収。') }
    ]
  }));

  /* ======================= 11. The Japan market: 2025, 2040 and the workforce gap ======================= */
  var MK_W22 = 215, MK_W40 = 272, MK_GAP = MK_W40 - MK_W22;   /* care workers, in 10,000s (MHLW estimate, 2024) */
  var MK_P1 = 2911, MK_P9 = 6225, MK_PX = (MK_P9 / MK_P1).toFixed(1); /* Category 1 monthly premium, national average */
  if (MK_GAP !== 57 || MK_PX !== '2.1') throw new Error('ec-pro-market: data');
  var MK_TL = [['2000', '介護保険が始まる', 'blue'], ['2025', '団塊の世代が全員75歳以上', 'amber'], ['2040', '高齢者がピーク近く', 'red']];
  var MK_CC = [['住まい', '安全な住まい', 'gray'], ['医療', '診療所、かかりつけ医', 'blue'], ['介護', '訪問、通所、施設', 'green'],
    ['予防', '活動的に暮らす', 'amber'], ['生活支援', '食事、見守り、手助け', 'purple']];
  var MK_CPOS = [[165, 60], [300, 150], [250, 280], [80, 280], [30, 150]];
  begin();
  S.push(lesson({
    level: 'pro', id: 'ec-pro-market', title: '日本の市場：2025年、2040年と人手不足', pillar: '日本市場', file: 'market.md',
    tag: '日本の介護市場は<b>世界で最も高齢化した人口</b>とともに大きくなり、一方で介護を担える人は<b>減って</b>います。',
    notes: [
      '# 節目',
      '- 2000年：介護保険が始まる',
      '- 2025年：団塊の世代が全員75歳以上',
      '- 2040年：高齢者の数がピークに近づく',
      '',
      '# 規模',
      '- 人口の約29%が65歳以上',
      '- 約700万人が要介護（要支援）認定を受けている',
      '- 65歳以上の保険料：¥2,911（2000〜02年）→ ¥6,225（2024〜26年）',
      '',
      '# 人手不足',
      '介護職員 215万人（2022年）→ 272万人が必要（2040年）',
      '',
      '# 外国人介護職員',
      '- EPA、在留資格「介護」、特定技能',
      '- 技能実習 → 2027年までに新しい制度へ',
      '',
      '# 地域包括ケアシステム',
      '住まい、医療、介護、予防、生活支援をおおむね30分以内で',
      '',
      '# 担い手と圧力',
      '- 非営利法人、介護チェーン、多くの小さな事業所',
      '- 人手不足で小さな訪問介護事業所が閉鎖',
      '',
      '# 機会',
      '- 介護テクノロジー、研修、保険外サービス',
      '- 働く家族介護者への支援',
      '',
      '# まとめ',
      '需要は伸びる。足りない資源は人'
    ],
    wires: W('tw0', 'M 145 80 L 160 80', {}) + W('tw1', 'M 290 80 L 305 80', {}) +
      range(5).map(function (k) { var p = MK_CPOS[k]; return W('cw' + k, 'M 230 218 L ' + (p[0] + 60) + ' ' + (p[1] + 24), { cls: 'dashed' }); }).join(''),
    html:
      MK_TL.map(function (t, k) { return blk('t' + k, 20 + k * 145, 50, 125, 64, t[0], t[1], t[2]); }).join('') +
      card('tc', 20, 140, 420, hd('2025年と2040年が大事な理由') + li('75歳を過ぎると介護の必要が急に増える') +
        li('2040年には働く世代が急に減る：介護する人も保険料を払う人も減る'), 'gray') +
      big('s0', 20, 44, 205, '約29%', 'が65歳以上', 'amber') +
      big('s1', 235, 44, 205, '約700万人', 'が要介護（要支援）認定', 'purple') +
      cap('ph', 20, 150, 420, '65歳以上の月の保険料、全国平均') +
      barRow('p0', 20, 180, 110, Math.round(MK_P1 / 30), 34, '2000–2002', yen(MK_P1), 'gray') +
      barRow('p1', 20, 224, 110, Math.round(MK_P9 / 30), 34, '2024–2026', yen(MK_P9), 'red') +
      tag('px', 20, 280, 420, f('24年で{0}倍：利用者も費用も増加', MK_PX), 'red') +
      cap('wh', 20, 40, 420, '介護職員（万人、国の推計、2024年）') +
      barRow('w0', 20, 76, 120, Math.round(MK_W22 * 0.75), 38, '働く人（2022年）', f('{0}', MK_W22), 'blue') +
      barRow('w1', 20, 128, 120, Math.round(MK_W40 * 0.75), 38, '必要な人（2040年）', f('{0}', MK_W40), 'amber') +
      big('wg', 20, 196, 420, f('+{0}0,000', MK_GAP), '2040年までに必要な介護職員の増加', 'red') +
      card('fr', 20, 40, 420, hd('外国人介護職員の受け入れルート') + li('<b>EPA</b>：インドネシア、フィリピン、ベトナムからの候補者') +
        li('<b>在留資格「介護」</b>：介護福祉士の国家試験に合格後') +
        li('<b>特定技能</b>：技能と日本語の試験') +
        li('<b>技能実習</b>：2027年までに新しい制度（育成就労）に置き換え'), 'blue') +
      tag('frt', 20, 290, 420, '雇う側には日本語の支援、住まい、キャリアの道筋が必要', 'green') +
      X('cc', 160, 194, '<b>高齢者</b><small>自宅で</small>', { w: 140, h: 50, cls: K + 'node red' }) +
      MK_CC.map(function (c, k) { return node('c' + k, MK_CPOS[k][0], MK_CPOS[k][1], 120, 48, c[0], c[1], c[2]); }).join('') +
      card('pl', 20, 40, 420, hd('誰がケアを提供するか') + li('<b>社会福祉法人</b>：特養の大半') +
        li('<b>介護チェーン</b>：多くの拠点を持つ上場・非上場の会社') +
        li('<b>小さな事業所</b>：職員の少ない何千もの訪問介護・デイサービス'), 'gray') +
      tag('pl0', 20, 230, 420, '圧力：ヘルパーが足りず、報酬は国が決める', 'red') +
      tag('pl1', 20, 270, 420, '結果：小さな訪問介護事業所が閉鎖や合併', 'red') +
      card('op', 20, 40, 420, hd('機会') + li('<b>介護テクノロジー</b>：センサー、記録、AIの下書き') +
        li('外国人介護職員の<b>研修と採用</b>') + li('<b>保険外サービス</b>（保険外）：食事、外出、追加の手助けを自費で') +
        li('<b>雇用主</b>：親を介護する社員を支える。介護のために仕事を辞める人は年約10万人'), 'green'),
    moral: '需要は伸び続ける — 足りない資源は人',
    steps: [
      { at: ['# 節目', '- 2000年：介護保険が始まる', '- 2025年：団塊の世代が全員75歳以上', '- 2040年：高齢者の数がピークに近づく'],
        on: ['t0', 't1', 't2', 'tc'], w: ['tw0', 'tw1'],
        say: '市場を形づくる3つの年：<b>2000年</b>に保険が始まり、<b>2025年</b>に団塊の世代が全員75歳以上、<b>2040年</b>に高齢者の数がピークに近づきます。',
        side: hd('「2025年問題」') + li('戦後の大きな世代が2025年までに全員75歳を超えました。') +
          li('「2040年問題」は、その後ろで働き手が減ることです。') },
      { at: ['# 規模', '- 人口の約29%が65歳以上', '- 約700万人が要介護（要支援）認定を受けている'], on: ['s0', 's1'],
        say: '日本の人口の約<b>29%</b>が65歳以上で、約<b>700万人</b>が要介護（要支援）認定を受けています。',
        side: hd('大きな市場') + li('介護保険の費用は年10兆円を超えます。') +
          li('そのほとんどが国の決めた価格です。') },
      { at: ['- 65歳以上の保険料：¥2,911（2000〜02年）→ ¥6,225（2024〜26年）'], on: ['s0', 's1', 'ph', 'px'].concat(rows('p', 2)),
        say: f('65歳以上の平均保険料は月<b>{0}</b>から<b>{1}</b>に上がりました。約<b>{2}倍</b>です。', yen(MK_P1), yen(MK_P9), MK_PX),
        side: hd('費用の圧力') + li('報酬改定のたびに、ケアへの公正な賃金と、払える保険料のバランスを取ります。') +
          li('政策は予防、在宅ケア、生産性向上を進めます。') },
      { at: ['# 人手不足', '介護職員 215万人（2022年）→ 272万人が必要（2040年）'], on: ['wh', 'wg'].concat(rows('w', 2)),
        say: f('国は、2040年までに2022年より<b>約{0}万人多くの介護職員</b>が必要だと推計しています。この差がすべての事業計画を左右します。', MK_GAP),
        side: hd('働き手が足りない理由') + li('賃金が全産業の平均より低い。') +
          li('体を使う仕事、夜勤や週末の勤務。') + li('若い人が全体に少ない。') },
      { at: ['# 外国人介護職員', '- EPA、在留資格「介護」、特定技能', '- 技能実習 → 2027年までに新しい制度へ'], on: ['fr', 'frt'],
        say: '外国人はいくつかのルートで働きます。<b>EPA</b>、<b>在留資格「介護」</b>、<b>特定技能</b>、そして2027年までに新しい制度に変わる技能実習です。',
        side: hd('うまくいくために') + li('介護記録や入所者との会話のための日本語。') +
          li('介護福祉士試験へのはっきりした道筋。') + li('公正な賃金と敬意が人を定着させます。') },
      { at: ['# 地域包括ケアシステム', '住まい、医療、介護、予防、生活支援をおおむね30分以内で'],
        on: ['cc'].concat(keys('c', 5)), w: keys('cw', 5),
        say: '国の政策は<b>地域包括ケアシステム</b>です。住まい、医療、介護、予防、生活支援を自宅からおおむね<b>30分以内</b>で届けます。',
        side: hd('地域包括ケアシステム') + li('中学校区ほどの地域ごとに計画されます。') +
          li('地域包括支援センターが調整します。') + li('目標：望めば最期まで自宅で暮らせること。') },
      { at: ['# 担い手と圧力', '- 非営利法人、介護チェーン、多くの小さな事業所', '- 人手不足で小さな訪問介護事業所が閉鎖'], on: ['pl', 'pl0', 'pl1'],
        say: '事業者は<b>非営利法人</b>から<b>チェーン</b>、<b>小さな事業所</b>までさまざまです。報酬が決まっていてヘルパーが足りないため、小さな事業所は閉鎖や合併をしています。',
        side: hd('集約') + li('大きなグループは事務、研修、ITを共有します。') +
          li('地方の利用者は訪問介護を失うおそれがあります。') },
      { at: ['# 機会', '- 介護テクノロジー、研修、保険外サービス', '- 働く家族介護者への支援'], on: ['op'],
        say: '機会：<b>介護テクノロジー</b>、外国人職員の<b>研修</b>、<b>保険外サービス</b>、そして親を介護する社員を雇用主が支えることです。',
        side: hd('IT人材にとって') + li('介護ソフト、データ連携、センサー、AI。') +
          li('働く家族介護者のための人事ツール。') + li('外国人職員の日本語支援。') },
      { at: ['# まとめ', '需要は伸びる。足りない資源は人'], on: ['wh', 'wg'].concat(rows('w', 2)), moral: true,
        say: '日本の介護市場では、需要は確実です。足りないのは<b>人</b>なので、職員の時間を生み、職員を定着させる会社が勝ちます。',
        side: hd('覚えておくこと') + li('2025年：団塊の世代が75歳以上。2040年：人手不足。') + li('約57万人多くの職員が必要。') +
          li('30分以内の地域包括ケア。') }
    ]
  }));

  /* ======================= 12. Incident: returned claims after a fee revision ======================= */
  var IN_CLIENTS = 300, IN_LINES = 36000;
  var IN_NORM = IN_LINES * 12 / 1000, IN_NOW = IN_LINES * 90 / 1000, IN_EXTRA = IN_NOW - IN_NORM;
  var IN_AVG = 60000, IN_CASH = IN_EXTRA * IN_AVG;
  if (IN_NORM !== 432 || IN_NOW !== 3240 || IN_EXTRA !== 2808 || IN_CASH !== 168480000) throw new Error('ec-pro-incident: data');
  var IN_TL = [['検知', '問い合わせが急増', 'red'], ['切り分け', 'どのコード？', 'amber'], ['修正', '報酬表', 'blue'], ['回復', '再請求', 'green']];
  var IN_WHY = ['請求が戻った：加算のコードが通らなかった', '報酬表が新しい区分の1つを古いコードに対応させていた',
    'テストは最もよく使う区分だけだった', '改定のチェックリストに全区分の確認がなかった', '根本原因：リリースの手順の穴'];
  begin();
  S.push(lesson({
    level: 'pro', id: 'ec-pro-incident', title: 'インシデント：報酬改定後の返戻', pillar: 'インシデント', file: 'incident.md',
    tag: '報酬表のソフトのバグで、何千件もの請求が戻ってきます。データを素早く直し、<b>顧客の資金を守り</b>、そして手順を直します。',
    notes: [
      '# つばさシステムズ（架空）',
      '事業者300社の介護請求ソフト',
      '月36,000件の請求明細',
      '',
      '# 何が起きたか',
      '報酬改定のあと、返戻が急増',
      '通常1.2% = 432件、今月9.0% = 3,240件',
      '',
      '# 影響',
      '増えた2,808件 × ¥60,000 = ¥168Mの入金が1か月遅れ',
      '',
      '# 対応',
      '検知 → 切り分け → 修正 → 回復',
      '- 次の10日までに再請求',
      '- 何が起きたか、いつ入金されるかを顧客に伝える',
      '',
      '# なぜなぜ分析',
      '新しい加算の区分が古いコードに対応づけられていた',
      '',
      '# 再発防止',
      '- すべての区分をサンプル請求でテスト',
      '- 改定のチェックリストと1日前までのリハーサル',
      '- 顧客ごとの返戻率を監視',
      '',
      '# まとめ',
      '介護では、請求のバグは顧客の資金の危機'
    ],
    wires: range(3).map(function (k) { return W('iw' + k, 'M ' + (122 + k * 106) + ' 76 L ' + (126 + k * 106) + ' 76', {}); }).join('') +
      range(4).map(function (k) { return W('yw' + k, 'M 230 ' + (90 + k * 62) + ' L 230 ' + (102 + k * 62), {}); }).join(''),
    html:
      node('ven', 20, 60, 180, 64, 'つばさシステムズ', '請求ソフト（架空）', 'blue') +
      node('pr', 260, 60, 180, 64, f('事業者{0}社', IN_CLIENTS), 'デイサービス、訪問介護', 'green') +
      node('fd', 260, 170, 180, 64, '国保連', '請求を審査', 'red') +
      tag('vl', 20, 270, 420, f('月{0}件の請求明細', num(IN_LINES)), 'gray') +
      cap('rh', 20, 40, 420, '月ごとの返戻件数') +
      barRow('r0', 20, 76, 120, Math.round(IN_NORM / 16), 38, '通常 1.2%', num(IN_NORM), 'gray') +
      barRow('r1', 20, 128, 120, Math.round(IN_NOW / 16), 38, '今月 9.0%', num(IN_NOW), 'red') +
      big('cash', 20, 200, 420, f('¥{0}M', Math.round(IN_CASH / 1000000)), f('増加{0}件 × {1} · 入金が1か月遅れ', num(IN_EXTRA), yen(IN_AVG)), 'red') +
      card('ci', 20, 300, 420, hd('小さなデイサービスにとって') + li('請求1か月分の遅れ = 給料を貯金から払う'), 'amber') +
      IN_TL.map(function (t, k) { return blk('s' + k, 20 + k * 106, 48, 102, 56, t[0], t[1], t[2]); }).join('') +
      card('sc', 20, 130, 420, hd('最初の48時間') + li('<b>検知</b>：問い合わせと返戻の通知が急増') +
        li('<b>切り分け</b>：返戻はすべて同じ加算コードと区分') +
        li('<b>修正</b>：報酬表を直し、テスト済みの緊急修正をリリース') +
        li('<b>回復</b>：次の10日までに請求を作り直して再送'), 'blue') +
      card('cm', 20, 130, 420, hd('顧客へのお知らせ（わかりやすく）') + li('何が起きたか、当社の誤りであること') +
        li('どの請求が対象か、利用者名つきで') + li('いつ入金されるか、誰に連絡するか'), 'green') +
      IN_WHY.map(function (w, k) { return tag('y' + k, 30, 56 + k * 62, 400, (k + 1) + '. ' + w, k === 4 ? 'red' : 'amber'); }).join('') +
      card('pv', 20, 40, 420, hd('予防') + li('テストに<b>すべての</b>区分と加算のサンプル請求') +
        li('1人が責任を持つ改定のチェックリストと、1日前までのリハーサル') +
        li('顧客ごとの返戻率のダッシュボード：3%を超えたら警告') +
        li('責めない振り返りをチーム全体で共有'), 'purple'),
    moral: '介護では、請求のバグは顧客の資金の危機',
    steps: [
      { at: ['# つばさシステムズ（架空）', '事業者300社の介護請求ソフト', '月36,000件の請求明細'], on: ['ven', 'pr', 'fd', 'vl'],
        say: f('あなたは<b>つばさシステムズ</b>のサポート責任者です。同社の請求ソフトは<b>事業者{0}社</b>の請求を送っています。月{1}件です。', IN_CLIENTS, num(IN_LINES)),
        side: hd('請求ソフトが大事な理由') + li('事業者は毎月の請求で成り立っています。') +
          li('報酬表は改定のたびに変わります。'),
        fx: function (a) { a.send($('ven'), $('pr'), 'update'); a.later(700, function () { a.send($('pr'), $('fd'), 'claims'); }); } },
      { at: ['# 何が起きたか', '報酬改定のあと、返戻が急増', '通常1.2% = 432件、今月9.0% = 3,240件'],
        on: ['rh'].concat(rows('r', 2)),
        say: f('<b>報酬改定</b>後の最初の月、返戻が<b>{0}</b>件から<b>{1}</b>件に急増します。', num(IN_NORM), num(IN_NOW)),
        side: hd('早く気づく') + li('通常の月は率が安定しています。') + li('多くの顧客で同時に増えたら、原因は顧客ではなくソフトです。') },
      { at: ['# 影響', '増えた2,808件 × ¥60,000 = ¥168Mの入金が1か月遅れ'], on: ['rh', 'cash', 'ci'].concat(rows('r', 2)),
        say: f('増えた{0}件 × 平均{1} = <b>¥{2}百万</b>が、事業者に<b>1か月遅れて</b>届きます。', num(IN_EXTRA), yen(IN_AVG), Math.round(IN_CASH / 1000000)),
        side: hd('人への影響') + li('事業者はもともと請求の入金を約2か月待っています。') +
          li('さらに1か月遅れると、小さな事業所では給料が遅れるかもしれません。') },
      { at: ['# 対応', '検知 → 切り分け → 修正 → 回復'], on: keys('s', 4).concat(['sc']), w: keys('iw', 3),
        say: 'インシデントとして対応します。<b>検知</b>し、<b>切り分け</b>、テスト済みの緊急修正で報酬表を<b>修正</b>し、請求を<b>回復</b>します。',
        side: hd('インシデントの責任者は1人') + li('役割を明確に：修正、サポート、顧客への連絡。') + li('事実の時系列を共有します。') },
      { at: ['- 次の10日までに再請求'], on: keys('s', 4).concat(['sc']), w: keys('iw', 3),
        say: '回復には期限があります。修正した請求は<b>次の10日まで</b>に送らないと、事業者はさらに1か月待つことになります。',
        side: hd('顧客ごとに支援する') + li('事業者ごとの対象明細の一覧。') +
          li('ソフトにワンクリックの「再作成して再送」。') + li('対応していない顧客には電話。'),
        fx: function (a) { a.flash($('s3')); } },
      { at: ['- 何が起きたか、いつ入金されるかを顧客に伝える'], on: keys('s', 4).concat(['cm']), w: keys('iw', 3),
        say: '顧客には早く、わかりやすく伝えます。<b>何が起きたか</b>、どの請求か、<b>いつ入金されるか</b>。誤りを認めます。',
        side: hd('信頼') + li('黙っていると、顧客は推測して電話をかけてきます。') + li('日本の顧客は、お詫びと、はっきりした再発防止策を期待します。') },
      { at: ['# なぜなぜ分析', '新しい加算の区分が古いコードに対応づけられていた'], on: keys('y', 5), w: keys('yw', 4),
        say: '<b>なぜ</b>を5回問います。バグは1つの対応づけでしたが、根本原因はすべての区分をテストしない<b>リリースの手順</b>でした。',
        side: hd('責めない振り返り') + li('責める人ではなく、手順の穴を探します。') +
          li('対応づけをしたエンジニアも対策の設計に加わります。') },
      { at: ['# 再発防止', '- すべての区分をサンプル請求でテスト', '- 改定のチェックリストと1日前までのリハーサル', '- 顧客ごとの返戻率を監視'],
        on: ['pv'],
        say: '再発防止：<b>すべての区分</b>のサンプル請求、改定ごとの<b>チェックリストとリハーサル</b>、顧客ごとの<b>返戻率</b>の警告です。',
        side: hd('次の改定') + li('次の大きな報酬改定は2027年の予定です。') +
          li('チェックリストは何か月も前に始めます。') },
      { at: ['# まとめ', '介護では、請求のバグは顧客の資金の危機'], on: ['ven', 'pr', 'fd', 'vl'], moral: true,
        say: '介護事業者は毎月の請求で成り立っています。請求のバグは<b>資金の危機</b>なので、素早く直し、わかりやすく伝え、手順の穴をふさぎます。',
        side: hd('覚えておくこと') + li('検知 → 切り分け → 修正 → 回復。') + li('10日までに再送。') +
          li('改定の前にすべての区分をテスト。') }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ec-pro-rollout': {
      facts: [['タイムスタディ', '実際のシフトで作業ごとの分数を測る。事業計画の基準値'],
        ['フロアの推進役', '最初に覚えてチームに教える、信頼される職員'],
        ['Go/no-go', '各段階の前の確認：記録がそろい、請求が一致し、職員の準備ができている'],
        ['回収期間', '初期費用 ÷ 月の純削減。ここでは¥8M ÷ ¥400,000 = 20か月'],
        ['紙の代替手段', 'ネットワーク停止時に使う印刷した用紙。あとで入力']],
      pitfalls: ['タイムスタディではなくベンダーのデモから始める。',
        '長い休みの前や月の最初の10日間に稼働を始める。',
        '抵抗も効果も最も大きい夜勤を無視する。'],
      uses: ['ITコンサルティング会社が介護のデジタル化プロジェクトを進める。',
        '介護グループが試行の結果を使って補助金を申請する。',
        'ベンダーが新しい顧客ごとにgo/no-goの一覧を使う。'],
      interview: [{ q: '介護施設へのタブレット導入の事業計画をどう作りますか？', a: '今の書類仕事と残業を測り、試行し、削減した残業を運用費と初期費用と比べて回収期間を出します。離職の減少などの効果は別に示します。' },
        { q: '職員がセンサーは見張るためだと言います。どうしますか？', a: '話を聞き、データを見る人を限り、責めるためではなく入所者のためと文書で示し、夜勤職員にアラートの設計に加わってもらいます。' }]
    },
    'ec-pro-market': {
      facts: [['2025年問題', '2025年までに団塊の世代が全員75歳以上になる'],
        ['人材の推計', '2040年に介護職員約272万人が必要。2022年は約215万人'],
        ['第1号保険料', '全国平均で月¥2,911（2000〜02年）、¥6,225（2024〜26年）'],
        ['地域包括ケアシステム', '住まい、医療、介護、予防、生活支援をおおむね30分以内で'],
        ['外国人職員の受け入れルート', 'EPA、在留資格「介護」、特定技能、技能実習（2027年までに置き換え）']],
      pitfalls: ['採用の計画なしに、需要だけで成長を計画する。',
        '外国人職員を、キャリアを育てずに短期の労働力として扱う。',
        '保険外サービスを保険が使えるかのような価格にする。'],
      uses: ['介護会社が採用できる職員を軸に新しい拠点を計画する。',
        'IT企業が介護ソフトの市場規模を見積もる。',
        '人事が親を介護する社員への支援をつくる。'],
      interview: [{ q: '日本の介護市場で最大の制約は何ですか？', a: '働き手です。需要は確実ですが、国は2040年までに2022年より約57万人多くの介護職員が必要と推計しており、働く世代は減っています。' },
        { q: '地域包括ケアシステムとは何ですか？', a: '住み慣れた地域で暮らし続けられるよう、住まい、医療、介護、予防、生活支援を自宅からおおむね30分以内で提供する政策です。' }]
    },
    'ec-pro-incident': {
      facts: [['返戻', '国保連から戻される。修正して再送し、1か月遅れて入金'],
        ['報酬表', 'ソフトが持つ全国の単位とコードの写し。改定のたびに変わる'],
        ['緊急修正（ホットフィックス）', '1つの不具合を直す、小さく急ぎのテスト済みリリース'],
        ['なぜなぜ分析', 'なぜを繰り返し問い、手順の原因にたどり着く'],
        ['責めない振り返り', '人ではなく仕組みを直す、インシデント後の振り返り']],
      pitfalls: ['修正ができるまで顧客に何も伝えない。',
        '対応づけだけ直してテストの穴を残し、次の改定で繰り返す。',
        '返戻の合計だけを見て、顧客ごとの率を見ない。'],
      uses: ['介護ソフトの会社が2027年の改定に備える。',
        'サポートチームが返戻のダッシュボードを作る。',
        '事業者がベンダーに改定のテスト計画を求める。'],
      interview: [{ q: '報酬改定のあと返戻が急増しました。まず何をしますか？', a: '多くの顧客で増えているか確かめ、共通のコードを見つけ、広がりを止め、報酬表を直してテストし、10日までの再送を手伝い、いつ入金されるかをわかりやすく伝えます。' },
        { q: '再発をどう防ぎますか？', a: 'すべての区分と加算をサンプル請求でテストし、改定のチェックリストとリハーサルを行い、顧客ごとの返戻率を監視し、責めない振り返りを共有します。' }]
    }
  });
})();
