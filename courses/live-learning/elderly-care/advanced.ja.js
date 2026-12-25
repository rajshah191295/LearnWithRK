/* Elderly & Nursing Care track — Advanced lessons (level 'adv'): rules, audits and penalties; safety, abuse and
 * business continuity; care tech and AI use cases.
 * Stage is 800 x 450 px; NOTES panel; steps find their note lines by full text (the finder throws if missing).
 * Every step paints its full end state (paint() / wires()), so a deep link or a jump matches playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * Rules are described as of 2026. People, companies and figures are fictional examples.
 * General education, not legal, medical or financial advice. CSS: advanced.css + core.css (prefix telderlycar-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'telderlycar-a-', K = 'telderlycar-';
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
  var frame = function (k, x, y, w, h, label, tone) { return X(k, x, y, '<span>' + label + '</span>', { w: w, h: h, cls: K + 'frame ' + (tone || 'red') }); };

  /* ======================= 7. Rules, audits and penalties ======================= */
  var RL_RES = 60, RL_RATIO = 3, RL_STAFF = RL_RES / RL_RATIO;          /* intensive care home staffing */
  var RL_CLAIM = 150000, RL_PCT = 70, RL_OK = RL_CLAIM * RL_PCT / 100;   /* units per month */
  var RL_MONTHS = 3, RL_OVER = (RL_CLAIM - RL_OK) * RL_MONTHS, RL_YEN = RL_OVER * 10;
  var RL_FRAUD = RL_YEN * 14 / 10;
  if (RL_STAFF !== 20 || RL_OK !== 105000 || RL_OVER !== 135000 || RL_YEN !== 1350000 || RL_FRAUD !== 1890000) throw new Error('ec-rules: data');
  var RL_LAD = [['勧告', '勧告 · 期限までに改善', 'amber'], ['命令', '命令 · 公表される', 'amber'],
    ['効力停止', '効力停止 · 新規受入れ停止や報酬停止', 'red'], ['指定取消', '指定取消 · 指定が終わる', 'red']];
  begin();
  S.push(lesson({
    level: 'adv', id: 'ec-rules', title: 'ルール・指導監査・処分', pillar: '規制', file: 'rules.md',
    tag: '介護事業者は人員・設備・運営の基準がついた<b>指定</b>のもとで運営し、基準を守っていることを<b>記録</b>で示します。',
    notes: [
      '# 指定',
      '都道府県または市町村がサービスごとに指定する',
      '指定は6年ごとに更新',
      '',
      '# 3つの基準',
      '- 人員基準：誰が何人必要か',
      '- 設備基準：部屋と設備',
      '- 運営基準：契約、記録、苦情対応',
      '',
      '# 人員基準の例',
      '特養：入所者3人に介護・看護職員1人以上',
      '人員欠如や定員超過：報酬は70%に',
      '',
      '# チェック',
      '- 運営指導：予定された訪問で記録を確認',
      '- 監査：不正や虐待が疑われるとき',
      '',
      '# カゼ・デイサービス（架空）',
      '人員不足のまま3か月、満額で請求',
      '過大請求 135,000単位 = ¥1,350,000 を返還',
      '- 不正なら最大40%を上乗せ',
      '',
      '# 処分',
      '勧告 → 命令 → 効力停止 → 指定取消',
      '',
      '# まとめ',
      '記録が法令遵守の証拠。記録がなければ報酬もない'
    ],
    wires: W('lw', 'M 230 104 L 230 170', {}) +
      range(3).map(function (k) { return W('pw' + k, 'M 230 ' + (100 + k * 70) + ' L 230 ' + (114 + k * 70), {}); }).join(''),
    html:
      node('lic', 110, 40, 240, 64, '都道府県・市町村', '指定と指導を行う（指定権者）', 'purple') +
      node('prv', 110, 170, 240, 64, 'カゼ・デイサービス', '指定を受けた事業者（架空）', 'green') +
      tag('l6', 20, 270, 420, '指定はサービスごと · 6年ごとに更新', 'purple') +
      blk('s0', 20, 40, 135, 70, '人員', '人員基準', 'blue') + blk('s1', 162, 40, 135, 70, '設備', '設備基準', 'green') +
      blk('s2', 305, 40, 135, 70, '運営', '運営基準', 'amber') +
      card('sx', 20, 130, 420, hd('基準の中身（例）') + li('人員：管理者、有資格者、どのシフトにも十分な時間') +
        li('設備：部屋の広さ、入浴設備、防火') + li('運営：契約、介護記録、苦情、事故報告'), 'gray') +
      big('st', 20, 50, 420, f('{0} ÷ {1} = {2}', RL_RES, RL_RATIO, RL_STAFF), f('入所者{0}人には常勤換算で{1}人以上の介護・看護職員が必要', RL_RES, RL_STAFF), 'blue') +
      card('stc', 20, 160, 420, hd('常勤換算で数える') + li('パートは勤務時間で数える（例：半日勤務2人 = 1人）') +
        li('夜勤と看護職員には別の最低基準がある'), 'blue') +
      tag('stg', 20, 290, 420, f('人員欠如や定員超過 → 報酬は{0}%に', RL_PCT), 'red') +
      card('g0', 20, 40, 420, hd('運営指導') + li('市町村や都道府県による予告ありの計画的な訪問') +
        li('職員はシフト表、ケアプラン、契約、加算の根拠を確認') + li('助言で終わり、小さな誤りは修正'), 'blue') +
      card('g1', 20, 210, 420, hd('監査') + li('不正、虐待、重大な違反の疑いがあるとき') +
        li('報酬の返還や処分につながることがある'), 'red') +
      cap('ch', 20, 40, 420, f('カゼ・デイサービス（架空）· {0}か月の人員不足 · 月の単位数', RL_MONTHS)) +
      barRow('b0', 20, 80, 120, Math.round(RL_CLAIM / 750), 36, '請求', num(RL_CLAIM), 'red') +
      barRow('b1', 20, 130, 120, Math.round(RL_OK / 750), 36, f('認められる額 {0}%', RL_PCT), num(RL_OK), 'green') +
      tag('bo', 20, 196, 420, f('過大請求 {0} × {1}か月 = {2}単位', num(RL_CLAIM - RL_OK), RL_MONTHS, num(RL_OVER)), 'amber') +
      big('ret', 20, 240, 420, yen(RL_YEN), '保険者に返還（1単位¥10で計算）', 'red') +
      tag('pen', 20, 330, 420, f('不正の場合：最大40%上乗せ → {0}', yen(RL_FRAUD)), 'red') +
      RL_LAD.map(function (r, k) { return node('p' + k, 60, 40 + k * 70, 340, 60, (k + 1) + ' · ' + r[0], r[1], r[2]); }).join(''),
    moral: '記録が法令遵守の証拠 — 記録がなければ報酬もない',
    steps: [
      { at: ['# 指定', '都道府県または市町村がサービスごとに指定する', '指定は6年ごとに更新'], on: ['lic', 'prv', 'l6'], w: ['lw'],
        say: '都道府県や市町村の<b>指定</b>がなければ、保険請求はできません。指定はサービスごとで、<b>6年ごとに更新</b>します。',
        side: hd('誰が指定するか') + li('多くのサービスは都道府県が指定します。') +
          li('地域密着型サービスと居宅介護支援事業所は市町村が指定します。') + li('訪問介護の指定ではデイサービスはできません。'),
        fx: function (a) { a.send($('lic'), $('prv'), '指定'); } },
      { at: ['# 3つの基準', '- 人員基準：誰が何人必要か', '- 設備基準：部屋と設備', '- 運営基準：契約、記録、苦情対応'],
        on: ['s0', 's1', 's2', 'sx'],
        say: '指定には<b>3つの基準</b>がついています。十分な有資格者、適切な建物、正しい運営です。',
        side: hd('基準は全国共通') + li('国が定め、都道府県や市町村が条例にします。') +
          li('違反は質の問題だけでなく、報酬の減額につながります。') },
      { at: ['# 人員基準の例', '特養：入所者3人に介護・看護職員1人以上'], on: ['st', 'stc'],
        say: f('例：特養には<b>入所者{0}人に介護・看護職員1人以上</b>が必要です。入所者{1}人なら<b>{2}人</b>です。', RL_RATIO, RL_RES, RL_STAFF),
        side: hd('人員配置（3:1）') + li('シフトごとではなく、月で数えます。') +
          li('加算と安全なケアのため、基準より多く配置する施設も多くあります。') },
      { at: ['人員欠如や定員超過：報酬は70%に'], on: ['st', 'stc', 'stg'],
        say: f('<b>人員が不足</b>したり、<b>定員を超えて</b>利用者を受け入れたりすると、通常の<b>{0}%</b>の単位しか請求できません。', RL_PCT),
        side: hd('減算') + li('利用者を守るルールです。職員が少なすぎるとケアが危険になります。') +
          li('事業者は不足を届け出て、減額した報酬で請求します。') },
      { at: ['# チェック', '- 運営指導：予定された訪問で記録を確認', '- 監査：不正や虐待が疑われるとき'], on: ['g0', 'g1'],
        say: '<b>運営指導</b>は記録を確認する計画的な訪問です。<b>監査</b>は不正、虐待、重大な違反の疑いがあるときに始まります。',
        side: hd('確認されるもの') + li('シフト表と資格。') + li('署名入りのケアプランと、請求ごとの記録。') +
          li('請求したすべての加算の根拠。') },
      { at: ['# カゼ・デイサービス（架空）', '人員不足のまま3か月、満額で請求'], on: ['ch'].concat(rows('b', 2)),
        say: f('カゼ・デイサービスは職員が2人辞めたのに、月<b>{0}単位</b>の請求を続けました。本来は<b>{1}</b>単位です。', num(RL_CLAIM), num(RL_OK)),
        side: hd('発覚のきっかけ') + li('運営指導でシフト表と人員基準を照らし合わせました。') +
          li('不足は3か月続いていました。') },
      { at: ['過大請求 135,000単位 = ¥1,350,000 を返還'], on: ['ch', 'bo', 'ret'].concat(rows('b', 2)),
        say: f('{0}か月で<b>{1}単位</b>の過大請求です。<b>{2}</b>を保険者に返し、利用者の自己負担も訂正します。', RL_MONTHS, num(RL_OVER), yen(RL_YEN)),
        side: hd('返還') + li('市町村がお金の返還を求めます。') +
          li('その単位分、利用者の自己負担も10%多かったので返金します。') },
      { at: ['- 不正なら最大40%を上乗せ'], on: ['ch', 'bo', 'ret', 'pen'].concat(rows('b', 2)),
        say: f('誤りではなく<b>不正</b>なら、保険者は最大<b>40%</b>を上乗せできます。合計{0}です。', yen(RL_FRAUD)),
        side: hd('誤りか不正か') + li('不正：提供していない、または認められないものを承知で請求すること。') +
          li('不正ならすぐに指定取消になることもあります。') },
      { at: ['# 処分', '勧告 → 命令 → 効力停止 → 指定取消'], on: keys('p', 4), w: keys('pw', 3),
        say: '処分は段階的に重くなります。<b>勧告</b>、<b>命令</b>、<b>効力停止</b>、そして最後は指定の<b>取消</b>です。',
        side: hd('指定取消') + li('事業者は保険請求ができなくなります。') +
          li('会社は数年間、新しい指定を受けられません。') + li('利用者は他の事業者に移る必要があります。'),
        fx: function (a) { range(3).forEach(function (k) { a.later(k * 300, function () { a.flash($('p' + (k + 1))); }); }); } },
      { at: ['# まとめ', '記録が法令遵守の証拠。記録がなければ報酬もない'], on: ['lic', 'prv', 'l6'], w: ['lw'], moral: true,
        say: '法令遵守は<b>記録</b>で示します。シフト表、計画、介護記録、加算の根拠です。記録がないものは<b>返還</b>を求められます。',
        side: hd('覚えておくこと') + li('指定はサービスごと、6年ごとに更新。') + li('人員、設備、運営。') +
          li('人員欠如：報酬70%。過大な報酬は返還。') }
    ]
  }));

  /* ======================= 8. Safety, abuse and business continuity ======================= */
  var RK_RES = 80, RK_DAYS = 30, RK_RD = RK_RES * RK_DAYS;
  var RK_INC = [['転倒', 6, 'amber'], ['服薬ミス', 3, 'red'], ['皮膚のけが', 2, 'purple'], ['誤嚥・窒息', 1, 'blue']];
  var RK_TOT = sum(RK_INC.map(function (r) { return r[1]; })), RK_RATE = (1000 * RK_TOT / RK_RD).toFixed(1);
  if (RK_RD !== 2400 || RK_TOT !== 12 || RK_RATE !== '5.0') throw new Error('ec-risk: data');
  var RK_MAP = [['転倒', '事故', 'amber'], ['服薬', '量や人の間違い', 'red'], ['感染症', 'インフル、ノロ', 'green'],
    ['虐待', '職員や家族による', 'red'], ['災害', '地震、水害、停電', 'purple'], ['個人情報', '健康情報', 'blue']];
  var RK_BCP = [['計画', '誰が何をするか', 'blue'], ['研修', '職員全員', 'green'], ['訓練', '実際に練習', 'amber'], ['見直し', '毎年更新', 'purple']];
  begin();
  S.push(lesson({
    level: 'adv', id: 'ec-risk', title: '安全・虐待・事業継続', pillar: 'リスク', file: 'risk.md',
    tag: '介護のリスクは人に関わるものです。<b>転倒、虐待、感染症、災害</b>。事故を報告し、虐待を防ぎ、ケアを続ける計画を立てます。',
    notes: [
      '# 介護施設のリスク',
      '転倒、服薬、感染症、虐待、災害、個人情報',
      '',
      '# 事故',
      '- ヒヤリハットと事故を報告する',
      '- 重大な事故は市町村に報告する',
      '- さくらホーム（架空）：2,400人日で12件',
      '',
      '# 高齢者虐待',
      '- 5つの種類：身体的、介護放棄、心理的、性的、経済的',
      '- 虐待に気づいた職員は市町村に通報する義務がある',
      '',
      '# 身体拘束',
      '切迫性・非代替性・一時性がなければ禁止',
      '',
      '# 2024年4月から義務',
      '- 虐待防止：委員会、指針、研修',
      '- 感染症と災害の業務継続計画（BCP）',
      '- 未実施なら報酬が減算',
      '',
      '# 個人情報',
      '介護記録は健康情報を含む：特に慎重に扱う',
      '',
      '# まとめ',
      '報告し、学び、防ぎ、最悪の日に備える'
    ],
    wires: W('nw0', 'M 150 72 L 160 72', {}) + W('nw1', 'M 290 72 L 300 72', {}) +
      range(3).map(function (k) { return W('bw' + k, 'M ' + (122 + k * 106) + ' 72 L ' + (126 + k * 106) + ' 72', {}); }).join(''),
    html:
      RK_MAP.map(function (r, k) { return blk('r' + k, 20 + (k % 3) * 143, 50 + Math.floor(k / 3) * 90, 134, 76, r[0], r[1], r[2]); }).join('') +
      node('n0', 20, 40, 130, 64, 'ヒヤリハット', 'ヒヤリハット', 'gray') +
      node('n1', 160, 40, 130, 64, '事故報告', '施設内で', 'amber') +
      node('n2', 300, 40, 140, 64, '重大な事故', '市町村へ報告', 'red') +
      card('nc', 20, 130, 420, hd('毎月の安全委員会') + li('すべての報告を読み、時間・場所・人のパターンを探す') +
        li('人だけでなく原因（照明、靴、シフト）を変える'), 'amber') +
      cap('ih', 20, 34, 420, f('さくらホーム（架空）· 入所者{0}人 · {1}日 · 事故件数', RK_RES, RK_DAYS)) +
      RK_INC.map(function (r, k) { return barRow('i' + k, 20, 64 + k * 40, 140, r[1] * 28, 30, r[0], String(r[1]), r[2]); }).join('') +
      big('ir', 20, 236, 420, RK_RATE, f('1,000人日あたりの事故 · {0} ÷ {1} × 1,000', RK_TOT, num(RK_RD)), 'amber') +
      card('ab', 20, 40, 420, hd('高齢者虐待の5つの種類') + li('<b>身体的</b>：たたく、乱暴な扱い、不要な拘束') +
        li('<b>介護放棄</b>：入浴させない、食べさせない、放置する') + li('<b>心理的</b>：怒鳴る、恥をかかせる、無視する') +
        li('<b>性的</b> · <b>経済的</b>：本人のお金や年金を取る'), 'red') +
      tag('abr', 20, 300, 420, '虐待に気づいた職員は市町村に通報する義務がある', 'red') +
      blk('k0', 20, 50, 135, 70, '切迫性', '切迫性', 'red') + blk('k1', 162, 50, 135, 70, '非代替性', '非代替性', 'amber') +
      blk('k2', 305, 50, 135, 70, '一時性', '一時性', 'purple') +
      card('kc', 20, 140, 420, hd('3つすべてを満たす場合だけ') + li('1人ではなくチームで判断') +
        li('本人と家族に説明') + li('時間・理由・状態を記録し、できるだけ早く解除'), 'gray') +
      card('m24', 20, 40, 420, hd('2024年4月から義務') + li('<b>虐待防止</b>：委員会、指針、定期的な研修、担当者') +
        li('<b>BCP</b>：感染症の流行や災害のときもケアを続ける計画') + li('施設での身体拘束を減らす取り組み'), 'purple') +
      tag('m24r', 20, 250, 420, '未実施 → すべての請求で減算', 'red') +
      RK_BCP.map(function (b, k) { return blk('b' + k, 20 + k * 106, 44, 102, 56, b[0], b[1], b[2]); }).join('') +
      card('bc', 20, 130, 420, hd('介護のBCPの中身') + li('職員の連絡網と、道路が通れないときに出勤する人') +
        li('備蓄：数日分の食料、水、マスク、手袋、燃料') + li('優先して続けるケア：食事、服薬、排泄、保温'), 'blue') +
      card('pv', 20, 40, 420, hd('介護記録は機微な情報') + li('健康情報は「要配慮個人情報」') +
        li('ケアチームの外に共有する前に同意を得る') + li('タブレットにロック、役割ごとにアクセス制限、アクセス記録を残す'), 'blue'),
    moral: '報告し、学び、防ぐ — そして最悪の日に備える',
    steps: [
      { at: ['# 介護施設のリスク', '転倒、服薬、感染症、虐待、災害、個人情報'], on: keys('r', 6),
        say: '介護施設の最大のリスクは<b>人</b>に関わるものです。転倒、服薬ミス、感染症、虐待、災害、健康情報の漏えいです。',
        side: hd('ここでリスクが特別な理由') + li('入所者は体が弱く、1回の転倒で歩けなくなることもあります。') +
          li('助けを呼んだり、何があったか説明したりできない人も多くいます。') },
      { at: ['# 事故', '- ヒヤリハットと事故を報告する', '- 重大な事故は市町村に報告する'],
        on: ['n0', 'n1', 'n2', 'nc'], w: ['nw0', 'nw1'],
        say: '職員は<b>ヒヤリハット</b>と<b>事故</b>を報告します。骨折や死亡などの重大な事故は<b>市町村にも報告</b>します。',
        side: hd('報告する文化') + li('ヒヤリハットの報告が多いのは良いしるしです。声を上げられている証拠です。') +
          li('責めると報告が止まり、事故が繰り返されます。'),
        fx: function (a) { a.send($('n0'), $('n1'), '▪'); a.later(600, function () { a.send($('n1'), $('n2'), '!'); }); } },
      { at: ['- さくらホーム（架空）：2,400人日で12件'], on: ['ih', 'ir'].concat(rows('i', 4)),
        say: f('さくらホームでは{1}人日で<b>{0}件の事故</b>、<b>1,000人日あたり{2}件</b>でした。半分は転倒です。', RK_TOT, num(RK_RD), RK_RATE),
        side: hd('件数ではなく率で見る') + li('率なら、月や規模の違う施設を比べられます。') +
          li('次は時間帯別の転倒です。多くは夜、トイレに行く途中で起きます。') },
      { at: ['# 高齢者虐待', '- 5つの種類：身体的、介護放棄、心理的、性的、経済的', '- 虐待に気づいた職員は市町村に通報する義務がある'],
        on: ['ab', 'abr'],
        say: '法律は<b>5種類の虐待</b>を定めています。介護に関わる人は、職員や家族による虐待に気づいたら<b>市町村に通報</b>しなければなりません。',
        side: hd('高齢者虐待防止法（2006年）') + li('家庭と介護サービスでの虐待が対象です。') +
          li('施設で見られる原因：ストレス、研修不足、職員不足。') + li('善意の通報は守られます。') },
      { at: ['# 身体拘束', '切迫性・非代替性・一時性がなければ禁止'], on: ['k0', 'k1', 'k2', 'kc'],
        say: '体を縛る、ベッドを柵で囲む、部屋に鍵をかける。<b>身体拘束は禁止</b>です。切迫性、非代替性、一時性がそろう場合だけ例外です。',
        side: hd('3つの要件') + li('<b>切迫性</b>：命や体に本当の危険がある。') + li('<b>非代替性</b>：ほかのケアを試した。') +
          li('<b>一時性</b>：できるだけ短く。') },
      { at: ['# 2024年4月から義務', '- 虐待防止：委員会、指針、研修', '- 感染症と災害の業務継続計画（BCP）', '- 未実施なら報酬が減算'],
        on: ['m24', 'm24r'],
        say: '<b>2024年4月</b>から、すべての事業者に<b>虐待防止</b>の措置と<b>BCP</b>が義務です。未実施だと報酬が減ります。',
        side: hd('努力から義務へ') + li('2021年の改定で3年間の準備期間が設けられました。') +
          li('運営指導では委員会の議事録や研修記録の提示を求められます。') },
      { at: ['- 感染症と災害の業務継続計画（BCP）'], on: keys('b', 4).concat(['bc']), w: keys('bw', 3),
        say: '介護の<b>BCP</b>は、職員が病気のときや道路が通れないときに、必要なケアを続ける計画です。計画、研修、訓練、見直し。',
        side: hd('2つの計画') + li('<b>感染症</b>：隔離し、職員を守り、シフトの人数を保つ。') +
          li('<b>災害</b>：地震、水害、停電。避難か待機か。') + li('入所者は簡単に家に帰れません。') },
      { at: ['# 個人情報', '介護記録は健康情報を含む：特に慎重に扱う'], on: ['pv'],
        say: '介護記録には<b>健康情報</b>があり、日本の個人情報保護法では特に慎重な扱いが必要です。同意がある場合だけ共有し、端末にロックをかけます。',
        side: hd('よくある漏えい') + li('ロックのないタブレットの紛失。') + li('入所者の写真をSNSに投稿。') +
          li('介護記録の誤送信FAX。') },
      { at: ['# まとめ', '報告し、学び、防ぎ、最悪の日に備える'], on: keys('r', 6), moral: true,
        say: '良いリスク管理は地道です。すべての事故を<b>報告</b>し、パターンから<b>学び</b>、虐待を<b>防ぎ</b>、最悪の日に<b>備え</b>ます。',
        side: hd('覚えておくこと') + li('率 = 事故件数 ÷ 延べ人日。') + li('虐待は5種類。通報の義務。') +
          li('虐待防止とBCPは2024年から義務。') }
    ]
  }));

  /* ======================= 9. Care tech and AI use cases ======================= */
  var TC_RES = 40, TC_ROUNDS = 5, TC_BEFORE = TC_RES * TC_ROUNDS;        /* night checks, 22:00–06:00 every 2 h */
  var TC_ALERTS = 22, TC_AFTER = TC_RES * 1 + TC_ALERTS;                 /* one round + alert visits */
  var TC_CUT = Math.round(100 * (TC_BEFORE - TC_AFTER) / TC_BEFORE);
  var TC_TYPE = 50, TC_VOICE = 30, TC_SHIFTS = 24, TC_SAVED = (TC_TYPE - TC_VOICE) * TC_SHIFTS;
  if (TC_BEFORE !== 200 || TC_AFTER !== 62 || TC_CUT !== 69 || TC_SAVED !== 480) throw new Error('ec-tech: data');
  var TC_UC = [['ベッドセンサー', '睡眠、起き上がり、離床', 'blue'], ['音声記録', '打たずに話す', 'green'], ['インカム', '同僚を呼ぶ', 'gray'],
    ['シフト作成', 'AIがシフト案', 'amber'], ['転倒リスク', 'データからスコア', 'red'], ['申し送り', '記録をAIが要約', 'purple']];
  var TC_AD = [['課題', 'まず測る', 'blue'], ['試行', '1フロア', 'green'], ['測定', '時間、安全、睡眠', 'amber'], ['展開', '研修とともに', 'purple']];
  begin();
  S.push(lesson({
    level: 'adv', id: 'ec-tech', title: '介護テクノロジーとAIの活用', pillar: 'デジタルとAI', file: 'care-tech.md',
    tag: 'センサー、音声入力、AIは、人が判断しデータが守られる限り、職員に<b>ケアの時間を取り戻せます</b>。',
    notes: [
      '# なぜ介護にテクノロジーが必要か',
      '働き手は減り、介護が必要な人は増える',
      '',
      '# 活用例',
      '- ベッドセンサーと夜間の見守り（見守りセンサー）',
      '- 介護記録の音声入力',
      '- シフトと訪問ルートのAI案',
      '- 記録とセンサーから転倒リスクを算出',
      '- 申し送りのAI要約',
      '',
      '# さくらホームの夜間巡視（架空）',
      '以前：40室 × 5回 = 200回の確認',
      '以後：1回の巡視 + 22回のアラート対応 = 62回',
      '',
      '# 音声記録',
      '1シフトで入力50分 → 音声30分',
      '',
      '# 介護でAIを使うルール',
      '- AIは提案し、職員が判断して理由を記録',
      '- 同意、個人情報、職員の信頼が最優先',
      '- 2024年の加算が安全なテクノロジー活用を評価（生産性向上推進体制加算）',
      '',
      '# 導入の進め方',
      '課題 → 試行 → 測定 → 展開',
      '',
      '# まとめ',
      'テクノロジーは時間を生み、ケアは人がする'
    ],
    wires: W('sw0', 'M 140 90 L 170 90', {}) + W('sw1', 'M 300 90 L 330 90', {}) +
      W('fw0', 'M 230 154 L 230 176', {}) + W('fw1', 'M 230 236 L 230 258', {}) +
      range(3).map(function (k) { return W('aw' + k, 'M ' + (122 + k * 106) + ' 76 L ' + (126 + k * 106) + ' 76', {}); }).join(''),
    html:
      TC_UC.map(function (r, k) { return blk('u' + k, 20 + (k % 3) * 143, 50 + Math.floor(k / 3) * 90, 134, 76, r[0], r[1], r[2]); }).join('') +
      node('sb', 20, 60, 120, 60, 'ベッドセンサー', 'マットレスの下', 'blue') +
      node('sh', 170, 60, 130, 60, '見守りシステム', '一人ひとりの睡眠を学習', 'gray') +
      node('sp', 330, 60, 110, 60, '夜勤職員', 'スマホに通知', 'green') +
      tag('sa', 20, 150, 420, '12号室 · 02:14 起き上がり · トイレに行きそう', 'amber') +
      card('sc', 20, 200, 420, hd('夜に変わること') + li('転倒の前に、必要な場所へ職員が行く') +
        li('2時間ごとに懐中電灯で起こされない'), 'blue') +
      cap('nh', 20, 40, 420, f('さくらホーム（架空）· {0}室 · 夜間の確認', TC_RES)) +
      barRow('n0', 20, 80, 120, TC_BEFORE, 36, '2時間ごとの巡視', f('{0}回', TC_BEFORE), 'gray') +
      barRow('n1', 20, 130, 120, TC_AFTER, 36, 'センサー + アラート', f('{0}回', TC_AFTER), 'green') +
      big('nc', 20, 196, 420, f('−{0}%', TC_CUT), f('1晩の訪室 {0} → {1}回', TC_BEFORE, TC_AFTER), 'green') +
      cap('vh', 20, 40, 420, '1シフトで記録にかかる分数（例）') +
      barRow('v0', 20, 76, 120, TC_TYPE * 4, 36, 'キーボード入力', f('{0}分', TC_TYPE), 'gray') +
      barRow('v1', 20, 126, 120, TC_VOICE * 4, 36, '音声入力', f('{0}分', TC_VOICE), 'green') +
      big('vs', 20, 196, 420, f('1日{0}分', TC_SAVED), f('1日{0}シフトの合計 · 入所者のための時間に', TC_SHIFTS), 'green') +
      node('fi', 60, 90, 340, 64, '入力データ', '過去の転倒、薬、センサーの夜間データ、評価', 'blue') +
      node('fs', 60, 176, 340, 60, '転倒リスクスコア', '例：今週は上田さんが高い', 'amber') +
      node('ft', 60, 258, 340, 60, 'ケアチーム', '確認し、計画を変え、理由を記録', 'green') +
      card('ho', 20, 40, 420, hd('AIの申し送り要約（下書き）') + li('5号室：夕食は半分。23:00から睡眠') +
        li('8号室：夕方から新たに咳。看護師に連絡済み') + li('12号室：夜中に2回起床。転倒なし'), 'purple') +
      tag('hor', 20, 220, 420, '申し送りの前にリーダーが記録と照らし合わせる', 'red') +
      card('gv', 20, 40, 420, hd('介護でAIを使うルール') + li('<b>AIは提案し、人が判断</b>：計画とケアは有資格者が担う') +
        li('センサーやカメラを入所者と家族に説明し、同意を得る') +
        li('職員は監視を心配する：責めるためでなく入所者のためと示す') +
        li('2024年の加算（生産性向上推進体制加算）：委員会が安全と職員の負担を確認'), 'gray') +
      TC_AD.map(function (b, k) { return blk('a' + k, 20 + k * 106, 48, 102, 56, b[0], b[1], b[2]); }).join('') +
      card('ac', 20, 130, 420, hd('機器からではなく課題から始める') + li('まず今を測る：転倒、残業、記録時間') +
        li('1フロアで試し、夜勤職員に役立つことを聞く') + li('効果があるものを残し、全員を研修し、展開する'), 'green'),
    moral: 'テクノロジーは時間を生む — ケアは人がする',
    steps: [
      { at: ['# なぜ介護にテクノロジーが必要か', '働き手は減り、介護が必要な人は増える'], on: keys('u', 6),
        say: '日本では<b>介護が必要な人が増え、働き手が減って</b>います。介護テクノロジーはケアの質を下げずに職員の時間を減らすことを目指します。',
        side: hd('時間の使い道') + li('記録、申し送り、夜間巡視、シフト作成。') +
          li('そこで減らした1分は入所者に戻せます。') },
      { at: ['# 活用例', '- ベッドセンサーと夜間の見守り（見守りセンサー）'], on: ['sb', 'sh', 'sp', 'sa', 'sc'], w: ['sw0', 'sw1'],
        say: '<b>ベッドセンサー</b>が入所者の起き上がりに気づき、夜勤職員のスマホに<b>アラート</b>を送ります。',
        side: hd('見守りセンサー') + li('マットやマットレス下のセンサー：呼吸、睡眠、動き。') +
          li('プライバシーのため、輪郭だけを映すカメラもあります。'),
        fx: function (a) { a.send($('sb'), $('sh'), '▪'); a.later(600, function () { a.send($('sh'), $('sp'), '!'); }); } },
      { at: ['# さくらホームの夜間巡視（架空）', '以前：40室 × 5回 = 200回の確認', '以後：1回の巡視 + 22回のアラート対応 = 62回'],
        on: ['nh', 'nc'].concat(rows('n', 2)),
        say: f('以前は{0}室 × {1}回 = 1晩<b>{2}回</b>の確認。センサーなら1回の巡視とアラート{3}回で<b>{4}回</b>、{5}%減です。', TC_RES, TC_ROUNDS, TC_BEFORE, TC_ALERTS, TC_AFTER, TC_CUT),
        side: hd('結果を確認する') + li('確認が減っても、転倒が増えないことが条件です。') +
          li('転倒、睡眠、職員の歩行時間をあわせて追います。') },
      { at: ['# 音声記録', '1シフトで入力50分 → 音声30分'], on: ['vh', 'vs'].concat(rows('v', 2)),
        say: f('<b>音声入力</b>なら、職員はその場で記録を話せます。1シフト{0} → {1}分で、{3}シフト合計<b>1日{2}分</b>の削減です。', TC_TYPE, TC_VOICE, TC_SAVED, TC_SHIFTS),
        side: hd('音声入力') + li('ケアの直後に記録するので、忘れることが減ります。') +
          li('入力が遅い職員や日本語を学んでいる職員にも役立ちます。') },
      { at: ['- 記録とセンサーから転倒リスクを算出'], on: ['fi', 'fs', 'ft'], w: ['fw0', 'fw1'],
        say: 'AIは記録とセンサーのデータから<b>転倒リスクスコア</b>を出せます。<b>ケアチーム</b>が確認し、何を変えるか決めます。',
        side: hd('スコアはきっかけ') + li('今週注意すべき人を知らせます。') +
          li('チームは理由を考えます。新しい薬？睡眠不足？風邪？') + li('外れが多いと、職員はアラートを無視するようになります。') },
      { at: ['- 申し送りのAI要約'], on: ['ho', 'hor'],
        say: '言語モデルはシフトの記録から<b>申し送りの下書き</b>を作れます。AIは見落としや作り話をすることがあるので、リーダーが記録と照らし合わせます。',
        side: hd('注意して使う') + li('利点：40人分の記録を読む時間が減る。') +
          li('リスク：咳の見落としや、なかった転倒。') + li('元の記録をワンタップで見られるようにします。') },
      { at: ['# 介護でAIを使うルール', '- AIは提案し、職員が判断して理由を記録', '- 同意、個人情報、職員の信頼が最優先', '- 2024年の加算が安全なテクノロジー活用を評価（生産性向上推進体制加算）'],
        on: ['gv'],
        say: 'ルール：<b>AIは提案し、人が判断</b>します。説明して同意を得て、職員の信頼をつくり、安全と負担を委員会で確認します。',
        side: hd('政策の後押し') + li('2024年の報酬改定で、委員会とデータを使ってテクノロジーを活用する事業者への加算ができました。') +
          li('都道府県の補助金で機器を買えることも多くあります。') },
      { at: ['# 導入の進め方', '課題 → 試行 → 測定 → 展開'], on: keys('a', 4).concat(['ac']), w: keys('aw', 3),
        say: 'テクノロジーはプロジェクトとして導入します。<b>課題</b>から始め、1フロアで<b>試行</b>し、<b>測定</b>して、研修とともに<b>展開</b>します。',
        side: hd('試行が失敗する理由') + li('誰も望んでいない機器。') + li('居室にWi-Fiがない。') +
          li('覚える時間が確保されていない。') },
      { at: ['# まとめ', 'テクノロジーは時間を生み、ケアは人がする'], on: keys('u', 6), moral: true,
        say: '介護テクノロジーの価値は、職員に<b>人のための時間</b>を返し、すべてのケアの判断を人が担い続けるときに生まれます。',
        side: hd('覚えておくこと') + li('センサー：転倒の前に、必要な場所へ。') + li('音声とAIの下書きで記録時間を減らす。') +
          li('AIは提案し、職員が判断。') }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ec-rules': {
      facts: [['指定', '都道府県や市町村がサービスごとに指定。6年ごとに更新'],
        ['基準', '人員基準、設備基準、運営基準'],
        ['人員配置（特養）', '常勤換算で入所者3人に介護・看護職員1人以上'],
        ['運営指導 / 監査', '記録の計画的な確認 / 不正や虐待が疑われるときの調査'],
        ['返還', '過大な報酬は返還。不正なら最大40%を上乗せ']],
      pitfalls: ['平均では人数が足りていても、足りない日がある。シフト表は1日ずつ確認されます。',
        '加算を請求したのに、根拠となる研修記録をなくす。',
        '運営指導を形だけのものと考える。指摘は監査への第一歩です。'],
      uses: ['法令遵守の担当者が毎年、模擬の運営指導を行う。',
        'ソフトウェア会社がシフトが人員基準を下回ると警告する。',
        '投資家が介護会社を買う前に、過去の運営指導の結果を確認する。'],
      interview: [{ q: 'デイサービスで人員が不足したらどうなりますか？', a: '届け出て、減額した報酬（単位の70%）で請求します。満額で請求していたら過大分を返還し、不正なら最大40%が上乗せされます。' },
        { q: '運営指導と監査の違いは何ですか？', a: '運営指導は記録を確認して助言する計画的な訪問です。監査は不正、虐待、重大な違反の疑いから始まる調査で、処分につながることがあります。' }]
    },
    'ec-risk': {
      facts: [['ヒヤリハット', '害になり得たが、実際には害がなかった出来事'],
        ['事故発生率', '事故件数 ÷ 延べ人日 × 1,000。月や施設を比べるため'],
        ['高齢者虐待の5種類', '身体的、介護放棄、心理的、性的、経済的'],
        ['身体拘束の要件', '切迫性、非代替性、一時性'],
        ['2024年4月から義務', '虐待防止の措置とBCP。未実施なら報酬が減算']],
      pitfalls: ['事故報告が少ないことを喜ぶ。多くの場合、職員が報告をやめただけです。',
        'BCPを書いて、一度も訓練しない。',
        '「安全のため」にベッドの四方を柵で囲む。これは身体拘束にあたります。'],
      uses: ['安全委員会が時間帯別の転倒を見直し、夜勤のシフトを変える。',
        '介護会社が地元の消防と毎年、地震の訓練をする。',
        'ソフトウェアチームが、月次の事故率に反映される事故報告フォームを追加する。'],
      interview: [{ q: '日本の介護で身体拘束が認められるのはどんなときですか？', a: '切迫性、非代替性、一時性がすべてそろうときだけです。チームで判断し、家族に説明し、記録し、できるだけ早く解除します。' },
        { q: '介護のBCPには何が必要ですか？', a: '感染症の流行や災害のときに必要なケアを続ける方法です。連絡先、人員、備蓄、優先するサービス、そして研修、訓練、毎年の見直し。' }]
    },
    'ec-tech': {
      facts: [['見守りセンサー', '睡眠、起き上がり、離床を検知し、職員に知らせる'],
        ['音声入力', '職員が入力せずに介護記録を話す'],
        ['転倒リスクスコア', '転倒しそうな人をモデルが順位づけし、チームが確認する'],
        ['生産性向上推進体制加算', '委員会とデータを使って介護テクノロジーを活用することへの2024年の加算'],
        ['人が判断に関わる（ヒューマン・イン・ザ・ループ）', 'AIは下書きと提案。有資格者が判断して記録']],
      pitfalls: ['Wi-Fiと夜間の業務の流れを確認する前にセンサーを買う。',
        '転倒を見ずに、夜間の確認が減ったことを成功とする。',
        'AIの申し送り要約で、大事な記録を読むことを代わりにさせる。'],
      uses: ['介護施設がベッドセンサーで夜間の確認を減らし、入所者の睡眠を守る。',
        '訪問介護の事業所が音声入力を使い、ヘルパーが訪問直後に記録する。',
        '介護グループがAIのシフト案を試し、管理者の最終確認を残す。'],
      interview: [{ q: 'ベッドセンサーの試行をどう評価しますか？', a: '転倒、夜間の確認、職員の歩行時間、入所者の睡眠、職員の意見を前後で比べます。転倒が増えずに確認が減れば成功です。' },
        { q: '介護記録にAIを使うリスクは何ですか？', a: '見落としや作り話、情報漏えい、過信、職員が監視されていると感じること。人が判断し、出力を元の記録と照らし合わせ、同意を得ます。' }]
    }
  });
})();
