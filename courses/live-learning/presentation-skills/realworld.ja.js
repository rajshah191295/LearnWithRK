/* Presentation Skills track: Real-world lessons (level 'pro'): a client pitch, presenting in Japan, and
 * when things go wrong on the day. Stage is 800 x 450 px; NOTES panel lines are found by fixed keys (N.at).
 * Every step paints its full end state; every number on stage comes from the fixed data at the top of
 * each lesson, with a check that throws if it drifts. Classes and ids start with psk (CSS: realworld.css).
 * People, companies and figures are fictional examples. Business customs vary by company; the Japan
 * lesson describes common patterns, not rules. */
(function () {
  'use strict';
  var I = LL.item;
  var TONES = 'gray blue green red amber purple';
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
  /* kit('psk1a-'): it() places an item (hidden at first) and remembers its id; paint(a, 'x y') shows exactly x and y */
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
  var FIG = '<svg class="psk-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="psk-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/><circle class="psk-hd" cx="32" cy="20" r="14"/></svg>';

  var S = [];

  /* ======================= 10. Pitching to a Client ======================= */
  (function () {
    var K = kit('psk4a-'), it = K.it;
    var N = notes('client-pitch', [
      ['h', '# 顧客へのピッチ'],
      ['h1', 'PaperKite → Hoshizora Foods、45 分'],
      ['', ''],
      ['di', '# 事前：ヒアリング'],
      ['di1', '- 誰が決め、誰が使い、誰が止められる？'],
      ['di2', '- それぞれの人は何を心配している？'],
      ['', ''],
      ['op', '# 相手の状況から始める'],
      ['op1', '- 相手の課題を、相手の言葉で'],
      ['op2', '- 確認：「この理解で合っていますか？」'],
      ['', ''],
      ['tm', '# 時間を計画する'],
      ['tm1', '- 話すのは約半分、残りは議論に'],
      ['', ''],
      ['vl', '# 価値と選択肢'],
      ['vl1', '- 相手が検算できる価値の計算を見せる'],
      ['vl2', '- 2〜3 の選択肢と、明確な推奨 1 つ'],
      ['', ''],
      ['pr', '# 実績とリスク'],
      ['pr1', '- 各懸念に根拠を示して答える'],
      ['pr2', '- リスクと対策を自分から挙げる'],
      ['', ''],
      ['nx', '# 次の一歩'],
      ['nx1', '- 小さく、期日つきで、双方に担当者'],
      ['', ''],
      ['tk', '# まとめ'],
      ['tk1', '- 相手の課題を先に、明確な推奨、具体的な次の一歩']
    ]);
    var PLAN = [['相手の状況', 5], ['アプローチと実績', 12], ['選択肢と価格', 8], ['議論', 20]];
    var SLOT = PLAN.reduce(function (s, p) { return s + p[1]; }, 0);
    var TALK = SLOT - PLAN[3][1];
    var STORES = 20, HOURS = 1.5, DAYS = 300, RATE = 1500;
    var HRS = STORES * HOURS * DAYS, VALUE = HRS * RATE / 1e6;
    var OPTS = [['A', '在庫アプリのみ', 6.0], ['B', 'アプリ、店舗用タブレット、研修', 9.5], ['C', 'B ＋ 需要予測', 14.0]];
    var REC = 1, PAYM = Math.round(OPTS[REC][2] / VALUE * 12);
    if (SLOT !== 45 || TALK !== 25 || Math.round(PLAN[3][1] / SLOT * 100) !== 44 || HRS !== 9000 || VALUE !== 13.5 || PAYM !== 8) throw new Error('client-pitch: data drifted');
    var PEOPLE = [['伊藤さん', 'COO、決裁者', 'amber'], ['加藤さん', 'IT 責任者', 'blue'], ['原さん', '店舗運営', 'purple']];
    var WORRY = ['回収期間は本当？', 'うちのレジとつながる？', 'パートさんでも使える？'];
    var ANSWER = [fmt('約 {0} か月で回収', PAYM), '同じレジ連携が類似チェーンで稼働中', '15 分の研修動画、店舗で検証済み'];
    var html = '';
    PEOPLE.forEach(function (p, k) {
      html += it('f' + k, 34 + k * 96, 30, FIG + '<b>' + p[0] + '</b><small>' + p[1] + '</small>', { w: 64, cls: 'psk-fig ' + p[2] });
      html += it('w' + k, 20 + k * 96, 132, WORRY[k], { w: 90, cls: 'psk-box psk4a-bub ' + p[2] });
    });
    var PX = 440 / SLOT;
    html += it('plan', 316, 22, '<div class="hd">' + fmt('{0} 分の計画', SLOT) + '</div><div class="psk4a-bar">' +
      PLAN.map(function (p, k) { var w = Math.round(p[1] * PX); return '<div class="psk4a-seg psk4a-s' + k + '" style="width:' + w + 'px">' + fmt('{0} 分', p[1]) + '</div>'; }).join('') +
      '</div><div class="psk4a-legend">' + PLAN.map(function (p, k) { return '<span><i class="psk4a-s' + k + '"></i>' + p[0] + '</span>'; }).join('') + '</div>', { w: 464, cls: 'card gray' });
    html +=
      it('sit', 20, 206, '<div class="hd">スライド 1：御社の状況</div>「各店舗は毎日<b>2 時間</b>を手作業の棚卸しに使っています。」<span class="psk-cap">原さん、ヒアリングより</span>' +
        '<div class="psk4a-check">この理解で合っていますか？</div>', { w: 280, cls: 'card green' }) +
      it('val', 316, 120, '<div class="hd">相手が検算できる価値</div>' +
        fmt('{0} 店舗 × {1} 時間の節約 × {2} 日 = 年 <b>{3} 時間</b> × ¥{4} = <b>¥{5}M</b>', STORES, HOURS, DAYS, HRS.toLocaleString('en-US'), RATE.toLocaleString('en-US'), VALUE.toFixed(1)), { w: 464, cls: 'card blue' });
    OPTS.forEach(function (o, k) {
      html += it('o' + k, 316 + k * 158, 222, '<div class="hd">' + fmt('案 {0}', o[0]) + '</div>' + o[1] + '<div class="psk4a-price">' + fmt('¥{0}M', o[2].toFixed(1)) + '</div>', { w: 148, cls: 'card gray psk4a-opt' });
    });
    html +=
      it('rec', 316 + REC * 158 + 14, 198, '推奨', { cls: 'psk-tag green' }) +
      it('risk', 20, 342, '<b>リスク：</b>12 月は繁忙期 → その後の 2 月に開始。', { w: 280, cls: 'psk-box amber' }) +
      it('next', 316, 342, '<b>次の一歩：</b>2 店舗で 6 週間の試行、6 月 30 日に判断 · 担当：伊藤さんと Leo（PaperKite）', { w: 464, cls: 'psk-box purple' }) +
      I('psk4a-moral', 0, 398, moralHtml('相手の課題を先に、明確な推奨、具体的な次の一歩'), { w: 800, cls: 'moral hidden' });
    var FIGS = 'f0 f1 f2', WS = 'w0 w1 w2', OS = 'o0 o1 o2';
    var worries = function (a, solved) {
      PEOPLE.forEach(function (p, k) {
        a.text('psk4a-w' + k, solved ? '✓ ' + ANSWER[k] : WORRY[k]);
        a.rm('psk4a-w' + k, TONES); a.add('psk4a-w' + k, solved ? 'green' : p[2]);
      });
    };
    var opts = function (a, rec) {
      OPTS.forEach(function (o, k) { a.rm('psk4a-o' + k, TONES + ' psk4a-dim'); a.add('psk4a-o' + k, rec && k === REC ? 'green' : 'gray'); if (rec && k !== REC) a.add('psk4a-o' + k, 'psk4a-dim'); });
    };
    S.push({
      level: 'pro', id: 'client-pitch', title: '顧客へのピッチ', pillar: '営業', file: 'client-pitch.md',
      tag: '<b>一人ひとりの懸念</b>を軸にピッチを組み立て、相手が検算できる価値を示し、1 つの案を推奨し、期日つきの次の一歩を持ち帰ります。',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h', 'h1'), say: 'PaperKite は Hoshizora Foods に店舗在庫アプリを提案します。45 分、相手はそれぞれ違うことを気にしている 3 人です。', run: function (a) {
          K.paint(a, FIGS);
        }, wait: 3600 },
        { line: N.at('di', 'di1', 'di2'), say: 'ピッチ前のヒアリングで、一人ひとりが何を<b>心配</b>しているかがわかりました。資料は PaperKite ではなく、その心配を軸に組み立てます。', run: function (a) {
          K.paint(a, FIGS + ' ' + WS); worries(a, false);
        }, wait: 3800 },
        { line: N.at('op', 'op1', 'op2'), say: 'ピッチは原さんの言葉を引用した<b>相手の状況</b>と、「この理解で合っていますか？」という確認から始まります。相手はここで訂正するか、うなずきます。', run: function (a) {
          K.paint(a, FIGS + ' ' + WS + ' sit'); worries(a, false); a.flash('psk4a-sit');
        }, wait: 3800 },
        { line: N.at('tm', 'tm1'), say: fmt('{0} 分は計画済み：PaperKite が話すのは {1} 分、そして<b>{2} 分</b>、ほぼ半分を議論にあてます。', SLOT, TALK, PLAN[3][1]), run: function (a) {
          K.paint(a, FIGS + ' ' + WS + ' sit plan'); worries(a, false);
        }, wait: 3800 },
        { line: N.at('vl', 'vl1'), say: fmt('価値の計算は、その場で検算できるほどシンプル：年 {0} 時間、約 <b>¥{1}M</b> の価値です。', HRS.toLocaleString('en-US'), VALUE.toFixed(1)), run: function (a) {
          K.paint(a, FIGS + ' ' + WS + ' sit plan val'); worries(a, false); a.flash('psk4a-val');
        }, wait: 3800 },
        { line: N.at('vl2'), say: '3 つの選択肢と明確な<b>推奨</b>。B が目標に合い、A と C は減らしたり増やしたりしたときのコストを示します。', run: function (a) {
          K.paint(a, FIGS + ' ' + WS + ' sit plan val rec ' + OS); worries(a, false); opts(a, true);
        }, wait: 3800 },
        { line: N.at('pr', 'pr1'), say: fmt('どの心配にも<b>根拠</b>つきで答えます：約 {0} か月で回収、他社で稼働中のレジ連携、短い研修動画。', PAYM), run: function (a) {
          K.paint(a, FIGS + ' ' + WS + ' sit plan val rec ' + OS); worries(a, true); opts(a, true);
        }, wait: 4000 },
        { line: N.at('pr2'), say: '顧客より先に<b>リスク</b>を挙げます：12 月は繁忙期なので、開始を 2 月に。', run: function (a) {
          K.paint(a, FIGS + ' ' + WS + ' sit plan val rec risk ' + OS); worries(a, true); opts(a, true);
        }, wait: 3600 },
        { line: N.at('nx', 'nx1'), say: '<b>小さく期日つきの次の一歩</b>を持ち帰ります：2 店舗での試行、判断日、双方の担当者。', run: function (a) {
          K.paint(a, FIGS + ' ' + WS + ' sit plan val rec risk next ' + OS); worries(a, true); opts(a, true); a.flash('psk4a-next');
        }, wait: 3800 },
        { line: N.at('tk', 'tk1'), say: 'ピッチとは、相手の課題についての対話です。<b>相手の課題を先に、明確な推奨、具体的な次の一歩。</b>', run: function (a) {
          K.paint(a, FIGS + ' ' + WS + ' sit plan val rec risk next moral ' + OS); worries(a, true); opts(a, true);
        }, wait: 3600 }
      ]
    });
  })();

  /* ======================= 11. Presenting in Japan ======================= */
  (function () {
    var K = kit('psk4b-'), it = K.it;
    var N = notes('japan-presenting', [
      ['h', '# 日本でのプレゼン'],
      ['h1', 'よくあるパターン。会社によって違う'],
      ['', ''],
      ['nm', '# 根回し'],
      ['nm1', '- 会議の前に、主要な人それぞれと話す'],
      ['nm2', '- 計画の変更は会議室ではなく、非公式の場で'],
      ['', ''],
      ['ma', '# 資料'],
      ['ma1', '- 詳しい日本語の資料を早めに送る'],
      ['ma2', '- 結論から（PREP：結論、理由、具体例、結論）'],
      ['', ''],
      ['mt', '# 会議'],
      ['mt1', '- 新しい出席者とは名刺交換'],
      ['mt2', '- 多くの場合は決定の確認の場。驚きはなし'],
      ['mt3', '- 会議室で質問が少なくても「ノー」ではない'],
      ['', ''],
      ['rg', '# 稟議'],
      ['rg1', '- 上位へと順に承認される書面の提案'],
      ['rg2', '- スケジュールに数週間を見込む'],
      ['', ''],
      ['tk', '# まとめ'],
      ['tk1', '- 会議は、根回しで築いたものを確認する場']
    ]);
    /* org chart of Kawase Logistics: [key, label, x, y] */
    var ORG = [
      ['ex', '役員', 150, 30],
      ['dh', '本部長', 150, 102],
      ['it', 'IT 部長', 40, 174],
      ['fi', '財務部長', 290, 174],
      ['sc', '課長 遠藤さん', 40, 246]
    ];
    var NW = 160;
    var RINGI = ['sc', 'it', 'dh', 'ex'];
    var WEEKS = [['根回し', 3], ['会議', 1], ['稟議', 2]];
    var TOTAL = WEEKS.reduce(function (s, w) { return s + w[1]; }, 0);
    if (TOTAL !== 6 || RINGI.length !== 4 || ORG.length !== 5) throw new Error('japan-presenting: data drifted');
    var pos = {}; ORG.forEach(function (o) { pos[o[0]] = o; });
    var mid = function (k) { return [pos[k][2] + NW / 2, pos[k][3] + 20]; };
    var line = function (id, f, t) { var p = mid(f), q = mid(t); return LL.wire('psk4b-' + id, 'M' + p[0] + ' ' + (p[1] + 20) + ' L' + q[0] + ' ' + (q[1] - 20), { marker: 'none' }); };
    var html = LL.svg(line('l0', 'ex', 'dh') + line('l1', 'dh', 'it') + line('l2', 'dh', 'fi') + line('l3', 'it', 'sc'));
    ORG.forEach(function (o) { html += it(o[0], o[2], o[3], o[1], { w: NW, h: 40, cls: 'psk-box gray psk4b-node' }); });
    html +=
      it('log', 460, 22, '<div class="hd">Priya の根回しメモ</div>' +
        '<div class="psk-row psk4b-off" id="psk4b-n0"><span>遠藤さん</span><b>賛成。予算のタイミングが心配</b></div>' +
        '<div class="psk-row psk4b-off" id="psk4b-n1"><span>IT</span><b>まずセキュリティ審査をしたい</b></div>' +
        '<div class="psk-row psk4b-off" id="psk4b-n2"><span>財務</span><b>費用を 2 つの会計年度に分けたい</b></div>' +
        '<div class="psk-row psk4b-off" id="psk4b-n3"><span>計画の変更</span><b>フェーズ 2 を 4 月（新年度）へ</b></div>', { w: 320, cls: 'card blue' }) +
      it('mat', 460, 200, '<span class="chip blue">日本語の資料を 3 日前に送付</span> <span class="chip blue">結論から</span>', { w: 320, cls: 'psk4b-chips' }) +
      it('meet', 460, 270, '<b>会議：</b>名刺交換、計画の説明、驚きはなし。会議室での質問は少なめ。', { w: 320, cls: 'psk-box green' }) +
      it('qa', 460, 270, '<b>翌日：</b>遠藤さん経由でメールの質問が 3 つ。Priya は書面で回答。', { w: 320, cls: 'psk-box purple' }) +
      it('doc', 206, 248, '<b>稟議書</b> 回覧中', { w: 74, cls: 'psk-box amber psk4b-doc' }) +
      it('tl', 20, 346, '<div class="psk4b-bar">' + WEEKS.map(function (w, k) {
        return '<div class="psk4b-wk psk4b-w' + k + '" style="flex:' + w[1] + '">' + fmt('{0}：{1} 週', w[0], w[1]) + '</div>';
      }).join('') + '</div>', { w: 760, cls: 'psk4b-tlx' }) +
      it('tot', 20, 316, fmt('承認まで {0} 週間', TOTAL), { cls: 'psk-tag amber' }) +
      I('psk4b-moral', 0, 398, moralHtml('会議は、根回しで築いたものを確認する場'), { w: 800, cls: 'moral hidden' });
    var NODES = ORG.map(function (o) { return o[0]; }).join(' ');
    var LINES = 'l0 l1 l2 l3';
    var node = function (a, k, t) { a.rm('psk4b-' + k, TONES); a.add('psk4b-' + k, t); };
    var notesUpTo = function (a, n) { for (var j = 0; j < 4; j++) { if (j < n) a.rm('psk4b-n' + j, 'psk4b-off'); else a.add('psk4b-n' + j, 'psk4b-off'); } };
    var tones = function (a, map) { ORG.forEach(function (o) { node(a, o[0], map[o[0]] || 'gray'); }); };
    var GREEN_ALL = { ex: 'green', dh: 'green', it: 'green', fi: 'green', sc: 'green' };
    var stamps = function (a, n) {
      RINGI.forEach(function (k, j) { if (j < n) a.add('psk4b-' + k, 'psk4b-stamp'); else a.rm('psk4b-' + k, 'psk4b-stamp'); });
      var at = pos[RINGI[Math.max(0, Math.min(n, RINGI.length) - 1)]];
      a.move('psk4b-doc', at[2] + NW + 6, at[3] + 2);
    };
    var base = function (a) { a.draw(K.P(LINES)); };
    S.push({
      level: 'pro', id: 'japan-presenting', title: '日本でのプレゼン', pillar: '日本', file: 'japan-presenting.md',
      tag: '会議の前の根回し、早めに送る詳しい資料、そして<b>稟議</b>の時間。多くの日本企業での決まり方です。',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h', 'h1'), say: 'Sakura Systems の Priya は Kawase Logistics にクラウド移行を提案します。多くの日本企業では、大きな会議は決定をする場ではなく<b>確認する</b>場です。', run: function (a) {
          K.paint(a, NODES + ' ' + LINES); base(a); tones(a, {}); notesUpTo(a, 0); stamps(a, 0);
        }, wait: 4000 },
        { line: N.at('nm', 'nm1'), say: 'まずは<b>根回し</b>：会議の前の一対一の話し合い。窓口の遠藤さんは賛成ですが、予算のタイミングを心配しています。', run: function (a) {
          K.paint(a, NODES + ' ' + LINES + ' log'); base(a); tones(a, { sc: 'green' }); notesUpTo(a, 1);
        }, wait: 4000 },
        { line: N.at('nm1'), say: '遠藤さんと一緒に IT と財務の部長を訪ねます。IT はセキュリティ審査を、財務は費用を 2 つの会計年度に分けることを求めます。', run: function (a) {
          K.paint(a, NODES + ' ' + LINES + ' log'); base(a); tones(a, { sc: 'green', it: 'amber', fi: 'amber' }); notesUpTo(a, 3);
        }, wait: 4000 },
        { line: N.at('nm2'), say: 'Kawase の会計年度は、多くの日本企業と同じく 4 月始まり。Priya はフェーズ 2 をそこへ移し、審査も加えます。会議の前に<b>非公式の場で</b>。', run: function (a) {
          K.paint(a, NODES + ' ' + LINES + ' log'); base(a); tones(a, { sc: 'green', it: 'green', fi: 'green', dh: 'green' }); notesUpTo(a, 4);
        }, wait: 4200 },
        { line: N.at('ma', 'ma1', 'ma2'), say: '資料：<b>詳しい日本語の資料</b>を数日前に送ります。多くの出席者が事前にじっくり読むからです。スライドは結論から始めます。', run: function (a) {
          K.paint(a, NODES + ' ' + LINES + ' log mat'); base(a); tones(a, { sc: 'green', it: 'green', fi: 'green', dh: 'green' }); notesUpTo(a, 4);
        }, wait: 4000 },
        { line: N.at('mt', 'mt1', 'mt2'), say: '会議では新しい出席者と名刺交換をして発表します。根回しのおかげで、会議室に<b>驚きはありません</b>。', run: function (a) {
          K.paint(a, NODES + ' ' + LINES + ' log mat meet'); base(a); tones(a, GREEN_ALL); notesUpTo(a, 4);
        }, wait: 4000 },
        { line: N.at('mt3'), say: '会議室では質問が少なかったものの、それは「ノー」ではありませんでした。翌日、遠藤さん経由で質問が届き、彼女は<b>書面で</b>答えます。', run: function (a) {
          K.paint(a, NODES + ' ' + LINES + ' log mat qa'); base(a); tones(a, GREEN_ALL); notesUpTo(a, 4);
        }, wait: 4000 },
        { line: N.at('rg', 'rg1'), say: 'そして<b>稟議</b>：上位へと順に回る書面の提案で、各管理職が押印か電子承認をします。', run: function (a) {
          K.paint(a, NODES + ' ' + LINES + ' log mat qa doc'); base(a); tones(a, GREEN_ALL); notesUpTo(a, 4);
          stamps(a, 1); a.later(700, function () { stamps(a, 2); }); a.later(1400, function () { stamps(a, 3); }); a.later(2100, function () { stamps(a, 4); });
        }, wait: 4200 },
        { line: N.at('rg2'), say: fmt('最初の話し合いから承認まで {0} 週間。遅く感じますが、その時点で全員が合意済みなので、後からの反発が少なくなります。', TOTAL), run: function (a) {
          K.paint(a, NODES + ' ' + LINES + ' log mat qa doc tl tot'); base(a); tones(a, GREEN_ALL); notesUpTo(a, 4); stamps(a, 4);
        }, wait: 4000 },
        { line: N.at('tk', 'tk1'), say: '早めに人と話し、詳しい資料を送り、沈黙は慎重に読み、稟議の時間を見込む。<b>会議は、根回しで築いたものを確認する場。</b>', run: function (a) {
          K.paint(a, NODES + ' ' + LINES + ' log mat qa doc tl tot moral'); base(a); tones(a, GREEN_ALL); notesUpTo(a, 4); stamps(a, 4);
        }, wait: 3800 }
      ]
    });
  })();

  /* ======================= 12. When Things Go Wrong ======================= */
  (function () {
    var K = kit('psk4c-'), it = K.it;
    var N = notes('when-it-goes-wrong', [
      ['h', '# トラブルが起きたとき'],
      ['h1', 'いつか何かは失敗する。だから備える'],
      ['', ''],
      ['bf', '# 事前：リスクごとに予備を'],
      ['bf1', '- プロジェクターや PC → USB とオンラインに PDF'],
      ['bf2', '- ライブデモ → その録画'],
      ['bf3', '- 持ち時間の短縮 → 1 枚版'],
      ['', ''],
      ['du', '# 最中：落ち着いて、伝えて、切り替える'],
      ['du1', '- 一言で伝えて、切り替える'],
      ['du2', '- 何分も謝らず、先へ進む'],
      ['du3', '- PC ではなく人に向かって話し続ける'],
      ['', ''],
      ['hq', '# 難しい質問'],
      ['hq1', '- 事実は認め、違う点は正す'],
      ['hq2', '- セッションの後で詳しく話すと申し出る'],
      ['', ''],
      ['af', '# 事後'],
      ['af1', '- すべての約束を 1 日以内にフォロー'],
      ['af2', '- 失敗したことをチェックリストに加える'],
      ['', ''],
      ['tk', '# まとめ'],
      ['tk1', '- 発表の前にプラン B、最中は落ち着いた言葉']
    ]);
    var TALK = 20;
    /* [minute, what failed, backup, seconds lost] */
    var INC = [[3, 'プロジェクター：映らない', '会場の PC で USB の PDF を表示', 40], [9, 'ライブデモ：サーバーエラー', 'デモの録画', 20], [15, '司会：「残り 3 分」', '1 枚版', 0]];
    var LOST = INC.reduce(function (s, i) { return s + i[3]; }, 0);
    if (LOST !== 60 || INC.length !== 3 || INC[2][0] + 3 >= TALK) throw new Error('when-it-goes-wrong: data drifted');
    var X0 = 20, TW = 760, mx = function (m) { return Math.round(X0 + m / TALK * TW); };
    var html = it('risks', 20, 22, '<div class="hd">Ken の予備プラン</div>' +
      INC.map(function (i, k) { return '<div class="psk-row"><span>' + ['プロジェクターや PC', 'ライブデモ', '持ち時間の短縮'][k] + '</span><b>' + ['USB とオンラインに PDF', '録画', '1 枚版'][k] + '</b></div>'; }).join('') +
      '<div class="psk-row"><span>Wi-Fi</span><b>オフラインコピー、テザリング</b></div>', { w: 330, cls: 'card blue' });
    html += it('tl', X0, 280, '<div class="psk4c-axis"></div>' + [0, 5, 10, 15, 20].map(function (m) {
      return '<span class="psk4c-tk" style="left:' + Math.round(m / TALK * 100) + '%">' + fmt('{0} 分', m) + '</span>';
    }).join(''), { w: TW, h: 40, cls: 'psk4c-tl' });
    INC.forEach(function (i, k) {
      html += it('x' + k, mx(i[0]) - 7, 283, '', { w: 14, h: 14, cls: 'psk4c-dot red' });
      html += it('e' + k, Math.min(800 - 196, Math.max(4, mx(i[0]) - 90)), 186, '<b id="psk4c-et' + k + '">' + fmt('{0} 分：{1}', i[0], i[1]) + '</b><div class="psk-cap" id="psk4c-eb' + k + '"></div>', { w: 180, cls: 'psk-box red psk4c-ev' });
    });
    html +=
      it('say', 370, 22, '「プロジェクターに少し問題がありました。PDF で続けますね。」', { w: 200, cls: 'psk-box green psk4c-say' }) +
      it('x3', mx(17) - 7, 283, '', { w: 14, h: 14, cls: 'psk4c-dot amber' }) +
      it('hq', 370, 22, '<b>質問（17 分）：</b>「前回のリリースでうちのレポートが壊れた！」<div class="psk-cap" id="psk4c-ha">…</div>', { w: 410, cls: 'psk-box amber' }) +
      it('after', 20, 330, '<b>事後：</b>翌日にレポートの説明会を設定 · チェックリストに「USB-C → HDMI アダプターを持参」', { w: 560, cls: 'psk-box purple' }) +
      it('lost', 600, 330, fmt('失った時間：{1} 分中 <b>{0} 秒</b>', LOST, TALK), { w: 180, cls: 'psk-box green' }) +
      I('psk4c-moral', 0, 398, moralHtml('発表の前にプラン B、最中は落ち着いた言葉'), { w: 800, cls: 'moral hidden' });
    var HA = 'おっしゃるとおり、3 月のリリースにはレポート出力の不具合がありました。2 日で修正済みです。このセッションの後で、チームの皆さんにご説明します。';
    /* events: state per incident: 0 hidden, 1 failed (red), 2 recovered (green) */
    var ev = function (a, states) {
      INC.forEach(function (i, k) {
        var s = states[k] || 0;
        a.rm('psk4c-e' + k + ' psk4c-x' + k, TONES); a.add('psk4c-e' + k + ' psk4c-x' + k, s === 2 ? 'green' : 'red');
        a.text('psk4c-eb' + k, s === 2 ? fmt('→ {0}（{1} 秒のロス）', i[2], i[3]) : 'どうする？');
      });
    };
    var shown = function (states) {
      var out = '';
      states.forEach(function (s, k) { if (s) out += ' e' + k + ' x' + k; });
      return out;
    };
    S.push({
      level: 'pro', id: 'when-it-goes-wrong', title: 'トラブルが起きたとき', pillar: '立て直す力', file: 'when-it-goes-wrong.md',
      tag: 'プロジェクターが消え、デモが止まり、時間が削られる。<b>リスクごとの予備</b>と落ち着いた一言があれば、発表は崩れません。',
      code: N.code,
      html: html,
      steps: [
        { line: N.at('h', 'h1'), say: fmt('Ken は顧客のイベントで {0} 分の製品デモをします。前日、失敗しそうなことを書き出します。', TALK), run: function (a) {
          K.paint(a, 'tl'); ev(a, []);
        }, wait: 3400 },
        { line: N.at('bf', 'bf1', 'bf2', 'bf3'), say: 'リスクごとに<b>予備</b>を：USB とオンラインに資料の PDF、デモの録画、1 枚版、オフラインコピー。', run: function (a) {
          K.paint(a, 'tl risks'); ev(a, []); a.flash('psk4c-risks');
        }, wait: 4000 },
        { line: N.at('du'), say: fmt('{0} 分目：プロジェクターが「信号なし」。Ken には数秒で判断する時間しかありません。', INC[0][0]), run: function (a) {
          K.paint(a, 'tl risks' + shown([1])); ev(a, [1]);
        }, wait: 3200 },
        { line: N.at('du1', 'du2'), say: fmt('一言で伝え、会場の PC で PDF に切り替えます：ロスは <b>{0} 秒</b>、長い謝罪はなし。', INC[0][3]), run: function (a) {
          K.paint(a, 'tl risks say' + shown([2])); ev(a, [2]);
        }, wait: 3800 },
        { line: N.at('bf2', 'du3'), say: fmt('{0} 分目：ライブデモでサーバーエラー。<b>デモの録画</b>を流し、PC ではなく会場に向かって話し続けます。', INC[1][0]), run: function (a) {
          K.paint(a, 'tl risks say' + shown([2, 1])); ev(a, [2, 1]); a.later(1500, function () { ev(a, [2, 2]); });
        }, wait: 4200 },
        { line: N.at('bf3'), say: fmt('{0} 分目：司会が残り 3 分と合図。Ken は<b>1 枚版</b>へ飛び、依頼を伝えます。', INC[2][0]), run: function (a) {
          K.paint(a, 'tl risks' + shown([2, 2, 1])); ev(a, [2, 2, 1]); a.later(1400, function () { ev(a, [2, 2, 2]); });
        }, wait: 4000 },
        { line: N.at('hq', 'hq1', 'hq2'), say: '17 分目、皆の前での難しい質問。<b>事実は認め</b>、違う点は正し、フォローを申し出ます。', run: function (a) {
          K.paint(a, 'tl risks hq x3' + shown([2, 2, 2])); ev(a, [2, 2, 2]); a.text('psk4c-ha', '…');
          a.later(1200, function () { a.text('psk4c-ha', HA); });
        }, wait: 4600 },
        { line: N.at('af', 'af1', 'af2'), say: '発表の後、翌日の説明会を設定し、チェックリストに「自分のアダプターを持参」を加えます。', run: function (a) {
          K.paint(a, 'tl risks hq x3 after' + shown([2, 2, 2])); ev(a, [2, 2, 2]); a.text('psk4c-ha', HA);
        }, wait: 3800 },
        { line: N.at('bf', 'du'), say: fmt('3 つのトラブルで失ったのは <b>{0} 秒</b>。プラン B がなければ、同じ日にデモは終わっていたかもしれません。', LOST), run: function (a) {
          K.paint(a, 'tl risks hq x3 after lost' + shown([2, 2, 2])); ev(a, [2, 2, 2]); a.text('psk4c-ha', HA); a.flash('psk4c-lost');
        }, wait: 3800 },
        { line: N.at('tk', 'tk1'), say: 'いつか必ず何かが起きます。<b>発表の前にプラン B、最中は落ち着いた言葉。</b>', run: function (a) {
          K.paint(a, 'tl risks hq x3 after lost moral' + shown([2, 2, 2])); ev(a, [2, 2, 2]); a.text('psk4c-ha', HA);
        }, wait: 3600 }
      ]
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'client-pitch': {
      facts: [
        ['ヒアリング', 'ピッチの前に、顧客の課題、目標、関係者を知るための打ち合わせやワークショップ'],
        ['関係者', '決裁者、利用者、そして IT のように止める力を持つ人'],
        ['価値の根拠', '顧客が検算できるシンプルな計算：年間に節約できる時間やお金'],
        ['推奨つきの選択肢', '価格の異なる 2〜3 の選択肢と、勧める案'],
        ['次の一歩', '試行のような小さく期日つきの約束。双方に担当者を置く']
      ],
      pitfalls: [
        '自社の沿革とロゴのスライドから始める。',
        '選択肢が 1 つだけ：顧客は「はい」か「いいえ」しか言えない。',
        '顧客が検算できない価値の主張。',
        '契約の段階までリスクを隠す。',
        '持ち時間をずっと話し続け、議論の時間を残さない。'
      ],
      uses: [
        'コンサルティングや IT プロジェクトの提案・コンペ。',
        '他部署に予算を求める社内ピッチ。',
        '顧客が他社と比較する契約更新の会議。'
      ],
      interview: [
        { q: '顧客へのピッチをどう準備しますか？', a: 'ヒアリングで、誰が決め、誰が使い、一人ひとりが何を心配しているかを知ります。相手の言葉で相手の状況から始め、検算できる価値を示し、推奨つきの 2〜3 の選択肢を出し、各懸念に根拠で答え、リスクを挙げ、期日つきの次の一歩を提案します。' },
        { q: 'なぜ選択肢を複数出すのですか？', a: '「はい／いいえ」の選択が「どれにする？」に変わり、トレードオフが率直に見え、顧客は自分に合った投資の水準を選べます。推奨がその選択を導きます。' }
      ]
    },
    'japan-presenting': {
      facts: [
        ['根回し（nemawashi）', '正式な会議の前に、一対一の非公式な話し合いで合意をつくること'],
        ['稟議（ringi）', '上位の管理職へと順に回して承認を得る書面の提案。押印や電子承認を伴うことが多い'],
        ['資料（shiryō）', '会議の資料。詳しい配布資料が一般的で、会議の前に読まれることが多い'],
        ['名刺交換（meishi kōkan）', '名刺を交換すること。ふつうは初めての会議の冒頭に行う'],
        ['PREP', '結論、理由、具体例、結論：日本のビジネス文書で広く教えられている結論先行の型'],
        ['会計年度', '多くの日本企業や政府は 4 月〜3 月の会計年度を使う']
      ],
      pitfalls: [
        '根回しなしで新しいアイデアを正式な会議に持ち込む：準備なしに公の場で賛成はできない。',
        '沈黙を賛成とも反対とも決めつける：後で一対一で確かめる。',
        '読み手が詳細を期待しているのに、言葉の少ないスライドだけを送る。',
        '稟議で決める会社なのに、会議室で決定を迫る。',
        'これらのパターンを固定のルールと考える：日本でもスタートアップや外資系企業はやり方が違うことがある。'
      ],
      uses: [
        '日本の顧客やパートナーへの提案。',
        '日本企業の中での社内提案。',
        '承認手続きを含むプロジェクトのスケジュール作り。'
      ],
      interview: [
        { q: '日本の顧客でプロジェクトの承認を得なければなりません。どう計画しますか？', a: '窓口の担当者と決定の流れを整理し、主要な人それぞれに根回しをし、会議の前に彼らの懸念に合わせて計画を調整します。詳しい日本語の資料を事前に送り、結論から発表し、質問には書面でフォローし、稟議の時間も見込みます。' },
        { q: '東京での発表の後、誰も質問しませんでした。どうしますか？', a: '合意したとは決めつけません。後で窓口の担当者に感想を聞き、メールで質問に答えると申し出て、主要な人とは一対一で確かめます。' }
      ]
    },
    'when-it-goes-wrong': {
      facts: [
        ['プラン B', '起こりそうな失敗ごとに用意した代わりの手段：PDF、デモの録画、1 枚版'],
        ['一言', '問題を伝えて先へ進む、短く落ち着いた一文'],
        ['デモの録画', '本番のシステムが落ちたときに使う、デモが動いている様子の動画'],
        ['認めて正す', '批判の事実の部分は受け入れ、残りは事実で正す'],
        ['チェックリスト', '発表のたびに、うまくいかなかったことを加えて更新するリスト']
      ],
      pitfalls: [
        '会場を待たせて、壇上で何分も問題を直す。',
        '小さな問題を大きく感じさせる長い謝罪。',
        '皆の前で批判する人と言い争う。',
        'フォローを約束して忘れる。',
        '予備の録画がないライブデモ。'
      ],
      uses: [
        '機材がわからないカンファレンスや顧客イベントでの発表。',
        '製品のライブデモ。',
        '難しい質問が出そうな全社集会。'
      ],
      interview: [
        { q: '顧客の前でライブデモが落ちました。どうしますか？', a: '落ち着いた一言で伝え、用意したデモの録画に切り替え、価値の説明を人に向かって続けます。後で、直ったらライブで見せる機会を申し出て、何が失敗したかを調べます。' },
        { q: '会場の前で製品を批判されました。どう応えますか？', a: '最後まで聞き、事実の部分は認め、違う点は事実で正し、発表を続けられるよう、詳しくはセッションの後でと申し出ます。' }
      ]
    }
  });
})();
