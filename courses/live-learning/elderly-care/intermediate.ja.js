/* Elderly & Nursing Care track — Intermediate lessons (level 'mid'): the care manager and care plan, care fees and
 * the monthly claim, and a provider's systems, data and KPIs (with a sample architecture diagram).
 * Stage is 800 x 450 px; NOTES panel; steps find their note lines by full text (the finder throws if missing).
 * Every step paints its full end state (paint() / wires()), so a deep link or a jump matches playback.
 * All numbers on stage come from the fixed data below, with checks that throw if they drift.
 * Rules are described as of 2026. People, companies and figures are fictional examples; unit counts per
 * service are example values, not official prices. General education, not legal or financial advice.
 * CSS: intermediate.css + the shared rules in core.css (prefix telderlycar-). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var P = 'telderlycar-m-', K = 'telderlycar-';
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
  var seg = function (k, x, y, w, h, tone) { return X(k, x, y, '', { w: w, h: h, cls: K + 'seg ' + tone }); };
  var frame = function (k, x, y, w, h, label, tone) { return X(k, x, y, '<span>' + label + '</span>', { w: w, h: h, cls: K + 'frame ' + (tone || 'red') }); };

  /* ======================= 4. The care manager and the care plan ======================= */
  var CP_LIMIT = 19705;   /* Care 2 monthly limit, units */
  /* Mrs. Sato's month (example units): [service, count, units each, tone] */
  var CP_SV = [['デイサービス', 13, 700, 'green'], ['訪問介護', 9, 400, 'blue'], ['訪問看護', 4, 820, 'purple'], ['ベッドの貸与', 1, 1100, 'amber']];
  var CP_U = CP_SV.map(function (s) { return s[1] * s[2]; });
  var CP_TOTAL = sum(CP_U), CP_LEFT = CP_LIMIT - CP_TOTAL;
  if (CP_TOTAL !== 17080 || CP_LEFT !== 2625 || CP_U[0] !== 9100) throw new Error('ec-care-plan: data');
  var CP_SCALE = 420 / CP_LIMIT;
  var CP_CYC = [['アセスメント', 'ニーズ、希望、住まい', 'blue'], ['原案', '目標 + 週のサービス', 'green'], ['会議', '全事業者（担当者会議）', 'amber'],
    ['同意', '利用者が署名', 'purple'], ['モニタリング', '毎月の自宅訪問', 'red']];
  var CP_POS = [[155, 62], [288, 146], [237, 280], [73, 280], [22, 146]];
  var CP_C = CP_POS.map(function (p) { return [p[0] + 75, p[1] + 25]; });
  var cpWire = function (k) {
    var a = CP_C[k], b = CP_C[(k + 1) % 5];
    var p = function (t) { return Math.round(a[0] + t * (b[0] - a[0])) + ' ' + Math.round(a[1] + t * (b[1] - a[1])); };
    return W('cw' + k, 'M ' + p(0.36) + ' L ' + p(0.64), {});
  };
  begin();
  S.push(lesson({
    level: 'mid', id: 'ec-care-plan', title: 'ケアマネジャーとケアプラン', pillar: 'プロセス', file: 'care-plan.md',
    tag: '<b>ケアマネジャー</b>は要介護度を月の計画に変えます。どのサービスを、どのくらい、上限内で使うかです。',
    notes: [
      '# ケアマネジャー',
      '居宅介護支援事業所の資格を持つ専門職',
      '利用者の負担なし：保険が全額払う',
      '',
      '# ケアプランのサイクル',
      '- アセスメント：ニーズ、希望、家族、住まい',
      '- 原案：目標と週のサービス',
      '- 全事業者との会議（担当者会議）',
      '- 同意：利用者が同意して署名',
      '- モニタリング：毎月の自宅訪問',
      '',
      '# 計画を上限に収める',
      '佐藤さん、要介護2：上限 19,705単位',
      '計画 17,080単位、残り 2,625',
      '',
      '# 毎月の書類',
      '- 各事業者へサービス利用票（提供票）',
      '- 国保連へ給付管理票',
      '',
      '# 要支援1〜2',
      '計画は地域包括支援センターが作る',
      '',
      '# まとめ',
      '1つの計画、多くの事業者、1つの月の上限'
    ],
    wires: range(5).map(cpWire).join('') +
      W('pw0', 'M 140 90 L 300 70', {}) + W('pw1', 'M 140 106 L 300 150', {}) + W('pw2', 'M 140 122 L 300 230', {}) +
      W('pw3', 'M 80 132 L 80 290', {}) + W('pw4', 'M 360 250 L 160 300', { cls: 'dashed' }),
    html:
      node('cmg', 20, 60, 190, 64, '森さん、ケアマネジャー', 'あおばケアプランニング', 'purple') +
      node('usr', 250, 60, 190, 64, '佐藤さん、84歳', '要介護2 · 娘と同居', 'blue') +
      card('cmc', 20, 150, 420, hd('ケアマネジャー（介護支援専門員）') + li('介護、看護、福祉の仕事を何年も経験し、都道府県の試験に合格') +
        li('利用者が選ぶ。居宅介護支援事業所で働く') + li('利用者1人1か月ごとに保険から報酬'), 'purple') +
      CP_CYC.map(function (c, k) { return node('k' + k, CP_POS[k][0], CP_POS[k][1], 150, 50, c[0], c[1], c[2]); }).join('') +
      X('cyc', 165, 186, '<b>ケアプラン</b><small>居宅サービス計画</small>', { w: 130, h: 54, cls: K + 'node gray' }) +
      cap('fh', 20, 36, 420, f('佐藤さん · 今月の計画（単位は例）· 上限 {0}', num(CP_LIMIT))) +
      CP_SV.map(function (s, k) { return barRow('r' + k, 20, 66 + k * 40, 100, Math.round(CP_U[k] / 32), 30, s[0], f('{0} × {1} = {2}', s[1], num(s[2]), num(CP_U[k])), s[3]); }).join('') +
      (function () {
        var x = 20, out = '';
        CP_U.forEach(function (u, k) { var w = Math.round(u * CP_SCALE); out += seg('g' + k, x, 260, w, 36, CP_SV[k][3]); x += w; });
        return out;
      })() +
      frame('lim', 20, 254, 420, 48, f('上限 {0}', num(CP_LIMIT)), 'red') +
      tag('fl', 20, 316, 420, f('計画 {0}単位 · 追加の訪問用に {1} 残す', num(CP_TOTAL), num(CP_LEFT)), 'green') +
      node('pcm', 20, 74, 120, 64, 'ケアマネジャー', '計画', 'purple') +
      node('p0', 300, 46, 140, 46, 'デイサービス', 'ひだまり', 'green') +
      node('p1', 300, 126, 140, 46, '訪問介護', 'ひだまり', 'blue') +
      node('p2', 300, 206, 140, 46, '訪問看護', 'かえで訪問看護', 'purple') +
      node('fed', 20, 290, 140, 56, '国保連', '国保連（都道府県）', 'red') +
      card('sup', 20, 60, 420, hd('要支援1〜2') + li('計画は<b>地域包括支援センター</b>が作る') +
        li('目標：自立を保つ。サービスは「予防」版') +
        li('センターは相談、高齢者虐待、認知症の支援も行う'), 'gray'),
    moral: '1つの計画、多くの事業者、1つの月の上限',
    reset: function (a) { mark(a, keys('k', 5), [], 'on'); },
    steps: [
      { at: ['# ケアマネジャー', '居宅介護支援事業所の資格を持つ専門職'], on: ['cmg', 'usr', 'cmc'],
        say: '佐藤さんが要介護2と認定されると、家族は<b>ケアマネジャー</b>を選びます。森さんがすべてのサービスを計画し、調整します。',
        side: hd('調整役') + li('利用者1人にケアマネジャー1人、事業者は複数。') +
          li('ケアマネジャーは数十人の利用者を担当します。') },
      { at: ['利用者の負担なし：保険が全額払う'], on: ['cmg', 'usr', 'cmc'],
        say: 'ケアプランの作成は<b>自己負担なし</b>です（2026年時点）。保険がケアマネジャーの事業所に、利用者1人1か月ごとの報酬を払います。',
        side: hd('なぜ無料か') + li('誰もが計画を持てて、事業者のためではなく利用者のためにサービスが選ばれるようにするためです。') +
          li('自己負担を導入するかは、最近の報酬改定で議論されてきました。') },
      { at: ['# ケアプランのサイクル', '- アセスメント：ニーズ、希望、家族、住まい'], on: keys('k', 5).concat(['cyc']),
        say: '計画は<b>サイクル</b>で進みます。まず<b>アセスメント</b>：佐藤さんができること、望むこと、娘さんが担えることです。',
        side: hd('アセスメント') + li('自宅で：体、心、住まい、家族、お金。') + li('本人の希望：「安全にお風呂に入り続けて、友だちに会いたい」'),
        fx: function (a) { mark(a, ['k0'], ['k0'], 'on'); } },
      { at: ['- 原案：目標と週のサービス'], on: keys('k', 5).concat(['cyc']), w: ['cw0'],
        say: '次に<b>原案</b>です。長期と短期の目標、そしてそれを支える週のサービス表です。',
        side: hd('計画は2つの部分') + li('<b>目標</b>：「週2回、安全に入浴する」「お店まで歩く」。') +
          li('<b>週間表</b>：デイサービスは月・水・金、訪問介護は火・木…'),
        fx: function (a) { mark(a, ['k1'], ['k1'], 'on'); } },
      { at: ['- 全事業者との会議（担当者会議）', '- 同意：利用者が同意して署名'], on: keys('k', 5).concat(['cyc']), w: ['cw0', 'cw1', 'cw2'],
        say: '<b>会議</b>で利用者、家族、すべての事業者が集まって計画に合意し、佐藤さんが<b>署名</b>します。',
        side: hd('サービス担当者会議') + li('各事業者はケアプランから自分の個別サービス計画を作ります。') +
          li('署名した計画がなければ請求できません。同意も記録の一部です。'),
        fx: function (a) { mark(a, ['k2', 'k3'], ['k2', 'k3'], 'on'); } },
      { at: ['# 計画を上限に収める', '佐藤さん、要介護2：上限 19,705単位', '計画 17,080単位、残り 2,625'],
        on: ['fh', 'lim', 'fl'].concat(rows('r', 4), keys('g', 4)),
        say: f('サービスごとに単位がかかります。森さんは1か月を<b>{0}単位の上限</b>に収めます。計画は{1}、<b>{2}を残して</b>急な変化に備えます。', num(CP_LIMIT), num(CP_TOTAL), num(CP_LEFT)),
        side: hd('予算内で計画する') + li('デイサービスは仲間と安全な入浴を提供します。いちばん大きな部分です。') +
          li('余裕を残せば、転倒後に訪問を増やしても上限を超えません。') },
      { at: ['- モニタリング：毎月の自宅訪問'], on: keys('k', 5).concat(['cyc']), w: keys('cw', 5),
        say: '森さんは毎月<b>訪問</b>して計画がうまくいっているか確かめ、調整します。サイクルがまた始まります。',
        side: hd('モニタリング') + li('少なくとも月1回の自宅訪問を記録します。') +
          li('体調が変われば、区分の変更を申請できます。'),
        fx: function (a) { mark(a, ['k4'], ['k4'], 'on'); } },
      { at: ['# 毎月の書類', '- 各事業者へサービス利用票（提供票）', '- 国保連へ給付管理票'],
        on: ['pcm', 'p0', 'p1', 'p2', 'fed'], w: ['pw0', 'pw1', 'pw2', 'pw3', 'pw4'],
        say: 'ケアマネジャーは毎月、各事業者に<b>サービス利用票</b>を、国保連に<b>給付管理票</b>を送ります。',
        side: hd('2つの書類') + li('<b>提供票</b>：各事業者が今月提供する内容。') +
          li('<b>給付管理票</b>：各事業者が請求できる単位。国保連は請求をこれと照合します。') +
          li('今もFAXの事業所は多いですが、全国のデータ連携に置き換わりつつあります。'),
        fx: function (a) { ['p0', 'p1', 'p2'].forEach(function (p, k) { a.later(k * 350, function () { a.send($('pcm'), $(p), '提供票'); }); }); a.later(1100, function () { a.send($('pcm'), $('fed'), '給付管理票'); }); } },
      { at: ['# 要支援1〜2', '計画は地域包括支援センターが作る', '# まとめ', '1つの計画、多くの事業者、1つの月の上限'], on: ['sup'], moral: true,
        say: '要支援1〜2は<b>地域包括支援センター</b>が計画を作ります。どちらでも、1つの計画、多くの事業者、1つの月の上限です。',
        side: hd('覚えておくこと') + li('アセスメント → 原案 → 会議 → 同意 → モニタリング。') + li('月の上限内に収める。') +
          li('計画が事業者の請求できる内容を決める。') }
    ]
  }));

  /* ======================= 5. Care fees and the monthly claim ======================= */
  var CL_BASE = 148000, CL_ADD = 14500, CL_RED = 2500, CL_UNITS = CL_BASE + CL_ADD - CL_RED;
  var CL_RATE = 10.27, CL_YEN = Math.floor(CL_UNITS * CL_RATE);
  var CL_INS = Math.floor(CL_YEN * 0.9), CL_USER = CL_YEN - CL_INS;
  /* matching for three users: [user, planned days, claimed days] */
  var CL_M = [['利用者A', 13, 13], ['利用者B', 8, 9], ['利用者C', 12, 12]];
  var CL_BAD = CL_M.filter(function (m) { return m[1] !== m[2]; }).length;
  if (CL_UNITS !== 160000 || CL_YEN !== 1643200 || CL_INS !== 1478880 || CL_USER !== 164320 || CL_BAD !== 1) throw new Error('ec-claims: data');
  var CL_T = [['11月', 'サービス提供', 'blue'], ['12月1〜10日', '請求を送付', 'green'], ['12月', '審査 + 照合', 'amber'], ['1月下旬', '支払い', 'purple']];
  begin();
  S.push(lesson({
    level: 'mid', id: 'ec-claims', title: '介護報酬と毎月の請求', pillar: '収益', file: 'claims.md',
    tag: 'どのサービスにも全国共通の<b>単位</b>の価格があります。事業者は毎月それを請求し、請求は<b>ケアプランと一致</b>しなければなりません。',
    notes: [
      '# 介護報酬',
      'どのサービスにも全国共通の単位の価格がある',
      '原則3年ごとに改定（2021年、2024年、次は2027年）',
      '',
      '# 単位から円へ',
      '- 基本単位 + 加算 − 減算',
      '- × 地域ごとの1単位の価格：¥10.00〜¥11.40',
      '- 利用者が1〜3割を払い、残りを請求',
      '',
      '# ひだまりデイサービス、11月（架空）',
      '160,000単位 × ¥10.27 = ¥1,643,200',
      '',
      '# 毎月の請求サイクル',
      '- 10日まで：前月分の請求を国保連へ',
      '- 国保連がケアマネジャーの書類と照合',
      '- 支払いはサービスの約2か月後',
      '- 一致しないものは返戻',
      '',
      '# まとめ',
      '計画と一致しなければ支払いなし：データが合っていること'
    ],
    wires: range(3).map(function (k) { return W('tw' + k, 'M ' + (120 + k * 108) + ' 75 L ' + (130 + k * 108) + ' 75', {}); }).join('') +
      W('aw0', 'M 140 78 L 300 78', {}) + W('aw1', 'M 350 120 L 350 200', {}) + W('aw2', 'M 400 200 L 400 120', {}) +
      W('aw3', 'M 300 104 L 140 104', {}) + W('aw4', 'M 140 300 L 318 122', { cls: 'dashed' }) + W('aw5', 'M 80 180 L 80 122', {}),
    html:
      card('fee', 20, 40, 420, hd('単位の価格表（例の値）') + li('デイサービス、7〜8時間、要介護2：1日約750単位') +
        li('訪問介護、身体介護、30〜60分：1回約390単位') + li('加算：入浴介助、リハビリ、処遇改善、認知症ケア…'), 'gray') +
      tag('rv0', 20, 230, 130, '2021', 'gray') + tag('rv1', 165, 230, 130, '2024', 'blue') + tag('rv2', 310, 230, 130, '2027（次回）', 'amber') +
      blk('u0', 20, 60, 120, 64, num(CL_BASE), '基本単位', 'blue') + blk('u1', 160, 60, 120, 64, '+ ' + num(CL_ADD), '加算', 'green') +
      blk('u2', 300, 60, 140, 64, '− ' + num(CL_RED), '減算', 'red') +
      big('ut', 20, 150, 420, f('{0}単位', num(CL_UNITS)), 'ひだまりデイサービス · 11月', 'gray') +
      tag('ar0', 20, 240, 130, '¥10.00 · その他の地域', 'gray') + tag('ar1', 165, 240, 130, f('¥{0} · ひだまり', CL_RATE), 'amber') +
      tag('ar1b', 310, 240, 130, '¥11.40 · 最高', 'red') +
      big('uy', 20, 300, 420, yen(CL_YEN), f('{0}単位 × ¥{1}（切り捨て）', num(CL_UNITS), CL_RATE), 'amber') +
      barRow('s0', 20, 120, 110, Math.round(CL_USER / 6000), 38, '自己負担（1割）', yen(CL_USER), 'blue') +
      barRow('s1', 20, 172, 110, Math.round(CL_INS / 6000), 38, '請求（9割）', yen(CL_INS), 'purple') +
      CL_T.map(function (t, k) { return blk('t' + k, 20 + k * 108, 50, 100, 54, t[0], t[1], t[2]); }).join('') +
      card('mc', 20, 130, 420, hd('国保連が利用者ごとに照合') +
        CL_M.map(function (m, k) {
          return '<div class="field"><i>' + m[0] + '</i><span>' + f('計画 {0}日 · 請求 {1}日', m[1], m[2]) + '</span>' +
            '<span class="' + K + (m[1] === m[2] ? 'ok">✓' : 'ng">✗') + '</span></div>';
        }).join(''), 'amber') +
      tag('ret', 20, 300, 420, f('{0}件が返戻：修正して翌月に再請求 → 支払いは1か月遅れ', CL_BAD), 'red') +
      node('prv', 20, 60, 120, 60, '事業者', '介護ソフト', 'green') +
      node('fedr', 300, 60, 140, 60, '国保連', '国保連 · 審査', 'amber') +
      node('mun', 300, 200, 140, 54, '市町村', '保険者', 'purple') +
      node('cmr', 20, 290, 120, 60, 'ケアマネジャー', '給付管理票', 'blue') +
      node('usrr', 20, 180, 120, 54, '利用者', '自己負担 1〜3割', 'gray'),
    moral: '計画と一致しなければ支払いなし：データが合っていること',
    steps: [
      { at: ['# 介護報酬', 'どのサービスにも全国共通の単位の価格がある'], on: ['fee'],
        say: 'どの介護サービスにも、国が決めた<b>単位の価格</b>があります。サービス、時間、区分、加算で決まります。',
        side: hd('介護報酬') + li('審議会での議論を経て、厚生労働省が決めます。') +
          li('保険のケアの価格を事業者が自分で決めることはできません。') },
      { at: ['原則3年ごとに改定（2021年、2024年、次は2027年）'], on: ['fee', 'rv0', 'rv1', 'rv2'],
        say: '価格表は市町村の保険料とあわせて<b>原則3年ごとに改定</b>されます。次の大きな改定は<b>2027年</b>です。',
        side: hd('改定で事業が変わる') + li('新しい加算は政策が求めるものを評価します。リハビリ、データ、処遇改善。') +
          li('新しいルールでの最初の請求までにソフトを更新する必要があります。'), fx: function (a) { a.flash($('rv2')); } },
      { at: ['# 単位から円へ', '- 基本単位 + 加算 − 減算'], on: ['u0', 'u1', 'u2', 'ut'],
        say: f('1か月の単位は<b>基本単位</b>に、質を高める<b>加算</b>を足し、<b>減算</b>を引いたものです。ひだまり：{0}単位。', num(CL_UNITS)),
        side: hd('加算と減算') + li('<b>加算</b>：例：入浴介助、リハビリ、処遇改善。それぞれに要件があります。') +
          li('<b>減算</b>：例：職員が少なすぎる、利用者が多すぎる。') },
      { at: ['- × 地域ごとの1単位の価格：¥10.00〜¥11.40', '# ひだまりデイサービス、11月（架空）', '160,000単位 × ¥10.27 = ¥1,643,200'],
        on: ['ut', 'ar0', 'ar1', 'ar1b', 'uy'],
        say: f('単位は地域とサービスで決まる<b>1単位の価格</b>で円になります。¥10.00〜¥11.40です。¥{0}なら<b>{1}</b>。', CL_RATE, yen(CL_YEN)),
        side: hd('地域区分') + li('都市部は賃金が高いので、1単位の価値も高くなります。') +
          li('人件費の割合が大きいサービスほど上乗せが大きくなります。') + li('円の金額は切り捨てです。') },
      { at: ['- 利用者が1〜3割を払い、残りを請求'], on: ['uy'].concat(rows('s', 2)),
        say: f('利用者は自己負担をひだまりに直接払います：<b>{0}</b>。残りの<b>{1}</b>は保険に請求します。', yen(CL_USER), yen(CL_INS)),
        side: hd('2つの入金') + li('自己負担：毎月利用者に請求。') + li('保険：請求して、あとで入金。') +
          li('ここでは全員1割ですが、実際は利用者ごとに割合が違います。') },
      { at: ['# 毎月の請求サイクル', '- 10日まで：前月分の請求を国保連へ', '- 支払いはサービスの約2か月後'],
        on: keys('t', 4), w: keys('tw', 3),
        say: '11月分の請求は<b>12月10日</b>までに都道府県の<b>国保連</b>へ送り、お金は<b>1月末</b>に届きます。',
        side: hd('資金繰り') + li('事業者は請求のお金が届くまで2か月分の給料を払います。') +
          li('新しい事業者はこの期間を乗り切る資金が必要です。') },
      { at: ['- 国保連がケアマネジャーの書類と照合'], on: keys('t', 4).concat(['mc']), w: keys('tw', 3),
        say: '在宅サービスでは、国保連が請求を<b>ケアマネジャーの書類</b>と照合します。利用者B：計画8日、請求9日 — <b>不一致</b>です。',
        side: hd('照合') + li('同じ利用者、同じ事業者、同じサービス、同じ単位。') +
          li('誤りの原因は、計画に入れていない追加の訪問、区分の誤り、入力ミスです。'),
        fx: function (a) { a.flash($('mc')); } },
      { at: ['- 一致しないものは返戻'], on: keys('t', 4).concat(['mc', 'ret']), w: keys('tw', 3),
        say: '不一致は<b>返戻</b>されます。ひだまりはケアマネジャーと修正して再請求し、<b>さらに1か月</b>待ちます。',
        side: hd('なぜ痛いか') + li('入金の遅れ、余分な作業、事業所間の電話。') +
          li('良い事業者は毎月、返戻率を追っています。') },
      { at: ['# まとめ', '計画と一致しなければ支払いなし：データが合っていること'], on: ['prv', 'fedr', 'mun', 'cmr', 'usrr'],
        w: ['aw0', 'aw1', 'aw2', 'aw3', 'aw4', 'aw5'], moral: true,
        say: '全体の仕組み：事業者とケアマネジャーがデータを送り、国保連が審査し、国保連を通じて<b>市町村が支払います</b>。',
        side: hd('覚えておくこと') + li('単位 × 地域の価格 = 円。') + li('10日までに請求、約2か月後に支払い。') +
          li('請求はケアマネジャーの書類と一致すること。'),
        fx: function (a) { a.send($('prv'), $('fedr'), 'claim'); a.later(700, function () { a.send($('fedr'), $('mun'), 'bill'); }); a.later(1400, function () { a.send($('mun'), $('fedr'), '¥'); }); a.later(2100, function () { a.send($('fedr'), $('prv'), '¥'); }); } }
    ]
  }));

  /* ======================= 6. Systems, data and KPIs ======================= */
  var KP_CAP = 30, KP_DAYS = 22, KP_USED = 561, KP_OCC = (100 * KP_USED / (KP_CAP * KP_DAYS)).toFixed(1);
  var KP_LEAVE = 6, KP_STAFF = 40, KP_TURN = (100 * KP_LEAVE / KP_STAFF).toFixed(1);
  var KP_RET = 3, KP_CLAIMS = 120, KP_RRATE = (100 * KP_RET / KP_CLAIMS).toFixed(1);
  var KP_VISITS = 1188, KP_HDAYS = 216, KP_VPH = (KP_VISITS / KP_HDAYS).toFixed(1);
  if (KP_OCC !== '85.0' || KP_TURN !== '15.0' || KP_RRATE !== '2.5' || KP_VPH !== '5.5') throw new Error('ec-systems: data');
  begin();
  S.push(lesson({
    level: 'mid', id: 'ec-systems', title: '介護のシステム・データ・KPI', pillar: 'システム', file: 'systems.md',
    tag: 'サービスをスマホで1回記録すれば、同じデータが<b>請求、計画、質のデータ</b>に使われます。',
    notes: [
      '# 介護事業者のシステム',
      '- 介護記録：食事、バイタル、入浴、メモ',
      '- スケジュール：シフトと訪問ルート',
      '- 請求：単位、加算、毎月の請求',
      '',
      '# 外部との連携',
      '- ケアプランデータ連携（2023年）',
      '- 国保連へ請求、LIFEへ質のデータ',
      '',
      '# ひだまりケアのKPI（架空）',
      '- 稼働率：利用日数 ÷ 定員日数',
      '- 離職率：離職者 ÷ 平均職員数',
      '- 返戻率：返戻 ÷ 請求',
      '- ヘルパー1人1日あたりの訪問数',
      '',
      '# まとめ',
      '1回の記録を計画、請求、質に使い回す'
    ],
    wires: W('xw0', 'M 130 197 L 158 197', {}) + W('xw1', 'M 225 114 L 225 168', {}) + W('xw2', 'M 225 226 L 225 278', {}) +
      W('xw3', 'M 292 197 L 318 197', {}) + W('xw4', 'M 292 307 L 318 307', {}) + W('xw5', 'M 318 87 L 292 87', {}) +
      W('xw6', 'M 292 296 L 330 116', { cls: 'dashed' }),
    html:
      node('tab', 20, 170, 110, 56, 'スマホ / タブレット', '職員がここで記録', 'blue') +
      node('rec', 160, 170, 130, 56, '介護記録', '介護記録', 'green') +
      node('sch', 160, 60, 130, 54, 'スケジュール', 'シフト、ルート', 'amber') +
      node('bil', 160, 280, 130, 54, '請求', '単位 → 請求', 'purple') +
      node('cpl', 320, 60, 120, 56, 'ケアプランデータ連携', 'ケアマネジャーと', 'gray') +
      node('lif', 320, 170, 120, 56, 'LIFE', '全国の質のデータ', 'gray') +
      node('fed', 320, 280, 120, 56, '国保連', '国保連へ請求', 'red') +
      big('k0', 20, 40, 205, KP_OCC + '%', f('デイサービスの稼働率 · {0} ÷ ({1} × {2})', KP_USED, KP_CAP, KP_DAYS), 'green') +
      big('k1', 235, 40, 205, KP_TURN + '%', f('離職率 · 離職者{0}人 ÷ 職員{1}人', KP_LEAVE, KP_STAFF), 'amber') +
      big('k2', 20, 170, 205, KP_RRATE + '%', f('返戻 · {0} ÷ {1}', KP_RET, KP_CLAIMS), 'red') +
      big('k3', 235, 170, 205, KP_VPH, f('ヘルパー1人1日あたりの訪問 · {0} ÷ {1}', num(KP_VISITS), KP_HDAYS), 'blue') +
      barRow('o0', 20, 300, 100, 300, 30, '定員', f('{0}日', KP_CAP * KP_DAYS), 'gray') +
      barRow('o1', 20, 340, 100, Math.round(300 * KP_USED / (KP_CAP * KP_DAYS)), 30, '利用', f('{0}日', KP_USED), 'green'),
    moral: '1回記録して — 計画、請求、質に使い回す',
    steps: [
      { at: ['# 介護事業者のシステム', '- 介護記録：食事、バイタル、入浴、メモ'], on: ['tab', 'rec'], w: ['xw0'],
        say: '職員は<b>スマホやタブレット</b>でサービスを記録します。何を、いつ、誰がしたか、バイタルやメモもです。',
        side: hd('介護記録') + li('サービスを提供した証拠。請求と監査のため。') +
          li('チームの記憶でもあります。「昼食は半分、少し疲れ気味」。'),
        fx: function (a) { a.send($('tab'), $('rec'), 'record'); } },
      { at: ['- スケジュール：シフトと訪問ルート'], on: ['tab', 'rec', 'sch'], w: ['xw0', 'xw1'],
        say: '<b>スケジュール</b>はケアプランから職員のシフトと訪問ルートを作り、各ヘルパーに行き先を伝えます。',
        side: hd('スケジュール') + li('入力：ケアプラン、職員のスキル、移動時間、休み。') +
          li('出力：スマホに各ヘルパーの1日。記録の基になる予定の訪問。') },
      { at: ['- 請求：単位、加算、毎月の請求'], on: ['tab', 'rec', 'sch', 'bil'], w: ['xw0', 'xw1', 'xw2'],
        say: '<b>請求</b>は1か月の記録を単位、加算、自己負担の請求書、請求ファイルに変えます。',
        side: hd('請求') + li('現在の改定の報酬表を使います。') +
          li('加算の要件を確認します：職員、研修、データ提出。') },
      { at: ['# 外部との連携', '- ケアプランデータ連携（2023年）', '- 国保連へ請求、LIFEへ質のデータ'],
        on: ['tab', 'rec', 'sch', 'bil', 'cpl', 'lif', 'fed'], w: keys('xw', 7),
        say: '全国とつながる3つの連携：ケアマネジャーとの<b>ケアプランデータ連携</b>、<b>国保連</b>への請求、<b>LIFE</b>への質のデータ。',
        side: hd('構成の例') + li('<b>ケアプランデータ連携</b>（2023年から）：FAXではなくファイルで計画と実績をやり取り。') +
          li('<b>国保連</b>：毎月の請求を電子で送る。') + li('<b>LIFE</b>：質のフィードバックのための評価データ。') },
      { at: ['1回の記録を計画、請求、質に使い回す'], on: ['tab', 'rec', 'sch', 'bil', 'cpl', 'lif', 'fed'], w: keys('xw', 7),
        say: '1つの記録がすべてに流れます。<b>請求</b>へ、<b>国保連への請求</b>へ、<b>LIFE</b>へ、そして実績としてケアマネジャーへ。',
        side: hd('1回だけ記録') + li('同じ訪問を3回入力することが、誤りと残業の原因です。') +
          li('返戻の多くは、計画と合わない記録から始まります。'),
        fx: function (a) { a.send($('tab'), $('rec'), '▪'); a.later(500, function () { a.send($('rec'), $('bil'), '▪'); }); a.later(1000, function () { a.send($('bil'), $('fed'), 'claim'); }); a.later(1000, function () { a.send($('rec'), $('lif'), 'LIFE'); }); } },
      { at: ['# ひだまりケアのKPI（架空）', '- 稼働率：利用日数 ÷ 定員日数'], on: ['k0'].concat(rows('o', 2)),
        say: f('<b>稼働率</b>：デイサービスの定員は{0}人で{1}日。利用は{2}人日 = <b>{3}%</b>。', KP_CAP, KP_DAYS, KP_USED, KP_OCC),
        side: hd('稼働率') + li('固定費（職員、建物、バス）は変わらないので、空席はそのまま収入の損失です。') +
          li('当日キャンセルがよくある漏れです。') },
      { at: ['- 離職率：離職者 ÷ 平均職員数'], on: ['k0', 'k1'],
        say: f('<b>離職率</b>：今年は職員{1}人中{0}人が辞めました = <b>{2}%</b>。1人辞めるごとに採用、研修、シフトの穴が生まれます。', KP_LEAVE, KP_STAFF, KP_TURN),
        side: hd('離職率') + li('1年目の離職に注意。よくある弱点です。') +
          li('離職は残業、夜勤、書類の負担と関係します。') },
      { at: ['- 返戻率：返戻 ÷ 請求', '- ヘルパー1人1日あたりの訪問数'], on: ['k0', 'k1', 'k2', 'k3'],
        say: f('<b>返戻</b>：{1}件中{0}件 = {2}%。<b>ヘルパー1人1日あたりの訪問</b>：{3}件。移動時間が制約です。', KP_RET, KP_CLAIMS, KP_RRATE, KP_VPH),
        side: hd('2つのプロセスKPI') + li('返戻は記録、計画、請求の間のデータ品質を示します。') +
          li('訪問数はケアを急ぐのではなく、ルートの改善で増やします。') },
      { at: ['# まとめ'], on: ['tab', 'rec', 'sch', 'bil', 'cpl', 'lif', 'fed'], w: keys('xw', 7), moral: true,
        say: '介護事業者は<b>記録、スケジュール、請求</b>で動いています。1回記録すれば、同じデータが収益、質、KPIを動かします。',
        side: hd('覚えておくこと') + li('記録 → 請求 → 国保連。') + li('データ連携で計画を受け取り、実績を返す。') +
          li('KPI：稼働率、離職率、返戻、ヘルパーの訪問数。') }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'ec-care-plan': {
      facts: [['ケアマネジャー（介護支援専門員）', '都道府県が認定。ケアプランを作り、管理する'],
        ['ケアプラン（居宅サービス計画）', '目標と週のサービス表'],
        ['サービス担当者会議', '利用者、家族、事業者が計画に合意'],
        ['サービス利用票（提供票）', '各事業者が提供する内容の月ごとの一覧'],
        ['給付管理票', '各事業者が請求できる単位。国保連へ送る']],
      pitfalls: ['上限ぎりぎりまで計画する。訪問が1回増えると利用者の全額負担になります。',
        '計画とサービス利用票を直さずに訪問を変える。請求が一致しなくなります。',
        '目標を結果（「安全に入浴する」）でなくサービス（「デイサービス週3回」）で書く。'],
      uses: ['ケアマネジャーが入院後に計画を組み直す。',
        '事業者が翌月のルートを作る前にサービス利用票を確認する。',
        'ソフトウェアチームがケアプランデータ連携用に毎月の利用票を出力する機能を作る。'],
      interview: [{ q: 'ケアマネジャーは毎月何をしますか？', a: '利用者を訪問して計画をモニタリングし、必要なら更新して、事業者にサービス利用票を、国保連に給付管理票を送ります。' },
        { q: '月の上限に余裕を残すのはなぜですか？', a: '転倒や病気で訪問が増えても上限内に収まり、利用者の全額負担にならないようにするためです。' }]
    },
    'ec-claims': {
      facts: [['介護報酬', '単位での全国共通の価格。原則3年ごとに改定'],
        ['加算 / 減算', '要件を満たすと単位が増え、満たさないと減る'],
        ['地域区分', '地域とサービスにより1単位¥10.00〜¥11.40'],
        ['国保連', '都道府県の国民健康保険団体連合会。請求を審査して支払う'],
        ['返戻', '修正して再請求するために戻された請求。支払いが遅れる']],
      pitfalls: ['単位 × 地域の価格のあと、円の金額を切り捨てることを忘れる。',
        '要件を証明する記録なしに加算を請求する。監査後に返還を求められることがあります。',
        'サービスから支払いまでの2か月を資金計画に入れない。'],
      uses: ['経理チームが前月の単位から入金を予測する。',
        'ソフトウェア会社が新しい改定での最初の請求までに報酬表を更新する。',
        '運営責任者が毎月すべての返戻を原因別に確認する。'],
      interview: [{ q: '介護事業者の月の収益はどう計算しますか？', a: '単位（基本 + 加算 − 減算）を合計し、地域の1単位の価格をかけて切り捨てます。利用者が自己負担分を払い、残りを請求します。' },
        { q: '在宅サービスの請求が返戻されるのはなぜですか？', a: '多くはケアマネジャーの給付管理票と一致しないためです。訪問の回数、サービスの種類、区分、事業者の違いです。' }]
    },
    'ec-systems': {
      facts: [['介護記録システム', 'サービス、バイタル、メモを記録。請求の証拠'],
        ['スケジュール', 'ケアプランから作るシフトと訪問ルート'],
        ['請求ソフト', '記録を単位、自己負担の請求書、請求ファイルに変える'],
        ['ケアプランデータ連携', '計画と実績をデータでやり取りする全国のシステム（2023年から）'],
        ['LIFE', '全国の質のデータベース。事業者がデータを出し、フィードバックを受ける']],
      pitfalls: ['データを共有しない別々のツールを買う。職員が訪問を二重に入力することになります。',
        'ケアの質と移動の安全を確かめずに、ヘルパーの訪問数を測る。',
        '稼働率を、ある日は登録定員、別の日は配置できる定員で計算する。'],
      uses: ['事業者が記録、スケジュール、請求をまとめた介護ソフトを1つ選ぶ。',
        '管理者が毎月1枚のKPIシートを確認する。',
        'ケアマネジャーがFAXではなくデータ連携で実績を受け取る。'],
      interview: [{ q: '訪問介護事業者の主なシステムを描いてください。', a: '記録用のスマホ、介護記録システム、シフトとルートのスケジュール、国保連に請求を送る請求ソフト、そしてケアプランデータ連携とLIFEとの連携です。' },
        { q: 'デイサービスのダッシュボードにどのKPIを載せますか？', a: '稼働率（利用 ÷ 定員日数）、キャンセル、離職率、返戻率、転倒などの質の指標です。' }]
    }
  });
})();
