/* User Research track: Advanced lessons (level 'adv'): synthesis, bias / ethics / privacy, mixing methods.
 * Stage is 800 x 450 px. NOTES panel; steps find their note line by full text with `at`.
 * Every step calls view(a, k), which paints the whole picture for step k (deep links match playback).
 * Every class and id starts with uxr3- (CSS: advanced.css).
 * People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, svg = LL.svg, wire = LL.wire;
  var TONES = 'gray blue green red amber purple';
  var tone = function (a, ids, t) { a.rm(ids, TONES); if (t) a.add(ids, t); };
  var off = function (a, ids, hide) { if (hide) a.add(ids, 'uxr3-off'); else a.rm(ids, 'uxr3-off'); };
  var moral = function (id, text) { return I(id, 0, 398, '<span>' + text + '</span>', { w: 800, cls: 'moral hidden' }); };
  var finder = function (lines, name) {
    return function () {
      var out = [];
      for (var k = 0; k < arguments.length; k++) {
        var hit = lines.indexOf(arguments[k]);
        if (hit < 0) throw new Error(name + ': note line not found: ' + arguments[k]);
        out.push(hit);
      }
      return out.length === 1 ? out[0] : out;
    };
  };
  var steps = function (list, view) {
    return list.map(function (s, k) { return { line: s[0], say: s[1], wait: s[2] || 3400, run: function (a) { view(a, k); } }; });
  };
  var S = [];

  /* ======================= 7. From Notes to Insights ======================= */
  var syCode = [
    '# メモからインサイトへ',
    'インタビュー 8 件でメモの壁ができる',
    '',
    '# アフィニティマッピング',
    '- 付箋 1 枚に観察 1 つ',
    '- 似たメモをまとめる',
    '- 各グループに短い文で名前をつける',
    '',
    '# メモではなく人を数える',
    '- 「8 人中 6 人」は「メモがたくさん」に勝る',
    '- よく話す 1 人がグループを埋めることもある',
    '',
    '# インサイト = 何を + なぜ + だから何',
    '- 見たこと',
    '- なぜ起きるか',
    '- プロダクトにとっての意味',
    '',
    '# 根拠を残す',
    '- すべてのインサイトをメモと発言に結びつける'
  ];
  var syAt = finder(syCode, 'synthesis');
  var SY_PPL = 8;
  var SY = [
    { t: '帰りの電車で夕食を決める', p: 1, c: 0 },
    { t: '料金ページを 3 回読んだ', p: 3, c: 1 },
    { t: '鍋をたくさん洗うのが嫌', p: 2, c: 2 },
    { t: '18 時に冷蔵庫を確認する', p: 2, c: 0 },
    { t: 'スーパーと比べていた', p: 3, c: 1 },
    { t: '金曜まで予定なし', p: 4, c: 0 },
    { t: '隠れた料金を質問した', p: 3, c: 1 },
    { t: '店でレシピを選ぶ', p: 5, c: 0 },
    { t: 'ワンポット料理を選ぶ', p: 5, c: 2 },
    { t: 'まず無料体験したい', p: 6, c: 1 },
    { t: '特売品で料理する', p: 7, c: 0 },
    { t: '17 時に子どもに聞く', p: 8, c: 0 }
  ];
  var SY_CL = [
    { h: '夕食は直前に決まる', notes: 'メモ 6 件', ppl: '8 人中 6 人', nN: 6, nP: 6, tone: 'blue' },
    { h: '料金がわかりにくい', notes: 'メモ 4 件', ppl: '8 人中 2 人', nN: 4, nP: 2, tone: 'amber' },
    { h: '片付けが面倒', notes: 'メモ 2 件', ppl: '8 人中 2 人', nN: 2, nP: 2, tone: 'green' }
  ];
  SY_CL.forEach(function (c, ci) {
    var mine = SY.filter(function (n) { return n.c === ci; });
    var ppl = {}; mine.forEach(function (n) { ppl[n.p] = 1; });
    if (mine.length !== c.nN || Object.keys(ppl).length !== c.nP) throw new Error('synthesis: data drifted');
  });
  if (SY.length !== 12) throw new Error('synthesis: data drifted');
  /* scattered start positions and cluster positions */
  var syHome = SY.map(function (n, i) { var col = i % 4, row = Math.floor(i / 4); return [28 + col * 190 + (row % 2 ? 40 : 0) + (i * 37 % 23), 40 + row * 92 + (i * 53 % 29)]; });
  var syIdx = [0, 0, 0];
  var syGroup = SY.map(function (n) { var j = syIdx[n.c]++; return [20 + n.c * 262 + (j % 2) * 122, 76 + Math.floor(j / 2) * 60]; });
  var syHtml = SY.map(function (n, i) {
    return I('uxr3-sy-n' + i, syHome[i][0], syHome[i][1], '<span>' + n.t + '</span><b>P' + n.p + '</b>', { w: 116, cls: 'uxr3-note hidden' });
  }).join('') + SY_CL.map(function (c, ci) {
    return I('uxr3-sy-h' + ci, 20 + ci * 262, 30, c.h, { w: 240, cls: 'uxr3-gh ' + c.tone + ' hidden' }) +
      I('uxr3-sy-c' + ci, 20 + ci * 262, 262, '', { w: 240, cls: 'uxr3-cnt hidden' });
  }).join('');
  var SY_IDS = SY.map(function (n, i) { return 'uxr3-sy-n' + i; });
  var SY_ALL = SY_IDS.join(' ') + ' uxr3-sy-h0 uxr3-sy-h1 uxr3-sy-h2 uxr3-sy-c0 uxr3-sy-c1 uxr3-sy-c2 uxr3-sy-ins uxr3-sy-moral';
  S.push({
    level: 'adv', id: 'synthesis', title: 'メモからインサイトへ', pillar: '統合・分析', file: 'synthesis.md',
    tag: 'メモをまとめ、<b>メモではなく人を数え</b>、何をすべきかを示すインサイトを書きます。',
    code: syCode.join('\n'),
    html: syHtml +
      I('uxr3-sy-ins', 20, 300, '<div class="uxr3-ins"><div><b>何を</b>8 人中 6 人が 17 時以降に夕食を決める</div>' +
        '<div id="uxr3-sy-why"><b>なぜ</b>仕事が遅く終わり、予定が毎日変わる</div><div id="uxr3-sy-so"><b>だから何</b>週間プランではなく「今夜の 15 分」を売る</div></div>' +
        '<div class="uxr3-cap" id="uxr3-sy-ev">根拠：6 人からのメモ 6 件 · 発言 3 件</div>', { w: 760, cls: 'card purple hidden' }) +
      moral('uxr3-sy-moral', '人を数え、根拠を残し、意味を言う'),
    steps: steps([
      [syAt('# メモからインサイトへ', 'インタビュー 8 件でメモの壁ができる'), 'インタビュー 8 件のあとには<b>メモの壁</b>が残ります。そのままでは、まだ何も語りません。', 3200],
      [syAt('# アフィニティマッピング', '- 付箋 1 枚に観察 1 つ'), 'メモ 1 枚には<b>観察 1 つ</b>と発言した参加者だけを書きます。だから自由に動かせます。'],
      [syAt('- 似たメモをまとめる'), 'チームは似たメモを<b>グループ</b>にまとめます。グループを事前に決める人はいません。', 3600],
      [syAt('- 各グループに短い文で名前をつける'), '各グループには「料金」のような単語ではなく、<b>文で名前</b>をつけます。'],
      [syAt('# メモではなく人を数える'), '料金のグループは大きく見えます：<b>メモ 4 件</b>。これが一番の問題でしょうか？', 3200],
      [syAt('- 「8 人中 6 人」は「メモがたくさん」に勝る', '- よく話す 1 人がグループを埋めることもある'), '人を数えます：料金のメモ 4 件のうち 3 件は <b>P3</b> 1 人のものです。8 人中 2 人だけで、夕食を直前に決めるのは 8 人中 6 人です。', 4200],
      [syAt('# インサイト = 何を + なぜ + だから何', '- 見たこと'), '次に<b>インサイト</b>を書きます。まず見たこと：8 人中 6 人が 17 時以降に夕食を決めます。', 3600],
      [syAt('- なぜ起きるか', '- プロダクトにとっての意味'), '<b>なぜ</b>起きるか、そして<b>だから何</b>を加えます：プロダクトは週の計画ではなく、今夜を助けるべきです。', 3800],
      [syAt('# 根拠を残す', '- すべてのインサイトをメモと発言に結びつける'), 'インサイトを<b>根拠</b>に結びつけます：6 件のメモとその発言です。誰でも確認できます。'],
      [syAt('インタビュー 8 件でメモの壁ができる'), '<b>人</b>を数え、根拠を残し、意味を言いましょう。']
    ], function (a, k) {
      var on = SY_IDS.slice();
      if (k >= 3) on.push('uxr3-sy-h0', 'uxr3-sy-h1', 'uxr3-sy-h2');
      if (k >= 4) on.push('uxr3-sy-c0', 'uxr3-sy-c1', 'uxr3-sy-c2');
      if (k >= 6) on.push('uxr3-sy-ins');
      if (k >= 9) on.push('uxr3-sy-moral');
      a.hide(SY_ALL); a.show(on.join(' '));
      SY.forEach(function (n, i) {
        var id = 'uxr3-sy-n' + i, pos = k >= 2 ? syGroup[i] : syHome[i];
        a.move(id, pos[0], pos[1]);
        tone(a, id, k >= 2 ? SY_CL[n.c].tone : 'amber');
        a.rm(id, 'glow uxr3-loud');
        if (k === 1 && i === 0) a.add(id, 'glow');
        if (k === 5 && n.p === 3) a.add(id, 'uxr3-loud');
        if (k === 8 && n.c === 0) a.add(id, 'glow');
      });
      SY_CL.forEach(function (c, ci) {
        a.text('uxr3-sy-c' + ci, k >= 5 ? c.notes + ' · <b>' + c.ppl + '</b>' : c.notes);
        a.rm('uxr3-sy-c' + ci, 'uxr3-big uxr3-win');
        if (k === 4 && ci === 1) a.add('uxr3-sy-c' + ci, 'uxr3-big');
        if (k >= 5 && ci === 0) a.add('uxr3-sy-c' + ci, 'uxr3-win');
      });
      off(a, 'uxr3-sy-why uxr3-sy-so', k < 7);
      off(a, 'uxr3-sy-ev', k < 8);
    })
  });

  /* ======================= 8. Bias, Ethics and Privacy ======================= */
  var beCode = [
    '# バイアス・倫理・プライバシー',
    '偏ったサンプルや雑なデータは信頼を壊す',
    '',
    '# サンプリングバイアス',
    '- ファンやヘビーユーザーだけを集める',
    '- 新規・常連・離脱ユーザーを混ぜる',
    '',
    '# 確証バイアス',
    '- 計画を支持する点だけに気づく',
    '- 2 人目がメモを読み直す',
    '- 何があれば間違いとわかるかを書いておく',
    '',
    '# 同意',
    '- 目的、記録する内容、誰が見るかを伝える',
    '- いつでも理由なくやめられる',
    '',
    '# 個人データを守る',
    '- 必要なものだけ集める',
    '- 名前の代わりに P1、P2… を使う',
    '- 録画の元データは決めた日に削除する',
    '- 日本：個人情報保護法が適用される。公式ガイダンスを確認'
  ];
  var beAt = finder(beCode, 'bias-ethics');
  var BE_BAD = { power: 8 }, BE_MIX = { fresh: 3, regular: 3, lapsed: 2 };
  var BE_FOR = 9, BE_AG1 = 1, BE_AG2 = 6, BE_DAYS = 90;
  if (BE_BAD.power !== BE_MIX.fresh + BE_MIX.regular + BE_MIX.lapsed || BE_AG2 <= BE_AG1 || BE_FOR + BE_AG2 !== 15) throw new Error('bias-ethics: data drifted');
  var beSq = '';
  for (var q = 0; q < 8; q++) beSq += '<i class="uxr3-sq" id="uxr3-be-q' + q + '"></i>';
  var BE_STAGE = ['1 · 募集', '2 · セッション', '3 · メモ', '4 · 保管'];
  var bePipe = BE_STAGE.map(function (t, i) { return I('uxr3-be-p' + i, 20 + i * 195, 26, t, { w: 175, cls: 'uxr3-stage hidden' }); }).join('') +
    svg([0, 1, 2].map(function (i) { return wire('uxr3-be-w' + i, 'M ' + (197 + i * 195) + ' 45 L ' + (213 + i * 195) + ' 45', { cls: 'hidden' }); }).join(''));
  var BE_ALL = 'uxr3-be-p0 uxr3-be-p1 uxr3-be-p2 uxr3-be-p3 uxr3-be-w0 uxr3-be-w1 uxr3-be-w2 uxr3-be-rec uxr3-be-con uxr3-be-tal uxr3-be-sto uxr3-be-appi uxr3-be-moral';
  S.push({
    level: 'adv', id: 'bias-ethics', title: 'バイアス・倫理・プライバシー', pillar: '倫理', file: 'bias-ethics.md',
    tag: '公平なサンプル、根拠の正直な読み取り、<b>本当の同意</b>、そして個人データの慎重な扱い。',
    code: beCode.join('\n'),
    html: bePipe +
      I('uxr3-be-rec', 20, 82, '<div class="hd">募集した人</div><div class="uxr3-sqs">' + beSq + '</div><div class="uxr3-lab" id="uxr3-be-rl"></div>', { w: 175, cls: 'card red hidden' }) +
      I('uxr3-be-con', 215, 82, '<div class="hd">同意</div><div class="uxr3-li">✓ 目的</div><div class="uxr3-li">✓ 記録する内容</div><div class="uxr3-li">✓ 誰が見るか</div><div class="uxr3-li">✓ いつでも中止可</div>', { w: 175, cls: 'card green hidden' }) +
      I('uxr3-be-tal', 410, 82, '<div class="hd">記録した根拠</div>' +
        '<div class="uxr3-trow"><span>計画に賛成</span><b>' + BE_FOR + '</b></div><div class="uxr3-trow"><span>反対</span><b id="uxr3-be-ag"></b></div><div class="uxr3-lab" id="uxr3-be-tl"></div>', { w: 175, cls: 'card amber hidden' }) +
      I('uxr3-be-sto', 605, 82, '<div class="hd">保管された記録</div><div class="uxr3-rec" id="uxr3-be-raw"><div>田中 愛子</div><div>aiko@example.com</div><div>34 歳 · 世田谷</div></div>' +
        '<div class="uxr3-rec uxr3-safe" id="uxr3-be-anon"><div>P4</div><div>親、30 代</div><div>録画：削除まで ' + BE_DAYS + ' 日</div></div>', { w: 175, cls: 'card red hidden' }) +
      I('uxr3-be-appi', 20, 330, '<span class="chip purple">日本：個人情報の保護に関する法律（個人情報保護法）</span> <span class="chip gray">学習用 · 公式ガイダンスを確認</span>', { w: 760, cls: 'uxr3-chips hidden' }) +
      moral('uxr3-be-moral', '公平なサンプル、正直な読み取り、本当の同意、最小限のデータ'),
    steps: steps([
      [beAt('# バイアス・倫理・プライバシー', '偏ったサンプルや雑なデータは信頼を壊す'), '調査は 4 つの段階を通ります。どこかでバイアスや雑なデータ管理があると、<b>結果</b>や人々の信頼が壊れます。', 3600],
      [beAt('# サンプリングバイアス', '- ファンやヘビーユーザーだけを集める'), 'チームは最もアクティブなユーザーから募集しました：<b>8 人中 8 人がヘビーユーザー</b>です。新規の人が迷う点は見えません。', 3800],
      [beAt('- 新規・常連・離脱ユーザーを混ぜる'), 'より公平なサンプル：<b>新規 3 人、常連 3 人、離脱 2 人</b>。離れた人こそ多くを教えてくれます。', 3600],
      [beAt('# 確証バイアス', '- 計画を支持する点だけに気づく'), 'リードリサーチャーは計画に<b>賛成 9 点</b>、反対はわずか 1 点を記録しました。怪しい数字です。', 3600],
      [beAt('- 2 人目がメモを読み直す', '- 何があれば間違いとわかるかを書いておく'), '2 人目がメモを読み直すと、<b>反対 6 点</b>が見つかりました。何があれば考えを変えるかを事前に決めておきましょう。', 4000],
      [beAt('# 同意', '- 目的、記録する内容、誰が見るかを伝える', '- いつでも理由なくやめられる'), '<b>同意</b>は明確で自由なものに：目的、記録する内容、誰が見るか、そしていつでもやめられること。', 3800],
      [beAt('# 個人データを守る', '- 必要なものだけ集める'), '保管された記録には名前、メール、住所の地域があります。その多くは調査に<b>不要</b>です。', 3600],
      [beAt('- 名前の代わりに P1、P2… を使う', '- 録画の元データは決めた日に削除する'), '必要なものだけ残します：名前の代わりに <b>P4</b>、おおまかなプロフィール、録画の元データは 90 日後に削除。', 3800],
      [beAt('- 日本：個人情報保護法が適用される。公式ガイダンスを確認'), '日本では、個人データは<b>個人情報保護法</b>の対象です。これは一般的な学習用の説明です。公式ガイダンスと自社の規程を確認してください。', 3800],
      [beAt('偏ったサンプルや雑なデータは信頼を壊す'), '公平なサンプル、正直な読み取り、<b>本当の同意</b>、最小限のデータ。']
    ], function (a, k) {
      var on = ['uxr3-be-p0', 'uxr3-be-p1', 'uxr3-be-p2', 'uxr3-be-p3', 'uxr3-be-w0', 'uxr3-be-w1', 'uxr3-be-w2'];
      if (k >= 1) on.push('uxr3-be-rec');
      if (k >= 3) on.push('uxr3-be-tal');
      if (k >= 5) on.push('uxr3-be-con');
      if (k >= 6) on.push('uxr3-be-sto');
      if (k >= 8) on.push('uxr3-be-appi');
      if (k >= 9) on.push('uxr3-be-moral');
      a.hide(BE_ALL); a.show(on.join(' '));
      a.rm('uxr3-be-w0 uxr3-be-w1 uxr3-be-w2', 'drawn'); a.draw('uxr3-be-w0 uxr3-be-w1 uxr3-be-w2');
      var cols = k >= 2 ? ['blue', 'blue', 'blue', 'purple', 'purple', 'purple', 'amber', 'amber'] : ['purple', 'purple', 'purple', 'purple', 'purple', 'purple', 'purple', 'purple'];
      cols.forEach(function (c, i) { tone(a, 'uxr3-be-q' + i, c); });
      a.text('uxr3-be-rl', k >= 2 ? '新規 3 · 常連 3 · 離脱 2' : '8 人中 8 人がヘビーユーザー');
      tone(a, 'uxr3-be-rec', k >= 2 ? 'green' : 'red');
      a.text('uxr3-be-ag', String(k >= 4 ? BE_AG2 : BE_AG1));
      a.text('uxr3-be-tl', k >= 4 ? '2 人目が読み直した後' : '読み手 1 人だけ');
      tone(a, 'uxr3-be-tal', k >= 4 ? 'green' : 'amber');
      off(a, 'uxr3-be-raw', k >= 7); off(a, 'uxr3-be-anon', k < 7);
      tone(a, 'uxr3-be-sto', k >= 7 ? 'green' : 'red');
      [0, 1, 2, 3].forEach(function (i) { a.rm('uxr3-be-p' + i, 'uxr3-act'); });
      var act = { 1: 0, 2: 0, 3: 2, 4: 2, 5: 1, 6: 3, 7: 3 }[k];
      if (act !== undefined) a.add('uxr3-be-p' + act, 'uxr3-act');
    })
  });

  /* ======================= 9. What vs Why: Mixing Methods ======================= */
  var mxCode = [
    '# 何となぜ：手法を組み合わせる',
    '数字は「どこ」を、人は「なぜ」を示す',
    '',
    '# ステップ 1：分析で離脱箇所を見つける',
    '- 登録ファネル：開始 10,000、完了 3,410',
    '- 最大の離脱は住所のステップ',
    '',
    '# ステップ 2：そのステップで人を観察する',
    '- 6 セッション：4 人が郵便番号で止まった',
    '- 全角数字で入力し、フォームが受け付けなかった',
    '',
    '# ステップ 3：直して測る',
    '- 全角・半角の両方を受け付け、郵便番号から住所を自動入力',
    '- A/B テスト：完了率 34.1% → 41.0%',
    '',
    '# トライアンギュレーション',
    '- 一致する 2 つの手法は 1 つの手法に勝る'
  ];
  var mxAt = finder(mxCode, 'mixed-methods');
  var MX = [10000, 8200, 4100, 3690, 3410];
  var MX_LBL = ['開始', 'メール', '住所', '支払い', '完了'];
  var MX_DROP = MX.map(function (v, i) { return i ? Math.round((1 - v / MX[i - 1]) * 100) : 0; });
  var MX_RATE = Math.round(MX[4] / MX[0] * 1000) / 10, MX_B = 41.0;
  var MX_SES = 6, MX_STUCK = 4;
  if (MX_DROP.join() !== '0,18,50,10,8' || MX_RATE !== 34.1 || MX_DROP.indexOf(Math.max.apply(null, MX_DROP)) !== 2) throw new Error('mixed-methods: data drifted');
  var fmt = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var mxRows = MX.map(function (v, i) {
    return '<div class="uxr3-frow" id="uxr3-mx-r' + i + '"><span>' + MX_LBL[i] + '</span><div class="uxr3-track"><i class="uxr3-fill" id="uxr3-mx-b' + i + '"></i></div><b>' + fmt(v) + '</b><em id="uxr3-mx-d' + i + '">' + (i ? '−' + MX_DROP[i] + '%' : '') + '</em></div>';
  }).join('');
  var mxAv = '';
  for (var s = 0; s < MX_SES; s++) mxAv += '<i class="uxr3-av" id="uxr3-mx-a' + s + '">P' + (s + 1) + '</i>';
  var MX_ALL = 'uxr3-mx-fun uxr3-mx-why uxr3-mx-ses uxr3-mx-form uxr3-mx-ab uxr3-mx-tri uxr3-mx-moral';
  S.push({
    level: 'adv', id: 'mixed-methods', title: '何となぜ：手法を組み合わせる', pillar: 'ミックスメソッド', file: 'mixed-methods.md',
    tag: '分析は人が<b>どこで</b>離脱するかを、観察は<b>なぜ</b>かを、A/B テストは修正が効くかを示します。',
    code: mxCode.join('\n'),
    html:
      I('uxr3-mx-fun', 20, 26, '<div class="hd">登録ファネル · 直近 30 日</div>' + mxRows, { w: 400, cls: 'card blue hidden' }) +
      I('uxr3-mx-why', 20, 232, '<span class="chip amber">分析が示すのは「どこ」、「なぜ」ではない</span>', { w: 400, cls: 'uxr3-chips hidden' }) +
      I('uxr3-mx-ses', 440, 26, '<div class="hd">ユーザビリティテスト 6 回</div><div class="uxr3-avs">' + mxAv + '</div><div class="uxr3-cap">6 人中 4 人が郵便番号で停止</div>', { w: 340, cls: 'card purple hidden' }) +
      I('uxr3-mx-form', 440, 138, '<div class="hd">住所のステップ</div><div class="uxr3-fl">郵便番号 〒</div>' +
        '<div class="uxr3-in uxr3-err" id="uxr3-mx-in0">１２３－４５６７</div><div class="uxr3-msg" id="uxr3-mx-e">✗ 正しい郵便番号を入力してください</div>' +
        '<div class="uxr3-in uxr3-okin" id="uxr3-mx-in1">123-4567 ✓</div><div class="uxr3-msg uxr3-good" id="uxr3-mx-f">✓ 住所を自動入力しました</div>', { w: 340, cls: 'card red hidden' }) +
      I('uxr3-mx-ab', 440, 280, '<div class="hd">A/B テスト · 完了率</div>' +
        '<div class="uxr3-frow"><span>A · 旧</span><div class="uxr3-track"><i class="uxr3-fill gray" id="uxr3-mx-ab0"></i></div><b>' + MX_RATE + '%</b></div>' +
        '<div class="uxr3-frow"><span>B · 修正版</span><div class="uxr3-track"><i class="uxr3-fill green" id="uxr3-mx-ab1"></i></div><b>' + MX_B.toFixed(1) + '%</b></div>', { w: 340, cls: 'card green hidden' }) +
      I('uxr3-mx-tri', 20, 290, '<span class="chip blue">分析：どこ</span> <span class="chip purple">セッション：なぜ</span> <span class="chip green">A/B テスト：効いたか？</span>', { w: 400, cls: 'uxr3-chips hidden' }) +
      moral('uxr3-mx-moral', '数字が問題を見つけ、人が説明し、テストが修正を証明する'),
    steps: steps([
      [mxAt('# 何となぜ：手法を組み合わせる', '数字は「どこ」を、人は「なぜ」を示す', '# ステップ 1：分析で離脱箇所を見つける'), 'Kumo Kitchen の登録に問題があります。ステップ 1：分析で<b>ファネル</b>を見ます。', 3200],
      [mxAt('- 登録ファネル：開始 10,000、完了 3,410'), '開始した <b>10,000</b> 人のうち、完了したのは <b>3,410</b> 人だけ：完了率 34.1% です。'],
      [mxAt('- 最大の離脱は住所のステップ'), '最大の離脱は<b>住所のステップ</b>です：たどり着いた人の半分が去ります。', 3600],
      [mxAt('数字は「どこ」を、人は「なぜ」を示す'), 'でも分析では<b>なぜ</b>かはわかりません。フォームか、料金か、それとも別の何かか？'],
      [mxAt('# ステップ 2：そのステップで人を観察する', '- 6 セッション：4 人が郵便番号で止まった'), 'ステップ 2：そのステップで 6 回のユーザビリティテスト。<b>6 人中 4 人</b>が郵便番号の欄で止まります。', 3600],
      [mxAt('- 全角数字で入力し、フォームが受け付けなかった'), '日本語キーボードで郵便番号を<b>全角数字</b>で入力すると、フォームが無効だと表示します。', 3800],
      [mxAt('# ステップ 3：直して測る', '- 全角・半角の両方を受け付け、郵便番号から住所を自動入力'), '修正：<b>全角・半角の両方</b>を受け付け、郵便番号から住所を自動入力します。', 3600],
      [mxAt('- A/B テスト：完了率 34.1% → 41.0%'), 'ステップ 3：差を信頼できるだけの人数で <b>A/B テスト</b>。完了率は 34.1% から 41.0% に上がります。', 3800],
      [mxAt('# トライアンギュレーション', '- 一致する 2 つの手法は 1 つの手法に勝る'), '3 つの手法で 1 つのストーリー。手法が<b>一致</b>すれば、自信を持って動けます。'],
      [mxAt('数字は「どこ」を、人は「なぜ」を示す'), '数字が問題を見つけ、<b>人が説明し</b>、テストが修正を証明します。']
    ], function (a, k) {
      var on = ['uxr3-mx-fun'];
      if (k >= 3) on.push('uxr3-mx-why');
      if (k >= 4) on.push('uxr3-mx-ses');
      if (k >= 5) on.push('uxr3-mx-form');
      if (k >= 7) on.push('uxr3-mx-ab');
      if (k >= 8) on.push('uxr3-mx-tri');
      if (k >= 9) on.push('uxr3-mx-moral');
      a.hide(MX_ALL); a.show(on.join(' '));
      MX.forEach(function (v, i) {
        a.css('uxr3-mx-b' + i, 'width', k >= 1 ? (v / MX[0] * 100).toFixed(1) + '%' : (i ? '0%' : '100%'));
        off(a, 'uxr3-mx-d' + i, k < 2);
        a.rm('uxr3-mx-r' + i, 'uxr3-hit');
      });
      if (k >= 2) a.add('uxr3-mx-r2', 'uxr3-hit');
      for (var i = 0; i < MX_SES; i++) { a.rm('uxr3-mx-a' + i, 'uxr3-stuck'); if (k >= 4 && i < MX_STUCK) a.add('uxr3-mx-a' + i, 'uxr3-stuck'); }
      var fixed = k >= 6;
      off(a, 'uxr3-mx-in0 uxr3-mx-e', fixed); off(a, 'uxr3-mx-in1 uxr3-mx-f', !fixed);
      tone(a, 'uxr3-mx-form', fixed ? 'green' : 'red');
      a.css('uxr3-mx-ab0', 'width', k >= 7 ? MX_RATE * 2 + '%' : '0%');
      a.css('uxr3-mx-ab1', 'width', k >= 7 ? MX_B * 2 + '%' : '0%');
    })
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'synthesis': {
      facts: [
        ['アフィニティマッピング', '観察をボトムアップでテーマにまとめること。付箋やデジタルホワイトボードを使うことが多い'],
        ['テーマ', '複数の参加者に共通して現れるパターン'],
        ['インサイト', '見たこと + なぜ起きるか + プロダクトにとっての意味'],
        ['人数で数える頻度', 'パターンに言及したメモの数ではなく、それを示した参加者の数を数える'],
        ['リサーチリポジトリ', '根拠へのリンク付きで調査結果を共有・検索できる保管場所']
      ],
      pitfalls: [
        'すでに信じているカテゴリから始めて、そこを埋めてしまう。',
        'よく話す 1 人の参加者にテーマを支配させてしまう。',
        '「だから何」がなく、事実を並べただけの「インサイト」を書く。',
        'インタビュー 8 件の割合を、アンケートのデータのように見せる。'
      ],
      uses: [
        '1 週間分のインタビューを 1 ページの要約にまとめる。',
        '実際の根拠からペルソナやジャーニーマップを作る。',
        '根拠に結びついた調査結果をプロダクトの意思決定やバックログに生かす。'
      ],
      interview: [
        { q: 'インタビューのメモからどのようにインサイトを導きますか？', a: 'メモを 1 つずつの観察に分け、ボトムアップでまとめ、グループに文で名前をつけ、テーマごとに参加者数を数え、根拠と結びつけて「何を・なぜ・だから何」を書きます。' },
        { q: 'ある参加者が料金について 10 回話しました。料金が最大のテーマですか？', a: 'そうとは限りません。発言の回数ではなく人を数えます。8 人中 1〜2 人だけなら少数意見で、記録する価値はあっても主要な発見ではありません。' }
      ]
    },
    'bias-ethics': {
      facts: [
        ['サンプリングバイアス', '調査した人々が、本当に知りたい人々と系統的に異なること'],
        ['確証バイアス', 'すでに信じていることを支持する根拠ばかりに気づき、覚えてしまうこと'],
        ['インフォームドコンセント', '目的・記録・利用方法・中止できる権利を説明したうえでの、明確で自由な同意'],
        ['データ最小化', '必要な個人データだけを、必要な期間だけ集めて保管すること'],
        ['個人情報保護法（日本）', '日本の「個人情報の保護に関する法律」。個人データの取り扱いのルール（公式ガイダンスを確認）']
      ],
      pitfalls: [
        '手軽だからと同僚やファンを募集する。',
        '顔や名前が映った録画をオープンなチャットで共有する。',
        '「念のため」と録画の元データを永久に保管する。',
        'やめたい人にセッションを続けるよう圧力をかける。'
      ],
      uses: [
        '毎回の調査の前に同意書とデータ計画を見直す。',
        'リサーチリポジトリでは仮名化したメモ（P1、P2…）を使う。',
        '2 人で一緒に分析して、1 人のバイアスを減らす。'
      ],
      interview: [
        { q: '調査のバイアスをどう減らしますか？', a: '対象ユーザーに合うサンプルを集め、中立的な質問を使い、2 人目にデータを読んでもらい、仮説が間違いとわかる条件を事前に書いておきます。' },
        { q: '調査後、セッションの録画をどう扱いますか？', a: 'アクセスを制限して保管し、名前の代わりに参加者コードを使い、短いクリップは同意がある場合だけ共有し、元データは計画で決めた日に削除します。社内規程と現地の法律に従います。' }
      ]
    },
    'mixed-methods': {
      facts: [
        ['ファネル', 'フローの各ステップを通過する人の割合'],
        ['ミックスメソッド', '1 つの問いに答えるために定量と定性の手法を組み合わせること'],
        ['トライアンギュレーション', '2 つ以上の独立した情報源で発見を確かめること'],
        ['A/B テスト', 'バージョン A と B をランダムに見せて指標を比べる。信頼できる結果には十分な人数が必要'],
        ['全角数字', '日本語入力では全角数字（１２３）になりやすい。フォームは両方の幅を受け付けるべき']
      ],
      pitfalls: [
        '分析だけから「なぜ」を推測し、間違った修正を作る。',
        'A/B テストを短すぎる期間や少なすぎる人数で行い、偶然の差を信じる。',
        '明確な問いなしにセッションを観察し、何も変わらない。',
        '全角文字のような現地の入力習慣を無視する。'
      ],
      uses: [
        '決済や登録の離脱を改善する。',
        'ダッシュボードの指標の急な変化を説明する。',
        '全員に公開する前にリデザインを検証する。'
      ],
      interview: [
        { q: '分析で、あるステップの大きな離脱が見つかりました。次に何をしますか？', a: 'そのステップを数人に使ってもらって理由を学び、修正案を作り、A/B テストや前後比較で確かめます。' },
        { q: 'なぜ定性と定量の調査を組み合わせるのですか？', a: '数字は「どこ」と「どれだけ」を、観察は「なぜ」を示します。組み合わせることで、自信満々の誤った結論のリスクが下がります。' }
      ]
    }
  });
})();
