/* Interview Prep track: Real world (level 'pro'): a four-week prep plan, interviewing in Japan, offers and negotiation.
 * Stage is 800 x 450 px. NOTES panel lines have fixed keys; steps find them with `at(...)`.
 * Every number on stage comes from the fixed data at the top of each lesson, checked with a throw.
 * Japan facts are general education as of 2026; practices differ by company, so check the official source and the posting.
 * People, companies and figures are fictional examples; salaries are example figures. CSS: realworld.css + core.css (ipp-*). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var f = function (s, v) { return s.replace(/\{(\w+)\}/g, function (m, k) { return v[k]; }); };
  var notes = function (rows, name) {
    var keys = rows.map(function (r) { return r[0]; });
    return {
      code: rows.map(function (r) { return r[1]; }).join('\n'),
      at: function () {
        var out = [];
        for (var k = 0; k < arguments.length; k++) {
          var i = keys.indexOf(arguments[k]);
          if (i < 0) throw new Error(name + ': note key not found: ' + arguments[k]);
          out.push(i);
        }
        return out.length === 1 ? out[0] : out;
      }
    };
  };
  var li = function (id, html, cls) { return '<div class="ipp-li ' + (cls || '') + '" id="' + id + '">' + html + '</div>'; };
  var sum = function (r) { return r.reduce(function (s, v) { return s + v; }, 0); };
  var yen = function (n) { return '¥' + n.toLocaleString('en-US'); };
  var range = function (p, n) { var o = []; for (var i = 0; i < n; i++) o.push(p + i); return o.join(' '); };

  var S = [];

  /* ======================= 10. A Four-Week Prep Plan ======================= */
  var L10 = notes([
    ['h', '# 4 週間の準備計画'],
    ['why', '毎週の決まった時間は、思いつきの詰め込みに勝る'],
    ['', ''],
    ['h2', '# Aya: バックエンドエンジニア、4 週間後に最終面接'],
    ['b0', '- 予算: 週 10 時間、合計 40 時間'],
    ['w1', '- 1 週目: パターンと、ストーリーバンク作り'],
    ['w2', '- 2 週目: システム設計を増やし、最初の模擬面接'],
    ['w3', '- 3 週目: 時間を計って解く、模擬面接 2 回'],
    ['w4', '- 4 週目: ほぼ模擬面接、復習、休息'],
    ['', ''],
    ['h3', '# ミス記録'],
    ['r0', '- 解けなかった問題をすべて書き留める'],
    ['r1', '- 1 日後、3 日後、7 日後にやり直す'],
    ['', ''],
    ['h4', '# 模擬面接と前日'],
    ['k0', '- 時間を計り、仲間と、書面のフィードバック'],
    ['k1', '- 前日: 環境を確認して休む']
  ], 'prep-plan');
  var AREAS = [['コーディング', 'green'], ['システム設計', 'blue'], ['行動面接', 'purple'], ['模擬面接', 'amber']];
  var PLAN = [[6, 2, 2, 0], [5, 3, 1, 1], [4, 3, 1, 2], [2, 2, 2, 4]];
  var WEEK_H = 10, PXH = 30, REVIEW = [1, 3, 7], DAYS = 15;
  var TOT = AREAS.map(function (x, c) { return sum(PLAN.map(function (w) { return w[c]; })); });
  if (!PLAN.every(function (w) { return sum(w) === WEEK_H; }) || TOT.join() !== '17,10,6,7' || sum(TOT) !== 40 || REVIEW[2] >= DAYS) throw new Error('prep-plan: data drifted');
  var l10Html = function () {
    var rows = PLAN.map(function (w, r) {
      return '<div class="ipp-trow" style="--lw:64px"><span>' + f('{n} 週目', { n: r + 1 }) + '</span><div class="ipp-stack">' +
        w.map(function (h, c) { return h ? '<i class="ipp-seg ' + AREAS[c][1] + ' hidden" id="ipp-l10-s' + r + c + '" style="width:' + (h * PXH) + 'px">' + h + '</i>' : ''; }).join('') +
        '</div></div>';
    }).join('');
    var legend = '<div class="ipp-legend">' + AREAS.map(function (x) { return '<span class="' + x[1] + '"><i></i>' + x[0] + '</span>'; }).join('') + '</div>';
    var tot = AREAS.map(function (x, c) {
      return '<div class="ipp-bar" style="--lw:104px"><span>' + x[0] + '</span><div class="ipp-trk"><i class="ipp-fill ' + x[1] + '" id="ipp-l10-t' + c + '"></i></div><b>' + TOT[c] + ' h</b></div>';
    }).join('');
    var days = '';
    for (var d = 0; d < DAYS; d++) days += '<span id="ipp-l10-d' + d + '">' + d + '</span>';
    return I('ipp-l10-plan', 20, 18, '<div class="hd">' + f('Aya の計画 · 週あたりの時間 ({h} 時間)', { h: WEEK_H }) + '</div>' + rows + legend, { w: 470, cls: 'card gray hidden' }) +
      I('ipp-l10-tot', 510, 18, '<div class="hd">' + f('合計: {t} 時間', { t: sum(TOT) }) + '</div>' + tot, { w: 270, cls: 'card gray hidden' }) +
      I('ipp-l10-log', 20, 236, '<div class="hd">ミス記録:「会議時間のマージ」</div><div class="ipp-days">' + days + '</div>' +
        '<div class="ipp-sm" style="margin-top:6px">' + f('0 日目: 失敗 · {a}、{b}、{c} 日目にやり直す', { a: REVIEW[0], b: REVIEW[1], c: REVIEW[2] }) + '</div>', { w: 470, cls: 'card gray hidden' }) +
      I('ipp-l10-mock', 510, 170, '<div class="hd">模擬面接</div>' + li('ipp-l10-k0', '本番と同じく時間を計る') + li('ipp-l10-k1', '仲間が面接官役') + li('ipp-l10-k2', 'フィードバックは書面で'), { w: 270, cls: 'card amber hidden' }) +
      I('ipp-l10-eve', 20, 344, '<div class="ipp-chips"><span class="chip blue">カメラ + マイク確認</span><span class="chip blue">道順 / URL 準備</span><span class="chip green">睡眠</span></div>', { w: 470, cls: 'hidden' }) +
      moral('ipp-l10-moral', '時間を計画し、ミスを記録し、本番の条件で練習する');
  };
  var weekStep = function (r, keys, say) {
    return { line: L10.at.apply(null, keys), say: say, run: function (a) {
      PLAN[r].forEach(function (h, c) { if (h) a.show('ipp-l10-s' + r + c); });
    }, wait: 3400 };
  };
  S.push({
    level: 'pro', id: 'prep-plan', title: '4 週間の準備計画', pillar: '計画', file: 'prep-plan.md',
    tag: '「準備しなきゃ」を<b>週ごとの時間予算</b>、ミス記録、本物の模擬面接に変えましょう。',
    code: L10.code,
    html: l10Html(),
    steps: [
      { line: L10.at('h', 'why', 'h2', 'b0'), say: f('Aya (架空) は 4 週間後に最終面接があり、<b>週 {h} 時間</b>使えます。うまく使うべき時間は {t} 時間です。', { h: WEEK_H, t: sum(TOT) }), run: function (a) {
        a.show('ipp-l10-plan');
      }, wait: 3400 },
      weekStep(0, ['w1'], f('<b>1 週目</b>: コーディングのパターンに {c} 時間、記憶が新しいうちにストーリーバンク作りに {b} 時間。', { c: PLAN[0][0], b: PLAN[0][2] })),
      weekStep(1, ['w2'], f('<b>2 週目</b>: システム設計を {s} 時間に増やし、最初の模擬面接で不足を見つけます。', { s: PLAN[1][1] })),
      weekStep(2, ['w3'], f('<b>3 週目</b>: 時間を計って問題を解き、模擬面接を {m} 回。本番の条件で練習します。', { m: PLAN[2][3] })),
      weekStep(3, ['w4'], f('<b>4 週目</b>: 模擬面接 {m} 時間、軽い復習、新しいテーマはなし。詰め込まず、休んだ状態で臨みます。', { m: PLAN[3][3] })),
      { line: L10.at('b0'), say: f('合計: コーディング {c} 時間、設計 {s} 時間、話 {b} 時間、模擬面接 {m} 時間。配分は面接の構成に合わせます。', { c: TOT[0], s: TOT[1], b: TOT[2], m: TOT[3] }), run: function (a) {
        a.show('ipp-l10-tot'); TOT.forEach(function (t, c) { a.css('ipp-l10-t' + c, 'width', (t / TOT[0] * 100) + '%'); });
      }, wait: 3800 },
      { line: L10.at('h3', 'r0', 'r1'), say: f('解けなかった問題はすべて<b>ミス記録</b>に入れ、{a}、{b}、{c} 日後に戻ってきます。間隔をあけたやり直しで定着します。', { a: REVIEW[0], b: REVIEW[1], c: REVIEW[2] }), run: function (a) {
        a.show('ipp-l10-log'); a.add('ipp-l10-d0', 'ipp-miss');
        REVIEW.forEach(function (d, k) { a.later(400 * (k + 1), function () { a.add('ipp-l10-d' + d, 'ipp-rev'); }); });
      }, wait: 3800 },
      { line: L10.at('h4', 'k0'), say: '<b>模擬面接</b>は本番に最も近い練習です。時間を計り、仲間と行い、フィードバックを書き留めます。', run: function (a) {
        a.show('ipp-l10-mock');
      }, wait: 3400 },
      { line: L10.at('k1'), say: '前日はカメラとマイク、または道順を確認し、<b>休みます</b>。最後の 1 問より睡眠のほうが役に立ちます。', run: function (a) {
        a.show('ipp-l10-eve');
      }, wait: 3400 },
      { say: '時間を計画し、ミスを記録し、<b>本番の条件で練習する</b>。', run: function (a) {
        a.show('ipp-l10-moral');
      }, wait: 3000 }
    ]
  });

  /* ======================= 11. Interviewing in Japan ======================= */
  var L11 = notes([
    ['h', '# 日本での面接'],
    ['why', '道筋は、誰がどの段階で採用するかで決まる'],
    ['', ''],
    ['h2', '# 新卒'],
    ['a0', '- 多くの大企業は年に一度まとめて新卒を採用'],
    ['a1', '- エントリーシート、適性検査 (例: SPI)、面接'],
    ['a2', '- 内定 (非公式の採用通知)、4 月入社の何か月も前のことが多い'],
    ['', ''],
    ['h3', '# 中途'],
    ['b0', '- 履歴書: 決まった形式の経歴書'],
    ['b1', '- 職務経歴書: 詳しい職歴、一番のアピール'],
    ['b2', '- エージェントの利用が一般的。料金は雇用主が払う'],
    ['b3', '- 最終面接は役員が担当することが多い'],
    ['', ''],
    ['h4', '# 外資系'],
    ['c0', '- グローバル式の面接が多い: コーディング、設計、行動面接'],
    ['', ''],
    ['h5', '# よくある質問'],
    ['q0', '- 自己紹介, 志望動機, 転職理由, 逆質問'],
    ['q1', '- 必要な日本語レベル: 求人票で確認']
  ], 'japan-interviews');
  var LANES = [
    ['新卒', '新卒 (shinsotsu)', 'blue', [['エントリーシート', 'エントリーシート'], ['適性検査', '例: SPI'], ['面接', '複数回'], ['内定', '非公式の採用通知'], ['入社', '通常 4 月']]],
    ['中途', '中途 (chūto)', 'green', [['書類', '履歴書 + 職務経歴書'], ['エージェント', 'または直接応募'], ['一次面接', 'チームか人事'], ['最終面接', '役員が多い'], ['オファー', '書面の条件']]],
    ['外資系', '外資系 (gaishikei)', 'purple', [['リクルーター', '英語のことも多い'], ['コーディングテスト', 'オンライン'], ['面接ループ', 'コーディング · 設計 · 行動'], ['オファー', '基本給 + 賞与 + 株式']]]
  ];
  if (LANES.length !== 3 || LANES[0][3].length !== 5 || LANES[1][3].length !== 5 || LANES[2][3].length !== 4) throw new Error('japan-interviews: data drifted');
  var LY = [18, 108, 198];
  var l11Html = function () {
    var h = '', w = '';
    LANES.forEach(function (ln, r) {
      h += I('ipp-l11-l' + r, 20, LY[r], '<div class="hd">' + ln[0] + '</div><div class="ipp-sm">' + ln[1] + '</div>', { w: 130, h: 74, cls: 'card ' + ln[2] + ' ipp-lane hidden' });
      ln[3].forEach(function (b, i) {
        var x = 166 + i * 122;
        h += I('ipp-l11-b' + r + i, x, LY[r], '<div class="hd">' + b[0] + '</div><div class="ipp-sm">' + b[1] + '</div>', { w: 112, h: 74, cls: 'card gray ipp-box hidden' });
        if (i) w += wire('ipp-l11-w' + r + i, 'M' + (x - 11) + ' ' + (LY[r] + 37) + ' L' + (x - 1) + ' ' + (LY[r] + 37));
      });
    });
    return svg(w) + h +
      I('ipp-l11-q', 20, 288, '<div class="hd">準備する質問</div><div class="ipp-chips">' +
        '<span class="chip amber">自己紹介</span><span class="chip amber">志望動機 · なぜ当社か</span>' +
        '<span class="chip amber">転職理由</span><span class="chip amber">逆質問 · あなたの質問</span></div>', { w: 470, cls: 'card amber hidden' }) +
      I('ipp-l11-tip', 510, 288, '<div class="hd">一貫させる</div><div class="ipp-t">履歴書、職務経歴書、すべての面接で同じ話を。</div>', { w: 270, cls: 'card red hidden' }) +
      moral('ipp-l11-moral', '自分がどの道筋にいるかを知り、その段階に備える');
  };
  var lane = function (a, r, from, to, now) {
    for (var i = from; i <= to; i++) {
      var id = 'ipp-l11-b' + r + i;
      a.show(id); tone(a, id, LANES[r][2]);
      if (i) a.draw('ipp-l11-w' + r + i);
    }
    LANES.forEach(function (ln, rr) { ln[3].forEach(function (b, i) { a.rm('ipp-l11-b' + rr + i, 'ipp-now'); }); });
    (now || []).forEach(function (i) { a.add('ipp-l11-b' + r + i, 'ipp-now'); });
  };
  S.push({
    level: 'pro', id: 'japan-interviews', title: '日本での面接', pillar: '日本', file: 'japan-interviews.md',
    tag: '新卒、中途、外資系。<b>3 つの異なる道筋</b>があり、それぞれ書類も質問も違います。',
    code: L11.code,
    html: l11Html(),
    steps: [
      { line: L11.at('h', 'why'), say: '日本では、採用の道筋は<b>誰が、キャリアのどの段階で</b>採用するかで決まります。よくある 3 つを見てみましょう。', run: function (a) {
        a.show('ipp-l11-l0 ipp-l11-l1 ipp-l11-l2');
      }, wait: 3400 },
      { line: L11.at('h2', 'a0', 'a1'), say: '多くの大企業は年に一度まとめて<b>新卒</b>を採用します。エントリーシート、SPI などの適性検査、そして複数回の面接です。', run: function (a) {
        lane(a, 0, 0, 2, [0, 1]);
      }, wait: 3800 },
      { line: L11.at('a2'), say: '<b>内定</b>は非公式の採用通知で、通常の 4 月入社の何か月も前に出ることが多いです。', run: function (a) {
        lane(a, 0, 3, 4, [3, 4]);
      }, wait: 3600 },
      { line: L11.at('h3', 'b0', 'b1'), say: '<b>中途</b>採用は 2 つの書類から始まります。履歴書 (決まった形式の経歴書) と、詳しい職歴を書く職務経歴書です。', run: function (a) {
        lane(a, 1, 0, 0, [0]);
      }, wait: 3800 },
      { line: L11.at('b2', 'b3'), say: '転職<b>エージェント</b>の利用は一般的で、料金は雇用主が払います。<b>最終面接</b>は役員が担当することが多いです。', run: function (a) {
        lane(a, 1, 1, 4, [1, 3]);
      }, wait: 3800 },
      { line: L11.at('h4', 'c0'), say: '<b>外資系</b>企業ではグローバル式の面接が多く、コーディングテストのあと、コーディング、設計、行動面接があります。', run: function (a) {
        lane(a, 2, 0, 3, [1, 2]);
      }, wait: 3800 },
      { line: L11.at('h5', 'q0'), say: '<b>よくある質問</b>を準備しましょう。短い自己紹介、志望動機、転職理由、そして逆質問です。', run: function (a) {
        lane(a, 2, 0, 3, []); a.show('ipp-l11-q');
      }, wait: 3800 },
      { line: L11.at('b1', 'q1'), say: '書類と各面接で話を<b>一貫</b>させましょう。必要な日本語レベルは求人票で確認します。', run: function (a) {
        a.show('ipp-l11-tip');
      }, wait: 3600 },
      { say: '自分がどの道筋にいるかを知り、<b>その段階に備える</b>。', run: function (a) {
        a.show('ipp-l11-moral');
      }, wait: 3000 }
    ]
  });

  /* ======================= 12. Comparing Offers and Negotiating ======================= */
  var L12 = notes([
    ['h', '# オファーの比較と交渉'],
    ['why', '待遇全体を比べ、一度だけ丁寧にお願いする'],
    ['', ''],
    ['h2', '# 各オファーを読む (例の数字)'],
    ['a0', '- Sora Logistics: 月給 × 12 + 月数で決まる賞与'],
    ['a1', '- みなし残業 (固定残業代) が給与に含まれることがある'],
    ['b0', '- Kestrel Cloud KK: 基本給 + 賞与目標 + 株式'],
    ['', ''],
    ['h3', '# 固定と変動'],
    ['v0', '- 賞与は業績次第、株式の価値は動く'],
    ['v1', '- 固定の部分だけでも比べる'],
    ['', ''],
    ['h4', '# 交渉する'],
    ['n0', '- 感謝し、意欲を伝え、データを添えて頼む'],
    ['n1', '- はっきりした依頼を 1 つ、そして聞く'],
    ['', ''],
    ['h5', '# 署名の前に'],
    ['s0', '- 書面の条件 (労働条件通知書) を読む'],
    ['s1', '- 一般的な学習用の情報: 公式の情報源で確認を']
  ], 'offers-negotiation');
  var A = { m: 450000, months: 12, bonusM: 4, ot: 20 }, B = { base: 7800000, bonusPct: 10, stock: 4000000, years: 4 }, A2m = 480000;
  var aBase = A.m * A.months, aBonus = A.m * A.bonusM, aTot = aBase + aBonus;
  var bBonus = B.base * B.bonusPct / 100, bStock = B.stock / B.years, bTot = B.base + bBonus + bStock;
  var a2Base = A2m * A.months, a2Bonus = A2m * A.bonusM, a2Tot = a2Base + a2Bonus;
  if (aBase !== 5400000 || aBonus !== 1800000 || aTot !== 7200000 || bBonus !== 780000 || bStock !== 1000000 || bTot !== 9580000 || a2Tot !== 7680000) throw new Error('offers-negotiation: data drifted');
  var PX = 1 / 20000; /* px per yen: ¥9.58M → 479 px */
  var seg = function (id, v, t, label) { return '<i class="ipp-seg ' + t + ' hidden" id="' + id + '" style="width:' + Math.round(v * PX) + 'px">' + label + '</i>'; };
  var m1 = function (v) { return '¥' + (v / 1e6).toFixed(2) + 'M'; };
  var fld = function (id, k, v) { return '<div class="field hidden" id="' + id + '"><i>' + k + '</i><b>' + v + '</b></div>'; };
  S.push({
    level: 'pro', id: 'offers-negotiation', title: 'オファーの比較と交渉', pillar: 'オファー', file: 'offers-negotiation.md',
    tag: '形の違う 2 つのオファーを<b>比べられる 1 つの図</b>にし、固定給と変動給を見比べ、データを添えて一度だけお願いします。',
    code: L12.code,
    html:
      I('ipp-l12-a', 20, 16, '<div class="hd">Sora Logistics (日系企業)</div>' +
        fld('ipp-l12-a0', f('{m} × {n}', { m: yen(A.m), n: A.months }), yen(aBase)) +
        fld('ipp-l12-a1', f('賞与: {n} か月分', { n: A.bonusM }), yen(aBonus)) +
        fld('ipp-l12-a3', 'みなし残業', f('{h} 時間分を含む', { h: A.ot })), { w: 370, cls: 'card green hidden' }) +
      I('ipp-l12-b', 410, 16, '<div class="hd">Kestrel Cloud KK (外資系)</div>' +
        fld('ipp-l12-b0', '基本給', yen(B.base)) +
        fld('ipp-l12-b1', f('賞与目標: {p}%', { p: B.bonusPct }), yen(bBonus)) +
        fld('ipp-l12-b2', f('株式: {s} ÷ {y} 年', { s: m1(B.stock), y: B.years }), yen(bStock)), { w: 370, cls: 'card purple hidden' }) +
      I('ipp-l12-bars', 20, 160, '<div class="hd">1 つの図 (年額)</div>' +
        '<div class="ipp-trow" style="--lw:110px"><span>Sora</span><div class="ipp-stack">' + seg('ipp-l12-sa0', aBase, 'green', '基本給') + seg('ipp-l12-sa1', aBonus, 'amber', '賞与') + '</div><b id="ipp-l12-ta">' + m1(aTot) + '</b></div>' +
        '<div class="ipp-trow" style="--lw:110px"><span>Kestrel</span><div class="ipp-stack">' + seg('ipp-l12-sb0', B.base, 'green', '基本給') + seg('ipp-l12-sb1', bBonus, 'amber', '') + seg('ipp-l12-sb2', bStock, 'purple', '株式') + '</div><b id="ipp-l12-tb">' + m1(bTot) + '</b></div>' +
        '<div class="ipp-trow hidden" style="--lw:110px" id="ipp-l12-r2"><span>Sora 改定後</span><div class="ipp-stack">' + seg('ipp-l12-sc0', a2Base, 'green', '基本給') + seg('ipp-l12-sc1', a2Bonus, 'amber', '賞与') + '</div><b>' + m1(a2Tot) + '</b></div>',
        { w: 760, cls: 'card gray hidden' }) +
      I('ipp-l12-fix', 560, 166, f('固定: {a} 対 {b}', { a: m1(aBase), b: m1(B.base) }), { cls: 'ipp-tag blue hidden' }) +
      I('ipp-l12-neg', 20, 326, '<div class="ipp-chips"><span class="chip green">1 · 感謝する</span><span class="chip green">2 · 意欲を伝える</span><span class="chip green">3 · データで頼む</span><span class="chip green">4 · 間をとって聞く</span></div>', { w: 760, cls: 'hidden' }) +
      I('ipp-l12-oth', 20, 362, '<div class="ipp-chips"><span class="chip blue">成長</span><span class="chip blue">チーム</span><span class="chip blue">労働時間</span><span class="chip blue">通勤</span><span class="chip blue">ビザのサポート</span></div>', { w: 500, cls: 'hidden' }) +
      I('ipp-l12-doc', 540, 362, 'まず書面の条件を読む', { cls: 'ipp-tag red hidden' }) +
      moral('ipp-l12-moral', '待遇全体を比べ、一度だけ頼み、署名の前に読む'),
    steps: [
      { line: L12.at('h', 'why', 'h2'), say: 'Aya は形式の違う<b>2 つのオファー</b>を受け取ります。まずは比べられる数字にします (例の数字)。', run: function (a) {
        a.show('ipp-l12-a ipp-l12-b');
      }, wait: 3400 },
      { line: L12.at('a0', 'a1'), say: f('Sora は月給制: {m} × {n} = {t}、それに<b>{b} か月分</b>の賞与。{h} 時間分のみなし残業を含み、それを超えた分は別に支払われます。', { m: yen(A.m), n: A.months, t: yen(aBase), b: A.bonusM, h: A.ot }), run: function (a) {
        a.show('ipp-l12-a0 ipp-l12-a1 ipp-l12-a3');
      }, wait: 4200 },
      { line: L12.at('b0'), say: f('Kestrel は基本給、<b>{p}% の賞与目標</b>、{y} 年で {s} の株式: 年 {v} です。', { p: B.bonusPct, s: m1(B.stock), y: B.years, v: yen(bStock) }), run: function (a) {
        a.show('ipp-l12-b0 ipp-l12-b1 ipp-l12-b2');
      }, wait: 3800 },
      { line: L12.at('b0'), say: f('並べると年 {a} 対 <b>{b}</b>。Kestrel のほうがずっと大きく見えます。', { a: m1(aTot), b: m1(bTot) }), run: function (a) {
        a.show('ipp-l12-bars ipp-l12-sa0 ipp-l12-sa1 ipp-l12-sb0 ipp-l12-sb1 ipp-l12-sb2');
      }, wait: 3600 },
      { line: L12.at('h3', 'v0', 'v1'), say: f('しかし賞与は業績次第で、株価は動きます。<b>固定の部分</b>は {a} 対 {b} です。', { a: m1(aBase), b: m1(B.base) }), run: function (a) {
        a.add('ipp-l12-sa1 ipp-l12-sb1 ipp-l12-sb2', 'ipp-risk'); a.show('ipp-l12-fix');
      }, wait: 3800 },
      { line: L12.at('h4', 'n0', 'n1'), say: 'Aya は Sora のチームのほうが好きなので交渉します。<b>感謝し</b>、意欲を伝え、データを添えて一度だけ頼み、相手の話を聞きます。', run: function (a) {
        a.show('ipp-l12-neg');
      }, wait: 3800 },
      { line: L12.at('n0'), say: f('Sora は月給を {m} に上げます。賞与は月数で決まるので一緒に上がり、年 <b>{t}</b> になります。', { m: yen(A2m), t: m1(a2Tot) }), run: function (a) {
        a.show('ipp-l12-r2 ipp-l12-sc0 ipp-l12-sc1'); a.add('ipp-l12-sc1', 'ipp-risk');
      }, wait: 3800 },
      { line: L12.at('v1'), say: 'お金は一部にすぎません。<b>成長、チーム、労働時間、通勤</b>、ビザのサポートを、自分にとっての大切さで比べましょう。', run: function (a) {
        a.show('ipp-l12-oth');
      }, wait: 3400 },
      { line: L12.at('h5', 's0', 's1'), say: '署名の前に<b>書面の条件</b> (労働条件通知書) を読みましょう。これは一般的な学習用の情報です。公式の情報源で確認してください。', run: function (a) {
        a.show('ipp-l12-doc');
      }, wait: 3600 },
      { say: '待遇全体を比べ、一度だけ頼み、<b>署名の前に読む</b>。', run: function (a) {
        a.show('ipp-l12-moral');
      }, wait: 3000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'prep-plan': {
      facts: [
        ['時間予算', '毎週の決まった時間を、面接で見られる内容に合わせて配分する'],
        ['ミス記録', '解けなかった問題と、その理由、やり直す日のリスト'],
        ['間隔をあけたやり直し', '間隔を広げながら (1、3、7 日) 戻ると、すぐ繰り返すより記憶に残る'],
        ['模擬面接', '誰かが面接官役をする、時間を計った練習']
      ],
      pitfalls: [
        'コーディングの問題だけ解き、行動面接の準備を前夜に回す。',
        '理解したパターンではなく、解いた問題の数を数える。',
        '休むべき最終日に新しいテーマを学ぶ。'
      ],
      uses: [
        '4 行の表をシートに写し、計画した時間の横に実際の時間を記録する。',
        '各回で何を見るかをリクルーターに聞き、そこに時間を移す。'
      ],
      interview: [
        { q: 'この面接にどう準備しましたか?', a: '短く正直に: 職務と会社について調べたことと、学んだことを 1 つ。' },
        { q: '最初の 30 日で何をしますか?', a: 'システムと人を知り、小さな変更を 1 つ出し、上司と目標をすり合わせます。' }
      ]
    },
    'japan-interviews': {
      facts: [
        ['新卒一括採用', '年に一度まとめて新卒を採用すること。通常は 4 月入社'],
        ['内定', '非公式の採用通知。内々定はそれより前の非公式な約束'],
        ['履歴書', '決まった形式の経歴書: 学歴、職歴、資格'],
        ['職務経歴書', '自由形式の職歴: プロジェクト、役割、成果。中途採用での一番のアピール'],
        ['転職エージェント', '人材紹介の担当者。料金は採用する会社が払う'],
        ['逆質問', '「何か質問はありますか?」: 関心と下調べを示す機会']
      ],
      pitfalls: [
        '履歴書、職務経歴書、話す内容で日付や細部が食い違う。',
        '転職理由を聞かれて前の勤務先を批判する。',
        '逆質問の場面で質問がない。'
      ],
      uses: [
        '1 分の自己紹介を日本語と英語で準備する。',
        '外資系では、グローバル式の面接 (コーディング、設計、行動面接) も準備する。'
      ],
      interview: [
        { q: 'なぜ当社を選んだのですか? (志望動機)', a: '会社の具体的な点を 1 つ、自分の経験と次にしたいことに結びつけます。' },
        { q: 'なぜ転職するのですか? (転職理由)', a: '今の不満ではなく、これから伸ばしたいことを話します。' }
      ]
    },
    'offers-negotiation': {
      facts: [
        ['年収', '賞与込みで示されることが多い。何が固定で何が変動かを聞く'],
        ['月数で示す賞与', '日本企業は賞与を月給の何か月分で示すことが多く、年 2 回の支給がよくある'],
        ['みなし残業 / 固定残業代', '給与に含まれる固定の残業代。固定分を超えた時間は別に支払う必要がある'],
        ['株式 (RSU)', '時間をかけて付与される自社株。円での価値は株価とともに動く'],
        ['労働条件通知書', '採用時に雇用主が渡す、労働条件を書いた書面']
      ],
      pitfalls: [
        '見出しの合計額だけを比べ、保証されている部分を見ない。',
        '根拠のある依頼 1 つではなく、小さな要求をたくさん出す。',
        '書面の条件を読む前に受諾する。'
      ],
      uses: [
        'どのオファーも同じ表に入れる: 固定給、賞与、株式、福利厚生、労働時間。',
        '一般的な学習用の情報です。契約や税金については公式の情報源か専門家に確認を。'
      ],
      interview: [
        { q: 'このオファーで問題ありませんか?', a: '感謝し、意欲を伝え、理由を添えて具体的な依頼を 1 つします。例: 市場の相場や他社のオファー。' },
        { q: 'いつまでにお返事をいただけますか?', a: '無理のない、はっきりした日付を伝え、それを守ります。' }
      ]
    }
  });
})();
