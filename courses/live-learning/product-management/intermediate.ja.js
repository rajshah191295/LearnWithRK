/* Product Management track — Intermediate lessons (level 'mid'):
 * prioritising with RICE and Kano, outcome (now / next / later) roadmaps, writing a PRD.
 * Stage is 800 x 450 px; the right-hand panel is a NOTES panel (lang: 'notes'). Each step highlights the
 * note line(s) it illustrates, looked up by text with `at` (it throws if a line is missing).
 * The same fictional product as the Foundations lessons: SlotWise, a booking app for small clinics.
 * Every number on stage comes from fixed data below, with a check that throws if it drifts.
 * Every step sets its end state directly (a.later runs immediately while fast-forwarding),
 * so a deep link lands on the same picture as live playback.
 * CSS: shared pieces in core.css, new ones in intermediate.css (all prm-a-*). */
(function () {
  'use strict';
  var I = LL.item;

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
  var only = function (a, group, id) { a.hide(group); if (id) a.show(id); };
  var comma = function (v) { return String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var bar = function (id, label, cls) {
    return '<div class="prm-a-bar ' + cls + '" id="' + id + '"><span>' + label + '</span><div class="prm-a-bt"><i class="prm-a-bf" id="' + id + '-f"></i></div><b id="' + id + '-v">–</b></div>';
  };
  var fill = function (a, id, pct, val) { a.css(id + '-f', 'width', pct + '%'); a.text(id + '-v', val); };

  var S = [];

  /* ======================= 4. Prioritising (RICE, Kano) ======================= */
  var pzCode = [
    '# 優先順位付け：アイデアは多く、時間は少ない',
    '- 声の大きさ ≠ 価値の大きさ',
    '',
    '# RICE スコア',
    '- リーチ：四半期あたりの影響人数',
    '- インパクト：3 特大 · 2 大 · 1 中 · 0.5 小',
    '- 確信度：100% · 80% · 50%',
    '- 工数：人月',
    '- RICE = R × I × C ÷ E',
    '- スコア順に並べる（高い順）',
    '',
    '# スコアは話し合いの出発点に使う',
    '- 確信度が低い？テストして上げる',
    '',
    '# 狩野モデル',
    '- 当たり前品質：ないと不満、あって普通',
    '- 一元的品質：多いほど良い',
    '- 魅力品質：予想外の喜び',
    '- 無関心品質：あってもなくても気にされない',
    '- 2 つの質問をする：ある場合 / ない場合',
    '',
    '# 計画を立てる',
    '- まず当たり前品質、次に価値、魅力を 1 つ',
    '- 「今はやらない」リストを理由付きで公開する'
  ];
  var pzAt = finder(pzCode, 'prioritisation');
  /* ideas: name, who asked, reach (clinic clients / quarter), impact, confidence %, effort (person-months), Kano type, tone */
  var PZ = [
    { n: 'SMS リマインダー', by: 'サポートチーム', r: 4000, i: 2, c: 80, e: 2, k: 0, t: 'red' },
    { n: 'キャンセル待ちの自動補充', by: 'ディスカバリー', r: 1200, i: 3, c: 50, e: 3, k: 2, t: 'green' },
    { n: 'ダークモード', by: '声の大きい顧客 1 社', r: 2000, i: 0.5, c: 80, e: 1, k: 3, t: 'gray' },
    { n: 'オンライン予約金', by: '営業', r: 3000, i: 2, c: 50, e: 4, k: 1, t: 'blue' }
  ];
  var PZ_CAP = 5, PZ_ASK = sum(PZ.map(function (p) { return p.e; }));
  check(PZ_ASK === 10, 'prioritisation effort');
  var rice = function (p, c) { return p.r * p.i * (c === undefined ? p.c : c) / 100 / p.e; };
  var PZ_TESTED = 80; /* waitlist confidence after a cheap test */
  var PZ_SC0 = PZ.map(function (p) { return rice(p); });
  var PZ_SC1 = PZ.map(function (p, k) { return k === 1 ? rice(p, PZ_TESTED) : rice(p); });
  check(PZ_SC0.join() === '3200,600,800,750' && PZ_SC1.join() === '3200,960,800,750', 'prioritisation scores');
  var order = function (sc) { return range(sc.length).sort(function (x, y) { return sc[y] - sc[x]; }); };
  var PZ_O0 = order(PZ_SC0), PZ_O1 = order(PZ_SC1);
  check(PZ_O0.join() === '0,2,3,1' && PZ_O1.join() === '0,1,2,3', 'prioritisation order');
  /* plan: the top two after the test fill capacity exactly */
  var PZ_PLAN = [0, 1];
  check(sum(PZ_PLAN.map(function (k) { return PZ[k].e; })) === PZ_CAP, 'prioritisation plan');
  /* Kano survey for waitlist auto-fill, 12 clinic owners */
  var PZ_KS = [['魅力品質', 7, 'green'], ['一元的品質', 2, 'blue'], ['当たり前品質', 1, 'red'], ['無関心品質', 2, 'gray']];
  var PZ_KN = sum(PZ_KS.map(function (s) { return s[1]; }));
  check(PZ_KN === 12 && PZ_KS[0][1] > PZ_KN / 2, 'prioritisation kano survey');
  var KANO = [['当たり前品質', 'red'], ['一元的品質', 'blue'], ['魅力品質', 'green'], ['無関心品質', 'gray']];

  var pzY = function (pos) { return 88 + pos * 48; };
  var PZ_RIGHT = 'prm-a-pz-cap prm-a-pz-f prm-a-pz-talk prm-a-pz-ks prm-a-pz-plan prm-a-pz-no';
  var PZ_TABLE = 'prm-a-pz-head ' + ids('prm-a-pz-r', 4);
  var pzTable = function (a, cols, sc, ord) {
    /* cols: how many number columns are shown (0–4); sc: score array or null; ord: row order */
    a.show(PZ_TABLE); a.hide('prm-a-pz-kano');
    PZ.forEach(function (p, k) {
      range(4).forEach(function (j) { if (j < cols) a.rm('prm-a-pz-c' + k + j, 'prm-a-off'); else a.add('prm-a-pz-c' + k + j, 'prm-a-off'); });
      a.text('prm-a-pz-s' + k, sc && sc[k] !== null ? comma(sc[k]) : '');
      a.move('prm-a-pz-r' + k, 20, pzY(ord.indexOf(k)));
    });
    a.text('prm-a-pz-c12', (sc === PZ_SC1 ? PZ_TESTED : PZ[1].c) + '%');
    a.rm(ids('prm-a-pz-r', 4), 'glow prm-a-x');
  };
  var pzKano = function (a, n, ideas) {
    a.hide(PZ_TABLE); a.show('prm-a-pz-kano');
    range(4).forEach(function (k) {
      if (k < n) { a.draw('prm-a-pz-k' + k); a.show('prm-a-pz-kl' + k); } else { a.rm('prm-a-pz-k' + k, 'drawn'); a.hide('prm-a-pz-kl' + k); }
      var idea = PZ.filter(function (p) { return p.k === k; })[0];
      a.text('prm-a-pz-ki' + k, ideas ? idea.n : '');
    });
  };
  var pzKs = function (a, on) { PZ_KS.forEach(function (s, k) { fill(a, 'prm-a-pz-ks' + k, on ? Math.round(s[1] / PZ_KN * 100) : 0, on ? String(s[1]) : '–'); }); };

  S.push({
    level: 'mid', id: 'prioritisation', title: '優先順位付け（RICE、狩野モデル）', pillar: '優先順位付け', file: 'prioritisation.md',
    tag: '<b>RICE</b> でアイデアをスコア化して率直な話し合いを始め、<b>狩野モデル</b>で顧客の期待を把握し、理由を添えて「今はやらない」と伝えます。',
    code: pzCode.join('\n'),
    html:
      I('prm-a-pz-head', 20, 58, '<span>アイデア</span><i>リーチ</i><i>インパクト</i><i>確信度</i><i>工数</i><b>RICE</b>', { w: 460, h: 24, cls: 'prm-a-rrow prm-a-head hidden' }) +
      PZ.map(function (p, k) {
        return I('prm-a-pz-r' + k, 20, pzY(k), '<span>' + p.n + '<small>依頼元： ' + p.by + '</small></span>' +
          '<i id="prm-a-pz-c' + k + '0" class="prm-a-off">' + comma(p.r) + '</i><i id="prm-a-pz-c' + k + '1" class="prm-a-off">' + p.i + '</i>' +
          '<i id="prm-a-pz-c' + k + '2" class="prm-a-off">' + p.c + '%</i><i id="prm-a-pz-c' + k + '3" class="prm-a-off">' + p.e + '</i><b id="prm-a-pz-s' + k + '"></b>',
          { w: 460, h: 42, cls: 'prm-a-rrow ' + p.t + ' hidden' });
      }).join('') +
      /* Kano chart */
      I('prm-a-pz-kano', 20, 46, '<div class="hd">狩野モデル · 機能が満足度に与える影響</div>' +
        '<div style="display:flex;gap:14px">' +
        '<svg viewBox="0 0 280 250" style="width:280px;height:250px;flex:none" aria-hidden="true">' +
        '<path class="prm-a-kax" d="M 10 125 L 276 125 M 142 4 L 142 248"/>' +
        '<text class="prm-a-ktx" x="148" y="14">満足</text><text class="prm-a-ktx" x="148" y="244">不満</text>' +
        '<text class="prm-a-ktx" x="10" y="142">なし</text><text class="prm-a-ktx" x="200" y="117">完全に実装</text>' +
        '<path id="prm-a-pz-k0" class="prm-a-kc prm-a-k0" pathLength="1" d="M 14 240 C 70 170, 130 140, 274 134"/>' +
        '<path id="prm-a-pz-k1" class="prm-a-kc prm-a-k1" pathLength="1" d="M 14 225 L 274 25"/>' +
        '<path id="prm-a-pz-k2" class="prm-a-kc prm-a-k2" pathLength="1" d="M 14 120 C 150 118, 210 95, 274 8"/>' +
        '<path id="prm-a-pz-k3" class="prm-a-kc prm-a-k3" pathLength="1" d="M 14 125 L 274 125"/></svg>' +
        '<div style="display:flex;flex-direction:column;gap:8px;padding-top:8px;width:140px">' +
        KANO.map(function (q, k) { return '<div class="prm-a-klab ' + q[1] + ' hidden" id="prm-a-pz-kl' + k + '">' + q[0] + '<small id="prm-a-pz-ki' + k + '"></small></div>'; }).join('') +
        '</div></div>', { w: 460, cls: 'card gray hidden' }) +
      /* right cards */
      I('prm-a-pz-cap', 500, 46, '<div class="hd">今四半期</div>' +
        '<div class="prm-a-kv"><i>チームのキャパシティ</i><b>' + PZ_CAP + ' 人月</b></div>' +
        '<div class="prm-a-kv red prm-a-on"><i>要求された工数</i><b>' + PZ_ASK + ' 人月</b></div>' +
        '<div class="prm-a-note">半分は今四半期には実現しません。問題はどちらの半分か、そして誰が決めるかです。</div>', { w: 280, cls: 'card amber hidden' }) +
      I('prm-a-pz-f', 500, 46, '<div class="hd">RICE スコア</div>' +
        '<div class="prm-a-formula">(<b>R</b> × <b>I</b> × <b>C</b>) ÷ <b>E</b></div>' +
        '<div class="prm-a-kv"><i>R リーチ</i><b>患者数 / 四半期</b></div>' +
        '<div class="prm-a-kv"><i>I インパクト</i><b>3 · 2 · 1 · 0.5</b></div>' +
        '<div class="prm-a-kv"><i>C 確信度</i><b>100 · 80 · 50%</b></div>' +
        '<div class="prm-a-kv"><i>E 工数</i><b>人月</b></div>' +
        '<div class="prm-a-calc" id="prm-a-pz-fc">&nbsp;</div>', { w: 280, cls: 'card blue hidden' }) +
      I('prm-a-pz-talk', 500, 46, '<div class="hd">確信度が低い？テストしよう。</div>' +
        '<div class="prm-a-kv"><i>キャンセル待ちの確信度</i><b id="prm-a-pz-tc">' + PZ[1].c + '%</b></div>' +
        '<div class="prm-a-note">3 日間のフェイクドアテスト：オーナーの 13% が「この枠をキャンセル待ちから埋める」をタップしました（合格ライン 10%）。</div>' +
        '<div class="prm-a-calc green">1,200 × 3 × ' + PZ_TESTED + '% ÷ 3 = <b>' + comma(PZ_SC1[1]) + '</b></div>' +
        '<div class="prm-a-note">スコアは判断の材料であって、答えではありません。</div>', { w: 280, cls: 'card green hidden' }) +
      I('prm-a-pz-ks', 500, 46, '<div class="hd">狩野アンケート · 自動補充</div>' +
        '<div class="prm-a-quote green">SlotWise がキャンセルされた枠をキャンセル待ちリストから埋めてくれたら、どう感じますか？</div>' +
        '<div class="prm-a-quote red">それをしてくれ<b>なかったら</b>、どう感じますか？</div>' +
        PZ_KS.map(function (s, k) { return bar('prm-a-pz-ks' + k, s[0], s[2]); }).join('') +
        '<div class="prm-a-calc">' + PZ_KN + ' 人のオーナー · 大半が<b>魅力品質</b>と回答</div>', { w: 280, cls: 'card purple hidden' }) +
      I('prm-a-pz-plan', 500, 46, '<div class="hd">計画 · ' + PZ_CAP + ' 人月</div>' +
        PZ_PLAN.map(function (k, j) {
          return '<div class="prm-a-risk ' + PZ[k].t + ' prm-a-on"><i>' + (j + 1) + '</i><span>' + PZ[k].n + '<small>' + KANO[PZ[k].k][0] + ' · RICE ' + comma(PZ_SC1[k]) + '</small></span><em>' + PZ[k].e + ' 人月</em></div>';
        }).join('') +
        '<div class="prm-a-calc">' + PZ_PLAN.map(function (k) { return PZ[k].e; }).join(' + ') + ' = <b>' + PZ_CAP + '</b> / ' + PZ_CAP + ' 人月</div>' +
        '<div class="prm-a-note">まず当たり前品質（スコアも最高）、次にテスト済みの魅力品質。</div>', { w: 280, cls: 'card green hidden' }) +
      I('prm-a-pz-no', 500, 46, '<div class="hd">今はやらない · その理由</div>' +
        '<div class="prm-a-qc blue"><i>→</i><span><b>オンライン予約金</b>：RICE ' + PZ_SC1[3] + '、確信度が低い。5 院にインタビューし、来四半期に再検討。</span></div>' +
        '<div class="prm-a-qc gray"><i>→</i><span><b>ダークモード</b>：大半のオーナーにとって無関心品質。顧客にお礼を伝え、リストには残す。</span></div>' +
        '<div class="prm-a-note">スコアと理由を共有しましょう。理由が見えれば、人は「今はやらない」をずっと受け入れやすくなります。</div>', { w: 280, cls: 'card gray hidden' }) +
      moral('prm-a-pz-moral', 'スコアで話し合いを始め、推測をテストし、理由を添えて「今はやらない」と伝える'),
    steps: [
      { line: pzAt('# 優先順位付け', '- 声の大きさ'), say: 'アイデアは 4 つ、期間は 1 四半期。チームの工数は <b>' + PZ_CAP + '</b> 人月、アイデアに必要なのは <b>' + PZ_ASK + '</b> 人月です。どのアイデアにも声の大きい支持者がいます。', run: function (a) {
        pzTable(a, 0, null, [0, 1, 2, 3]); only(a, PZ_RIGHT, 'prm-a-pz-cap');
        PZ.forEach(function (_, k) { a.later(k * 200, function () { a.flash('prm-a-pz-r' + k); }); });
      }, wait: 3400 },
      { line: pzAt('# RICE スコア', '- リーチ：', '- インパクト：', '- 確信度：', '- 工数：'), say: '<b>RICE</b> は 4 つの問いを立てます：何人に<b>届く</b>か（リーチ）、<b>インパクト</b>はどれほどか、どれだけ<b>確信</b>があるか、そして<b>工数</b>です。', run: function (a) {
        pzTable(a, 0, null, [0, 1, 2, 3]); only(a, PZ_RIGHT, 'prm-a-pz-f'); a.text('prm-a-pz-fc', '&nbsp;');
        range(4).forEach(function (j) { a.later(j * 350, function () { PZ.forEach(function (_, k) { a.rm('prm-a-pz-c' + k + j, 'prm-a-off'); }); }); });
      }, wait: 3800 },
      { line: pzAt('- RICE = '), say: 'SMS リマインダー： ' + comma(PZ[0].r) + ' × ' + PZ[0].i + ' × ' + PZ[0].c + '% ÷ ' + PZ[0].e + ' = <b>' + comma(PZ_SC0[0]) + '</b>。リーチとインパクトが大きいほどスコアは上がり、工数が大きいほど下がります。', run: function (a) {
        pzTable(a, 4, [PZ_SC0[0], null, null, null], [0, 1, 2, 3]); only(a, PZ_RIGHT, 'prm-a-pz-f');
        a.set('prm-a-pz-fc', comma(PZ[0].r) + ' × ' + PZ[0].i + ' × ' + PZ[0].c + '% ÷ ' + PZ[0].e + ' = <b>' + comma(PZ_SC0[0]) + '</b>');
        a.add('prm-a-pz-r0', 'glow');
      }, wait: 3600 },
      { line: pzAt('- スコア順に'), say: '4 つすべてをスコア化して並べます。意外にも、<b>ダークモード</b>（' + PZ_SC0[2] + '）がキャンセル待ちの自動補充（' + PZ_SC0[1] + '）を上回ります。主な理由は、キャンセル待ちの確信度がわずか ' + PZ[1].c + '%.', run: function (a) {
        pzTable(a, 4, PZ_SC0, [0, 1, 2, 3]); only(a, PZ_RIGHT, 'prm-a-pz-f');
        a.text('prm-a-pz-fc', '並べ替え：スコアの高い順');
        a.later(700, function () { PZ.forEach(function (_, k) { a.move('prm-a-pz-r' + k, 20, pzY(PZ_O0.indexOf(k))); }); });
      }, wait: 3800 },
      { line: pzAt('# スコアは', '- 確信度が低い？'), say: 'スコアは<b>話し合いを始める</b>ために使います。安いテストでキャンセル待ちの確信度が ' + PZ_TESTED + '% に上がり、スコアは <b>' + PZ_SC1[1] + '</b> に。2 位に浮上します。', run: function (a) {
        pzTable(a, 4, PZ_SC0, PZ_O0); only(a, PZ_RIGHT, 'prm-a-pz-talk'); a.text('prm-a-pz-tc', PZ[1].c + '%');
        a.later(700, function () {
          a.text('prm-a-pz-tc', PZ_TESTED + '%'); a.text('prm-a-pz-c12', PZ_TESTED + '%'); a.set('prm-a-pz-s1', comma(PZ_SC1[1])); a.add('prm-a-pz-r1', 'glow');
          PZ.forEach(function (_, k) { a.move('prm-a-pz-r' + k, 20, pzY(PZ_O1.indexOf(k))); });
        });
      }, wait: 4000 },
      { line: pzAt('# 狩野モデル', '- 当たり前品質：', '- 一元的品質：', '- 魅力品質：', '- 無関心品質：'), say: '狩野紀昭（Noriaki <b>Kano</b>）のモデルは顧客の視点を加えます。<b>当たり前品質</b>の機能は不満を防ぐだけ、<b>一元的品質</b>は質に比例して満足が増え、<b>魅力品質</b>は喜びを生み、<b>無関心品質</b>は誰も気にしません。', run: function (a) {
        pzKano(a, 0, false); only(a, PZ_RIGHT, null);
        range(4).forEach(function (k) { a.later(k * 500, function () { a.draw('prm-a-pz-k' + k); a.show('prm-a-pz-kl' + k); }); });
      }, wait: 4400 },
      { line: pzAt('- 2 つの質問'), say: '<b>狩野アンケート</b>では、各質問を 2 回尋ねます：その機能がある場合と、ない場合です。 ' + PZ_KS[0][1] + ' / ' + PZ_KN + ' 人のオーナーが、キャンセル待ちの自動補充を<b>魅力品質</b>と答えています。', run: function (a) {
        pzKano(a, 4, false); only(a, PZ_RIGHT, 'prm-a-pz-ks'); pzKs(a, false);
        a.later(300, function () { pzKs(a, true); });
        a.later(1200, function () { pzKano(a, 4, true); a.flash(ids('prm-a-pz-kl', 4)); });
      }, wait: 4200 },
      { line: pzAt('# 計画を立てる', '- まず当たり前品質'), say: '計画：まず<b>当たり前品質</b>（SMS リマインダー）、次にテスト済みの<b>魅力品質</b>。 ' + PZ[0].e + ' + ' + PZ[1].e + ' = ' + PZ_CAP + ' 人月で、キャパシティにぴったりです。', run: function (a) {
        pzTable(a, 4, PZ_SC1, PZ_O1); only(a, PZ_RIGHT, 'prm-a-pz-plan');
        a.add('prm-a-pz-r2 prm-a-pz-r3', 'prm-a-x'); a.later(400, function () { a.add('prm-a-pz-r0 prm-a-pz-r1', 'glow'); });
      }, wait: 3800 },
      { line: pzAt('- 「今はやらない」リスト'), say: 'そして理由付きの<b>「今はやらない」リスト</b>を公開します。営業やダークモードを求めた顧客は喜ばないかもしれませんが、理由はわかります。', run: function (a) {
        pzTable(a, 4, PZ_SC1, PZ_O1); a.add('prm-a-pz-r2 prm-a-pz-r3', 'prm-a-x'); only(a, PZ_RIGHT, 'prm-a-pz-no');
        a.later(900, function () { a.show('prm-a-pz-moral'); });
      }, wait: 4000 }
    ]
  });

  /* ======================= 5. Outcome Roadmaps ======================= */
  var rmCode = [
    '# アウトカムロードマップ',
    '- 機能リスト + 日付 = 推測に基づく約束',
    '',
    '# 日付ベースの機能ロードマップが破綻する理由',
    '- 解決策はまだ見つかっていない',
    '- 成功 = リリースしたこと（効果ではなく）',
    '',
    '# Now · Next · Later',
    '- 列に並べるのは機能ではなく、解くべき課題',
    '- Now：アウトカム + 進行中の解決策',
    '- Next：探索中の課題',
    '- Later：視野に入れておく賭け',
    '- 先になるほど詳細は粗くなる',
    '',
    '# 日付はふさわしい所にだけ',
    '- 日付を約束するのはデリバリー中の作業だけ',
    '- リリース計画は別に持つ',
    '',
    '# 生きた文書に保つ',
    '- 毎月振り返り、指標で確認する',
    '- 各テーマはチームの OKR に対応させられる'
  ];
  var rmAt = finder(rmCode, 'outcome-roadmaps');
  /* last year's feature roadmap: [feature, planned quarter 0–3, actual quarter or -1 = dropped] */
  var RM_F = [['カレンダー同期', 0, 0], ['SMS リマインダー', 0, 1], ['予約金', 1, 2], ['グループ予約', 1, -1], ['スタッフ用アプリ', 2, 3], ['レポート v2', 3, 3]];
  var RM_ONTIME = RM_F.filter(function (f) { return f[2] === f[1]; }).length;
  var RM_LATE = RM_F.filter(function (f) { return f[2] > f[1]; }).length;
  var RM_DROP = RM_F.filter(function (f) { return f[2] < 0; }).length;
  check(RM_ONTIME === 2 && RM_LATE === 3 && RM_DROP === 1 && RM_ONTIME + RM_LATE + RM_DROP === RM_F.length, 'outcome-roadmaps gantt');
  /* the outcome in Now: no-show rate from 18% to 12%; after one month it is 14% */
  var RM_M = { from: 18, to: 12, now: 14 };
  var RM_PROG = Math.round((RM_M.from - RM_M.now) / (RM_M.from - RM_M.to) * 100);
  check(RM_PROG === 67, 'outcome-roadmaps progress');
  /* confidence per column (of 5) */
  var RM_CONF = [5, 3, 1];

  var gx = function (q) { return 150 + q * 85; };
  var gy = function (k) { return 92 + k * 40; };
  var laneX = function (k) { return 20 + k * 168; };
  var RM_GANTT = ids('prm-a-rm-q', 4) + ' ' + ids('prm-a-rm-n', 6) + ' ' + ids('prm-a-rm-g', 6);
  var RM_LANES = ids('prm-a-rm-l', 3) + ' ' + ids('prm-a-rm-t', 3) + ' prm-a-rm-okr';
  var RM_RIGHT = 'prm-a-rm-st prm-a-rm-why prm-a-rm-dt prm-a-rm-rev';
  var rmGantt = function (a, actual) {
    a.hide(RM_LANES); a.show(RM_GANTT);
    RM_F.forEach(function (f, k) {
      var q = actual && f[2] >= 0 ? f[2] : f[1];
      a.move('prm-a-rm-g' + k, gx(q), gy(k));
      a.rm('prm-a-rm-g' + k, 'prm-a-x');
      tone(a, 'prm-a-rm-g' + k, !actual ? 'blue' : f[2] === f[1] ? 'green' : f[2] < 0 ? 'gray' : 'red');
      if (actual && f[2] < 0) a.add('prm-a-rm-g' + k, 'prm-a-x');
      a.text('prm-a-rm-g' + k, !actual ? '計画' : f[2] === f[1] ? '予定どおり' : f[2] < 0 ? '中止' : '遅延');
    });
  };
  var rmLanes = function (a, n, conf) {
    a.hide(RM_GANTT); a.show(ids('prm-a-rm-l', 3)); a.hide('prm-a-rm-okr');
    range(3).forEach(function (k) { if (k < n) a.show('prm-a-rm-t' + k); else a.hide('prm-a-rm-t' + k); });
    range(3).forEach(function (k) { if (conf) a.add('prm-a-rm-cf' + k, 'prm-a-on'); else a.rm('prm-a-rm-cf' + k, 'prm-a-on'); });
    a.rm('prm-a-rm-m0', 'prm-a-done'); a.text('prm-a-rm-m0e', '開発中');
  };

  S.push({
    level: 'mid', id: 'outcome-roadmaps', title: 'アウトカムロードマップ', pillar: 'ロードマップ', file: 'outcome-roadmap.md',
    tag: '機能と日付のリストを、解くべき課題を並べた <b>Now · Next · Later</b> に置き換え、日付は本当にデリバリー中の作業にだけ付けます。',
    code: rmCode.join('\n'),
    html:
      /* last year's gantt */
      ['Q1', 'Q2', 'Q3', 'Q4'].map(function (q, k) { return I('prm-a-rm-q' + k, gx(k), 58, q, { w: 80, cls: 'prm-a-gq hidden' }); }).join('') +
      RM_F.map(function (f, k) {
        return I('prm-a-rm-n' + k, 24, gy(k) + 4, f[0], { w: 120, cls: 'prm-a-gn hidden' }) +
          I('prm-a-rm-g' + k, gx(f[1]), gy(k), '計画', { w: 80, cls: 'prm-a-gb blue hidden' });
      }).join('') +
      /* now / next / later */
      [['今', 'green', 'いま解決中'], ['Next', 'blue', '探索中'], ['後で', 'purple', '視野に入れておく']].map(function (l, k) {
        return I('prm-a-rm-l' + k, laneX(k), 46, '<b>' + l[0] + '</b><small>' + l[2] + '</small>' +
          '<div class="prm-a-conf" id="prm-a-rm-cf' + k + '">' + range(5).map(function (j) { return '<i class="' + (j < RM_CONF[k] ? 'prm-a-lit' : '') + '"></i>'; }).join('') + '</div>',
          { w: 158, h: 340, cls: 'prm-a-lane ' + l[1] + ' hidden' });
      }).join('') +
      I('prm-a-rm-t0', laneX(0) + 8, 122, '<small>アウトカム</small><b>無断キャンセル率 ' + RM_M.from + '% → ' + RM_M.to + '%</b>' +
        '<div class="prm-a-mini" id="prm-a-rm-m0">SMS リマインダー<em id="prm-a-rm-m0e">開発中</em></div>' +
        '<div class="prm-a-mini">ワンタップ予約変更<em>テスト中</em></div>' +
        '<div class="prm-a-mini">キャンセル待ちの自動補充<em>テスト中</em></div>', { w: 142, cls: 'prm-a-tile green hidden' }) +
      I('prm-a-rm-t1', laneX(1) + 8, 122, '<small>課題</small><b>セットアップが遅い：初回予約まで 5 日 → 2 日</b>' +
        '<div class="prm-a-mini">ガイド付きインポート<em>アイデア</em></div><div class="prm-a-mini">セットアップ通話<em>アイデア</em></div>', { w: 142, cls: 'prm-a-tile blue hidden' }) +
      I('prm-a-rm-t2', laneX(2) + 8, 122, '<small>賭け</small><b>3 拠点以上のクリニックを獲得</b>', { w: 142, cls: 'prm-a-tile purple hidden' }) +
      I('prm-a-rm-okr', laneX(0) + 8, 300, 'OKR · ' + RM_M.from + '% → ' + RM_M.to + '%', { w: 142, cls: 'prm-a-tag green hidden' }) +
      /* right cards */
      I('prm-a-rm-st', 520, 46, '<div class="hd">昨年の結果</div>' +
        '<div class="prm-a-kv green prm-a-on"><i>予定どおり</i><b>' + RM_ONTIME + ' / ' + RM_F.length + '</b></div>' +
        '<div class="prm-a-kv red prm-a-on"><i>遅延</i><b>' + RM_LATE + '</b></div>' +
        '<div class="prm-a-kv"><i>中止</i><b>' + RM_DROP + '</b></div>' +
        '<div class="prm-a-kv red prm-a-on"><i>無断キャンセル率</i><b>18% → 18%</b></div>' +
        '<div class="prm-a-note">どの日付も解決策がわかる前に決められていました。そして「完了」は効果が出たことではなく、リリースしたことを意味していました。</div>', { w: 260, cls: 'card red hidden' }) +
      I('prm-a-rm-why', 520, 46, '<div class="hd">カレンダーではなく列で</div>' +
        '<div class="prm-a-step green"><i>1</i><span><b>Now</b>：テスト中または開発中の解決策を伴うアウトカム</span></div>' +
        '<div class="prm-a-step blue"><i>2</i><span><b>Next</b>：探索中の課題</span></div>' +
        '<div class="prm-a-step purple"><i>3</i><span><b>Later</b>：視野に入れておく賭け</span></div>' +
        '<div class="prm-a-note" id="prm-a-rm-wn">各カードには、どのボタンをリリースするかではなく、顧客にとって何が変わるかを書きます。</div>', { w: 260, cls: 'card green hidden' }) +
      I('prm-a-rm-dt', 520, 46, '<div class="hd">日付はふさわしい所にだけ</div>' +
        '<div class="prm-a-quote amber">Sam（営業）：「ワンタップ予約変更はいつリリースされますか？」</div>' +
        '<div class="prm-a-quote purple">Noor：「テストに合格してデリバリーに入ったら、日付をお伝えします。」</div>' +
        '<div class="prm-a-sub" style="margin-top:8px">リリース計画（別管理）</div>' +
        '<div class="prm-a-kv green prm-a-on"><i>SMS リマインダー</i><b>3 月 14 日 · 確約</b></div>' +
        '<div class="prm-a-kv"><i>ワンタップ予約変更</i><b>テスト後</b></div>', { w: 260, cls: 'card amber hidden' }) +
      I('prm-a-rm-rev', 520, 46, '<div class="hd">月次レビュー</div>' +
        '<div class="prm-a-sub">無断キャンセル率 · 開始時 ' + RM_M.from + '%、目標 ' + RM_M.to + '%、現在 <b>' + RM_M.now + '%</b></div>' +
        '<div class="prm-a-cap">進捗<div class="prm-a-bt green"><i class="prm-a-bf" id="prm-a-rm-pf"></i></div><b id="prm-a-rm-pv">–</b></div>' +
        '<div class="prm-a-calc">(' + RM_M.from + ' − ' + RM_M.now + ') ÷ (' + RM_M.from + ' − ' + RM_M.to + ') = <b>' + RM_PROG + '%</b></div>' +
        '<div class="prm-a-note">SMS リマインダーをリリースしました。残りはテストを続け、Now が完了したら Next のカードが繰り上がります。</div>', { w: 260, cls: 'card green hidden' }) +
      moral('prm-a-rm-moral', '課題とアウトカムを計画し、日付はデリバリー中の作業にだけ付ける'),
    steps: [
      { line: rmAt('# アウトカムロードマップ', '- 機能リスト'), say: '昨年のロードマップ：6 つの機能、それぞれ四半期に固定。正確そうに見えましたが、どの日付も<b>推測に基づく約束</b>でした。', run: function (a) {
        rmGantt(a, false); only(a, RM_RIGHT, null);
        RM_F.forEach(function (_, k) { a.later(k * 180, function () { a.flash('prm-a-rm-g' + k); }); });
      }, wait: 3600 },
      { line: rmAt('# 日付ベースの', '- 解決策はまだ', '- 成功 = リリース'), say: '実際は：<b>' + RM_ONTIME + ' / ' + RM_F.length + '</b> が予定どおり、 ' + RM_LATE + ' 件が遅延、 ' + RM_DROP + ' 件が中止。そして無断キャンセル率は動きませんでした。リリースが目標になり、成果は問われていなかったのです。', run: function (a) {
        rmGantt(a, false); only(a, RM_RIGHT, null);
        a.later(400, function () { rmGantt(a, true); });
        a.later(1200, function () { only(a, RM_RIGHT, 'prm-a-rm-st'); });
      }, wait: 4200 },
      { line: rmAt('# Now · Next · Later', '- 列に並べるのは'), say: '<b>アウトカムロードマップ</b>は 3 つの列（<b>Now、Next、Later</b>）を使い、日付付きの機能ではなく、解くべき課題で埋めます。', run: function (a) {
        rmLanes(a, 0, false); only(a, RM_RIGHT, 'prm-a-rm-why'); a.flash(ids('prm-a-rm-l', 3));
      }, wait: 3400 },
      { line: rmAt('- Now：アウトカム'), say: '<b>Now</b>：取り組み中のアウトカム。無断キャンセル率を ' + RM_M.from + '% → ' + RM_M.to + '% に下げることと、テスト中または開発中の解決策です。', run: function (a) {
        rmLanes(a, 1, false); only(a, RM_RIGHT, 'prm-a-rm-why'); a.flash('prm-a-rm-t0');
      }, wait: 3400 },
      { line: rmAt('- Next：'), say: '<b>Next</b>：チームが探索中の課題。新規クリニックが初回予約まで 5 日かかっています。ここには解決策のアイデアだけを置きます。', run: function (a) {
        rmLanes(a, 2, false); only(a, RM_RIGHT, 'prm-a-rm-why'); a.flash('prm-a-rm-t1');
      }, wait: 3400 },
      { line: rmAt('- Later：'), say: '<b>Later</b>：視野に入れておく賭け。複数拠点のクリニックです。課題だけで、解決策はまだありません。', run: function (a) {
        rmLanes(a, 3, false); only(a, RM_RIGHT, 'prm-a-rm-why'); a.flash('prm-a-rm-t2');
      }, wait: 3200 },
      { line: rmAt('- 先になるほど'), say: '詳細は<b>先になるほど粗く</b>なります：Now は具体的で確信があり、Later は大まかな一行です。その正直さこそが大事です。', run: function (a) {
        rmLanes(a, 3, false); only(a, RM_RIGHT, 'prm-a-rm-why');
        a.later(300, function () { range(3).forEach(function (k) { a.add('prm-a-rm-cf' + k, 'prm-a-on'); }); });
      }, wait: 3400 },
      { line: rmAt('# 日付は', '- 日付を約束する', '- リリース計画は別'), say: '営業には日付が必要です。<b>デリバリー中</b>の作業にだけ、別のリリース計画で日付を出します：SMS リマインダー、3 月 14 日。', run: function (a) {
        rmLanes(a, 3, true); only(a, RM_RIGHT, 'prm-a-rm-dt');
      }, wait: 3800 },
      { line: rmAt('# 生きた文書に保つ', '- 毎月振り返り', '- 各テーマ'), say: '指標を使って<b>毎月</b>振り返ります：無断キャンセル率は現在 ' + RM_M.now + '%, <b>' + RM_PROG + '%</b> 達成しています。Now のテーマはチームの OKR を兼ねています。', run: function (a) {
        rmLanes(a, 3, true); only(a, RM_RIGHT, 'prm-a-rm-rev');
        a.add('prm-a-rm-m0', 'prm-a-done'); a.text('prm-a-rm-m0e', 'リリース済み ✓');
        a.css('prm-a-rm-pf', 'width', '0'); a.text('prm-a-rm-pv', '–');
        a.later(300, function () { a.css('prm-a-rm-pf', 'width', RM_PROG + '%'); a.text('prm-a-rm-pv', RM_PROG + '%'); a.show('prm-a-rm-okr'); });
        a.later(1200, function () { a.show('prm-a-rm-moral'); });
      }, wait: 4200 }
    ]
  });

  /* ======================= 6. Writing a PRD ======================= */
  var pdCode = [
    '# PRD を書く（プロダクト要求仕様書）',
    '- 契約ではなく共通理解のため',
    '- 短く：1〜3 ページ、詳細はリンクで',
    '',
    '# 1. 課題と根拠',
    '- 誰が抱えているか、頻度、コスト',
    '# 2. 目標と指標',
    '- 主要指標 1 つ + ガードレール',
    '# 3. 非ゴール',
    '- 今回やらないこと',
    '# 4. 要件',
    '- Must / Should / Could：どれもテスト可能に',
    '# 5. リスクと未解決の問い',
    '- 各問いに担当者と期日を付ける',
    '# 6. ローンチ計画',
    '- パイロット → 拡大 → 全体、確認日を決めて',
    '',
    '# 生きた文書に保つ',
    '- チームと一緒に書く（トリオで）。レビューは',
    '  サポート、営業、法務と行う',
    '- 冒頭に変更履歴'
  ];
  var pdAt = finder(pdCode, 'prd-writing');
  var PD_SEC = [['課題と根拠', 'purple'], ['目標と指標', 'green'], ['非ゴール', 'red'], ['要件定義', 'blue'], ['リスクと問題', 'amber'], ['ローンチ計画', 'green']];
  /* requirements: [id, text, priority 0 must / 1 should / 2 could] */
  var PD_REQ = [['R1', 'リマインダーのテキストに予約変更リンクを入れる', 0], ['R2', 'リンクには本当に空いている枠だけを表示する', 0], ['R3', 'クリニックごとにオフにできる', 0], ['R4', '1 予約につき変更は最大 2 回', 1], ['R5', '空いた枠をキャンセル待ちの人に提案する', 2]];
  var PD_PRI = [['must', 'red'], ['should', 'amber'], ['could', 'gray']];
  var pdCount = function (p) { return PD_REQ.filter(function (r) { return r[2] === p; }).length; };
  check(pdCount(0) === 3 && pdCount(1) === 1 && pdCount(2) === 1, 'prd-writing requirements');
  /* SMS cost: clients a month, texts each, cents per text */
  var PD_SMS = { clients: 4000, texts: 2, cents: 4 };
  var PD_COST = PD_SMS.clients * PD_SMS.texts * PD_SMS.cents / 100;
  check(PD_COST === 320, 'prd-writing sms cost');
  /* rollout */
  var PD_ROLL = [['5', 'パイロットのクリニック', '2 週間'], ['25%', 'のクリニック', '2 週間'], ['100%', '全クリニック', '4 週目に確認']];

  var PD_RIGHT = 'prm-a-pd-q prm-a-pd-why prm-a-pd-c0 prm-a-pd-c1 prm-a-pd-c2 prm-a-pd-c3 prm-a-pd-c4 prm-a-pd-c5 prm-a-pd-log';
  var pdDoc = function (a, n, cur, ver) {
    /* n sections filled, cur = highlighted section (-1 none), ver = version label */
    a.hide('prm-a-pd-old'); a.show('prm-a-pd-doc');
    PD_SEC.forEach(function (_, k) {
      if (k < n) a.add('prm-a-pd-s' + k, 'prm-a-done'); else a.rm('prm-a-pd-s' + k, 'prm-a-done');
      if (k === cur) a.add('prm-a-pd-s' + k, 'prm-a-cur'); else a.rm('prm-a-pd-s' + k, 'prm-a-cur');
    });
    a.text('prm-a-pd-ver', '担当：Noor · ' + ver);
  };

  S.push({
    level: 'mid', id: 'prd-writing', title: 'PRD を書く', pillar: '仕様', file: 'prd-one-tap-reschedule.md',
    tag: '短い<b>プロダクト要求仕様書</b>：課題と根拠、指標、対象外の範囲、テスト可能な要件、未解決の問い、ローンチ計画。',
    code: pdCode.join('\n'),
    html:
      I('prm-a-pd-old', 20, 46, '<b>仕様書 · 予約変更画面</b><small>30 ページ · v0 · 担当者なし</small>' +
        '<div class="prm-a-sec"><i>p</i>p.1–22 画面モックアップ</div><div class="prm-a-sec"><i>p</i>p.23–30 項目のルール</div>' +
        '<div class="prm-a-sec red prm-a-done"><i>?</i>課題：—</div><div class="prm-a-sec red prm-a-done"><i>?</i>成功指標：—</div>' +
        '<div class="prm-a-lines">' + range(8).map(function () { return '<i></i>'; }).join('') + '</div>', { w: 270, h: 336, cls: 'prm-a-doc hidden' }) +
      I('prm-a-pd-doc', 20, 46, '<b>PRD · ワンタップ予約変更</b><small id="prm-a-pd-ver">担当：Noor · v1 草案</small>' +
        PD_SEC.map(function (s, k) { return '<div class="prm-a-sec ' + s[1] + '" id="prm-a-pd-s' + k + '"><i>' + (k + 1) + '</i>' + s[0] + '</div>'; }).join('') +
        '<div class="prm-a-sub" style="margin-top:10px">リンク：インタビューメモ · テスト結果 · デザイン</div>', { w: 270, h: 336, cls: 'prm-a-doc hidden' }) +
      /* right cards */
      I('prm-a-pd-q', 310, 46, '<div class="hd">チームが古い仕様書を読む</div>' +
        '<div class="prm-a-quote blue">Kai：「これはどの課題を解決するの？うまくいったとどうやってわかる？」</div>' +
        '<div class="prm-a-quote green">Lena：「画面が 20 ページ。他のデザインは試したの？」</div>' +
        '<div class="prm-a-quote amber">Sam：「もう顧客に約束していいですか？」</div>' +
        '<div class="prm-a-note">仕様書は<b>何を</b>作るかを詳しく書いていますが、<b>なぜ</b>についてはほとんど何も書いていません。</div>', { w: 470, cls: 'card gray hidden' }) +
      I('prm-a-pd-why', 310, 46, '<div class="hd">良い PRD がチームにもたらすもの</div>' +
        '<div class="prm-a-step purple"><i>1</i><span><b>なぜ</b>：課題、根拠、目標</span></div>' +
        '<div class="prm-a-step blue"><i>2</i><span><b>何を</b>：スコープとテスト可能な要件</span></div>' +
        '<div class="prm-a-step green"><i>3</i><span>どうやって<b>わかる</b>か：指標とローンチ後の確認</span></div>' +
        '<div class="prm-a-note">1〜3 ページ。デザイン、リサーチ、データは章ではなくリンクで。<b>どのように</b>はチームで一緒に決めます。</div>', { w: 470, cls: 'card blue hidden' }) +
      I('prm-a-pd-c0', 310, 46, '<div class="hd">1 · 課題と根拠</div>' +
        '<div class="prm-a-quote purple">来院できなくなった患者は、予約を変更することはほとんどなく、ただ来ません。クリニックはその枠を失います。</div>' +
        '<div class="prm-a-kv"><i>誰が</i><b>小規模クリニックの患者、受付スタッフ</b></div>' +
        '<div class="prm-a-kv"><i>規模</i><b>予約の 18% が無断キャンセル</b></div>' +
        '<div class="prm-a-kv"><i>インタビュー</i><b>オーナー 6 人中 5 人：深夜のテキスト</b></div>' +
        '<div class="prm-a-kv"><i>テスト</i><b>13% がリンクをタップ（合格ライン 10%）</b></div>', { w: 470, cls: 'card purple hidden' }) +
      I('prm-a-pd-c1', 310, 46, '<div class="hd">2 · 目標と指標</div>' +
        '<div class="prm-a-kv green prm-a-on"><i>主要</i><b>無断キャンセル率 18% → 12%（8 週間で）</b></div>' +
        '<div class="prm-a-kv"><i>副次</i><b>予約 100 件あたりの予約変更数</b></div>' +
        '<div class="prm-a-kv amber prm-a-on"><i>ガードレール</i><b>テキストの配信停止を 2% 未満に保つ</b></div>' +
        '<div class="prm-a-kv amber prm-a-on"><i>ガードレール</i><b>受付への電話が増えない</b></div>' +
        '<div class="prm-a-note">ガードレールとは、主要指標を追う間に悪化しては<b>ならない</b>指標です。</div>', { w: 470, cls: 'card green hidden' }) +
      I('prm-a-pd-c2', 310, 46, '<div class="hd">3 · 非ゴール（今回）</div>' +
        '<div class="prm-a-qc red"><i>✗</i><span>予約金やキャンセル料</span></div>' +
        '<div class="prm-a-qc red"><i>✗</i><span>クリニックとの双方向チャット</span></div>' +
        '<div class="prm-a-qc red"><i>✗</i><span>メールでの変更（v1 はテキストのみ）</span></div>' +
        '<div class="prm-a-note"><b>対象外</b>を書いておけば、多くの議論が始まる前に終わります。</div>', { w: 470, cls: 'card red hidden' }) +
      I('prm-a-pd-c3', 310, 46, '<div class="hd">4 · 要件</div>' +
        PD_REQ.map(function (r) { return '<div class="prm-a-req"><i>' + r[0] + '</i><span>' + r[1] + '</span><b class="prm-a-pill ' + PD_PRI[r[2]][1] + '">' + PD_PRI[r[2]][0] + '</b></div>'; }).join('') +
        '<div class="prm-a-calc">' + pdCount(0) + ' must · ' + pdCount(1) + ' should · ' + pdCount(2) + ' could</div>' +
        '<div class="prm-a-note">どれもテストできます：「本当に空いている枠」は確認できますが、「使いやすい」は確認できません。</div>', { w: 470, cls: 'card blue hidden' }) +
      I('prm-a-pd-c4', 310, 46, '<div class="hd">5 · リスクと未解決の問い</div>' +
        '<div class="prm-a-kv"><i>テキスト送信コスト</i><b>' + comma(PD_SMS.clients) + ' 人 × ' + PD_SMS.texts + ' 通 × ' + PD_SMS.cents + '¢ = $' + PD_COST + ' / 月</b></div>' +
        '<div class="prm-a-kv"><i>リスク</i><b>患者が何度も予約変更する → R4</b></div>' +
        '<div class="prm-a-kv amber prm-a-on"><i>問い</i><b>当日の変更を許可するか？ · Lena · 金曜</b></div>' +
        '<div class="prm-a-kv amber prm-a-on"><i>問い</i><b>テキストのタイムゾーンはどれにするか？ · Kai · 水曜</b></div>' +
        '<div class="prm-a-note">担当者と期日のない問いは、永遠に未解決のままです。</div>', { w: 470, cls: 'card amber hidden' }) +
      I('prm-a-pd-c5', 310, 46, '<div class="hd">6 · ローンチ計画</div>' +
        '<div class="prm-a-flow">' + PD_ROLL.map(function (r, k) {
          return (k ? '<span>→</span>' : '') + '<div class="' + ['purple', 'blue', 'green'][k] + '"><b>' + r[0] + '</b><small>' + r[1] + '</small><small>' + r[2] + '</small></div>';
        }).join('') + '</div>' +
        '<div class="prm-a-kv"><i>続行の条件</i><b>無断キャンセルが減り、ガードレールが保たれる</b></div>' +
        '<div class="prm-a-kv"><i>停止スイッチ</i><b>R3 · クリニックごと</b></div>' +
        '<div class="prm-a-kv"><i>周知</i><b>サポートガイド + リリースノート</b></div>', { w: 470, cls: 'card green hidden' }) +
      I('prm-a-pd-log', 310, 46, '<div class="hd">生きた文書</div>' +
        '<div class="prm-a-chips"><span class="chip purple">Noor · PM</span><span class="chip green">Lena · デザイン</span><span class="chip blue">Kai · 技術</span>' +
        '<span class="chip amber">サポート</span><span class="chip amber">営業</span><span class="chip gray">法務</span></div>' +
        '<div class="prm-a-sub" style="margin-top:8px">変更履歴</div>' +
        '<div class="prm-a-log purple"><i>v1</i><span>トリオで最初の草案</span></div>' +
        '<div class="prm-a-log blue"><i>v2</i><span>法務：テキストに配信停止の文言を追加</span></div>' +
        '<div class="prm-a-log green"><i>v3</i><span>当日の変更：2 時間前まで許可</span></div>', { w: 470, cls: 'card purple hidden' }) +
      moral('prm-a-pd-moral', 'PRD は共通理解をつくる：なぜ、何を、そしてどうやってわかるか'),
    steps: [
      { line: pdAt('# PRD を書く'), say: '古い仕様書：<b>30 ページ</b>で、画面から始まっています。チームには答えられない問いがあります：どの課題を解くのか？うまくいったとどうやってわかるのか？', run: function (a) {
        a.hide('prm-a-pd-doc'); a.show('prm-a-pd-old'); only(a, PD_RIGHT, null);
        a.later(500, function () { only(a, PD_RIGHT, 'prm-a-pd-q'); });
      }, wait: 3800 },
      { line: pdAt('- 契約ではなく共通理解', '- 短く：'), say: '<b>PRD</b> は契約ではなく、共通理解のためにあります。短く（1〜3 ページ）まとめ、詳細はリンクにしましょう。', run: function (a) {
        pdDoc(a, 0, -1, 'v1 草案'); only(a, PD_RIGHT, 'prm-a-pd-why'); a.flash('prm-a-pd-doc');
      }, wait: 3600 },
      { line: pdAt('# 1. 課題', '- 誰が抱えているか'), say: 'まず<b>課題</b>と<b>根拠</b>から書きます：誰が抱えているか、どれくらいの規模か（無断キャンセル 18%）、そしてインタビューとテストで何がわかったか。', run: function (a) {
        pdDoc(a, 1, 0, 'v1 草案'); only(a, PD_RIGHT, 'prm-a-pd-c0');
      }, wait: 3600 },
      { line: pdAt('# 2. 目標', '- 主要指標 1 つ'), say: '<b>主要指標</b>を 1 つ（無断キャンセル率を 18% から 12% に）、加えて悪化してはならない<b>ガードレール</b>（テキストの配信停止など）を置きます。', run: function (a) {
        pdDoc(a, 2, 1, 'v1 草案'); only(a, PD_RIGHT, 'prm-a-pd-c1');
      }, wait: 3600 },
      { line: pdAt('# 3. 非ゴール', '- 今回やらない'), say: '<b>非ゴール</b>は今回対象外のものを示します：予約金なし、チャットなし、メールなし。スコープの膨張を始まる前に止めます。', run: function (a) {
        pdDoc(a, 3, 2, 'v1 草案'); only(a, PD_RIGHT, 'prm-a-pd-c2');
      }, wait: 3400 },
      { line: pdAt('# 4. 要件', '- Must / Should'), say: '<b>要件</b>は、どれもテスト可能で優先順位付きです： ' + pdCount(0) + ' 件が must、 ' + pdCount(1) + ' 件が should、 ' + pdCount(2) + ' 件が could。どのように作るかではなく、何をしなければならないかを書きます。', run: function (a) {
        pdDoc(a, 4, 3, 'v1 草案'); only(a, PD_RIGHT, 'prm-a-pd-c3');
      }, wait: 3600 },
      { line: pdAt('# 5. リスク', '- 各問いに'), say: '<b>リスクと未解決の問い</b>：テキストの費用は月に約 <b>$' + PD_COST + '</b>。未解決の問いには必ず<b>担当者</b>と<b>期日</b>を付けます。', run: function (a) {
        pdDoc(a, 5, 4, 'v1 草案'); only(a, PD_RIGHT, 'prm-a-pd-c4');
      }, wait: 3600 },
      { line: pdAt('# 6. ローンチ', '- パイロット'), say: '<b>ローンチ計画</b>：パイロットのクリニック 5 院、次に 25%、そして全体へ。4 週目に確認し、クリニックごとに停止スイッチを用意します。', run: function (a) {
        pdDoc(a, 6, 5, 'v1 草案'); only(a, PD_RIGHT, 'prm-a-pd-c5');
      }, wait: 3600 },
      { line: pdAt('# 生きた文書に保つ', '- チームと一緒に書く', '  サポート、営業', '- 冒頭に変更履歴'), say: '<b>トリオで</b>書き、サポート、営業、法務にレビューしてもらい、<b>変更履歴</b>を残します。コードが 1 行もリリースされる前に v3 になっています。', run: function (a) {
        pdDoc(a, 6, -1, 'v3 · レビュー済み'); only(a, PD_RIGHT, 'prm-a-pd-log'); a.flash('prm-a-pd-ver');
        a.later(900, function () { a.show('prm-a-pd-moral'); });
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'prioritisation': {
      facts: [
        ['RICE', 'Reach × Impact × Confidence ÷ Effort。Intercom のプロダクトチームが、シンプルで比較しやすいスコアとして紹介した'],
        ['インパクトの尺度', '3 特大 · 2 大 · 1 中 · 0.5 小 · 0.25 極小 のような固定の尺度。自由に水増しできないようにする'],
        ['狩野モデル', '狩野紀昭（1984）：当たり前品質、一元的品質（パフォーマンス）、魅力品質、無関心品質、逆品質'],
        ['狩野アンケート', '機能ごとに充足質問（「ある場合…」）と不充足質問（「ない場合…」）を 1 つずつ尋ね、評価表で分類する'],
        ['混同しやすいもの', '重み付き意思決定マトリクス（意思決定のレッスンを参照）や、スクラムでのバックログの並べ替え。RICE はプロダクトに特化した手早い見方']
      ],
      pitfalls: [
        'スコアを決定そのものとして扱う、またはお気に入りが勝つまで数字を調整すること。',
        'アイデアごとにリーチの単位（ユーザー、アカウント、セッション）が混在すること。',
        '推測なのに確信度を 100% のままにすること。確信度は推測を割り引くためにある。',
        '誰も「喜ばない」からといって、当たり前品質の機能を無視すること。',
        '断りを非公開で済ませ、依頼者が何か月も後にそれを知ること。'
      ],
      uses: [
        '要望がキャパシティを超えているときの四半期計画。',
        '声の大きい要望を、目立たないがより大きな機会と比較できるようにするとき。',
        '計画の前に、どの推測を安くテストする価値があるか決めるとき。'
      ],
      interview: [
        { q: '全員にお気に入りがあるとき、どう優先順位を付けますか？', a: 'アイデアを現在のアウトカムに結びつけ、<b>RICE</b> のような共通の尺度でスコア化し、確信度の低いものはテストし、顧客の期待を確認し（狩野モデル：当たり前品質が先）、その順番と<b>理由付きの「今はやらない」リスト</b>を公開します。' },
        { q: 'RICE の弱点は何ですか？', a: '数字は見積もりなので操作しやすく、戦略、依存関係、緊急度を考慮しません。話し合いを終わらせるためではなく、<b>始める</b>ために使いましょう。' }
      ]
    },
    'outcome-roadmaps': {
      facts: [
        ['Now / Next / Later', 'Janna Bastow（ProdPad）が広めたロードマップの形式：日付ではなく時間軸ごとの列で並べる'],
        ['結果', 'ビジネス成果につながる顧客の行動の変化（例：無断キャンセルの減少）。機能ではない'],
        ['リリース計画', 'すでにデリバリー中の作業について、日付を付けた短期の計画。ロードマップとは別に持つ'],
        ['OKR との連携', 'Now のテーマは、チームの主要な成果（KR）と一致することが多い（リーダーシップトラックの OKR のレッスンを参照）'],
        ['見直し', '指標を使って毎月。Next と Later は四半期ごとに計画し直す']
      ],
      pitfalls: [
        '何も変えずに、古い機能リストを「アウトカム」と呼び替えること。',
        'アウトカムが曖昧すぎて（「ユーザーを喜ばせる」）、誰も進捗がわからないこと。',
        '日付をすべて拒み、営業やパートナーがチームを信頼しなくなること。',
        'Now を詰め込みすぎること。チームごとにアウトカムは 1〜2 個で十分。',
        'まったく更新せず、ロードマップが再び作り話になること。'
      ],
      uses: [
        '推測を約束せずに、経営陣と方向性を共有するとき。',
        '今四半期にどの課題が重要かについて、複数のチームの足並みをそろえるとき。',
        '要望がどこに位置するかを示して「まだです」と伝えるとき。'
      ],
      interview: [
        { q: '営業がロードマップのすべての項目に日付を求めてきます。どうしますか？', a: '<b>ディスカバリー</b>と<b>デリバリー</b>の違いを説明します：デリバリー中の作業はリリース計画で日付を出し、まだ探索中の作業は時間軸（Next/Later）で示し、確約した時点で日付を出します。アウトカムの進捗を定期的に共有し、営業が方向性を売り込めるようにします。' },
        { q: '良いロードマップ項目とは何ですか？', a: '測定可能な目標を持つ<b>課題またはアウトカム</b>、影響を受ける顧客、現在の解決策のアイデアとその状況です。' }
      ]
    },
    'prd-writing': {
      facts: [
        ['PRD', 'プロダクト要求仕様書：ある機能の課題、目標、スコープ、要件をまとめたもの'],
        ['リーン PRD', '多くのチームは、長い仕様書の代わりにリンク付きの 1〜3 ページを使う'],
        ['ガードレール指標', '主要指標が改善する間に悪化してはならない指標'],
        ['非ゴール', '対象外の範囲を明示したリスト。スコープの膨張と誤解を防ぐ'],
        ['優先順位', 'must / should / could（MoSCoW では won’t も加える）。時間が足りなくなっても削りやすい']
      ],
      pitfalls: [
        '課題ではなく、画面や解決策から書き始めること。',
        '成功指標がなく、「完了」がリリースを意味すること。',
        'テストできない要件（「速い」「直感的」）。',
        '1 人で書いて手渡すこと。エンジニアやデザイナーのオーナーシップが失われる。',
        'キックオフ後に放置して古くすること。'
      ],
      uses: [
        '1 スプリント以上かかる機能や、複数チームにまたがる機能。',
        'ローンチ前にサポート、営業、法務の足並みをそろえるとき。',
        '後から加わる人のために、なぜその決定をしたのかを記録するとき。'
      ],
      interview: [
        { q: 'PRD には何を書きますか？', a: '<b>課題と根拠</b>、目標と指標（ガードレール付き）、非ゴール、優先順位付きのテスト可能な要件、担当者付きのリスクと未解決の問い、そしてローンチ計画です。短く、リンクを使います。' },
        { q: 'PRD はユーザーストーリーとどう違いますか？', a: 'PRD は<b>なぜ</b>と全体のスコープ、成功の測り方を説明します。ユーザーストーリーはデリバリーのために作業を小さく分割したものです。ストーリーは PRD にリンクすることがよくあります。' }
      ]
    }
  });
})();
