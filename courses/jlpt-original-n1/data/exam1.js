/* Mock Exam 1: the full official N1 format (言語知識・読解 110 min + 聴解 55 min) with all-new questions.
   `domain` is the domain number of each question. All texts and dialogues are original. */
window.COURSE_DATA = window.COURSE_DATA || {};
window.COURSE_DATA.exams = window.COURSE_DATA.exams || [];
window.COURSE_DATA.exams.push({
  "id": "exam1",
  "title": "Mock Exam 1 (full official format)",
  "durationMinutes": 165,
  "description": "60 questions in the order of the real N1: vocabulary (12), grammar (12), reading (18) and listening (18), all in Japanese. 165 minutes = 110 for language knowledge and reading + 55 for listening.",
  "questions": [
    {
      "id": "e1-q01",
      "domain": 1,
      "skill": "1.1.3",
      "type": "single",
      "difficulty": "medium",
      "question": "＿＿＿の言葉の読み方として最もよいものはどれですか。\nその記事は、事実を大きく＿歪曲＿して伝えている。",
      "options": [
        "わいきょく",
        "ふきょく",
        "わいごく",
        "ひきょく"
      ],
      "answer": [
        0
      ],
      "explanation": "歪曲 is わいきょく (distortion): 歪 = ワイ, 曲 = キョク. わいごく wrongly voices キョク; ふきょく and ひきょく confuse 歪 with other kanji."
    },
    {
      "id": "e1-q02",
      "domain": 1,
      "skill": "1.1.1",
      "type": "single",
      "difficulty": "easy",
      "question": "＿＿＿の言葉の読み方として最もよいものはどれですか。\n景気は回復しつつあるが、中小企業の経営は＿依然＿として厳しい。",
      "options": [
        "いねん",
        "いせん",
        "えぜん",
        "いぜん"
      ],
      "answer": [
        3
      ],
      "explanation": "依然 is いぜん (still, as before). 然 reads ゼン here as in 自然 (しぜん); ねん is the reading in 天然 (てんねん), which is the trap."
    },
    {
      "id": "e1-q03",
      "domain": 1,
      "skill": "1.1.3",
      "type": "single",
      "difficulty": "medium",
      "question": "＿＿＿の言葉の読み方として最もよいものはどれですか。\n大雨で川があふれ、駅周辺の住宅が＿浸水＿した。",
      "options": [
        "ちんすい",
        "しんみず",
        "せんすい",
        "しんすい"
      ],
      "answer": [
        3
      ],
      "explanation": "浸水 is しんすい (flooding): 浸 = シン (浸透), 水 = スイ. せんすい is 潜水 (diving), a sound-alike distractor."
    },
    {
      "id": "e1-q04",
      "domain": 1,
      "skill": "1.2.1",
      "type": "single",
      "difficulty": "medium",
      "question": "（　　）に入れるのに最もよいものはどれですか。\n彼女は周囲の反対にも（　　）、自分の意見を最後まで貫いた。",
      "options": [
        "怠らず",
        "惜しまず",
        "欠かさず",
        "屈せず"
      ],
      "answer": [
        3
      ],
      "explanation": "反対に屈せず = without giving in to opposition; 屈する takes に. 努力を惜しまず and 練習を欠かさず need を and a different noun."
    },
    {
      "id": "e1-q05",
      "domain": 1,
      "skill": "1.2.1",
      "type": "single",
      "difficulty": "hard",
      "question": "（　　）に入れるのに最もよいものはどれですか。\n両社の話し合いは（　　）に終わり、合意には至らなかった。",
      "options": [
        "物別れ",
        "仲違い",
        "行き違い",
        "食い違い"
      ],
      "answer": [
        0
      ],
      "explanation": "物別れに終わる = talks end without agreement: a fixed phrase. 仲違い is a quarrel between friends, 行き違い a crossed message, and 食い違い a discrepancy; none collocates with 〜に終わる here."
    },
    {
      "id": "e1-q06",
      "domain": 1,
      "skill": "1.2.3",
      "type": "single",
      "difficulty": "medium",
      "question": "（　　）に入れるのに最もよいものはどれですか。\nこの地域では、江戸時代から続く祭りが今も（　　）と受け継がれている。",
      "options": [
        "淡々",
        "延々",
        "着々",
        "脈々"
      ],
      "answer": [
        3
      ],
      "explanation": "脈々と受け継がれる = handed down unbroken through generations. 着々と describes steady progress on a task, 延々と something tediously long, 淡々と a calm manner."
    },
    {
      "id": "e1-q07",
      "domain": 1,
      "skill": "1.3.1",
      "type": "single",
      "difficulty": "medium",
      "question": "＿＿＿の言葉に意味が最も近いものはどれですか。\n資金不足のため、その計画は＿頓挫＿した。",
      "options": [
        "予定より早く終わった",
        "大きく変更された",
        "ようやく始まった",
        "途中でだめになった"
      ],
      "answer": [
        3
      ],
      "explanation": "頓挫する = to collapse midway, to stall. 大きく変更された is tempting but the plan did not continue in another form."
    },
    {
      "id": "e1-q08",
      "domain": 1,
      "skill": "1.3.1",
      "type": "single",
      "difficulty": "medium",
      "question": "＿＿＿の言葉に意味が最も近いものはどれですか。\n彼の説明は、どうも＿つじつまが合わない＿。",
      "options": [
        "話の筋が通らない",
        "声が聞き取りにくい",
        "時間が足りない",
        "相手に失礼だ"
      ],
      "answer": [
        0
      ],
      "explanation": "つじつまが合わない = the story is inconsistent, does not hang together: 筋が通らない. The other options are about sound, time or manners."
    },
    {
      "id": "e1-q09",
      "domain": 1,
      "skill": "1.3.1",
      "type": "single",
      "difficulty": "easy",
      "question": "＿＿＿の言葉に意味が最も近いものはどれですか。\n会議の前に、配られた資料に＿ざっと＿目を通した。",
      "options": [
        "丁寧に",
        "急に",
        "何度も",
        "大まかに"
      ],
      "answer": [
        3
      ],
      "explanation": "ざっと = roughly, quickly without detail: 大まかに. 丁寧に is the opposite."
    },
    {
      "id": "e1-q10",
      "domain": 1,
      "skill": "1.3.2",
      "type": "single",
      "difficulty": "medium",
      "question": "次の言葉の使い方として最もよいものはどれですか。\n「重宝」",
      "options": [
        "この小型の辞書は持ち運びやすく、出張のときに重宝している。",
        "彼は入社三年で、会社の重宝な役職についた。",
        "割れやすいので、この箱は重宝に扱ってください。",
        "祖父の形見の時計は、我が家の重宝な思い出だ。"
      ],
      "answer": [
        0
      ],
      "explanation": "重宝する = to find something handy and use it often. An important post is 重要な役職, handling with care is 丁重に／慎重に, and a precious memory is 大切な思い出."
    },
    {
      "id": "e1-q11",
      "domain": 1,
      "skill": "1.3.2",
      "type": "single",
      "difficulty": "hard",
      "question": "次の言葉の使い方として最もよいものはどれですか。\n「手分け」",
      "options": [
        "母は料理の手分けがよく、何でもすぐに作ってしまう。",
        "この作品には、職人の細かい手分けが見られる。",
        "子どもの手分けを引いて、横断歩道を渡った。",
        "引っ越しの荷造りを、家族四人で手分けして済ませた。"
      ],
      "answer": [
        3
      ],
      "explanation": "手分けする = to divide a job among people. Skill in cooking is 手際 (てぎわ), leading by the hand is 手を引く, and fine craftsmanship is 手仕事／細工."
    },
    {
      "id": "e1-q12",
      "domain": 1,
      "skill": "1.2.2",
      "type": "single",
      "difficulty": "medium",
      "question": "次の言葉の使い方として最もよいものはどれですか。\n「目処」",
      "options": [
        "目処を細めて、遠くの看板の文字を読んだ。",
        "旅行の目処に、京都の地図を買った。",
        "彼は人を見る目処があるので、採用を任されている。",
        "人員が増えたことで、完成の目処がようやく立った。"
      ],
      "answer": [
        3
      ],
      "explanation": "目処が立つ = a prospect becomes clear. 目を細める is about eyes, 旅行の目的 / 記念 fits the second, and 人を見る目がある is the idiom for judging people."
    },
    {
      "id": "e1-q13",
      "domain": 2,
      "skill": "2.1.1",
      "type": "single",
      "difficulty": "easy",
      "question": "次の文の（　　）に入れるのに最もよいものはどれですか。\nセール初日、店の扉が開く（　　）、客が一斉に売り場へ駆け込んだ。",
      "options": [
        "や否や",
        "を限りに",
        "にして",
        "とあれば"
      ],
      "answer": [
        0
      ],
      "explanation": "V-dict + や否や = no sooner … than, describing an immediate fact. を限りに and にして follow nouns, and とあれば is a condition."
    },
    {
      "id": "e1-q14",
      "domain": 2,
      "skill": "2.1.2",
      "type": "single",
      "difficulty": "medium",
      "question": "次の文の（　　）に入れるのに最もよいものはどれですか。\n長年信頼してきた取引先の不正を知り、怒りを（　　）。",
      "options": [
        "余儀なくされた",
        "堪えなかった",
        "及ばなかった",
        "禁じ得なかった"
      ],
      "answer": [
        3
      ],
      "explanation": "怒りを禁じ得ない = cannot help feeling anger. 余儀なくされる takes a noun of change (中止), and 〜に堪えない / 〜に及ばない take に, not を."
    },
    {
      "id": "e1-q15",
      "domain": 2,
      "skill": "2.1.3",
      "type": "single",
      "difficulty": "medium",
      "question": "次の文の（　　）に入れるのに最もよいものはどれですか。\nたとえ親友（　　）、他人の手紙を勝手に読んでいいはずがない。",
      "options": [
        "ならでは",
        "ずくめ",
        "たりとも",
        "といえども"
      ],
      "answer": [
        3
      ],
      "explanation": "たとえ N といえども = even if (someone is) N. たりとも needs a minimum unit (一人たりとも); ならでは and ずくめ have unrelated meanings."
    },
    {
      "id": "e1-q16",
      "domain": 2,
      "skill": "2.2.1",
      "type": "single",
      "difficulty": "medium",
      "question": "次の文の（　　）に入れるのに最もよいものはどれですか。\n彼は責任感が強いのはいいが、何でも一人で抱え込む（　　）。",
      "options": [
        "きらいがある",
        "にかたくない",
        "までもない",
        "に足る"
      ],
      "answer": [
        0
      ],
      "explanation": "V-dict + きらいがある = has an (undesirable) tendency, matching いいが (it's good, but…). にかたくない goes with 想像/察する, までもない means no need, and に足る means worthy of."
    },
    {
      "id": "e1-q17",
      "domain": 2,
      "skill": "2.2.2",
      "type": "single",
      "difficulty": "medium",
      "question": "次の文の（　　）に入れるのに最もよいものはどれですか。\n全額とは言わ（　　）、せめて半分は今月中に返してほしい。",
      "options": [
        "ずにはおかないが",
        "ないではすまないが",
        "んばかりに",
        "ないまでも"
      ],
      "answer": [
        3
      ],
      "explanation": "〜とは言わないまでも = even if not (the whole amount), at least …; せめて confirms a lower expected level. The other forms express inevitability or appearance."
    },
    {
      "id": "e1-q18",
      "domain": 2,
      "skill": "2.3.2",
      "type": "single",
      "difficulty": "medium",
      "question": "次の文の（　　）に入れるのに最もよいものはどれですか。\n今回の受賞は、チーム全員が三年間積み重ねてきた努力の結果（　　）。",
      "options": [
        "にほかならない",
        "にすぎない",
        "にかたくない",
        "を禁じ得ない"
      ],
      "answer": [
        0
      ],
      "explanation": "〜にほかならない = is nothing other than: a firm, positive assertion. にすぎない (merely) belittles the result, which clashes with praising three years of effort."
    },
    {
      "id": "e1-q19",
      "domain": 2,
      "skill": "2.3.1",
      "type": "single",
      "difficulty": "medium",
      "question": "次の文の　★　に入る最もよいものはどれですか。\nどんなに忙しかろう　＿＿　＿＿　★　＿＿　欠かさない。",
      "options": [
        "毎朝の",
        "が",
        "彼は",
        "散歩を"
      ],
      "answer": [
        0
      ],
      "explanation": "Order: が + 彼は + 毎朝の + 散歩を + 欠かさない. 忙しかろうが (no matter how busy) needs が right after it; 毎朝の modifies 散歩. The third blank (★) is 毎朝の."
    },
    {
      "id": "e1-q20",
      "domain": 2,
      "skill": "2.3.1",
      "type": "single",
      "difficulty": "hard",
      "question": "次の文の　★　に入る最もよいものはどれですか。\n彼の　＿＿　＿＿　★　＿＿　、会場の誰もが息をのんだ。",
      "options": [
        "迫力に",
        "演奏の",
        "あふれ",
        "んばかりの"
      ],
      "answer": [
        3
      ],
      "explanation": "Order: 演奏の + あふれ + んばかりの + 迫力に. あふれ (ない-stem of あふれる) + んばかりの (as if overflowing) modifies 迫力. The third blank (★) is んばかりの."
    },
    {
      "id": "e1-q21",
      "domain": 2,
      "skill": "2.3.1",
      "type": "single",
      "difficulty": "hard",
      "question": "次の文の　★　に入る最もよいものはどれですか。\n一度引き受けた　＿＿　＿＿　★　＿＿　最後までやり遂げるつもりだ。",
      "options": [
        "たとえ",
        "以上は",
        "何があろうと",
        "途中で投げ出さず"
      ],
      "answer": [
        2
      ],
      "explanation": "Order: 以上は + たとえ + 何があろうと + 途中で投げ出さず + 最後までやり遂げる. 引き受けた以上は (since I took it on) attaches directly; たとえ goes with 〜ようと. ★ = 何があろうと."
    },
    {
      "id": "e1-q22",
      "domain": 2,
      "skill": "2.3.2",
      "type": "single",
      "difficulty": "medium",
      "passage": "最近、手紙を書く人はめっきり減った。メールなら一瞬で届き、書き直しも簡単だ。（ 1 ）、手書きの手紙には、メールにはない力がある。字の形や筆圧には、書いた人のその時の気持ちが表れる。急いで書いたのか、何度も迷いながら書いたのか、受け取った人には（ 2 ）伝わるものだ。\n\n便利さを求めることが悪いわけではない。だが、相手に何を伝えたいのかを考えれば、時には手間をかけることも（ 3 ）。",
      "question": "（ 1 ）に入る最もよいものはどれですか。",
      "options": [
        "とはいえ",
        "それゆえ",
        "すなわち",
        "ましてや"
      ],
      "answer": [
        0
      ],
      "explanation": "The text first grants the merits of email, then turns to the strength of handwritten letters: a concession, so とはいえ. それゆえ (therefore) and すなわち (namely) continue the same direction."
    },
    {
      "id": "e1-q23",
      "domain": 2,
      "skill": "2.3.2",
      "type": "single",
      "difficulty": "medium",
      "passage": "最近、手紙を書く人はめっきり減った。メールなら一瞬で届き、書き直しも簡単だ。（ 1 ）、手書きの手紙には、メールにはない力がある。字の形や筆圧には、書いた人のその時の気持ちが表れる。急いで書いたのか、何度も迷いながら書いたのか、受け取った人には（ 2 ）伝わるものだ。\n\n便利さを求めることが悪いわけではない。だが、相手に何を伝えたいのかを考えれば、時には手間をかけることも（ 3 ）。",
      "question": "（ 2 ）に入る最もよいものはどれですか。",
      "options": [
        "かえって",
        "おのずと",
        "あえて",
        "一向に"
      ],
      "answer": [
        1
      ],
      "explanation": "おのずと伝わる = comes across naturally, without being said. 一向に needs a negative, あえて means deliberately, and かえって means 'on the contrary'."
    },
    {
      "id": "e1-q24",
      "domain": 2,
      "skill": "2.3.2",
      "type": "single",
      "difficulty": "hard",
      "passage": "最近、手紙を書く人はめっきり減った。メールなら一瞬で届き、書き直しも簡単だ。（ 1 ）、手書きの手紙には、メールにはない力がある。字の形や筆圧には、書いた人のその時の気持ちが表れる。急いで書いたのか、何度も迷いながら書いたのか、受け取った人には（ 2 ）伝わるものだ。\n\n便利さを求めることが悪いわけではない。だが、相手に何を伝えたいのかを考えれば、時には手間をかけることも（ 3 ）。",
      "question": "（ 3 ）に入る最もよいものはどれですか。",
      "options": [
        "必要だというわけだ",
        "必要にすぎない",
        "必要でならない",
        "必要なのではないだろうか"
      ],
      "answer": [
        3
      ],
      "explanation": "The writer has just said convenience is not bad, so a soft proposal fits: 必要なのではないだろうか. 〜にすぎない and 〜でならない are ungrammatical or wrong in meaning here, and 〜というわけだ presents a logical consequence that the text has not built."
    },
    {
      "id": "e1-q25",
      "domain": 3,
      "skill": "3.1.1",
      "type": "single",
      "difficulty": "easy",
      "passage": "関係者各位\n\n来週十八日に予定しておりました新サービスの説明会につきまして、会場の設備点検が入ったため、開催場所を本社三階の大会議室から、オンラインに変更いたします。開始時刻に変更はございません。参加用のURLは前日までにメールでお送りします。なお、当日の資料は事前にお配りしませんので、ご了承ください。\n\nさくらシステムズ　広報担当",
      "question": "このメールで最も伝えたいことは何か。",
      "options": [
        "説明会の開始時刻が変わること",
        "説明会の資料を事前に読んでおいてほしいこと",
        "説明会が来週に延期されること",
        "説明会の開催方法が変わること"
      ],
      "answer": [
        3
      ],
      "explanation": "The key information is that the venue changes from the meeting room to online. The time is unchanged, materials will not be sent in advance, and the date (the 18th) is not postponed."
    },
    {
      "id": "e1-q26",
      "domain": 3,
      "skill": "3.1.1",
      "type": "single",
      "difficulty": "medium",
      "passage": "私たちは、待つことが苦手になった。注文した品物は翌日に届き、調べ物の答えは数秒で出る。待ち時間は、今や減らすべき無駄の代表である。しかし、待つ時間には、相手の事情を想像したり、自分の気持ちを整えたりする働きもあったはずだ。すぐに手に入ることが当たり前になるにつれ、私たちは他人に対しても気短になってはいないだろうか。",
      "question": "筆者の考えに合うものはどれか。",
      "options": [
        "待ち時間は無駄なので、もっと減らすべきだ。",
        "待つことには、人への想像力を育てる面もあった。",
        "品物が早く届くことは、他人への迷惑になる。",
        "調べ物は時間をかけて行うべきだ。"
      ],
      "answer": [
        1
      ],
      "explanation": "After しかし, the writer says waiting had the function of imagining others' circumstances and calming oneself, and worries we are becoming impatient with people. Option 1 is the common view the writer questions."
    },
    {
      "id": "e1-q27",
      "domain": 3,
      "skill": "3.3.1",
      "type": "single",
      "difficulty": "medium",
      "passage": "【中央図書館からのお知らせ】\n\n館内の空調工事のため、11月1日から11月30日まで、2階の閲覧室を閉鎖します。期間中も1階での本の貸し出し・返却はご利用いただけます。また、予約した本の受け取りは、1階カウンターのほか、駅前分館でも可能です。なお、工事期間中は開館時間を午後6時までに短縮いたします（通常は午後8時まで）。",
      "question": "このお知らせの内容に合うものはどれか。",
      "options": [
        "11月中は図書館で本を借りることができない。",
        "11月中は午後8時まで本を返すことができる。",
        "予約した本は駅前分館でも受け取ることができる。",
        "工事期間中は1階の閲覧室も使えない。"
      ],
      "answer": [
        2
      ],
      "explanation": "The notice says reserved books can be picked up at the station branch too. Lending continues on the first floor, opening hours are cut to 6 pm, and only the second-floor reading room is closed."
    },
    {
      "id": "e1-q28",
      "domain": 3,
      "skill": "3.1.3",
      "type": "single",
      "difficulty": "hard",
      "passage": "子どもをほめて育てるのがよいと言われる。確かに、ほめられれば子どもは自信を持つ。ただ、何をしても「すごいね」と言われ続けると、子どもはやがて、ほめ言葉をあまり信じなくなる。大切なのは、ほめる回数ではなく、何がどうよかったのかを具体的に伝えることだろう。",
      "question": "筆者は、子どもをほめることについてどう考えているか。",
      "options": [
        "ほめると子どもが自信をなくすので、ほめないほうがよい。",
        "できるだけ多くほめることが、子どもの自信につながる。",
        "ほめる時は、よかった点を具体的に伝えることが大切だ。",
        "子どもはほめ言葉をまったく信じていない。"
      ],
      "answer": [
        2
      ],
      "explanation": "The writer concedes praise builds confidence, then says the key is not how often but telling specifically what was good. Option 1 reverses the concession; option 4 changes あまり信じなくなる (come to believe it less) into まったく信じていない."
    },
    {
      "id": "e1-q29",
      "domain": 3,
      "skill": "3.1.2",
      "type": "single",
      "difficulty": "medium",
      "passage": "東京で働き始めて三年になるが、電話で故郷の母と話すと、自分の言葉が急に変わるのが分かる。会社では標準語で話しているつもりでも、母の声を聞いた途端、子どものころの言い方が口から出てくるのだ。\n\n以前は、方言を話すのが少し恥ずかしかった。上京したばかりのころ、同僚に言葉をからかわれたことがあるからだ。①それ以来、私は人前で方言を使わないように気をつけてきた。\n\nところが最近、取引先の人が会話の中で自分の故郷の言葉を交ぜて話すのを聞いて、考えが変わった。その人の話には、不思議な温かさがあり、場の空気がやわらいだ。言葉は単に情報を伝える道具ではなく、話す人がどこで誰と生きてきたかを映すものなのだと気づかされた。",
      "question": "①「それ以来」とあるが、何以来か。",
      "options": [
        "東京で働き始めて以来",
        "母と電話で話して以来",
        "同僚に言葉をからかわれて以来",
        "取引先の人の話を聞いて以来"
      ],
      "answer": [
        2
      ],
      "explanation": "それ refers to the sentence just before: being teased by colleagues about her way of speaking. The client episode comes later and is what changed her mind."
    },
    {
      "id": "e1-q30",
      "domain": 3,
      "skill": "3.1.2",
      "type": "single",
      "difficulty": "hard",
      "passage": "東京で働き始めて三年になるが、電話で故郷の母と話すと、自分の言葉が急に変わるのが分かる。会社では標準語で話しているつもりでも、母の声を聞いた途端、子どものころの言い方が口から出てくるのだ。\n\n以前は、方言を話すのが少し恥ずかしかった。上京したばかりのころ、同僚に言葉をからかわれたことがあるからだ。①それ以来、私は人前で方言を使わないように気をつけてきた。\n\nところが最近、取引先の人が会話の中で自分の故郷の言葉を交ぜて話すのを聞いて、考えが変わった。その人の話には、不思議な温かさがあり、場の空気がやわらいだ。言葉は単に情報を伝える道具ではなく、話す人がどこで誰と生きてきたかを映すものなのだと気づかされた。",
      "question": "筆者は方言についてどのように考えるようになったか。",
      "options": [
        "仕事の場では使わないほうがよい。",
        "情報を正確に伝えるのに役立つ。",
        "その人の生きてきた背景を表すものだ。",
        "からかわれないように練習すべきだ。"
      ],
      "answer": [
        2
      ],
      "explanation": "The last sentence: language reflects where and with whom the speaker has lived. Option 1 was the writer's old attitude, and option 2 contradicts 単に情報を伝える道具ではなく."
    },
    {
      "id": "e1-q31",
      "domain": 3,
      "skill": "3.1.2",
      "type": "single",
      "difficulty": "medium",
      "passage": "機械翻訳の精度は、ここ数年で見違えるほど上がった。海外の取引先とのメールも、翻訳ツールを使えば大きな誤解なくやり取りができる。外国語を学ぶ必要はもうない、と考える人がいても不思議ではない。\n\nだが、先日こんなことがあった。取引先に送った謝罪のメールが、翻訳の結果、ひどく事務的な文面になっていたのだ。内容は正しかったが、申し訳ないという気持ちはまったく伝わっていなかった。相手から届いた返事は、①丁寧だが冷ややかなものだった。\n\n言葉の意味を置き換えることと、気持ちを届けることは同じではない。翻訳ツールを使うにしても、相手の言語や文化を少しでも知っていれば、どこを手直しすべきかが分かる。学ぶことの意味は、むしろ増しているのかもしれない。",
      "question": "①「丁寧だが冷ややかなもの」だったのはなぜか。",
      "options": [
        "謝罪の内容が間違っていたから",
        "翻訳の結果、謝る気持ちが伝わらなかったから",
        "返事を書くのに翻訳ツールを使わなかったから",
        "相手が外国語を学んでいなかったから"
      ],
      "answer": [
        1
      ],
      "explanation": "The text says the content was correct, but the translated apology sounded businesslike and the feeling of being sorry was not conveyed. Option 1 contradicts 内容は正しかった."
    },
    {
      "id": "e1-q32",
      "domain": 3,
      "skill": "3.1.2",
      "type": "single",
      "difficulty": "hard",
      "passage": "機械翻訳の精度は、ここ数年で見違えるほど上がった。海外の取引先とのメールも、翻訳ツールを使えば大きな誤解なくやり取りができる。外国語を学ぶ必要はもうない、と考える人がいても不思議ではない。\n\nだが、先日こんなことがあった。取引先に送った謝罪のメールが、翻訳の結果、ひどく事務的な文面になっていたのだ。内容は正しかったが、申し訳ないという気持ちはまったく伝わっていなかった。相手から届いた返事は、①丁寧だが冷ややかなものだった。\n\n言葉の意味を置き換えることと、気持ちを届けることは同じではない。翻訳ツールを使うにしても、相手の言語や文化を少しでも知っていれば、どこを手直しすべきかが分かる。学ぶことの意味は、むしろ増しているのかもしれない。",
      "question": "筆者の考えに合うものはどれか。",
      "options": [
        "翻訳ツールの精度が上がったので、外国語を学ぶ必要はない。",
        "翻訳ツールは誤解を生むので、使うべきではない。",
        "翻訳ツールがあっても、外国語を学ぶ意味はある。",
        "謝罪のメールは必ず母語で書くべきだ。"
      ],
      "answer": [
        2
      ],
      "explanation": "The writer concludes that knowing the other language helps fix translations, so learning may matter even more. Option 1 is the view the writer argues against; option 2 is too strong, since the writer accepts using the tools (使うにしても)."
    },
    {
      "id": "e1-q33",
      "domain": 3,
      "skill": "3.2.1",
      "type": "single",
      "difficulty": "medium",
      "passage": "私の住む町では、五年前から「ちょっと助け隊」という活動が続いている。電球の交換、重い荷物の運搬、庭の草取りなど、一人暮らしの高齢者が困っている小さな用事を、近所の住民が手伝う仕組みだ。料金は一回三百円。安いが、無料ではない。\n\n始めた当初、無料にすべきだという意見も多かった。困っている人を助けるのにお金を取るのは冷たい、というのである。だが、中心になった元教師の女性は譲らなかった。無料だと、頼む側が遠慮してしまう。「申し訳ない」と思えば、人は本当に困るまで助けを求めない。わずかでも代金を払えば、頼む側と手伝う側は対等になれる、というのが彼女の考えだった。\n\n実際、活動が始まると、依頼は予想を大きく上回った。三百円という金額が、頼むことへのためらいを小さくしたのだろう。手伝う側にも、思わぬ変化があった。定年後、家にこもりがちだった男性たちが、「腕を貸してほしい」と頼まれることで、町に自分の居場所を見つけたのである。\n\n助け合いというと、助ける側と助けられる側がはっきり分かれているように思われがちだ。しかし、この町の活動が示しているのは、頼ることと頼られることが、実は一つの循環の中にあるということではないだろうか。",
      "question": "活動の中心になった女性が、料金を取ることにこだわったのはなぜか。",
      "options": [
        "活動を続けるための費用が必要だったから",
        "頼む人が遠慮せずに助けを求められるようにするため",
        "手伝う人にお礼を払う必要があったから",
        "無料の活動は町の規則で禁止されていたから"
      ],
      "answer": [
        1
      ],
      "explanation": "She believed that if it were free, people would hold back (遠慮) and not ask until desperate; paying a little makes both sides equal. Funding and pay for helpers are not mentioned as her reasons."
    },
    {
      "id": "e1-q34",
      "domain": 3,
      "skill": "3.2.1",
      "type": "single",
      "difficulty": "medium",
      "passage": "私の住む町では、五年前から「ちょっと助け隊」という活動が続いている。電球の交換、重い荷物の運搬、庭の草取りなど、一人暮らしの高齢者が困っている小さな用事を、近所の住民が手伝う仕組みだ。料金は一回三百円。安いが、無料ではない。\n\n始めた当初、無料にすべきだという意見も多かった。困っている人を助けるのにお金を取るのは冷たい、というのである。だが、中心になった元教師の女性は譲らなかった。無料だと、頼む側が遠慮してしまう。「申し訳ない」と思えば、人は本当に困るまで助けを求めない。わずかでも代金を払えば、頼む側と手伝う側は対等になれる、というのが彼女の考えだった。\n\n実際、活動が始まると、依頼は予想を大きく上回った。三百円という金額が、頼むことへのためらいを小さくしたのだろう。手伝う側にも、思わぬ変化があった。定年後、家にこもりがちだった男性たちが、「腕を貸してほしい」と頼まれることで、町に自分の居場所を見つけたのである。\n\n助け合いというと、助ける側と助けられる側がはっきり分かれているように思われがちだ。しかし、この町の活動が示しているのは、頼ることと頼られることが、実は一つの循環の中にあるということではないだろうか。",
      "question": "手伝う側に起きた「思わぬ変化」とはどのようなことか。",
      "options": [
        "料金を受け取ることで、収入が増えたこと",
        "高齢者に頼まれることで、町に居場所ができたこと",
        "活動が忙しくなり、家にいる時間がなくなったこと",
        "元教師の女性から、新しい技術を教わったこと"
      ],
      "answer": [
        1
      ],
      "explanation": "Retired men who tended to stay home found their place in the town by being asked for help. The 300 yen is described as lowering hesitation, not as income."
    },
    {
      "id": "e1-q35",
      "domain": 3,
      "skill": "3.2.1",
      "type": "single",
      "difficulty": "hard",
      "passage": "私の住む町では、五年前から「ちょっと助け隊」という活動が続いている。電球の交換、重い荷物の運搬、庭の草取りなど、一人暮らしの高齢者が困っている小さな用事を、近所の住民が手伝う仕組みだ。料金は一回三百円。安いが、無料ではない。\n\n始めた当初、無料にすべきだという意見も多かった。困っている人を助けるのにお金を取るのは冷たい、というのである。だが、中心になった元教師の女性は譲らなかった。無料だと、頼む側が遠慮してしまう。「申し訳ない」と思えば、人は本当に困るまで助けを求めない。わずかでも代金を払えば、頼む側と手伝う側は対等になれる、というのが彼女の考えだった。\n\n実際、活動が始まると、依頼は予想を大きく上回った。三百円という金額が、頼むことへのためらいを小さくしたのだろう。手伝う側にも、思わぬ変化があった。定年後、家にこもりがちだった男性たちが、「腕を貸してほしい」と頼まれることで、町に自分の居場所を見つけたのである。\n\n助け合いというと、助ける側と助けられる側がはっきり分かれているように思われがちだ。しかし、この町の活動が示しているのは、頼ることと頼られることが、実は一つの循環の中にあるということではないだろうか。",
      "question": "この文章で筆者が最も言いたいことは何か。",
      "options": [
        "助け合いの活動は、無料で行うべきではない。",
        "高齢者の小さな用事は、近所の人が手伝うべきだ。",
        "頼る人と頼られる人は、互いに支え合う関係にある。",
        "定年後の男性は、地域活動に参加したほうがよい。"
      ],
      "answer": [
        2
      ],
      "explanation": "The conclusion: relying and being relied on are part of one cycle, i.e. both sides support each other. Option 1 generalises the fee detail, and option 4 turns one result into advice."
    },
    {
      "id": "e1-q36",
      "domain": 3,
      "skill": "3.2.2",
      "type": "single",
      "difficulty": "medium",
      "passage": "A\n週休三日制を導入する企業が出てきた。休みが増えれば、社員は家族との時間や学び直しに充てることができる。働く時間が短くなる分、限られた時間で成果を出そうと、仕事の進め方を見直すきっかけにもなるだろう。ただし、取引先への対応が遅れないよう、社内で休む曜日をずらすなどの工夫は欠かせない。\n\nB\n週休三日制は魅力的に聞こえるが、業種によって向き不向きがある。工場や店舗のように、人がその場にいることが必要な仕事では、休みを増やせば人手が足りなくなる。また、一日の労働時間が長くなるのであれば、かえって疲れがたまるおそれもある。制度を一律に広げるのではなく、それぞれの職場に合った形を探るべきだ。",
      "question": "AとBは、週休三日制についてどのように述べているか。",
      "options": [
        "AもBも、すべての企業がすぐに導入すべきだと述べている。",
        "Aは導入には工夫が必要だと述べ、Bは職場に合った形を探るべきだと述べている。",
        "Aは社員が疲れると述べ、Bは取引先への対応が遅れると述べている。",
        "AもBも、週休三日制には利点がないと述べている。"
      ],
      "answer": [
        1
      ],
      "explanation": "A supports it but says staggering days off is essential; B warns it does not suit all jobs and calls for workplace-specific forms. Option 3 swaps the texts' points (A mentions clients, B mentions fatigue)."
    },
    {
      "id": "e1-q37",
      "domain": 3,
      "skill": "3.2.2",
      "type": "single",
      "difficulty": "hard",
      "passage": "A\n週休三日制を導入する企業が出てきた。休みが増えれば、社員は家族との時間や学び直しに充てることができる。働く時間が短くなる分、限られた時間で成果を出そうと、仕事の進め方を見直すきっかけにもなるだろう。ただし、取引先への対応が遅れないよう、社内で休む曜日をずらすなどの工夫は欠かせない。\n\nB\n週休三日制は魅力的に聞こえるが、業種によって向き不向きがある。工場や店舗のように、人がその場にいることが必要な仕事では、休みを増やせば人手が足りなくなる。また、一日の労働時間が長くなるのであれば、かえって疲れがたまるおそれもある。制度を一律に広げるのではなく、それぞれの職場に合った形を探るべきだ。",
      "question": "AとBで共通して述べられていることは何か。",
      "options": [
        "週休三日制は、仕事の進め方を見直すきっかけになる。",
        "週休三日制を導入するには、何らかの配慮や工夫が必要だ。",
        "週休三日制では、一日の労働時間が長くなる。",
        "週休三日制は、工場や店舗には向いていない。"
      ],
      "answer": [
        1
      ],
      "explanation": "Both texts say care is needed: A (staggered days off), B (forms suited to each workplace). Option 1 is only in A, options 3 and 4 only in B."
    },
    {
      "id": "e1-q38",
      "domain": 3,
      "skill": "3.2.3",
      "type": "single",
      "difficulty": "hard",
      "passage": "「分からない」と言うのは、思いのほか難しい。会議で説明を聞いて理解できなくても、周りがうなずいていれば、自分もうなずいてしまう。知らないと思われることへの恐れが、口を閉ざさせるのだ。\n\nしかし、分からないまま話を進めることの代償は大きい。誤解を抱えたまま作業を始めれば、後になって大きな手戻りが生じる。しかも、そうした誤解は一人だけのものとは限らない。うなずいていた人の何人かは、実は同じ所でつまずいていたということも珍しくない。\n\nそう考えると、最初に「分からない」と言う人は、自分のためだけに質問しているのではない。黙っていた他の人の疑問を代わりに口にし、チーム全体の理解を確かめる役割を果たしているのである。私たちに必要なのは、分からないと言える勇気を個人に求めることより、その一言を歓迎する空気を作ることではないか。知らないことを恥じる職場より、知らないことを共有できる職場のほうが、結局は強いのである。",
      "question": "筆者によると、分からないまま話を進めるとどうなるか。",
      "options": [
        "周りの人に知らないと思われる。",
        "後で作業をやり直す必要が出てくる。",
        "会議の時間が長くなってしまう。",
        "他の人が質問しにくくなる。"
      ],
      "answer": [
        1
      ],
      "explanation": "The text says starting work with a misunderstanding causes 大きな手戻り (having to redo work) later. Being thought ignorant is the fear that stops people asking, not the result of proceeding."
    },
    {
      "id": "e1-q39",
      "domain": 3,
      "skill": "3.2.3",
      "type": "single",
      "difficulty": "hard",
      "passage": "「分からない」と言うのは、思いのほか難しい。会議で説明を聞いて理解できなくても、周りがうなずいていれば、自分もうなずいてしまう。知らないと思われることへの恐れが、口を閉ざさせるのだ。\n\nしかし、分からないまま話を進めることの代償は大きい。誤解を抱えたまま作業を始めれば、後になって大きな手戻りが生じる。しかも、そうした誤解は一人だけのものとは限らない。うなずいていた人の何人かは、実は同じ所でつまずいていたということも珍しくない。\n\nそう考えると、最初に「分からない」と言う人は、自分のためだけに質問しているのではない。黙っていた他の人の疑問を代わりに口にし、チーム全体の理解を確かめる役割を果たしているのである。私たちに必要なのは、分からないと言える勇気を個人に求めることより、その一言を歓迎する空気を作ることではないか。知らないことを恥じる職場より、知らないことを共有できる職場のほうが、結局は強いのである。",
      "question": "筆者は、最初に「分からない」と言う人をどのように捉えているか。",
      "options": [
        "準備が足りない人",
        "自分の評価を気にしない人",
        "チームの理解を確かめる役目を担う人",
        "会議の進行を妨げる人"
      ],
      "answer": [
        2
      ],
      "explanation": "The third paragraph says such a person voices others' doubts and checks the whole team's understanding (チーム全体の理解を確かめる役割). The other options are negative views the writer does not hold."
    },
    {
      "id": "e1-q40",
      "domain": 3,
      "skill": "3.2.3",
      "type": "single",
      "difficulty": "hard",
      "passage": "「分からない」と言うのは、思いのほか難しい。会議で説明を聞いて理解できなくても、周りがうなずいていれば、自分もうなずいてしまう。知らないと思われることへの恐れが、口を閉ざさせるのだ。\n\nしかし、分からないまま話を進めることの代償は大きい。誤解を抱えたまま作業を始めれば、後になって大きな手戻りが生じる。しかも、そうした誤解は一人だけのものとは限らない。うなずいていた人の何人かは、実は同じ所でつまずいていたということも珍しくない。\n\nそう考えると、最初に「分からない」と言う人は、自分のためだけに質問しているのではない。黙っていた他の人の疑問を代わりに口にし、チーム全体の理解を確かめる役割を果たしているのである。私たちに必要なのは、分からないと言える勇気を個人に求めることより、その一言を歓迎する空気を作ることではないか。知らないことを恥じる職場より、知らないことを共有できる職場のほうが、結局は強いのである。",
      "question": "この文章で筆者が最も言いたいことは何か。",
      "options": [
        "一人一人が、分からないと言う勇気を持つべきだ。",
        "分からないことは、会議の後で個別に質問するべきだ。",
        "分からないという発言を歓迎する雰囲気を職場に作るべきだ。",
        "知らないことを恥じる気持ちが、人を成長させる。"
      ],
      "answer": [
        2
      ],
      "explanation": "〜より、〜ことではないか: rather than asking individuals for courage, create an atmosphere that welcomes 'I don't understand'. Option 1 is exactly what the writer says is less important (勇気を個人に求めることより)."
    },
    {
      "id": "e1-q41",
      "domain": 3,
      "skill": "3.3.1",
      "type": "single",
      "difficulty": "medium",
      "passage": "コワーキングスペース「みなとワークス」料金案内\n\n・1日利用：1,200円（9:00〜21:00）\n・月額プランA（平日のみ）：12,000円\n・月額プランB（毎日利用可）：16,000円\n・個室ブース：1時間500円（予約制・月額プラン会員は1時間300円）\n・会議室（6名まで）：1時間1,500円（予約制）\n\n※学生は1日利用・月額プランが2割引になります（学生証の提示が必要）。\n※月額プランは毎月25日までに翌月分をお申し込みください。",
      "question": "大学院生のマイさんは、来月、平日だけ毎日利用したい。学生証を見せた場合、最も安く利用するにはいくら払えばよいか。",
      "options": [
        "9,600円",
        "12,000円",
        "12,800円",
        "16,000円"
      ],
      "answer": [
        0
      ],
      "explanation": "Weekday-only use fits Plan A (12,000 yen), and students get 20% off monthly plans: 12,000 × 0.8 = 9,600 yen. 12,800 yen would be Plan B with the discount, which is more than she needs."
    },
    {
      "id": "e1-q42",
      "domain": 3,
      "skill": "3.3.1",
      "type": "single",
      "difficulty": "hard",
      "passage": "コワーキングスペース「みなとワークス」料金案内\n\n・1日利用：1,200円（9:00〜21:00）\n・月額プランA（平日のみ）：12,000円\n・月額プランB（毎日利用可）：16,000円\n・個室ブース：1時間500円（予約制・月額プラン会員は1時間300円）\n・会議室（6名まで）：1時間1,500円（予約制）\n\n※学生は1日利用・月額プランが2割引になります（学生証の提示が必要）。\n※月額プランは毎月25日までに翌月分をお申し込みください。",
      "question": "月額プランBの会員であるリナさんは、オンライン面接のために個室ブースを2時間使いたい。どうすればよいか。",
      "options": [
        "予約をして、1,000円払う。",
        "予約をして、600円払う。",
        "予約なしで、600円払う。",
        "予約なしで、無料で使う。"
      ],
      "answer": [
        1
      ],
      "explanation": "Booths require a reservation (予約制), and monthly members pay 300 yen per hour: 2 hours = 600 yen. 1,000 yen is the non-member price."
    },
    {
      "id": "e1-q43",
      "domain": 4,
      "skill": "4.1.1",
      "type": "single",
      "difficulty": "medium",
      "audio": [
        {
          "who": "ナレーター",
          "ja": "会社で男の人と女の人が話しています。女の人はこのあとまず何をしますか。"
        },
        {
          "who": "男",
          "ja": "鈴木さん、来週の展示会のパンフレット、もう印刷に回した？"
        },
        {
          "who": "女",
          "ja": "いえ、まだです。今日中に印刷会社に送ろうと思っていました。"
        },
        {
          "who": "男",
          "ja": "実は、新しい製品の写真が昨日届いたんだ。表紙をそれに差し替えたいんだけど。"
        },
        {
          "who": "女",
          "ja": "分かりました。じゃあ、差し替えてから送ります。印刷会社には、締め切りを一日延ばしてもらえるか聞いておいたほうがいいですか。"
        },
        {
          "who": "男",
          "ja": "いや、差し替えは一時間もあればできるでしょう。今日中に間に合うよ。"
        }
      ],
      "question": "女の人はこのあとまず何をしますか。",
      "options": [
        "印刷会社にパンフレットを送る",
        "表紙の写真を差し替える",
        "印刷会社に締め切りの延長を頼む",
        "新しい製品の写真を撮る"
      ],
      "answer": [
        1
      ],
      "explanation": "Script: the man wants the cover replaced with the new product photo, which arrived yesterday. She will send it after replacing (差し替えてから送ります). Asking for an extension is unnecessary (いや…間に合うよ)."
    },
    {
      "id": "e1-q44",
      "domain": 4,
      "skill": "4.1.1",
      "type": "single",
      "difficulty": "hard",
      "audio": [
        {
          "who": "ナレーター",
          "ja": "大学で学生と先生が話しています。学生はこのあとまず何をしなければなりませんか。"
        },
        {
          "who": "学生",
          "ja": "先生、卒業論文のテーマ、この内容で進めてもいいでしょうか。"
        },
        {
          "who": "先生",
          "ja": "うん、方向はいいと思う。ただ、調査の対象が広すぎるね。まず対象を一つの地域に絞ってから、先行研究を調べてごらん。"
        },
        {
          "who": "学生",
          "ja": "はい。アンケートはいつごろ始めればいいでしょうか。"
        },
        {
          "who": "先生",
          "ja": "それは先行研究を読んでからでいいよ。質問項目もそれで変わってくるから。"
        }
      ],
      "question": "学生はこのあとまず何をしなければなりませんか。",
      "options": [
        "卒業論文のテーマを変える",
        "調査の対象地域を一つに絞る",
        "先行研究を調べる",
        "アンケートの質問を作る"
      ],
      "answer": [
        1
      ],
      "explanation": "Script: まず対象を一つの地域に絞ってから、先行研究を調べて. Narrowing comes first, research second, and the survey after reading. The theme's direction is approved, so it need not change."
    },
    {
      "id": "e1-q45",
      "domain": 4,
      "skill": "4.1.1",
      "type": "single",
      "difficulty": "medium",
      "audio": [
        {
          "who": "ナレーター",
          "ja": "市役所で、男の人が職員と話しています。男の人はこのあと何をしますか。"
        },
        {
          "who": "男",
          "ja": "すみません、引っ越してきたので、住所の変更をしたいんですが。"
        },
        {
          "who": "職員",
          "ja": "はい。こちらの用紙に記入して、本人確認の書類と一緒に三番の窓口に出してください。"
        },
        {
          "who": "男",
          "ja": "本人確認の書類って、パスポートでもいいですか。"
        },
        {
          "who": "職員",
          "ja": "はい、大丈夫です。あ、それから、お子さんがいらっしゃる場合は、学校の手続きもありますが、それは住所の変更が終わってから、教育課でお願いします。"
        },
        {
          "who": "男",
          "ja": "子どもはいませんので、大丈夫です。"
        }
      ],
      "question": "男の人はこのあと何をしますか。",
      "options": [
        "パスポートを取りに家に帰る",
        "教育課で学校の手続きをする",
        "用紙に記入して三番の窓口に出す",
        "本人確認の書類を新しく作る"
      ],
      "answer": [
        2
      ],
      "explanation": "Script: fill in the form and submit it with ID at window 3; a passport is accepted. School procedures apply only to people with children, and he has none."
    },
    {
      "id": "e1-q46",
      "domain": 4,
      "skill": "4.1.2",
      "type": "single",
      "difficulty": "medium",
      "audio": [
        {
          "who": "ナレーター",
          "ja": "男の人と女の人が話しています。女の人はどうして自転車通勤をやめましたか。"
        },
        {
          "who": "男",
          "ja": "最近、自転車で来てないね。雨が多いから？"
        },
        {
          "who": "女",
          "ja": "雨の日はもともと電車だったから、それは関係ないの。実は、会社が移転して、道に坂が多くなっちゃって。朝から汗だくになるのはちょっとね。"
        },
        {
          "who": "男",
          "ja": "ああ、新しいオフィス、丘の上だもんね。"
        }
      ],
      "question": "女の人はどうして自転車通勤をやめましたか。",
      "options": [
        "雨の日が多いから",
        "自転車が壊れたから",
        "通勤の道に坂が多くなったから",
        "電車のほうが速いから"
      ],
      "answer": [
        2
      ],
      "explanation": "Script: rain is not the reason (関係ないの); after the office moved, the route has many slopes and she would arrive sweaty. 実は introduces the real reason."
    },
    {
      "id": "e1-q47",
      "domain": 4,
      "skill": "4.1.2",
      "type": "single",
      "difficulty": "hard",
      "audio": [
        {
          "who": "ナレーター",
          "ja": "ラジオで、料理研究家がインタビューに答えています。料理研究家は、料理を続けるために何が一番大切だと言っていますか。"
        },
        {
          "who": "聞き手",
          "ja": "忙しい人が毎日料理を続けるコツは何でしょうか。"
        },
        {
          "who": "料理研究家",
          "ja": "よく、作り置きをしましょうとか、道具をそろえましょうと言われますね。それも助けにはなります。でも、私が一番大事だと思うのは、完璧を目指さないことなんです。品数が少なくても、市販のものを使っても、自分で用意したなら十分。そう思えると、気持ちが楽になって続くんですよ。"
        }
      ],
      "question": "料理研究家は、料理を続けるために何が一番大切だと言っていますか。",
      "options": [
        "料理を作り置きしておくこと",
        "便利な道具をそろえること",
        "完璧にしようと思わないこと",
        "市販のものを使わないこと"
      ],
      "answer": [
        2
      ],
      "explanation": "Script: making food in advance and buying tools help (それも助けにはなります), but the most important thing is 完璧を目指さないこと. Option 4 contradicts her acceptance of store-bought food."
    },
    {
      "id": "e1-q48",
      "domain": 4,
      "skill": "4.1.2",
      "type": "single",
      "difficulty": "medium",
      "audio": [
        {
          "who": "ナレーター",
          "ja": "会社で女の人と男の人が話しています。男の人は新しい会議システムの何が不満ですか。"
        },
        {
          "who": "女",
          "ja": "新しい会議システム、どう？画質がきれいになったって評判だけど。"
        },
        {
          "who": "男",
          "ja": "画質はいいよ。音もクリアだし。ただ、会議に入るたびにパスワードを入れなきゃいけないのが面倒でさ。一日に何回も会議があると、それだけで疲れちゃう。"
        }
      ],
      "question": "男の人は新しい会議システムの何が不満ですか。",
      "options": [
        "画質が悪いこと",
        "音が聞き取りにくいこと",
        "毎回パスワードを入れること",
        "会議の回数が多いこと"
      ],
      "answer": [
        2
      ],
      "explanation": "Script: picture and sound are good; the complaint after ただ is having to enter a password every time. Many meetings make it worse but are not the complaint about the system."
    },
    {
      "id": "e1-q49",
      "domain": 4,
      "skill": "4.3.2",
      "type": "single",
      "difficulty": "hard",
      "audio": [
        {
          "who": "ナレーター",
          "ja": "会社で部長と女の人が話しています。部長は、女の人の企画書について何と言っていますか。"
        },
        {
          "who": "女",
          "ja": "部長、先日お出しした企画書、いかがでしたでしょうか。"
        },
        {
          "who": "部長",
          "ja": "うん、読ませてもらったよ。発想はおもしろいし、市場の分析もよくできている。ただね、費用の見積もりが少し楽観的すぎるかな。そこをもう一度詰めてから、役員会に出そう。"
        },
        {
          "who": "女",
          "ja": "承知しました。すぐに見直します。"
        }
      ],
      "question": "部長は、女の人の企画書について何と言っていますか。",
      "options": [
        "発想を変えたほうがいい",
        "市場の分析が足りない",
        "費用の見積もりを見直したほうがいい",
        "すぐに役員会に出せる"
      ],
      "answer": [
        2
      ],
      "explanation": "Script: the idea and market analysis are praised; after ただね, the cost estimate is too optimistic and must be refined before going to the board. So it cannot go to the board yet."
    },
    {
      "id": "e1-q50",
      "domain": 4,
      "skill": "4.1.3",
      "type": "single",
      "difficulty": "medium",
      "audio": [
        {
          "who": "ナレーター",
          "ja": "テレビで、ある専門家が話しています。"
        },
        {
          "who": "専門家",
          "ja": "空き家が増えている、というと、地方の問題だと思われがちです。しかし実際には、都市の中心部でも、相続の手続きが進まないまま放置されている家が少なくありません。持ち主がはっきりしない家は、修理も売却もできず、やがて倒壊の危険も出てきます。空き家の問題は、建物の問題である前に、所有の仕組みの問題なのです。"
        },
        {
          "who": "ナレーター",
          "ja": "専門家が最も言いたいことは何ですか。"
        }
      ],
      "question": "専門家が最も言いたいことは何ですか。",
      "options": [
        "空き家は地方だけの問題である",
        "空き家の多くは修理すれば使える",
        "空き家の問題の根には所有の仕組みがある",
        "都市の空き家はすぐに取り壊すべきだ"
      ],
      "answer": [
        2
      ],
      "explanation": "Script: the expert corrects the idea that empty houses are a rural issue and concludes that the problem is one of ownership systems before it is one of buildings. Option 1 is the common view rejected with しかし."
    },
    {
      "id": "e1-q51",
      "domain": 4,
      "skill": "4.3.3",
      "type": "single",
      "difficulty": "hard",
      "audio": [
        {
          "who": "ナレーター",
          "ja": "大学の授業で、先生が話しています。"
        },
        {
          "who": "先生",
          "ja": "皆さんは、メモを取るとき、先生の言葉をできるだけそのまま書こうとしていませんか。もちろん、正確に記録することは大切です。でも、言葉を写すことに集中すると、内容を考える余裕がなくなります。大事なのは、聞いたことを自分の言葉に言い換えて、短く書くことです。そうすることで、理解したかどうかを、その場で確かめることができるのです。"
        },
        {
          "who": "ナレーター",
          "ja": "先生は、メモの取り方について何と言っていますか。"
        }
      ],
      "question": "先生は、メモの取り方について何と言っていますか。",
      "options": [
        "先生の言葉をそのまま書くべきだ",
        "自分の言葉で短くまとめるべきだ",
        "メモは授業の後に書くべきだ",
        "メモを取らずに聞くことに集中すべきだ"
      ],
      "answer": [
        1
      ],
      "explanation": "Script: copying words leaves no room to think; the important thing is to rephrase in your own words briefly, which checks understanding on the spot. Option 1 is the habit the teacher questions."
    },
    {
      "id": "e1-q52",
      "domain": 4,
      "skill": "4.1.3",
      "type": "single",
      "difficulty": "medium",
      "audio": [
        {
          "who": "ナレーター",
          "ja": "町の集まりで、男の人が話しています。"
        },
        {
          "who": "男",
          "ja": "今年の夏祭りですが、例年通り八月の第一土曜日に行います。ただ、去年は参加者が多く、駅前の道路がかなり混雑しました。そこで今年は、会場を二か所に分けて、駅前の広場と川沿いの公園で同時に行うことにしました。ゆっくり楽しんでいただけるよう、ご理解とご協力をお願いします。"
        },
        {
          "who": "ナレーター",
          "ja": "男の人は何について話していますか。"
        }
      ],
      "question": "男の人は何について話していますか。",
      "options": [
        "夏祭りの日にちを変更すること",
        "夏祭りの会場を分けること",
        "夏祭りの参加者を減らすこと",
        "駅前の道路を広げること"
      ],
      "answer": [
        1
      ],
      "explanation": "Script: the date stays the same (例年通り); because of last year's congestion, the festival will be held at two venues at the same time. そこで introduces the change, which is the topic."
    },
    {
      "id": "e1-q53",
      "domain": 4,
      "skill": "4.2.1",
      "type": "single",
      "difficulty": "easy",
      "audio": [
        {
          "who": "男",
          "ja": "すみません、この席、空いていますか。"
        }
      ],
      "question": "最もよい返事はどれですか。",
      "options": [
        "ええ、どうぞ。",
        "いいえ、すいています。",
        "はい、空きました。",
        "ええ、おかげさまで。"
      ],
      "answer": [
        0
      ],
      "explanation": "Script: 'Excuse me, is this seat free?' The natural reply is 'Yes, go ahead.' Option 2 plays on すいている (not crowded), and おかげさまで answers questions about health or success."
    },
    {
      "id": "e1-q54",
      "domain": 4,
      "skill": "4.2.1",
      "type": "single",
      "difficulty": "medium",
      "audio": [
        {
          "who": "女",
          "ja": "先日はお忙しいところ、わざわざお越しいただきまして。"
        }
      ],
      "question": "最もよい返事はどれですか。",
      "options": [
        "いえ、こちらこそ、貴重なお時間をいただきありがとうございました。",
        "はい、とても忙しかったです。",
        "いえ、まだ伺っておりません。",
        "では、またお越しください。"
      ],
      "answer": [
        0
      ],
      "explanation": "Script: thanks for taking the trouble to visit. The visitor politely returns the thanks. Option 2 takes お忙しいところ literally, and option 4 is what the host would say, not the visitor."
    },
    {
      "id": "e1-q55",
      "domain": 4,
      "skill": "4.2.1",
      "type": "single",
      "difficulty": "medium",
      "audio": [
        {
          "who": "男",
          "ja": "この報告書、締め切りは明日だったよね。まさか、まだ手をつけてないなんてことは…。"
        }
      ],
      "question": "最もよい返事はどれですか。",
      "options": [
        "はい、明日までに手をつけておきました。",
        "いえ、もう半分ほどできています。",
        "まさか、締め切りは明日ですか。",
        "ええ、手はまだ大丈夫です。"
      ],
      "answer": [
        1
      ],
      "explanation": "Script: a worried check that the report has been started. 'No, it's already half done' reassures. Option 1 mixes tenses illogically; option 4 plays on 手 literally."
    },
    {
      "id": "e1-q56",
      "domain": 4,
      "skill": "4.2.1",
      "type": "single",
      "difficulty": "hard",
      "audio": [
        {
          "who": "女",
          "ja": "せっかく誘ってもらったのに、行けなくてごめんね。"
        }
      ],
      "question": "最もよい返事はどれですか。",
      "options": [
        "ううん、また今度一緒に行こうよ。",
        "うん、せっかくだから行こうよ。",
        "ごめん、誘わなければよかった。",
        "うん、行けてよかったね。"
      ],
      "answer": [
        0
      ],
      "explanation": "Script: an apology for not being able to come despite the invitation. The kind reply says it's fine and suggests next time. Option 2 ignores that she can't go, and option 4 contradicts it."
    },
    {
      "id": "e1-q57",
      "domain": 4,
      "skill": "4.2.1",
      "type": "single",
      "difficulty": "hard",
      "audio": [
        {
          "who": "男",
          "ja": "その件につきましては、私どもでは判断いたしかねますので…。"
        }
      ],
      "question": "最もよい返事はどれですか。",
      "options": [
        "では、ご判断をお待ちしております。",
        "では、どちらに伺えばよろしいでしょうか。",
        "判断していただき、ありがとうございます。",
        "それでは、すぐに判断してください。"
      ],
      "answer": [
        1
      ],
      "explanation": "Script: 'We are unable to decide on that matter…' (〜かねる = cannot). The natural reply asks whom to approach instead. Options 1, 3 and 4 assume the speaker will decide."
    },
    {
      "id": "e1-q58",
      "domain": 4,
      "skill": "4.2.1",
      "type": "single",
      "difficulty": "medium",
      "audio": [
        {
          "who": "女",
          "ja": "あ、それ、言われてみれば確かにそうだね。"
        }
      ],
      "question": "最もよい返事はどれですか。",
      "options": [
        "でしょう？前から気になってたんだ。",
        "いえ、言ってません。",
        "じゃあ、言わないでおくね。",
        "確かに、言われてないね。"
      ],
      "answer": [
        0
      ],
      "explanation": "Script: 'Now that you mention it, you're right.' The speaker agrees with something just pointed out; 'Right? It's been bothering me for a while' continues naturally. The other replies misread 言われてみれば."
    },
    {
      "id": "e1-q59",
      "domain": 4,
      "skill": "4.2.2",
      "type": "single",
      "difficulty": "hard",
      "audio": [
        {
          "who": "ナレーター",
          "ja": "旅行会社で、店員と夫婦が話しています。"
        },
        {
          "who": "店員",
          "ja": "京都の日帰りツアーは四つございます。一つ目は寺めぐりで、朝七時出発、歩く距離が長めです。二つ目は和菓子作り体験で、午後から半日。三つ目は嵐山の竹林と川下りで、一日かけてゆっくり回ります。四つ目は夜の祇園散策で、夕方五時出発です。"
        },
        {
          "who": "夫",
          "ja": "朝早いのは苦手だなあ。それに、膝が悪いから、たくさん歩くのはちょっと。"
        },
        {
          "who": "妻",
          "ja": "私は自然の中で一日のんびりしたい。あなたは？"
        },
        {
          "who": "夫",
          "ja": "僕は何か手を動かして作るのがいいな。半日なら疲れないし。"
        },
        {
          "who": "ナレーター",
          "ja": "質問は二つです。一つ目の質問。夫はどのツアーを選びますか。"
        }
      ],
      "question": "夫はどのツアーを選びますか。",
      "options": [
        "寺めぐり",
        "和菓子作り体験",
        "嵐山の竹林と川下り",
        "夜の祇園散策"
      ],
      "answer": [
        1
      ],
      "explanation": "Script: the husband dislikes early starts and long walks (so not the temple tour) and wants to make something with his hands for half a day: the wagashi-making experience. The wife prefers a relaxed day in nature (Arashiyama)."
    },
    {
      "id": "e1-q60",
      "domain": 4,
      "skill": "4.2.2",
      "type": "single",
      "difficulty": "hard",
      "audio": [
        {
          "who": "ナレーター",
          "ja": "旅行会社で、店員と夫婦が話しています。"
        },
        {
          "who": "店員",
          "ja": "京都の日帰りツアーは四つございます。一つ目は寺めぐりで、朝七時出発、歩く距離が長めです。二つ目は和菓子作り体験で、午後から半日。三つ目は嵐山の竹林と川下りで、一日かけてゆっくり回ります。四つ目は夜の祇園散策で、夕方五時出発です。"
        },
        {
          "who": "夫",
          "ja": "朝早いのは苦手だなあ。それに、膝が悪いから、たくさん歩くのはちょっと。"
        },
        {
          "who": "妻",
          "ja": "私は自然の中で一日のんびりしたい。あなたは？"
        },
        {
          "who": "夫",
          "ja": "僕は何か手を動かして作るのがいいな。半日なら疲れないし。"
        },
        {
          "who": "ナレーター",
          "ja": "二つ目の質問。妻はどのツアーを選びますか。"
        }
      ],
      "question": "妻はどのツアーを選びますか。",
      "options": [
        "寺めぐり",
        "和菓子作り体験",
        "嵐山の竹林と川下り",
        "夜の祇園散策"
      ],
      "answer": [
        2
      ],
      "explanation": "Script: the wife wants to relax in nature all day, which matches the full-day Arashiyama bamboo grove and river trip. Wagashi-making is the husband's choice."
    }
  ]
});
