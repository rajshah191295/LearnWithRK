/* Multimodal AI track — "Check yourself" quizzes and "Try it" tasks for the Intermediate lessons (intermediate.js, builder A). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'vqa': {
    quiz: [
      { q: '厳密な文字列一致では、モデルのスコアは 4 問中 0 問でした。主な理由は何ですか？', o: ['すべての答えが間違っていた', '形式：「Red.」は「red」ではなく、「three」は「4」ではない…', '人の回答が食い違っていた', '写真が小さすぎた'], a: 1,
        why: '失敗のほとんどは、大文字小文字、句読点、数を表す単語の問題でした。比較の前に正規化します。' },
      { q: 'VQA 正解率では、<b>5 人中 2 人</b>が挙げた回答のスコアはいくつですか？', o: ['0.40', '0.50', '0.67', '1.00'], a: 2,
        why: 'min(2 ÷ 3, 1) = 0.67。3 人以上が一致すれば満点です。' },
      { q: 'レッスンで、モデルが失敗した質問の種類はどれですか？', o: ['属性と読み取り', '計数と空間', '読み取りと空間', '4 つすべて'], a: 1,
        why: '半分隠れたマグを見落とし、左右を間違えました。どちらも典型的な弱点です。' },
      { q: 'なぜ質問の種類ごとにスコアを報告するのですか？', o: ['レポートが長くなるから', '1 つの平均値（0.67）は、モデルがまったくできないスキルを隠しうるから', '採点者が好むから', 'スコアが上がるから'], a: 1,
        why: '計数に依存する製品では、全体の平均が良く見えても、計数が弱いことを知る必要があります。' }
    ],
    tryit: {
      task: '5 つの回答を VQA 正解率で採点し、<b>質問の種類ごと</b>の平均を、弱い順に表示しましょう。レッスンの <code>norm()</code> と <code>vqa_acc()</code> を使います。',
      hint: '行を（種類、モデルの回答、5 人の回答）として持ちます。種類をキーにした <code>defaultdict(list)</code> にスコアを集め、平均を並べ替えます。',
      solution: [
        'import re',
        'from collections import defaultdict',
        'NUM = {"one": "1", "two": "2",',
        '       "three": "3", "four": "4"}',
        'def norm(a):',
        '    a = re.sub(r"[^\\w\\s]", "", a.lower())',
        '    a = re.sub(r"\\b(a|an|the)\\b", "", a)',
        '    a = " ".join(a.split())',
        '    return NUM.get(a, a)',
        'def vqa_acc(ans, humans):',
        '    n = sum(norm(ans) == norm(h)',
        '            for h in humans)',
        '    return min(n / 3, 1.0)',
        'W = "wash cups"',
        'ROWS = [  # type, answer, 5 people',
        '    ("attribute", "Red.", ["red"] * 5),',
        '    ("counting", "three", ["4"] * 5),',
        '    ("counting", "Two", ["2"] * 4 + ["3"]),',
        '    ("reading", "WASH CUPS", [W] * 5),',
        '    ("spatial", "Yes", ["no"] * 4 + ["yes"]),',
        ']',
        'by_type = defaultdict(list)',
        'for kind, ans, hs in ROWS:',
        '    by_type[kind].append(vqa_acc(ans, hs))',
        'avg = {k: sum(v) / len(v)',
        '       for k, v in by_type.items()}',
        'for k in sorted(avg, key=avg.get):',
        '    print(f"{k:10} {avg[k]:.2f}")',
        '# spatial    0.33',
        '# counting   0.50',
        '# attribute  1.00',
        '# reading    1.00'
      ].join('\n'),
      lang: 'python'
    }
  },

  'doc-understanding': {
    quiz: [
      { q: 'OCR だけでは「最も伸びた四半期はどれ？」に答えられなかったのはなぜですか？', o: ['OCR は文字 Q を読めないから', '値は棒の高さ、つまり文字ではなく形だったから', 'グラフにタイトルがなかったから', 'OCR は写真にしか使えないから'], a: 1,
        why: 'OCR は単語と位置を返します。数値は棒の高さにあったので、モデルが形を見る必要がありました。' },
      { q: 'モデルの表が間違っていることを示したのは何ですか？', o: ['モデルが自信がないと言った', '行の合計は 226 だが、グラフには Total 220 と印刷されている', 'Q4 が最も大きな棒だった', 'タイトルがなかった'], a: 1,
        why: '印刷された合計は、コストのかからないチェックです。226 ≠ 220 は、少なくとも 1 つの値が読み間違えられたことを意味します。' },
      { q: 'Q3 の棒の高さは 127.5 px で、軸から 1 単位 = 2.5 px です。Q3 はいくつですか？', o: ['47', '51', '57', '127.5'], a: 1,
        why: '127.5 ÷ 2.5 = 51。拡大して読み直した値と一致します。' },
      { q: '表をチェックしたあと、なぜ伸びをコードで計算するのですか？', o: ['コードのほうが創造的だから', 'コードでの算術は正確で再現性があり、モデルは読み取りに使えるから', 'モデルは表を見られないから', 'トークンを多く使うから'], a: 1,
        why: 'モデルには得意なこと（画像の読み取り）を任せ、計算はコードに任せます。' }
    ],
    tryit: {
      task: 'モデルが、値を 1 つ読み間違えた表を返しました。<code>sum_ok()</code>（表が印刷された合計と一致するか）と、測定した棒の高さ（px ÷ 2.5）と 2 単位を超えて異なる値を置き換える <code>fix_by_measure()</code> を書きましょう。そのあと、最も伸びた四半期を表示します。',
      hint: '棒のピクセル高さをループし、<code>px / PX_PER_UNIT</code> を計算して、<code>abs(...) &gt; tol</code> で表の値と比較します。',
      solution: [
        'TOTAL = 220',
        'PX_PER_UNIT = 2.5',
        'table = {"Q1": 42, "Q2": 58,',
        '         "Q3": 57, "Q4": 69}   # model',
        'bars_px = {"Q1": 105, "Q2": 145,',
        '           "Q3": 127.5, "Q4": 172.5}',
        'def sum_ok(t):',
        '    return sum(t.values()) == TOTAL',
        'def fix_by_measure(t, tol=2):',
        '    fixed = dict(t)',
        '    for q, px in bars_px.items():',
        '        m = px / PX_PER_UNIT',
        '        if abs(m - t[q]) > tol:',
        '            print("fix", q, t[q], "->", m)',
        '            fixed[q] = round(m)',
        '    return fixed',
        'def best_growth(t):',
        '    q = list(t)',
        '    g = {b: t[b] - t[a]',
        '         for a, b in zip(q, q[1:])}',
        '    return max(g, key=g.get)',
        'print(sum_ok(table))          # False',
        'table = fix_by_measure(table)',
        '# fix Q3 57 -> 51.0',
        'print(sum_ok(table), best_growth(table))',
        '# True Q4'
      ].join('\n'),
      lang: 'python'
    }
  },

  'audio-tokens': {
    quiz: [
      { q: '16 kHz で 10 秒のクリップを録音します。サンプルは何個ですか？', o: ['1,600', '16,000', '160,000', '1,000'], a: 2,
        why: '1 秒あたり 16,000 サンプル × 10 秒 = 160,000 個の数値。' },
      { q: '10 ms ごとに新しいフレームを作ると、1 秒あたり何フレームですか？', o: ['10', '25', '100', '400'], a: 2,
        why: '1,000 ms ÷ 10 ms = 1 秒あたり 100 フレーム。したがって 10 秒で 1,000 フレームです。' },
      { q: 'スペクトログラムとは何ですか？', o: ['音声の文字起こし', '各フレームの周波数帯ごとのエネルギー：時間 × 周波数の格子', '話者の一覧', '生のサンプルを並べ替えたもの'], a: 1,
        why: '各フレームが帯域エネルギーの列（ここでは 80 個）になります。それらを並べると音の絵になります。' },
      { q: '文字起こしではなく音声トークンを送る価値があるのは、どんなときですか？', o: ['ない：文字起こしが常に優れている', '口調、感情、間、背景音が重要なとき', '音声がとても長いとき', 'トークンを節約したいとき'], a: 1,
        why: 'ここでは文字起こしのほうが約 3.5 倍安いですが、どう話されたかは失われます。長い音声は、たいてい文字起こしのルートを取ります。' }
    ],
    tryit: {
      task: '<code>audio_tokens(sec)</code>（10 ms のフレーム、エンコーダーのストライド 2、アダプターのスタック 4）と、トークン予算に収まれば音声を、そうでなければ文字起こし（毎分 150 語、1 語あたり 1.3 トークン）を送る <code>plan(sec, budget)</code> を書きましょう。予算 4,000 で、10 秒、30 秒、10 分を試します。',
      hint: 'フレーム数 = sec × 1000 ÷ 10。次に 2 で割り、さらに 4 で割ります（整数除算）。テキストトークン数 = sec ÷ 60 × 150 × 1.3。',
      solution: [
        'def audio_tokens(sec, hop_ms=10,',
        '                 stride=2, stack=4):',
        '    frames = int(sec * 1000 / hop_ms)',
        '    return frames // stride // stack',
        'def text_tokens(sec, wpm=150):',
        '    words = sec / 60 * wpm',
        '    return round(words * 1.3)',
        'def plan(sec, budget=4000):',
        '    a = audio_tokens(sec)',
        '    if a <= budget:',
        '        return "audio", a',
        '    return "transcript", text_tokens(sec)',
        'for sec in [10, 30, 600]:',
        '    print(sec, plan(sec))',
        "# 10 ('audio', 125)",
        "# 30 ('audio', 375)",
        "# 600 ('transcript', 1950)"
      ].join('\n'),
      lang: 'python'
    }
  }
});
