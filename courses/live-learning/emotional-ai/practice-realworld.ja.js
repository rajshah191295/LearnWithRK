/* Emotional AI track — practice for the real-world lessons (quiz + try it). */
(function () {
  'use strict';
  window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
    'emotion-use-cases': {
      quiz: [
        { q: 'コールセンターのモデルが、ある通話に「frustrated」の印を付けました。次にどうすべきですか？', o: ['通話を自動的に終了する', 'スーパーバイザーにさりげなく知らせ、参加するかどうかは本人が判断する', '顧客のプロフィールに「難しい客」のタグを付ける', '担当者の給与を減らす'], a: 1,
          why: 'スコアはあくまで推定値です。人が聞いて判断します。顧客に対して自動的に何かをすることはなく、顧客の気分について何も保存しません。' },
        { q: '生の frustration スコアが .25、.85、.30 です。3 番目のウィンドウでの直近 3 件の平均はいくつですか？', o: ['0.30', '0.85', '0.47', '0.55'], a: 2,
          why: '(0.25 + 0.85 + 0.30) / 3 = 1.40 / 3 ≈ 0.47 です。平滑化により、1 回の大きな瞬間が控えめな山に変わります。' },
        { q: 'レビューに「Oh great, the app crashed again.」とあります。分類器は信頼度 0.52 で <i>positive</i> と判定しました。最適な扱い方はどれですか？', o: ['肯定的として数える', '削除する', '念のため 2 回数える', '確信度が低いので、人によるレビュー待ちに回す'], a: 3,
          why: '確信度の低いラベル（皮肉や複雑な感情であることが多い）は、数えるのではなく人が読むべきです。' },
        { q: 'ウェルビーイング向けチャットボットについて正しい説明はどれですか？', o: ['軽いケースならセラピストの代わりになる', '支えにはなれるが、危機の兆候は人と相談窓口（ヘルプライン）につなぐ必要がある', 'ユーザーが心を開くよう、ボットであることを隠すべき', 'ユーザーを助けるために症状を診断すべき'], a: 1,
          why: '支援的なボットはセラピーではありません。ボットであることを伝え、診断は避け、危機の兆候は訓練を受けた人と相談窓口にエスカレーションすべきです。' }
      ],
      tryit: {
        task: '直近 <code>k</code> 個のスコアの平均が <code>alert</code> 以上になるインデックスを返す <code>flag_moments(scores, alert=0.65, k=3)</code> を書いてください。<code>CALL = [.25, .85, .30, .60, .80, .75, .45, .30]</code> では <code>[5, 6]</code> を返すはずです。次に、<b>生の</b>スコアでフラグを立てた場合と比べてください。',
        hint: 'インデックス <code>i</code> のウィンドウは <code>scores[max(0, i - k + 1):i + 1]</code> です。その平均を <code>alert</code> と比べます。',
        solution: [
          'def flag_moments(scores, alert=0.65, k=3):',
          '    out = []',
          '    for i in range(len(scores)):',
          '        w = scores[max(0, i - k + 1):i + 1]',
          '        if sum(w) / len(w) >= alert:',
          '            out.append(i)',
          '    return out',
          '',
          'CALL = [.25, .85, .30, .60, .80, .75, .45, .30]',
          'print(flag_moments(CALL))                       # [5, 6]',
          'print([i for i, s in enumerate(CALL) if s >= .65])  # raw: [1, 4, 5]',
          '# raw flags 0:30 — one loud moment, a false alarm'
        ].join('\n'),
        lang: 'python'
      }
    },

    'emotion-ethics': {
      quiz: [
        { q: 'EU AI 法のもとで、禁止されている感情認識の用途はどれですか？', o: ['生産性を評価するために、職場で従業員の感情を推定する', '個人のスマートフォンで使うオプトイン型の気分日記', '製品レビューの肯定的・否定的な件数を数える', 'スペルチェッカー'], a: 0,
          why: 'この法律は、医療上または安全上の理由を除き、職場と教育の場で人の感情を推定することを禁止しています。' },
        { q: 'その禁止の例外は何ですか？', o: ['マーケティングと販売', '生産性とエンゲージメント', '医療上または安全上の理由', 'プライバシーポリシーがあればどんな用途でも'], a: 2,
          why: '例外は医療または安全の目的だけです。それでも、そうしたシステムには慎重な法的レビューと安全策が必要です。' },
        { q: '買い物客が不安そうに見えるときに、店が「ラストチャンス!」のオファーを表示します。これはどの原則に反していますか？', o: ['データ最小化', '操作: 感情を利用して選択を迫る', 'オンデバイス処理', '集計レポート'], a: 1,
          why: '検出した感情状態を使って購入を迫っており、弱っている瞬間につけ込んでいます。' },
        { q: '感情データが機微なデータとして扱われるのはなぜですか？', o: ['常に非常に正確だから', 'サイズが大きく保存コストが高いから', '法律で公開が義務付けられているから', '健康状態や私的な状態を示唆しうるうえ、悪用される可能性があるから'], a: 3,
          why: '感情の推測から、ストレスやうつなどの私的な特性がわかってしまうことがあります。収集は最小限にし、保護し、早めに削除します。' }
      ],
      tryit: {
        task: 'レッスンのチェックを順番に使って <code>"STOP"</code>、<code>"FIX"</code>、<code>"REVIEW"</code>、<code>"GO"</code> のいずれかを返す <code>review(place, purpose, opt_in, explained, mood_sells)</code> を書いてください。次に 7 つ目のアイデアとして、オプトインと明確な通知のもとで<i>安全のために</i>生徒のストレスを検出する学校向けアプリを追加し、実行する前に結果を予想してください。',
        hint: '順序が重要です。例外のない禁止された場所 → STOP、気分を販売に利用 → STOP、オプトインまたは説明がない → FIX、それでも制限された場所 → REVIEW、それ以外 → GO。',
        solution: [
          'LIMITED = ("work", "school")',
          'EXCEPT = ("medical", "safety")',
          '',
          'def review(place, purpose, opt_in, explained, mood_sells):',
          '    if place in LIMITED and purpose not in EXCEPT:',
          '        return "STOP"',
          '    if mood_sells:',
          '        return "STOP"',
          '    if not (opt_in and explained):',
          '        return "FIX"',
          '    if place in LIMITED:',
          '        return "REVIEW"   # exception: legal review + safeguards',
          '    return "GO"',
          '',
          'print(review("work", "productivity", 0, 0, 0))  # STOP',
          'print(review("phone", "self-care", 1, 1, 0))    # GO',
          'print(review("school", "safety", 1, 1, 0))      # REVIEW'
        ].join('\n'),
        lang: 'python'
      }
    },

    'responsible-emotional-ai': {
      quiz: [
        { q: '<b>目的の限定</b>に最も適切に従っている設計はどれですか？', o: ['気分データを今集めて、用途は後で決める', '気分の傾向をユーザー本人のためと広告ターゲティングの両方に使う', 'データはユーザー本人の気分の傾向にだけ使う', '匿名化した気分データをパートナーに販売する'], a: 2,
          why: '明示した目的は 1 つで、新たな同意なしに他の用途には使いません。' },
        { q: '音声を<b>端末上で</b>処理するのはなぜですか？', o: ['生の録音がスマートフォンから出ないので、漏えいや悪用の対象が減るから', 'モデルが必ずより正確になるから', '同意が不要になるから', '個人別のレポートが作りやすくなるから'], a: 0,
          why: 'オンデバイス処理では、最も機微なデータである生の音声がサーバーに送られません。それでも同意は必要です。' },
        { q: 'ある設計のスコアは 3/14 で、0 が 4 つあります。「≥ 11 かつ 0 なし」というルールでは、結果はどうなりますか？', o: ['合格', '監査が済めば合格', '条件付きで合格', '不合格: スコアが低すぎ、欠けている項目もある'], a: 3,
          why: '両方の条件を満たしていません。合計が 11 未満で、4 つの項目がまったく満たされていません。' },
        { q: '不確かな気分の推測を示す最適な方法はどれですか？', o: ['「あなたは悲しんでいます。」', '「少し元気がないようですか？（自信なし） — はい / そうでもない」', '推測を隠して黙って対応する', '大きな赤い文字で「悲しみ 82%」'], a: 1,
          why: '推測は確信度を添えて質問の形で示し、本人が訂正できるようにします。本人の言葉が優先されます。' }
      ],
      tryit: {
        task: '<code>min_group</code> より小さいグループには <code>None</code> を、それ以外には気分ラベルの <code>Counter</code> を返す <code>team_report(moods, min_group=50)</code> を書いてください。次に、<b>必須</b>項目の <code>purpose</code> と <code>opt_in</code> が 2 でなければ合格しないように <code>score(design)</code> を変更してください。レッスンの V1 と V2 でテストします。',
        hint: '<code>must_ok = all(design[k] == 2 for k in ("purpose", "opt_in"))</code> を追加し、合格条件に含めます。',
        solution: [
          'from collections import Counter',
          '',
          'CHECKLIST = ["purpose", "opt_in", "on_device", "aggregate",',
          '             "confidence", "override", "audit"]',
          'MUST = ("purpose", "opt_in")',
          '',
          'def team_report(moods, min_group=50):',
          '    return None if len(moods) < min_group else Counter(moods)',
          '',
          'def score(design):',
          '    total = sum(design[k] for k in CHECKLIST)',
          '    gaps = [k for k in CHECKLIST if design[k] == 0]',
          '    must_ok = all(design[k] == 2 for k in MUST)',
          '    return total, gaps, total >= 11 and not gaps and must_ok',
          '',
          'V1 = dict(purpose=1, opt_in=0, on_device=0, aggregate=0,',
          '          confidence=1, override=0, audit=1)',
          'V2 = dict(purpose=2, opt_in=2, on_device=2, aggregate=2,',
          '          confidence=2, override=2, audit=1)',
          'print(score(V1))                    # (3, [...4 gaps], False)',
          'print(score(V2))                    # (13, [], True)',
          'print(team_report(["low"] * 12))    # None: group too small'
        ].join('\n'),
        lang: 'python'
      }
    }
  });
})();
