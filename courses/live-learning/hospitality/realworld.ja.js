/* Hospitality & Hotels track: Real world lessons (level 'pro'): a client project moving a ryokan group to a
 * cloud PMS, the Japan hotel market, and an incident when the channel manager stopped on a sold-out night.
 * Uses the kit window.THOSP from core.js. Notes lines are found by fixed keys (at('key')), so translations
 * never break the lookup. Every step paints its full end state; every number on stage comes from the fixed
 * data below, with checks that throw if it drifts. Every class and id starts with thospitalit-
 * (CSS: realworld.css). People, companies and figures are fictional examples. */
(function () {
  'use strict';
  var K = window.THOSP;
  var yen = K.yen, pct = K.pct, sum = K.sum, range = K.range, hd = K.hd, li = K.li, row = K.row;
  var S = [];

  /* ======================= 1. Client project: a ryokan group moves to a cloud PMS ======================= */
  (function () {
    var st = K.stage('thospitalit-r1-');
    var I = st.I;
    var nt = K.notes('ryokan-pms-project', [
      ['h1', '# 顧客プロジェクト：かわせみ温泉グループ'],
      ['client', '旅館 3 軒、86 室。紙の台帳、電話予約、OTA の管理画面は手作業'],
      ['pain', '課題：ダブルブッキングが月 3 件、OTA の更新に月 40 時間'],
      ['', ''],
      ['h2', '# 計画：22 週間'],
      ['disc', 'ヒアリング：フロントと厨房を 1 週間観察する'],
      ['ryo', '旅館の要件：2 食付きの 1 人あたりプラン、夕食時刻、貸切風呂'],
      ['fit', 'フィットギャップ：14 件 → 適合 11、設定で 2、ギャップ 1（貸切風呂の予約）'],
      ['mig', '移行：今後の予約 1,240 件。プロファイル 9,800 件 → 重複を除いて 8,150 件'],
      ['train', '役割別に、短時間で、本物の画面で研修する'],
      ['', ''],
      ['h3', '# 閑散週に本番稼働'],
      ['cut', '23:00～01:00 OTA の販売停止、予約の取り込み、泊ごとに件数を比較'],
      ['inc', '発見：OTA の予約 2 件が欠落（客室タイプの紐付け）→ 到着前に修正'],
      ['', ''],
      ['h4', '# 3 か月後'],
      ['res', 'ダブルブッキング 3 → 0 · OTA の作業 40 時間 → 2 時間 · 直販比率 18% → 27%'],
      ['', ''],
      ['take', '→ まず客と従業員の流れを知り、確認しながら移行と切り替えを行う']
    ]);
    var at = nt.at;
    var INNS = [['かわせみ亭', 32], ['かわせみ別館', 30], ['蛍の宿', 24]];
    var ROOMS = sum(INNS.map(function (x) { return x[1]; }));
    /* phases: [name, start week, length in weeks, tone] */
    var PH = [['ヒアリング', 0, 4, 'purple'], ['設計', 4, 4, 'blue'], ['構築と移行', 8, 6, 'amber'],
      ['研修', 14, 3, 'green'], ['本番稼働', 17, 1, 'red'], ['ハイパーケア', 18, 4, 'gray']];
    var WEEKS = PH[PH.length - 1][1] + PH[PH.length - 1][2];
    var REQ = [11, 2, 1];
    var BOOK = 1240, PROF = 9800, DUP = 1650, CLEAN = PROF - DUP, CONSENT = 3100, MISSING = 2;
    /* results: [label, before, after] */
    var RES = [['月のダブルブッキング', '3', '0'], ['OTA 管理画面の作業（時間 / 月）', '40', '2'], ['直販比率', '18%', '27%'], ['チェックイン時間', '9 分', '4 分']];
    if (ROOMS !== 86 || WEEKS !== 22 || sum(REQ) !== 14 || CLEAN !== 8150 || pct(CONSENT / CLEAN) !== '38%' || RES.length !== 4) throw new Error('ryokan-pms-project: data');
    var GX = 170, GW = 27;
    var gantt = range(PH.length).map(function (k) { return 'g' + k + ' n' + k; }).join(' ') + ' wkcap';
    var bars = range(PH.length).map(function (k) { return 'g' + k; });
    var note = function (a, html, cls) { st.text(a, 'note', li(html, cls)); };
    var cur = function (a, k) { st.mark(a, bars, k == null ? '' : 'g' + k, 'thospitalit-on'); st.mark(a, bars, k == null ? '' : bars.filter(function (b) { return b !== 'g' + k; }), 'thospitalit-dim'); };
    var det = function (a, which) {
      var T = {
        client: [hd('かわせみ温泉グループ · ' + INNS.length + ' 軒の旅館 · ' + ROOMS + ' 室'), INNS.map(function (x) { return x[0] + ' (' + x[1] + ')'; }).join(' · '),
          '紙の台帳と電話。OTA の管理画面はそれぞれ手作業で更新', 'ダブルブッキングが月 3 件。従業員は管理画面に月 40 時間'],
        disc: [hd('旅館が PMS に求めるもの'), '夕食と朝食付きの、1 人あたり料金のプラン', '客室ごとの夕食時刻と献立を厨房へ',
          '貸切風呂の予約。客室ごとに担当の仲居'],
        fit: [hd('フィットギャップ： ' + sum(REQ) + ' 件の要件'), REQ[0] + ' 件はクラウド PMS にそのまま適合', REQ[1] + ' 件は設定で適合（食事プラン、担当仲居の項目）',
          REQ[2] + ' 件はギャップ：貸切風呂の予約 → 小さな連携ツール'],
        mig: [hd('データ移行'), K.n(BOOK) + ' 件の今後の予約を移行し、泊ごとに確認', K.n(PROF) + ' 件の顧客プロファイル → ' + K.n(CLEAN) + ' 件（重複 ' + K.n(DUP) + ' 件を削除）',
          '販促は同意した ' + K.n(CONSENT) + ' 人だけ（' + pct(CONSENT / CLEAN) + ')'],
        train: [hd('研修'), '役割別：フロント、仲居、厨房、管理職', '本物の画面とテスト予約で短時間の研修',
          '各旅館の「スーパーユーザー」1 人が最初に質問に答える'],
        cut: [hd('切り替えの夜'), '23:00 OTA の販売停止 · 23:15 予約の最終取り込み', '00:30 泊ごとの予約数を比較：台帳と PMS、今後 90 泊分',
          MISSING + ' 件の OTA 予約が欠落：客室タイプの紐付けミス → 修正、01:00 販売再開']
      }[which];
      st.text(a, 'det', T[0] + T.slice(1).map(function (t) { return li(t); }).join(''));
    };
    S.push({
      level: 'pro', id: 'ryokan-pms-project', title: '顧客プロジェクト：旅館グループのクラウド PMS 移行', pillar: 'プロジェクト', file: 'ryokan-pms-project.md',
      tag: '現場のプロジェクトです: 宿の仕組みを知り、システムを合わせ、<b>確認しながら移行と切り替え</b>を行います。',
      code: nt.code,
      html:
        PH.map(function (p, k) {
          var y = 38 + k * 24;
          return I('n' + k, 24, y, p[0], { w: 140, cls: 'thospitalit-gl' }) +
            I('g' + k, GX + p[1] * GW, y, p[2] + (p[2] === 1 ? ' 週' : ' 週'), { w: p[2] * GW - 3, h: 20, cls: 'thospitalit-gbar ' + p[3] });
        }).join('') +
        I('wkcap', GX, 182, '期間（週）：0 → ' + WEEKS, { w: WEEKS * GW, cls: 'thospitalit-xl' }) +
        I('det', 16, 204, '', { w: 768, cls: 'card blue thospitalit-card thospitalit-det' }) +
        RES.map(function (r, k) { return I('k' + k, 16 + k * 194, 204, '', { w: 182, cls: 'thospitalit-tile green' }); }).join('') +
        I('note', 16, 318, '', { w: 768, cls: 'card gray thospitalit-card' }) +
        I('moral', 0, 392, '<span>まず客と従業員の流れを知り、確認しながら移行と切り替えを行う</span>', { w: 800, cls: 'moral thospitalit-moral' }),
      steps: [
        { line: at('h1', 'client', 'pain'), say: '顧客は架空の<b>かわせみ温泉グループ</b>。 ' + INNS.length + ' 軒の旅館で ' + ROOMS + ' 室、紙の台帳と電話で運営しています。', run: function (a) {
          note(a, 'OTA の予約はすべて手作業で台帳に写しています。忙しい週末には同じ客室を二重に売ってしまいます。', 'thospitalit-bad');
          det(a, 'client'); cur(a, null); st.paint(a, 'det note');
        }, wait: 3800 },
        { line: at('h2'), say: '計画: 6 つのフェーズで <b>' + WEEKS + ' 週間</b>。閑散週に本番稼働し、その後 1 か月は手厚く支援します。', run: function (a) {
          note(a, '本番稼働は祝日や繁忙期の週末には決して置きません。チームには問題を直す余裕が必要です。');
          det(a, 'client'); cur(a, null); st.paint(a, gantt + ' det note');
        }, wait: 3600 },
        { line: at('disc', 'ryo'), say: '<b>ヒアリング</b>: フロントと厨房を 1 週間観察します。旅館はビジネスホテルとは違います: プランは<b>食事付きで 1 人あたり</b>の料金です。', run: function (a) {
          note(a, '厨房は毎日午後、全客室の夕食時刻とアレルギーを必要とします。PMS はそのリストを出せなければなりません。');
          det(a, 'disc'); cur(a, 0); st.paint(a, gantt + ' det note');
        }, wait: 4000 },
        { line: at('fit'), say: '<b>設計</b>: ' + sum(REQ) + ' 件の要件のうち、 ' + REQ[0] + ' 件はクラウド PMS にそのまま適合、 ' + REQ[1] + ' 件は設定で適合、 ' + REQ[2] + ' 件がギャップです。', run: function (a) {
          note(a, 'カスタムコードより設定を選びます: カスタムコードは PMS のアップグレードのたびに動くよう保守が必要です。');
          det(a, 'fit'); cur(a, 1); st.paint(a, gantt + ' det note');
        }, wait: 4000 },
        { line: at('mig'), say: '<b>移行</b>: 今後の予約 ' + K.n(BOOK) + ' 件と、顧客プロファイル ' + K.n(PROF) + ' 件を整理して ' + K.n(CLEAN) + '件に。販促は同意した客だけに送ります。', run: function (a) {
          note(a, '新しい PMS の泊ごとの予約数が台帳と一致しなければ、移行は終わっていません。');
          det(a, 'mig'); cur(a, 2); st.paint(a, gantt + ' det note');
        }, wait: 4000 },
        { line: at('train'), say: '役割別に本物の画面で<b>研修</b>します: フロント、仲居、厨房、管理職。', run: function (a) {
          note(a, '年配の従業員は、マニュアルより自分の常連客でテスト予約をするほうが早く覚えました。', 'thospitalit-good');
          det(a, 'train'); cur(a, 3); st.paint(a, gantt + ' det note');
        }, wait: 3800 },
        { line: at('h3', 'cut', 'inc'), say: '<b>本番稼働</b>: OTA の販売を 2 時間止め、最後の予約を取り込み、泊ごとに件数を比べます。確認で欠落した予約が ' + MISSING + ' 件見つかりました。', run: function (a) {
          note(a, '1 つの OTA で客室タイプの紐付けが間違っていました。販売再開前に修正し、客への影響はありませんでした。', 'thospitalit-bad');
          det(a, 'cut'); cur(a, 4); st.paint(a, gantt + ' det note');
        }, wait: 4400 },
        { line: at('h4', 'res'), say: '<b>3 か月</b>後: ダブルブッキングはなくなり、OTA の作業はほぼゼロ、直販で予約する客も増えました。', run: function (a) {
          note(a, 'ハイパーケアの 1 か月が効きました: 各旅館との毎日の確認で、小さな問題を早く見つけられました。', 'thospitalit-good');
          RES.forEach(function (r, k) { st.text(a, 'k' + k, K.tile(r[0], r[1] + ' → ' + r[2])); });
          cur(a, 5); st.paint(a, gantt + ' k0 k1 k2 k3 note');
        }, wait: 4000 },
        { line: at('take'), say: '客と従業員が実際にどう働くかを知り、<b>システムを宿に合わせ</b>、客より先にミスを見つける確認をして切り替えます。', run: function (a) {
          RES.forEach(function (r, k) { st.text(a, 'k' + k, K.tile(r[0], r[1] + ' → ' + r[2])); });
          cur(a, null); st.paint(a, gantt + ' k0 k1 k2 k3 moral');
        }, wait: 3600 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'ryokan-pms-project': {
        facts: [['1泊2食（one night, two meals）', '旅館の一般的なプラン: 夕食と朝食込みの 1 人あたりの料金。'],
          ['フィットギャップ', '各業務要件を製品と照らし合わせること: 適合、設定で適合、または回避策が必要なギャップ。'],
          ['カットオーバー（切り替え）', '旧方式から新システムへの計画的な切り替え。凍結、最終取り込み、確認を伴います。'],
          ['ハイパーケア', '本番稼働の直後に支援を手厚くする期間。']],
        pitfalls: ['1 人あたりの料金設定や厨房への食事リストができない、ビジネスホテル向けの PMS を選ぶこと。',
          '重複があり、販促の同意の記録もない顧客プロファイルを移行すること。',
          '突き合わせの手順なしに、忙しい週末に本番稼働すること。'],
        uses: ['旅館や小規模ホテルグループの PMS 入れ替えプロジェクト。', 'サイトコントローラーの導入と客室タイプの紐付け。',
          'CRM 導入前のデータ整理と同意の管理。'],
        interview: [{ q: 'ホテルが PMS を切り替える夜のリスクをどう減らしますか？',
          a: '閑散期に本番稼働し、チャネルの販売を短時間凍結し、最終の予約を取り込み、販売再開の前に泊ごと・客室タイプごとの予約数を旧データと突き合わせます。切り戻し計画を用意し、翌朝は現場に人を置きます。' }]
      }
    });
  })();

  /* ======================= 2. The Japan hotel market ======================= */
  (function () {
    var st = K.stage('thospitalit-r2-');
    var I = st.I;
    var nt = K.notes('japan-market', [
      ['h1', '# 日本のホテル市場'],
      ['types', 'ビジネスホテル · シティホテル · 旅館 · リゾート · カプセル・ホステル · 民泊'],
      ['who', '延べ宿泊者数の大半は日本の居住者。外国人客は約 4 人に 1 人（2024 年）'],
      ['inb', '外国人旅行者：2024 年は約 3,690 万人（36.9 million）で過去最多'],
      ['', ''],
      ['h2', '# 季節（架空のホテル鴨京都）'],
      ['peak', 'ピーク：桜（3 月下旬～4 月上旬）、紅葉（11 月）'],
      ['hol', '休暇：年末年始、ゴールデンウィーク（4 月下旬～5 月上旬）、お盆（8 月中旬）'],
      ['rate', '料金は需要に従う：11 月の RevPAR は 1 月の約 4 倍'],
      ['', ''],
      ['h3', '# 旅館の料金'],
      ['pp', '食事付きの 1 人あたり料金：2 × ¥28,000 = 1 泊 ¥56,000'],
      ['bath', '温泉地では入湯税も（通常 1 人 1 泊 ¥150）'],
      ['split', 'ADR には食事を除く：¥56,000 − 2 × ¥10,000 = ¥36,000'],
      ['', ''],
      ['h4', '# 人手'],
      ['labour', '人手不足：セルフチェックイン、多言語メッセージ、手作業の削減'],
      ['', ''],
      ['take', '→ 数字を比べる前に、施設の種類、季節、料金の単位を知る']
    ]);
    var at = nt.at;
    /* lodging types: [key, name, note, tone] */
    var TY = [['y0', 'ビジネスホテル', '客室のみ、駅の近く', 'blue'], ['y1', 'シティホテル', 'レストラン、宴会', 'purple'],
      ['y2', '旅館', '1 人あたり、食事付き', 'green'], ['y3', 'リゾート', 'レジャー、長めの滞在', 'amber'],
      ['y4', 'カプセル / ホステル', '低価格、共用スペース', 'gray'], ['y5', '民泊', '住宅、年間 180 泊まで', 'red']];
    var MON = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];
    /* fictional Hotel Kamo Kyoto: occupancy % and ADR (yen) by month */
    var OCC = [58, 62, 86, 90, 80, 70, 78, 84, 74, 82, 92, 72];
    var ADR = [13000, 13000, 22000, 30000, 20000, 16000, 17000, 19000, 16000, 21000, 32000, 18000];
    var REVPAR = OCC.map(function (o, k) { return o * ADR[k] / 100; });
    var PP = 28000, GUESTS = 2, MEAL = 10000, BATH = 150, INBOUND = 36.9;
    var TOTAL = PP * GUESTS, ROOMREV = TOTAL - MEAL * GUESTS;
    var PEAK = [2, 3, 10], LOW = [0, 1, 5];
    if (OCC.length !== 12 || ADR.length !== 12 || REVPAR[0] !== 7540 || REVPAR[10] !== 29440 || Math.round(REVPAR[10] / REVPAR[0]) !== 4 ||
      TOTAL !== 56000 || ROOMREV !== 36000 || BATH * GUESTS !== 300) throw new Error('japan-market: data');
    var BASE = 292, SC = 1.5;
    var types = TY.map(function (t) { return t[0]; }).join(' ');
    var chart = range(12).map(function (k) { return 'b' + k + ' v' + k + ' m' + k; }).join(' ') + ' axis ccap';
    var barKeys = range(12).map(function (k) { return 'b' + k; });
    var note = function (a, html, cls) { st.text(a, 'note', li(html, cls)); };
    var season = function (a, on) {
      barKeys.forEach(function (b, k) {
        st.tone(a, b, !on ? 'blue' : PEAK.indexOf(k) >= 0 ? 'green' : LOW.indexOf(k) >= 0 ? 'red' : 'blue');
      });
    };
    var side = function (a, which) {
      var T = {
        peak: [hd('繁忙期と閑散期'), li('ピーク：桜、紅葉', 'thospitalit-good'), li('繁忙：年末年始、ゴールデンウィーク、お盆'), li('閑散：1～2 月、梅雨の 6 月', 'thospitalit-bad')],
        rate: [hd('料金は需要に従う'), row('1 月', pct(OCC[0] / 100) + ' × ' + yen(ADR[0])), row('RevPAR', yen(REVPAR[0]), 'thospitalit-sum'),
          row('11 月', pct(OCC[10] / 100) + ' × ' + yen(ADR[10])), row('RevPAR', yen(REVPAR[10]), 'thospitalit-sum')],
        labour: [hd('少ない人手で'), li('セルフチェックイン機とタブレット'), li('多言語の客向けメッセージ'), li('電話の代わりに PMS の客室状況'), li('データに基づく清掃スケジュール')]
      }[which];
      st.text(a, 'side', T.join(''));
    };
    var ryo = function (a, n) {
      var rows = [row('2 人 × ' + yen(PP) + ' （夕食と朝食）', yen(TOTAL)), row('入湯税：2 × ' + yen(BATH), yen(BATH * GUESTS)),
        row('食事：2 × ' + yen(MEAL), '−' + yen(MEAL * GUESTS)), row('ADR に入る客室売上', yen(ROOMREV), 'thospitalit-sum')];
      st.text(a, 'ryo', hd('旅館の 1 室 1 泊') + rows.slice(0, n).join(''));
    };
    S.push({
      level: 'pro', id: 'japan-market', title: '日本のホテル市場', pillar: '日本', file: 'japan-market.md',
      tag: '日本には独自の宿泊施設の種類、はっきりした<b>季節</b>、そして<b>食事付きで 1 人あたり</b>の旅館の料金があります。数字を比べる前に知っておきましょう。',
      code: nt.code,
      html:
        TY.map(function (t, k) { return I(t[0], 16 + k * 130, 32, K.node(t[1], t[2]), { w: 122, h: 54, cls: 'thospitalit-node ' + t[3] }); }).join('') +
        I('mix', 40, 108, '', { w: 520, cls: 'card blue thospitalit-card' }) +
        I('axis', 30, BASE, '', { w: 536, h: 2, cls: 'thospitalit-axis' }) +
        OCC.map(function (o, k) {
          var h = Math.round(o * SC), x = 40 + k * 44;
          return I('b' + k, x, BASE - h, '', { w: 30, h: h, cls: 'thospitalit-col blue' }) +
            I('v' + k, x - 10, BASE - h - 17, o + '%', { w: 50, cls: 'thospitalit-val' }) +
            I('m' + k, x - 7, BASE + 4, MON[k], { w: 44, cls: 'thospitalit-xl' });
        }).join('') +
        I('ccap', 30, 96, 'ホテル鴨京都（架空） · 月別の稼働率', { w: 536, cls: 'thospitalit-xl' }) +
        I('ryo', 40, 108, '', { w: 520, cls: 'card green thospitalit-card' }) +
        I('side', 586, 108, '', { w: 198, cls: 'card purple thospitalit-card' }) +
        I('note', 16, 318, '', { w: 768, cls: 'card gray thospitalit-card' }) +
        I('moral', 0, 392, '<span>数字を比べる前に、施設の種類、季節、料金の単位を知る</span>', { w: 800, cls: 'moral thospitalit-moral' }),
      steps: [
        { line: at('h1', 'types'), say: '日本には駅前のビジネスホテルから、部屋で夕食を出す旅館まで、多くの<b>宿泊施設の種類</b>があります。', run: function (a) {
          note(a, '種類ごとに稼ぎ方が違います: ビジネスホテルは客室で稼ぎ、シティホテルは宴会や婚礼でも稼ぎます。');
          season(a, false); st.paint(a, types + ' note');
        }, wait: 3800 },
        { line: at('who', 'inb'), say: '延べ宿泊者数の大半は今も<b>日本の居住者</b>です。外国人旅行者は急増し、2024 年は約 ' + INBOUND + ' 百万人で過去最多でした。', run: function (a) {
          st.text(a, 'mix', hd('誰が泊まるか（延べ宿泊者数、2024 年）') + '<div class="thospitalit-split thospitalit-big"><i class="thospitalit-dom" style="width:75%"></i><i class="thospitalit-for" style="width:25%"></i></div>' +
            row('日本の居住者', '約 4 人に 3 人') + row('外国人客', '約 4 人に 1 人') + row('2024 年の訪日外国人旅行者', '約 ' + INBOUND + ' 百万人'));
          note(a, '外国人客は大都市と有名な観光地に集中し、多くの地方の宿は今も国内の客に頼っています。');
          season(a, false); st.paint(a, types + ' mix note');
        }, wait: 4200 },
        { line: at('h2'), say: '次は京都の架空のホテル 1 軒です: <b>稼働率は年間で</b> ' + Math.min.apply(null, OCC) + '% から ' + Math.max.apply(null, OCC) + '% まで変わります。', run: function (a) {
          note(a, '年間平均ではこれが見えません: 予算、人員、価格は月ごとに計画します。');
          season(a, false); st.paint(a, types + ' ' + chart + ' note');
        }, wait: 3800 },
        { line: at('peak', 'hol'), say: 'ピークは<b>桜</b>と<b>紅葉</b>の季節です。祝日も客室を埋めます。1 月、2 月、梅雨の 6 月は静かです。', run: function (a) {
          note(a, 'ゴールデンウィーク、お盆、年末年始は日本の人々が最も旅行する時期なので、国内の需要が跳ね上がります。');
          season(a, true); side(a, 'peak'); st.paint(a, types + ' ' + chart + ' side note');
        }, wait: 4200 },
        { line: at('rate'), say: '<b>料金は需要に従います</b>: 11 月の RevPAR は ' + yen(REVPAR[10]) + '、1 月の約 ' + Math.round(REVPAR[10] / REVPAR[0]) + '倍です。1 月は ' + yen(REVPAR[0]) + '.', run: function (a) {
          note(a, '閑散月の仕事は客室を埋めることです: 地域のイベント、食事付きプラン、長めの滞在。');
          season(a, true); side(a, 'rate'); st.paint(a, types + ' ' + chart + ' side note');
        }, wait: 4200 },
        { line: at('h3', 'pp'), say: '<b>旅館</b>は 1 人あたりで料金をつけ、通常は夕食と朝食付きです: 2 人 × ' + yen(PP) + ' = ' + yen(TOTAL) + ' （1 室）。', run: function (a) {
          note(a, '同じ部屋に 3 人目が泊まると、もう 1 人分の料金が加わります: 客室の売上は何人泊まるかで決まります。');
          ryo(a, 1); st.paint(a, types + ' ryo note');
        }, wait: 4000 },
        { line: at('bath'), say: '温泉地では、客は<b>入湯税</b>も払います。通常 1 人 1 泊 ' + yen(BATH) + ' で、宿が市のために徴収します。', run: function (a) {
          note(a, '宿泊税がある都市もあります。税は市のために徴収するもので、ホテルの売上ではありません。');
          ryo(a, 2); st.paint(a, types + ' ryo note');
        }, wait: 4000 },
        { line: at('split'), say: 'ホテルと <b>ADR</b> を比べるには、食事を除きます: ' + yen(TOTAL) + ' − ' + yen(MEAL * GUESTS) + ' = ' + yen(ROOMREV) + ' が客室売上です。', run: function (a) {
          note(a, 'この分け方をしないと、旅館の ADR はホテルよりずっと高く見え、比較が間違ってしまいます。', 'thospitalit-good');
          ryo(a, 4); st.paint(a, types + ' ryo note');
        }, wait: 4000 },
        { line: at('h4', 'labour'), say: '日本のホテルは<b>人手不足</b>なので、決まった作業はシステムが引き受けます: セルフチェックイン、メッセージ対応、PMS の客室状況。', run: function (a) {
          note(a, '作業時間を減らすシステムは、売上増を約束するシステムより売りやすいことがよくあります。');
          ryo(a, 4); side(a, 'labour'); st.paint(a, types + ' ryo side note');
        }, wait: 4000 },
        { line: at('take'), say: '日本のホテルを比べる前に、<b>種類</b>、<b>季節</b>、<b>料金の単位</b>を知りましょう。', run: function (a) {
          season(a, true); side(a, 'rate'); st.paint(a, types + ' ' + chart + ' side moral');
        }, wait: 3600 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'japan-market': {
        facts: [['ビジネスホテル', 'ビジネスホテル: 小さな客室、レストランは少ないかなし、駅の近くが多い。客室売上で成り立ちます。'],
          ['シティホテル', 'シティホテル: レストラン、宴会、婚礼のあるフルサービス。'],
          ['旅館（ryokan）', '日本の宿: 畳の客室、風呂、夕食と朝食付きの 1 人あたりのプラン。'],
          ['入湯税（bath tax）', '温泉の入浴客にかかる市の税。通常 1 人 1 泊 ¥150 で、宿が徴収します。'],
          ['ゴールデンウィーク · お盆 · 年末年始', '日本の人々が最も旅行する主な休暇の時期。']],
        pitfalls: ['食事を除かずに、旅館の ADR をホテルと比べること。',
          '需要が季節で大きく動くのに、年間平均で 1 年を計画すること。',
          '外国人客がどこでも主な市場だと思い込むこと。多くの地域は国内の旅行者に頼っています。'],
        uses: ['ホテル IT の提案書での市場規模とターゲット層。', '月次の予算と人員計画の作成。',
          '海外のチームへの旅館の料金の説明。'],
        interview: [{ q: '旅館の ADR が ¥56,000、近くのホテルが ¥20,000 と報告されました。旅館は 3 倍近く良いのですか？',
          a: 'そうとは限りません。旅館の料金は 1 人あたりで、夕食と朝食を含みます。食事（と入湯税などの税）を除いて客室売上を出し、稼働率と RevPAR も比べます。' }]
      }
    });
  })();

  /* ======================= 3. Incident: the channel manager stopped ======================= */
  (function () {
    var st = K.stage('thospitalit-r3-');
    var I = st.I;
    var nt = K.notes('channel-outage', [
      ['h1', '# インシデント：サイトコントローラーが止まった'],
      ['set', '桜の季節の土曜日：ホテルソラ神田、120 室中 120 室が販売済み'],
      ['', ''],
      ['h2', '# 時系列'],
      ['t0', '14:10 PMS との接続が停止（アクセスキーの期限切れ）。警報なし'],
      ['t1', '14:10～15:45 OTA が古い空室情報で販売を続ける：超過予約 9 件'],
      ['t2', '15:45 フロントが PMS にない OTA 予約に気づく → インシデント'],
      ['t3', '15:50 すべての OTA で手作業で販売停止'],
      ['t4', '16:05 新しいキー、同期が復旧、超過予約 9 件を一覧化'],
      ['t5', '16:40 3 室を確保（ノーショー見込み 2、修理済み 1）→ 6 人を送客'],
      ['', ''],
      ['h3', '# ポストモーテム（非難しない）'],
      ['pm', '同期が 5 分ないと警報 · キーの期限をカレンダーで管理'],
      ['pm2', '販売停止のランブック · 毎時の予約確認 · 繁忙日に 2 室のバッファ'],
      ['', ''],
      ['take', '→ 早く検知し、出血を止め、客をケアし、システムを直す']
    ]);
    var at = nt.at;
    var ROOMS = 120, EXTRA = 9, NOSHOW = 2, REPAIRED = 1, WALK_COST = 32000;
    var WALKS = EXTRA - NOSHOW - REPAIRED, COST = WALKS * WALK_COST;
    var mins = function (t) { var p = t.split(':'); return +p[0] * 60 + +p[1]; };
    /* timeline points: [time, short label] */
    var TL = [['14:10', '同期停止'], ['15:45', '検知'], ['15:50', '販売停止'], ['16:05', '同期復旧'], ['16:40', '客への対応'], ['翌週', 'ポストモーテム']];
    var GAP = mins(TL[1][0]) - mins(TL[0][0]);
    if (WALKS !== 6 || COST !== 192000 || GAP !== 95 || TL.length !== 6) throw new Error('channel-outage: data');
    var TX = function (k) { return 80 + k * 128; };
    var pts = range(6).map(function (k) { return 'p' + k; });
    var labs = range(6).map(function (k) { return 'q' + k; });
    var upto = function (n) { return 'line ' + pts.slice(0, n).join(' ') + ' ' + labs.slice(0, n).join(' '); };
    var note = function (a, html, cls) { st.text(a, 'note', li(html, cls)); };
    var cur = function (a, k) { st.mark(a, pts, k == null ? '' : 'p' + k, 'thospitalit-on'); };
    var tiles = function (a, booked, walks) {
      st.text(a, 'k0', K.tile('ホテルの客室数', String(ROOMS)));
      st.text(a, 'k1', K.tile('今夜の予約数', String(ROOMS + booked), booked ? booked + ' 件が客室数を超過' : '満室'));
      st.tone(a, 'k1', booked ? 'red' : 'blue');
      st.text(a, 'k2', walks ? K.tile('送客する客', String(WALKS), WALKS + ' × ' + yen(WALK_COST) + ' = ' + yen(COST)) : K.tile('送客する客', '?', 'まだ不明'));
    };
    var det = function (a, lines, cls) { st.text(a, 'det', lines.map(function (t) { return li(t, cls); }).join('')); };
    S.push({
      level: 'pro', id: 'channel-outage', title: 'インシデント：サイトコントローラーが止まった', pillar: 'インシデント', file: 'channel-outage.md',
      tag: '満室の夜、OTA への同期が 95 分止まります。<b>検知、停止、客のケア、修正</b>: この順番です。',
      code: nt.code,
      html:
        I('line', 40, 59, '', { w: 720, h: 2, cls: 'thospitalit-axis' }) +
        TL.map(function (t, k) {
          return I('p' + k, TX(k) - 8, 52, '', { w: 16, h: 16, cls: 'thospitalit-dot' }) +
            I('q' + k, TX(k) - 60, 76, '<b>' + t[0] + '</b><small>' + t[1] + '</small>', { w: 120, cls: 'thospitalit-tl' });
        }).join('') +
        I('k0', 24, 140, '', { w: 240, cls: 'thospitalit-tile blue' }) +
        I('k1', 280, 140, '', { w: 240, cls: 'thospitalit-tile blue' }) +
        I('k2', 536, 140, '', { w: 240, cls: 'thospitalit-tile amber' }) +
        I('det', 16, 226, '', { w: 768, cls: 'card blue thospitalit-card thospitalit-det' }) +
        I('pm', 16, 136, '', { w: 768, cls: 'card green thospitalit-card thospitalit-det' }) +
        I('note', 16, 318, '', { w: 768, cls: 'card gray thospitalit-card' }) +
        I('moral', 0, 392, '<span>早く検知し、出血を止め、客をケアし、システムを直す</span>', { w: 800, cls: 'moral thospitalit-moral' }),
      steps: [
        { line: at('h1', 'set'), say: '桜の季節の土曜日。ホテルソラ神田は<b>満室</b>です: ' + ROOMS + ' 件の予約に対して客室 ' + ROOMS + ' 室です。', run: function (a) {
          note(a, 'あなたはホテルグループのシステム責任者で、この週末のオンコール担当です。');
          tiles(a, 0, false); cur(a, null); st.paint(a, upto(0) + ' k0 k1 note');
        }, wait: 3600 },
        { line: at('h2', 't0'), say: '<b>14:10</b>: サイトコントローラーの PMS へのアクセスキーが期限切れになります。接続が止まり、<b>警報は鳴りません</b>。', run: function (a) {
          det(a, ['OTA は最後に受け取った空室情報を表示し続けます: もう空いていない客室です。', '誰も同期を見ていないので、誰も気づきません。'], 'thospitalit-bad');
          note(a, '静かな障害が最悪です: 客が着くまでシステムは正常に見えます。');
          tiles(a, 0, false); cur(a, 0); st.paint(a, upto(1) + ' k0 k1 det note');
        }, wait: 4000 },
        { line: at('t1'), say: '<b>' + GAP + ' 分間</b>、OTA はホテルにもうない客室を売り続けます: 今夜の超過予約は ' + EXTRA + ' 件です。', run: function (a) {
          det(a, ['桜の週末は売れるのが速いので、短い空白でもオーバーセルになります。', '客にも OTA にも、どの予約も普通に見えます。'], 'thospitalit-bad');
          note(a, 'ホテルはまだ、予約はちょうど ' + ROOMS + ' 件だと思っています。');
          tiles(a, EXTRA, false); cur(a, 0); st.paint(a, upto(1) + ' k0 k1 det note');
        }, wait: 4000 },
        { line: at('t2'), say: '<b>15:45</b>: フロントが PMS にない OTA の予約確認に気づきます。当直責任者が<b>インシデント</b>を宣言します。', run: function (a) {
          det(a, ['役割: 当直責任者が指揮、システム責任者が修正、レベニューマネージャーがチャネルを担当。', 'チャットのチャンネルを 1 つにし、最初の 1 分から時系列を記録します。']);
          note(a, '早めの宣言は安く、遅い宣言は高くつきます。');
          tiles(a, EXTRA, false); cur(a, 1); st.paint(a, upto(2) + ' k0 k1 k2 det note');
        }, wait: 4000 },
        { line: at('t3'), say: '<b>15:50</b>: まず<b>出血を止めます</b>。レベニューマネージャーが各 OTA の管理画面で手作業で販売を止めます。', run: function (a) {
          det(a, ['原因を探す前に、新しい被害を止めます。', '手作業での停止は遅いので、ランブックにすべての管理画面とログインを 1 か所にまとめます。']);
          note(a, '検知から販売停止まで 5 分。最後ではなく最初の手順だったからです。', 'thospitalit-good');
          tiles(a, EXTRA, false); cur(a, 2); st.paint(a, upto(3) + ' k0 k1 k2 det note');
        }, wait: 4000 },
        { line: at('t4'), say: '<b>16:05</b>: 新しいアクセスキーを設定して同期が戻り、レポートが <b>' + EXTRA + ' 件の超過予約</b>を一覧にします。', run: function (a) {
          det(a, ['今夜の予約を、PMS とサイトコントローラーで 1 件ずつ比べます。', 'その後、オーバーセルしていない今後の日付の販売を再開します。']);
          note(a, 'グループのほかのホテルも確認します: 同じキーの設定がそこでも期限切れになるかもしれません。');
          tiles(a, EXTRA, false); cur(a, 3); st.paint(a, upto(4) + ' k0 k1 k2 det note');
        }, wait: 4000 },
        { line: at('t5'), say: '<b>16:40</b>: ' + NOSHOW + ' 件のノーショー見込みと、修理済みの ' + REPAIRED + ' 室で 3 室を確保。<b>' + WALKS + ' 人</b>を送客する必要があります: ' + yen(COST) + '.', run: function (a) {
          det(a, ['送客する ' + WALKS + ' 人に出発前に電話します: 謝罪、ホテル負担の近くのホテル、タクシー、次回の宿泊に使えるクレジット。', '1 泊の客を選び、常連会員と遅く到着する客は守ります。']);
          note(a, '客はミスそのものより、どう扱われたかを覚えています。', 'thospitalit-good');
          tiles(a, EXTRA, true); cur(a, 4); st.paint(a, upto(5) + ' k0 k1 k2 det note');
        }, wait: 4400 },
        { line: at('h3', 'pm', 'pm2'), say: '<b>翌週</b>: 非難しないポストモーテムで、誰のせいかではなく、なぜシステムがそれを許したかを問い、担当者と期限のある対策を決めます。', run: function (a) {
          st.text(a, 'pm', hd('ポストモーテムの対策') + li('同期が 5 分ないと警報（システム責任者）') + li('キーの有効期限を共有カレンダーで管理し、1 か月前に更新') +
            li('すべての管理画面を 1 か所にまとめた販売停止のランブック') + li('毎時の確認：PMS とチャネルの予約が一致すること') + li('繁忙日に 2 室のバッファ（レベニューマネージャー）'));
          note(a, '根本原因: 誰も期限を管理していなかったアクセスキーと、同期の監視がなかったこと。');
          cur(a, 5); st.paint(a, upto(6) + ' pm note');
        }, wait: 4400 },
        { line: at('take'), say: 'どんなインシデントでも: <b>早く検知し</b>、出血を止め、客をケアし、そして静かに再発しないようシステムを直します。', run: function (a) {
          cur(a, null); st.paint(a, upto(6) + ' pm moral');
        }, wait: 3600 }
      ]
    });
    window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
      'channel-outage': {
        facts: [['販売停止（ストップセル）', 'ある日付の販売を 1 つまたは全チャネルで止め、新しい予約が入らないようにすること。'],
          ['ハートビート警報', 'システムから一定時間、同期成功の報告がないときに鳴る警報。'],
          ['ランブック', '既知の問題に対する手順書。問題が起きる前に用意しておきます。'],
          ['非難しないポストモーテム', '原因をシステムと業務の流れに探し、担当者と期限のある対策で終わるふり返り。']],
        pitfalls: ['予約が流れ込み続けているのに、販売を止めずに根本原因を探すこと。',
          'キーを直して、今夜すでにオーバーセルした客を忘れること。',
          '個人の名前を挙げるだけで、システムを何も変えないポストモーテム。'],
        uses: ['ホテルのシステムチームのオンコール手順。', 'サイトコントローラーと PMS 連携の監視設計。',
          'システム障害に備えたフロントとレベニュー担当の訓練。'],
        interview: [{ q: '電話が来ました: サイトコントローラーの同期が止まり、ホテルがオーバーセルしています。何を、どの順でしますか？',
          a: 'インシデントを宣言して役割を割り当て、全チャネルの販売を止め、同期を復旧して超過予約を一覧にし、客室を探し（ノーショー、修理した客室、アップグレード）、残りの客は到着前に丁寧に送客し、最後に警報、ランブック、担当者を決める非難しないポストモーテムを行います。' }]
      }
    });
  })();

  window.LL_MORE = (window.LL_MORE || []).concat(S);
})();
