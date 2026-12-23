/* Product Management track — Foundations lessons (level 'core'):
 * what a product manager does, product discovery, user interviews.
 * Stage is 800 x 450 px; the right-hand panel is a NOTES panel (lang: 'notes'). Each step highlights the
 * note line(s) it illustrates, looked up by text with `at` (it throws if a line is missing, so notes and
 * steps cannot drift apart). People are simple schematic SVG figures. One fictional product runs through
 * the track: SlotWise, a booking app for small clinics and salons.
 * Every number on stage comes from fixed data below, with a check that throws if it drifts.
 * Every step sets its end state directly (a.later runs immediately while fast-forwarding),
 * so a deep link lands on the same picture as live playback. CSS: core.css (prm-a-*). */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;

  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var range = function (n) { var r = []; for (var k = 0; k < n; k++) r.push(k); return r; };
  var ids = function (pre, n) { return range(n).map(function (k) { return pre + k; }).join(' '); };
  var sum = function (arr) { return arr.reduce(function (s, v) { return s + v; }, 0); };
  var check = function (ok, nm) { if (!ok) throw new Error(nm + ': data drifted'); };
  var finder = function (lines, nm) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = -1;
        for (var j = 0; j < lines.length; j++) if (lines[j].indexOf(arguments[k]) !== -1) { hit = j; break; }
        if (hit < 0) throw new Error(nm + ': note line not found');
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };
  /* show exactly one item out of a group (or none) */
  var only = function (a, group, id) { a.hide(group); if (id) a.show(id); };

  /* ---- a person: head, body, eyes, three mouths (ok / happy / sad) ---- */
  var FIG = '<svg class="prm-a-svg" viewBox="0 0 64 64" aria-hidden="true">' +
    '<path class="prm-a-bd" d="M10 64 C10 45 18 38 32 38 C46 38 54 45 54 64 Z"/>' +
    '<circle class="prm-a-hd" cx="32" cy="20" r="14"/>' +
    '<circle class="prm-a-eye" cx="27" cy="18.5" r="1.8"/><circle class="prm-a-eye" cx="37" cy="18.5" r="1.8"/>' +
    '<path class="prm-a-mo prm-a-mo-ok" d="M27 26.5 L37 26.5"/>' +
    '<path class="prm-a-mo prm-a-mo-hap" d="M26 25 Q32 31 38 25"/>' +
    '<path class="prm-a-mo prm-a-mo-sad" d="M26 29 Q32 23.5 38 29"/></svg>';
  var fig = function (id, x, y, nm, role, cls) {
    return I(id, x, y, FIG + '<b>' + nm + '</b><small>' + (role || '') + '</small>', { w: 60, cls: 'prm-a-fig ' + (cls || 'gray') });
  };
  var mood = function (a, id, m) { a.rm(id, 'prm-a-hap prm-a-sad'); if (m) a.add(id, 'prm-a-' + m); };
  /* speech bubble; tail: bl / br / bc */
  var bub = function (id, x, y, w, tail, cls) { return I(id, x, y, '', { w: w, cls: 'prm-a-bub prm-a-' + tail + ' ' + (cls || 'gray') + ' hidden' }); };
  var talk = function (a, id, who, html) { a.text(id, '<i class="prm-a-btag">' + who + '</i>' + html); a.show(id); a.flash(id); };
  /* horizontal bar row: label | track | value */
  var bar = function (id, label, cls) {
    return '<div class="prm-a-bar ' + cls + '" id="' + id + '"><span>' + label + '</span><div class="prm-a-bt"><i class="prm-a-bf" id="' + id + '-f"></i></div><b id="' + id + '-v">–</b></div>';
  };
  var fill = function (a, id, pct, val) { a.css(id + '-f', 'width', pct + '%'); a.text(id + '-v', val); };

  var S = [];

  /* ======================= 1. What a Product Manager Does ======================= */
  var prCode = [
    '# プロダクトマネージャーの仕事',
    '- チームが「正しいもの」を作れるよう助ける',
    '- ユーザー・ビジネス・技術が交わる場所で働く',
    '',
    '# プロダクトの 4 大リスク',
    '- 価値：選んでもらえるか？',
    '- ユーザビリティ：使い方がわかるか？',
    '- 実現可能性：作れるか？',
    '- 事業実現性：ビジネスとして成り立つか？',
    '',
    '# プロダクトトリオ',
    '- PM、デザイナー、テックリードが一緒に決める',
    '- PM は WHY と WHAT を担い、チームが HOW を担う',
    '',
    '# 要望ではなく課題から始める',
    '- 問う：どんな課題か？誰の課題か？なぜそう言えるか？',
    '',
    '# アウトプットではなくアウトカムを測る',
    '- アウトプット：リリースした機能',
    '- アウトカム：ユーザーの行動の変化',
    '',
    '# PM ではないもの',
    '- チームの上司ではない：影響力でリードする',
    '- プロジェクトマネージャーではない（納期・予算）',
    '- あらゆる要望の御用聞きではない',
    '',
    '# 典型的な 1 週間（例）',
    '- 顧客、チーム、ステークホルダー、',
    '  データと戦略'
  ];
  var prAt = finder(prCode, 'product-role');
  /* four risks: [letter, name, question, owner, tone] */
  var PR_RISK = [
    ['V', '価値', 'クリニックに選ばれるか？', 'Noor · PM', 'purple'],
    ['U', 'ユーザビリティ', 'スタッフが使いこなせるか？', 'Lena · デザイン', 'green'],
    ['F', '実現可能性', '作れるか？', 'Kai · 技術', 'blue'],
    ['B', '事業実現性', 'SlotWise の事業として成り立つか？', 'Noor · PM', 'amber']
  ];
  /* outputs vs outcomes: two half-years */
  var PR_HALF = [
    { lab: '1〜6 月', shipped: 12, from: 18, to: 18, t: 'red' },
    { lab: '7〜12 月', shipped: 4, from: 18, to: 13, t: 'green' }
  ];
  check(PR_HALF[0].shipped === 3 * PR_HALF[1].shipped && PR_HALF[0].to === PR_HALF[0].from && PR_HALF[1].from - PR_HALF[1].to === 5, 'product-role halves');
  /* a typical week: [label, hours, tone] */
  var PR_WEEK = [['顧客とディスカバリー', 12, 'purple'], ['チームとデリバリー', 10, 'blue'], ['ステークホルダー', 8, 'amber'], ['データと成果', 6, 'green'], ['戦略', 4, 'gray']];
  var PR_HOURS = sum(PR_WEEK.map(function (w) { return w[1]; }));
  check(PR_HOURS === 40, 'product-role week');
  var prPct = function (h) { return Math.round(h / PR_HOURS * 100); };
  check(sum(PR_WEEK.map(function (w) { return prPct(w[1]); })) === 100, 'product-role week pct');

  var PR_VENN = 'prm-a-pr-v0 prm-a-pr-v1 prm-a-pr-v2 prm-a-pr-ctr prm-a-pr-noor prm-a-pr-b0';
  var PR_TRIO = 'prm-a-pr-t0 prm-a-pr-t1 prm-a-pr-t2 prm-a-pr-r0 prm-a-pr-r1 prm-a-pr-r2 prm-a-pr-tl prm-a-pr-hw';
  var PR_REQ = 'prm-a-pr-sam prm-a-pr-noor2 prm-a-pr-b1 prm-a-pr-b2';
  var PR_LEFT = PR_VENN + ' ' + PR_TRIO + ' ' + PR_REQ + ' prm-a-pr-out';
  var PR_RIGHT = 'prm-a-pr-risk prm-a-pr-req prm-a-pr-oc prm-a-pr-not prm-a-pr-week';
  var prLeft = function (a, grp) { a.hide(PR_LEFT); if (grp) a.show(grp); };
  var prOwners = function (a, on) { PR_RISK.forEach(function (r, k) { a.text('prm-a-pr-ow' + k, on ? r[3] : ''); }); };
  var prRiskOn = function (a, k) { a.rm(ids('prm-a-pr-rk', 4), 'prm-a-on'); if (k >= 0) a.add('prm-a-pr-rk' + k, 'prm-a-on'); };
  var prWeek = function (a, on) { PR_WEEK.forEach(function (w, k) { a.css('prm-a-pr-w' + k, 'width', on ? prPct(w[1]) + '%' : '0'); }); };

  S.push({
    level: 'core', id: 'product-role', title: 'プロダクトマネージャーの仕事', pillar: '役割', file: 'product-role.md',
    tag: 'プロダクトマネージャーは、チームが<b>正しい</b>もの（価値があり、使いやすく、実現可能で、事業として成り立つもの）を作れるよう助け、何が変わったかを測ります。',
    code: prCode.join('\n'),
    html:
      /* Venn: users / technology / business */
      I('prm-a-pr-v0', 60, 50, '<span style="left:30px;top:52px">ユーザー</span>', { w: 180, h: 180, cls: 'prm-a-ring green hidden' }) +
      I('prm-a-pr-v1', 190, 50, '<span style="left:84px;top:56px">技術</span>', { w: 180, h: 180, cls: 'prm-a-ring blue hidden' }) +
      I('prm-a-pr-v2', 125, 160, '<span style="left:58px;top:128px">ビジネス</span>', { w: 180, h: 180, cls: 'prm-a-ring amber hidden' }) +
      I('prm-a-pr-ctr', 173, 166, 'プロダクト', { w: 84, cls: 'prm-a-ctr hidden' }) +
      fig('prm-a-pr-noor', 404, 250, 'Noor', 'PM · SlotWise', 'purple hidden') +
      bub('prm-a-pr-b0', 352, 150, 130, 'bc', 'purple') +
      /* product trio */
      I('prm-a-pr-tl', 20, 90, 'プロダクトトリオは<b>一緒に</b>決める', { w: 450, cls: 'label hidden' }) +
      [['Noor', 'プロダクトマネージャー', 'purple', '価値 · 事業実現性', 'PM'], ['Lena', 'デザイナー', 'green', 'ユーザビリティ', 'デザイン'], ['Kai', 'テックリード', 'blue', '技術的実現性', '技術']].map(function (p, k) {
        return I('prm-a-pr-r' + k, 13 + k * 155, 150, '<small>' + p[4] + '</small><span>' + p[3] + '</span>', { w: 134, h: 50, cls: 'prm-a-box ' + p[2] + ' hidden' }) +
          fig('prm-a-pr-t' + k, 50 + k * 155, 226, p[0], p[1], p[2] + ' hidden');
      }).join('') +
      I('prm-a-pr-hw', 20, 334, '<b>PM</b>：なぜと何を  ·  <b>チーム全員</b>：どのように', { w: 450, cls: 'prm-a-tag purple hidden' }) +
      /* request → problem */
      fig('prm-a-pr-sam', 70, 250, 'Sam', '営業', 'amber hidden') +
      fig('prm-a-pr-noor2', 360, 250, 'Noor', 'PM', 'purple hidden') +
      bub('prm-a-pr-b1', 20, 120, 210, 'bl', 'amber') +
      bub('prm-a-pr-b2', 250, 120, 220, 'br', 'purple') +
      /* outputs vs outcomes */
      I('prm-a-pr-out', 20, 50, '<div class="hd">SlotWise の 2 つの半期</div><div class="prm-a-two">' +
        PR_HALF.map(function (h, k) {
          return '<div class="prm-a-half ' + h.t + '"><div class="prm-a-sub">' + h.lab + '</div>' +
            '<div class="prm-a-big blue"><b>' + h.shipped + '</b><small>リリースした機能<br>（アウトプット）</small></div>' +
            '<div class="prm-a-ships">' + range(h.shipped).map(function () { return '<i></i>'; }).join('') + '</div>' +
            '<div class="prm-a-big ' + h.t + ' prm-a-oc hidden" id="prm-a-pr-o' + k + '"><b>' + h.from + '→' + h.to + '%</b><small>無断キャンセル率<br>（アウトカム）</small></div></div>';
        }).join('') + '</div>', { w: 450, cls: 'card gray hidden' }) +
      /* right-hand cards */
      I('prm-a-pr-risk', 490, 46, '<div class="hd">プロダクトの 4 大リスク</div>' +
        PR_RISK.map(function (r, k) {
          return '<div class="prm-a-risk ' + r[4] + '" id="prm-a-pr-rk' + k + '"><i>' + r[0] + '</i><span>' + r[1] + '<small>' + r[2] + '</small></span><em id="prm-a-pr-ow' + k + '"></em></div>';
        }).join('') + '<div class="prm-a-note">どれか 1 つでも機能を失敗させかねません。</div>', { w: 290, cls: 'card purple hidden' }) +
      I('prm-a-pr-req', 490, 46, '<div class="hd">要望から課題へ</div>' +
        '<div class="prm-a-kv"><i>要望</i><b>カレンダーのエクスポートボタン</b></div>' +
        '<div class="prm-a-kv"><i>誰が</i><b>受付スタッフ</b></div>' +
        '<div class="prm-a-kv purple prm-a-on"><i>課題</i><b>翌日の予約リストを手で書き写している</b></div>' +
        '<div class="prm-a-kv"><i>コスト</i><b>1 日約 40 分</b></div>' +
        '<div class="prm-a-kv"><i>根拠</i><b>電話した 8 院中 6 院</b></div>' +
        '<div class="prm-a-note">これで答えが複数見えてきます：エクスポート、印刷できる日次シート、タブレット表示…</div>', { w: 290, cls: 'card amber hidden' }) +
      I('prm-a-pr-oc', 490, 46, '<div class="hd">アウトプット → アウトカム → インパクト</div>' +
        '<div class="prm-a-step blue"><i>1</i><span><b>アウトプット</b>：ワンタップ予約変更をリリース</span></div>' +
        '<div class="prm-a-step green"><i>2</i><span><b>アウトカム</b>：患者が来院をすっぽかさず、日時を変更する</span></div>' +
        '<div class="prm-a-step amber"><i>3</i><span><b>インパクト</b>：クリニックの有料来院が増える</span></div>' +
        '<div class="prm-a-note">リリースはスタートにすぎません。目標は人の行動が変わることです。</div>', { w: 290, cls: 'card green hidden' }) +
      I('prm-a-pr-not', 490, 46, '<div class="hd">PM ではないもの…</div>' +
        '<div class="prm-a-qc red"><i>✗</i><span>チームの上司（メンバーはそれぞれの上長に報告する）</span></div>' +
        '<div class="prm-a-qc red"><i>✗</i><span>プロジェクトマネージャー（納期・予算）</span></div>' +
        '<div class="prm-a-qc red"><i>✗</i><span>あらゆる要望の御用聞き</span></div>' +
        '<div class="prm-a-qc green"><i>✓</i><span>影響力でリードする：根拠、明確な目標、信頼</span></div>', { w: 290, cls: 'card gray hidden' }) +
      I('prm-a-pr-week', 490, 46, '<div class="hd">Noor の 1 週間 · ' + PR_HOURS + ' h</div>' +
        '<div class="prm-a-stack">' + PR_WEEK.map(function (w, k) { return '<i class="' + w[2] + '" id="prm-a-pr-w' + k + '">' + prPct(w[1]) + '%</i>'; }).join('') + '</div>' +
        '<div class="prm-a-leg">' + PR_WEEK.map(function (w) { return '<span class="' + w[2] + '">' + w[0] + ' · ' + w[1] + ' h</span>'; }).join('') + '</div>' +
        '<div class="prm-a-note">あくまで一例です。会社や段階によって変わりますが、顧客には毎週しっかり時間を割きます。</div>', { w: 290, cls: 'card blue hidden' }) +
      moral('prm-a-pr-moral', '解く価値のある課題を見つけ、チームがそれをうまく解けるよう助ける'),
    steps: [
      { line: prAt('# プロダクトマネージャーの', '- チームが「正しいもの」'), say: 'SlotWise のプロダクトマネージャー、<b>Noor</b> です。SlotWise は小規模クリニック向けの予約アプリです。Noor の仕事は、チームが<b>正しい</b>ものを作れるよう助けることです。', run: function (a) {
        prLeft(a, PR_VENN); a.hide('prm-a-pr-v0 prm-a-pr-v1 prm-a-pr-v2 prm-a-pr-ctr'); only(a, PR_RIGHT, null);
        talk(a, 'prm-a-pr-b0', 'Noor', 'エンジニアは正しく作る。私はチームが正しいものを作れるよう助ける。');
      }, wait: 3200 },
      { line: prAt('- ユーザー・ビジネス・技術'), say: 'PM は<b>ユーザー</b>、<b>ビジネス</b>、<b>技術</b>が重なる場所で働き、その 3 つを同時に視野に入れておきます。', run: function (a) {
        prLeft(a, PR_VENN); a.hide('prm-a-pr-v1 prm-a-pr-v2 prm-a-pr-ctr'); only(a, PR_RIGHT, null);
        talk(a, 'prm-a-pr-b0', 'Noor', 'エンジニアは正しく作る。私はチームが正しいものを作れるよう助ける。');
        a.later(400, function () { a.show('prm-a-pr-v1'); });
        a.later(800, function () { a.show('prm-a-pr-v2'); });
        a.later(1300, function () { a.show('prm-a-pr-ctr'); a.flash('prm-a-pr-ctr'); });
      }, wait: 3400 },
      { line: prAt('# プロダクトの 4 大', '- 価値：', '- ユーザビリティ：', '- 実現可能性：', '- 事業実現性：'), say: 'どのアイデアにも<b>4 つのリスク</b>があります：欲しいと思われるか、使えるか、作れるか、ビジネスとして成り立つか。', run: function (a) {
        prLeft(a, PR_VENN); only(a, PR_RIGHT, 'prm-a-pr-risk'); prOwners(a, false); prRiskOn(a, -1);
        PR_RISK.forEach(function (_, k) { a.later(k * 300, function () { prRiskOn(a, k); }); });
      }, wait: 3600 },
      { line: prAt('# プロダクトトリオ', '- PM、デザイナー'), say: '<b>プロダクトトリオ</b>がこのリスクを分担します：Noor が価値と事業実現性、Lena（デザイン）がユーザビリティ、Kai（テックリード）が実現可能性を担います。', run: function (a) {
        prLeft(a, PR_TRIO); a.rm('prm-a-pr-r0', 'glow'); a.hide('prm-a-pr-hw'); only(a, PR_RIGHT, 'prm-a-pr-risk'); prRiskOn(a, -1); prOwners(a, true);
        a.flash('prm-a-pr-r0 prm-a-pr-r1 prm-a-pr-r2');
      }, wait: 3600 },
      { line: prAt('- PM は WHY'), say: 'Noor は<b>なぜ</b>と<b>何を</b>（課題と目標）を担います。<b>どのように</b>はチーム全員のものです。完成したデザインを渡すことはしません。', run: function (a) {
        prLeft(a, PR_TRIO); a.rm('prm-a-pr-r0', 'glow'); only(a, PR_RIGHT, 'prm-a-pr-risk'); prRiskOn(a, -1); prOwners(a, true);
        a.flash('prm-a-pr-hw');
      }, wait: 3400 },
      { line: prAt('# 要望ではなく課題から', '- 問う：どんな課題か'), say: '営業がエクスポートボタンを求めています。Noor は<b>どんな課題</b>を解くのかを尋ねます：受付が翌日の予約を手で書き写していて、1 日約 40 分かかっています。', run: function (a) {
        prLeft(a, PR_REQ); a.hide('prm-a-pr-b2'); only(a, PR_RIGHT, null);
        talk(a, 'prm-a-pr-b1', 'Sam', 'クリニックからカレンダーのエクスポートボタンの要望がずっと来てるんです！');
        a.later(900, function () { talk(a, 'prm-a-pr-b2', 'Noor', 'それで解決する課題は何ですか？誰のための？どうしてそう言えますか？'); });
        a.later(1600, function () { only(a, PR_RIGHT, 'prm-a-pr-req'); });
      }, wait: 4000 },
      { line: prAt('# アウトプットではなくアウトカムを', '- アウトプット：', '- アウトカム：'), say: 'ある半期、チームは <b>' + PR_HALF[0].shipped + '</b> 個の機能をリリースしましたが、無断キャンセル率は ' + PR_HALF[0].to + '% のままでした。次の半期は ' + PR_HALF[1].shipped + ' 個の機能で、無断キャンセル率は <b>' + PR_HALF[1].to + '%</b> に。大事なのはアウトカムです。', run: function (a) {
        prLeft(a, 'prm-a-pr-out'); only(a, PR_RIGHT, 'prm-a-pr-oc'); a.hide('prm-a-pr-o0 prm-a-pr-o1');
        a.later(700, function () { a.show('prm-a-pr-o0'); });
        a.later(1300, function () { a.show('prm-a-pr-o1'); a.flash('prm-a-pr-o1'); });
      }, wait: 4000 },
      { line: prAt('# PM ではないもの', '- チームの上司ではない', '- プロジェクトマネージャーではない', '- あらゆる要望の御用聞き'), say: 'PM はチームの上司<b>ではなく</b>、プロジェクトマネージャーでも御用聞きでもありません。Noor は<b>影響力</b>でリードします：根拠、明確な目標、そして信頼です。', run: function (a) {
        prLeft(a, PR_TRIO); a.rm('prm-a-pr-r0', 'glow'); only(a, PR_RIGHT, 'prm-a-pr-not');
        a.later(300, function () { a.add('prm-a-pr-r0', 'glow'); });
      }, wait: 3600 },
      { line: prAt('# 典型的な 1 週間', '- 顧客、チーム', '  データと戦略'), say: '典型的な 1 週間：最も多くの時間を<b>顧客とディスカバリー</b>に使い、次にチーム、ステークホルダー、データ、戦略が続きます。', run: function (a) {
        prLeft(a, PR_TRIO); a.add('prm-a-pr-r0', 'glow'); only(a, PR_RIGHT, 'prm-a-pr-week'); prWeek(a, false);
        a.later(300, function () { prWeek(a, true); });
        a.later(1200, function () { a.show('prm-a-pr-moral'); });
      }, wait: 4000 }
    ]
  });

  /* ======================= 2. Product Discovery ======================= */
  var dsCode = [
    '# プロダクトディスカバリー',
    '- 作る前に「何を作るか」を学ぶ',
    '- 多くのアイデアは期待どおりにはいかない',
    '- 継続的に：毎週顧客と話す',
    '',
    '# オポチュニティ・ソリューション・ツリー（Teresa Torres）',
    '- ルート：動かしたいアウトカムを 1 つ',
    '- 機会：顧客のニーズと悩み',
    '- 解決策：1 つの機会につき複数',
    '- テスト：最もリスクの高い前提を確かめる',
    '',
    '# 機会を 1 つ選ぶ',
    '- 何人が感じているか？今は満たされているか？',
    '',
    '# 前提をマッピングする',
    '- 望ましさ · 使いやすさ · 実現可能性 · 事業実現性',
    '- 重要度が高く、根拠が最も少ないものをテストする',
    '',
    '# 小さくテストし、合格ラインを先に決める',
    '- 結果を見る前に「合格」の意味を決める',
    '- 誠実に：「近日公開」ページで説明する',
    '',
    '# ディスカバリーとデリバリーを並行して進める'
  ];
  var dsAt = finder(dsCode, 'discovery');
  /* last year: % of clinics using each of 10 shipped features */
  var DS_USE = [62, 48, 35, 9, 7, 6, 5, 4, 3, 2];
  var DS_LOW = DS_USE.filter(function (u) { return u < 10; }).length;
  check(DS_USE.length === 10 && DS_LOW === 7, 'discovery usage');
  /* tree: outcome, opportunities [text, heard in N of 8 interviews], solutions under the chosen one */
  var DS_INT = 8;
  var DS_OPP = [['患者が時間を忘れる', 5], ['予約変更が面倒なので、すっぽかす', 6], ['空いた枠を埋め直せない', 3]];
  var DS_PICK = 1;
  check(DS_OPP[DS_PICK][1] === Math.max.apply(null, DS_OPP.map(function (o) { return o[1]; })), 'discovery pick');
  var DS_SOL = ['ワンタップ予約変更リンク', '受付とのチャット', 'セルフサービスの患者ポータル'];
  /* assumptions for the one-tap link: [key, text, importance 0–1, evidence 0–1, tone] */
  var DS_AS = [
    ['A', '患者がテキストメッセージのリンクをタップする', 0.9, 0.2, 'red'],
    ['B', 'クリニックがセルフ予約変更を許可する', 0.8, 0.6, 'amber'],
    ['C', '空き枠をリアルタイムで読み取れる', 0.85, 0.9, 'blue'],
    ['D', '患者はメールよりテキストメッセージを好む', 0.3, 0.35, 'gray']
  ];
  var dsRisky = DS_AS.filter(function (s) { return s[2] >= 0.5 && s[3] < 0.5; });
  check(dsRisky.length === 1 && dsRisky[0][0] === 'A', 'discovery riskiest');
  /* fake-door test: texts sent, taps, pass line set in advance */
  var DS_TEST = { clinics: 5, sent: 400, taps: 52, pass: 10, days: 3, buildWeeks: 6 };
  var DS_RATE = DS_TEST.taps / DS_TEST.sent * 100;
  check(DS_RATE === 13 && DS_RATE >= DS_TEST.pass, 'discovery test');

  var dsOx = function (k) { return 20 + k * 166; };
  var DS_WIRES = 'prm-a-ds-w0 prm-a-ds-w1 prm-a-ds-w2 prm-a-ds-w3 prm-a-ds-w4 prm-a-ds-w5 prm-a-ds-w6';
  var DS_RIGHT = 'prm-a-ds-use prm-a-ds-dual prm-a-ds-pick prm-a-ds-map prm-a-ds-test';
  var DS_TREE = 'prm-a-ds-root ' + ids('prm-a-ds-o', 3) + ' ' + ids('prm-a-ds-s', 3) + ' prm-a-ds-t';
  var dsTree = function (a, n) {
    /* n: 0 nothing, 1 root, 2 + opportunities, 3 + solutions, 4 + test */
    a.hide(DS_TREE); a.rm(DS_WIRES, 'drawn');
    if (n >= 1) a.show('prm-a-ds-root');
    if (n >= 2) { a.show(ids('prm-a-ds-o', 3)); a.draw('prm-a-ds-w0 prm-a-ds-w1 prm-a-ds-w2'); }
    if (n >= 3) { a.show(ids('prm-a-ds-s', 3)); a.draw('prm-a-ds-w3 prm-a-ds-w4 prm-a-ds-w5'); }
    if (n >= 4) { a.show('prm-a-ds-t'); a.draw('prm-a-ds-w6'); }
  };
  var dsFocus = function (a, on) {
    a.rm(ids('prm-a-ds-o', 3), 'glow prm-a-x');
    if (on) range(3).forEach(function (k) { a.add('prm-a-ds-o' + k, k === DS_PICK ? 'glow' : 'prm-a-x'); });
  };
  var dsDots = function (a, on) {
    DS_AS.forEach(function (s, k) { if (on) a.show('prm-a-ds-d' + k); else a.hide('prm-a-ds-d' + k); });
    a.rm('prm-a-ds-d0', 'glow');
  };
  /* tree wire paths */
  var dsMid = function (k) { return dsOx(k) + 77; };
  var DS_PATHS = [
    'M 270 98 L ' + dsMid(0) + ' 136', 'M 270 98 L ' + dsMid(1) + ' 136', 'M 270 98 L ' + dsMid(2) + ' 136',
    'M ' + dsMid(1) + ' 190 L ' + dsMid(0) + ' 226', 'M ' + dsMid(1) + ' 190 L ' + dsMid(1) + ' 226', 'M ' + dsMid(1) + ' 190 L ' + dsMid(2) + ' 226',
    'M ' + dsMid(0) + ' 272 L ' + dsMid(0) + ' 310'
  ];

  S.push({
    level: 'core', id: 'discovery', title: 'プロダクトディスカバリー', pillar: 'ディスカバリー', file: 'discovery.md',
    tag: '作る前に<b>何を</b>作るかを学びます：アウトカム、その背後にある顧客のニーズ、複数の解決策、そして最もリスクの高い前提を確かめる小さなテストです。',
    code: dsCode.join('\n'),
    html: svg(DS_PATHS.map(function (d, k) { return wire('prm-a-ds-w' + k, d, { cls: 'prm-a-ln' + (k === 1 || k === 3 || k === 6 ? ' prm-a-hot' : ''), marker: 'none' }); }).join('')) +
      I('prm-a-ds-root', 150, 50, '<small>アウトカム</small><span>無断キャンセル率を 18% から 12% に下げる</span>', { w: 240, h: 48, cls: 'prm-a-box purple hidden' }) +
      DS_OPP.map(function (o, k) {
        return I('prm-a-ds-o' + k, dsOx(k), 136, '<small>ニーズ · 言及 ' + o[1] + '/' + DS_INT + '</small><span>' + o[0] + '</span>', { w: 154, h: 54, cls: 'prm-a-box amber hidden' });
      }).join('') +
      DS_SOL.map(function (s, k) {
        return I('prm-a-ds-s' + k, dsOx(k), 226, '<small>解決策</small><span>' + s + '</span>', { w: 154, h: 46, cls: 'prm-a-box blue hidden' });
      }).join('') +
      I('prm-a-ds-t', dsOx(0), 310, '<small>テスト · 前提 A</small><span>リマインダーのテキストに「近日公開」リンク</span>', { w: 220, h: 50, cls: 'prm-a-box green hidden' }) +
      /* right cards */
      I('prm-a-ds-use', 140, 60, '<div class="hd">昨年 · リリースした機能 10 個</div>' +
        '<div class="prm-a-sub">各機能を使っているクリニックの割合（%）</div>' +
        '<div class="prm-a-vb">' + DS_USE.map(function (u, k) {
          return '<i class="' + (u < 10 ? 'red' : 'green') + '" id="prm-a-ds-u' + k + '" style="height:0"><b>' + u + '</b></i>';
        }).join('') + '</div>' +
        '<div class="prm-a-calc red"><b>' + DS_LOW + ' / ' + DS_USE.length + '</b> 個は利用クリニックが 10% 未満</div>', { w: 380, cls: 'card red hidden' }) +
      I('prm-a-ds-dual', 520, 46, '<div class="hd">毎週、2 つのトラックで</div>' +
        '<div class="prm-a-kv purple prm-a-on"><i>ディスカバリー</i><b>作る価値はあるか？</b></div>' +
        '<div class="prm-a-kv blue prm-a-on"><i>デリバリー</i><b>うまく作る</b></div>' +
        '<div class="prm-a-note">Noor、Lena、Kai は毎週少なくとも 1 院のクリニックと話します。年に 1 度の大規模調査ではありません。</div>', { w: 260, cls: 'card purple hidden' }) +
      I('prm-a-ds-pick', 520, 46, '<div class="hd">どの機会から始めるか？</div>' +
        '<div class="prm-a-kv"><i>言及された数</i><b>' + DS_OPP[DS_PICK][1] + ' / ' + DS_INT + ' 件のインタビュー</b></div>' +
        '<div class="prm-a-kv"><i>今は満たされているか？</i><b>いいえ。電話だけ</b></div>' +
        '<div class="prm-a-kv"><i>アウトカムを動かすか？</i><b>はい、直接</b></div>' +
        '<div class="prm-a-note">「時間を忘れる」も本当の課題ですが、メールのリマインダーはすでにあります。後で見直します。</div>', { w: 260, cls: 'card amber hidden' }) +
      I('prm-a-ds-map', 520, 46, '<div class="hd">前提マップ · ワンタップリンク</div>' +
        '<div class="prm-a-map"><div class="prm-a-q"><span class="prm-a-ql">まずテスト</span></div>' +
        DS_AS.map(function (s, k) {
          return '<i class="prm-a-dot ' + s[4] + ' hidden" id="prm-a-ds-d' + k + '" style="left:' + Math.round((1 - s[3]) * 100) + '%;top:' + Math.round((1 - s[2]) * 100) + '%">' + s[0] + '</i>';
        }).join('') +
        '<span class="prm-a-ax" style="left:-18px;top:-12px">重要 ↑</span><span class="prm-a-ax" style="right:0;bottom:-14px">根拠が少ない →</span></div>' +
        '<div style="margin-top:18px">' + DS_AS.map(function (s) { return '<div class="prm-a-al ' + s[4] + '"><i>' + s[0] + '</i>' + s[1] + '</div>'; }).join('') + '</div>',
        { w: 260, cls: 'card blue hidden' }) +
      I('prm-a-ds-test', 520, 46, '<div class="hd">フェイクドアテスト · ' + DS_TEST.days + ' 日間</div>' +
        '<div class="prm-a-kv"><i>合格ライン（先に設定）</i><b>' + DS_TEST.pass + '% がタップ</b></div>' +
        '<div class="prm-a-kv"><i>送信したテキスト · ' + DS_TEST.clinics + ' クリニック</i><b>' + DS_TEST.sent + '</b></div>' +
        '<div class="prm-a-kv"><i>タップ数</i><b>' + DS_TEST.taps + '</b></div>' +
        '<div class="prm-a-kv green prm-a-on hidden" id="prm-a-ds-res"><i>' + DS_TEST.taps + ' ÷ ' + DS_TEST.sent + '</i><b>' + DS_RATE + '% · 合格</b></div>' +
        '<div class="prm-a-note">ページでは機能が準備中であることを伝え、電話での対応を案内します。 ' + DS_TEST.days + ' 日で学べます。作れば ' + DS_TEST.buildWeeks + ' 週間かかるところです。</div>', { w: 260, cls: 'card green hidden' }) +
      moral('prm-a-ds-moral', 'すでにわかっているものをデリバリーしながら、作る価値のあるものをディスカバリーする'),
    steps: [
      { line: dsAt('# プロダクトディスカバリー', '- 多くのアイデアは'), say: '昨年、SlotWise は 10 個の機能をリリースしました。そのうち <b>' + DS_LOW + '</b> 個は、使っているクリニックが 10% 未満です。問題は作ることではなく、選ぶことでした。', run: function (a) {
        dsTree(a, 0); dsFocus(a, false); only(a, DS_RIGHT, 'prm-a-ds-use');
        DS_USE.forEach(function (u, k) { a.css('prm-a-ds-u' + k, 'height', '0'); });
        a.later(300, function () { DS_USE.forEach(function (u, k) { a.css('prm-a-ds-u' + k, 'height', Math.max(4, u) + '%'); }); });
      }, wait: 3800 },
      { line: dsAt('- 作る前に「何を作るか」', '- 継続的に：'), say: '<b>ディスカバリー</b>とは、作る前に何を作るかを学ぶことです。これは継続的に行います：トリオはデリバリーと並行して<b>毎週</b>顧客と話します。', run: function (a) {
        dsTree(a, 0); dsFocus(a, false); only(a, DS_RIGHT, 'prm-a-ds-dual');
      }, wait: 3400 },
      { line: dsAt('# オポチュニティ・ソリューション', '- ルート：'), say: 'Teresa Torres の<b>オポチュニティ・ソリューション・ツリー</b>で整理します。ルートは 1 つの<b>アウトカム</b>：無断キャンセル率を 18% から 12% に下げることです。', run: function (a) {
        dsTree(a, 1); dsFocus(a, false); only(a, DS_RIGHT, null); a.flash('prm-a-ds-root');
      }, wait: 3400 },
      { line: dsAt('- 機会：顧客'), say: 'その下に<b>機会</b>を置きます。 ' + DS_INT + ' 件のインタビューで聞いた顧客のニーズや悩みです。機能ではなく、課題です。', run: function (a) {
        dsTree(a, 2); dsFocus(a, false); only(a, DS_RIGHT, null);
      }, wait: 3400 },
      { line: dsAt('# 機会を 1 つ選ぶ', '- 何人が感じているか？'), say: '<b>1 つ</b>を選びます：「予約変更が面倒なので、すっぽかす」は ' + DS_OPP[DS_PICK][1] + ' / ' + DS_INT + ' 件のインタビューで挙がり、今はこれを満たすものがありません。', run: function (a) {
        dsTree(a, 2); dsFocus(a, true); only(a, DS_RIGHT, 'prm-a-ds-pick');
      }, wait: 3600 },
      { line: dsAt('- 解決策：'), say: '次に、解決策を 1 つではなく<b>複数</b>出します。最初のアイデアに飛びつくより、選択肢を比べるほうがうまくいきます。', run: function (a) {
        dsTree(a, 3); dsFocus(a, true); only(a, DS_RIGHT, null); a.flash(ids('prm-a-ds-s', 3));
      }, wait: 3200 },
      { line: dsAt('# 前提をマッピングする', '- 望ましさ', '- 重要度が高く'), say: 'どの解決策も<b>前提</b>の上に成り立っています。重要度と根拠でマッピングしましょう。「患者がテキストのリンクをタップする」は重要なのに未検証です。<b>まずこれをテストします</b>。', run: function (a) {
        dsTree(a, 3); dsFocus(a, true); a.add('prm-a-ds-s0', 'glow'); only(a, DS_RIGHT, 'prm-a-ds-map'); dsDots(a, false);
        DS_AS.forEach(function (_, k) { a.later(k * 300, function () { a.show('prm-a-ds-d' + k); }); });
        a.later(1400, function () { a.add('prm-a-ds-d0', 'glow'); });
      }, wait: 4000 },
      { line: dsAt('- テスト：', '# 小さくテスト', '- 結果を見る前に', '- 誠実に'), say: '小さく誠実なテストです。「近日公開」リンクを入れたリマインダーテキストを ' + DS_TEST.sent + ' 通送ります。合格ライン ' + DS_TEST.pass + '% は先に決めておきました。結果は <b>' + DS_RATE + '%</b>.', run: function (a) {
        dsTree(a, 4); dsFocus(a, true); a.rm('prm-a-ds-s0', 'glow'); only(a, DS_RIGHT, 'prm-a-ds-test'); a.hide('prm-a-ds-res');
        a.later(1000, function () { a.show('prm-a-ds-res'); a.flash('prm-a-ds-res'); });
      }, wait: 4000 },
      { line: dsAt('# ディスカバリーとデリバリー'), say: '前提を 1 つ、 ' + DS_TEST.days + ' 日で確かめました。Kai のチームが検証済みのものを作る間に、次の前提をテストします：<b>ディスカバリーとデリバリーは並行して進みます</b>。', run: function (a) {
        dsTree(a, 4); dsFocus(a, true); a.rm('prm-a-ds-s0', 'glow'); only(a, DS_RIGHT, 'prm-a-ds-dual');
        a.later(700, function () { a.show('prm-a-ds-moral'); });
      }, wait: 4000 }
    ]
  });

  /* ======================= 3. User Interviews ======================= */
  var uiCode = [
    '# ユーザーインタビュー',
    '- 学ぶのは相手の生活についての事実で、',
    '  アイデアへの意見ではない',
    '',
    '# 良い質問（The Mom Test 流）',
    '- 未来ではなく過去について聞く',
    '  「最後に…したときのことを教えてください」',
    '- 売り込まない、誘導しない',
    '- 掘り下げる：「そのときどうしましたか？」「なぜ？」',
    '- コストを聞く：時間、お金、手間',
    '',
    '# シグナルとノイズ',
    '- シグナル：実際の体験談、回避策、コスト',
    '- ノイズ：お世辞、「〜すると思う」、要望リスト',
    '- 最強のシグナル：コミットメント（時間、お金）',
    '',
    '# 30 分の進行案',
    '- 導入 · 背景 · 体験談 · 次のステップ · まとめ',
    '- 2 人で：1 人が聞き、1 人が記録する',
    '- 録音・録画の前に許可を取る',
    '',
    '# 誰と話すか',
    '- セグメントごとに 5–6 人（離脱した人も含む）',
    '',
    '# 意味を読み取る',
    '- メモをテーマごとにまとめ、何人が言ったかを数える',
    '- 少数サンプル：割合ではなくパターン'
  ];
  var uiAt = finder(uiCode, 'user-interviews');
  /* cost of no-shows for Ama's clinic */
  var UI_COST = { slots: 3, price: 60 };
  var UI_WEEK = UI_COST.slots * UI_COST.price;
  check(UI_WEEK === 180, 'user-interviews cost');
  /* 30-minute plan: [label, minutes, tone] */
  var UI_PLAN = [['導入', 3, 'gray'], ['文脈', 5, 'blue'], ['「最後に」の体験談', 15, 'purple'], ['次のステップ', 4, 'green'], ['まとめ', 3, 'gray']];
  var UI_MIN = sum(UI_PLAN.map(function (p) { return p[1]; }));
  check(UI_MIN === 30, 'user-interviews plan');
  /* recruiting: 6 owners, 2 of whom left SlotWise */
  var UI_PEOPLE = [['Ama', 'クリニック', 0], ['Ravi', 'サロン', 0], ['Jo', '理学療法', 0], ['Mei', '歯科', 0], ['Tom', 'サロン', 1], ['Ines', 'クリニック', 1]];
  var UI_N = UI_PEOPLE.length;
  check(UI_N === 6 && UI_PEOPLE.filter(function (p) { return p[2]; }).length === 2, 'user-interviews people');
  /* themes: [text, how many of the 6 mentioned it, tone] */
  var UI_THEMES = [['患者が深夜にテキストでキャンセルする', 5, 'purple'], ['紙のキャンセル待ちリストを使っている', 4, 'blue'], ['電話をかけまくって空きを埋める', 4, 'blue'], ['チャットボットが欲しい', 1, 'gray']];
  check(UI_THEMES.every(function (t) { return t[1] <= UI_N; }) && UI_THEMES[0][1] === 5, 'user-interviews themes');
  /* signal vs noise notes: [text, 1 = signal, 0 = noise] */
  var UI_NOTES = [['先週火曜：空き枠 3 つ', 1], ['「ぜひ使いたい！」', 0], ['机の上に紙のキャンセル待ちリスト', 1], ['「お金を払ってもいい」', 0], ['損失 $' + UI_WEEK + ' / 週', 1], ['「チャットボットを追加して」', 0]];

  var UI_RIGHT = 'prm-a-ui-qs prm-a-ui-sort prm-a-ui-plan prm-a-ui-who prm-a-ui-syn';
  var uiQ = function (a, k, ok) { a.text('prm-a-ui-qi' + k, ok ? '✓' : '✗'); tone(a, 'prm-a-ui-q' + k, ok ? 'green' : 'red'); a.rm('prm-a-ui-q' + k, 'prm-a-x'); if (!ok) a.add('prm-a-ui-q' + k, 'prm-a-x'); };
  var uiQs = function (a, n) { range(4).forEach(function (k) { if (k < n) a.show('prm-a-ui-q' + k); else a.hide('prm-a-ui-q' + k); }); };
  var uiChat = function (a, nq, na) { talk(a, 'prm-a-ui-bn', 'Noor の質問', nq); talk(a, 'prm-a-ui-ba', 'Ama', na); };
  var uiSort = function (a, on) {
    UI_NOTES.forEach(function (n, k) {
      a.move('prm-a-ui-n' + k, on ? (n[1] ? 500 : 650) : 500 + (k % 2) * 150, on ? 110 + Math.floor(sum(UI_NOTES.slice(0, k).map(function (m) { return m[1] === n[1] ? 1 : 0; }))) * 46 : 110 + Math.floor(k / 2) * 46);
      tone(a, 'prm-a-ui-n' + k, on ? (n[1] ? 'green' : 'gray') : 'amber');
    });
  };
  var uiTheme = function (a, on) { UI_THEMES.forEach(function (t, k) { a.css('prm-a-ui-th' + k + '-f', 'width', on ? Math.round(t[1] / UI_N * 100) + '%' : '0'); a.text('prm-a-ui-th' + k + '-v', on ? t[1] + '/' + UI_N : '–'); }); };

  S.push({
    level: 'core', id: 'user-interviews', title: 'ユーザーインタビュー', pillar: 'ディスカバリー', file: 'user-interviews.md',
    tag: 'アイデアへの意見ではなく<b>実際の過去の行動</b>について聞き、シグナルを礼儀的なノイズから選り分けます。',
    code: uiCode.join('\n'),
    html:
      fig('prm-a-ui-noor', 70, 258, 'Noor', 'PM', 'purple') +
      fig('prm-a-ui-ama', 350, 258, 'Ama', 'クリニックのオーナー', 'green') +
      bub('prm-a-ui-bn', 20, 66, 220, 'bl', 'purple') +
      bub('prm-a-ui-ba', 252, 150, 220, 'bc', 'green') +
      I('prm-a-ui-flag', 250, 110, '', { cls: 'prm-a-tag red hidden' }) +
      /* question checklist */
      I('prm-a-ui-qs', 500, 46, '<div class="hd">質問チェック</div>' +
        ['ワンタップ予約変更を使いますか？', '最後に患者さんが来なかったときのことを教えてください。', '無断キャンセルは、あなたの 1 週間にどう影響していますか？', 'そのときどうしましたか？どれくらいのコストがかかりましたか？'].map(function (q, k) {
          return '<div class="prm-a-qc red hidden" id="prm-a-ui-q' + k + '"><i id="prm-a-ui-qi' + k + '">✗</i><span>' + q + '</span></div>';
        }).join('') +
        '<div class="prm-a-note" id="prm-a-ui-qn">&nbsp;</div>', { w: 280, cls: 'card purple hidden' }) +
      /* signal vs noise */
      I('prm-a-ui-sort', 490, 46, '<div class="prm-a-two"><b class="prm-a-colh green">シグナル</b><b class="prm-a-colh gray">ノイズ</b></div>', { w: 300, h: 270, cls: 'card gray hidden' }) +
      UI_NOTES.map(function (n, k) { return I('prm-a-ui-n' + k, 500 + (k % 2) * 150, 110 + Math.floor(k / 2) * 46, n[0], { w: 132, h: 38, cls: 'prm-a-sticky amber hidden' }); }).join('') +
      I('prm-a-ui-commit', 500, 262, '★ 来月の試験導入に合意', { w: 280, h: 40, cls: 'prm-a-sticky green hidden' }) +
      /* 30-minute plan */
      I('prm-a-ui-plan', 490, 46, '<div class="hd">A ' + UI_MIN + '分のインタビュー</div>' +
        '<div class="prm-a-tl">' + UI_PLAN.map(function (p, k) { return '<i class="' + p[2] + '" id="prm-a-ui-p' + k + '" style="width:' + (p[1] / UI_MIN * 100) + '%">' + p[1] + '</i>'; }).join('') + '</div>' +
        '<div class="prm-a-tll">' + UI_PLAN.map(function (p) { return '<span style="width:' + (p[1] / UI_MIN * 100) + '%">' + (p[1] >= 4 ? p[0] : '') + '</span>'; }).join('') + '</div>' +
        '<div class="prm-a-sub" style="margin-top:4px">分 · 導入とまとめは各 3 分</div>' +
        '<div class="prm-a-kv"><i>聞き手</i><b>Noor</b></div><div class="prm-a-kv"><i>記録係</i><b>Lena</b></div>' +
        '<div class="prm-a-kv"><i>録音・録画</i><b>同意がある場合のみ</b></div>', { w: 300, cls: 'card blue hidden' }) +
      I('prm-a-ui-who', 490, 46, '<div class="hd">話す相手 · ' + UI_N + ' 人のオーナー</div>' +
        '<div class="prm-a-chips">' + UI_PEOPLE.map(function (p) { return '<span class="chip ' + (p[2] ? 'red' : 'green') + '">' + p[0] + ' · ' + p[1] + '</span>'; }).join('') + '</div>' +
        '<div class="prm-a-note"><b>赤</b>：SlotWise を離れたオーナー 2 人。離れた人ほど多くを説明してくれることがよくあります。セグメントごとに 5–6 人で主なパターンが見えてきます。</div>', { w: 300, cls: 'card green hidden' }) +
      I('prm-a-ui-syn', 490, 46, '<div class="hd">テーマ · ' + UI_N + ' 件のインタビュー</div>' +
        UI_THEMES.map(function (t, k) { return bar('prm-a-ui-th' + k, t[0], t[2]); }).join('') +
        '<div class="prm-a-note">「83%」ではなく「6 人中 5 人」と言いましょう。サンプルが少ないからです。パターンを探し、それをテストします。</div>', { w: 300, cls: 'card purple hidden prm-a-widebar' }) +
      moral('prm-a-ui-moral', '未来ではなく「最後に」のことを聞き、コストに耳を傾ける'),
    steps: [
      { line: uiAt('# ユーザーインタビュー', '- 学ぶのは相手の生活', '  アイデアへの意見'), say: 'Noor は小さなクリニックを経営する Ama を訪ねます。目的は<b>Ama の 1 週間についての事実</b>を知ることで、Noor のアイデアへの意見を聞くことではありません。', run: function (a) {
        a.hide('prm-a-ui-bn prm-a-ui-ba prm-a-ui-flag'); only(a, UI_RIGHT, null); uiSort(a, false); a.hide(ids('prm-a-ui-n', 6) + ' prm-a-ui-commit');
        mood(a, 'prm-a-ui-ama', null); a.show('prm-a-ui-noor prm-a-ui-ama'); a.flash('prm-a-ui-noor prm-a-ui-ama');
      }, wait: 3000 },
      { line: uiAt('# 良い質問'), say: 'Noor は「ワンタップ予約変更を<b>使いますか</b>？」と切り出します。Ama は「ええ、ぜひ！」と答えます。親切な答えですが、何も予測できません。', run: function (a) {
        only(a, UI_RIGHT, 'prm-a-ui-qs'); uiQs(a, 1); uiQ(a, 0, false); mood(a, 'prm-a-ui-ama', 'hap');
        a.text('prm-a-ui-qn', '未来の「使いますか」には、礼儀的なイエスが返ってくる。');
        uiChat(a, 'ワンタップ予約変更を使いますか？', 'ええ、ぜひ使いたいです！');
        a.later(900, function () { a.text('prm-a-ui-flag', 'お世辞 ≠ 根拠'); a.show('prm-a-ui-flag'); a.flash('prm-a-ui-flag', 'shake'); });
      }, wait: 3800 },
      { line: uiAt('- 未来ではなく過去', '  「最後に'), say: 'より良いのは<b>過去</b>について聞くことです。「最後に患者さんが来なかったときのことを教えてください。」すると Ama は実際の出来事を話してくれます。', run: function (a) {
        a.hide('prm-a-ui-flag'); only(a, UI_RIGHT, 'prm-a-ui-qs'); uiQs(a, 2); uiQ(a, 0, false); uiQ(a, 1, true); mood(a, 'prm-a-ui-ama', null);
        a.text('prm-a-ui-qn', '過去の具体的な体験談は事実。');
        uiChat(a, '最後に患者さんが来なかったときのことを教えてください。', '火曜日です。Lee さんが夜 10 時にテキストを送ってきて、私が見たのは朝 8 時でした。');
      }, wait: 3800 },
      { line: uiAt('- 売り込まない'), say: '<b>売り込んだり</b>誘導したりしてはいけません。「無断キャンセルって嫌ですよね？」はイエスを求めています。「無断キャンセルは、あなたの 1 週間にどう影響していますか？」なら Ama が自分の言葉で答えられます。', run: function (a) {
        a.hide('prm-a-ui-flag'); only(a, UI_RIGHT, 'prm-a-ui-qs'); uiQs(a, 3); uiQ(a, 0, false); uiQ(a, 1, true); uiQ(a, 2, true); mood(a, 'prm-a-ui-ama', null);
        a.text('prm-a-ui-qn', '中立的な言葉で。答えをほのめかさない。');
        uiChat(a, '無断キャンセルは、あなたの 1 週間にどう影響していますか？', '主に月曜日です。結局、あちこちに電話して空きを埋めています。');
      }, wait: 3800 },
      { line: uiAt('- 掘り下げる：', '- コストを聞く'), say: '<b>掘り下げて</b>、<b>コスト</b>を聞きます：週に約 ' + UI_COST.slots + ' 枠の空き × $' + UI_COST.price + ' = <b>$' + UI_WEEK + ' / 週</b>。測定できる、現実の痛みです。', run: function (a) {
        a.hide('prm-a-ui-flag'); only(a, UI_RIGHT, 'prm-a-ui-qs'); uiQs(a, 4); uiQ(a, 0, false); uiQ(a, 1, true); uiQ(a, 2, true); uiQ(a, 3, true); mood(a, 'prm-a-ui-ama', 'sad');
        a.text('prm-a-ui-qn', UI_COST.slots + ' 枠 × $' + UI_COST.price + ' = <b>$' + UI_WEEK + '</b> / 週');
        uiChat(a, 'そのときどうしましたか？どれくらいのコストがかかりましたか？', '紙のキャンセル待ちリストに電話しましたが、だめでした。空き枠は週に約 ' + UI_COST.slots + ' 枠で、1 枠 $' + UI_COST.price + ' ずつです。');
      }, wait: 4000 },
      { line: uiAt('# シグナルとノイズ', '- シグナル：', '- ノイズ：'), say: 'Lena がメモを仕分けます。<b>シグナル</b>：実際の体験談、回避策、コスト。<b>ノイズ</b>：お世辞、「〜すると思う」、要望リスト。', run: function (a) {
        a.hide('prm-a-ui-flag prm-a-ui-commit'); mood(a, 'prm-a-ui-ama', null); only(a, UI_RIGHT, 'prm-a-ui-sort');
        a.hide('prm-a-ui-bn prm-a-ui-ba');
        a.show(ids('prm-a-ui-n', 6)); uiSort(a, false);
        a.later(900, function () { uiSort(a, true); });
      }, wait: 4000 },
      { line: uiAt('- 最強のシグナル：'), say: 'Noor は最後に<b>次のステップ</b>を求めます：「来月、あなたのクリニックで試させてもらえませんか？」Ama は時間と日付を出してくれます。これが最も強いシグナルです。', run: function (a) {
        a.hide('prm-a-ui-flag'); only(a, UI_RIGHT, 'prm-a-ui-sort'); a.show(ids('prm-a-ui-n', 6)); uiSort(a, true); mood(a, 'prm-a-ui-ama', 'hap');
        uiChat(a, '来月、あなたのクリニックで試させてもらえませんか？', 'はい。セットアップの手順を送ってください。時間を確保します。');
        a.later(800, function () { a.show('prm-a-ui-commit'); a.flash('prm-a-ui-commit'); });
      }, wait: 4000 },
      { line: uiAt('# 30 分の進行案', '- 導入 ·', '- 2 人で', '- 録音・録画の前に'), say: 'A <b>' + UI_MIN + '分</b>の進行案：大部分を「最後に」の体験談 1 つに使います。2 人で行き、1 人が聞き、1 人が記録します。録音・録画の前に許可を取りましょう。', run: function (a) {
        a.hide('prm-a-ui-flag prm-a-ui-bn prm-a-ui-ba prm-a-ui-commit ' + ids('prm-a-ui-n', 6)); mood(a, 'prm-a-ui-ama', null);
        only(a, UI_RIGHT, 'prm-a-ui-plan'); a.rm(ids('prm-a-ui-p', 5), 'prm-a-on');
        a.later(500, function () { a.add('prm-a-ui-p2', 'prm-a-on'); });
      }, wait: 3600 },
      { line: uiAt('# 誰と話すか', '- セグメントごとに 5–6'), say: 'セグメント内のオーナー <b>' + UI_N + '</b> 人と話します。そのうち 2 人は SlotWise を<b>離れた</b>人です。離れた人ほど多くを説明してくれることがよくあります。', run: function (a) {
        a.hide('prm-a-ui-flag prm-a-ui-bn prm-a-ui-ba prm-a-ui-commit ' + ids('prm-a-ui-n', 6)); mood(a, 'prm-a-ui-ama', null);
        only(a, UI_RIGHT, 'prm-a-ui-who');
      }, wait: 3400 },
      { line: uiAt('# 意味を読み取る', '- メモをテーマ', '- 少数サンプル'), say: 'メモを<b>テーマ</b>ごとにまとめ、それぞれ何人が言ったかを数えます： ' + UI_THEMES[0][1] + ' / ' + UI_N + ' 人が深夜にテキストでキャンセルを受けています。チャットボットを求めたのは 1 人だけです。', run: function (a) {
        a.hide('prm-a-ui-flag prm-a-ui-bn prm-a-ui-ba prm-a-ui-commit ' + ids('prm-a-ui-n', 6)); mood(a, 'prm-a-ui-ama', null);
        only(a, UI_RIGHT, 'prm-a-ui-syn'); uiTheme(a, false);
        a.later(300, function () { uiTheme(a, true); });
        a.later(1300, function () { a.show('prm-a-ui-moral'); });
      }, wait: 4200 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'product-role': {
      facts: [
        ['中心となる仕事', 'どの課題を解く価値があり、「解決した」とはどういう状態かを、チームと一緒に決める'],
        ['4 つのリスク', '価値、ユーザビリティ、実現可能性、事業実現性。プロダクトマネジメントの文献でよく使われる枠組み（Marty Cagan が広めた）'],
        ['プロダクトトリオ', 'PM、デザイナー、テックリードが、仕事を順に下流へ渡すのではなく、一緒にディスカバリーを行う体制'],
        ['PM とプロジェクトマネージャーの違い', 'PM は何を・なぜを決め、プロジェクトマネージャーは誰が・いつ・どれだけを計画する'],
        ['PM とスクラムのプロダクトオーナーの違い', 'プロダクトオーナーはスクラムの役割（バックログへの責任）。多くの PM が兼任するが、PM の仕事のほうが範囲が広い']
      ],
      pitfalls: [
        'フィーチャーファクトリーになること：成功 = リリースした数。',
        '課題と目標ではなく、完成した解決策をエンジニアに渡すこと。',
        '声の大きい要望すべてにイエスと言い、ロードマップが叫んだ人のものになること。',
        '1 週間を社内会議に費やし、顧客とまったく話さないこと。',
        '「PM」を「上司」だと考えること。PM は権限ではなく影響力で動く。'
      ],
      uses: [
        '新しいチームに加わったとき：現在の最重要プロジェクトについて 4 つのリスクを整理する。',
        'ステークホルダーから機能の要望を受けたとき：まず課題の記述に変換する。',
        '四半期レビュー：リリースだけでなく、アウトカム（行動の変化）を報告する。'
      ],
      interview: [
        { q: 'プロダクトマネージャーの仕事を一文で言うと？', a: '<b>ユーザーとビジネス</b>にとって重要な課題を、使いやすく実現可能な形でチームが解けるようにし、その結果で何かが変わったかを確かめることです。' },
        { q: '営業が大口顧客からの緊急の機能要望を持ってきました。どうしますか？', a: 'まずお礼を言い、その背後にある<b>課題</b>を探ります：誰が抱えているか、どれくらいの頻度か、どれだけのコストか、他に何社が同じ課題を持っているか。現在の優先事項と比べ、どちらに決めてもその理由を説明します。' }
      ]
    },
    'discovery': {
      facts: [
        ['ディスカバリー', '何を作るかを決めるための活動：リサーチ、プロトタイプ、小さなテスト'],
        ['デリバリー', 'それをうまく作ってリリースするための活動。2 つは並行して進む（「デュアルトラック」）'],
        ['オポチュニティ・ソリューション・ツリー', 'Teresa Torres『<i>Continuous Discovery Habits</i>』（2021）：アウトカム → 機会 → 解決策 → 前提のテスト'],
        ['前提の種類', '望ましさ、ユーザビリティ、実現可能性、事業実現性（倫理を加えることもある）'],
        ['フェイクドアテスト', 'まだ存在しない機能への入り口を用意して関心を測る。透明性を保ち、代わりの手助けを用意する']
      ],
      pitfalls: [
        'お気に入りの解決策 1 つから始め、それだけをテストすること。',
        '毎週の小さな顧客接点ではなく、年に 1 度の大規模リサーチを行うこと。',
        'テストの前に合格ラインを決めず、どんな結果も成功と読んでしまうこと。',
        'ユーザーを誤解させたり苛立たせたりするフェイクドアテスト。必ず説明し、代わりの手段を用意する。',
        '良いテスト結果を永遠の証拠として扱うこと。ローンチ後も観察を続ける。'
      ],
      uses: [
        '大きな機能に四半期を投じると決める前。',
        '指標が伸び悩み、チームが修正策を当て推量し続けているとき。',
        '何かを作る前に、複数の解決策のアイデアを安く比較するため。'
      ],
      interview: [
        { q: 'アイデアが作る価値のあるものかどうか、どう判断しますか？', a: 'アウトカムに結びつけ、機会が本物かを確かめ（インタビュー、データ）、アイデアの背後にある<b>前提</b>を書き出し、重要で最も検証されていないものを、最も安く誠実なテストで確かめます。合格ラインは事前に決めておきます。' },
        { q: 'オポチュニティ・ソリューション・ツリーとは何ですか？', a: '望ましい 1 つの<b>アウトカム</b>から、それを動かしうる顧客の機会、1 つの機会に対する解決策の候補、その解決策の前提を確かめるテストへとつなぐマップです。ディスカバリーの焦点を保ち、見える化します。' }
      ]
    },
    'user-interviews': {
      facts: [
        ['The Mom Test', 'Rob Fitzpatrick（2013）：相手の生活について話し、過去の具体的な出来事を聞き、話すより聞く'],
        ['良い切り出し方', '「最後に…したときのことを教えてください」：具体的で最近の体験談'],
        ['信号', '過去の行動、回避策、使ったお金や時間、次のステップへのコミットメント'],
        ['ノイズ', 'お世辞、仮定の話（「〜すると思う」）、一般的な称賛、機能の要望リスト'],
        ['サンプル', 'セグメントごとにおよそ 5–6 件のインタビューで主なパターンが見えることが多い。インタビューは継続的に行う']
      ],
      pitfalls: [
        '最初の 5 分でアイデアを売り込み、礼儀的なイエスを数えること。',
        '答えをほのめかす誘導質問（「…って嫌ですよね？」）。',
        '満足しているアクティブな顧客だけにインタビューし、離れた人を飛ばすこと。',
        '「6 人中 5 人」をスライドで「ユーザーの 83%」にしてしまうこと。',
        '許可なく録音・録画すること、または個人が特定できる生のメモを共有すること。'
      ],
      uses: [
        '解決策がまだない段階で課題領域を探るとき。',
        '顧客が解約した理由を理解するとき。',
        'データで見えた痛みが本物か、どれだけのコストかを確かめるとき。'
      ],
      interview: [
        { q: 'ユーザーインタビューで偏った答えを避けるには？', a: '未来の意図ではなく<b>過去の具体的な出来事</b>について聞きます。誘導する言葉を避け、売り込まず、実際に何をしてどれだけのコストがかかったかを掘り下げ、お世辞はノイズとして扱います。' },
        { q: 'インタビューを 6 件行いました。結果をどう共有しますか？', a: 'メモをテーマごとにまとめ、それぞれに言及した人数（「6 人中 5 人」）を数え、直接の引用とコストを添え、事実と解釈を分け、次に何をテストするかを示します。' }
      ]
    }
  });
})();
