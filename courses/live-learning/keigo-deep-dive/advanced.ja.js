/* Keigo Deep Dive track: Advanced lessons (level 'adv'): apologies sized to the mistake, saying no to a client,
 * double keigo and "manual" keigo. Uses the stage engine window.TKDD from core.js (loaded first).
 * Japanese is shown with a reading (Hepburn romaji with macrons; kana for headings) and an English meaning.
 * Every sentence and dialogue is original, written for this track.
 * People and companies (Aoba Logistics, Kawase Foods) are fictional examples.
 * CSS: core.css (shared) + advanced.css (every class and id starts with tkeigodeepd-). */
(function () {
  'use strict';
  var T = window.TKDD;
  if (!T) throw new Error('keigo-deep-dive advanced: core.js must load first');
  var lesson = T.lesson, fail = T.fail, C = T.CAST;
  var S = [];

  /* ======================= 1. Apologies sized to the mistake ======================= */
  var APO_STEPS = [
    [['謝る', '1'], ['申し訳ございません。', 'mōshiwake gozaimasen.'], '言い訳より先に、まず謝る'],
    [['認める', '2'], ['こちらの確認不足でした。', 'kochira no kakunin busoku deshita.'], '原因を事実として、自分側の問題として伝える'],
    [['直す', '3'], ['本日中に正しい請求書を再送いたします。', 'honjitsu-chū ni tadashii seikyūsho o saisō itashimasu.'], '何を、いつまでにするか'],
    [['防ぐ', '4'], ['今後は送付前に二名で確認いたします。', 'kongo wa sōfu mae ni nimei de kakunin itashimasu.'], '「気をつけます」ではなく、具体的な変更']
  ];
  if (APO_STEPS.length !== 4) fail('kdd-apology-size', 'four parts');
  var apoRows = function (n) {
    return { cols: ['要素', '言い方', '理由'], ct: ['amber', 'purple', 'gray'], w: '140px 1fr 230px', on: n - 1,
      rows: APO_STEPS.slice(0, n).map(function (r) { return [r[0][0], r[1], r[2]]; }) };
  };
  S.push(lesson({
    level: 'adv', key: 'a1', id: 'kdd-apology-size', title: 'ミスの大きさに合わせたお詫び', pillar: 'お詫び', file: 'apology-size.md',
    tag: '日本語には、ミスの大きさごとにお詫びの言葉があります。正しい<b>段</b>を選び、謝る・認める・直す・防ぐの<b>四つの要素</b>でお詫びを組み立てます。',
    moral: '大きさを合わせ、謝る・認める・直す・防ぐ',
    code: [
      '# お詫びのはしご',
      'すみません · 小さなミス、日常',
      '失礼いたしました · ちょっとした失礼',
      '申し訳ございません · 相手に実害がある',
      '大変申し訳ございません · 深刻な迷惑',
      '深くお詫び申し上げます · 正式、文書や公の場',
      '',
      '# 仕事のお詫びの四要素',
      '1 謝る: 申し訳ございません',
      '2 認める: こちらの確認不足でした',
      '3 直す: 本日中に再送いたします',
      '4 防ぐ: 今後は二名で確認いたします',
      '',
      '# お詫びを台無しにする言葉',
      'でも / だって · お詫びの前の言い訳',
      'すみませんでした だけ · 実害には軽すぎる',
      '',
      '# まとめ',
      '- 大きさを合わせ、謝る・認める・直す・防ぐ'
    ],
    cast: [C.alex, C.saeki],
    steps: [
      { at: ['# お詫びのはしご', 'すみません · 小さなミス、日常', '失礼いたしました · ちょっとした失礼', '申し訳ございません · 相手に実害がある', '大変申し訳ございません · 深刻な迷惑', '深くお詫び申し上げます · 正式、文書や公の場'],
        head: ['お詫びのはしご', 'おわびのはしご', 'owabi no hashigo', 'お詫びのはしご'],
        say: '「ごめんなさい」には5段あります。相手にかけた迷惑が大きいほど、上の段を使います。',
        v: 'ladder', d: { items: [
          [['すみません。', '', 'sumimasen.', 'ごめんなさい。'], '小さなミス', 'gray'],
          [['失礼いたしました。', 'しつれいいたしました。', 'shitsurei itashimashita.', '失礼しました。'], '失礼', 'blue'],
          [['申し訳ございません。', 'もうしわけございません。', 'mōshiwake gozaimasen.', '大変申し訳なく思います。'], '実害', 'amber'],
          [['大変申し訳ございません。', 'たいへんもうしわけございません。', 'taihen mōshiwake gozaimasen.', '心からお詫びします。'], '深刻', 'red'],
          [['深くお詫び申し上げます。', 'ふかくおわびもうしあげます。', 'fukaku o-wabi mōshiagemasu.', '深くお詫び申し上げます。'], '正式 · 文書', 'purple']] } },
      { at: ['すみません · 小さなミス、日常', '申し訳ございません · 相手に実害がある', '大変申し訳ございません · 深刻な迷惑'],
        head: ['大きさを合わせる', 'おおきさをあわせる', 'ōkisa o awaseru', '大きさを合わせる'],
        say: '段は自分の気持ちではなく、<b>相手にかけた損失</b>に合わせます。',
        v: 'rows', d: { cols: ['起きたこと', 'お詫び'], ct: ['gray', 'amber'], w: '1fr 330px', rows: [
          ['社内会議に1分遅れた', ['失礼いたしました', 'shitsurei itashimashita']],
          ['送った請求書の金額が違っていた', ['申し訳ございません', 'mōshiwake gozaimasen']],
          ['出荷が3日遅れ、店の棚が空のままだった', ['大変申し訳ございません', 'taihen mōshiwake gozaimasen']]] } },
      { at: ['# 仕事のお詫びの四要素', '1 謝る: 申し訳ございません'], head: ['①謝る', 'あやまる', 'ayamaru', '1 · 謝る'],
        say: '仕事のお詫びは四つの要素でできています。その1:説明より<b>先に</b>謝ります。',
        v: 'rows', d: apoRows(1) },
      { at: ['2 認める: こちらの確認不足でした'], head: ['②認める', 'みとめる', 'mitomeru', '2 · 認める'],
        say: 'その2:原因を短く、<b>自分側</b>の問題として認めます。確認不足 = 確認が足りなかった。',
        v: 'rows', d: apoRows(2) },
      { at: ['3 直す: 本日中に再送いたします'], head: ['③直す', 'なおす', 'naosu', '3 · 直す'],
        say: 'その3:何を<b>いつまでに</b>するか。期限があると、お詫びが行動に変わります。',
        v: 'rows', d: apoRows(3) },
      { at: ['4 防ぐ: 今後は二名で確認いたします'], head: ['④防ぐ', 'ふせぐ', 'fusegu', '4 · 防ぐ'],
        say: 'その4:二度と起きないための<b>具体的な変更</b>を一つ。お客様が一番覚えているのはここです。',
        v: 'rows', d: apoRows(4) },
      { at: ['# お詫びを台無しにする言葉', 'でも / だって · お詫びの前の言い訳', 'すみませんでした だけ · 実害には軽すぎる'],
        head: ['よくある間違い', 'よくあるまちがい', 'yoku aru machigai', 'よくある間違い'],
        say: 'よくある間違いは二つ:お詫びの前の言い訳と、実害に対する軽い すみません です。',
        v: 'pairs', d: { items: [
          [['でも、システムの問題で遅れたんです。', '', 'demo, shisutemu no mondai de okureta n desu.'], ['申し訳ございません。原因は弊社システムの不具合でした。', '', 'mōshiwake gozaimasen. gen’in wa heisha shisutemu no fuguai deshita.'], '<b>まず</b>謝り、それから原因を自分側の事実として伝えます。'],
          [['(3日の遅れに) すみませんでした。', '', 'sumimasen deshita.'], ['大変ご迷惑をおかけし、申し訳ございません。', '', 'taihen go-meiwaku o okake shi, mōshiwake gozaimasen.'], '大きな迷惑には上の段と<b>ご迷惑をおかけし</b>が必要です。']] } },
      { at: ['1 謝る: 申し訳ございません', '2 認める: こちらの確認不足でした', '3 直す: 本日中に再送いたします'], head: ['電話で謝る', 'でんわであやまる', 'denwa de ayamaru', '電話で謝る'],
        say: '実際の電話ですべてを:お詫び、原因、期限つきの対応。',
        v: 'talk', d: { fresh: 3, lines: [
          [1, ['請求書の金額が違っているようなのですが。', '', 'seikyūsho no kingaku ga chigatte iru yō na no desu ga.', '請求書の金額が違っているようです。']],
          [0, ['大変申し訳ございません。こちらの確認不足でした。', '', 'taihen mōshiwake gozaimasen. kochira no kakunin busoku deshita.', '大変申し訳ございません。確認が不十分でした。']],
          [0, ['本日中に正しい請求書を再送いたします。', '', 'honjitsu-chū ni tadashii seikyūsho o saisō itashimasu.', '本日中に正しい請求書をお送りします。']]] } },
      { at: ['- 大きさを合わせ、謝る・認める・直す・防ぐ'], head: ['やってみよう', '', 'yatte miyō', 'やってみよう'], wait: 5400,
        say: 'やってみよう:お詫びの各要素を完成させましょう。',
        v: 'gap', d: { items: [
          ['大変ご迷惑をおかけし、', '申し訳', 'ございません。', 'たいへんごめいわくをおかけし、＿＿ございません。', 'taihen go-meiwaku o okake shi, ___ gozaimasen.', '多大なご迷惑をおかけし、心からお詫びします。'],
          ['こちらの確認', '不足', 'でした。', 'こちらのかくにん＿＿でした。', 'kochira no kakunin ___ deshita.', '確認が不十分でした。'],
          ['', '本日中', 'に再送いたします。', '＿＿にさいそういたします。', '___ ni saisō itashimasu.', '本日中に再送します。']] } }
    ]
  }));

  /* ======================= 2. Saying no to a client ======================= */
  /* the ask: move delivery forward 7 days; the offer: 3 days */
  var ASK_DAYS = 7, OFFER_DAYS = 3;
  if (!(OFFER_DAYS > 0 && OFFER_DAYS < ASK_DAYS)) fail('kdd-saying-no', '提案は依頼より小さくなければなりません');
  S.push(lesson({
    level: 'adv', key: 'a2', id: 'kdd-saying-no', title: 'お客様に「できません」と伝える', pillar: '断り方', file: 'saying-no.md',
    tag: 'そっけない できません は、扉を閉めたように聞こえることがあります。<b>クッション言葉</b>、<b>理由</b>、丁寧な<b>お断り</b>、そして必ず<b>代わりの案</b>で断りましょう。',
    moral: 'クッション、理由、丁寧なお断り、そして必ず代わりの案',
    code: [
      '# そっけない「できません」が傷つける理由',
      '- できません だけでは扉を閉めたように聞こえる',
      '- 和らげて、理由を言い、代わりの案を出す',
      '',
      '# クッション言葉',
      'あいにく · 残念ながら',
      '大変恐縮ですが · 大変申し上げにくいのですが',
      'せっかくですが · ご厚意はありがたいのですが',
      '',
      '# 丁寧な「できません」',
      '〜いたしかねます · 〜できかねます',
      '〜は難しい状況です · 今は難しい',
      '今回は見送らせていただきます · 今回は見送る',
      '',
      '# 代わりの案を出す',
      '〜でしたら可能です · …なら、できます',
      '代わりに〜はいかがでしょうか · 代わりに…はどうか',
      '',
      '# 断るときははっきりと',
      '検討いたします は「たぶん」に聞こえることがある',
      'かねます = できない、かねません = 〜するおそれがある(逆の意味)',
      '',
      '# まとめ',
      '- クッション、理由、丁寧なお断り、代わりの案'
    ],
    cast: [C.alex, C.saeki],
    steps: [
      { at: ['# そっけない「できません」が傷つける理由', '- できません だけでは扉を閉めたように聞こえる'], head: ['依頼', 'いらい', 'irai', '依頼'],
        say: '佐伯さんが納品を<b>7日</b>早めてほしいと頼みます。工場では無理です。そっけない できません は事実ですが、扉を閉めてしまいます。',
        v: 'talk', d: { fresh: 2, lines: [
          [1, ['納品を一週間早めていただけますか。', '', 'nōhin o isshūkan hayamete itadakemasu ka.', '納品を1週間早めてもらえますか。']],
          [0, ['できません。', '', 'dekimasen.', 'できません。'], 'sad']] } },
      { at: ['# クッション言葉', 'あいにく · 残念ながら', '大変恐縮ですが · 大変申し上げにくいのですが', 'せっかくですが · ご厚意はありがたいのですが'],
        head: ['クッション言葉', 'くっしょんことば', 'kusshon kotoba', 'クッション言葉'],
        say: 'まず<b>クッション言葉</b>から。「お断りが来る」ことを、届く前にやさしく知らせます。',
        v: 'cards', d: { items: [
          { h: '残念ながら', t: 'amber', big: 'あいにく', n: 'ainiku · タイミングが悪い、誰のせいでもない' },
          { h: '大変申し上げにくいのですが', t: 'amber', big: '大変恐縮ですが', n: 'taihen kyōshuku desu ga · 最も強い' },
          { h: 'ご厚意はありがたいのですが', t: 'amber', big: 'せっかくですが', n: 'sekkaku desu ga · 申し出や誘いに対して' }] } },
      { at: ['# 丁寧な「できません」', '〜いたしかねます · 〜できかねます', '〜は難しい状況です · 今は難しい', '今回は見送らせていただきます · 今回は見送る'],
        head: ['丁寧な「できません」', 'ていねいな「できません」', 'teinei na dekimasen', '丁寧な「できません」'],
        say: '丁寧に「できない」と言う三つの言い方。日本人には、どれもはっきりしたお断りです。',
        v: 'rows', d: { cols: ['言い方', '意味'], ct: ['purple', 'gray'], w: '1fr 300px', rows: [
          [['前倒しはいたしかねます', 'maedaoshi wa itashikanemasu'], '前倒しはできかねます'],
          [['今週中は難しい状況です', 'konshū-chū wa muzukashii jōkyō desu'], '今週は難しい'],
          [['今回は見送らせていただきます', 'konkai wa miokurasete itadakimasu'], '今回は見送る']] } },
      { at: ['〜いたしかねます · 〜できかねます'], head: ['いたしかねます', '', 'itashikanemasu', '謙譲の「できかねる」'],
        say: '<b>いたしかねます</b> = 謙譲語の いたす + かねる(できない)。やわらかく聞こえますが、意味ははっきりしたお断りです。',
        v: 'flow', d: { from: ['できません。', '', 'dekimasen.', 'できません。'], via: ['いたす + かねる', 'humble · cannot'],
          to: ['いたしかねます。', '', 'itashikanemasu.', 'いたしかねます。'], t: 'purple', chips: ['響きはやわらかい', '意味ははっきり'] } },
      { at: ['# 代わりの案を出す', '〜でしたら可能です · …なら、できます', '代わりに〜はいかがでしょうか · 代わりに…はどうか'],
        head: ['代わりの提案', 'かわりのていあん', 'kawari no teian', '代わりの案'],
        say: 'そして一番大切な部分:<b>代わりの案</b>です。7日は無理でも3日なら、あるいは注文の一部を先に。',
        v: 'cards', d: { cols: 2, items: [
          { h: '小さな「はい」', t: 'green', s: ['三日でしたら前倒しが可能です。', '', 'mikka deshitara maedaoshi ga kanō desu.', '3日なら前倒しできます。'] },
          { h: '別の「はい」', t: 'blue', s: ['代わりに、半分を先にお届けするのはいかがでしょうか。', '', 'kawari ni, hanbun o saki ni o-todoke suru no wa ikaga deshō ka.', '代わりに、半分を先にお届けするのはどうでしょう。'] }] } },
      { at: ['- 和らげて、理由を言い、代わりの案を出す'], head: ['断り方の型', 'ことわりかたのかた', 'kotowarikata no kata', '上手な断り方の型'],
        say: 'まとめると、上手なお断りには<b>四つの要素</b>があります。どれも関係を続けるためのものです。',
        v: 'rows', d: { cols: ['要素', '言い方'], ct: ['amber', 'purple'], w: '200px 1fr', rows: [
          ['クッション', ['大変恐縮ですが、', 'taihen kyōshuku desu ga,']],
          ['理由', ['工場の稼働状況により、', 'kōjō no kadō jōkyō ni yori,']],
          ['丁寧なお断り', ['一週間の前倒しはいたしかねます。', 'isshūkan no maedaoshi wa itashikanemasu.']],
          ['代わりの案', ['三日でしたら可能ですが、いかがでしょうか。', 'mikka deshitara kanō desu ga, ikaga deshō ka.']]] } },
      { at: ['〜でしたら可能です · …なら、できます'], head: ['もう一度', 'もういちど', 'mō ichido', 'やり直し'],
        say: '同じ答えを上手に伝えると、佐伯さんは小さな「はい」を受け入れ、取引は続きます。',
        v: 'talk', d: { fresh: 3, lines: [
          [0, ['大変恐縮ですが、工場の稼働状況により、一週間の前倒しはいたしかねます。', '', 'taihen kyōshuku desu ga, kōjō no kadō jōkyō ni yori, isshūkan no maedaoshi wa itashikanemasu.', '大変恐縮ですが、工場の稼働状況により、1週間の前倒しはできかねます。']],
          [0, ['三日でしたら可能ですが、いかがでしょうか。', '', 'mikka deshitara kanō desu ga, ikaga deshō ka.', '3日でしたら前倒しできます。いかがでしょうか。']],
          [1, ['では、三日の前倒しでお願いします。', '', 'dewa, mikka no maedaoshi de onegai shimasu.', 'では、3日の前倒しでお願いします。'], 'hap']] } },
      { at: ['# 断るときははっきりと', '検討いたします は「たぶん」に聞こえることがある', 'かねます = できない、かねません = 〜するおそれがある(逆の意味)'],
        head: ['よくある間違い', 'よくあるまちがい', 'yoku aru machigai', 'よくある間違い'],
        say: 'よくある間違いは二つ:答えがもう「いいえ」なのに曖昧な「検討します」と言うこと、そして逆の意味になる かねません です。',
        v: 'pairs', d: { items: [
          [['(答えはもう「いいえ」) 前向きに検討いたします。', '', 'maemuki ni kentō itashimasu.'], ['大変恐縮ですが、今回は見送らせていただきます。', '', 'taihen kyōshuku desu ga, konkai wa miokurasete itadakimasu.'], 'お断りなら、やわらかく、でも<b>はっきり</b>と。曖昧な 検討 はお客様を待たせてしまいます。'],
          [['対応いたしかねません。', '', 'taiō itashikanemasen.'], ['対応いたしかねます。', '', 'taiō itashikanemasu.'], '<b>かねます</b> = できない。かねません は「〜するおそれがある」で、逆の意味です。']] } },
      { at: ['- クッション、理由、丁寧なお断り、代わりの案'], head: ['やってみよう', '', 'yatte miyō', 'やってみよう'], wait: 5400,
        say: 'やってみよう:丁寧なお断りを完成させましょう。',
        v: 'gap', d: { items: [
          ['大変', '恐縮', 'ですが、今回は見送らせていただきます。', 'たいへん＿＿ですが、こんかいはみおくらせていただきます。', 'taihen ___ desu ga, konkai wa miokurasete itadakimasu.', '大変恐縮ですが、今回は見送ります。'],
          ['前倒しはいたし', 'かねます', '。', 'まえだおしはいたし＿＿。', 'maedaoshi wa itashi___.', '前倒しはできかねます。'],
          ['三日', 'でしたら', '可能です。', 'みっか＿＿かのうです。', 'mikka ___ kanō desu.', '3日なら可能です。']] } }
    ]
  }));

  /* ======================= 3. Double keigo and manual keigo ======================= */
  S.push(lesson({
    level: 'adv', key: 'a3', id: 'kdd-double-keigo', title: '二重敬語とマニュアル敬語', pillar: '正確さ', file: 'double-keigo.md',
    tag: '敬語は多いほど丁寧なわけではありません。<b>二重敬語</b>、堅苦しい<b>接客マニュアル</b>の言い回し、向ける相手を間違えた敬意を見抜きましょう。',
    moral: '敬意は一つ、正しい相手に向ける',
    code: [
      '# 二重敬語',
      '一つの動詞に敬意が二重:避ける',
      'おっしゃられる → おっしゃる',
      'ご覧になられる → ご覧になる',
      '慣用として定着: お伺いする, お召し上がりになる',
      '',
      '# マニュアル敬語 · 接客の決まり文句',
      'よろしかったでしょうか → よろしいでしょうか',
      'こちらのほうお持ちしました → こちらをお持ちしました',
      '1,000円からお預かりします → 1,000円お預かりします',
      '',
      '# 敬意の向きの間違い',
      '謙譲語は自分側だけに使う',
      'お客様がお待ちしております → お待ちになっています',
      'ご利用できます → ご利用になれます / ご利用いただけます',
      '',
      '# 三つのチェック',
      '- 誰の動作か?',
      '- 敬意は一つだけか?',
      '- 余計な言葉(から、ほう、よろしかった)はないか?',
      '',
      '# まとめ',
      '- 敬意は一つ、正しい相手に'
    ],
    steps: [
      { at: ['# 二重敬語', '一つの動詞に敬意が二重:避ける', 'おっしゃられる → おっしゃる'], head: ['二重敬語', 'にじゅうけいご', 'nijū keigo', '二重敬語'],
        say: '<b>おっしゃる</b> はすでに尊敬語です。尊敬の <b>られる</b> を足すと二重になり、二重敬語になります。',
        v: 'flow', d: { from: ['おっしゃる', '', 'ossharu', '言う(尊敬語)'], fh: 'すでに尊敬語', via: ['+ (ら)れる', 'a second layer'],
          to: ['おっしゃられる', '', 'osshareru', '✗ 二重敬語'], th: '敬意が二重', t: 'red', chips: ['敬意は一つで十分', 'やりすぎに聞こえる'] } },
      { at: ['おっしゃられる → おっしゃる', 'ご覧になられる → ご覧になる'], head: ['一つに減らす', 'ひとつにへらす', 'hitotsu ni herasu', '一つに戻す'],
        say: '直し方はいつも同じ:二つ目を取り、尊敬の形を<b>一つ</b>だけ残します。',
        v: 'rows', d: { cols: ['✗ 二重', '✓ 一つ', '意味'], ct: ['red', 'green', 'gray'], w: '1fr 1fr 170px', rows: [
          [['おっしゃられました', 'osshararemashita'], ['おっしゃいました', 'osshaimashita'], '言った'],
          [['ご覧になられましたか', 'goran ni nararemashita ka'], ['ご覧になりましたか', 'goran ni narimashita ka'], '見たか?'],
          [['お帰りになられました', 'o-kaeri ni nararemashita'], ['お帰りになりました', 'o-kaeri ni narimashita'], '帰った']] } },
      { at: ['慣用として定着: お伺いする, お召し上がりになる'], head: ['慣用として定着', 'かんようとしてていちゃく', 'kan’yō to shite teichaku', '慣用として定着'],
        say: '一部の二重の形はとても広く使われ、<b>慣用として定着</b>しています。2007年の「敬語の指針」がこれらを挙げています。',
        v: 'cards', d: { cols: 2, items: [
          { h: 'お + 伺う + する', t: 'green', s: ['明日、御社にお伺いします。', '', 'ashita, onsha ni o-ukagai shimasu.', '明日、御社にうかがいます。'] },
          { h: 'お + 召し上がる + になる', t: 'green', s: ['どうぞお召し上がりください。', '', 'dōzo o-meshiagari kudasai.', 'どうぞ、お召し上がりください。'] }],
          note: '形は二重ですが、使って問題ありません。一つだけの形(伺います、召し上がって)も正しいです。' } },
      { at: ['# マニュアル敬語 · 接客の決まり文句', 'よろしかったでしょうか → よろしいでしょうか', 'こちらのほうお持ちしました → こちらをお持ちしました', '1,000円からお預かりします → 1,000円お預かりします'],
        head: ['マニュアル敬語', 'まにゅあるけいご', 'manyuaru keigo', '接客の決まり文句'],
        say: 'お店やレストランで毎日耳にする言い方です。違和感を持つ人も多いので、仕事ではすっきりした形を使いましょう。',
        v: 'pairs', d: { items: [
          [['ご注文は以上でよろしかったでしょうか。', '', 'go-chūmon wa ijō de yoroshikatta deshō ka.'], ['ご注文は以上でよろしいでしょうか。', '', 'go-chūmon wa ijō de yoroshii deshō ka.'], '注文は<b>今</b>のこと。過去形はいりません。'],
          [['こちらのほうお持ちしました。', '', 'kochira no hō o-mochi shimashita.'], ['こちらをお持ちしました。', '', 'kochira o o-mochi shimashita.'], 'ほう(方向)は、ここでは何も足していません。'],
          [['1,000円からお預かりします。', '', 'sen-en kara o-azukari shimasu.'], ['1,000円お預かりします。', '', 'sen-en o-azukari shimasu.'], 'から は不要です。1,000円を受け取るだけです。']] } },
      { at: ['# 敬意の向きの間違い', '謙譲語は自分側だけに使う', 'お客様がお待ちしております → お待ちになっています'],
        head: ['敬意の向き', 'けいいのむき', 'keii no muki', '敬意の向き'],
        say: '実際によくある間違い:お客様の動作に<b>謙譲語</b>を使うこと。お待ちする は待つ人を下げるので、お客様には使えません。',
        v: 'flow', d: { from: ['お客様がお待ちしております。', '', 'o-kyakusama ga o-machi shite orimasu.', '✗ お客様を下げている'], fh: '謙譲語 · 相手を間違えている',
          via: ['相手の動作 → 尊敬語', '下げずに、上げる'], to: ['お客様がお待ちになっています。', '', 'o-kyakusama ga o-machi ni natte imasu.', 'お客様がお待ちです。'], t: 'green',
          chips: ['お〜する = 自分の動作', 'お〜になる = 相手の動作'] } },
      { at: ['ご利用できます → ご利用になれます / ご利用いただけます'], head: ['ご利用できます？', 'ごりようできます？', 'go-riyō dekimasu?', 'お客様は使える?'],
        say: '<b>ご利用できます</b> は謙譲の ご〜する がもとになっています。お客様には <b>ご利用になれます</b> か <b>ご利用いただけます</b> を使います。',
        v: 'cards', d: { items: [
          { h: '✗ 謙譲がもと', t: 'red', s: ['このカードはご利用できません。', '', 'kono kādo wa go-riyō dekimasen.', 'このカードは使えません。'] },
          { h: '✓ 尊敬語', t: 'green', s: ['このカードはご利用になれません。', '', 'kono kādo wa go-riyō ni naremasen.', 'このカードはお使いになれません。'] },
          { h: '✓ いただく', t: 'green', s: ['このカードはご利用いただけません。', '', 'kono kādo wa go-riyō itadakemasen.', 'このカードはお受けできません。'] }] } },
      { at: ['謙譲語は自分側だけに使う'], head: ['自分側に尊敬語？', 'じぶんがわにそんけいご？', 'jibungawa ni sonkeigo?', '自分側に尊敬語?'],
        say: 'そして逆の間違い:自分側に<b>尊敬語</b>を使うこと、または謙譲語に られる を足して「尊敬」にしてしまうことです。',
        v: 'pairs', d: { items: [
          [['弊社の森がおっしゃっていました。', '', 'heisha no Mori ga osshatte imashita.'], ['弊社の森が申しておりました。', '', 'heisha no Mori ga mōshite orimashita.'], '森は自分側の人なので <b>申す</b> を使い、おっしゃる は使いません。'],
          [['佐伯様が参られました。', '', 'Saeki-sama ga mairaremashita.'], ['佐伯様がいらっしゃいました。', '', 'Saeki-sama ga irasshaimashita.'], '参る は謙譲語です。られる を足しても尊敬語にはなりません。']] } },
      { at: ['# 三つのチェック', '- 誰の動作か?', '- 敬意は一つだけか?', '- 余計な言葉(から、ほう、よろしかった)はないか?'], head: ['三つのチェック', 'みっつのちぇっく', 'mittsu no chekku', '三つのチェック'],
        say: '送る前、話す前に<b>三つのチェック</b>を。このレッスンの敬語の間違いはほぼこれで見つかります。',
        v: 'cards', d: { items: [
          { h: '誰の動作?', num: '1', t: 'purple', big: '誰の動作？', n: '相手 → 尊敬語 · 自分 → 謙譲語' },
          { h: '敬意は一つ?', num: '2', t: 'amber', big: '一つだけ？', n: 'おっしゃる、ご覧になる に られる を重ねない' },
          { h: '余計な言葉?', num: '3', t: 'blue', big: 'から・ほう？', n: 'から、のほう、よろしかった を取る' }] } },
      { at: ['- 敬意は一つ、正しい相手に'], head: ['やってみよう', '', 'yatte miyō', 'やってみよう'], wait: 5400,
        say: 'やってみよう:すっきりした形を書きましょう。',
        v: 'gap', d: { items: [
          ['部長は何と', 'おっしゃいました', 'か。', 'ぶちょうはなんと＿＿か。', 'buchō wa nan to ___ ka.', '部長は何と言いましたか。'],
          ['お客様がロビーでお待ちに', 'なっています', '。', 'おきゃくさまがろびーでおまちに＿＿。', 'o-kyakusama ga robī de o-machi ni ___.', 'お客様がロビーでお待ちです。'],
          ['ご注文は以上で', 'よろしい', 'でしょうか。', 'ごちゅうもんはいじょうで＿＿でしょうか。', 'go-chūmon wa ijō de ___ deshō ka.', 'ご注文は以上でよろしいですか。']] } }
    ]
  }));

  window.LL_MORE = (window.LL_MORE || []).concat(S);

  window.LL_DEEPER = Object.assign(window.LL_DEEPER || {}, {
    'kdd-apology-size': {
      facts: [['申し訳ございません', 'Standard apology for real trouble caused to a client'], ['ご迷惑をおかけし', '“Having caused you trouble”: names the impact'],
        ['確認不足', 'Not checking enough: a common way to own a mistake'], ['お詫び申し上げます', 'Formal written or public apology']],
      pitfalls: ['謝る前に原因を説明する。', '具体的な変更ではなく「気をつけます」と約束する。', 'お客様にお金や時間の損をさせたミスに すみません を使う。'],
      uses: ['請求書やデータの間違い。', '納品の遅れ。', '会議や締め切りに間に合わなかったとき。'],
      interview: [{ q: '仕事の良いお詫びの四つの要素は?', a: 'まず謝る(申し訳ございません)、原因を認める(こちらの確認不足でした)、期限つきで対応を伝える(本日中に再送いたします)、具体的な再発防止策(今後は二名で確認いたします)。' }]
    },
    'kdd-saying-no': {
      facts: [['あいにく', 'Unfortunately: bad timing, nobody’s fault'], ['いたしかねます', 'Humble and firm “we are unable to”'],
        ['見送らせていただきます', '“We will pass this time”: a clear, polite no'], ['〜でしたら可能です', 'Offers a smaller yes']],
      pitfalls: ['クッション言葉も理由もない、そっけない できません。', '答えがもう「いいえ」なのに 前向きに検討いたします と言う。', '逆の意味になる いたしかねません と書く。'],
      uses: ['納期や価格の依頼。', '取引先からの提案を断る。', '誘いを丁寧に断る(せっかくですが)。'],
      interview: [{ q: 'お客様に、応じられない10%の値引きを頼まれました。どう答えますか?', a: 'クッション、理由、丁寧なお断り、代わりの案:大変恐縮ですが、原価の状況により、10%のお値引きはいたしかねます。数量を増やしていただけましたら、5%でしたら可能ですが、いかがでしょうか。' }]
    },
    'kdd-double-keigo': {
      facts: [['二重敬語', '一つの語に敬意が二重。例:おっしゃられる'], ['敬語の指針 (2007)', '政府の敬語のガイドライン。お伺いする など、慣用として定着した一部の二重の形を認めている'],
        ['マニュアル敬語', 'よろしかったでしょうか などの接客の決まり文句'], ['ご利用になれます', 'ご利用できます ではなく、正しい「使えます」']],
      pitfalls: ['すでに尊敬語の動詞に られる を足す。', 'お客様の動作に謙譲の お〜する を使う。', 'Using sonkeigo for your own colleague in front of a client.'],
      uses: ['お客様へのメールやウェブサイトの文章をチェックする。', '新人に電話の応対例を教える。', 'お知らせや掲示を見直す(ご利用いただけます)。'],
      interview: [{ q: 'お客様がお待ちしております の何が間違い?', a: 'お待ちする は謙譲語なので、お客様を下げてしまいます。相手の動作には尊敬語を:お客様がお待ちになっています(または お待ちです)。' }]
    }
  });
})();
