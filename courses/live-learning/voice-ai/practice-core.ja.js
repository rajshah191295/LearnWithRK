/* Voice AI track — "Check yourself" quizzes and "Try it" tasks for the Foundations lessons (core.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'sound-numbers': {
    quiz: [
      { q: '16 kHz のモノラル音声 1 秒には、いくつの数値が含まれますか？', o: ['16', '1,600', '16,000', '32,000'], a: 2,
        why: 'サンプリングレートは 1 秒あたりのサンプル数です。1 チャンネルの 1 秒なら 16,000 個の数値です。' },
      { q: '16 ビット、16 kHz のモノラル音声が毎秒 32,000 バイトになるのはなぜですか？', o: ['各サンプルが 2 回保存されるから', '16,000 サンプル × 1 サンプルあたり 2 バイト', 'ファイルヘッダーが 16,000 バイトだから', '16 ビット × 2,000 サンプル'], a: 1,
        why: 'int16 は 2 バイトなので、16,000 × 2 = 毎秒 32,000 バイトです（1 分あたり約 1.92 MB）。' },
      { q: '7,000 Hz の音を 8,000 Hz でサンプリングしました。サンプルには何が現れますか？', o: ['7,000 Hz の音', '沈黙', '偽の 1,000 Hz の音（エイリアシング）', '15,000 Hz の音'], a: 2,
        why: '8 kHz で表せるのは 4 kHz 未満の周波数だけです（ナイキスト）。7 kHz は |7000 − 8000| = 1,000 Hz に折り返されます。' },
      { q: 'フレーム 25 ms、ホップ 10 ms のとき、1 秒には約何フレームありますか？', o: ['10', '40', '約 100（16,000 サンプルなら 98）', '16,000'], a: 2,
        why: '10 ms ごとに新しいフレームが始まります。16,000 サンプルなら 1 + (16000 − 400) // 160 = 98 です。' }
    ],
    tryit: {
      task: '16 kHz で 1 秒の音声を作ります。<b>0.5 秒の無音</b>の後に、振幅 0.5 の <b>220 Hz</b> の音を続けます。<code>frames(x, size=400, hop=160)</code> と <code>rms(f)</code> を書き、フレーム数と、RMS が 0.1 を超える最初のフレームの時刻（ms）を表示してください。小さな音声区間検出器です。',
      hint: 'フレーム <code>i</code> は <code>x[i * hop : i * hop + size]</code> で、<code>i * 10</code> ms から始まります。前半は <code>x[:SR // 2] = 0</code> でゼロにします。',
      solution: [
        'import numpy as np',
        'SR = 16000',
        't = np.arange(SR) / SR',
        'x = 0.5 * np.sin(2 * np.pi * 220 * t)',
        'x[:SR // 2] = 0          # quiet half',
        '',
        'def frames(x, size=400, hop=160):',
        '    n = 1 + (len(x) - size) // hop',
        '    return [x[i * hop:i * hop + size]',
        '            for i in range(n)]',
        '',
        'def rms(f):',
        '    return np.sqrt(np.mean(f ** 2))',
        '',
        'fs = frames(x)',
        'loud = [i for i, f in enumerate(fs)',
        '        if rms(f) > 0.1]',
        'print(len(fs))            # 98',
        'print(loud[0] * 10, "ms") # 480 ms'
      ].join('\n'),
      lang: 'python'
    }
  },

  'speech-to-text': {
    quiz: [
      { q: 'CTC の貪欲デコードでは、<code>bbo_okk</code> はどうなりますか？', o: ['bbo_okk のまま', '繰り返しをまとめて → bo_ok、ブランクを削除して → book', '先にブランクを削除して → bbookk', 'bok になる'], a: 1,
        why: '繰り返された記号をまとめ、その後ブランクを除きます。2 つの o の間のブランクによって、両方の o が残ります。' },
      { q: 'CTC にブランク記号「_」が必要なのはなぜですか？', o: ['ファイルの終わりを示すため', '本当の重なった文字を区切り、新しい音のないフレームを埋めるため', '信頼度を保存するため', '単語間のスペースを示すため'], a: 1,
        why: 'ブランクがないと「oo」は「o」にまとめられ、無音や音のつなぎ目のフレームもすべて何かの文字にしなければなりません。' },
      { q: 'レッスンの <code>P.max(axis=1)</code> は何を返しますか？', o: ['各フレームの最良の記号', '各フレームの信頼度（最高スコア）', '最も音量の大きいフレーム', '全スコアの平均'], a: 1,
        why: '<code>argmax</code> はどの記号が選ばれたかを、<code>max</code> はどれだけ強く選ばれたか、つまり信頼度を返します。' },
      { q: 'フレーム 10 は 0.41 で「r」を選び、「b」は 0.30 でした。慎重なプロダクトはどうすべきですか？', o: ['テキストを信用する。平均信頼度は 0.83 だから', '不確かな単語を確認する：“Did you say room?”', 'そのフレームを削除する', '音量を上げる'], a: 1,
        why: '平均が高くても、1 つの弱い単語が隠れていることがあります。重要な単語の信頼度が低ければ、それに基づいて動く前に確認します。' }
    ],
    tryit: {
      task: 'レッスンのフレームをデコードし、各<b>単語</b>に信頼度を付けてください。信頼度は単語内のフレームの最低スコアです（スペース記号で区切ります）。各単語を信頼度とともに表示し、0.5 未満の単語にフラグを付けます。',
      hint: '<code>zip(raw, conf)</code> を順にたどり、<code>" "</code> に出会うまでスコアを集めてから <code>min(scores)</code> を保存します。最後の単語も閉じられるよう、末尾にスペースを追加します。',
      solution: [
        'RAW = list("bbo_okk a rro_omm")',
        'CONF = [.91, .88, .83, .95, .79, .90, .86,',
        '        .97, .74, .96, .41, .62, .85, .93,',
        '        .81, .88, .90]',
        '',
        'def collapse(raw):',
        '    out, prev = [], None',
        '    for s in raw:',
        '        if s != prev and s != "_":',
        '            out.append(s)',
        '        prev = s',
        '    return "".join(out)',
        '',
        'def word_conf(raw, conf):',
        '    found, cur = [], []',
        '    rs, cs = raw + [" "], conf + [1]',
        '    for s, c in zip(rs, cs):',
        '        if s == " ":',
        '            if cur:',
        '                found.append(min(cur))',
        '            cur = []',
        '        else:',
        '            cur.append(c)',
        '    return found',
        '',
        'words = collapse(RAW).split()',
        'wc = word_conf(RAW, CONF)',
        'for w, c in zip(words, wc):',
        '    print(w, c, "CHECK" if c < .5 else "")',
        '# book 0.79 / a 0.74 / room 0.41 CHECK'
      ].join('\n'),
      lang: 'python'
    }
  },

  'text-to-speech': {
    quiz: [
      { q: 'TTS におけるテキスト正規化とは何ですか？', o: ['テキストを小文字にすること', '記号、数字、略語を話し言葉の単語に書き直すこと', 'テキストを翻訳すること', 'ストップワードを除去すること'], a: 1,
        why: '「Dr.」→「Doctor」、「12」→「twelve」、「$5」→「five dollars」。TTS が発音できるのは単語だけです。' },
      { q: 'レッスンでは、17 音素 × 80 ms に 150 ms のポーズを 1 つ加えると、長さはいくつですか？', o: ['1,360 ms', '1,510 ms', '1,700 ms', '2,400 ms'], a: 1,
        why: '17 × 80 = 1,360 ms、これにカンマの 150 ms を足して 1,510 ms です。' },
      { q: 'ボコーダーは何をしますか？', o: ['音響特徴量（メルスペクトログラムなど）を波形サンプルに変換する', '言語を判定する', '声優を選ぶ', 'テキストを圧縮する'], a: 0,
        why: '音響モデルが音の特徴量を予測し、ボコーダーがそれを再生用のサンプルに変換します。' },
      { q: 'ある TTS モデルは 1.51 秒の音声を作るのに 0.30 秒かかります。リアルタイム係数はいくつですか？', o: ['5.0', '1.21', '0.20', '0.45'], a: 2,
        why: 'RTF = 計算時間 ÷ 音声の長さ = 0.30 ÷ 1.51 ≈ 0.20。1 未満なら実時間より速いということです。' }
    ],
    tryit: {
      task: '0 から 99 までの任意の数を英単語でつづる <code>say(n)</code>（12 → “twelve”、45 → “forty-five”）と、カンマやピリオドを残したまま文中のすべての数字を置き換える <code>normalise(text)</code> を書いてください。そのうえで “Room 12 is on floor 3, gate 45.” を毎分 150 語で話したときの所要時間を見積もります。',
      hint: '0–19 用のリストと十の位用のリストを使います。<code>divmod(n, 10)</code> は 45 を (4, 5) に分けます。<code>normalise</code> では <code>w.strip(",.").isdigit()</code> を確認します。',
      solution: [
        'ONES = ("zero one two three four five "',
        '        "six seven eight nine ten eleven "',
        '        "twelve thirteen fourteen fifteen "',
        '        "sixteen seventeen eighteen "',
        '        "nineteen").split()',
        'TENS = ("_ _ twenty thirty forty fifty "',
        '        "sixty seventy eighty "',
        '        "ninety").split()',
        '',
        'def say(n):',
        '    if n < 20:',
        '        return ONES[n]',
        '    t, o = divmod(n, 10)',
        '    tail = "-" + ONES[o] if o else ""',
        '    return TENS[t] + tail',
        '',
        'def normalise(text):',
        '    out = []',
        '    for w in text.split():',
        '        core = w.strip(",.")',
        '        if core.isdigit():',
        '            n = say(int(core))',
        '            w = w.replace(core, n)',
        '        out.append(w)',
        '    return " ".join(out)',
        '',
        'text = "Room 12 is on floor 3, gate 45."',
        's = normalise(text)',
        'print(s)  # Room twelve ... gate forty-five.',
        'secs = len(s.split()) / 150 * 60',
        'print(round(secs, 1))     # 3.2 s'
      ].join('\n'),
      lang: 'python'
    }
  }
});
