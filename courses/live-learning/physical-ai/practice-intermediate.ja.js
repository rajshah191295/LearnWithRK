/* Physical AI track — "Check yourself" quizzes and "Try it" tasks for the intermediate lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'path-planning': {
    quiz: [
      { q: 'プランナーが A* を実行する前に障害物を <b>膨張</b> させるのはなぜですか？', o: ['地図の画像を見やすくするため', 'ロボットを 1 つの点として計画できるようにするため。空きセルはどれもロボットの中心にとって安全な場所になる', 'A* が展開するセルを減らすため', 'LiDAR は常に障害物を小さく計測するから'], a: 1,
        why: 'すべての障害物をロボットの半径分だけ膨らませることで、ロボットの大きさを地図側に移せます。あとは、ロボットの中心を空きセルに保つだけで済みます。' },
      { q: 'ロボットの半径は 0.4 m で、各セルも 0.4 m です。2 つの棚の間の隙間は 2 セル分の幅です。膨張後はどうなりますか？', o: ['隙間は 2 セル幅のまま', '隙間が 4 セルに広がる', '隙間がふさがる。それぞれの棚が隙間側に 1 セル膨らむ', '棚が地図から消える'], a: 2,
        why: '各棚は ceil(0.4 / 0.4) = 1 セル膨らむので、隙間の 2 セルはどちらも通れなくなります。幅 0.8 m のロボットが 0.8 m の隙間に入れば、両側の棚に触れてしまいます。' },
      { q: 'レッスンの <code>smooth()</code> 関数は何をしますか？', o: ['小さすぎる障害物を取り除く', '経路にセルを追加して密にする', '別のヒューリスティックで A* を再実行する', '各点から、通れないセルに触れずに直線で到達できる、最も先の点へジャンプする'], a: 3,
        why: 'ロボットが本当に曲がらなければならない点だけを残すので、18 回の小さなグリッド移動が 3 本の直線区間になります。' },
      { q: '計画した通路に台車が止まっています。ロボットはどうすべきですか？', o: ['台車を地図に追加して膨張させ、現在地から A* を再実行する', 'そのまま進む。計画はすでに確認済み', 'スタート地点に戻り、そこから計画し直す', '止まったまま人を待ち続ける'], a: 0,
        why: '再計画は、更新された地図を使ってロボットの現在位置から始めます。実際のロボットは、これを 1 秒間に何度も行います。' }
    ],
    tryit: {
      task: '文字列のリストとして保存されたグリッド（<code>"#"</code> = 占有、<code>"."</code> = 空き）に対する <code>inflate(grid, r)</code> を書きましょう。<code>"#"</code> から <code>r</code> セル以内（縦横両方向、正方形）のセルはすべて通れなくなります。通れないセルを 1、空きを 0 とするリストのリストを返し、<code>r = 1</code> で膨張させる前後に空きセルがいくつ残るかを表示します。',
      hint: '占有セル <code>(y, x)</code> をすべてループし、さらに <code>dy</code> と <code>dx</code> を <code>-r</code> から <code>r</code> までループします。セルを 1 にする前に、<code>y + dy</code> と <code>x + dx</code> がグリッド内にあることを確認します。',
      solution: [
        'MAP = ["#########",',
        '       "#.......#",',
        '       "#..##...#",',
        '       "#.......#",',
        '       "#########"]',
        '',
        'def inflate(grid, r):',
        '    h, w = len(grid), len(grid[0])',
        '    out = [[1 if ch == "#" else 0 for ch in row] for row in grid]',
        '    for y in range(h):',
        '        for x in range(w):',
        '            if grid[y][x] != "#":',
        '                continue',
        '            for dy in range(-r, r + 1):',
        '                for dx in range(-r, r + 1):',
        '                    yy, xx = y + dy, x + dx',
        '                    if 0 <= yy < h and 0 <= xx < w:',
        '                        out[yy][xx] = 1',
        '    return out',
        '',
        'free = lambda g: sum(row.count(0) for row in g)',
        'print(free(inflate(MAP, 0)), free(inflate(MAP, 1)))   # 19 1'
      ].join('\n'),
      lang: 'python'
    }
  },

  'pid-control': {
    quiz: [
      { q: '<b>P のみ</b> の制御器（Kp = 2）を持つドローンが、支えるのに指令値 2 が必要な荷物を運んでいます。どこで落ち着きますか？', o: ['ちょうど目標の位置', '目標の 1 m 下。P が 2 を出力するには 1 m の誤差が必要なため', '目標より上', '上昇が止まらない'], a: 1,
        why: 'P は Kp × 誤差を出力します。Kp = 2 で 2 を出力するには誤差が 1 m 必要なので、ドローンは 1 m 手前でホバリングします。' },
      { q: 'P が残す定常偏差を取り除くのはどの項ですか？', o: ['D。変化に反応するから', 'Kp を大きくすれば必ず完全に取り除ける', 'I。誤差がゼロになるまで誤差を積算し続けるから', 'どれでもない。定常偏差は決して取り除けない'], a: 2,
        why: '誤差が少しでも残っている間は積分値が増え続けるので、誤差がなくなるまで押す力が大きくなり続けます。レッスンでは、最終的に I が荷物全体を支えました。' },
      { q: '<b>D</b> 項の主な役割は何ですか？', o: ['動きを減衰させる。誤差が急速に縮んでいるときにブレーキをかけ、オーバーシュートを抑える', '荷物の重さを支える', '制御器のあらゆる反応を遅くする', '高度をより正確に計測する'], a: 0,
        why: 'D は誤差の変化率を使います。ドローンが目標に向かって急接近すると、D がオーバーシュートする前に押し戻します。' },
      { q: 'レッスンでは、誤差が 2 m 未満のときだけ積分値を積算しました。なぜですか？', o: ['メモリを節約するため', 'センサーが 2 m 未満では正確でないから', 'ドローンを速く上昇させるため', 'アンチワインドアップ。長い上昇中に積算値が溜まり、大きなオーバーシュートを起こすのを防ぐため'], a: 3,
        why: '積分ワインドアップは PID の典型的な問題です。積分値を制限したり、積分する条件を限定したりすることで、上昇中に I 項が巨大な押す力を溜め込むのを防ぎます。' }
    ],
    tryit: {
      task: '<code>kp*e + ki*integral + kd*derivative</code> を返す <code>update(error, dt)</code> を持つ <code>PID</code> クラスを書きましょう。これを使って台車の <b>速度</b> を 2 m/s に保ちます。各ステップで <code>speed += (u - 0.5 * speed) * dt</code>（0.5 は抵抗）とします。0.05 秒のステップを 200 回実行し、P のみ（<code>kp=2</code>）と PI（<code>kp=2, ki=1</code>）の最終速度を表示します。',
      hint: '<code>integral</code> と <code>prev</code>（前回の誤差）をオブジェクトに保存します。最初の微分値が 0 になるよう、<code>prev</code> は最初 <code>None</code> にしておきます。P のみでは 2.0 m/s に届かず、PI ではおよそ 2.0 m/s に達するはずです。',
      solution: [
        'class PID:',
        '    def __init__(self, kp, ki=0.0, kd=0.0):',
        '        self.kp, self.ki, self.kd = kp, ki, kd',
        '        self.integral, self.prev = 0.0, None',
        '',
        '    def update(self, err, dt):',
        '        self.integral += err * dt',
        '        deriv = 0.0 if self.prev is None else (err - self.prev) / dt',
        '        self.prev = err',
        '        return self.kp * err + self.ki * self.integral + self.kd * deriv',
        '',
        'def run(pid, target=2.0, dt=0.05, steps=200):',
        '    speed = 0.0',
        '    for _ in range(steps):',
        '        u = pid.update(target - speed, dt)',
        '        speed += (u - 0.5 * speed) * dt',
        '    return speed',
        '',
        'print(round(run(PID(2)), 2))         # 1.6: P alone stops short',
        'print(round(run(PID(2, ki=1)), 2))   # about 2.0: I removes the error'
      ].join('\n'),
      lang: 'python'
    }
  },

  'sim-to-real': {
    quiz: [
      { q: 'ロボットをまずシミュレーションで学習させる理由 <b>ではない</b> ものはどれですか？', o: ['多数の複製を実時間より速く実行できる', '衝突しても実際のハードウェアが壊れない', 'シミュレーションは現実世界の完璧なコピーである', 'リセットが一瞬で、コストもかからない'], a: 2,
        why: 'シミュレーションは決して完璧ではありません。その違いこそが、このレッスンで扱うリアリティギャップです。' },
      { q: 'あるポリシーが固定されたシミュレーターでは 96.8% なのに、実機では 42% でした。これを何と呼びますか？', o: ['リアリティギャップ', 'テストセットへの過学習', '積分ワインドアップ', '破滅的忘却'], a: 0,
        why: 'ポリシーは、摩擦・照明・ノイズの水準がそれぞれ 1 通りに決まった世界を学習しました。現実世界はそれと異なるため、成功率が下がります。' },
      { q: '<b>ドメインランダム化</b> は何をしますか？', o: ['テストごとにランダムなロボットを選ぶ', '学習データの順序をシャッフルするだけ', '最終的なポリシーの重みにランダムなノイズを加える', '学習の各エピソードで、現実世界を含む範囲から物理・見た目の設定を新たに抽出する'], a: 3,
        why: 'ポリシーが多くの異なる世界で機能するなら、現実世界もその範囲から取り出したサンプルの 1 つにすぎないように見えます。' },
      { q: 'ランダム化の後、シミュレーションでの成功率は 96.8% から 91.2% に下がり、実機での成功率は 42% から 84% に上がりました。これは良い結果ですか？', o: ['いいえ。シミュレーションのスコアは決して下がってはいけない', 'はい。シミュレーションのタスクが難しくなっただけで、重要なのは実機の結果である', 'いいえ。範囲が狭すぎたことを意味します', 'シミュレーションのテストを増やさないと判断できません'], a: 1,
        why: '多様な世界で学習・テストするのは難しいため、シミュレーションのスコアは少し下がります。目標は実機であり、そこではギャップが 54.8 ポイントから 7.2 ポイントに縮まりました。' }
    ],
    tryit: {
      task: '各設定について <code>(low, high)</code> の範囲から一様に 1 つずつ乱数を引き、その値を持つ dict を返す <code>sample_world(ranges)</code> を書きましょう。次に、実環境の値が学習時の範囲の<b>外</b>にある設定の名前を返す <code>covers(ranges, real)</code> を書きます。摩擦 (0.3, 1.2)、照明 (0.5, 1.6)、ノイズ (0, 3) と、摩擦 0.45、照明 1.8、ノイズ 2.2 の実環境でテストしてください。',
      hint: '<code>random.uniform(low, high)</code> で値を 1 つ引きます。<code>covers</code> では <code>ranges.items()</code> をループし、<code>not low &lt;= real[name] &lt;= high</code> となる名前を残します。',
      solution: [
        'import random',
        '',
        'RANGES = {"friction": (0.3, 1.2), "light": (0.5, 1.6), "noise": (0.0, 3.0)}',
        'REAL = {"friction": 0.45, "light": 1.8, "noise": 2.2}',
        '',
        'def sample_world(ranges):',
        '    return {k: random.uniform(lo, hi) for k, (lo, hi) in ranges.items()}',
        '',
        'def covers(ranges, real):',
        '    return [k for k, (lo, hi) in ranges.items()',
        '            if not lo <= real[k] <= hi]',
        '',
        'for _ in range(3):',
        '    print(sample_world(RANGES))   # a new world each episode',
        'print(covers(RANGES, REAL))       # [\'light\']: widen that range'
      ].join('\n'),
      lang: 'python'
    }
  }
});
