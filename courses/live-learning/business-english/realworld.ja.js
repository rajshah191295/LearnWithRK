/* English for Japanese Speakers track: Real world lessons (level 'pro'): incident updates for an
 * overseas client, clear requirements for an offshore team, presenting and Q&A to global stakeholders.
 * Uses window.BEN from core.js. Every class and id starts with ben- (CSS: realworld.css).
 * Every step paints its full end state. People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var I = LL.item, K = window.BEN;
  if (!K) throw new Error('business-english: core.js must load first');
  var S = [];

  /* ======================= 10. Incident updates ======================= */
  /* checkout error rate (%) in 5-minute slots from 14:00 JST */
  var ERR = [0, 12, 13, 12, 12, 11, 12, 4, 1, 0, 0, 0];
  var hm = function (min) { var h = Math.floor(min / 60), m = min % 60; return (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m; };
  var JST0 = 14 * 60;
  var utc = function (jstMin) { return hm((jstMin - 9 * 60 + 1440) % 1440); };
  var START = 14 * 60 + 5, FIXED = 14 * 60 + 45, DUR = FIXED - START;
  if (DUR !== 40 || utc(START) !== '05:05' || utc(FIXED) !== '05:45' || ERR.length !== 12 || Math.max.apply(null, ERR) !== 13) throw new Error('be-incident: data drifted');
  var inCode = [
    '# 障害報告の4つの部分',
    '状況：Investigating / Identified / Monitoring / Resolved',
    '影響：誰が、どれくらい影響を受けているか',
    '対応：今何をしているか',
    '次回の報告：時刻を UTC で',
    '',
    '# 意味を運ぶ時制',
    'have been failing → まだ続いている',
    'are rolling back → 今まさに進行中',
    'has been working since → 直って、今も正常',
    '',
    '# 避けること',
    '- 推測（“maybe the database”）',
    '- 事実より先の長いおわび',
    '',
    '# まとめ',
    '- 事実、影響、対応、次回の報告'
  ];
  /* updates: [status, tone, JST minute posted, message] */
  var UP = [
    ['Investigating', 'red', 14 * 60 + 15, 'Since 05:05 UTC, about 12% of checkout requests have been failing. We are investigating. Next update by 05:45 UTC.'],
    ['Identified', 'amber', 14 * 60 + 20, 'A configuration change deployed at 05:00 UTC caused the errors. We are rolling it back now. Next update by 05:50 UTC.'],
    ['Monitoring', 'blue', 14 * 60 + 50, 'Checkout has been working normally since 05:45 UTC. We are monitoring it closely.'],
    ['Resolved', 'green', 15 * 60 + 15, 'From 05:05 to 05:45 UTC (40 minutes), about 12% of checkouts failed. We apologize for the disruption. A full report will follow within five business days.']
  ];
  if (utc(UP[0][2]) !== '05:15' || utc(JST0) !== '05:00') throw new Error('be-incident: update times');
  var IN_ALL = ['ben-r1-ch', 'ben-r1-ck', 'ben-r1-up', 'ben-r1-av', 'ben-r1-tn', 'ben-r1-pm', 'ben-r1-moral'];
  var inP = K.painter(IN_ALL);
  var inBars = function (a, n) { ERR.forEach(function (e, k) { a.css('ben-r1-b' + k, 'height', (k < n ? Math.max(3, e * 7) : 0) + 'px'); }); };
  var inUp = function (a, k) {
    var u = UP[k];
    a.text('ben-r1-us', u[0]); a.text('ben-r1-ut', '投稿 ' + hm(u[2]) + ' JST · ' + utc(u[2]) + ' UTC'); a.text('ben-r1-um', u[3]); K.tone(a, 'ben-r1-up', u[1]);
  };
  S.push({
    level: 'pro', id: 'be-incident', title: '海外顧客への障害報告', pillar: '障害対応', file: 'incident-update.md',
    tag: '障害時、海外の顧客に必要なのは<b>事実、影響、対応、次回の報告時刻</b>を相手のタイムゾーンで伝えることで、長いおわびではありません。',
    code: inCode.join('\n'),
    html: I('ben-r1-ch', 20, 12, '<span class="ben-lb">Bluecrest Retail の決済 · エラー率 · Hoshino Digital の API</span><div class="ben-r1-bars">' + ERR.map(function (e, k) {
      return '<div class="ben-r1-col"><i id="ben-r1-b' + k + '"></i><small>' + hm(JST0 + k * 5) + '</small></div>';
    }).join('') + '</div>', { w: 760, cls: 'card gray hidden' }) +
      I('ben-r1-ck', 560, 186, '<span class="ben-lb">顧客は UTC で読む</span><div class="ben-r1-tm">14:05 JST</div><div class="ben-r1-tm ben-r1-tu">= 05:05 UTC</div>' +
        '<div class="ben-small">JST = UTC+9</div>', { w: 220, cls: 'card blue hidden' }) +
      I('ben-r1-up', 20, 186, '<span class="ben-lb" id="ben-r1-us"></span><span class="ben-r1-ut" id="ben-r1-ut"></span><div class="ben-note ben-r1-um" id="ben-r1-um"></div>', { w: 520, cls: 'card gray hidden' }) +
      I('ben-r1-av', 560, 186, '<span class="ben-lb">避ける</span><div class="ben-small ben-no">We are very sorry for the big trouble.</div><div class="ben-small ben-no">Maybe the database is broken.</div>' +
        '<div class="ben-small">事実を先に、推測はしない</div>', { w: 220, cls: 'card red hidden' }) +
      I('ben-r1-tn', 560, 186, '<span class="ben-lb">時制 = 意味</span><div class="ben-small"><b>have been failing</b>：まだ続いている</div><div class="ben-small"><b>are rolling back</b>：今</div>' +
        '<div class="ben-small"><b>has been working since</b>：直って、今も正常</div>', { w: 220, cls: 'card purple hidden' }) +
      I('ben-r1-pm', 560, 186, '<span class="ben-lb">詳細な報告書</span><div class="ben-small">時系列 · 影響 · 根本原因 · 対応策</div><div class="ben-small">非難しない：人ではなく仕組みについて</div>', { w: 220, cls: 'card green hidden' }) +
      K.moral('ben-r1-moral', '事実、影響、対応、次回の報告を、顧客のタイムゾーンで'),
    steps: [
      { line: [0], say: '東京の Hoshino Digital は、米国の Bluecrest Retail の決済 API を運用しています。<b>14:05 JST</b>、エラーが約12%に急増します。',
        run: function (a) { inP(a, 'ben-r1-ch'); inBars(a, 3); }, wait: 3800 },
      { line: [4], say: '顧客のチームは JST で考えません。時刻は<b>UTC</b>（または相手のタイムゾーン）で伝えます：14:05 JST は<b>05:05 UTC</b>です。',
        run: function (a) { inP(a, 'ben-r1-ch ben-r1-ck'); inBars(a, 3); a.flash('ben-r1-ck'); }, wait: 3800 },
      { line: [1, 2, 3, 4], say: '分かっていることが少なくても、最初の報告は早く出します：<b>状況、影響、対応、次回の報告</b>。',
        run: function (a) { inP(a, 'ben-r1-ch ben-r1-ck ben-r1-up'); inBars(a, 4); inUp(a, 0); }, wait: 4000 },
      { line: [11, 12, 13], say: 'この段階では推測や長いおわびは避けます。顧客は自社の顧客に何を伝えるか決めるための事実を必要としています。',
        run: function (a) { inP(a, 'ben-r1-ch ben-r1-av ben-r1-up'); inBars(a, 4); inUp(a, 0); }, wait: 3800 },
      { line: [1, 8], say: '14:20、原因が判明します。<b>Identified</b>：何が原因で、今何をしているかを伝えます。',
        run: function (a) { inP(a, 'ben-r1-ch ben-r1-tn ben-r1-up'); inBars(a, 7); inUp(a, 1); }, wait: 3800 },
      { line: [7, 8, 9], say: 'ロールバック後、エラーはゼロになります。<b>Monitoring</b>：“has been working since” は、直って今も正常という意味です。',
        run: function (a) { inP(a, 'ben-r1-ch ben-r1-tn ben-r1-up'); inBars(a, 12); inUp(a, 2); }, wait: 3800 },
      { line: [1, 2], say: '<b>Resolved</b>：数字での影響（05:05〜05:45、<b>40分</b>）、はっきりしたおわびを1つ、詳細な報告書がいつ届くか。',
        run: function (a) { inP(a, 'ben-r1-ch ben-r1-tn ben-r1-up'); inBars(a, 12); inUp(a, 3); }, wait: 4200 },
      { line: [15], say: '続いて詳細な報告書：時系列、影響、根本原因、対応策を、<b>非難しない</b>形で書きます。',
        run: function (a) { inP(a, 'ben-r1-ch ben-r1-pm ben-r1-up'); inBars(a, 12); inUp(a, 3); }, wait: 3600 },
      { line: [15, 16], say: '決まった間隔での短く事実に基づく報告が、障害時の顧客の信頼を保ちます。',
        run: function (a) { inP(a, 'ben-r1-ch ben-r1-pm ben-r1-up ben-r1-moral'); inBars(a, 12); inUp(a, 3); }, wait: 3400 }
    ]
  });

  /* ======================= 11. Clear requirements for an offshore team ======================= */
  var VAGUE = ['fast', 'nice', 'like the old system'];
  /* questions from the dev team, then the rewrite: [question, keyword, requirement, tone] */
  var RQ = [
    ['どれくらい速く？何人のユーザーで？', 'MUST', 'Search MUST return results in under 0.5 seconds for 95% of requests.', 'red'],
    ['“nice” とは？どの項目？', 'SHOULD', 'Each result SHOULD show the product image, name, price and stock.', 'amber'],
    ['旧システムのどの部分？', 'MAY', 'Search MAY match part of a word: “blu” finds “blue”.', 'blue']
  ];
  if (RQ.length !== VAGUE.length) throw new Error('be-offshore: one question per vague word');
  var P95_MS = 500, PRODUCTS = 10000;
  if (P95_MS / 1000 !== 0.5 || PRODUCTS !== 1e4) throw new Error('be-offshore: numbers');
  var ofCode = [
    '# あいまいな言葉は手戻りを生む',
    'fast? nice? like the old system?',
    '',
    '# 各要件をテスト可能にする',
    'MUST → 必須',
    'SHOULD → 正当な理由がない限り期待される',
    'MAY → 任意',
    '（RFC 2119 で定義された意味）',
    '',
    '# 受け入れ基準',
    'Given … when … then …',
    '',
    '# 第二言語の読み手のための平易な英語',
    'touch base → talk briefly（少し話す）',
    'ASAP → 日付と時刻',
    '# まとめ',
    '- 1行に1つの考え、数字つきで'
  ];
  var RQ_IDS = RQ.map(function (r, k) { return 'ben-r2-q' + k; });
  var OF_ALL = ['ben-r2-vg', 'ben-r2-ct', 'ben-r2-ac', 'ben-r2-id', 'ben-r2-moral'].concat(RQ_IDS);
  var ofP = K.painter(OF_ALL);
  /* state of each card: 0 question, 1 requirement */
  var ofCards = function (a, st) {
    RQ.forEach(function (r, k) {
      var id = RQ_IDS[k], done = st[k] === 1;
      a.text(id + '-l', done ? r[1] : '質問 ' + (k + 1));
      a.text(id + '-t', done ? r[2] : r[0]);
      K.tone(a, id, done ? 'green' : 'gray');
    });
    var open = RQ.length - st.filter(function (s) { return s === 1; }).length;
    a.text('ben-r2-cn', String(open));
    K.tone(a, 'ben-r2-ct', open ? 'red' : 'green');
  };
  var ofVague = function (a, on) { VAGUE.forEach(function (v, k) { a.rm('ben-r2-v' + k, 'ben-on'); if (on) a.add('ben-r2-v' + k, 'ben-on'); }); };
  S.push({
    level: 'pro', id: 'be-offshore', title: 'オフショアチームへの明確な要件', pillar: '要件', file: 'requirements.md',
    tag: '双方が第二言語として英語を使うときは、<b>テスト可能な</b>要件を書きます：<b>MUST / SHOULD / MAY</b>、数字、平易な言葉。',
    code: ofCode.join('\n'),
    html: I('ben-r2-vg', 20, 12, '<span class="ben-lb">チケット SRCH-12 · 東京のプロダクトオーナーからベトナムのチームへ</span>' +
      '<div class="ben-r2-vt">“Please make the search <span class="ben-r2-v" id="ben-r2-v0">fast</span> and <span class="ben-r2-v" id="ben-r2-v1">nice</span>, ' +
      '<span class="ben-r2-v" id="ben-r2-v2">like the old system</span>.”</div>', { w: 590, cls: 'card gray hidden' }) +
      I('ben-r2-ct', 630, 12, '<span class="ben-lb">未解決の質問</span><div class="ben-count" id="ben-r2-cn">3</div>', { w: 150, cls: 'card red hidden' }) +
      RQ.map(function (r, k) {
        return I(RQ_IDS[k], 20 + k * 256, 104, '<span class="ben-lb" id="' + RQ_IDS[k] + '-l"></span><div class="ben-note" id="' + RQ_IDS[k] + '-t"></div>', { w: 248, cls: 'card gray hidden' });
      }).join('') +
      I('ben-r2-ac', 20, 246, '<span class="ben-lb">受け入れテスト</span><div class="ben-note"><b>Given</b> 10,000 products, <b>when</b> a user searches “blu”, <b>then</b> results appear in under 0.5 seconds and include “Blue Mug”.</div>',
        { w: 760, cls: 'card purple hidden' }) +
      I('ben-r2-id', 20, 246, '<span class="ben-lb">平易な英語 · 慣用句を避ける</span>' +
        '<div class="ben-r2-ig"><span><s>touch base</s> → talk briefly</span><span><s>ballpark figure</s> → rough estimate</span>' +
        '<span><s>ASAP</s> → by Friday 15:00 JST</span><span><s>as discussed</s> → write the decision</span></div>', { w: 760, cls: 'card blue hidden' }) +
      K.moral('ben-r2-moral', '1行に1つの考えを、テストできる数字と一緒に'),
    steps: [
      { line: [0], say: '東京のプロダクトオーナーがベトナムの開発チームに書きます。双方にとって英語は<b>第二言語</b>です。',
        run: function (a) { ofP(a, 'ben-r2-vg'); ofVague(a, false); }, wait: 3400 },
      { line: [1], say: 'テストできない言葉が3つあります：<b>fast</b>、<b>nice</b>、<b>like the old system</b>。読み手によって意味が変わります。',
        run: function (a) { ofP(a, 'ben-r2-vg ben-r2-ct'); ofVague(a, true); ofCards(a, [0, 0, 0]); }, wait: 3800 },
      { line: [1], say: 'リード開発者のミンが3つの質問を返します。答えがなければチームは推測し、後で手戻りが起きます。',
        run: function (a) { ofP(a, 'ben-r2-vg ben-r2-ct ' + RQ_IDS.join(' ')); ofVague(a, true); ofCards(a, [0, 0, 0]); }, wait: 3800 },
      { line: [3, 4], say: '<b>MUST</b>＋数字：95% のリクエストで0.5秒未満。これでチームはテストできます。',
        run: function (a) { ofP(a, 'ben-r2-vg ben-r2-ct ' + RQ_IDS.join(' ')); ofVague(a, true); ofCards(a, [1, 0, 0]); a.flash(RQ_IDS[0]); }, wait: 3800 },
      { line: [5], say: '<b>SHOULD</b>：期待されるが、正当な理由があれば省いてもよい。“Nice” は項目のリストになります。',
        run: function (a) { ofP(a, 'ben-r2-vg ben-r2-ct ' + RQ_IDS.join(' ')); ofVague(a, true); ofCards(a, [1, 1, 0]); a.flash(RQ_IDS[1]); }, wait: 3800 },
      { line: [6, 7], say: '<b>MAY</b>：任意。“Like the old system” は例つきの具体的な動作1つになります。未解決の質問：<b>0</b>。',
        run: function (a) { ofP(a, 'ben-r2-vg ben-r2-ct ' + RQ_IDS.join(' ')); ofVague(a, true); ofCards(a, [1, 1, 1]); a.flash(RQ_IDS[2]); }, wait: 3800 },
      { line: [9, 10], say: 'Given / When / Then 形式の<b>受け入れテスト</b>で、作業がいつ完了かが全員に分かります。',
        run: function (a) { ofP(a, 'ben-r2-vg ben-r2-ct ben-r2-ac ' + RQ_IDS.join(' ')); ofVague(a, true); ofCards(a, [1, 1, 1]); }, wait: 3800 },
      { line: [12, 13, 14], say: '<b>平易な英語</b>を使います。慣用句や略語は、第二言語の読み手にも翻訳ツールにも難しいからです。',
        run: function (a) { ofP(a, 'ben-r2-vg ben-r2-ct ben-r2-id ' + RQ_IDS.join(' ')); ofVague(a, true); ofCards(a, [1, 1, 1]); }, wait: 3800 },
      { line: [15, 16], say: '明確でテスト可能な一行が、タイムゾーンをまたぐ何日ものやり取りを省きます。',
        run: function (a) { ofP(a, 'ben-r2-vg ben-r2-ct ben-r2-ac ben-r2-moral ' + RQ_IDS.join(' ')); ofVague(a, true); ofCards(a, [1, 1, 1]); }, wait: 3400 }
    ]
  });

  /* ======================= 12. Presenting and Q&A ======================= */
  /* talk plan: [part, minutes, tone] */
  var PLAN = [['冒頭', 1, 'purple'], ['要点1 · コスト', 2, 'blue'], ['要点2 · 速度', 2, 'blue'], ['要点3 · リスク', 2, 'blue'], ['依頼', 1, 'green'], ['Q&A', 2, 'amber']];
  var TOTAL = PLAN.reduce(function (s, p) { return s + p[1]; }, 0);
  var COST0 = 1200000, COST1 = 840000, CUT = Math.round(100 * (COST0 - COST1) / COST0);
  if (TOTAL !== 10 || CUT !== 30) throw new Error('be-present: data drifted');
  var PX = 76;
  var prCode = [
    '# 10分の発表',
    '冒頭：メッセージを一文で',
    '要点は3つ、各2分',
    '締め：要約＋依頼',
    '',
    '# サインポスト',
    'First, … · Moving on to … · Finally, …',
    'To sum up, …',
    '',
    '# スライドタイトルでメッセージを伝える',
    'Cost → The new API cuts hosting cost by 30%',
    '',
    '# Q&A',
    'Good question. Just to check: … or …?',
    'I’ll check and email you by Friday.',
    'Could we take that offline?',
    '# まとめ',
    '- 道筋を示してから、メッセージを'
  ];
  var PL_IDS = PLAN.map(function (p, k) { return 'ben-r3-s' + k; });
  var SIGN = [['ben-r3-g0', 1, 'First, …'], ['ben-r3-g1', 2, 'Moving on to speed, …'], ['ben-r3-g2', 3, 'Finally, …'], ['ben-r3-g3', 4, 'To sum up, …']];
  var PR_ALL = PL_IDS.concat(SIGN.map(function (g) { return g[0]; }), ['ben-r3-op', 'ben-r3-mp', 'ben-r3-sl', 'ben-r3-ak', 'ben-r3-bq', 'ben-r3-ba', 'ben-r3-fq', 'ben-r3-fy', 'ben-r3-moral']);
  var prP = K.painter(PR_ALL);
  var BAR = PL_IDS.join(' ');
  var SIGNS = SIGN.map(function (g) { return g[0]; }).join(' ');
  var prHot = function (a, k) { PL_IDS.forEach(function (id, j) { a.rm(id, 'ben-on dim'); if (k >= 0) a.add(id, j === k ? 'ben-on' : 'dim'); }); };
  var prSlide = function (a, msg) {
    a.text('ben-r3-st', msg ? 'The new API cuts hosting cost by 30%' : 'Cost');
    a.rm('ben-r3-sl', 'ben-msg'); if (msg) a.add('ben-r3-sl', 'ben-msg');
    K.tone(a, 'ben-r3-sl', msg ? 'green' : 'gray');
  };
  var x0 = function (k) { var s = 0; for (var j = 0; j < k; j++) s += PLAN[j][1]; return 20 + s * PX; };
  S.push({
    level: 'pro', id: 'be-present', title: 'プレゼンと Q&A の対応', pillar: 'プレゼン', file: 'presenting.md',
    tag: 'グローバルな聞き手には<b>道筋</b>（サインポスト）を示し、各スライドのタイトルに<b>メッセージ</b>を入れ、質問には決まったフレーズで答えます。',
    code: prCode.join('\n'),
    html: PLAN.map(function (p, k) {
      return I(PL_IDS[k], x0(k), 14, '<b>' + p[0] + '</b><small>' + p[1] + ' 分</small>', { w: p[1] * PX - 4, cls: 'card ben-r3-seg ' + p[2] + ' hidden' });
    }).join('') +
      SIGN.map(function (g, k) { return I(g[0], x0(g[1]), 74 + (k % 2) * 32, g[2], { cls: 'chip ben-r3-chip hidden' }); }).join('') +
      I('ben-r3-op', 20, 150, '<span class="ben-lb">冒頭の一文</span><div class="ben-note ben-no">Sorry for my poor English.</div>' +
        '<div class="ben-en">Today I’ll show why we should move to the new API, in three points.</div>', { w: 760, cls: 'card purple hidden' }) +
      I('ben-r3-mp', 20, 150, '<span class="ben-lb">道筋を伝える</span><div class="ben-en">“Today I’ll cover three things: cost, speed and risk. Then I’ll ask you for one decision.”</div>', { w: 760, cls: 'card blue hidden' }) +
      I('ben-r3-sl', 20, 150, '<span class="ben-lb">スライド3のタイトル</span><div class="ben-r3-st" id="ben-r3-st"></div>' +
        '<div class="ben-r3-cb"><span>現在</span><i style="width:240px"></i><b>¥1,200,000 / 月</b></div>' +
        '<div class="ben-r3-cb"><span>新API</span><i style="width:168px"></i><b>¥840,000 / 月</b></div>', { w: 520, cls: 'card gray hidden' }) +
      I('ben-r3-ak', 20, 150, '<span class="ben-lb">締め</span><div class="ben-en">To sum up: lower cost, faster pages, low risk. We’re asking for your approval by 20 January.</div>', { w: 760, cls: 'card green hidden' }) +
      K.bub('ben-r3-bq', 20, 120, 340, 'bl', 'amber') +
      K.fig('ben-r3-fq', 60, 236, 'クリス', '財務 · ドイツ', 'amber') +
      K.fig('ben-r3-fy', 700, 236, 'ユキ', '発表者 · あなた', 'green') +
      K.bub('ben-r3-ba', 380, 120, 400, 'br', 'green') +
      K.moral('ben-r3-moral', '道筋を示し、タイトルにメッセージを入れ、Q&A は決まったフレーズで'),
    steps: [
      { line: [0], say: 'ユキは米国と欧州の上司に計画を発表します：<b>10分</b>、その後に質問。まず時間配分です。',
        run: function (a) { prP(a, BAR); prHot(a, -1); }, wait: 3600 },
      { line: [1], say: '英語についてのおわびから始めないこと。<b>メッセージ</b>と道筋（“in three points”）から始めます。',
        run: function (a) { prP(a, BAR + ' ben-r3-op'); prHot(a, 0); }, wait: 3800 },
      { line: [5, 6, 7], say: '<b>サインポスト</b>は今どこにいるかを聞き手に伝えます。聞き手が疲れているときやネイティブでないときに特に役立ちます。',
        run: function (a) { prP(a, BAR + ' ' + SIGNS + ' ben-r3-mp'); prHot(a, -1); }, wait: 3800 },
      { line: [9], say: '話題だけのタイトル（“Cost”）では、要点を推測させてしまいます。',
        run: function (a) { prP(a, BAR + ' ' + SIGNS + ' ben-r3-sl'); prHot(a, 1); prSlide(a, false); }, wait: 3200 },
      { line: [10], say: '<b>メッセージタイトル</b>なら一目瞭然：月 ¥1,200,000 から ¥840,000 は<b>30%</b>の削減。忙しい上司はタイトルだけで理解できます。',
        run: function (a) { prP(a, BAR + ' ' + SIGNS + ' ben-r3-sl'); prHot(a, 1); prSlide(a, true); }, wait: 4000 },
      { line: [3, 7], say: '短い要約と、日付つきの<b>明確な依頼</b>で締めます。',
        run: function (a) { prP(a, BAR + ' ' + SIGNS + ' ben-r3-ak'); prHot(a, 4); }, wait: 3600 },
      { line: [12, 13], say: 'Q&A：お礼を言い、2つの選択肢を示して<b>質問を確認</b>します。考える時間も稼げます。',
        run: function (a) { prP(a, BAR + ' ben-r3-bq ben-r3-ba ben-r3-fq ben-r3-fy'); prHot(a, 5);
          a.text('ben-r3-bq', 'What about the migration cost?'); a.text('ben-r3-ba', 'Good question. Just to check: do you mean the one-time cost or the monthly cost?'); }, wait: 4000 },
      { line: [14], say: '分からなければそう言い、<b>日付つきでフォローアップを約束</b>します。数字は決して推測しません。',
        run: function (a) { prP(a, BAR + ' ben-r3-bq ben-r3-ba ben-r3-fq ben-r3-fy'); prHot(a, 5);
          a.text('ben-r3-bq', 'The one-time cost.'); a.text('ben-r3-ba', 'I don’t have that figure with me. I’ll check and email you by Friday.'); }, wait: 3800 },
      { line: [15, 16, 17], say: '大きな脱線した質問？丁寧に<b>会議の外で扱います</b>。道筋、メッセージ、決まったフレーズ：準備は完了です。',
        run: function (a) { prP(a, BAR + ' ben-r3-bq ben-r3-ba ben-r3-fq ben-r3-fy ben-r3-moral'); prHot(a, 5);
          a.text('ben-r3-bq', 'And how will this change our whole pricing model?'); a.text('ben-r3-ba', 'That’s a bigger topic. Could we take it offline after this meeting?'); }, wait: 4000 }
    ]
  });

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'be-incident': {
      facts: [['ステータスページ', '障害の報告を載せる公開ページ：Investigating、Identified、Monitoring、Resolved'], ['ポストモーテム', '障害後の書面での振り返り：時系列、影響、根本原因、対応策'],
        ['ブレームレス（非難しない）', '振り返りは仕組みとプロセスを見て、誰がミスしたかは見ない'], ['ロールバック', '最後に正常だったバージョンに戻すこと']],
      pitfalls: ['海外の顧客に JST の時刻だけを伝える。', '原因が分かるまで最初の報告を待つ。', '原因を推測で書き、後で撤回することになる。'],
      uses: ['障害時の海外顧客への報告。', 'グローバルチームと共有する社内の障害チャンネル。'],
      interview: [{ q: '最初の障害報告には何を入れますか？', a: '状況（調査中）、数字での影響、今の対応、次回の報告時刻を、UTC または読み手のタイムゾーンで。' }]
    },
    'be-offshore': {
      facts: [['RFC 2119', '要件文書のための MUST、SHOULD、MAY を定義'], ['受け入れ基準', '作業が受け入れられるために満たすべき条件'],
        ['p95 レイテンシ', '95% のリクエストが完了するまでの時間'], ['平易な英語', '短い文、よく使う言葉、慣用句なし']],
      pitfalls: ['例のない “Like the old system”。', '日付の代わりに ASAP。', '1行に複数の要件を詰め込んだ長い文。'],
      uses: ['オフショアやニアショアのチーム向けチケット。', '翻訳ツールを通して読まれる仕様書。'],
      interview: [{ q: '要件をテスト可能にするには？', a: '1行に1つの考え、MUST / SHOULD / MAY のどれか、数字か例、そして Given / When / Then 形式の受け入れテスト。' }]
    },
    'be-present': {
      facts: [['サインポスト', '構成を示すフレーズ：First…、Moving on…、To sum up…'], ['メッセージタイトル', '要点を含む完全な文で書いたスライドタイトル'],
        ['Take it offline', '会議の外で、後で話し合う'], ['フォローアップ', '会議後に約束した回答（日付つき）']],
      pitfalls: ['“Sorry for my poor English.” で始める。', 'スライドの文をそのまま読み上げる。', 'Q&A で数字を推測する。'],
      uses: ['海外の上司とのステアリング会議。', '海外顧客へのデモや提案。'],
      interview: [{ q: '英語の質問が分からないときはどうしますか？', a: '確認します：“Just to check, do you mean A or B?” または繰り返してもらい、分かった部分に答えます。' }]
    }
  });
})();
