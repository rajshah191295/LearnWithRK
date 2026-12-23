/* Fine-Tuning track — practice for the advanced lessons (quiz + try it). Builder B. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'qlora-memory': {
    quiz: [
      { q: '混合精度で Adam を使うフルファインチューニングには、パラメータあたり（活性化を除いて）約何バイト必要ですか？', o: ['2', '4', '16', '64'], a: 2,
        why: '重み (2) + 勾配 (2) + fp32 マスターコピー (4) + Adam の 2 つのモーメント (8) = パラメータあたり 16 バイトです。' },
      { q: 'LoRA で、勾配とオプティマイザーの状態を持つのはどのパラメータですか？', o: ['すべて', '小さなアダプター行列だけ', '埋め込み層だけ', '何もない。LoRA は学習しない'], a: 1,
        why: 'ベースは凍結されています。学習するのは低ランクのアダプターだけなので、勾配と Adam の状態が必要なのもそれらだけです。' },
      { q: 'QLoRA が 4 ビットで保持するのは何ですか？', o: ['アダプター', '勾配', '凍結したベースの重み', '活性化'], a: 2,
        why: '凍結したベースは 4 ビットに量子化され、層ごとに逆量子化されます。アダプターとその勾配は 16 ビットのままです。' },
      { q: '長い文書のときだけ、学習がメモリ不足になります。最も可能性の高い原因は何ですか？', o: ['アダプターのランク', '系列長に応じて増える活性化', 'トークナイザー', '学習率'], a: 1,
        why: '逆伝播のために保存する活性化は、バッチ × 系列長に応じて増えます。勾配チェックポイントや短い系列が役立ちます。' }
    ],
    tryit: {
      task: '学習時のメモリを GB で返す <code>train_gb(params, base_bytes, adapters=0)</code> を書いてください：<code>params × base_bytes</code> + アダプターのパラメータごとに 16 バイト + 活性化 4 GB です。フルファインチューニングにはアダプター 0、ベース 16 バイトを使います。3B モデルについて、フル、LoRA（ベース 2 B）、QLoRA（ベース 0.5 B）の結果を表示してください。後の 2 つはアダプターのパラメータを 10M とします。',
      hint: 'バイト単位で計算し、最後に <code>1e9</code> で割ります。フル：3e9 × 16 + 4e9。LoRA：3e9 × 2 + 1e7 × 16 + 4e9。',
      solution: [
        'GB = 1e9',
        '',
        'def train_gb(params, base_bytes,',
        '             adapters=0):',
        '    b = params * base_bytes',
        '    b += adapters * 16 + 4 * GB',
        '    return round(b / GB, 1)',
        '',
        'P, A = 3e9, 10_000_000',
        'print(train_gb(P, 16))      # 52.0',
        'print(train_gb(P, 2, A))    # 10.2',
        'print(train_gb(P, 0.5, A))  # 5.7'
      ].join('\n'),
      lang: 'python'
    }
  },

  'eval-finetune': {
    quiz: [
      { q: 'ファインチューニングは何と比べるべきですか？', o: ['指示なしの素のベースモデル', '最良のプロンプト（使っているなら RAG も）を付けたベースモデル', '学習時の損失', '昨年のモデル'], a: 1,
        why: 'ファインチューニングは、最も安くて本格的な代替案、つまりよくプロンプトを付けたベースモデルに勝つ必要があります。素のベースと比べると、どんなファインチューニングでも良く見えてしまいます。' },
      { q: '評価用の質問 200 問のうち 30 問が学習データにもあります。どうしますか？', o: ['何もしない。15% にすぎない', 'クリーンな 170 問だけで採点し、その数値を報告する', '同じものをさらに追加する', '学習ステップを減らす'], a: 1,
        why: 'リークした項目が測るのは記憶であって、スキルではありません。取り除く（または別に報告する）ことで、スコアが本当の汎化を示すようになります。' },
      { q: '同じ項目で、ファインチューニングは 32 勝 6 敗でした。6 敗を読むのはなぜですか？', o: ['ノイズだから', 'ファインチューニングで何が壊れたかが分かるから', '評価セットから削除するため', 'スコアを上げるため'], a: 1,
        why: '負けは、ベースが正解しファインチューニング後に不正解になったケースです。副作用を示す最も明確なサインです。' },
      { q: '回帰テストスイートで「安全な拒否」が 14 ポイント下がりました。正しい判断はどれですか？', o: ['リリースする：タスクは改善した', 'リリースを止め、汎用と安全性のデータを加えて再学習する', '安全性のテストを削除する', 'MAX_DROP を 0.15 に上げる'], a: 1,
        why: '安全性に関わる振る舞いの喪失は、リリースを止める後退です。学習データの混合や設定を直し、同じゲートを再実行します。' }
    ],
    tryit: {
      task: '<code>train = ["Reset  PASSWORD", "track my parcel"]</code> と <code>evals = [("reset password", "acct"), ("refund please", "bill")]</code> が与えられたとき、<code>norm(t)</code> を書き、正規化したテキストが学習セットにない評価項目だけを残してください。クリーンな項目の数を表示します。',
      hint: '<code>" ".join(t.lower().split())</code> で小文字にし、空白をまとめます。先に、正規化した学習テキストの集合を作ります。',
      solution: [
        'def norm(t):',
        '    return " ".join(t.lower().split())',
        '',
        'train = ["Reset  PASSWORD",',
        '         "track my parcel"]',
        'evals = [("reset password", "acct"),',
        '         ("refund please", "bill")]',
        '',
        'seen = {norm(t) for t in train}',
        'clean = [(x, y) for x, y in evals',
        '         if norm(x) not in seen]',
        'print(len(clean), clean)',
        '# 1 [(\'refund please\', \'bill\')]'
      ].join('\n'),
      lang: 'python'
    }
  },

  'synthetic-data': {
    quiz: [
      { q: '合成データからほぼ重複を除くのはなぜですか？', o: ['長すぎるから', '教師が同じことを繰り返し、重複があるとモデルが少数のパターンを過剰に学習するから', 'JSON を壊すから', 'いつも間違っているから'], a: 1,
        why: '教師モデルは、少し変えただけの同じアイデアをよく生成します。それをすべて残すと、学習が少数のパターンに偏ります。' },
      { q: '2 回目のラベル付けで、ある項目に別のラベルが付きました。最も安全な対応はどれですか？', o: ['最初のラベルを残す', 'その項目を削除する', '両方のコピーを残す', 'ラベルのセットを変える'], a: 1,
        why: '不一致は、テキストが不明瞭か、ラベルが間違っていることを意味します。候補が多ければ、削除するコストは小さくて済みます。' },
      { q: '合成した例を絶対に入れてはいけない場所はどこですか？', o: ['学習セット', '評価セット', 'レビュー用のサンプル', 'データのログ'], a: 1,
        why: '合成データで採点されるモデルは、自分の教師に採点されているのと同じです。評価セットは実際の例で構成しましょう。' },
      { q: '残した項目の 44% が “billing” ラベルです。最も役立つのはどれですか？', o: ['もっと長く学習する', 'ラベルに上限を設け、少ないラベルのシードを増やす', '少ないラベルを削除する', '学習率を下げる'], a: 1,
        why: '教師は簡単でよくあるケースに偏ります。上限を設け、少ないラベルのシードを加えると、バランスの取れた学習セットになります。' }
    ],
    tryit: {
      task: '次の候補をフィルタリングしてください：ラベルが <code>{"bill", "ship"}</code> に含まれ、3〜20 語で、単語集合のキーがまだ出てきていない場合だけ dict を残します。残ったテキストを表示してください。<code>cands = [{"text": "where is my parcel", "label": "ship"}, {"text": "my parcel is where", "label": "ship"}, {"text": "refund", "label": "bill"}, {"text": "charged twice this month", "label": "bill"}, {"text": "hello there friend", "label": "chat"}]</code>',
      hint: 'キー：<code>" ".join(sorted(set(t.lower().split())))</code>。ラベル、長さ、キーの順に確認します。',
      solution: [
        'LABELS = {"bill", "ship"}',
        '',
        'def key(t):',
        '    w = sorted(set(t.lower().split()))',
        '    return " ".join(w)',
        '',
        'keep, seen = [], set()',
        'for c in cands:',
        '    n = len(c["text"].split())',
        '    if c["label"] not in LABELS:',
        '        continue',
        '    if not 3 <= n <= 20:',
        '        continue',
        '    k = key(c["text"])',
        '    if k not in seen:',
        '        seen.add(k)',
        '        keep.append(c["text"])',
        'print(keep)',
        '# [\'where is my parcel\',',
        '#  \'charged twice this month\']'
      ].join('\n'),
      lang: 'python'
    }
  }
});
