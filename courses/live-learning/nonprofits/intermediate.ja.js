/* Non-profits & NGOs track: Intermediate lessons (level 'mid'): measuring impact (outputs vs outcomes,
 * a worked example), the fundraising funnel and donor CRM, volunteer management, and a sample
 * architecture of a non-profit's systems. Uses the stage kit window.TNONPROFITS from core.js.
 * Every step paints its full end state; every number comes from the fixed data below, with checks.
 * Every class and id starts with tnonprofits-. People, organisations and figures are fictional examples. */
(function () {
  'use strict';
  var K = window.TNONPROFITS;
  var M = K.M, yen = K.yen, n = K.n, pct = K.pct, sum = K.sum, range = K.range, hd = K.hd, li = K.li, f = K.f;
  var S = [];

  /* ======================= 1. Outputs vs outcomes: measuring impact ======================= */
  (function () {
    var st = K.stage('tnonprofits-m1-');
    var I = st.I;
    var nt = K.notes('impact-measurement', [
      ['h1', '# アウトプットとアウトカム：インパクトを測る'],
      ['case', 'こもれびネクストステップ（架空）：18〜24歳の職業訓練'],
      ['', ''],
      ['h2', '# アウトプット：したこと'],
      ['o1', '- 200人中160人が修了 · 訓練9,600時間'],
      ['', ''],
      ['h3', '# アウトカム：変わったこと'],
      ['o2', '- 160人中96人が6か月後に就職（60%）'],
      ['', ''],
      ['h4', '# どのみち起きたことは？'],
      ['cmp', '- 待機リストの似たグループ：35%が就職'],
      ['att', '- 160 × 35% = どのみち56人 → 追加の就職40人'],
      ['', ''],
      ['h5', '# 成果あたりの費用'],
      ['cpr', '修了者1人 15万円 · 就職1人 25万円 · 追加の就職1人 60万円'],
      ['', ''],
      ['h6', '# 正直に報告する'],
      ['hon', '一番良い数字だけでなく、比較とその限界を示す'],
      ['', ''],
      ['take', '→ アウトカムを数え、どのみち起きたことを差し引く']
    ]);
    var BUDGET = 24000000, ENROL = 200, DONE = 160, HOURS_EACH = 60, HOURS = DONE * HOURS_EACH;
    var JOBS = 96, BASE_RATE = 0.35, ANYWAY = Math.round(DONE * BASE_RATE), EXTRA = JOBS - ANYWAY;
    var PER_DONE = BUDGET / DONE, PER_JOB = BUDGET / JOBS, PER_EXTRA = BUDGET / EXTRA;
    if (DONE / ENROL !== 0.8 || HOURS !== 9600 || JOBS / DONE !== 0.6 || ANYWAY !== 56 || EXTRA !== 40 ||
      PER_DONE !== 150000 || PER_JOB !== 250000 || PER_EXTRA !== 600000) throw new Error('impact-measurement: data');
    var X0 = 190, SC = 2, RY = function (k) { return 66 + k * 54; };
    var ROW = [['登録', ENROL, 'gray'], ['修了（アウトプット）', DONE, 'blue'], ['就職（アウトカム）', JOBS, 'amber']];
    var note = function (a, title, lines, tone) { st.text(a, 'note', hd(title) + lines.map(function (l) { return li(l); }).join('')); st.tone(a, 'note', tone || 'gray'); };
    var rows = function (k) { return range(k).map(function (j) { return 'l' + j + ' r' + j; }).join(' '); };
    S.push(K.lesson({
      level: 'mid', id: 'impact-measurement', title: 'アウトプットとアウトカム：インパクトを測る', pillar: 'インパクト',
      tag: 'アウトプットはしたことを数え、<b>アウトカム</b>は変わったことを示します。どのみち起きたことは差し引きます。',
      nt: nt, st: st,
      html:
        I('cap', 20, 28, f('こもれびネクストステップ（架空）· 18〜24歳の職業訓練 · 予算{0}', M(BUDGET)), { w: 560, cls: 'tnonprofits-cap' }) +
        ROW.map(function (r, k) {
          return I('l' + k, 20, RY(k), r[0], { w: X0 - 30, h: 40, cls: 'tnonprofits-blab' }) +
            I('r' + k, X0, RY(k), '<span>' + r[1] + '</span>', { w: r[1] * SC, h: 40, cls: 'tnonprofits-bar ' + r[2] });
        }).join('') +
        I('ghost', X0, RY(2), '<span>' + f('どのみち{0}人', ANYWAY) + '</span>', { w: ANYWAY * SC, h: 40, cls: 'tnonprofits-bar tnonprofits-ghost' }) +
        I('extra', X0 + ANYWAY * SC, RY(2), '<span>' + f('+{0}', EXTRA) + '</span>', { w: EXTRA * SC, h: 40, cls: 'tnonprofits-bar green' }) +
        I('xlab', X0 + JOBS * SC + 10, RY(2) + 2, f('プログラムによる<b>追加の就職{0}人</b>', EXTRA), { w: 180, cls: 'tnonprofits-sub' }) +
        I('q', X0 + JOBS * SC + 10, RY(2) + 2, '96人の就職は私たちのおかげ？', { w: 180, cls: 'tnonprofits-tag red' }) +
        I('note', 20, 238, '', { w: 560, cls: 'card gray tnonprofits-side' }) +
        I('t0', 600, 60, K.tile('修了者1人あたりの費用', yen(PER_DONE), 'アウトプット'), { w: 180, cls: 'tnonprofits-tile blue' }) +
        I('t1', 600, 146, K.tile('就職1人あたりの費用', yen(PER_JOB), 'アウトカム'), { w: 180, cls: 'tnonprofits-tile amber' }) +
        I('t2', 600, 232, K.tile('追加の就職1人あたりの費用', yen(PER_EXTRA), '生み出したインパクト'), { w: 180, cls: 'tnonprofits-tile green' }) +
        K.moral(st, 'アウトカムを数え、どのみち起きたことを差し引く'),
      steps: [
        { l: ['h1', 'case'], on: 'cap note ' + rows(1), say: f('こもれびの就労プログラムは予算{0}で、<b>若者{1}人</b>が登録しました。うまくいったでしょうか？', M(BUDGET), ENROL), set: function (a) {
          note(a, '資金提供者の質問', ['「私たちのお金で何が達成されましたか？」', '答えは2種類：アウトプットとアウトカム。']);
        } },
        { l: ['h2', 'o1'], on: 'cap note ' + rows(2), say: f('<b>アウトプット</b>は提供したものを数えます。{1}人中{0}人が修了（{2}）し、訓練は{3}時間でした。', DONE, ENROL, pct(DONE / ENROL), n(HOURS)), set: function (a) {
          note(a, 'アウトプット：したこと', [f('修了者{0}人 × {1}時間 = <b>{2}時間</b>', DONE, HOURS_EACH, n(HOURS)), '数えやすく、完全に自分たちで管理できる。'], 'blue');
        }, wait: 4000 },
        { l: ['h3', 'o2'], on: 'cap note ' + rows(3), say: f('<b>アウトカム</b>は変わったことを示します。修了者{1}人中{0}人が6か月後に就職していました（{2}）。', JOBS, DONE, pct(JOBS / DONE)), set: function (a) {
          note(a, 'アウトカム：変わったこと', ['6か月後のフォローアップ電話で測定。', '数えにくく、一部しか自分たちで管理できない。'], 'amber');
        } },
        { l: ['h4'], on: 'cap note q ' + rows(3), say: '魅力的な見出し：「96人の就職は私たちのおかげ！」でも何人かは<b>どのみち</b>仕事を見つけていたはずです。', set: function (a) {
          note(a, '落とし穴', ['今年は求人が多かった。', '意欲のある人が申し込み、意欲のある人は仕事を見つける。'], 'red');
        } },
        { l: ['cmp'], on: 'cap note ghost xlab ' + rows(3), say: f('<b>待機リスト</b>の似たグループは{0}が就職しました。{1}人なら、どのみち{2}人が就職します。', pct(BASE_RATE), DONE, ANYWAY), set: function (a) {
          st.text(a, 'xlab', f('どのみち{0}人は就職していた', ANYWAY));
          note(a, '比較グループ', [f('待機リスト：6か月で{0}が就職。', pct(BASE_RATE)), f('{0} × {1} = <b>{2}</b>', DONE, pct(BASE_RATE), ANYWAY)]);
        }, wait: 4200 },
        { l: ['att'], on: 'cap note ghost extra xlab ' + rows(3), say: f('つまりプログラムが生んだのは約<b>{0}人の追加の就職</b>です：{1} − {2}。これが本当の<b>インパクト</b>です。', EXTRA, JOBS, ANYWAY), set: function (a) {
          note(a, '寄与（アトリビューション）', [f('就職{0}人 − どのみち{1}人 = <b>追加{2}人</b>', JOBS, ANYWAY, EXTRA), 'これがプログラムが起こした変化。'], 'green');
        }, wait: 4200 },
        { l: ['h5', 'cpr'], on: 'cap note ghost extra xlab t0 t1 t2 ' + rows(3), say: f('予算を各成果で割ります。修了者1人{0}、就職1人{1}、<b>追加の就職1人{2}</b>です。', yen(PER_DONE), yen(PER_JOB), yen(PER_EXTRA)), set: function (a) {
          note(a, '同じお金に3つの価格', [f('{0} ÷ {1} · ÷ {2} · ÷ {3}', M(BUDGET), DONE, JOBS, EXTRA), 'プログラムは同じ尺度で比べる。'], 'green');
        }, wait: 4400 },
        { l: ['h6', 'hon'], on: 'cap note ghost extra xlab t0 t1 t2 ' + rows(3), say: '良い報告は3つの数字をすべて示し、<b>不確かな点</b>も書きます。待機リストは完全に同じ条件とは限りません。', set: function (a) {
          note(a, '正直に報告する', ['アウトプット、アウトカム、比較。', '限界：少人数、電話でのフォローアップ、1年分のみ。'], 'purple');
        }, wait: 4000 },
        { l: ['take'], on: 'cap note ghost extra xlab t0 t1 t2 moral ' + rows(3), say: 'アウトプットは忙しかったことを証明します。どのみち起きたことを引いた<b>アウトカム</b>が、違いを生んだことを証明します。', set: function (a) {
          note(a, '初日から計画する', ['登録時にベースラインを記録。', 'コース終了前にフォローアップを予約。'], 'purple');
        } }
      ]
    }));
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'impact-measurement': {
        facts: [['アウトプット', 'プログラムが提供するもの：研修を受けた人数、時間、回数。'],
          ['アウトカム', '参加者に起きる変化：就職、スキル、健康の改善。'],
          ['反実仮想（カウンターファクチュアル）', 'プログラムがなかったら起きていたこと。比較グループで推定する。'],
          ['寄与（アトリビューション）', 'アウトカムのうちプログラムが起こした部分：アウトカム − 反実仮想。'],
          ['アウトカムあたりの費用', 'プログラム費用 ÷ アウトカム。規模の違うプログラムを公平に比べる方法。']],
        pitfalls: ['アウトプットをアウトカムのように報告すること（「160人が研修を受けた」は「160人を助けた」ではない）。',
          '比較なしに、すべてのアウトカムを自分の手柄にすること。',
          '連絡しやすい人だけをフォローアップし、結果が良く見えること。'],
        uses: ['助成金や委託の報告。', 'どのプログラムを拡大または終了するかの判断。',
          '成果に応じて支払いが決まる成果連動型の契約。'],
        interview: [{ q: 'あるプログラムが「研修生の60%が就職した」と言います。次に何を聞きますか？',
          a: '何と比べて？と聞きます。プログラムなしで似た人のうち何割が就職したか、フォローアップの方法、連絡が取れなかった人数、追加の就職1人あたりの費用を尋ねます。' }]
      }
    });
  })();

  /* ======================= 2. The fundraising funnel and donor CRM ======================= */
  (function () {
    var st = K.stage('tnonprofits-m2-');
    var I = st.I;
    var nt = K.notes('fundraising-funnel', [
      ['h1', '# ファンドレイジングのファネル'],
      ['camp', '年末キャンペーン：手紙、メール、SNS'],
      ['', ''],
      ['h2', '# 段階'],
      ['s1', '- 届いた → ページを訪問 → 初回寄付'],
      ['s2', '- 初回寄付 → 2回目の寄付 → 毎月寄付者'],
      ['', ''],
      ['h3', '# お礼をして、つなぎとめる'],
      ['thx', '- 48時間以内にお礼。領収書を送る'],
      ['ret', '- 継続率：12か月以内に再び寄付した人'],
      ['', ''],
      ['h4', '# 生涯価値'],
      ['ltv', '年間寄付額 ÷（1 − 継続率）'],
      ['', ''],
      ['h5', '# 寄付者の記録（CRM）'],
      ['crm', '寄付、同意、関心、連絡履歴'],
      ['', ''],
      ['take', '→ 寄付者をつなぎとめる方が、見つけるより安い']
    ]);
    /* [stage, people, tone] */
    var F = [['届いた', 50000, 'gray'], ['ページを訪問', 2500, 'blue'], ['初回寄付', 500, 'green'], ['2回目の寄付', 200, 'amber'], ['毎月寄付者', 50, 'purple']];
    var RATE = F.slice(1).map(function (s, k) { return s[1] / F[k][1]; });
    var GIFT = 5000, RAISED = F[2][1] * GIFT, COST = 1500000, PER_DONOR = COST / F[2][1];
    var MONTHLY = 2000, YEAR_M = MONTHLY * 12, RET_ONE = 0.4, RET_M = 0.85;
    var LTV_ONE = Math.round(GIFT / (1 - RET_ONE)), LTV_M = Math.round(YEAR_M / (1 - RET_M));
    if (RATE.join() !== '0.05,0.2,0.4,0.25' || RAISED !== 2500000 || PER_DONOR !== 3000 || RATE[2] !== RET_ONE ||
      LTV_ONE !== 8333 || LTV_M !== 160000) throw new Error('fundraising-funnel: data');
    var FW = [420, 350, 280, 210, 150], FY = function (k) { return 58 + k * 58; };
    var bars = function (k) { return range(k).map(function (j) { return 'f' + j + (j ? ' rt' + j : ''); }).join(' '); };
    var side = function (a, title, lines) { st.text(a, 'side', hd(title) + lines.map(function (l) { return li(l); }).join('')); };
    var REC = [['名前', '森 花（架空）'], ['初回寄付', '12月20日 · ¥5,000'], ['寄付', '3回 · 合計¥13,000'], ['関心', '学習支援'],
      ['メール', '可（同意済み）'], ['電話', '電話不可'], ['領収書', '12月21日送付']];
    S.push(K.lesson({
      level: 'mid', id: 'fundraising-funnel', title: 'ファンドレイジングのファネルと寄付者CRM', pillar: 'ファンドレイジング',
      tag: 'お金の大半は<b>再び寄付する</b>人から来ます。ファネルは初回寄付で終わりません。',
      nt: nt, st: st,
      html:
        I('cap', 20, 28, 'こもれびの年末キャンペーン（架空）· 棒の長さは実際の比率ではありません', { w: 520, cls: 'tnonprofits-cap' }) +
        F.map(function (s, k) {
          return I('f' + k, 120, FY(k), '<span>' + s[0] + ' · ' + n(s[1]) + '</span>', { w: FW[k], h: 44, cls: 'tnonprofits-bar ' + s[2] }) +
            (k ? I('rt' + k, 20, FY(k) - 14, '↓ ' + pct(RATE[k - 1]), { w: 86, cls: 'tnonprofits-tag ' + s[2] }) : '');
        }).join('') +
        I('side', 570, 56, '', { w: 210, cls: 'card gray tnonprofits-side' }) +
        I('t0', 360, 168, K.tile('寄付者1人の獲得費用', yen(PER_DONOR), f('初回寄付 {0}', yen(GIFT))), { w: 180, cls: 'tnonprofits-tile green' }) +
        I('l0', 570, 60, K.tile('1回きりの寄付者', yen(LTV_ONE), f('{0} ÷ (1 − {1})', yen(GIFT), pct(RET_ONE))), { w: 210, cls: 'tnonprofits-tile amber' }) +
        I('l1', 570, 160, K.tile('毎月寄付者', yen(LTV_M), f('{0} ÷ (1 − {1})', yen(YEAR_M), pct(RET_M))), { w: 210, cls: 'tnonprofits-tile purple' }) +
        I('ltvcap', 570, 262, '生涯価値：寄付者が続けている間に寄付する総額', { w: 210, cls: 'tnonprofits-sub' }) +
        I('rec', 570, 50, hd('寄付者の記録') + '<div class="tnonprofits-rec">' + REC.map(function (r) {
          return '<div class="tnonprofits-fld"><i>' + r[0] + '</i><b>' + r[1] + '</b></div>';
        }).join('') + '</div>', { w: 210, cls: 'card blue tnonprofits-card' }) +
        K.moral(st, '寄付者をつなぎとめる方が、見つけるより安い'),
      steps: [
        { l: ['h1', 'camp'], on: 'cap side ' + bars(1), say: f('年末キャンペーンは手紙、メール、SNSで{0}人に<b>届きます</b>。', n(F[0][1])), set: function (a) {
          side(a, '年末キャンペーン', ['12月は寄付が最も多い月。', '明確なストーリー1つ：1人の子ども、1つのニーズ、1つの寄付。']);
        } },
        { l: ['h2', 's1'], on: 'cap side ' + bars(2), say: f('うち{0}人が寄付ページを訪れます。届いた人の<b>{1}</b>です。', n(F[1][1]), pct(RATE[0])), set: function (a) {
          side(a, '寄付ページ', ['短いフォーム、少ないクリック。', '成果と結びついた金額の例示。']);
        } },
        { l: ['s1'], on: 'cap side t0 ' + bars(3), say: f('{0}人が平均{1}の<b>初回寄付</b>をして、合計{2}。キャンペーン費用は{3}なので、新しい寄付者1人の獲得に{4}かかりました。', n(F[2][1]), yen(GIFT), M(RAISED), M(COST), yen(PER_DONOR)), set: function (a) {
          side(a, '初回寄付', [f('{0} × {1} = <b>{2}</b>', n(F[2][1]), yen(GIFT), M(RAISED)), '初回寄付では寄付者を見つける費用がやっと回収できる程度。']);
        }, wait: 4400 },
        { l: ['h3', 'thx'], on: 'cap side t0 ' + bars(3), say: 'CRMが<b>48時間以内のお礼</b>と税控除用の領収書を送ります。早く個別のお礼をすることが、2回目の寄付への最も安い道です。', set: function (a) {
          side(a, 'お礼と報告', ['48時間以内にお礼。', '寄付者の確定申告用の領収書。', '3か月後：寄付が何をしたか。']);
          a.send(st.id('side'), st.id('f2'), '✉ ありがとう', 'tnonprofits-pk');
        }, wait: 4000 },
        { l: ['s2', 'ret'], on: 'cap side ' + bars(4), say: f('1年以内に<b>2回目の寄付</b>をするのは{0}人だけ。継続率は{1}です。多くの団体が最も取りこぼす段階です。', F[3][1], pct(RATE[2])), set: function (a) {
          side(a, '継続率', [f('{1}人中{0}人が再び寄付 = <b>{2}</b>', F[3][1], F[2][1], pct(RATE[2])), 'キャンペーン別に毎月確認する。']);
        }, wait: 4000 },
        { l: ['s2'], on: 'cap side ' + bars(5), say: f('{0}人が月{1}の<b>毎月寄付者</b>になります。少額ですが、安定していて使途自由です。', F[4][1], yen(MONTHLY)), set: function (a) {
          side(a, '毎月の寄付', [f('{0} × 12 = 1人あたり年間<b>{1}</b>', yen(MONTHLY), yen(YEAR_M)), 'やめるまで自動で支払われる。']);
        } },
        { l: ['h4', 'ltv'], on: 'cap l0 l1 ltvcap ' + bars(5), say: f('<b>生涯価値</b> = 年間寄付額 ÷（1 − 継続率）。毎月寄付者の価値は{0}で、1回きりの寄付者の約{1}倍です。', yen(LTV_M), Math.round(LTV_M / LTV_ONE)), wait: 4400 },
        { l: ['h5', 'crm'], on: 'cap rec ' + bars(5), say: 'CRMの<b>寄付者の記録</b>には寄付、同意、関心が入っているので、どのメッセージもその人に合わせ、選択を尊重できます。', set: function (a) {
          a.flash(st.id('rec'));
        }, wait: 4000 },
        { l: ['take'], on: 'cap l0 l1 ltvcap moral ' + bars(5), say: '新しい寄付者を見つけるだけでなく、<b>つなぎとめる</b>ことにお金を使いましょう。お礼、報告、毎月寄付の簡単な方法です。' }
      ]
    }));
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'fundraising-funnel': {
        facts: [['寄付者の継続率', '昨年の寄付者のうち、今年も寄付した人の割合。'],
          ['寄付者1人あたりの獲得費用', 'キャンペーン費用 ÷ 新しい寄付者数。'],
          ['生涯価値（LTV）', '寄付者1人からの寄付総額の見込み。およそ年間寄付額 ÷（1 − 継続率）。'],
          ['定期（毎月）寄付', '毎月の自動的な寄付。予測しやすく、ふつう使途自由な収入。'],
          ['寄付者CRM', '寄付者の基幹記録システム：寄付、同意、希望、領収書、連絡履歴。']],
        pitfalls: ['初回寄付で集まった金額だけでキャンペーンを評価すること。',
          'お礼が遅いか画一的で、初めての寄付者が自分の寄付の成果を知らないままになること。',
          '同意していない人に郵送や電話をする、または「電話不可」の印を無視すること。'],
        uses: ['年末キャンペーンとその後のフォローの計画。', '1回きりの寄付者を毎月寄付へ移行させる。',
          '理事会のKPI：継続率、集めた1円あたりの費用、毎月寄付者の数。'],
        interview: [{ q: '初回寄付では赤字のキャンペーンが、それでも良い投資になりうるのはなぜですか？',
          a: '価値はその後の寄付から生まれるからです。新しい寄付者の獲得に3,000円かかり、1回5,000円の寄付なら利幅は薄いですが、40%が再び寄付し、一部が毎月寄付者になれば、生涯価値は獲得費用よりはるかに大きくなります。' }]
      }
    });
  })();

  /* ======================= 3. Managing volunteers ======================= */
  (function () {
    var st = K.stage('tnonprofits-m3-');
    var I = st.I;
    var nt = K.notes('volunteer-management', [
      ['h1', '# ボランティアのマネジメント'],
      ['life', '募集 → 審査 → 研修 → 初回の活動 → 継続'],
      ['', ''],
      ['h2', '# パイプライン'],
      ['p1', '- 登録200人、説明会に来たのは140人'],
      ['p2', '- 子どもと関わる活動のための審査と研修'],
      ['p3', '- 2週間以内に初回の活動を。でないと離れていく'],
      ['', ''],
      ['h3', '# シフト管理'],
      ['sch', '- 週ごとのシフト表：空きを早く見つけ、待機リストで埋める'],
      ['', ''],
      ['h4', '# 価値とコスト'],
      ['val', '- 活動中70人 × 8時間 = 月560時間'],
      ['cost', '- 有給のコーディネーターがいてこそ回る'],
      ['', ''],
      ['take', '→ ボランティアは時間をくれる。あなたは支援、感謝、明確な役割を返す']
    ]);
    var P = [['登録', 200, 'gray'], ['説明会', 140, 'blue'], ['審査・研修済み', 120, 'purple'], ['初回の活動', 90, 'amber'], ['3か月後も活動中', 70, 'green']];
    var ACTIVE = P[4][1], HRS = 8, MONTH_H = ACTIVE * HRS, RATE = 1200, VAL_M = MONTH_H * RATE, VAL_Y = VAL_M * 12, COORD = 4800000;
    var NEED = 6, DAYS = ['月', '火', '水', '木', '金'];
    var FILLED = [6, 5, 6, 6, 4, 6, 6, 6, 3, 5];
    var GAPS = sum(FILLED.map(function (v) { return NEED - v; }));
    if (MONTH_H !== 560 || VAL_M !== 672000 || VAL_Y !== 8064000 || GAPS !== 7 || FILLED.length !== DAYS.length * 2) throw new Error('volunteer-management: data');
    var NX = function (k) { return 16 + k * 156; };
    var nodes = function (k) { return range(k).map(function (j) { return 'n' + j + (j ? ' w' + (j - 1) : ''); }).join(' '); };
    var grid = function (fill) {
      var h = '<div class="tnonprofits-grid" style="grid-template-columns: 70px repeat(5, 1fr)"><span class="tnonprofits-gh"></span>' +
        DAYS.map(function (d) { return '<span class="tnonprofits-gh">' + d + '</span>'; }).join('');
      ['15:00', '17:00'].forEach(function (t, r) {
        h += '<span class="tnonprofits-gh">' + t + '</span>';
        DAYS.forEach(function (d, k) {
          var v = fill[k * 2 + r];
          h += '<span class="' + (v >= NEED ? 'tnonprofits-yes' : 'tnonprofits-no') + '">' + v + '/' + NEED + '</span>';
        });
      });
      return h + '</div>';
    };
    var FULL = FILLED.map(function () { return NEED; });
    var note = function (a, html) { st.text(a, 'note', html); };
    S.push(K.lesson({
      level: 'mid', id: 'volunteer-management', title: 'ボランティアのマネジメント', pillar: '人',
      tag: 'ボランティアは無料ではありません。明確な<b>パイプライン</b>、シフト表、コーディネーターが登録を安定した支援に変えます。',
      nt: nt, st: st,
      html:
        LL.svg(range(4).map(function (k) { return st.W('w' + k, 'M ' + (NX(k) + 138) + ' 92 L ' + (NX(k + 1) - 3) + ' 92', {}); }).join('')) +
        P.map(function (p, k) { return I('n' + k, NX(k), 56, K.node(p[0], n(p[1])), { w: 136, h: 72, cls: 'tnonprofits-node ' + p[2] }); }).join('') +
        I('note', 16, 146, '', { w: 768, cls: 'tnonprofits-tag gray' }) +
        I('ros', 16, 196, hd('講師のシフト表 · 各回6人必要') + '<div id="tnonprofits-m3-g"></div>', { w: 470, cls: 'card gray tnonprofits-card' }) +
        I('t0', 510, 196, K.tile('ボランティア時間', f('{0} h', MONTH_H), f('活動中{0}人 × 月{1}時間', ACTIVE, HRS)), { w: 130, cls: 'tnonprofits-tile green' }) +
        I('t1', 650, 196, K.tile('時間の価値', M(VAL_Y), f('年間、時給{0}で換算（例）', yen(RATE))), { w: 134, cls: 'tnonprofits-tile blue' }) +
        I('t2', 510, 300, K.tile('コーディネーター', M(COORD), '年間：仕組みを回すための費用'), { w: 274, cls: 'tnonprofits-tile amber' }) +
        K.moral(st, 'ボランティアは時間をくれる。あなたは支援、感謝、明確な役割を返す'),
      reset: function (a) {
        st.mark(a, range(5).map(function (k) { return 'n' + k; }).join(' '), '', 'tnonprofits-on');
        a.text(st.id('g'), grid(FILLED)); st.tone(a, 'ros', 'gray');
      },
      steps: [
        { l: ['h1', 'life'], on: 'note ' + nodes(1), say: f('テレビで紹介された後、<b>{0}人</b>がこもれびの学習支援ボランティアに登録しました。ここまでは簡単な部分です。', P[0][1]), set: function (a) {
          note(a, '登録は約束であって、まだボランティアではない。'); st.mark(a, 'n0', 'n0', 'tnonprofits-on');
        } },
        { l: ['h2', 'p1'], on: 'note ' + nodes(2), say: f('{0}人が<b>説明会</b>に来て、使命、ルール、活動の様子を学びます。', P[1][1]), set: function (a) {
          note(a, '役割を正直に説明する：時間、仕事、受けられる支援。'); st.mark(a, 'n0 n1', 'n1', 'tnonprofits-on');
        } },
        { l: ['p2'], on: 'note ' + nodes(3), say: f('子どもと関わるには<b>審査</b>が必要です。面接、推薦者の確認、行動規範への署名。その後に研修。残るのは{0}人です。', P[2][1]), set: function (a) {
          note(a, 'セーフガーディングが先：子どもに会う前に審査と研修。'); st.mark(a, 'n0 n2', 'n2', 'tnonprofits-on');
        }, wait: 4200 },
        { l: ['p3'], on: 'note ' + nodes(4), say: f('<b>初回の活動</b>は早く。{0}人が2週間以内に始めます。長く待った人は来なくなることが多いのです。', P[3][1]), set: function (a) {
          note(a, 'スピードが大事：待つほど離脱が増える。'); st.mark(a, 'n0 n3', 'n3', 'tnonprofits-on');
        } },
        { l: ['p3'], on: 'note ' + nodes(5), say: f('3か月後、<b>活動中は{0}人</b>。登録者の{1}です。営業のファネルのように、どこで離れるかを見ます。', ACTIVE, pct(ACTIVE / P[0][1])), set: function (a) {
          note(a, '最大の離脱：説明会の前と初回の活動の前。'); st.mark(a, 'n0 n4', 'n4', 'tnonprofits-on');
        } },
        { l: ['h3', 'sch'], on: 'note ros ' + nodes(5), say: f('週ごとの<b>シフト表</b>では、各回に講師{0}人が必要です。今週は{1}か所の空きがあります。', NEED, GAPS), set: function (a) {
          note(a, '赤いマス：講師が足りなくなる回。'); st.tone(a, 'ros', 'red');
        } },
        { l: ['sch'], on: 'note ros ' + nodes(5), say: 'コーディネーターが、都合と科目が合う<b>待機リスト</b>の人に頼みます。これで全部の回が埋まりました。', set: function (a) {
          note(a, '都合とスキルはボランティアの記録に残す。'); a.text(st.id('g'), grid(FULL)); st.tone(a, 'ros', 'green');
        } },
        { l: ['h4', 'val', 'cost'], on: 'note ros t0 t1 t2 ' + nodes(5), say: f('月{0}時間は、例の時給で換算すると年間約<b>{1}</b>の価値です。そのために{2}のコーディネーターが必要です。', MONTH_H, M(VAL_Y), M(COORD)), set: function (a) {
          note(a, 'ボランティア時間を報告する：資金提供者も理事会も知りたがっている。'); a.text(st.id('g'), grid(FULL)); st.tone(a, 'ros', 'green');
        }, wait: 4400 },
        { l: ['take'], on: 'note ros t0 t1 t2 moral ' + nodes(5), say: '役割が明確で、初回の活動がすぐ来て、誰かが<b>感謝</b>してくれると、ボランティアは続きます。', set: function (a) {
          note(a, '表彰：お礼、修了証、活動の成果のストーリー。'); a.text(st.id('g'), grid(FULL)); st.tone(a, 'ros', 'green');
        } }
      ]
    }));
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'volunteer-management': {
        facts: [['ボランティアのライフサイクル', '募集、審査、受け入れ、シフト調整、支援、表彰。離れるときにも感謝する。'],
          ['セーフガーディング', '子どもや弱い立場の大人を危害から守るための方針と確認。'],
          ['ボランティアの継続率', '一定期間（例：3か月や12か月）後も活動しているボランティアの割合。'],
          ['待機リスト', '急な空きを埋めてくれる、研修済みのボランティア。'],
          ['ボランティア時間の価値', '時間 × 時給。現金ではなく、報告用の推計。']],
        pitfalls: ['コーディネーター、研修、感謝なしに、ボランティアを無料の労働力として扱うこと。',
          '新しい登録者を初回の活動まで何週間も待たせること。',
          '職員の友人だからと審査を省くこと。'],
        uses: ['学習支援、フードバンク、イベントの週ごとのシフト表。', '資金提供者や理事会へのボランティア時間の報告。',
          '企業と調整する社員ボランティアの日。'],
        interview: [{ q: '登録した人の半分が一度も活動しません。何を変えますか？',
          a: 'どこで離れるかを見ます。たいていは待ち時間です。説明会の回数を増やし、初回の活動までの期間を短くし、新人ごとに相談相手を付け、初回の後にリマインダーとお礼を送ります。' }]
      }
    });
  })();

  /* ======================= 4. The non-profit tech stack ======================= */
  (function () {
    var st = K.stage('tnonprofits-m4-');
    var I = st.I;
    var nt = K.notes('nonprofit-stack', [
      ['h1', '# 非営利団体のシステムとデータ'],
      ['few', '少ないシステム、明確な流れ、それぞれに担当者'],
      ['', ''],
      ['h2', '# お金が入る'],
      ['web', '- ウェブサイトと寄付フォーム → 決済代行'],
      ['crm', '- 寄付者CRM：寄付、領収書、お礼'],
      ['acc', '- 会計：すべての寄付に基金コード'],
      ['', ''],
      ['h3', '# 人とプログラム'],
      ['vol', '- ボランティアアプリ：都合、時間、審査'],
      ['case', '- ケース管理：支援対象の人々'],
      ['wall', '- 受益者データを寄付者CRMに絶対にコピーしない'],
      ['', ''],
      ['h4', '# 報告'],
      ['rep', '- ダッシュボード：合計とアウトカム、名前なし'],
      ['kpi', '- 継続率40% · 準備金4か月 · 就職60% · 560時間'],
      ['', ''],
      ['take', '→ 少ないシステム、明確な流れ、受益者データの周りに壁']
    ]);
    /* [key, x, y, title, sub, tone] */
    var N = [['web', 20, 50, 'ウェブサイト + 寄付フォーム', '玄関口', 'blue'], ['pay', 20, 150, '決済代行', 'カード、銀行振込', 'gray'],
      ['email', 315, 50, 'メールツール', 'お礼、ニュースレター', 'blue'], ['crm', 315, 150, '寄付者CRM', '寄付、同意、領収書', 'green'],
      ['acct', 610, 50, '会計', '基金コード', 'amber'], ['rep', 610, 160, '報告ダッシュボード', '合計のみ、名前なし', 'purple'],
      ['vol', 20, 270, 'ボランティアアプリ', '都合、時間', 'amber'], ['case', 315, 282, 'ケース管理', '受益者の記録', 'red']];
    var NW = 170, NH = 58;
    var C = {};
    N.forEach(function (x) { C[x[0]] = x; });
    var KPI = [['寄付者の継続率', '40%'], ['準備金', '4か月'], ['6か月後の就職', '60%'], ['ボランティア時間', '月560時間']];
    if (KPI.length !== 4) throw new Error('nonprofit-stack: data');
    var all = N.map(function (x) { return x[0]; }).join(' ');
    var side = function (a, html) { st.text(a, 'note', html); };
    S.push(K.lesson({
      level: 'mid', id: 'nonprofit-stack', title: '非営利団体のシステムとデータ', pillar: 'システム',
      tag: '構成例：<b>お金</b>、<b>人</b>、<b>プログラム</b>のデータを少数のシステムで扱い、受益者データの周りに壁を作ります。',
      nt: nt, st: st,
      html:
        I('zone', 300, 262, '<span class="region-l">アクセス制限</span>', { w: 200, h: 100, cls: 'region' }) +
        LL.svg(
          st.W('wp', 'M 105 108 L 105 147') + st.W('pc', 'M 190 179 L 312 179') + st.W('ce', 'M 400 148 L 400 111') +
          st.W('ca', 'M 485 168 L 607 86') + st.W('vc', 'M 190 290 L 312 200') + st.W('cr', 'M 485 190 L 607 190') +
          st.W('ar', 'M 695 108 L 695 157') + st.W('xr', 'M 485 312 L 607 214', { cls: 'dashed' })) +
        N.map(function (x) { return I(x[0], x[1], x[2], K.node(x[3], x[4]), { w: NW, h: NH, cls: 'tnonprofits-node ' + x[5] }); }).join('') +
        I('block', 352, 226, '✗ コピーなし', { w: 96, cls: 'tnonprofits-tag red' }) +
        I('kpi', 560, 236, hd('ダッシュボードのKPI') + '<div class="tnonprofits-grid" style="grid-template-columns: 1fr 1fr">' + KPI.map(function (k) { return '<span>' + k[0] + '<br><b>' + k[1] + '</b></span>'; }).join('') + '</div>', { w: 224, cls: 'card purple tnonprofits-card' }) +
        I('note', 520, 300, '', { w: 264, cls: 'tnonprofits-tag gray' }) +
        K.moral(st, '少ないシステム、明確な流れ、受益者データの周りに壁'),
      reset: function (a) { st.mark(a, all, '', 'tnonprofits-on'); },
      steps: [
        { l: ['h1', 'few'], on: 'note ' + all + ' zone', say: '小さな非営利団体でも複数のシステムを使っています。コツは<b>少なく</b>保ち、つなぎ、それぞれに担当者を決めることです。', set: function (a) {
          side(a, '8つの箱は構成の一例。もっと少なくてもよい。');
        } },
        { l: ['h2', 'web'], on: 'note web pay wp', say: '寄付者が<b>ウェブサイト</b>で寄付します。カードや銀行振込は決済代行が受けるので、団体がカード番号を保存することはありません。', set: function (a) {
          side(a, 'カード情報は決済代行に持たせる。'); st.mark(a, all, 'web pay', 'tnonprofits-on');
          a.send(st.id('web'), st.id('pay'), '¥5,000', 'tnonprofits-pk');
        } },
        { l: ['crm'], on: 'note web pay crm email wp pc ce', say: '寄付は<b>寄付者CRM</b>に入り、お礼メールと領収書が送られます。', set: function (a) {
          side(a, 'CRMは寄付者ごとの唯一の記録。'); st.mark(a, all, 'crm', 'tnonprofits-on');
          a.send(st.id('pay'), st.id('crm'), 'gift'); a.later(600, function () { a.send(st.id('crm'), st.id('email'), '✉'); });
        } },
        { l: ['acc'], on: 'note web pay crm email acct wp pc ce ca', say: '寄付は基金コード付きで<b>会計</b>へ流れるので、使途指定のお金は帳簿上も使途指定のままです。', set: function (a) {
          side(a, 'CRMの合計 = 会計の合計。毎月確認。'); st.mark(a, all, 'acct', 'tnonprofits-on');
          a.send(st.id('crm'), st.id('acct'), 'F-TUT');
        } },
        { l: ['h3', 'vol'], on: 'note web pay crm email acct vol wp pc ce ca vc', say: '<b>ボランティアアプリ</b>は都合、時間、審査日を管理します。ボランティアの多くは寄付者でもあるので、CRMとつながります。', set: function (a) {
          side(a, '審査には期限がある：アプリで警告すべき。'); st.mark(a, all, 'vol', 'tnonprofits-on');
        }, wait: 4000 },
        { l: ['case'], on: 'note ' + all + ' zone wp pc ce ca vc', say: '<b>ケース管理</b>には支援する子どもと家族の記録があります。開けるのはケースワーカーだけです。', set: function (a) {
          side(a, '組織全体で最も機微なデータ。'); st.mark(a, all, 'case', 'tnonprofits-on');
        } },
        { l: ['wall'], on: 'note ' + all + ' zone block wp pc ce ca vc', say: 'ケース記録から寄付者CRMへの<b>つながりはありません</b>。受益者データを募金に使ってはいけません。', set: function (a) {
          side(a, '目的が違い、扱う人が違い、システムも違う。'); st.mark(a, all, 'case crm', 'tnonprofits-on');
        }, wait: 4000 },
        { l: ['h4', 'rep'], on: 'note ' + all + ' zone block wp pc ce ca vc cr ar xr', say: '<b>ダッシュボード</b>は各システムから合計を取ります。ケース管理からは件数だけで、名前は決して取りません。', set: function (a) {
          side(a, '点線：集計した数字のみ。'); st.mark(a, all, 'rep', 'tnonprofits-on');
        } },
        { l: ['kpi'], on: all + ' zone block kpi wp pc ce ca vc cr ar xr', say: '理事会はいくつかの<b>KPI</b>を見ます。寄付者の継続率、準備金の月数、アウトカムの割合、ボランティア時間です。', set: function (a) {
          st.mark(a, all, 'rep', 'tnonprofits-on');
        } },
        { l: ['take'], on: all + ' zone block kpi wp pc ce ca vc cr ar xr moral', say: 'システムは<b>少なく</b>、流れは明確に、支援する人々の周りには壁を。' }
      ]
    }));
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'nonprofit-stack': {
        facts: [['寄付者CRM', '支援者の基幹記録システム：寄付、同意、領収書、連絡。'],
          ['ケース管理システム', '支援対象者の記録：ニーズ、計画、訪問、アウトカム。'],
          ['基金コード', '各取引がどの基金（使途指定かどうか）に属するかを示すタグ。'],
          ['決済代行', 'カードや銀行の支払いを受けるサービス。団体はカード番号を保存しない。'],
          ['集計データ', '名前のない件数や合計。報告やダッシュボードにより安全。']],
        pitfalls: ['寄付者、ボランティア、受益者を1つの共有スプレッドシートで管理すること。',
          '誰も照合しないため、CRMと会計の合計がいつまでも合わないこと。',
          'チームごとに別のツールを使い、それぞれが連絡先リストのコピーを持つこと。'],
        uses: ['CRM導入やスプレッドシートからの移行の計画。', 'データ保護のレビュー：個人データの種類ごとの保管場所。',
          '信頼できる少数の数字で作る理事会向けダッシュボード。'],
        interview: [{ q: '受益者データを寄付者CRMに入れないのはなぜですか？',
          a: '違う目的で集めたもので、機微な情報が多く、CRMを使う人（ファンドレイザー）には見る必要がないからです。アクセス制限のある別のシステムに置くことで、支援する人々と組織の信頼を守れます。' }]
      }
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);
})();
