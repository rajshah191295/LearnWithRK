/* Time & Energy Management track: Real-world lessons (level 'pro').
 * Lessons: a team lead's maker/manager week, overtime and paid leave in Japan, and a launch crunch.
 * Stage is 800 x 450 px; the right panel is a NOTES panel. Steps point at note lines by fixed keys.
 * Every step calls R(a, k), which paints the whole picture for step k (deep links match playback).
 * Every class and id starts with tem4- (CSS: realworld.css). Numbers come from fixed data, checked in code.
 * People, companies and figures are fictional examples. The Japan lesson is general education as of 2026,
 * not legal advice: learners are told to check the official MHLW source. */
(function () {
  'use strict';
  var I = LL.item;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  /* F('Saved <b>{0} h</b>', 5): one translatable sentence with numbered slots */
  var F = function (s) { var v = arguments; return s.replace(/\{(\d)\}/g, function (m, k) { return v[+k + 1]; }); };
  var notes = function (name, pairs) {
    var keys = pairs.map(function (p) { return p[0]; });
    return {
      code: pairs.map(function (p) { return p[1]; }).join('\n'),
      at: function (list) {
        return (list || []).map(function (key) {
          var i = keys.indexOf(key);
          if (i < 0) throw new Error(name + ': note key not found: ' + key);
          return i;
        });
      }
    };
  };
  var moral = function (id, text) { return I(id, 0, 404, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  /* vis(k, [[from, 'ids'], [from, 'ids', to]]) -> the ids visible at step k */
  var vis = function (k, map) {
    return map.filter(function (m) { return k >= m[0] && (m[2] === undefined || k <= m[2]); }).map(function (m) { return m[1]; }).join(' ');
  };
  var build = function (o) {
    var all = o.ids.split(/\s+/).filter(Boolean);
    var paint = function (a, shown) {
      var on = shown.split(/\s+/).filter(Boolean);
      var off = all.filter(function (x) { return on.indexOf(x) < 0; });
      if (off.length) a.hide(off);
      if (on.length) a.show(on);
    };
    return {
      level: o.level, id: o.id, title: o.title, pillar: o.pillar, file: o.file, tag: o.tag,
      code: o.N.code, html: o.html,
      steps: o.steps.map(function (s, k) {
        return {
          line: o.N.at(s.l), say: s.say, wait: s.w || 3400,
          run: function (a) { o.R(a, k, paint); if (s.fx) s.fx(a); }
        };
      })
    };
  };
  var S = [];

  /* ======================= 10. A Team Lead's Week: Maker vs Manager ======================= */
  (function () {
    var GX = 74, GY = 70, CW = 82, RH = 36;
    var DAYS = ['月', '火', '水', '木', '金'];
    var MT = ['1on1 アキ', '1on1 ベン', '計画', '顧客', '採用', 'レビュー', '調整', 'デモ', '予算', '振り返り'];
    var BEFORE = [[0, 1], [0, 5], [1, 2], [1, 6], [2, 3], [2, 4], [3, 1], [3, 7], [4, 2], [4, 5]];
    var AFTER = [[0, 4], [0, 5], [1, 4], [1, 5], [1, 6], [1, 7], [3, 4], [3, 5], [3, 6], [3, 7]];
    var OFFICE = [0, 6, 2]; /* office hours: Monday 15:00-17:00 */
    var CODE0 = 6, CODE1 = 15; /* Aiko's logged coding hours a week, before and two weeks after */
    var halfFree = function (busy) {
      var n = 0;
      for (var d = 0; d < 5; d++) for (var half = 0; half < 2; half++) {
        var free = true;
        for (var s = half * 4; s < half * 4 + 4; s++) if (busy.some(function (b) { return b[0] === d && b[1] === s; })) free = false;
        if (free) n++;
      }
      return n;
    };
    var officeCells = [[OFFICE[0], OFFICE[1]], [OFFICE[0], OFFICE[1] + 1]];
    var H0 = halfFree(BEFORE), H1 = halfFree(AFTER.concat(officeCells));
    if (MT.length !== 10 || BEFORE.length !== 10 || AFTER.length !== 10 || H0 !== 0 || H1 !== 7) throw new Error('te-maker-manager: data drifted');
    var pos = function (c) { return [GX + c[0] * CW + 2, GY + c[1] * RH + 2]; };
    var head = DAYS.map(function (dn, i) { return I('tem4-m-d' + i, GX + i * CW, GY - 22, dn, { w: CW, cls: 'tem4-dh' }); }).join('');
    var rows = '';
    for (var h = 0; h < 8; h++) rows += I('tem4-m-hr' + h, 22, GY + h * RH + 8, (9 + h) + ':00', { w: 46, cls: 'tem4-hl' });
    var halves = '';
    for (var d = 0; d < 5; d++) for (var hf = 0; hf < 2; hf++) {
      halves += I('tem4-m-h' + d + hf, GX + d * CW + 1, GY + hf * 4 * RH + 1, '', { w: CW - 2, h: 4 * RH - 2, cls: 'tem4-half hidden' });
    }
    var HALF_IDS = []; for (var d2 = 0; d2 < 5; d2++) for (var h2 = 0; h2 < 2; h2++) HALF_IDS.push('tem4-m-h' + d2 + h2);
    var freeHalf = function (busy) {
      return HALF_IDS.filter(function (id) {
        var d = +id.charAt(id.length - 2), hf = +id.charAt(id.length - 1);
        for (var s = hf * 4; s < hf * 4 + 4; s++) if (busy.some(function (b) { return b[0] === d && b[1] === s; })) return false;
        return true;
      });
    };
    var meets = MT.map(function (m, i) { var p = pos(BEFORE[i]); return I('tem4-m-t' + i, p[0], p[1], m, { w: CW - 4, h: RH - 4, cls: 'tem4-blk amber hidden' }); }).join('');
    var op = pos([OFFICE[0], OFFICE[1]]);
    var T_IDS = MT.map(function (m, i) { return 'tem4-m-t' + i; }).join(' ');
    var ids = 'tem4-m-cal tem4-m-off tem4-m-who tem4-m-cnt tem4-m-pg tem4-m-plan tem4-m-ofc tem4-m-norm tem4-m-log tem4-m-moral ' + T_IDS + ' ' + HALF_IDS.join(' ');

    var N = notes('te-maker-manager', [
      ['h', '# チームリーダーの1週間：メイカーとマネージャー'],
      ['h2', 'アイコはSakura Systemsで5人のエンジニアを率い、自分もコードを書く'],
      ['', ''],
      ['p', '# 問題'],
      ['p1', '- 会議10 h、「空き」30 h。なのにコーディングは6 h'],
      ['p2', '- どの半日にも会議が1つあり、時間が細切れになる'],
      ['', ''],
      ['i', '# メイカーのスケジュール、マネージャーのスケジュール'],
      ['i1', '- マネージャーは1時間単位で働く'],
      ['i2', '- メイカーには半日が必要。1つの会議で台無しになる'],
      ['i3', '- （ポール・グレアムのエッセイ、2009年）'],
      ['', ''],
      ['s', '# 週を分ける'],
      ['s1', '- 会議は3つのマネージャーの午後に'],
      ['s2', '- チームの質問にはオフィスアワーを'],
      ['s3', '- 午前と2つの午後はメイカーの時間のまま'],
      ['', ''],
      ['n', '# チームのルールにする'],
      ['n1', '- まずマネージャーとチームに合意してもらう'],
      ['n2', '- 共有カレンダーに入れる'],
      ['n3', '- 2週間後に同じ記録で確かめる']
    ]);

    S.push(build({
      level: 'pro', id: 'te-maker-manager', title: 'チームリーダーの1週間', pillar: 'ケース', file: 'maker-manager.md',
      tag: 'コードも書き、管理もするリーダー：<b>会議をマネージャーの午後にまとめ</b>、メイカーの半日を取り戻します。',
      N: N, ids: ids,
      html:
        I('tem4-m-cal', 14, 16, '<div class="hd">アイコの1週間</div>', { w: 484, h: 368, cls: 'card gray hidden' }) +
        head + rows + halves + meets +
        I('tem4-m-off', op[0], op[1], 'オフィスアワー', { w: CW - 4, h: 2 * RH - 4, cls: 'tem4-blk blue hidden' }) +
        I('tem4-m-who', 516, 16, F('<div class="hd">アイコ · チームリーダー</div><div class="tem4-small">会議{0} h、書類上の空き{1} h。<br>先週のコーディング：<b>{2} h</b>。</div>', 10, 30, CODE0),
          { w: 268, cls: 'card amber hidden' }) +
        I('tem4-m-cnt', 516, 130, '<div class="hd">空いた半日</div><b class="tem4-big" id="tem4-m-cv"></b><div class="tem4-tiny">半日 ＝ 会議のない9–13時か13–17時</div>',
          { w: 268, cls: 'card purple hidden' }) +
        I('tem4-m-pg', 516, 250, '<div class="hd">メイカーとマネージャー</div><div class="tem4-small">マネージャーの1日は1時間ずつ区切られます。メイカーには<b>半日</b>が必要で、真ん中に会議が1つあるだけで台無しになります。</div>',
          { w: 268, cls: 'card blue hidden' }) +
        I('tem4-m-plan', 516, 250, '<div class="hd">分け方</div><div class="tem4-small">マネージャーの午後：<b>月・火・木</b>。<br>メイカーの時間：毎朝と、水・金の午後。</div>',
          { w: 268, cls: 'card green hidden' }) +
        I('tem4-m-ofc', 516, 250, '<div class="hd">オフィスアワー</div><div class="tem4-small">月曜15–17時：週じゅう通知を送る代わりに、チームはここで質問します。</div>',
          { w: 268, cls: 'card blue hidden' }) +
        I('tem4-m-norm', 516, 250, '<div class="hd">チームのルール</div><div class="tem4-small">マネージャーとチームで合意し、共有カレンダーにブロック。顧客の緊急案件は今でも最優先です。</div>',
          { w: 268, cls: 'card gray hidden' }) +
        I('tem4-m-log', 516, 250, F('<div class="hd">2週間後</div><div class="tem4-small">同じ記録で：コーディングは週<b>{0} h → {1} h</b>。会議は同じです。</div>', CODE0, CODE1),
          { w: 268, cls: 'card green hidden' }) +
        moral('tem4-m-moral', '会議はまとめ、つくるための半日を守ろう'),
      R: function (a, k, paint) {
        var busy = k >= 4 ? AFTER.concat(k >= 5 ? officeCells : []) : BEFORE;
        var free = k >= 1 ? freeHalf(busy).join(' ') : '';
        paint(a, vis(k, [[0, 'tem4-m-cal ' + T_IDS], [0, 'tem4-m-who', 0], [1, 'tem4-m-cnt'], [2, 'tem4-m-pg', 2], [3, 'tem4-m-plan', 4], [5, 'tem4-m-off'], [5, 'tem4-m-ofc', 5],
          [7, 'tem4-m-norm', 7], [8, 'tem4-m-log'], [9, 'tem4-m-moral']]) + ' ' + free);
        MT.forEach(function (m, i) { var p = pos(k >= 4 ? AFTER[i] : BEFORE[i]); a.move('tem4-m-t' + i, p[0], p[1]); });
        var n = freeHalf(busy).length;
        a.text('tem4-m-cv', F('10のうち{0}', n));
        tone(a, 'tem4-m-cnt', n ? 'green' : 'red');
        a.rm(T_IDS, 'tem4-hit'); if (k === 1 || k === 2) a.add(T_IDS, 'tem4-hit');
      },
      steps: [
        { l: ['h', 'h2', 'p', 'p1'], say: F('アイコは5人のエンジニアを率い、自分もコードを書きます。会議は{0} h、「空き」は{1} hあるのに、先週のコーディングは<b>{2} h</b>だけでした。', 10, 30, CODE0), w: 4200 },
        { l: ['p2'], say: F('形を見ると、<b>どの半日にも</b>会議が入っています。空いた半日：10のうち{0}。', H0) },
        { l: ['i', 'i1', 'i2', 'i3'], say: 'ポール・グレアムのエッセイがこれを言い当てています。マネージャーは<b>1時間単位</b>で働き、メイカーには<b>半日</b>が必要。会議1つでメイカーの午後は台無しになります。', w: 4200 },
        { l: ['s', 's1'], say: 'アイコはその両方なので、<b>週を分けます</b>。月・火・木の午後はマネジメントの時間です。' },
        { l: ['s1', 's3'], say: '同じ10の会議をその午後に移します。<b>中止したものはありません</b>。まとめただけです。', w: 3600 },
        { l: ['s2'], say: 'チームの質問には、週じゅうばらばらの通知の代わりに<b>オフィスアワー</b>（月曜15–17時）を設けます。' },
        { l: ['s3'], say: F('空いた半日：{0} → <b>10のうち{1}</b>。途切れないメイカーの時間が{2}時間です。', H0, H1, H1 * 4) },
        { l: ['n', 'n1', 'n2'], say: 'これを<b>チームのルール</b>にします。マネージャーとチームで合意し、共有カレンダーで見えるようにします。' },
        { l: ['n3'], say: F('2週間後、同じ記録で：コーディングは週{0} hから<b>{1} h</b>に増えました。会議は同じです。', CODE0, CODE1) },
        { l: [], say: '<b>会議はまとめ</b>、つくるための半日を守ろう。' }
      ]
    }));
  })();

  /* ======================= 11. Overtime and Leave in Japan ======================= */
  (function () {
    var MON = ['1月', '2月', '3月', '4月', '5月', '6月'];
    var OT = [52, 48, 61, 38, 33, 30];
    var CAP_M = 45, CAP_Y = 360, SPECIAL_MONTHS = 6;
    var OVER = OT.filter(function (h) { return h > CAP_M; }).length;
    var H1 = OT.reduce(function (s, h) { return s + h; }, 0);
    var CAUSES = [['仕様の手戻り', 40], ['遅い時間の会議', 25], ['顧客の変更', 20], ['その他', 15]];
    var LEAVE_MIN = 5, TAKEN = 1;
    var cs = CAUSES.reduce(function (s, c) { return s + c[1]; }, 0);
    if (OVER !== 3 || H1 !== 262 || cs !== 100 || Math.max.apply(null, OT) !== 61 || (OT[1] + OT[2]) / 2 !== 54.5) throw new Error('te-japan-overtime: data drifted');
    var BX = 50, BW = 56, GAP = 18, BASE = 330, PXH = 3.2;
    var bx = function (i) { return BX + i * (BW + GAP); };
    var bars = MON.map(function (m, i) {
      var h = Math.round(OT[i] * PXH);
      return I('tem4-j-b' + i, bx(i), BASE - h, '<b>' + OT[i] + '</b>', { w: BW, h: h, cls: 'tem4-bar ' + (OT[i] > CAP_M ? 'red' : 'green') + ' hidden' }) +
        I('tem4-j-m' + i, bx(i), BASE + 6, m, { w: BW, cls: 'tem4-ml hidden' });
    }).join('');
    var B1 = [0, 1, 2].map(function (i) { return 'tem4-j-b' + i + ' tem4-j-m' + i; }).join(' ');
    var B2 = [3, 4, 5].map(function (i) { return 'tem4-j-b' + i + ' tem4-j-m' + i; }).join(' ');
    var causeRows = CAUSES.map(function (c, i) {
      return '<div class="tem4-cr"><span>' + c[0] + '</span><div class="tem4-tr"><i style="width:' + c[1] * 2 + '%"></i></div><b>' + c[1] + '%</b></div>';
    }).join('');
    var dots = '';
    for (var dd = 0; dd < LEAVE_MIN; dd++) dots += '<i id="tem4-j-l' + dd + '" class="tem4-dot"></i>';
    var ids = 'tem4-j-frame tem4-j-cap tem4-j-who tem4-j-law tem4-j-sp tem4-j-cause tem4-j-fix tem4-j-leave tem4-j-cult tem4-j-src tem4-j-moral ' + B1 + ' ' + B2;

    var N = notes('te-japan-overtime', [
      ['h', '# 日本の残業と休暇'],
      ['h2', '2026年時点の一般的な情報であり、法的助言ではありません'],
      ['', ''],
      ['l', '# 残業の上限'],
      ['l1', '- 残業には労使協定（36協定）が必要'],
      ['l2', '- 原則の上限：月45 h、年360 h'],
      ['l3', '- 特別条項：45 hを超えられるのは年6か月まで'],
      ['l4', '- かつ月100 h未満、2〜6か月平均80 h以内、年720 h以内'],
      ['l5', '- （働き方改革。大企業は2019年4月、中小企業は2020年4月から）'],
      ['', ''],
      ['a', '# 症状ではなく原因を直す'],
      ['a1', '- 残業がどこから来ているかを調べる'],
      ['a2', '- 初日に顧客と仕様をレビューする'],
      ['a3', '- 変更依頼は影響見積もりをつけて週1回まとめる'],
      ['', ''],
      ['p', '# 有給休暇'],
      ['p1', '- 年10日以上付与される人は、少なくとも5日取得する'],
      ['p2', '- お盆や年末など、早めに予定を入れる'],
      ['', ''],
      ['c', '# 文化'],
      ['c1', '- リーダーが定時に帰り、そう伝える'],
      ['c2', '- 厚生労働省の公式ページと自社の規則を確認する']
    ]);

    S.push(build({
      level: 'pro', id: 'te-japan-overtime', title: '日本の残業と休暇', pillar: '日本', file: 'japan-overtime.md',
      tag: '日本には残業の上限があり、年5日の有給休暇の取得が必要です。残業は<b>原因から直し</b>、休暇は早めに計画しましょう。',
      N: N, ids: ids,
      html:
        I('tem4-j-frame', 14, 16, '<div class="hd">ケンの残業（月ごとの時間）</div>', { w: 484, h: 368, cls: 'card gray hidden' }) + bars +
        I('tem4-j-cap', BX - 10, BASE - Math.round(CAP_M * PXH), F('{0} h', CAP_M), { w: 6 * (BW + GAP), cls: 'tem4-capl hidden' }) +
        I('tem4-j-who', 516, 16, '<div class="hd">ケン · エンジニア</div><div class="tem4-small">東京のITサービス企業Kitsune Systems。1月から顧客案件で多忙。</div>',
          { w: 268, cls: 'card amber hidden' }) +
        I('tem4-j-law', 516, 16, F('<div class="hd">原則の上限</div><div class="tem4-small">残業には<b>36協定</b>が必要。そのうえで、月<b>{0} h</b>、年<b>{1} h</b>。</div>', CAP_M, CAP_Y),
          { w: 268, cls: 'card blue hidden' }) +
        I('tem4-j-sp', 516, 138, F('<div class="hd">特別条項</div><div class="tem4-small">{0} hを超えられるのは年<b>{1}か月</b>まで。ケンは3月までに<b>{2}</b>か月使いました。</div>', CAP_M, SPECIAL_MONTHS, OVER),
          { w: 268, cls: 'card red hidden' }) +
        I('tem4-j-cause', 516, 16, '<div class="hd">残業はどこから来たか</div>' + causeRows, { w: 268, cls: 'card purple hidden' }) +
        I('tem4-j-fix', 516, 200, '<span class="chip">初日に仕様レビュー</span> <span class="chip">17:00以降は会議なし</span> <span class="chip">変更依頼は週1回</span>',
          { w: 268, cls: 'tem4-chips hidden' }) +
        I('tem4-j-leave', 516, 16, F('<div class="hd">今年の有給休暇</div><div class="tem4-dots">{0}</div><div class="tem4-small">少なくとも{1}日の取得が必要。ケンは{2}日取得済みで、今あと{3}日を予約します。</div>', dots, LEAVE_MIN, TAKEN, LEAVE_MIN - TAKEN),
          { w: 268, cls: 'card green hidden' }) +
        I('tem4-j-cult', 516, 200, '<div class="hd">文化</div><div class="tem4-small">マネージャーは18:00に帰り、そう伝えます。リーダーが先に言えば「お先に失礼します」も言いやすくなります。</div>',
          { w: 268, cls: 'card blue hidden' }) +
        I('tem4-j-src', 516, 200, '<div class="hd">情報源を確認</div><div class="tem4-small">一般的な情報にすぎません。ルールには細かな条件や例外があります。厚生労働省の公式ページと自社の規則を確認してください。</div>',
          { w: 268, cls: 'card gray hidden' }) +
        moral('tem4-j-moral', '残業は原因から減らし、休暇は早めに計画しよう'),
      R: function (a, k, paint) {
        paint(a, vis(k, [[0, 'tem4-j-frame ' + B1], [0, 'tem4-j-who', 0], [1, 'tem4-j-cap'], [1, 'tem4-j-law', 2], [2, 'tem4-j-sp', 2], [3, 'tem4-j-cause', 4], [4, 'tem4-j-fix', 5],
          [5, B2], [6, 'tem4-j-leave'], [7, 'tem4-j-cult', 7], [8, 'tem4-j-src'], [9, 'tem4-j-moral']]));
        for (var i = 0; i < LEAVE_MIN; i++) {
          a.rm('tem4-j-l' + i, 'tem4-took tem4-plan');
          if (i < TAKEN) a.add('tem4-j-l' + i, 'tem4-took'); else if (k >= 6) a.add('tem4-j-l' + i, 'tem4-plan');
        }
        a.rm(B1, 'tem4-glow'); if (k === 2) a.add(B1, 'tem4-glow');
      },
      steps: [
        { l: ['h', 'h2'], say: F('ケンは東京のITサービス企業のエンジニアです。忙しい案件で、残業は月{0}、{1}、<b>{2} h</b>に達しました。', OT[0], OT[1], OT[2]), w: 3800 },
        { l: ['l', 'l1', 'l2'], say: F('日本のルール：残業には<b>36協定</b>が必要で、上限は原則として月{0} h、年{1} hです。', CAP_M, CAP_Y), w: 4000 },
        { l: ['l3', 'l4', 'l5'], say: F('特別条項があればそれを超えられますが、年<b>{0}か月</b>までで、厳しい上限もあります。ケンは3月までに{1}か月を使いました。', SPECIAL_MONTHS, OVER), w: 4200 },
        { l: ['a', 'a1'], say: F('ケンとマネージャーは残業を調べます。最大の原因は<b>仕様の手戻り</b>で、時間の{0}%を占めていました。', CAUSES[0][1]) },
        { l: ['a2', 'a3'], say: '症状ではなく原因を直します。<b>初日の仕様レビュー</b>、17:00以降は会議なし、変更依頼は週1回にまとめます。', w: 3800 },
        { l: ['a1'], say: F('4月から6月：{0}、{1}、<b>{2} h</b>。案件は同じでも、すべて{3} hの線を下回りました。', OT[3], OT[4], OT[5], CAP_M) },
        { l: ['p', 'p1', 'p2'], say: F('休暇も大切です。年10日以上付与される人は、少なくとも<b>{0}日</b>取得する必要があります。ケンは{1}日取得済みで、今あと{2}日を予約します。', LEAVE_MIN, TAKEN, LEAVE_MIN - TAKEN), w: 4200 },
        { l: ['c', 'c1'], say: 'ルールは文化があってこそ生きます。マネージャーが<b>定時に帰り</b>、そう伝えれば、チームも帰りやすくなります。' },
        { l: ['c2'], say: 'これは一般的な情報です。ルールには細かな条件や例外があります。<b>厚生労働省の公式情報</b>と自社の規則を確認してください。', w: 3800 },
        { l: [], say: '残業は<b>原因から</b>減らし、休暇は早めに計画しよう。' }
      ]
    }));
  })();

  /* ======================= 12. Launch Crunch Without Burnout ======================= */
  (function () {
    var DEVS = 4, WEEKS = 3, NORMAL = 40, CRUNCH = 50, NEED = 600;
    var CAP = DEVS * WEEKS * NORMAL;
    var REWORK = [0, 10, 20]; /* % of crunch hours lost to rework as people tire (example) */
    var EFF = REWORK.map(function (r) { return DEVS * CRUNCH * (100 - r) / 100; });
    var EFFSUM = EFF.reduce(function (s, x) { return s + x; }, 0);
    var MUST = 340, SHOULD = 80, COULD = 180;
    var PLAN = MUST + SHOULD, BUFH = CAP - PLAN;
    var PULSE_A = [8, 6, 4, 3], PULSE_B = [8, 7, 7, 7]; /* weekly team pulse survey, 1-10 (example) */
    if (CAP !== 480 || NEED - CAP !== 120 || DEVS * CRUNCH * WEEKS !== NEED || EFFSUM !== 540 || MUST + SHOULD + COULD !== NEED || BUFH !== 60)
      throw new Error('te-launch-crunch: data drifted');
    var PX = 0.55;
    var PXB = 0.7;
    var bar = function (id, x, y, h, cls, label, px) { return I(id, x, y, label, { w: Math.round(h * (px || PX)), h: 28, cls: 'tem4-hb ' + cls + ' hidden' }); };
    /* pulse mini charts: svg 150 x 70 */
    var pl = function (vals) { return vals.map(function (v, i) { return (i ? 'L' : 'M') + (10 + i * 43) + ' ' + (64 - v * 6); }).join(' '); };
    var spark = function (id, vals, cls) {
      return '<svg width="150" height="70" viewBox="0 0 150 70" aria-hidden="true"><line class="tem4-base" x1="6" y1="64" x2="146" y2="64"/>' +
        '<path id="' + id + '" class="tem4-sp ' + cls + '" d="' + pl(vals) + '" pathLength="1"/></svg>';
    };
    var AX = 24, BXX = 412, TOPY = 150;
    var aBars = EFF.map(function (e, i) {
      var full = DEVS * CRUNCH;
      return I('tem4-c-a' + i, AX + 10, TOPY + 30 + i * 36, F('第{0}週', i + 1) + ' <b id="tem4-c-av' + i + '"></b>', { w: 110, cls: 'tem4-wl hidden' }) +
        I('tem4-c-af' + i, AX + 120, TOPY + 30 + i * 36, '', { w: Math.round(full * PX * 0.9), h: 24, cls: 'tem4-wk hidden' }) +
        I('tem4-c-ar' + i, AX + 120 + Math.round(e * PX * 0.9), TOPY + 30 + i * 36, '', { w: Math.max(0, Math.round((full - e) * PX * 0.9)), h: 24, cls: 'tem4-rw hidden' });
    }).join('');
    var A_IDS = [0, 1, 2].map(function (i) { return 'tem4-c-a' + i + ' tem4-c-af' + i; }).join(' ');
    var AR_IDS = [1, 2].map(function (i) { return 'tem4-c-ar' + i; }).join(' ') + ' tem4-c-ar0';
    var ids = 'tem4-c-next tem4-c-need tem4-c-cap tem4-c-gap tem4-c-pa tem4-c-pb tem4-c-asum tem4-c-apulse tem4-c-must tem4-c-should tem4-c-buf tem4-c-could tem4-c-bsum tem4-c-call tem4-c-rec tem4-c-bpulse tem4-c-moral ' +
      A_IDS + ' ' + AR_IDS;

    var N = notes('te-launch-crunch', [
      ['h', '# 燃え尽きないリリース前の追い込み'],
      ['h2', 'PaperKiteのリリースまで3週間。仕事が収まらない'],
      ['', ''],
      ['g', '# 差の大きさを測る'],
      ['g1', '- 必要：600 hの仕事 · あるもの：4人 × 40 h × 3週間'],
      ['', ''],
      ['a', '# 案A：クランチ'],
      ['a1', '- 週50時間なら、書類上は差が埋まる'],
      ['a2', '- 疲れた人はミスをし、手戻りが追加の時間を食う'],
      ['a3', '- エネルギーは週ごとに落ち、不具合もリリースと一緒に出ていく'],
      ['', ''],
      ['b', '# 案B：スコープを削る（MoSCoW）'],
      ['b1', '- Must（必須）、Should（望ましい）、Could（できれば）、Won’t（今回はやらない）'],
      ['b2', '- Must＋Shouldを計画し、バッファを残す'],
      ['b3', '- Couldは次のリリースへ'],
      ['', ''],
      ['l', '# リリース週'],
      ['l1', '- オンコール当番：全員ではなく、1晩2人'],
      ['l2', '- リリース後に回復日と振り返り']
    ]);

    S.push(build({
      level: 'pro', id: 'te-launch-crunch', title: '燃え尽きないリリース前の追い込み', pillar: 'ケース', file: 'launch-crunch.md',
      tag: '仕事が締切に収まらないときは、<b>睡眠ではなくスコープを削る</b>。クランチの時間は手戻りに消えていきます。',
      N: N, ids: ids,
      html:
        bar('tem4-c-need', 150, 24, NEED, 'red', F('必要 {0} h', NEED)) +
        bar('tem4-c-cap', 150, 60, CAP, 'blue', F('あるもの {0} h', CAP)) +
        I('tem4-c-gap', 150 + Math.round(CAP * PX) + 6, 64, F('差 {0} h', NEED - CAP), { cls: 'tem4-tag red hidden' }) +
        I('tem4-c-pa', AX, TOPY, '<div class="hd">案A · クランチ、週50 h</div>', { w: 370, h: 236, cls: 'card red hidden' }) +
        I('tem4-c-pb', BXX, TOPY, '<div class="hd">案B · スコープを削る</div>', { w: 370, h: 236, cls: 'card green hidden' }) +
        aBars +
        I('tem4-c-asum', AX + 10, TOPY + 142, F('完成：{1} h中<b>{0} h</b>', EFFSUM, NEED), { w: 200, cls: 'tem4-small hidden' }) +
        I('tem4-c-apulse', AX + 210, TOPY + 132, spark('tem4-c-sa', PULSE_A, 'tem4-red') + '<div class="tem4-tiny">チームの調子 8 → 3</div>', { w: 150, cls: 'hidden' }) +
        bar('tem4-c-must', BXX + 12, TOPY + 32, MUST, 'green', F('Must {0} h', MUST), PXB) +
        bar('tem4-c-should', BXX + 12 + Math.round(MUST * PXB), TOPY + 32, SHOULD, 'blue', F('{0} h', SHOULD), PXB) +
        bar('tem4-c-buf', BXX + 12 + Math.round(PLAN * PXB), TOPY + 32, BUFH, 'amber tem4-bufb', '', PXB) +
        bar('tem4-c-could', BXX + 12, TOPY + 72, COULD, 'gray tem4-later', F('Could {0} h', COULD), PXB) +
        I('tem4-c-next', BXX + 18 + Math.round(COULD * PXB), TOPY + 76, '→ 次のリリース', { cls: 'tem4-tag gray hidden' }) +
        I('tem4-c-bsum', BXX + 12, TOPY + 112, F('計画{0} h ＋ バッファ{1} h ＝ <b>{2} h</b>、チームの持ち時間どおり', PLAN, BUFH, CAP), { w: 340, cls: 'tem4-small hidden' }) +
        I('tem4-c-call', BXX + 12, TOPY + 112, '<span class="chip">オンコール：1晩2人</span> <span class="chip">ほかの人は帰宅</span>', { w: 340, cls: 'tem4-chips hidden' }) +
        I('tem4-c-rec', BXX + 12, TOPY + 112, '<span class="chip green">回復日</span> <span class="chip">月曜に振り返り</span>', { w: 340, cls: 'tem4-chips hidden' }) +
        I('tem4-c-bpulse', BXX + 200, TOPY + 150, spark('tem4-c-sb', PULSE_B, 'tem4-green') + '<div class="tem4-tiny">チームの調子 8 → 7</div>', { w: 150, cls: 'hidden' }) +
        moral('tem4-c-moral', '睡眠ではなく、スコープを削ろう'),
      R: function (a, k, paint) {
        paint(a, vis(k, [[0, 'tem4-c-need tem4-c-cap tem4-c-gap'], [1, 'tem4-c-pa ' + A_IDS], [2, AR_IDS + ' tem4-c-asum'], [3, 'tem4-c-apulse'], [4, 'tem4-c-pb tem4-c-must'],
          [5, 'tem4-c-should tem4-c-buf'], [5, 'tem4-c-bsum', 6], [6, 'tem4-c-could tem4-c-next'], [7, 'tem4-c-call', 7], [8, 'tem4-c-rec tem4-c-bpulse'], [9, 'tem4-c-moral']]));
        EFF.forEach(function (e, i) { a.text('tem4-c-av' + i, k >= 2 ? e + ' h' : DEVS * CRUNCH + ' h'); });
        a.rm('tem4-c-sa', 'tem4-drawn'); if (k >= 3) a.add('tem4-c-sa', 'tem4-drawn');
        a.rm('tem4-c-sb', 'tem4-drawn'); if (k >= 8) a.add('tem4-c-sb', 'tem4-drawn');
      },
      steps: [
        { l: ['h', 'h2', 'g', 'g1'], say: F('PaperKiteのリリースまで{0}週間。残りの仕事には<b>{1} h</b>必要ですが、開発者{2}人の持ち時間は{3} h。{4} hの差があります。', WEEKS, NEED, DEVS, CAP, NEED - CAP), w: 4000 },
        { l: ['a', 'a1'], say: F('案A、<b>クランチ</b>：週{0}時間。{1} × {0} × {2} ＝ {3} h。書類上は差がなくなります。', CRUNCH, DEVS, WEEKS, NEED), w: 3800 },
        { l: ['a2'], say: F('しかし疲れた人はミスをします。手戻りが2週目の{0}%、3週目の{1}%を食い、本当の進捗は<b>{2} h</b>だけです。', REWORK[1], REWORK[2], EFFSUM), w: 4000 },
        { l: ['a3'], say: F('チームの調子は{0}から<b>{1}</b>に落ち、不具合はリリースと一緒に出ていき、次のスプリントは疲れ切った状態で始まります。', PULSE_A[0], PULSE_A[3]), w: 3800 },
        { l: ['b', 'b1'], say: F('案B、MoSCoWで<b>スコープを削る</b>。リリースに必須のものは{0} hです。', MUST) },
        { l: ['b2'], say: F('Should（{0} h）を加えると計画は{1} h。チームが本当に持っている{3} hの中に<b>{2} hのバッファ</b>が残ります。', SHOULD, PLAN, BUFH, CAP), w: 4000 },
        { l: ['b3'], say: F('Could（{0} h）は<b>次のリリース</b>へ。顧客には、小さくてもちゃんと動くリリースが届きます。', COULD) },
        { l: ['l', 'l1'], say: 'リリース週：1晩2人の<b>オンコール当番</b>。ほかの人はふつうの時間に帰ります。' },
        { l: ['l2'], say: F('リリース後：<b>回復日</b>と振り返り。調子は{0}を保ち、チームは次のスプリントに備えられます。', PULSE_B[3]), w: 3800 },
        { l: [], say: '<b>スコープを削ろう</b>、睡眠ではなく。' }
      ]
    }));
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'te-maker-manager': {
      facts: [['メイカーのスケジュール', '長く途切れない時間が必要な仕事：コーディング、執筆、デザイン'],
        ['マネージャーのスケジュール', '会議や意思決定のために1時間ずつ区切られた1日'],
        ['オフィスアワー', '質問を持ち込める決まった時間帯'],
        ['会議のまとめ配置', '会議をまとめて入れ、長い空きブロックを残すこと']],
      pitfalls: ['チームに伝えずにカレンダーを変え、締め出されたと感じさせること。',
        '「ちょっとだけ」の会議が毎週メイカーの半日に入り込むのを許すこと。',
        '同じ記録で前後を比べず、感覚で変化を判断すること。'],
      uses: ['「会議のない日」や「会議のない午前」を設けるエンジニアリングリーダー。',
        'タイムゾーンをまたぐチームが、重なる時間帯に会議をまとめる。'],
      interview: [{ q: 'リーダーとして、手を動かす仕事と管理をどう両立しますか？', a: '週を分けます。会議とオフィスアワーは決まった午後に、手を動かす仕事には集中できる半日を。チームとマネージャーに合意してもらい、簡単な時間の記録で結果を確かめます。' }]
    },
    'te-japan-overtime': {
      facts: [['36協定（サブロク協定）', '従業員が残業する前に必要な労使協定'],
        ['残業の上限（原則）', '月45 h、年360 h'],
        ['特別条項', '年6か月までに限り、厳しい上限の範囲内で、より多くの残業を認めるもの'],
        ['年5日の有給休暇', '年10日以上の年次有給休暇が付与される人は、年に少なくとも5日取得する必要がある']],
      pitfalls: ['上限を天井ではなく目標として扱うこと。',
        '仕事ではなく記録上の時間を減らすこと（記録されない残業は深刻な問題です）。',
        '有給休暇を年末まで残し、案件で取りにくくなること。'],
      uses: ['マネージャーが毎月チームの残業を追い、特別条項の月を使い切る前に手を打つ。',
        'チームでゴールデンウィーク、お盆、年末年始のまわりに休暇を計画する。'],
      interview: [{ q: 'チームの残業が増え続けています。どうしますか？', a: 'どこから来ているかを調べ、遅い仕様変更などの主な原因を直し、毎月上限と照らして時間を追い、全員が有給休暇を計画するようにします。詳しくは公式のルールと自社の規則で確認します。' }]
    },
    'te-launch-crunch': {
      facts: [['クランチ', '締切前に長く続く追加の労働時間'],
        ['手戻り', '最初に間違えた仕事をやり直すこと'],
        ['MoSCoW', 'Must（必須）、Should（望ましい）、Could（できれば）、Won’t（今回はやらない）'],
        ['オンコール当番', '問題に誰が対応するかの当番表。全員が対応しなくてすむ']],
      pitfalls: ['追加した時間のうち、どれだけが手戻りになるかを確かめずに時間を増やすこと。',
        'すべてを必須と呼び、削れるものがなくなること。',
        '終わりを決めずにクランチを続け、それが普通の働き方になること。'],
      uses: ['リリース計画：最後の数週間の前に、必須のものを顧客と合意する。',
        '障害の多いリリースを当番制で乗り切り、その後に回復の時間をとる。'],
      interview: [{ q: '締切は動かせず、仕事は収まりません。どうしますか？', a: '差の大きさを測り、関係者とMoSCoWでスコープを削り、バッファを残します。疲れたチームは手戻りを生むので、長いクランチは避けます。リリース週はオンコール当番にし、その後の回復も計画します。' }]
    }
  });
})();
