/* Physical AI track — "Check yourself" quizzes and "Try it" tasks for the real-world lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'self-driving-stack': {
    quiz: [
      { q: '運転ループの 4 つの段階はどの順序で実行されますか？', o: ['計画 → 認識 → 制御 → 予測', '認識 → 予測 → 計画 → 制御', '制御 → 計画 → 予測 → 認識', '予測 → 認識 → 制御 → 計画'], a: 1,
        why: 'まず何があるかを見て（認識）、次にそれがどこへ動くかを推定し（予測）、経路を選び（計画）、最後にペダルとハンドルを動かします（制御）。' },
      { q: '歩行者が自車線の中心から 4.0 m の位置にいて、1.4 m/s で車線に向かって歩いています。2 秒後にはどこにいますか？', o: ['5.4 m', '2.8 m', '1.2 m', '0 m'], a: 2,
        why: 'x = 4.0 − 1.4 × 2 = 1.2 m。±1.75 m の車線の内側なので、プランナーは対応しなければなりません。' },
      { q: '車は 10 m/s で走行しており、18 m で停止する必要があります。必要な減速度はどれですか？', o: ['約 2.8 m/s²', '約 0.6 m/s²', '約 5.6 m/s²', '約 10 m/s²'], a: 0,
        why: 'a = v² / (2d) = 100 / 36 ≈ 2.78 m/s² で、快適に停止できます。' },
      { q: '各段階の所要時間は 42 + 18 + 25 + 5 ms、予算は 100 ms です。あるサイクルが 130 ms かかった場合、どうすべきですか？', o: ['何もしない。平均はまだ問題ない', 'そのサイクルの制御をスキップする', '次のサイクルを 2 倍の速さで実行する', '障害として扱い、安全なフォールバック指令を使ってログに記録する'], a: 3,
        why: 'サイクルが遅れると、車は古いデータに基づいて動くことになります。ウォッチドッグがそれを検知し、古い計画を信用せずに安全な指令へフォールバックします。' }
    ],
    tryit: {
      task: 'ブレーキの割合（0〜1）を返す <code>decide(v, ped_x, ped_vx, ped_y, lane=1.75, gap=2.0, max_brake=8.0)</code> を書きましょう。車が歩行者に到達する時点での歩行者の x を予測し、それが車線内なら、歩行者の <code>gap</code> メートル手前で止まるようにブレーキをかけます。<code>decide(10, 4.0, -1.4, 20)</code> が約 0.35 になること、遠ざかる歩行者（<code>ped_vx=+1.4</code>）では 0 になることを確認してください。',
      hint: '到達時間は <code>ped_y / v</code> です。予測される x は <code>ped_x + ped_vx * t</code> です。停止距離は <code>ped_y - gap</code>、減速度は <code>v**2 / (2 * d)</code> です。',
      solution: [
        'def decide(v, ped_x, ped_vx, ped_y, lane=1.75, gap=2.0, max_brake=8.0):',
        '    t = ped_y / v                      # when we reach the person',
        '    x = ped_x + ped_vx * t             # where they will be then',
        '    if abs(x) >= lane:',
        '        return 0.0                     # no conflict: keep going',
        '    d = ped_y - gap                    # stop before them',
        '    a = v ** 2 / (2 * d)',
        '    return min(a / max_brake, 1.0)',
        '',
        'print(round(decide(10, 4.0, -1.4, 20), 2))   # 0.35',
        'print(decide(10, 4.0, 1.4, 20))               # 0.0'
      ].join('\n'),
      lang: 'python'
    }
  },

  'robot-fleets': {
    quiz: [
      { q: '空いているロボットは R2（5 ステップ先、80%）、R3（2 ステップ、15%）、R4（4 ステップ、70%）です。ルールは「バッテリー 20% 以上で最も近い空きロボット」です。注文を受けるのはどれですか？', o: ['R3', 'R2', 'R4', '該当なし'], a: 2,
        why: 'R3 が最も近いものの 20% 未満なので除外されます。R2 と R4 では R4 のほうが近い（4 ステップ）です。' },
      { q: '2 台のロボットが同じティックで同じ交差セルに入ろうとしています。予約テーブルはどうしますか？', o: ['両方を進入させてから停止させる', 'セルを 1 台に割り当て、もう 1 台は空くまで待つ', '注文の 1 つを削除する', '両方のロボットに永遠に再計画させる'], a: 1,
        why: '1 つのセルを保持できるのは 1 台だけです。もう 1 台は 1 ティック待つため、衝突とデッドロックの両方を防げます。' },
      { q: '(1, 3) から (5, 3) までのマンハッタン距離はいくつですか？', o: ['4', '3', '5', '16'], a: 0,
        why: '斜め移動のないグリッドで |1 − 5| + |3 − 3| = 4 ステップです。' },
      { q: 'ロボット 1 回の往復は 120 s、ロボットは時間の 25% を充電に使い、ピッキングステーション 1 か所は 30 s ごとに 1 件の注文を処理します。8 台のロボットで 1 時間あたり何件の注文をこなせますか？', o: ['180', '240', '90', '120'], a: 3,
        why: 'ロボットだけなら 8 × 0.75 × 3600 / 120 = 180 件/時をこなせますが、ステーションが 3600 / 30 = 120 件/時に制限します。ステーションがボトルネックです。' }
    ],
    tryit: {
      task: '1 時間あたりの注文数を、ロボットとステーションそれぞれの処理能力の最小値として返す <code>per_hour(robots, trip_s=120, charge=0.25, stations=1, station_s=30)</code> を書きましょう。ステーション 1 か所でロボット 2〜10 台の場合、次にステーション 2 か所の場合の値を表示し、ロボットを増やしても効果がなくなる点を見つけてください。',
      hint: 'ロボットの処理能力は <code>robots * (1 - charge) * 3600 / trip_s</code>、ステーションの処理能力は <code>stations * 3600 / station_s</code> です。2 つの <code>min()</code> を返します。',
      solution: [
        'def per_hour(robots, trip_s=120, charge=0.25, stations=1, station_s=30):',
        '    fleet = robots * (1 - charge) * 3600 / trip_s',
        '    station = stations * 3600 / station_s',
        '    return min(fleet, station)',
        '',
        'for st in (1, 2):',
        '    print(st, [round(per_hour(n, stations=st)) for n in range(2, 11)])',
        '# 1 station: flat at 120 from 6 robots on',
        '# 2 stations: still growing at 10 robots (cap 240)'
      ].join('\n'),
      lang: 'python'
    }
  },

  'physical-ai-safety': {
    quiz: [
      { q: '100 kg のロボットが 3.0 m/s から 1.5 m/s に減速します。運動エネルギーはどう変わりますか？', o: ['半分になる', '変わらない', '4 分の 1 になる', '2 倍になる'], a: 2,
        why: 'エネルギー = ½ m v²。v を半分にするとエネルギーは 4 分の 1 になります（450 J → 112.5 J）。だからこそ、人の近くでの速度制限が非常に重要です。' },
      { q: '非常停止を AI ソフトウェアだけでなくハードウェアでも機能させるべきなのはなぜですか？', o: ['ハードウェアのほうが安いから', 'ソフトウェアがハングやクラッシュしても、ロボットを止められなければならないから', 'ソフトウェアはボタンを読み取れないから', 'ロボットが速くなるから'], a: 1,
        why: '最後の防御層は、それが守るシステムに依存してはいけません。' },
      { q: 'AI が 2.4 m/s と 80 N を要求しています。制限値は 1.5 m/s と 50 N、ロボットはジオフェンスの内側にいて、センサーも正常です。モーターに届くのはどれですか？', o: ['1.5 m/s と 50 N', '2.4 m/s と 80 N', '0 m/s（待機）', '0.5 m/s（路肩に停車）'], a: 0,
        why: '第 2 層が両方の値を制限値に切り詰めます。第 3 層と第 4 層は通過するため、切り詰められた指令が送られます。' },
      { q: '限定展開で 120,000 km を走行し、介入は 24 回でした。目標は介入 1 回あたり 10,000 km です。次にすべきことは？', o: ['今すぐ拡大する：120,000 km は十分多い', 'プログラムを中止する', 'セーフティドライバーを外す', '限定展開を続ける：介入 1 回あたり 5,000 km で目標に届いていない'], a: 3,
        why: '120,000 / 24 = 介入 1 回あたり 5,000 km で、目標の半分です。原因を修正し、拡大する前にテストを続けます。' }
    ],
    tryit: {
      task: '非常停止、速度・力の制限（1.5 m/s、50 N）、ジオフェンス <code>(0, 0, 20, 10)</code>、センサー故障時のフォールバック（0.5 m/s、路肩に停車）の 4 層を持つ <code>safety_filter(cmd, state)</code> を書きましょう。通常のケース、非常停止ボタンが押された場合、次の位置が <code>(21, 4)</code> の場合、<code>sensors_ok=False</code> の場合でテストしてください。',
      hint: '各層を順にチェックし、該当したらすぐ return します。呼び出し側のデータを変更しないよう、最初に <code>cmd</code> をコピー（<code>dict(cmd)</code>）します。',
      solution: [
        'ZONE = (0, 0, 20, 10)',
        '',
        'def safety_filter(cmd, state):',
        '    if state["estop"]:',
        '        return {"speed": 0.0, "mode": "stopped"}',
        '    out = dict(cmd)',
        '    out["speed"] = min(out["speed"], 1.5)',
        '    out["force"] = min(out["force"], 50.0)',
        '    x, y = state["next_pos"]',
        '    if not (ZONE[0] <= x <= ZONE[2] and ZONE[1] <= y <= ZONE[3]):',
        '        return {"speed": 0.0, "mode": "hold"}',
        '    if not state["sensors_ok"]:',
        '        return {"speed": 0.5, "mode": "pull_over"}',
        '    return out',
        '',
        'cmd = {"speed": 2.4, "force": 80.0}',
        'ok = {"estop": False, "next_pos": (12, 4), "sensors_ok": True}',
        'print(safety_filter(cmd, ok))                              # 1.5, 50.0',
        'print(safety_filter(cmd, dict(ok, estop=True)))            # stopped',
        'print(safety_filter(cmd, dict(ok, next_pos=(21, 4))))      # hold',
        'print(safety_filter(cmd, dict(ok, sensors_ok=False)))      # pull_over'
      ].join('\n'),
      lang: 'python'
    }
  }
});
