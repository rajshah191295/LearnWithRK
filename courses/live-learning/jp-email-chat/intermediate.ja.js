/* Japanese Email & Chat Writing track: Intermediate lessons (level 'mid'): request emails, replies,
 * subject lines and attachments, Slack and Teams basics. Uses the stage kit window.TJPEC from core.js.
 * Stage is 800 x 450 px. Steps find their note line by its Japanese key (text before " ·").
 * Every step paints its full end state. Every class and id starts with tjpemailcha- (CSS: intermediate.css).
 * All Japanese sentences are original. People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var K = window.TJPEC;
  var I = K.I, P = K.P, paint = K.paint, jp = K.jp;
  var S = [];

  /* ======================= 4. Writing a request email ======================= */
  var Q = P + 'rq-';
  var RQ_D = [2027, 1, 15];
  var RQ_DATE = K.jd(RQ_D[0], RQ_D[1], RQ_D[2]);
  if (RQ_DATE !== '1月15日（金）') throw new Error('request-email: date data');
  var rqCode = [
    '# 依頼は4つのパーツで',
    '前置き · クッション言葉：お忙しいところ恐れ入りますが',
    '依頼 · 頼むこと：〜いただけますでしょうか',
    '期限 · いつまでに： ' + RQ_DATE + 'までに',
    '理由 · なぜ、短く1行で：〜のため',
    '',
    '# クッション言葉',
    'お手数ですが · 手間をかけてすみませんが',
    '恐れ入りますが · 頼むのは申し訳ないのですが',
    '可能でしたら · もしできれば',
    '',
    '# 直接的からやわらかへ',
    'してください · 指示：顧客には直接的すぎる',
    'していただけますか · 丁寧な依頼',
    'していただけますでしょうか · よりやわらかい',
    'していただけますと幸いです · 最もやわらかい、書き言葉向け',
    '',
    '# 日付',
    '曜日 · 必ず曜日を添える'
  ];
  var rqAt = K.finder(rqCode, 'request-email');
  var PZ = {
    bare: ['資料を送ってください。', '指示', 'red'],
    ask: ['資料をお送りいただけますか。', '丁寧な依頼', 'blue'],
    soft: ['資料をお送りいただけますでしょうか。', 'よりやわらかい依頼', 'purple'],
    soft2: ['資料をお送りいただけますでしょうか。', '依頼', 'purple'],
    cush: ['お忙しいところ恐れ入りますが、', 'クッション言葉', 'green'],
    date: [RQ_DATE + 'までに', '期限 ＋ 曜日', 'amber'],
    why: ['社内の検討会議で使うため、', '理由', 'gray']
  };
  /* formality of each version, 0-100; the meter must rise as the request softens */
  var RQ_LV = [30, 55, 72, 84, 84, 86];
  for (var qi = 1; qi < RQ_LV.length; qi++) if (RQ_LV[qi] < RQ_LV[qi - 1]) throw new Error('request-email: meter data');
  /* the four endings: ending, reading, note, meter value */
  var RQ_END = [
    ['してください', 'shite kudasai', '指示', 30],
    ['していただけますか', 'shite itadakemasu ka', '丁寧な依頼', 55],
    ['していただけますでしょうか', 'shite itadakemasu deshō ka', 'よりやわらかい', 72],
    ['していただけますと幸いです', 'shite itadakemasu to saiwai desu', '最もやわらかい（書き言葉）', 90]
  ];
  RQ_END.forEach(function (e) { rqAt(e[0] + ' ·'); });
  var RQ_ROWS = [
    { t: '宛名', tt: 'blue', j: 'あおぞらフーズ株式会社　営業部　高橋様' },
    { gap: 1 }, { t: '挨拶', tt: 'green', j: 'いつもお世話になっております。クモワークスのマーティンです。' },
    { gap: 1 }, { t: '本文', tt: 'amber', j: '新店舗の売上データの件でご連絡いたしました。' },
    { t: '本文', tt: 'amber', j: '社内の検討会議で使うため、お忙しいところ恐れ入りますが、', e: '理由 ＋ クッション言葉', s: 'on' },
    { t: '本文', tt: 'amber', j: RQ_DATE + 'までにお送りいただけますと幸いです。', e: '期限 ＋ 最もやわらかい依頼', s: 'on' },
    { gap: 1 }, { t: '結び', tt: 'green', j: 'よろしくお願いいたします。' }
  ];
  var RQ_ALL = [Q + 'line', Q + 'meter', Q + 'side', Q + 'end', Q + 'mail', Q + 'moral'];
  var rqLine = function (step, pieces, verdict, lv, side) {
    return { line: step.line, say: step.say, run: function (a) {
      K.lineSet(a, Q + 'line', pieces, verdict);
      K.meterSet(a, Q + 'meter', lv);
      K.sideSet(a, Q + 'side', side[0], side[1], side[2]);
      paint(a, RQ_ALL, Q + 'line ' + Q + 'meter ' + Q + 'side');
    }, wait: step.wait || 4000 };
  };
  S.push({
    level: 'mid', id: 'jec-request-email', title: '依頼のメールを書く', pillar: 'メール', file: 'request-email.md',
    tag: 'よい依頼には4つのパーツがあります：<b>クッション言葉</b>、やわらかい<b>依頼</b>、曜日付きの<b>期限</b>、そして短い<b>理由</b>。',
    code: rqCode.join('\n'),
    html: K.line(Q + 'line', 20, 16, 760) +
      K.meter(Q + 'meter', 160, 196, 480) +
      K.side(Q + 'side', 160, 252, 480, 132) +
      I(Q + 'end', 20, 16, '<div class="hd">4つの文末：直接的からやわらかへ</div>' + RQ_END.map(function (e, k) {
        return '<div class="' + P + 'er" id="' + Q + 'e' + k + '"><span class="' + P + 'j">' + e[0] + '</span><span class="' + P + 'ro">' + e[1] + '</span>' +
          '<small>' + e[2] + '</small><i><b style="width:' + e[3] + '%"></b></i></div>';
      }).join(''), { w: 760, cls: 'card purple hidden' }) +
      K.mail(Q + 'mail', 60, 12, 680, 378) +
      K.moral(Q + 'moral', 'クッション言葉 ＋ やわらかい依頼 ＋ 曜日付きの日付 ＋ 理由 ＝ 引き受けてもらえる依頼'),
    steps: [
      rqLine({ line: rqAt('してください ·'), say: '顧客に売上データを送ってほしいとします。<b>送ってください</b>は文法的には正しいのですが、指示の形なので、顧客には直接的すぎます。' },
        [PZ.bare], [false, '依頼ではなく指示'], RQ_LV[0], ['てください', K.li('同僚に手順を伝えるならよいが、顧客には命令のように聞こえます。', P + 'warn')]),
      rqLine({ line: rqAt('していただけますか ·'), say: '<b>いただけますか</b>（「〜していただくことはできますか」）で疑問の形にし、丁寧なお送りを使います。' },
        [PZ.ask], [true, '丁寧な依頼'], RQ_LV[1], ['お ＋ 連用形 ＋ いただく', K.li('お送り ＋ いただけますか：相手が行為をし、自分がそれを受ける形です。')]),
      rqLine({ line: rqAt('していただけますでしょうか ·'), say: '<b>でしょうか</b>を加えると、さらにやわらかくなります。そもそも可能かどうかを尋ねる形です。' },
        [PZ.soft], [true, 'よりやわらかい'], RQ_LV[2], ['でしょうか', K.li('顧客へのメールで最もよく使われる、やわらかい文末です。')]),
      rqLine({ line: rqAt('前置き ·', 'お手数ですが ·', '恐れ入りますが ·'), say: '前に<b>クッション言葉</b>を置きます。お忙しいところ恐れ入りますがは、頼む前に相手の時間をもらうことを認める表現です。' },
        [PZ.cush, PZ.soft2], [true, 'クッション言葉 ＋ 依頼'], RQ_LV[3], ['クッション言葉', K.li('お手数ですが · 手間をかけてすみませんが') + K.li('恐れ入りますが · 頼むのは申し訳ないのですが') + K.li('可能でしたら · もしできれば')]),
      rqLine({ line: rqAt('期限 ·', '曜日 ·'), say: '次は曜日付きの<b>期限</b>です： ' + RQ_DATE + '。日付がないと、「早めに」の意味は読み手ごとに違ってしまいます。' },
        [PZ.cush, PZ.date, PZ.soft2], [true, 'クッション言葉 ＋ 期限 ＋ 依頼'], RQ_LV[4], ['日付 + 曜日', K.li(RQ_DATE + ' · 曜日で日付をダブルチェックできます。') + K.li('✗ なるべく早く · 「できるだけ早く」では期限が決まらない', P + 'no')]),
      rqLine({ line: rqAt('理由 ·'), say: '短い<b>理由</b>がひとつあると、読み手は動きやすくなります：社内の検討会議で使うため。' },
        [PZ.why, PZ.cush, PZ.date, PZ.soft2], [true, '4つのパーツがそろった'], RQ_LV[5], ['理由', K.li('1行で十分。長い理由は言い訳に聞こえます。')]),
      { line: rqAt('していただけますと幸いです ·'), say: '書き言葉では<b>いただけますと幸いです</b>（「〜していただけるとうれしいです」）が最もやわらかい言い方です。読み手に合ったレベルを選びましょう。', run: function (a) {
        RQ_END.forEach(function (e, k) { a.rm(Q + 'e' + k, P + 'on'); });
        a.add(Q + 'e3', P + 'on');
        paint(a, RQ_ALL, Q + 'end');
      }, wait: 4200 },
      { line: rqAt('理由 ·', '期限 ·'), say: 'メールでは、4つのパーツは用件の1行のすぐあと、<b>本文</b>に入ります。1行は短く、ひとつの内容だけ。', run: function (a) {
        K.mailSet(a, Q + 'mail', { ttl: '新規メッセージ', to: 'takahashi@aozora-foods.example', sj: '【ご依頼】新店舗の売上データ（1/15まで）', rows: RQ_ROWS });
        paint(a, RQ_ALL, Q + 'mail');
      }, wait: 4400 },
      { line: rqAt('前置き ·', '依頼 ·', '期限 ·', '理由 ·'), say: '引き受けてもらえる依頼：<b>クッション言葉</b>、やわらかい<b>依頼</b>、<b>曜日付きの日付</b>、そして1行の<b>理由</b>。', run: function (a) {
        K.mailSet(a, Q + 'mail', { ttl: '新規メッセージ', to: 'takahashi@aozora-foods.example', sj: '【ご依頼】新店舗の売上データ（1/15まで）', rows: RQ_ROWS });
        paint(a, RQ_ALL, Q + 'mail ' + Q + 'moral');
      }, wait: 4000 }
    ]
  });

  /* ======================= 5. Replying: received, understood, thanks ======================= */
  var Y = P + 'rp-';
  var rpCode = [
    '# 短くても、早く返信',
    '受領 · 受け取った：確かに受領いたしました',
    '承知 · わかった、対応する：承知いたしました',
    '御礼 · まずお礼：ご連絡ありがとうございます',
    '',
    '# 了解か承知か？',
    '了解です · チャットで同僚にならよい',
    '承知しました · 目上の人や顧客に',
    'かしこまりました · 非常に丁寧、お客様によく使う',
    '',
    '# 件名',
    'Re: · keep it; one topic, one thread',
    '',
    '# 引用',
    '引用 · 答える行だけを引用する（>）',
    '',
    '# 時間が必要なとき',
    '確認のうえ · 確認して、期日までに返信する'
  ];
  var rpAt = K.finder(rpCode, 'replies');
  var RP_D = [2027, 1, 20];
  var RP_DATE = K.jd(RP_D[0], RP_D[1], RP_D[2]);
  if (RP_DATE !== '1月20日（水）') throw new Error('replies: date data');
  var RP_IN = { ttl: '受信トレイ', to: '差出人：高橋（あおぞらフーズ）', sj: '打ち合わせ日程のご確認', rows: [
    { j: 'クモワークス株式会社　マーティン様' }, { gap: 1 },
    { j: 'いつもお世話になっております。あおぞらフーズの高橋です。' }, { gap: 1 },
    { j: '次回の打ち合わせを' + RP_DATE + ' 14時からでお願いできますでしょうか。', e: '質問', s: 'on' },
    { j: 'また、議事録を添付いたしましたので、ご確認ください。', e: '2つ目の用件', s: 'on' }, { gap: 1 },
    { j: 'よろしくお願いいたします。' }
  ] };
  /* three short reply types: key, Japanese, reading, English, tone */
  var RP_T = [
    ['受領', '確かに受領いたしました。', 'tashika ni juryō itashimashita', '受け取りました。', 'blue'],
    ['承知', '承知いたしました。', 'shōchi itashimashita', 'わかりました。そのようにします。', 'green'],
    ['御礼', 'ご連絡ありがとうございます。', 'go-renraku arigatō gozaimasu', 'ご連絡ありがとうございます。', 'purple']
  ];
  RP_T.forEach(function (t) { rpAt(t[0] + ' ·'); });
  /* “OK” words: word, reading, who, meter */
  var RP_OK = [
    ['了解です', 'ryōkai desu', '同僚、チャットで', 30],
    ['承知しました', 'shōchi shimashita', '目上の人や顧客', 70],
    ['かしこまりました', 'kashikomarimashita', 'お客様に、非常に丁寧', 88]
  ];
  RP_OK.forEach(function (w) { rpAt(w[0] + ' ·'); });
  var RP_OUT = function (quote) {
    return { ttl: '返信', to: 'takahashi@aozora-foods.example', sj: 'Re: 打ち合わせ日程のご確認', rows: [
      { t: '宛名', tt: 'blue', j: 'あおぞらフーズ株式会社　高橋様' }, { gap: 1 },
      { t: '御礼', tt: 'purple', j: 'ご連絡ありがとうございます。クモワークスのマーティンです。' }, { gap: 1 }
    ].concat(quote ? [{ t: '引用', tt: 'gray', j: '> ' + RP_DATE + ' 14時からでお願いできますでしょうか。', s: 'done' }] : []).concat([
      { t: '承知', tt: 'green', j: RP_DATE + ' 14時から、承知いたしました。', s: quote ? 'on' : '' },
      { t: '受領', tt: 'blue', j: '議事録も確かに受領いたしました。', s: quote ? 'on' : '' },
      { t: '確認', tt: 'amber', j: '内容を確認のうえ、明日中にご連絡いたします。', s: quote ? 'on' : '' }, { gap: 1 },
      { t: '結び', tt: 'green', j: 'よろしくお願いいたします。' }
    ]) };
  };
  var RP_ALL = [Y + 'in', Y + 'side', Y + 'types', Y + 'ok', Y + 'out', Y + 'moral'];
  S.push({
    level: 'mid', id: 'jec-replies', title: '返信：受領・承知・お礼', pillar: 'メール', file: 'replies.md',
    tag: '短くても早い返信は信頼につながります。<b>返信の3つの動き</b>、「OK」にあたる適切な言葉、スレッドを整理する方法を学びましょう。',
    code: rpCode.join('\n'),
    html: K.mail(Y + 'in', 16, 12, 480, 300) + K.side(Y + 'side', 512, 12, 272, 300) +
      I(Y + 'types', 16, 12, '<div class="hd">返信の3つの動き</div>' + RP_T.map(function (t, k) {
        return '<div class="' + P + 'tp ' + t[4] + '" id="' + Y + 't' + k + '"><b>' + t[0] + '</b><span>' + jp(t[1], t[2], t[3]) + '</span></div>';
      }).join(''), { w: 768, cls: 'card gray hidden' }) +
      I(Y + 'ok', 16, 12, '<div class="hd">どの「OK」を使う？</div>' + RP_OK.map(function (w, k) {
        return '<div class="' + P + 'er" id="' + Y + 'o' + k + '"><span class="' + P + 'j">' + w[0] + '</span><span class="' + P + 'ro">' + w[1] + '</span>' +
          '<small>' + w[2] + '</small><i><b style="width:' + w[3] + '%"></b></i></div>';
      }).join(''), { w: 768, cls: 'card green hidden' }) +
      K.mail(Y + 'out', 16, 12, 768, 378) +
      K.moral(Y + 'moral', 'お礼、確認、次に何が起きるか。すべてを短い数行で'),
    steps: [
      { line: 0, say: '高橋様が<b>打ち合わせの日程</b>の確認を求め、議事録も送ってきました。用件が2つなので、返信では<b>両方</b>に答えます。', run: function (a) {
        K.mailSet(a, Y + 'in', RP_IN);
        K.sideSet(a, Y + 'side', '相手が求めていること', K.li('① 可否の返事： ' + RP_DATE + ' 14:00') + K.li('② 議事録が届いたかの確認'), 'amber');
        paint(a, RP_ALL, Y + 'in ' + Y + 'side');
      }, wait: 4000 },
      { line: rpAt('受領 ·', '承知 ·', '御礼 ·'), say: '多くの返信は、3つの小さな動きの組み合わせです：<b>受領</b>（受け取った）、<b>承知</b>（わかった）、<b>御礼</b>（お礼）。', run: function (a) {
        RP_T.forEach(function (t, k) { a.rm(Y + 't' + k, P + 'on'); });
        paint(a, RP_ALL, Y + 'types');
      }, wait: 4000 },
      { line: rpAt('了解です ·'), say: '<b>了解です</b>はチャットで同僚に使うならよいのですが、目上の人や顧客にはくだけすぎると感じる人が多くいます。', run: function (a) {
        RP_OK.forEach(function (w, k) { a.rm(Y + 'o' + k, P + 'on'); }); a.add(Y + 'o0', P + 'on');
        paint(a, RP_ALL, Y + 'ok');
      }, wait: 4000 },
      { line: rpAt('承知しました ·', 'かしこまりました ·'), say: '顧客には<b>承知しました</b>か承知いたしましたを使います。かしこまりましたはさらに丁寧で、お客様によく使います。', run: function (a) {
        RP_OK.forEach(function (w, k) { a.rm(Y + 'o' + k, P + 'on'); }); a.add(Y + 'o1', P + 'on'); a.add(Y + 'o2', P + 'on');
        paint(a, RP_ALL, Y + 'ok');
      }, wait: 4000 },
      { line: rpAt('Re: ·'), say: '<b>返信</b>ボタンを押し、「Re:」と件名を残します。ひとつの話題にひとつのスレッド。読み手は経緯を1か所で確認できます。', run: function (a) {
        K.mailSet(a, Y + 'out', RP_OUT(false));
        a.text(Y + 'out-b', '');
        paint(a, RP_ALL, Y + 'out');
        a.flash(Y + 'out-sj');
      }, wait: 3800 },
      { line: rpAt('御礼 ·'), say: 'いつもの書き出しの代わりに、連絡への<b>お礼</b>で始め、次に名乗ります。', run: function (a) {
        var st = RP_OUT(false); st.rows = st.rows.slice(0, 3);
        K.mailSet(a, Y + 'out', st);
        paint(a, RP_ALL, Y + 'out');
      }, wait: 3800 },
      { line: rpAt('承知 ·', '受領 ·', '確認のうえ ·'), say: '用件ごとに答えます：日程には<b>承知</b>、議事録には<b>受領</b>、まだ読む必要があるものには時期を添えて<b>確認のうえ</b>。', run: function (a) {
        K.mailSet(a, Y + 'out', RP_OUT(false));
        paint(a, RP_ALL, Y + 'out');
      }, wait: 4200 },
      { line: rpAt('引用 ·'), say: '質問が多いメールでは、答える行だけを「>」で<b>引用</b>し、その下に返信します。メール全体を引用し返さないようにしましょう。', run: function (a) {
        K.mailSet(a, Y + 'out', RP_OUT(true));
        paint(a, RP_ALL, Y + 'out');
      }, wait: 4200 },
      { line: rpAt('受領 ·', '確認のうえ ·'), say: '短くても<b>早く</b>返信します。同じ営業日中を目標にするチームが多くあります。時間が必要なら、いつ答えるかを伝えます。', run: function (a) {
        K.mailSet(a, Y + 'out', RP_OUT(true));
        paint(a, RP_ALL, Y + 'out ' + Y + 'moral');
      }, wait: 4000 }
    ]
  });

  /* ======================= 6. Subject lines and attachments ======================= */
  var J = P + 'sj-';
  var sjCode = [
    '# 件名 ＝ 話題 ＋ 行動（＋ 日付）',
    '悪い例 · お願い / 先日の件 / 無題',
    '良い例 · 【ご確認】見積書（1/22まで）',
    '',
    '# 隅付き括弧のタグ',
    '【ご依頼】 · 依頼',
    '【ご確認】 · 確認してほしい',
    '【共有】 · 参考まで、対応不要',
    '【至急】 · 緊急：めったに使わない',
    '',
    '# 添付',
    '添付 · 本文にも書く：〜を添付いたします',
    'ご査収 · 確認して受け取ってほしい：ご査収ください',
    'ファイル名 · 日付 ＋ 内容 ＋ 版',
    '',
    '# パスワードの送り方',
    'PPAP · ZIP ＋ 別メールでパスワード：やめた会社が多い',
    '共有リンク · 代わりにアクセス制限付きのリンク'
  ];
  var sjAt = K.finder(sjCode, 'subject-lines');
  if (K.wd(2027, 1, 22) !== '金') throw new Error('subject-lines: date data');
  /* inbox: subject, from, vague? */
  var SJ_IN = [
    ['お願い', '佐藤', 1],
    ['【ご確認】見積書（1/22まで）', '高橋', 0],
    ['先日の件', '山口', 1],
    ['【共有】1月の定例会議の議事録', '森', 0],
    ['無題', '小林', 1],
    ['【ご依頼】新店舗の売上データ（1/15まで）', 'マーティン', 0]
  ];
  var SJ_VAGUE = SJ_IN.filter(function (m) { return m[2]; }).length;
  if (SJ_IN.length !== 6 || SJ_VAGUE !== 3) throw new Error('subject-lines: inbox data');
  /* tags: tag, meaning, tone */
  var SJ_TAG = [['【ご依頼】', '依頼', 'blue'], ['【ご確認】', '確認してほしい', 'green'], ['【共有】', '参考まで、対応不要', 'gray'], ['【至急】', '緊急：めったに使わない', 'red']];
  SJ_TAG.forEach(function (t) { sjAt(t[0] + ' ·'); });
  var SJ_FILE = '20270118_見積書_v2.pdf';
  var SJ_ALL = [J + 'inbox', J + 'side', J + 'side2', J + 'line', J + 'tags', J + 'mail', J + 'ppap', J + 'moral'];
  var sjInbox = function (a, mode) {
    SJ_IN.forEach(function (m, k) {
      a.rm(J + 'm' + k, P + 'bad ' + P + 'good');
      if (mode === 'judge') a.add(J + 'm' + k, m[2] ? P + 'bad' : P + 'good');
    });
  };
  var sjTags = function (a, on) { SJ_TAG.forEach(function (t, k) { a.rm(J + 't' + k, P + 'on'); if (on.indexOf(k) >= 0) a.add(J + 't' + k, P + 'on'); }); };
  var SJ_MAIL = { ttl: '新規メッセージ', to: 'takahashi@aozora-foods.example', sj: '【ご確認】見積書（1/22まで）', rows: [
    { t: '宛名', tt: 'blue', j: 'あおぞらフーズ株式会社　高橋様' }, { gap: 1 },
    { t: '挨拶', tt: 'green', j: 'いつもお世話になっております。クモワークスのマーティンです。' }, { gap: 1 },
    { t: '本文', tt: 'amber', j: 'ご依頼いただいた見積書を添付いたしますので、', e: '添付は本文にも書く', s: 'on' },
    { t: '本文', tt: 'amber', j: 'ご査収くださいますよう、お願いいたします。', e: '確認して受け取ってほしい', s: 'on' },
    { t: '添付', tt: 'purple', j: '📎 ' + SJ_FILE, e: '日付 ＋ 内容 ＋ 版', s: 'on' }, { gap: 1 },
    { t: '結び', tt: 'green', j: 'よろしくお願いいたします。' }
  ] };
  S.push({
    level: 'mid', id: 'jec-subject-lines', title: '件名と添付ファイル', pillar: 'メール', file: 'subject-lines.md',
    tag: '忙しい読み手は<b>件名</b>で判断します。話題、行動、日付を書き、添付ファイルは安全に扱いましょう。',
    code: sjCode.join('\n'),
    html: I(J + 'inbox', 16, 12, '<div class="' + P + 'ibh">受信トレイ · 高橋</div>' + SJ_IN.map(function (m, k) {
        return '<div class="' + P + 'ib" id="' + J + 'm' + k + '"><span>' + m[1] + '</span><b>' + m[0] + '</b></div>';
      }).join(''), { w: 460, cls: P + 'mail hidden' }) +
      K.side(J + 'side', 492, 12, 292, 270) + K.side(J + 'side2', 590, 12, 194, 300) +
      K.line(J + 'line', 20, 20, 760) +
      I(J + 'tags', 20, 180, '<div class="hd">隅付き括弧のタグ</div><div class="' + P + 'tgs">' + SJ_TAG.map(function (t, k) {
        return '<div class="' + P + 'tgc ' + t[2] + '" id="' + J + 't' + k + '"><b>' + t[0] + '</b><small>' + t[1] + '</small></div>';
      }).join('') + '</div>', { w: 760, cls: 'card gray hidden' }) +
      K.mail(J + 'mail', 16, 12, 558, 378) +
      I(J + 'ppap', 20, 30, '<div class="' + P + 'pp" id="' + J + 'p0"><div class="hd">PPAP · 2通のメール</div>' +
        '<div class="' + P + 'pm">✉ 1 · 見積書.zip 🔒</div><div class="' + P + 'pm">✉ 2 · パスワード: ********</div>' +
        '<div class="' + P + 'pw">同じ経路：1通目を受け取れる人は、たいてい2通目も受け取れます。暗号化ZIPは多くのセキュリティスキャナーでも中身を確認できません。</div></div>' +
        '<div class="' + P + 'pp" id="' + J + 'p1"><div class="hd">共有リンク</div>' +
        '<div class="' + P + 'pm">🔗 storage.example/s/8F2K…</div><div class="' + P + 'pm">👤 takahashi@aozora-foods.example のみ</div>' +
        '<div class="' + P + 'pw">アクセスはストレージサービスが確認し、あとからリンクを無効にもできます。</div></div>', { w: 760, cls: P + 'ppw hidden' }) +
      K.moral(J + 'moral', '件名にはタグ ＋ 話題 ＋ 行動 ＋ 日付。添付は本文にも書く'),
    steps: [
      { line: 0, say: 'これは顧客の受信トレイです。開く前に<b>何</b>のメールかがわかる件名は、一部だけです。', run: function (a) {
        sjInbox(a, '');
        K.sideSet(a, J + 'side', '読み手', K.li('1日に何十通ものメール。わかりやすいものから開く。'), 'gray');
        paint(a, SJ_ALL, J + 'inbox ' + J + 'side');
      }, wait: 3800 },
      { line: sjAt('悪い例 ·'), say: SJ_VAGUE + ' / ' + SJ_IN.length + ' 件の件名が<b>あいまい</b>です：お願い、先日の件、無題。読み手には話題も、必要な行動も、緊急度もわかりません。', run: function (a) {
        sjInbox(a, 'judge');
        K.sideSet(a, J + 'side', 'あいまい： ' + SJ_VAGUE + ' / ' + SJ_IN.length, K.li('お願い · 何のお願い？', P + 'no') + K.li('先日の件 · どの件？', P + 'no') + K.li('無題 · 件名がまったくない', P + 'no'), 'red');
        paint(a, SJ_ALL, J + 'inbox ' + J + 'side');
      }, wait: 4200 },
      { line: sjAt('良い例 ·'), say: 'わかりやすい件名には、<b>話題</b>、<b>行動</b>、そしてあれば<b>日付</b>があります。', run: function (a) {
        K.lineSet(a, J + 'line', [['【ご確認】', '行動', 'green'], ['見積書', '話題', 'blue'], ['（1/22まで）', '日付', 'amber']], [true, '1秒で読める']);
        sjTags(a, []);
        paint(a, SJ_ALL, J + 'line');
      }, wait: 4000 },
      { line: sjAt('【ご依頼】 ·', '【ご確認】 ·', '【共有】 ·'), say: '多くのチームでは、件名を【】の<b>タグ</b>で始めます。どんな行動が必要かが読み手に伝わります。', run: function (a) {
        K.lineSet(a, J + 'line', [['【ご確認】', '行動', 'green'], ['見積書', '話題', 'blue'], ['（1/22まで）', '日付', 'amber']], [true, '1秒で読める']);
        sjTags(a, [0, 1, 2]);
        paint(a, SJ_ALL, J + 'line ' + J + 'tags');
      }, wait: 4000 },
      { line: sjAt('【至急】 ·'), say: '<b>【至急】</b>はめったに使わないからこそ効きます。本当の緊急事態なら、電話やメッセージも併用しましょう。', run: function (a) {
        K.lineSet(a, J + 'line', [['【至急】', '緊急', 'red'], ['見積書', '話題', 'blue']], [false, '毎週「至急」＝ いつも至急ではない']);
        sjTags(a, [3]);
        paint(a, SJ_ALL, J + 'line ' + J + 'tags');
      }, wait: 4000 },
      { line: sjAt('添付 ·', 'ご査収 ·'), say: '添付は<b>本文</b>にも書きます：添付いたしますので、ご査収ください（「添付を確認して受け取ってください」）。', run: function (a) {
        K.mailSet(a, J + 'mail', SJ_MAIL);
        K.sideSet(a, J + 'side2', 'ご査収 go-sashū', K.li('改まった表現：見積書や請求書などの書類に。') + K.li('より簡単に：ご確認ください'), 'purple');
        paint(a, SJ_ALL, J + 'mail ' + J + 'side2');
      }, wait: 4200 },
      { line: sjAt('ファイル名 ·'), say: '並べ替えやすく、中身がわかるファイル名に：<b>日付 ＋ 内容 ＋ 版</b>。たとえば ' + SJ_FILE + '.', run: function (a) {
        K.mailSet(a, J + 'mail', SJ_MAIL);
        K.sideSet(a, J + 'side2', 'ファイル名', K.li('✗ 見積書(最新)(2).pdf', P + 'no') + K.li('✓ ' + SJ_FILE, P + 'yes'), 'green');
        paint(a, SJ_ALL, J + 'mail ' + J + 'side2');
      }, wait: 4000 },
      { line: sjAt('PPAP ·', '共有リンク ·'), say: '古い習慣の<b>PPAP</b>は、ZIPファイルを送り、別のメールでパスワードを送る方法です。多くの会社や役所がやめて、<b>共有リンク</b>に切り替えています。', run: function (a) {
        paint(a, SJ_ALL, J + 'ppap');
      }, wait: 4400 },
      { line: sjAt('良い例 ·', '添付 ·'), say: 'まとめ：<b>件名</b>にタグ、話題、行動、日付。<b>本文</b>に添付の案内。そしてファイルは安全な方法で共有します。', run: function (a) {
        sjInbox(a, 'judge');
        K.sideSet(a, J + 'side', 'あいまいな件名を書き直す', K.li('お願い → 【ご依頼】請求書の再発行', P + 'yes') + K.li('先日の件 → 【ご確認】1/18の打ち合わせ内容', P + 'yes'), 'green');
        paint(a, SJ_ALL, J + 'inbox ' + J + 'side ' + J + 'moral');
      }, wait: 4200 }
    ]
  });

  /* ======================= 7. Slack and Teams basics ======================= */
  var C = P + 'cb-';
  var cbCode = [
    '# 3回ではなく、1回で',
    '単発 · ✗ お疲れ様です → 返事待ち → 本題',
    '一括 · あいさつ ＋ 依頼 ＋ 期限を1回の投稿で',
    '',
    '# メンション',
    'メンション · その人に用があるときは@名前',
    '全体通知 · @channel / @here はチーム全体へのお知らせだけ',
    '',
    '# スレッド',
    'スレッド · チャンネルではなくスレッドで返信',
    '',
    '# リアクション',
    'リアクション · 👀 見ました · ✅ 完了 · 🙏 ありがとう',
    '返信 · 「了解です」の代わりに ✅ でもよい',
    '',
    '# 短く丁寧に',
    '要件 · 何を、いつまでに、なぜ',
    '敬語 · メールより軽く、でもです・ます'
  ];
  var cbAt = K.finder(cbCode, 'chat-basics');
  var U = { leo: { who: 'レオ', av: 'レ', c: 'blue' }, saki: { who: '森 咲', av: '森', c: 'purple' }, ken: { who: '田中 健', av: '田', c: 'green' } };
  var msg = function (u, tm, h, extra) { var m = { who: u.who, av: u.av, c: u.c, tm: tm, h: h }; for (var k in extra) m[k] = extra[k]; return m; };
  /* the three-post pattern: minutes between the posts */
  var CB_T = ['10:02', '10:02', '10:41', '10:43'];
  var CB_WAIT = 41 - 2;
  if (CB_WAIT !== 39) throw new Error('chat-basics: time data');
  var CB_ONE = '<span class="' + P + 'at">@森さん</span> お疲れ様です。<br>明日の顧客向けデモ資料、15時までにレビューをお願いできますか？<br>3〜5ページの数字だけ見ていただければ大丈夫です。';
  var CB_ALL = [C + 'chat', C + 'side', C + 'moral'];
  var cbPaint = function (a, msgs, side, t, extra) {
    K.chatSet(a, C + 'chat', { ch: '#sales-demo', sub: 'メンバー12人', msgs: msgs });
    K.sideSet(a, C + 'side', side[0], side[1], t);
    paint(a, CB_ALL, C + 'chat ' + C + 'side' + (extra || ''));
  };
  S.push({
    level: 'mid', id: 'jec-chat-basics', title: 'SlackとTeamsの基本', pillar: 'チャット', file: 'chat-basics.md',
    tag: 'チャットは速いですが、独自のマナーがあります：<b>1回で完結したメッセージ</b>、メンション、スレッド、リアクション。',
    code: cbCode.join('\n'),
    html: K.chat(C + 'chat', 16, 12, 500, 378) + K.side(C + 'side', 532, 12, 252, 378) +
      K.moral(C + 'moral', '1回で完結 · 相手に@ · スレッドで返信 · 「OK」の代わりにリアクション', 16, 768),
    steps: [
      { line: cbAt('単発 ·'), say: 'よくある習慣：<b>お疲れ様です</b>だけを投稿し、返事を待ってから本題に入る。相手は ' + CB_WAIT + ' 分間、何もわからないまま待ちました。', run: function (a) {
        cbPaint(a, [msg(U.leo, CB_T[0], 'お疲れ様です。', { s: 'bad' }), msg(U.leo, CB_T[1], '今ちょっといいですか？', { s: 'bad' }),
          msg(U.saki, CB_T[2], 'はい、どうしましたか？'), msg(U.leo, CB_T[3], '明日のデモ資料なんですが…', { s: 'bad' })],
          ['3回の投稿', K.li('10:02 → 10:41: <b>' + CB_WAIT + ' 分</b>たってやっと本題。', P + 'no') + K.li('投稿のたびに、相手に通知が届くこともある。', P + 'no')], 'red');
      }, wait: 4400 },
      { line: cbAt('一括 ·'), say: 'あいさつ、依頼、期限を<b>1回の投稿</b>にまとめます。読み手は読んだ瞬間に答えられます。', run: function (a) {
        cbPaint(a, [msg(U.leo, '10:02', CB_ONE.replace('<span class="' + P + 'at">@森さん</span> ', ''), { s: 'good' })],
          ['1回の投稿', K.li('✓ あいさつ', P + 'yes') + K.li('✓ 依頼 ＋ 15時までに', P + 'yes') + K.li('✓ 作業量（3〜5ページ）', P + 'yes')], 'green');
      }, wait: 4200 },
      { line: cbAt('メンション ·'), say: 'にぎやかなチャンネルでは、用がある人に<b>@メンション</b>して確実に届けます。話すときと同じように、名前にさんを付けます。', run: function (a) {
        cbPaint(a, [msg(U.leo, '10:02', CB_ONE, { s: 'on' })],
          ['@メンション', K.li('@森さん → 森さんだけに通知。') + K.li('メンションなし → 誰かほかの人が答えると思われるかもしれない。', P + 'warn')], 'blue');
      }, wait: 4000 },
      { line: cbAt('全体通知 ·'), say: '<b>@channel</b>と<b>@here</b>は全員に通知されます。障害や締め切りの変更など、本当にチーム全体に関わるお知らせのために取っておきましょう。', run: function (a) {
        cbPaint(a, [msg(U.leo, '10:02', CB_ONE), msg(U.ken, '10:05', '<span class="' + P + 'at">@channel</span> 本日18時から社内システムのメンテナンスのため、30分ほど利用できません。', { s: 'on' })],
          ['@channel', K.li('✓ メンテナンス、障害、スケジュール変更', P + 'yes') + K.li('✗ 「Wi-Fiのパスワード知ってる人？」', P + 'no')], 'amber');
      }, wait: 4200 },
      { line: cbAt('スレッド ·'), say: '投稿の下の<b>スレッド</b>で答え、チャンネルに新しいメッセージとして書かないようにします。チャンネルは全員にとって読みやすいままです。', run: function (a) {
        cbPaint(a, [msg(U.leo, '10:02', CB_ONE, { th: '💬 返信2件 · 10:20' }), msg(U.ken, '10:05', '<span class="' + P + 'at">@channel</span> 本日18時から社内システムのメンテナンスのため、30分ほど利用できません。', { s: 'dim' })],
          ['スレッド内', K.li(jp('承知しました。14時までに見ます！', '', '森さん、スレッドで')) + K.li(jp('ありがとうございます、助かります。', '', 'レオ、スレッドで'))], 'purple');
      }, wait: 4200 },
      { line: cbAt('リアクション ·', '返信 ·'), say: '<b>リアクション</b>は短い返信の代わりになることがよくあります：✅ は完了、👀 は「確認中」、🙏 はお礼。チームの使い方を確認しましょう。', run: function (a) {
        cbPaint(a, [msg(U.leo, '10:02', CB_ONE, { th: '💬 返信2件 · 10:20' }), msg(U.ken, '10:05', '<span class="' + P + 'at">@channel</span> 本日18時から社内システムのメンテナンスのため、30分ほど利用できません。', { r: ['✅ 9', '🙏 3'], s: 'on' })],
          ['リアクション', K.li('「了解です」9件の代わりに ✅ 9件') + K.li('目上の人には言葉で返すほうがよいとするチームもあります。', P + 'warn')], 'green');
      }, wait: 4200 },
      { line: cbAt('要件 ·'), say: 'よいチャットの依頼も、<b>何を</b>、<b>いつまでに</b>、<b>なぜ</b>に答えています。メールより少ない言葉で書くだけです。', run: function (a) {
        cbPaint(a, [msg(U.leo, '10:02', CB_ONE, { s: 'on' })],
          ['何を · いつまでに · なぜ', K.li('何を：デモ資料のレビュー') + K.li('いつまでに：15時まで') + K.li('範囲：3〜5ページ、数字だけ')], 'blue');
      }, wait: 4000 },
      { line: cbAt('敬語 ·'), say: '<b>敬語</b>はメールより軽く（いただけますでしょうかではなく、お願いできますか）、でも目上の人にはです・ますを保ちます。', run: function (a) {
        cbPaint(a, [msg(U.leo, '10:02', CB_ONE, { s: 'on' })],
          ['チャットの敬語', K.li('メール：ご確認いただけますでしょうか') + K.li('チャット：確認をお願いできますか', P + 'yes') + K.li('くだけすぎ：見といて', P + 'no')], 'purple');
      }, wait: 4000 },
      { line: cbAt('一括 ·', 'スレッド ·', 'リアクション ·'), say: '4つの習慣：<b>1回で完結した投稿</b>、<b>相手に@</b>、<b>スレッドで返信</b>、そしてひと言の返信の代わりに<b>リアクション</b>。', run: function (a) {
        cbPaint(a, [msg(U.leo, '10:02', CB_ONE, { th: '💬 返信2件 · 10:20', r: ['👀 1'] })],
          ['チェックリスト', K.li('✓ 1回の投稿', P + 'yes') + K.li('✓ @メンション', P + 'yes') + K.li('✓ スレッド', P + 'yes') + K.li('✓ リアクション', P + 'yes')], 'green', ' ' + C + 'moral');
      }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'jec-request-email': {
      facts: [
        ['クッション言葉', '依頼や断りの前に置く決まった表現：お手数ですが、恐れ入りますが、可能でしたら'],
        ['〜いただけますでしょうか', 'やわらかい依頼：「〜していただくことはできますでしょうか」'],
        ['〜いただけますと幸いです', '「〜していただけるとうれしいです」：非常にやわらかく、主に書き言葉'],
        ['お ＋ 連用形 ＋ いただく', '恩恵を受けるときの謙譲の型：お送りいただく、ご確認いただく'],
        ['期限 kigen', '期限。曜日付きの日付で書く。例： ' + RQ_DATE]
      ],
      pitfalls: [
        '顧客に〜てくださいを使う：文法は正しいが、指示に読める。',
        '期限がない、またはなるべく早く（「できるだけ早く」）だけ。',
        '曜日のない日付や、海外の読み手が逆に読むかもしれない1/2のような日付。',
        'クッション言葉を3つ、やわらかい文末を2つ重ねる：依頼が埋もれてしまう。'
      ],
      uses: [
        '顧客にデータ、書類、決定を求める。',
        '他部署にプロジェクトへの協力を頼む。',
        '期日までに行動してほしいすべてのメッセージ。'
      ],
      interview: [
        { q: 'なぜ顧客へのメールで〜てくださいは危ないのですか？', a: '指示の形だからです。文法上は丁寧でも、相手に何をすべきか告げています。〜ていただけますでしょうかのような依頼の形なら、お願いになります。' },
        { q: 'わかりやすい依頼の4つのパーツは何ですか？', a: 'クッション言葉、やわらかい依頼、曜日付きの期限、そして短い理由ひとつです。' }
      ]
    },
    'jec-replies': {
      facts: [
        ['受領 juryō', '受領：確かに受領いたしました（「受け取りました」）'],
        ['承知 shōchi', '理解と同意：承知いたしました'],
        ['了解 ryōkai', '「OK、わかった」：同僚同士でよく使う。目上の人や顧客には避ける人が多い'],
        ['かしこまりました', '非常に丁寧な「かしこまりました」。接客でよく使う'],
        ['確認のうえ kakunin no ue', '「確認したあとで」：確認のうえ、ご連絡いたします']
      ],
      pitfalls: [
        '完全な答えがそろうまで返信を待ち、相手が何日も何も聞けない。',
        '件名を変えて、スレッドを分けてしまう。',
        'いくつかの質問のうち、最初のひとつだけに答える。',
        '前のメール全体を上に引用し、はっきりした答えがない。'
      ],
      uses: [
        '打ち合わせの日程、注文、書類の確認。',
        '時間が必要なときの「受け取りました、〇日までに返信します」という短い返信。',
        'チャットの返信。短い「了解です」はリアクションで代えられる。'
      ],
      interview: [
        { q: '今日は答えられない依頼が顧客から届きました。何を送りますか？', a: 'その日のうちに短い返信をします。お礼、受け取ったことの確認、いつ答えるか。たとえば、確認のうえ、明日中にご連絡いたします。' },
        { q: '了解しましたは間違いですか？', a: '間違いではありませんが、くだけた表現と感じる人が多くいます。目上の人や顧客には、承知しましたかかしこまりましたのほうが安全です。' }
      ]
    },
    'jec-subject-lines': {
      facts: [
        ['件名 kenmei', '件名'],
        ['【】 sumitsuki kakko', '【ご確認】や【共有】などのタグに多くの人が使う括弧'],
        ['ご査収 go-sashū', '「確認して受け取ってください」：見積書や請求書などの書類に使う'],
        ['PPAP', 'パスワード付きZIPを送り、そのパスワードを別メールで送ること。2020年ごろから、多くの企業や官公庁がやめている'],
        ['共有リンク', 'アクセス制限付きのクラウドストレージへのリンク。ZIP添付の代わりとしてよく使われる']
      ],
      pitfalls: [
        'お願い、先日の件、件名なし、といった件名。',
        '通常の依頼に【至急】を使う。',
        '本文で触れずにファイルを添付する。',
        '最新版(2)_修正.pdfのように、どれが最終版かわからないファイル名。'
      ],
      uses: [
        '社内でも社外でも、新しいメールのスレッドすべて。',
        '顧客に見積書、請求書、契約書を送るとき。',
        '会社のファイル共有ルールに従う（セキュリティポリシーを確認）。'
      ],
      interview: [
        { q: '顧客に1月22日（金）までに見積書を確認してもらう件名を書いてください。', a: '【ご確認】見積書（1/22まで）：行動のタグ、話題、日付。' },
        { q: 'PPAPの問題は何ですか？', a: 'パスワードはたいていファイルと同じ経路で届くため、守る効果は小さく、暗号化ZIPはウイルスチェックを妨げることもあります。代わりにアクセス制限付きの共有リンクを使う企業が多くあります。' }
      ]
    },
    'jec-chat-basics': {
      facts: [
        ['メンション mention', '@名前：その人に通知される'],
        ['@channel / @here', 'チャンネルの全員に通知（@hereはオンライン中の人だけ）。めったに使わない'],
        ['スレッド', 'ひとつのメッセージの下にまとまった返信'],
        ['リアクション reaction', 'メッセージに付ける絵文字：よく使うのは ✅ 完了、👀 確認中、🙏 ありがとう'],
        ['ハドル / 通話', 'チャットから始める短い音声通話。やりとりが必要な話に']
      ],
      pitfalls: [
        'あいさつだけを投稿し、返事を待ってから本題に入る。',
        'スレッドではなく、メインのチャンネルで答える。',
        'ちょっとした質問に@channelを使う。',
        '「チャットは気軽」だからと、目上の人に普通体で書く。'
      ],
      uses: [
        'チーム内の簡単な依頼や報告。',
        '障害対応やリリース中の状況報告。',
        '顧客との共有チャンネル。顧客向けの言葉づかいはそのまま必要。'
      ],
      interview: [
        { q: 'なぜ「お疲れ様です」だけの最初のメッセージはよくないのですか？', a: '読み手は返事をして待たないと、何が必要なのかわかりません。依頼と期限を含めた1回で完結した投稿なら、すぐに動けます。' },
        { q: 'リアクションが返信よりよいのはどんなときですか？', a: '返信が「OK」や「ありがとう」だけになるときです。✅ や 🙏 なら、通知を増やさずに伝わります。チームや相手が言葉を好むなら、言葉で返しましょう。' }
      ]
    }
  });
})();
