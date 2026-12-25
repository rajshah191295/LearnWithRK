/* Japanese Conversation Scenes track: Real-world lessons (level 'pro'): hosting a client dinner, a business
 * trip (shinkansen + hotel), and working the register as shop staff. Uses window.TCONV from core.js.
 * Japanese is shown with a Hepburn romaji reading and an English meaning. Every sentence is original.
 * Prices, fares and company rules are example figures; people, companies, shops and hotels are fictional.
 * CSS: core.css (shared) + realworld.css (every class and id starts with tconversati-). */
(function () {
  'use strict';
  var T = window.TCONV;
  if (!T) throw new Error('conversation-scenes realworld: core.js must load first');
  var lesson = T.lesson, fail = T.fail, yen = T.yen;
  var S = [];

  /* ======================= 1. Hosting a client dinner ======================= */
  var CD_N = 4, CD_COURSE = 6000, CD_DRINK = 2000, CD_HEAD = CD_COURSE + CD_DRINK, CD_TOTAL = CD_N * CD_HEAD, CD_LIMIT = 10000;
  if (CD_TOTAL !== 32000 || CD_HEAD > CD_LIMIT) fail('cs-client-dinner', 'budget drifted: ' + CD_TOTAL);
  var cdCode = [
    '# 取引先との会食 · 会食',
    '架空の例：ホシゾラテックが青葉フーズを招く',
    '予算（例の社内ルール）：一人10,000円まで',
    '',
    '# 予約',
    '個室 ＝ 仕切られた部屋 · 飲み放題 ＝ 飲み物が定額',
    '接待で使いたいんですが ＝ 取引先との食事',
    '',
    '# 席次',
    '上座 ＝ 入口から一番遠い上の席',
    '下座 ＝ 入口に近いホストの席',
    '',
    '# テーブルで',
    'とりあえずビールでいいですか ＝ 最初の一杯',
    '乾杯 ＝ グラスを上げる · お疲れさまです',
    '',
    '# 目立たずに会計',
    '終わる前に、席を離れて払う',
    '領収書は会社名で',
    '',
    '# 翌朝',
    '昨日はありがとうございました ＝ 昨日のお礼'
  ];
  S.push(lesson({
    level: 'pro', key: 'p1', id: 'cs-client-dinner', title: '取引先との会食を主催する', pillar: '仕事', file: 'cs-client-dinner.md',
    tag: '予算内で<b>個室</b>を予約し、役職順に席を決め、飲み物を始め、<b>目立たずに</b>会計し、翌朝にお礼をします。',
    moral: '客は入口から遠い席に、会計は見えない所で、お礼は翌朝に',
    code: cdCode,
    cast: [['Sam', 'ホスト', 'blue'], ['店員', 'レストラン', 'green', 1], ['青木様', '取引先', 'purple', 1, 1], ['加藤部長', '上司', 'amber', 1, 0]],
    steps: [
      { at: ['# 取引先との会食 · 会食', '架空の例：ホシゾラテックが青葉フーズを招く', '予算（例の社内ルール）：一人10,000円まで'], head: ['会食の準備', 'kaishoku no junbi', '会食の準備'],
        say: 'サムは上司から、取引先の青葉フーズの二人をもてなすよう頼まれました。社内ルール（例）では一人<b>10,000円</b>まで。全部で4人です。',
        v: 'cards', d: { cols: 3, items: [
          { h: '参加者 · 4名', t: 'blue', big: '2 + 2', s: ['先方が2名、こちらが2名です。', 'senpō ga nimei, kochira ga nimei desu.', '先方が2名、こちらが2名です。'] },
          { h: '予算', t: 'amber', big: yen(CD_LIMIT), s: ['一人1万円までです。', 'hitori ichiman-en made desu.', '一人1万円までです。'] },
          { h: '部屋 · 個室', t: 'purple', big: '個室', s: ['個室があるお店がいいです。', 'koshitsu ga aru omise ga ii desu.', '個室があるお店がいいです。'] }],
          note: '先方（senpō）＝相手の会社。仕事で毎日のように使う言葉です。' } },
      { at: ['# 予約', '個室 ＝ 仕切られた部屋 · 飲み放題 ＝ 飲み物が定額', '接待で使いたいんですが ＝ 取引先との食事'], head: ['予約する', 'yoyaku suru', '予約する'],
        say: '店には<b>接待</b>だと伝えましょう。静かな部屋とふさわしいコースを提案してくれます。',
        v: 'talk', d: { fresh: 4, lines: [
          [0, ['来週の木曜日、接待で使いたいんですが、個室はありますか。', 'raishū no mokuyōbi, settai de tsukaitai n desu ga, koshitsu wa arimasu ka.', '来週の木曜日、接待で使いたいんですが、個室はありますか。']],
          [1, ['はい、4名様の個室がございます。', 'hai, yonmei-sama no koshitsu ga gozaimasu.', 'はい、4名様の個室がございます。']],
          [0, ['6,000円のコースに、飲み放題をつけてください。', 'rokusen-en no kōsu ni, nomihōdai o tsukete kudasai.', '6,000円のコースに、飲み放題をつけてください。']],
          [1, ['かしこまりました。', 'kashikomarimashita.', 'かしこまりました。'], 'hap']] } },
      { at: ['予算（例の社内ルール）：一人10,000円まで', '個室 ＝ 仕切られた部屋 · 飲み放題 ＝ 飲み物が定額'], head: ['予算の確認', 'yosan no kakunin', '予算の確認'],
        say: 'コース6,000円＋飲み物2,000円＝一人<b>8,000円</b>で、上限の10,000円以内。4人で<b>32,000円</b>です。',
        v: 'bill', d: { title: '会食の見積もり（例）',
          rows: [['コース 6,000円 × ' + CD_N, CD_N * CD_COURSE], ['飲み放題 2,000円 × ' + CD_N, CD_N * CD_DRINK], ['一人あたり', CD_HEAD, 'green']], total: ['合計（税込）', CD_TOTAL],
          side: { h: '上司に報告する', t: 'amber', s: ['一人8,000円で、予算内です。', 'hitori hassen-en de, yosan-nai desu.', '一人8,000円で、予算内です。'],
            chips: ['予算内 ＝ 予算の範囲内', '一人あたり ＝ 一人分'] } } },
      { at: ['# 席次', '上座 ＝ 入口から一番遠い上の席', '下座 ＝ 入口に近いホストの席'], head: ['席次', 'sekiji', '席次'],
        say: '客は入口から一番遠い<b>上座</b>に座ります。ホストは入口に近い席（<b>下座</b>）に座り、店員を呼んだり注文したりします。',
        v: 'board', d: { title: '個室の席（奥 → 入口）',
          lines: [[['① 青木様', 'top'], '　', ['② 先方の方', 'top']], ['── テーブル ──'], [['③ 加藤（部長）', 'mgr'], '　', ['④ サム', 'low']], [['▼ 入口', 'door']]],
          keys: { top: ['上座 kamiza', 'purple', '客：入口から遠い'], mgr: ['上司 jōshi', 'amber', '上司は主賓の正面に'],
            low: ['下座 shimoza', 'blue', '一番若手のホスト、入口の近く'], door: ['入口 iriguchi', 'gray', '入口：ここに近いほど席が下'] },
          on: ['top', 'mgr', 'low', 'door'] } },
      { at: ['# テーブルで', 'とりあえずビールでいいですか ＝ 最初の一杯', '乾杯 ＝ グラスを上げる · お疲れさまです'], head: ['乾杯', 'kanpai', '乾杯'],
        say: 'まず客に飲み物を選んでもらい、<b>乾杯</b>までは飲まずに待ちます。たいてい上の立場のホストが短く乾杯のあいさつをします。',
        v: 'talk', d: { fresh: 4, lines: [
          [0, ['お飲み物はいかがなさいますか。', 'o-nomimono wa ikaga nasaimasu ka.', 'お飲み物はいかがなさいますか。']],
          [2, ['じゃあ、ビールをお願いします。', 'jā, bīru o onegai shimasu.', 'じゃあ、ビールをお願いします。']],
          [3, ['本日はありがとうございます。では、乾杯！', 'honjitsu wa arigatō gozaimasu. dewa, kanpai!', '本日はありがとうございます。では、乾杯！'], 'hap'],
          [2, ['乾杯！', 'kanpai!', '乾杯！'], 'hap']] } },
      { at: ['終わる前に、席を離れて払う', '領収書は会社名で'], head: ['会計はこっそり', 'kaikei wa kossori', '目立たずに会計'],
        say: '終わり近くにそっと席を外してレジで払い、伝票がテーブルに出ないようにします。<b>領収書</b>は会社名で頼みます。',
        v: 'talk', d: { fresh: 4, lines: [
          [0, ['すみません、先にお会計をお願いできますか。', 'sumimasen, saki ni o-kaikei o onegai dekimasu ka.', 'すみません、先にお会計をお願いできますか。']],
          [1, ['はい、' + yen(CD_TOTAL) + 'でございます。', 'hai, sanman nisen-en de gozaimasu.', 'はい、32,000円でございます。']],
          [0, ['領収書を「株式会社ホシゾラテック」でお願いします。', 'ryōshūsho o “kabushiki-gaisha Hoshizora Tekku” de onegai shimasu.', '領収書を「株式会社ホシゾラテック」でお願いします。']],
          [1, ['かしこまりました。', 'kashikomarimashita.', 'かしこまりました。']]] } },
      { at: ['# 翌朝', '昨日はありがとうございました ＝ 昨日のお礼'], head: ['翌朝のお礼', 'yokuasa no orei', '翌朝のお礼'],
        say: '会食は<b>翌朝</b>まで続きます：短いお礼のメールか電話を。たいてい取引先からもお礼が返ってきます。',
        v: 'flow', d: { from: ['昨日', 'kinō', '昨日'], via: ['+ は + お礼', 'は＋お礼'], to: ['昨日はありがとうございました。', 'kinō wa arigatō gozaimashita.', '昨日はありがとうございました。'], t: 'green',
          chips: ['楽しい時間でした', '今後ともよろしくお願いいたします'] } },
      { at: ['上座 ＝ 入口から一番遠い上の席', '終わる前に、席を離れて払う', 'とりあえずビールでいいですか ＝ 最初の一杯'], head: ['よくある間違い', 'yoku aru machigai', 'よくある間違い'], wait: 5600,
        say: '取引先が、気をつかって口にしなくても気づく三つのミス。',
        v: 'pairs', d: { items: [
          [['青木様、こちらへどうぞ。（入口の席）', 'Aoki-sama, kochira e dōzo. (iriguchi no seki)', '青木様、こちらへどうぞ。（入口の席）'], ['青木様、どうぞ奥へ。', 'Aoki-sama, dōzo oku e.', '青木様、どうぞ奥へ。'], '客を入口から遠い<b>奥</b>へ案内します。'],
          [['お会計、割り勘で。', 'o-kaikei, warikan de.', 'お会計、割り勘で。'], ['先にお会計をお願いできますか。', 'saki ni o-kaikei o onegai dekimasu ka.', '先にお会計をお願いできますか。'], '自分が招いた会食では、ホストが見えない所で払います。'],
          [['（先に飲み始める）', '(saki ni nomihajimeru)', '（先に飲み始める）'], ['では、乾杯！', 'dewa, kanpai!', 'では、乾杯！'], '最初の一口は<b>乾杯</b>まで待ちます。']] } }
    ]
  }));

  /* ======================= 2. A business trip ======================= */
  var BT_FARE = 13500, BT_HOTEL = 9800, BT_ITEMS = [['新幹線 往路（例）', BT_FARE], ['新幹線 復路（例）', BT_FARE], ['ホテル 1泊（例）', BT_HOTEL]];
  var BT_TOTAL = BT_ITEMS.reduce(function (s, x) { return s + x[1]; }, 0);
  if (BT_TOTAL !== 36800) fail('cs-business-trip', 'trip total drifted: ' + BT_TOTAL);
  var btCode = [
    '# 出張 · 出張',
    '架空の例：大阪の取引先を訪問、1泊',
    '',
    '# 新幹線の切符を買う',
    '指定席 ＝ 予約した席 · 自由席 ＝ 予約なしの席',
    'グリーン車 ＝ 上級の車両',
    '窓側 / 通路側 ＝ 窓のほう / 通路のほう',
    '新大阪まで、指定席を一枚お願いします',
    '',
    '# ホテルのチェックイン',
    '予約しているリーです ＝ 予約済みのリー',
    'チェックアウトは何時ですか ＝ チェックアウトの時間',
    '荷物を預かってもらえますか ＝ 荷物を預ける',
    '',
    '# 経費（例の運賃）',
    '往復 ＝ 行きと帰り · 精算 ＝ 経費の申請',
    '精算のため領収書はすべて取っておく'
  ];
  S.push(lesson({
    level: 'pro', key: 'p2', id: 'cs-business-trip', title: '出張：新幹線とホテル', pillar: '仕事', file: 'cs-business-trip.md',
    tag: '<b>新幹線の指定席</b>を買い、窓側か通路側を選び、<b>ホテル</b>にチェックインして荷物を預け、<b>経費精算</b>をします。',
    moral: '切符：行き先＋席の種類＋枚数。ホテル：予約している〜です。精算：領収書はすべて取っておく',
    code: btCode,
    cast: [['Sam', '出張者', 'blue'], ['きっぷ売り場', '駅', 'purple', 1], ['フロント', 'ホテル', 'green', 1]],
    steps: [
      { at: ['# 出張 · 出張', '架空の例：大阪の取引先を訪問、1泊'], head: ['出張の流れ', 'shutchō no nagare', '出張の流れ'],
        say: 'サムは東京から大阪の取引先へ1泊で出張します。五つの段階のほとんどで日本語が必要です。',
        v: 'path', d: { who: 0, on: 0, items: [['切符', 'kippu', '切符', 'purple'], ['新幹線', '新幹線', '電車', 'blue'], ['ホテル', 'hoteru', 'ホテル', 'green'],
          ['客先', 'kyakusaki', '客先訪問', 'amber'], ['精算', 'seisan', '精算', 'gray']],
          s: ['来週、大阪に出張します。', 'raishū, Ōsaka ni shutchō shimasu.', '来週、大阪に出張します。'] } },
      { at: ['# 新幹線の切符を買う', '指定席 ＝ 予約した席 · 自由席 ＝ 予約なしの席', 'グリーン車 ＝ 上級の車両'], head: ['席の種類', 'seki no shurui', '席の種類'],
        say: '<b>指定席</b>は席が保証されます。<b>自由席</b>は安いですが混む時間は立つことも。<b>グリーン車</b>は上級の車両で料金が高くなります。',
        v: 'rows', d: { cols: ['席', '意味', '向いている場面'], ct: ['purple', 'blue', 'gray'], w: '200px 1fr 230px', rows: [
          [['指定席', 'shiteiseki'], '指定席', '出張：確実に座れる'],
          [['自由席', 'jiyūseki'], '予約なし、先着順', '空いている時間、予定が変わりやすいとき'],
          [['グリーン車', 'gurīnsha'], 'グリーン車', '社内規定で認められれば']],
          note: '社員が予約できる席の種類を決めている会社も多いです。出張規定を確認しましょう。' } },
      { at: ['窓側 / 通路側 ＝ 窓のほう / 通路のほう', '新大阪まで、指定席を一枚お願いします'], head: ['切符を買う', 'kippu o kau', '切符を買う'],
        say: 'きっぷ売り場では：<b>行き先 まで</b>＋<b>席の種類</b>＋<b>枚数</b>。次に<b>窓側</b>か<b>通路側</b>を選びます。',
        v: 'talk', d: { fresh: 4, lines: [
          [0, ['新大阪まで、9時台の指定席を一枚お願いします。', 'Shin-Ōsaka made, kuji-dai no shiteiseki o ichimai onegai shimasu.', '新大阪まで、9時台の指定席を一枚お願いします。']],
          [1, ['9時30分発がございます。窓側と通路側、どちらがよろしいですか。', 'kuji sanjuppun hatsu ga gozaimasu. madogawa to tsūrogawa, dochira ga yoroshii desu ka.', '9時30分発がございます。窓側と通路側、どちらがよろしいですか。']],
          [0, ['通路側でお願いします。', 'tsūrogawa de onegai shimasu.', '通路側でお願いします。']],
          [1, ['7号車の12番C席です。', 'nanagōsha no jūniban shī-seki desu.', '7号車の12番C席です。']]] } },
      { at: ['指定席 ＝ 予約した席 · 自由席 ＝ 予約なしの席', '窓側 / 通路側 ＝ 窓のほう / 通路のほう'], head: ['切符を読む', 'kippu o yomu', '切符を読む'],
        say: '指定券には<b>列車</b>、<b>号車</b>、<b>座席</b>（番＋アルファベット）が書かれています。ホームには各号車の止まる位置が表示されています。',
        v: 'board', d: { title: '新幹線 指定券（例）',
          lines: [['東京 → 新大阪'], [['9:30発', 'time'], ' · ', ['7号車', 'car']], [['12番C席', 'st'], '（通路側）'], ['指定席']],
          keys: { time: ['〜発 -hatsu', 'blue', '9:30発'], car: ['号車 gōsha', 'purple', '7号車：ホームで7の表示を探す'],
            st: ['番 + 席', 'green', '12番のC席'] },
          on: ['time', 'car', 'st'] } },
      { at: ['# ホテルのチェックイン', '予約しているリーです ＝ 予約済みのリー'], head: ['チェックイン', 'chekkuin', 'チェックイン'],
        say: 'フロントでは：<b>予約している〜です</b>。たいてい用紙への記入を頼まれ、身分証を求められることもあります。',
        v: 'talk', d: { fresh: 4, lines: [
          [0, ['チェックインをお願いします。予約しているリーです。', 'chekkuin o onegai shimasu. yoyaku shite iru Rī desu.', 'チェックインをお願いします。予約しているリーです。']],
          [2, ['リー様、1泊でご予約いただいております。', 'Rī-sama, ippaku de go-yoyaku itadaite orimasu.', 'リー様、1泊でご予約いただいております。']],
          [2, ['こちらにご記入をお願いいたします。', 'kochira ni go-kinyū o onegai itashimasu.', 'こちらにご記入をお願いいたします。']],
          [0, ['はい。', 'hai.', 'はい。']]] } },
      { at: ['チェックアウトは何時ですか ＝ チェックアウトの時間', '荷物を預かってもらえますか ＝ 荷物を預ける'], head: ['ホテルで聞くこと', 'hoteru de kiku koto', 'ホテルで聞くこと'],
        say: '三つの質問でたいていの滞在は大丈夫。<b>〜てもらえますか</b>は相手に何かをしてもらう頼み方です：荷物を預かってもらえますか。',
        v: 'rows', d: { cols: ['用件', '聞き方', '意味'], ct: ['gray', 'blue', 'green'], w: '140px 1fr 220px', rows: [
          ['チェックアウト', ['チェックアウトは何時ですか。', 'chekkuauto wa nanji desu ka.'], 'チェックアウトは何時？'],
          ['朝食', ['朝食は何時からですか。', 'chōshoku wa nanji kara desu ka.'], '朝食は何時から？'],
          ['荷物', ['荷物を預かってもらえますか。', 'nimotsu o azukatte moraemasu ka.'], '荷物を預かってもらえる？'],
          ['領収書', ['領収書を会社名でお願いします。', 'ryōshūsho o kaishamei de onegai shimasu.'], '会社名で領収書']] } },
      { at: ['# 経費（例の運賃）', '往復 ＝ 行きと帰り · 精算 ＝ 経費の申請', '精算のため領収書はすべて取っておく'], head: ['出張精算', 'shutchō seisan', '出張精算'],
        say: '会社に戻ったら<b>精算</b>をします。この例では往復の運賃＋ホテル1泊で<b>36,800円</b>。運賃は変わるので、実際の領収書を使いましょう。',
        v: 'bill', d: { title: '出張精算書（例）',
          rows: BT_ITEMS, total: ['合計', BT_TOTAL],
          side: { h: '経理に伝える', t: 'amber', s: ['出張の精算をお願いします。', 'shutchō no seisan o onegai shimasu.', '出張の精算をお願いします。'],
            chips: ['往復 ＝ 行きと帰り', '領収書 ＝ 支払いの証明', '精算 ＝ 経費の申請'] } } },
      { at: ['新大阪まで、指定席を一枚お願いします', '予約しているリーです ＝ 予約済みのリー', '荷物を預かってもらえますか ＝ 荷物を預ける'], head: ['よくある間違い', 'yoku aru machigai', 'よくある間違い'], wait: 5600,
        say: 'きっぷ売り場やフロントで時間がかかる三つのミス。',
        v: 'pairs', d: { items: [
          [['大阪、一枚。', 'Ōsaka, ichimai.', '大阪、一枚。'], ['新大阪まで、指定席を一枚お願いします。', 'Shin-Ōsaka made, shiteiseki o ichimai onegai shimasu.', '新大阪まで、指定席を一枚お願いします。'], '新幹線が止まるのは大阪ではなく<b>新大阪</b>です。駅名と席の種類を言いましょう。'],
          [['予約します。', 'yoyaku shimasu.', '予約します。'], ['予約しているリーです。', 'yoyaku shite iru Rī desu.', '予約しているリーです。'], '<b>予約している</b>＝予約済み。予約しますは今から予約するという意味です。'],
          [['荷物、置いて。', 'nimotsu, oite.', '荷物、置いて。'], ['荷物を預かってもらえますか。', 'nimotsu o azukatte moraemasu ka.', '荷物を預かってもらえますか。'], '<b>〜てもらえますか</b>で丁寧なお願いになります。']] } },
      { at: ['新大阪まで、指定席を一枚お願いします', 'チェックアウトは何時ですか ＝ チェックアウトの時間', '往復 ＝ 行きと帰り · 精算 ＝ 経費の申請'], head: ['やってみよう', 'yatte miyō', 'やってみよう'], wait: 5600,
        say: 'やってみよう：空欄を埋めて、答えが入るのを見て確かめましょう。',
        v: 'gap', d: { items: [
          ['新大阪まで、', '指定席', 'を一枚お願いします。', 'Shin-Ōsaka made, ___ o ichimai onegai shimasu.', '新大阪まで、指定席を一枚お願いします。'],
          ['', 'チェックアウト', 'は何時ですか。', '___ wa nanji desu ka.', 'チェックアウトは何時ですか。'],
          ['出張の', '精算', 'をお願いします。', 'shutchō no ___ o onegai shimasu.', '出張の精算をお願いします。']] } }
    ]
  }));

  /* ======================= 3. Working the register as staff ======================= */
  var SF_TOTAL = 1280, SF_PAID = 2000, SF_CHANGE = SF_PAID - SF_TOTAL;
  if (SF_CHANGE !== 720) fail('cs-shop-staff', 'change drifted: ' + SF_CHANGE);
  var sfCode = [
    '# カウンターの向こう側',
    '架空の例：サムは週末にカフェで働いている',
    '',
    '# レジの流れ',
    'いらっしゃいませ ＝ 歓迎のあいさつ',
    'お待たせいたしました ＝ 待たせたおわび',
    '〇〇円でございます ＝ 金額を伝える',
    '〇〇円お預かりします ＝ お金を受け取る',
    '〇〇円のお返しです ＝ おつりを渡す',
    'ありがとうございました ＝ お礼',
    '',
    '# 避けたい「バイト敬語」',
    '〜になります → 〜でございます',
    '〜からお預かりします → 〜お預かりします',
    'よろしかったでしょうか → よろしいでしょうか',
    '',
    '# 答えられないとき',
    '少々お待ちください。確認いたします',
    '申し訳ございません ＝ 深いおわび'
  ];
  S.push(lesson({
    level: 'pro', key: 'p3', id: 'cs-shop-staff', title: '店員としてレジに立つ', pillar: '仕事', file: 'cs-shop-staff.md',
    tag: '立場を変えて、アルバイトで<b>レジの流れ</b>をこなし、おつりを正しく渡し、「バイト敬語」を避け、答えられない質問に対応します。',
    moral: '合計 → お預かりします → お返しです → ありがとうございました。迷ったら「確認いたします」',
    code: sfCode,
    cast: [['客', 'カフェ', 'gray', 0, 0], ['Sam', '店員', 'blue', 1, 1], ['店長', 'カフェ', 'amber', 1, 0]],
    steps: [
      { at: ['# カウンターの向こう側', '架空の例：サムは週末にカフェで働いている', '# レジの流れ'], head: ['レジの流れ', 'reji no nagare', 'レジの流れ'],
        say: '今度はサムが制服を着る番です。カフェのレジには決まった<b>流れ</b>があります。五つの言葉を覚えれば、どの客も同じ型です。',
        v: 'path', d: { who: 1, on: 0, items: [['挨拶', 'aisatsu', 'あいさつ', 'blue'], ['金額', 'kingaku', '合計を言う', 'purple'], ['お預かり', 'o-azukari', 'お金を受け取る', 'amber'],
          ['お返し', 'o-kaeshi', 'おつりを渡す', 'green'], ['お礼', 'orei', 'お礼', 'gray']],
          s: ['いらっしゃいませ。ご注文はお決まりですか。', 'irasshaimase. go-chūmon wa o-kimari desu ka.', 'いらっしゃいませ。ご注文はお決まりですか。'] } },
      { at: ['〇〇円でございます ＝ 金額を伝える', '〇〇円お預かりします ＝ お金を受け取る', '〇〇円のお返しです ＝ おつりを渡す'], head: ['お会計', 'o-kaikei', 'お会計'],
        say: '合計を言い、<b>受け取った</b>お金（お預かりします）と渡す<b>おつり</b>（お返しです）を言います。金額を声に出すとトラブルを防げます。',
        v: 'talk', d: { fresh: 4, lines: [
          [1, ['お会計、' + yen(SF_TOTAL) + 'でございます。', 'o-kaikei, sen nihyaku hachijū-en de gozaimasu.', 'お会計、1,280円でございます。']],
          [0, ['じゃあ、これで。', 'jā, kore de.', 'じゃあ、これで。']],
          [1, [yen(SF_PAID) + 'お預かりします。', 'nisen-en o-azukari shimasu.', '2,000円お預かりします。']],
          [1, [yen(SF_CHANGE) + 'のお返しです。ありがとうございました。', 'nanahyaku nijū-en no o-kaeshi desu. arigatō gozaimashita.', '720円のお返しです。ありがとうございました。'], 'hap']] } },
      { at: ['〇〇円お預かりします ＝ お金を受け取る', '〇〇円のお返しです ＝ おつりを渡す'], head: ['おつりの計算', 'otsuri no keisan', 'おつりの計算'],
        say: 'おつり＝受け取った金額 − 合計：2,000円 − 1,280円 = <b>720円</b>。お札を先に、次に硬貨とレシートを渡します。',
        v: 'bill', d: { title: 'レジ · カフェ こもれび',
          rows: [['カフェラテ', 580], ['サンドイッチ', 700], ['合計', SF_TOTAL, 'blue'], ['お預かり', SF_PAID, 'gray']], total: ['おつり', SF_CHANGE],
          side: { h: '渡しながら言う', t: 'green', s: [yen(SF_CHANGE) + 'のお返しです。', 'nanahyaku nijū-en no o-kaeshi desu.', '720円のお返しです。'],
            chips: ['おつり ＝ 返すお金', 'レシート ＝ 明細'] } } },
      { at: ['# 避けたい「バイト敬語」', '〜になります → 〜でございます', '〜からお預かりします → 〜お預かりします', 'よろしかったでしょうか → よろしいでしょうか'], head: ['バイト敬語', 'baito keigo', 'バイト敬語'],
        say: 'レジでよく聞くけれど、おかしな日本語だと批判されやすい言い方があります。客が苦情を言うことはまれですが、研修マニュアルではふつう標準の形が好まれます。',
        v: 'pairs', d: { items: [
          [['1,280円になります。', 'sen nihyaku hachijū-en ni narimasu.', '1,280円になります。'], ['1,280円でございます。', 'sen nihyaku hachijū-en de gozaimasu.', '1,280円でございます。'], '何も何かに<b>なって</b>いません：でございます（またはです）を使います。'],
          [['2,000円からお預かりします。', 'nisen-en kara o-azukari shimasu.', '2,000円からお預かりします。'], ['2,000円お預かりします。', 'nisen-en o-azukari shimasu.', '2,000円お預かりします。'], '余計な<b>から</b>を取ります。'],
          [['ご注文は以上でよろしかったでしょうか。', 'go-chūmon wa ijō de yoroshikatta deshō ka.', 'ご注文は以上でよろしかったでしょうか。'], ['ご注文は以上でよろしいでしょうか。', 'go-chūmon wa ijō de yoroshii deshō ka.', 'ご注文は以上でよろしいでしょうか。'], '注文は<b>今</b>のことなので、現在形のよろしいを使います。']] } },
      { at: ['お待たせいたしました ＝ 待たせたおわび', 'ありがとうございました ＝ お礼'], head: ['決まり文句', 'kimarimonku', '決まり文句'],
        say: '一日に何度も言う言葉をもう少し。それぞれ流れの中の一つの場面に合います。',
        v: 'rows', d: { cols: ['場面', '言い方', '意味'], ct: ['gray', 'blue', 'green'], w: '150px 1fr 230px', rows: [
          ['注文の品ができた', ['お待たせいたしました。', 'o-matase itashimashita.'], '待たせたおわび'],
          ['店内か持ち帰りか', ['店内でお召し上がりですか。', 'tennai de o-meshiagari desu ka.'], 'ここで食べる？'],
          ['渡すとき', ['こちら、カフェラテです。', 'kochira, kafe rate desu.'], 'カフェラテをどうぞ'],
          ['帰るとき', ['またお越しくださいませ。', 'mata o-koshi kudasaimase.'], 'またお越しください']],
          note: '店内か持ち帰りかは大事です：消費税は店内飲食が10%、持ち帰りが8%です。' } },
      { at: ['# 答えられないとき', '少々お待ちください。確認いたします'], head: ['わからないとき', 'wakaranai toki', 'わからないとき'],
        say: '知らないことを聞かれたら、推測は禁物。<b>確認いたします</b>と言って店長に聞き、答えを持って戻ります。',
        v: 'talk', d: { fresh: 4, lines: [
          [0, ['このケーキ、卵は入っていますか。', 'kono kēki, tamago wa haitte imasu ka.', 'このケーキ、卵は入っていますか。']],
          [1, ['少々お待ちください。確認いたします。', 'shōshō o-machi kudasai. kakunin itashimasu.', '少々お待ちください。確認いたします。']],
          [2, ['入っていますよ。表示を見せてあげて。', 'haitte imasu yo. hyōji o misete agete.', '入っていますよ。表示を見せてあげて。']],
          [1, ['お待たせいたしました。卵が入っております。', 'o-matase itashimashita. tamago ga haitte orimasu.', 'お待たせいたしました。卵が入っております。']]] } },
      { at: ['申し訳ございません ＝ 深いおわび', '少々お待ちください。確認いたします'], head: ['謝る', 'ayamaru', '謝る'],
        say: '何か問題があったら、まず<b>申し訳ございません</b>と謝ってから直します。<b>すぐに</b>で動く姿勢を伝えます。',
        v: 'talk', d: { fresh: 4, lines: [
          [0, ['すみません、これ、注文と違うんですが。', 'sumimasen, kore, chūmon to chigau n desu ga.', 'すみません、これ、注文と違うんですが。'], 'sad'],
          [1, ['大変申し訳ございません。', 'taihen mōshiwake gozaimasen.', '大変申し訳ございません。']],
          [1, ['すぐにお作り直しいたします。', 'sugu ni o-tsukurinaoshi itashimasu.', 'すぐにお作り直しいたします。']],
          [0, ['ありがとうございます。', 'arigatō gozaimasu.', 'ありがとうございます。'], 'hap']] } },
      { at: ['〇〇円でございます ＝ 金額を伝える', '〇〇円お預かりします ＝ お金を受け取る', '少々お待ちください。確認いたします'], head: ['やってみよう', 'yatte miyō', 'やってみよう'], wait: 5600,
        say: 'やってみよう：空欄に店員の標準的な言い方を入れて、答えが入るのを見て確かめましょう。',
        v: 'gap', d: { items: [
          ['お会計、1,280円', 'でございます', '。', 'o-kaikei, sen nihyaku hachijū-en ___.', 'お会計、1,280円でございます。'],
          ['2,000円', 'お預かり', 'します。', 'nisen-en ___ shimasu.', '2,000円お預かりします。'],
          ['少々お待ちください。', '確認', 'いたします。', 'shōshō o-machi kudasai. ___ itashimasu.', '少々お待ちください。確認いたします。']] } }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'cs-client-dinner': {
      facts: [['会食 / 接待', 'ビジネスの食事 / 取引先のもてなし'], ['上座 / 下座', '入口から遠い上の席 / 入口に近いホストの席'],
        ['個室', '個室。取引先との会食ではふつう'], ['先方', '相手の会社、取引先側']],
      pitfalls: ['伝票がテーブルに来るのを待つこと：終わる前にそっと済ませる。', '客を入口近くに座らせること。',
        '取引先がよく期待する翌朝のお礼を忘れること。'],
      uses: ['契約成立やプロジェクト開始のあとの会食。', '自分が予約と会計を担当するチームの食事会。'],
      interview: [{ q: '主賓はどこに座る？', a: '入口から一番遠い上座。一番若手のホストは入口に一番近い席に座ります。' }]
    },
    'cs-business-trip': {
      facts: [['指定席 / 自由席', '予約した席 / 予約なしの席'], ['号車 / 番＋アルファベット', '切符に書かれた号車 / 列＋座席の記号'],
        ['予約している〜です', '予約があることを伝える言い方'], ['精算', '出張後の経費の申請']],
      pitfalls: ['新幹線が止まるのは新大阪なのに大阪と頼むこと。', '領収書をなくすこと：たいていの経費精算で必要。',
        '会社が認めていない席の種類を予約すること。'],
      uses: ['別の都市での取引先訪問、学会、現場視察。', '会議の前にホテルにチェックインしたり荷物を預けたりするとき。'],
      interview: [{ q: 'ホテルに荷物を預かってもらうには？', a: '荷物を預かってもらえますか。〜てもらえますかで丁寧なお願いになります。' }]
    },
    'cs-shop-staff': {
      facts: [['お預かりします', '客のお金を受け取るときに言う'], ['〜のお返しです', 'おつりを渡すときに言う'],
        ['バイト敬語', '「バイト敬語」：レジでよく使われるが、標準的でないと批判されやすい言い方'], ['確認いたします', '確認します：わからないときの安全な答え']],
      pitfalls: ['アレルギー物質を推測で答えること：必ず表示を確認するか店長に聞く。', '金額を言わずにおつりを渡すこと。',
        '値段に「になります」を使うこと。でございますかですが標準。'],
      uses: ['カフェ、コンビニ、店でのアルバイト。', '支払いを受ける接客の仕事全般。'],
      interview: [{ q: '客に知らないことを聞かれました。どうする？', a: '少々お待ちください。確認いたします — そして店長に確認し、答えを持って戻る。' }]
    }
  });
})();
