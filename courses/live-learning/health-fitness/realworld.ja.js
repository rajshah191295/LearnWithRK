/* Health & Fitness Basics track: Real-world lessons (level 'pro'): reading a Japanese health check, a release-crunch week,
 * a team wellness plan for a client. Stage is 800 x 450 px; the right panel is a NOTES panel (step `line` = 0-indexed note lines).
 * Every step paints its full end state (lesson() + go(a, k)); numbers come from fixed data with drift checks.
 * Every class and id starts with hfb- (CSS: realworld.css, shared pieces in core.css).
 * General education, not medical, legal or HR advice; rules are as of 2026, check the official source.
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var sum = function (r) { return r.reduce(function (s, v) { return s + v; }, 0); };
  var S = [];
  var lesson = function (o) {
    var ids = Object.keys(o.vis);
    var paint = function (a, k) {
      var on = [], off = [];
      ids.forEach(function (id) { var r = o.vis[id]; (k >= r[0] && k <= (r.length > 1 ? r[1] : 99) ? on : off).push(id); });
      if (off.length) a.hide(off.join(' '));
      if (on.length) a.show(on.join(' '));
    };
    S.push({
      level: 'pro', id: o.id, title: o.title, pillar: o.pillar, file: o.file, tag: o.tag,
      code: o.notes.join('\n'), html: o.html,
      steps: o.steps.map(function (s, k) {
        return { line: s[0], say: s[1], wait: s[2] || 3800, run: function (a) { paint(a, k); if (o.go) o.go(a, k); } };
      })
    });
  };
  var H = '時間';

  /* ======================= 10. Reading Your Health Check (Japan) ======================= */
  var HC_H = 1.72, HC_W = 78, HC_WAIST = 88, HC_SYS = 134, HC_DIA = 86, HC_LOSS = 2;
  var HC_WAIST_M = 85, HC_WAIST_F = 90;
  var bmi = function (w) { return Math.round(w / (HC_H * HC_H) * 10) / 10; };
  var HC_BMI = bmi(HC_W), HC_BMI2 = bmi(HC_W - HC_LOSS);
  var HC_BP = HC_SYS >= 140 || HC_DIA >= 90 ? 3 : HC_SYS >= 130 || HC_DIA >= 80 ? 2 : HC_SYS >= 120 ? 1 : 0;
  var HC_RISK = HC_SYS >= 130 || HC_DIA >= 85;
  if (HC_BMI !== 26.4 || HC_BMI2 !== 25.7 || HC_BP !== 2 || !HC_RISK || !(HC_WAIST >= HC_WAIST_M)) throw new Error('hf-health-check: data drifted');
  var BMI_LO = 16, BMI_PX = 20;
  var bx = function (v) { return Math.round((v - BMI_LO) * BMI_PX); };
  var scale = function (labels) {
    var cuts = [16, 18.5, 25, 30, 34], tones = ['blue', 'green', 'amber', 'red'];
    return '<div class="hfb-scale">' + labels.map(function (l, k) {
      return '<i class="' + tones[k] + '" style="width:' + (bx(cuts[k + 1]) - bx(cuts[k])) + 'px">' + l + '</i>';
    }).join('') + '</div>';
  };
  var ticks = '<div class="hfb-ticks">' + [18.5, 25, 30].map(function (v) { return '<em style="left:' + bx(v) + 'px">' + v + '</em>'; }).join('') + '</div>';
  var HC_F = [['hfb-hc-fh', '身長', '172 cm'], ['hfb-hc-fw', '体重', HC_W + ' kg'], ['hfb-hc-fb', 'BMI', ''],
    ['hfb-hc-fa', '腹囲', HC_WAIST + ' cm'], ['hfb-hc-fp', '血圧', HC_SYS + '/' + HC_DIA]];
  var BP_CAT = [['正常', '<120 / <80'], ['正常高値', '120–129 / <80'], ['高値', '130–139 / 80–89'], ['高血圧', '≥140 / ≥90']];
  lesson({
    id: 'hf-health-check', title: '健康診断の結果を読む（日本）', pillar: '実務', file: 'health-check.md',
    tag: '毎年の<b>健康診断</b>の結果を、理解できる3つの数字と1つの計画に変えます。',
    notes: [
      '# 健康診断の結果を読む（日本）',
      '日本の事業者は毎年健康診断を行う',
      '教育目的のみ：結果は医師に相談を',
      '',
      '# BMI = kg ÷ m²',
      '- WHO：25〜29.9 過体重、30以上 肥満',
      '- 日本（JASSO）：25以上ですでに肥満',
      '',
      '# 腹囲（メタボリックシンドロームの基準）',
      '- 男性85 cm以上、女性90 cm以上',
      '',
      '# 血圧（JSH 2019、診察室）',
      '- 130〜139 / 80〜89：高値血圧',
      '- 140 / 90以上：高血圧',
      '',
      '# 特定保健指導（40〜74歳）',
      '- 腹囲が大きい + リスク要因 → 保健指導',
      '- 2024年度から：成果 ≈ 腹囲−2 cm、体重−2 kg',
      '',
      '# 計画',
      '- 小さな習慣を3つ、翌年に再確認'
    ],
    html:
      I('hfb-hc-rep', 20, 16, '<div class="hd">健康診断・タケシ（45歳）</div>' + HC_F.map(function (f) {
        return '<div class="hfb-hc-f" id="' + f[0] + '"><span>' + f[1] + '</span><b id="' + f[0] + 'v">' + f[2] + '</b></div>';
      }).join(''), { w: 300, cls: 'card gray hidden' }) +
      I('hfb-hc-bmi', 340, 16, '<div class="hd">BMI = ' + HC_W + ' ÷ ' + HC_H + '² = ' + HC_BMI + '</div>' +
        '<div class="hfb-cap" style="margin-top:0">WHO</div><div style="position:relative">' + scale(['低体重', '正常', '過体重', '肥満']) +
        '<span class="hfb-pin" id="hfb-hc-pin" style="left:' + bx(HC_BMI) + 'px"><b id="hfb-hc-pv">' + HC_BMI + '</b></span></div>' + ticks +
        '<div id="hfb-hc-jp"><div class="hfb-cap">日本（JASSO）</div>' + scale(['低体重', '正常', '肥満1度', '肥満2度以上']) + '</div>',
        { w: 440, cls: 'card amber hidden' }) +
      I('hfb-hc-waist', 340, 214, '<div class="hd">腹囲</div><div class="hfb-txt">タケシ <b>' + HC_WAIST + ' cm</b>・男性の基準 <b>' + HC_WAIST_M + ' cm</b>（女性 ' + HC_WAIST_F + ' cm）</div>' +
        '<div class="hfb-meter"><i class="hfb-fill red" style="width:' + (HC_WAIST / 100 * 100) + '%"></i><span class="hfb-mark" style="left:' + HC_WAIST_M + '%"><em>' + HC_WAIST_M + '</em></span></div>',
        { w: 440, cls: 'card red hidden' }) +
      I('hfb-hc-bp', 340, 214, '<div class="hd">血圧 ' + HC_SYS + '/' + HC_DIA + '</div><div class="hfb-chips">' + BP_CAT.map(function (c, k) {
        return '<span class="chip ' + (k === HC_BP ? 'amber' : 'gray') + '" style="' + (k === HC_BP ? 'font-weight:700' : 'opacity:.6') + '">' + c[0] + ' ' + c[1] + '</span>';
      }).join('') + '</div>', { w: 440, cls: 'card amber hidden' }) +
      I('hfb-hc-sg', 340, 214, '<div class="hd">特定保健指導</div><div class="hfb-txt">腹囲が基準超え <b>+</b> 血圧のリスク → 通常は ' +
        '<b>特定保健指導</b>の対象：保健師、管理栄養士、医師による助言とフォローです。</div>', { w: 440, cls: 'card purple hidden' }) +
      I('hfb-hc-plan', 340, 214, '<div class="hd">タケシの3か月プラン</div><div class="hfb-chk hfb-done"><i>✓</i><span>1日8,000歩</span></div>' +
        '<div class="hfb-chk hfb-done"><i>✓</i><span>週2日の休肝日</span></div><div class="hfb-chk hfb-done"><i>✓</i><span>昼はバランスのよい皿</span></div>',
        { w: 440, cls: 'card green hidden' }) +
      I('hfb-hc-tgt', 340, 214, '<div class="hd">目標：腹囲−2 cm、体重−2 kg</div><div class="hfb-txt">' + HC_W + ' → <b>' + (HC_W - HC_LOSS) + ' kg</b>・BMI ' + HC_BMI + ' → <b>' + HC_BMI2 + '</b></div>' +
        '<div class="hfb-cap">まだ25以上でも、確かな第一歩</div>', { w: 440, cls: 'card green hidden' }) +
      I('hfb-hc-edu', 20, 250, '<div class="hfb-txt"><b>教育目的のみ。</b>結果は医師が読むものです。産業医かかかりつけ医に聞きましょう。</div>',
        { w: 300, cls: 'card blue hidden' }) +
      moral('hfb-hc-moral', '数字は対話のきっかけ、変えるのは小さな習慣'),
    vis: {
      'hfb-hc-rep': [0], 'hfb-hc-bmi': [1], 'hfb-hc-waist': [3, 3], 'hfb-hc-bp': [4, 4], 'hfb-hc-sg': [5, 5],
      'hfb-hc-plan': [6, 6], 'hfb-hc-tgt': [7], 'hfb-hc-edu': [5], 'hfb-hc-moral': [8]
    },
    go: function (a, k) {
      a.text('hfb-hc-fbv', k >= 1 ? String(k >= 7 ? HC_BMI2 : HC_BMI) : '–');
      a.text('hfb-hc-fwv', (k >= 7 ? HC_W - HC_LOSS : HC_W) + ' kg');
      a.text('hfb-hc-pv', String(k >= 7 ? HC_BMI2 : HC_BMI));
      a.css('hfb-hc-pin', 'left', bx(k >= 7 ? HC_BMI2 : HC_BMI) + 'px');
      tone(a, 'hfb-hc-fb', k >= 2 ? 'amber' : k === 1 ? 'blue' : '');
      tone(a, 'hfb-hc-fa', k >= 3 ? 'red' : '');
      tone(a, 'hfb-hc-fp', k >= 4 ? 'amber' : '');
      tone(a, 'hfb-hc-fw', k >= 7 ? 'green' : '');
      a.rm('hfb-hc-jp', 'hfb-off'); if (k < 2) a.add('hfb-hc-jp', 'hfb-off');
    },
    steps: [
      [[0, 1, 2], 'タケシ（45歳、架空のエンジニア）が会社の年1回の健康診断を受けます。1ページ目のいくつかの数字で、ほとんどのことがわかります。'],
      [[4], 'まず<b>BMI</b>：体重を身長の2乗で割ります。78 ÷ 1.72² = <b>26.4</b>。'],
      [[5, 6], 'WHOは25〜29.9を過体重と呼びます。日本肥満学会は線を低く引き、<b>BMI 25以上ですでに肥満</b>とします。そこから関連する病気が増えるためです。', 4400],
      [[8, 9], '日本のメタボリックシンドロームの基準では、<b>男性は腹囲85 cm以上</b>（女性は90 cm）が対象です。タケシは88 cm。'],
      [[11, 12, 13], '血圧134/86は、日本の2019年の高血圧ガイドラインで<b>「高値血圧」</b>の区分です。まだ高血圧ではありませんが、警告です。', 4200],
      [[15, 16], '腹囲が大きく、血圧などのリスク要因がある40〜74歳の人は、通常<b>特定保健指導</b>の対象になります。', 4200],
      [[19, 20], '産業医と一緒に、タケシは極端なダイエットではなく、3か月の<b>小さな習慣を3つ</b>選びます。'],
      [[17], '2024年度から、保健指導は主に<b>腹囲2 cm減と体重2 kg減</b>を成果とみなします。76 kgならBMI 25.7。公式資料で確認を。', 4400],
      [[2, 20], '結果は自己診断ではなく、医師との<b>対話を始める</b>ために使いましょう。']
    ]
  });

  /* ======================= 11. Surviving a Release-Crunch Week ======================= */
  var CW_NEED = 7.5, CW_PX = 12;
  var CW_DAYS = ['月', '火', '水', '木', '金', '土', '日'];
  var CW_A = [6, 5, 4.5, 5, 6, 10, 9];                 /* no plan */
  var CW_B = [7, 6.5, 6.5, 6.5, 7, 8, 7.5];            /* sleep floor of 6.5 h */
  var debt = function (r, upto) { var t = 0; for (var i = 0; i <= upto; i++) t += CW_NEED - r[i]; return t; };
  var CW_A5 = debt(CW_A, 4), CW_A7 = debt(CW_A, 6), CW_B5 = debt(CW_B, 4), CW_B7 = debt(CW_B, 6);
  var OT_BEFORE = 30, OT_A = 15, OT_B = 8, OT_CAP = 45, OT_YEAR = 360;
  if (CW_A5 !== 11 || CW_A7 !== 7 || CW_B5 !== 4 || CW_B7 !== 3.5 || OT_BEFORE + OT_A !== OT_CAP || OT_BEFORE + OT_B !== 38) throw new Error('hf-crunch-week: data drifted');
  var cwBars = CW_DAYS.map(function (d, k) { return '<div class="hfb-cw-d"><div class="hfb-cw-b" id="hfb-cw-b' + k + '"><span id="hfb-cw-v' + k + '"></span></div></div>'; }).join('');
  lesson({
    id: 'hf-crunch-week', title: 'リリース前の繁忙週を乗り切る', pillar: '実務', file: 'crunch-week.md',
    tag: '締め切りは来るもの。<b>睡眠の下限</b>といくつかのルールを守り、回復を計画します。',
    notes: [
      '# リリース前の繁忙週を乗り切る',
      '金曜にリリース。チームは1週間ずっと遅くまで働く',
      '',
      '# 睡眠負債',
      '- 負債 = 必要量 − 睡眠、毎晩の積み重ね',
      '- 疲れた人は平気だと感じるが、ミスが増える',
      '- 週末の寝坊で返せるのは一部だけ',
      '- しかも体内時計がずれる（社会的時差ぼけ）',
      '',
      '# 繁忙期のルール',
      '- 睡眠の下限：毎晩最低6.5時間',
      '- 22:00以降はメッセージなし。明確な引き継ぎ',
      '- カフェインは14:00まで',
      '- 昼食後に10分歩く。ちゃんとした食事',
      '',
      '# 日本：時間外労働の上限',
      '- 原則として月45時間、年360時間',
      '- 会社の協定を人事に確認',
      '',
      '# リリース後',
      '- 回復の時間と落ち着いた振り返り'
    ],
    html:
      I('hfb-cw-ch', 20, 16, '<div class="hd" id="hfb-cw-h"></div><div class="hfb-cw-bars">' + cwBars +
        '<span class="hfb-cw-need" style="bottom:' + (CW_NEED * CW_PX) + 'px"></span></div>' +
        '<div class="hfb-cw-lb">' + CW_DAYS.map(function (d) { return '<em>' + d + '</em>'; }).join('') + '</div>' +
        '<div class="hfb-cap">点線：睡眠の必要量 ' + CW_NEED + '時間</div>', { w: 420, cls: 'card purple hidden' }) +
      I('hfb-cw-debt', 460, 16, '<div class="hd">睡眠負債</div><div class="hfb-big" id="hfb-cw-dv"></div>' +
        '<div class="hfb-meter"><i class="hfb-fill" id="hfb-cw-df"></i></div><div class="hfb-cap" id="hfb-cw-dc"></div>', { w: 320, cls: 'card red hidden' }) +
      I('hfb-cw-eff', 460, 172, '<div class="hd">睡眠負債がもたらすもの</div><div class="hfb-txt">注意力と反応時間が落ち、気分も悪くなり、しかも<b>自分では大丈夫だと評価</b>しがちです。 ' +
        'リリース週では、それがミスの増加につながります。</div>', { w: 320, cls: 'card red hidden' }) +
      I('hfb-cw-wk', 460, 172, '<div class="hd">週末の寝坊</div><div class="hfb-txt">昼まで寝ると負債の一部は返せますが、体内時計がずれます：<b>月曜が時差ぼけのように</b>なります。</div>',
        { w: 320, cls: 'card amber hidden' }) +
      I('hfb-cw-rules', 20, 244, '<div class="hd">ソラの繁忙期ルール</div><div class="hfb-chips">' +
        '<span class="chip purple">睡眠の下限6.5時間</span><span class="chip blue">22:00以降メッセージなし</span>' +
        '<span class="chip amber">カフェインは14:00まで</span><span class="chip green">昼食後10分歩く</span><span class="chip red">ちゃんとした食事を手配</span></div>',
        { w: 420, cls: 'card green hidden' }) +
      I('hfb-cw-ot', 460, 172, '<div class="hd">ソラの今月の時間外労働</div>' +
        '<div class="hfb-row" style="grid-template-columns:70px 1fr 48px"><span>計画なし</span><div class="hfb-meter"><i class="hfb-fill red" id="hfb-cw-oa"></i>' +
        '<span class="hfb-mark" style="left:' + (OT_CAP / 60 * 100) + '%"></span></div><b>' + (OT_BEFORE + OT_A) + H + '</b></div>' +
        '<div class="hfb-row" style="grid-template-columns:70px 1fr 48px"><span>ルールあり</span><div class="hfb-meter"><i class="hfb-fill green" id="hfb-cw-ob"></i>' +
        '<span class="hfb-mark" style="left:' + (OT_CAP / 60 * 100) + '%"></span></div><b>' + (OT_BEFORE + OT_B) + H + '</b></div>' +
        '<div class="hfb-cap">点線：月45時間（日本の原則）・人事に確認を</div>', { w: 320, cls: 'card amber hidden' }) +
      moral('hfb-cw-moral', '繁忙期こそ睡眠の下限を守り、回復を計画する'),
    vis: { 'hfb-cw-ch': [0], 'hfb-cw-debt': [1], 'hfb-cw-eff': [2, 2], 'hfb-cw-wk': [3, 3], 'hfb-cw-rules': [5], 'hfb-cw-ot': [6], 'hfb-cw-moral': [7] },
    go: function (a, k) {
      var plan = k >= 4, row = plan ? CW_B : CW_A, upto = k >= 3 ? 6 : 4;
      CW_DAYS.forEach(function (d, i) {
        var v = i <= upto ? row[i] : 0;
        a.css('hfb-cw-b' + i, 'height', (v * CW_PX) + 'px');
        a.text('hfb-cw-v' + i, v ? String(v) : '');
        tone(a, 'hfb-cw-b' + i, v >= CW_NEED ? 'green' : v >= 6.5 ? 'purple' : 'red');
      });
      a.text('hfb-cw-h', plan ? 'ソラの睡眠・下限あり' : 'ソラの睡眠・リリース週、計画なし');
      var dv = plan ? (k >= 4 ? CW_B7 : CW_B5) : (upto === 6 ? CW_A7 : CW_A5);
      a.text('hfb-cw-dv', dv + '<small>時間</small>');
      a.css('hfb-cw-df', 'width', (dv / 12 * 100) + '%');
      tone(a, 'hfb-cw-df', dv > 5 ? 'red' : 'amber');
      tone(a, 'hfb-cw-debt', dv > 5 ? 'red' : 'green');
      a.text('hfb-cw-dc', plan ? '下限6.5時間：負債は金曜に ' + CW_B5 + ' 時間、日曜に ' + CW_B7 + ' 時間' :
        upto === 6 ? CW_A5 + ' 時間（金曜）、週末後も ' + CW_A7 + ' 時間' : '月〜金、必要量 ' + CW_NEED + '時間');
      a.css('hfb-cw-oa', 'width', ((OT_BEFORE + OT_A) / 60 * 100) + '%');
      a.css('hfb-cw-ob', 'width', ((OT_BEFORE + OT_B) / 60 * 100) + '%');
    },
    steps: [
      [[0, 1], 'ソラは架空の決済会社でチームを率いています。リリースは金曜で、毎晩の睡眠が<b>短く</b>なっていきます。'],
      [[3, 4], '必要量7.5時間に対して短い夜が積み重なり、金曜には<b>11時間の睡眠負債</b>になります。'],
      [[5], '睡眠負債は注意力と反応時間を落とし、しかも<b>悪くなっているのに平気だと感じ</b>がちです。リリース週では、それがバグと障害につながります。', 4400],
      [[6, 7], '週末に10時間と9時間眠っても、負債は<b>一部しか</b>返せず、体内時計がずれます。月曜は時差ぼけのようです。', 4200],
      [[9, 10], '次の繁忙期、ソラは<b>睡眠の下限を6.5時間</b>に決めます。仕事は終わり、金曜の負債は11時間ではなく4時間です。'],
      [[9, 11, 12, 13], 'チーム全員の<b>繁忙期ルール</b>をいくつか：22:00以降はメッセージなし、カフェインの締め切り、昼食後の散歩、ちゃんとした食事。', 4200],
      [[15, 16, 17], '日本では時間外労働は原則<b>月45時間・年360時間</b>が上限です。ルールがなければ、ソラは今月45時間に達してしまいます。', 4200],
      [[19, 20], 'リリース後は<b>回復</b>を計画します：代休、通常の勤務時間、そしてなぜ繁忙期になったのかの落ち着いた振り返り。']
    ]
  });

  /* ======================= 12. A Team Wellness Plan for a Client ======================= */
  var TP_STAFF = 120, TP_JOIN = 78, TP_ACTIVE = 54, TP_STEP0 = 5200, TP_STEP1 = 6400, TP_SLP0 = 6.1, TP_SLP1 = 6.5, TP_MIN_GROUP = 10;
  var pc = function (a, b) { return Math.round(a / b * 100); };
  var TP_JPCT = pc(TP_JOIN, TP_STAFF), TP_KEEP = pc(TP_ACTIVE, TP_JOIN), TP_APCT = pc(TP_ACTIVE, TP_STAFF), TP_UP = pc(TP_STEP1 - TP_STEP0, TP_STEP0);
  var TP_SUP = Math.round((TP_SLP1 - TP_SLP0) * 10) / 10;
  if (TP_JPCT !== 65 || TP_KEEP !== 69 || TP_APCT !== 45 || TP_UP !== 23 || TP_SUP !== 0.4) throw new Error('hf-team-plan: data drifted');
  var TP_FUN = [['招待', TP_STAFF, '100%'], ['参加', TP_JOIN, TP_JPCT + '%'], ['12週目に活動', TP_ACTIVE, TP_APCT + '%']];
  lesson({
    id: 'hf-team-plan', title: '顧客向けチームウェルネスプラン', pillar: '実務', file: 'team-plan.md',
    tag: '人が<b>参加し、続け、信頼できる</b>12週間のプログラムを設計し、正直に報告します。',
    notes: [
      '# 顧客向けチームウェルネスプラン',
      '顧客：IT部門、120人、ほとんどがデスクワーク',
      '日本：50人以上の事業場は年1回ストレスチェックを実施',
      '',
      '# 1. ベースライン',
      '- 匿名アンケート：歩数、睡眠、朝食',
      '',
      '# 2. プライバシー優先',
      '- 健康データは要配慮個人情報（個人情報保護法）',
      '- オプトイン、同意、10人以上のグループのみ',
      '- 個人データは上司に渡さない',
      '',
      '# 3. 3つのてこ',
      '- 運動：チーム合計歩数、歩きながらの1on1',
      '- 睡眠：21:00以降メッセージなし',
      '- 食事：社内によりよい選択肢',
      '',
      '# 4. 測る',
      '- 参加、継続、歩数、睡眠',
      '',
      '# 5. 落とし穴',
      '- ランキングは恥をかかせる。運動好きだけが参加',
      '',
      '# まとめ',
      '- 任意で、みんなで、プライバシーを守って'
    ],
    html:
      I('hfb-tp-brief', 20, 16, '<div class="hd">顧客の依頼・みなと物流 IT部門</div><div class="hfb-txt"><b>' + TP_STAFF + ' 人</b>、ほとんどがデスクワーク。人事は<b>運動と睡眠</b>の12週間プログラムを求めています。</div>' +
        '<div class="hfb-cap">年1回のストレスチェックは実施済み（50人以上）</div>', { w: 360, cls: 'card blue hidden' }) +
      I('hfb-tp-base', 400, 16, '<div class="hd">ベースライン・匿名アンケート</div><div class="hfb-tp-kpi">' +
        '<div class="amber"><b>' + TP_STEP0.toLocaleString('en-US') + '</b><small>1日の平均歩数</small></div>' +
        '<div class="purple"><b>' + TP_SLP0 + H + '</b><small>平均睡眠</small></div></div>', { w: 380, cls: 'card gray hidden' }) +
      I('hfb-tp-priv', 20, 160, '<div class="hd">プライバシーのルール</div>' +
        '<div class="hfb-chk hfb-done"><i>✓</i><span>健康データは個人情報保護法の<b>要配慮個人情報</b>：同意のうえオプトイン</span></div>' +
        '<div class="hfb-chk hfb-done"><i>✓</i><span>報告は<b>' + TP_MIN_GROUP + '+人以上</b>のグループのみ</span></div>' +
        '<div class="hfb-chk hfb-done"><i>✓</i><span>個人データは上司に渡さない</span></div>', { w: 760, cls: 'card purple hidden' }) +
      I('hfb-tp-l0', 20, 160, '<div class="hd">運動</div><div class="hfb-txt">チーム合計歩数（ランキングなし）、歩きながらの1on1、どんな活動も数える</div>', { w: 240, cls: 'card green hidden' }) +
      I('hfb-tp-l1', 280, 160, '<div class="hd">睡眠</div><div class="hfb-txt">21:00以降は仕事のメッセージなし、9:30前の会議なし</div>', { w: 240, cls: 'card purple hidden' }) +
      I('hfb-tp-l2', 540, 160, '<div class="hd">食事</div><div class="hfb-txt">社内売店と自販機に健康的な選択肢</div>', { w: 240, cls: 'card amber hidden' }) +
      I('hfb-tp-fun', 20, 160, '<div class="hd">参加の状況</div><div class="hfb-tp-fun">' + TP_FUN.map(function (f, k) {
        return '<div class="hfb-tp-fr"><span>' + f[0] + '</span><div class="hfb-meter"><i class="hfb-fill blue" id="hfb-tp-f' + k + '"></i></div><b>' + f[1] + ' · ' + f[2] + '</b></div>';
      }).join('') + '</div>', { w: 420, cls: 'card blue hidden' }) +
      I('hfb-tp-res', 460, 160, '<div class="hd">12週目とベースラインの比較</div><div class="hfb-tp-kpi">' +
        '<div class="green"><b>+' + TP_UP + '%</b><small>歩数 (' + TP_STEP1.toLocaleString('en-US') + ')</small></div>' +
        '<div class="green"><b>+' + TP_SUP + H + '</b><small>睡眠（自己申告）</small></div>' +
        '<div class="blue"><b>' + TP_KEEP + '%</b><small>参加者のうち継続</small></div>' +
        '<div class="amber"><b>' + TP_APCT + '%</b><small>全社員のうち活動</small></div></div>', { w: 320, cls: 'card green hidden' }) +
      I('hfb-tp-pit', 20, 300, '<div class="hd">落とし穴と対策</div><div class="hfb-txt">ランキングは人に恥をかかせ、もともと運動している人ばかりが参加する → <b>チーム合計</b>、 ' +
        'どんな活動も数え、上司も参加し、データはプライベートに保つ。</div>', { w: 760, cls: 'card red hidden' }) +
      moral('hfb-tp-moral', '任意で、みんなで、プライバシーを守って。そして正直に報告する'),
    vis: {
      'hfb-tp-brief': [0], 'hfb-tp-base': [1], 'hfb-tp-priv': [2, 2], 'hfb-tp-l0': [3, 3], 'hfb-tp-l1': [3, 3], 'hfb-tp-l2': [3, 3],
      'hfb-tp-fun': [4], 'hfb-tp-res': [5], 'hfb-tp-pit': [6, 6], 'hfb-tp-moral': [7]
    },
    go: function (a, k) {
      TP_FUN.forEach(function (f, i) { a.css('hfb-tp-f' + i, 'width', (k >= 4 ? f[1] / TP_STAFF * 100 : 0) + '%'); });
    },
    steps: [
      [[0, 1, 2], '顧客は架空の物流会社のIT部門で、デスクワークの<b>120人</b>がいます。人事は12週間の運動と睡眠のプログラムを求めています。', 4200],
      [[4, 5], 'まず<b>匿名のベースライン</b>から：平均で1日約5,200歩、睡眠6.1時間です。'],
      [[7, 8, 9, 10], '健康データは日本の個人情報保護法で<b>要配慮個人情報</b>です。参加はオプトインにし、報告は10人以上のグループだけ、上司は個人データに触れないようにします。', 4600],
      [[12, 13, 14, 15], '人が実感できる<b>3つのてこ</b>を選びます：チーム合計歩数と歩きながらの1on1、睡眠のための静かな夜、社内のよりよい食事。', 4200],
      [[17, 18], '120人中78人が参加（65%）し、12週目にも<b>54人が活動</b>していました：参加者の69%、全社員の45%です。', 4200],
      [[18], 'グループの結果：歩数は<b>23%</b>増えて6,400歩、睡眠は自己申告で0.4時間増。正直で、控えめで、本物の結果です。'],
      [[20, 21], '落とし穴に注意：<b>ランキングは恥をかかせ</b>、参加するのはもともと運動している人ばかりになりがちです。チーム合計と上司の参加で多くは防げます。', 4200],
      [[23, 24], '参加と傾向をグループ単位で報告し、次の12週間を提案します。人を引きとめるのは<b>信頼</b>です。']
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'hf-health-check': {
      facts: [
        ['健康診断（kenko shindan）', '日本の事業者が労働者に行う義務のある定期健康診断。ふつう年1回'],
        ['特定健診（tokutei kenshin）', '40〜74歳を対象とした、メタボリックシンドロームに着目した健診'],
        ['特定保健指導（tokutei hoken shido）', '腹囲やBMIとリスク要因が高いとき、健診後に行われる保健指導'],
        ['JASSOの肥満', '日本肥満学会はBMI 25以上を肥満とする'],
        ['産業医（sangyoi）', '労働者50人以上の事業場は選任しなければならない']
      ],
      pitfalls: [
        '数字を1つだけで読む、または基準値の違いに気づかずに海外のガイドラインと比べる。',
        '医師に聞かずに結果から自己診断する。',
        '「要再検査」の印を翌年まで放っておく。',
        '結果を見てすぐ極端なダイエットを始める。'
      ],
      uses: [
        '去年と今年の結果を並べて傾向を見る。',
        '産業医やかかりつけ医に質問を3つ持っていく。',
        '保健指導の内容を、日付つきの2〜3の習慣に変える。'
      ],
      interview: [
        { q: '同僚がBMI 26で「WHOでは過体重というだけ」と言う。日本ではどう見る？', a: 'JASSOはBMI 25以上を肥満（1度）とする。日本人ではそのあたりから関連する病気が増えるため。いずれにしても、ほかの結果と合わせて医師が読むべき。' },
        { q: '特定保健指導の対象になるのは、ふつうどんな場合？', a: '40〜74歳で、腹囲が基準超え（男性85 cm、女性90 cm）またはBMIが高く、血圧・血糖・脂質などのリスク要因が重なる場合。' }
      ]
    },
    'hf-crunch-week': {
      facts: [
        ['睡眠負債', '必要量に足りない睡眠の累計'],
        ['社会的時差ぼけ', '勤務日と休日での体内時計のタイミングのずれ'],
        ['睡眠の下限', '忙しい週でも守る最低限の睡眠時間'],
        ['時間外労働の上限（日本）', '労働基準法で原則月45時間・年360時間。2019年から（中小企業は2020年から）。特別条項にも上限がある'],
        ['36協定', '日本で時間外労働をさせる前に必要な労使協定']
      ],
      pitfalls: [
        '繁忙期を当たり前と考え、次も同じように計画する。',
        'リーダーが深夜にメッセージを送り、チーム全員が返信せざるをえなくなる。',
        '1週間エナジードリンクとコンビニのお菓子で過ごす。',
        '「リリースできたから」と振り返りを省く。'
      ],
      uses: [
        '繁忙期の始めに、睡眠の下限とメッセージの門限を合意する。',
        '遅番を交代制にし、誰も毎晩遅くならないようにする。',
        'リリース前に回復日をカレンダーに入れる。'
      ],
      interview: [
        { q: 'チームがリリース前の繁忙期にある。最初に決めるルールを2つ挙げると？', a: '睡眠の下限（例：6.5時間）と、引き継ぎつきの明確なメッセージの門限。疲れた人はミスが増えるから。' },
        { q: '週末の寝坊で、1週間の睡眠不足が解決しないのはなぜ？', a: '負債の一部しか返せず体内時計がずれるので、月曜が時差ぼけのようになるから。' }
      ]
    },
    'hf-team-plan': {
      facts: [
        ['ストレスチェック', '日本で労働者50人以上の事業場が年1回行わなければならない、仕事のストレスのチェック'],
        ['健康経営', '社員の健康に投資する経営。経済産業省が企業の認定制度を運営している'],
        ['要配慮個人情報', '日本の個人情報保護法では、健康データの取得には同意が必要で、慎重な取り扱いが求められる'],
        ['参加率', '参加した人 ÷ 招待した人'],
        ['継続率', '最後まで活動していた人 ÷ 参加した人']
      ],
      pitfalls: [
        '人に恥をかかせる、個人の公開ランキング。',
        'プログラムに必要以上の健康データを集める。',
        '人が特定できてしまう小さなグループの結果を報告する。',
        '12週間の歩数チャレンジで健康上の成果を主張する。'
      ],
      uses: [
        'ハイブリッドなオフィスでのチーム合計歩数と歩きながらの会議。',
        '睡眠を守るための、チャットとメールの静かな時間のルール。',
        '参加と傾向を載せた、四半期ごとのグループ単位の人事への報告。'
      ],
      interview: [
        { q: '人事が社員一人ひとりの歩数を見たいと言う。どう答える？', a: '健康データは要配慮個人情報だと説明し、同意のうえのオプトインと10人以上のグループ単位の報告を提案し、個人データを上司から遠ざける。' },
        { q: '120人中78人が参加し、最後に54人が活動していた。どう報告する？', a: '参加率65%、参加者の継続率69%、全社員の45%が活動。歩数と睡眠の傾向はグループ単位で。' }
      ]
    }
  });
})();
