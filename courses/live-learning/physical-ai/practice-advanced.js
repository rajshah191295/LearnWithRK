/* Physical AI track — practice for the advanced lessons (advanced.js): 4 quiz questions + 1 Try-it each. */
(function () {
  'use strict';
  window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
    'sensor-fusion': {
      quiz: [
        { q: 'In the <b>predict</b> step, what happens to the variance P?', o: ['It shrinks to (1 − K)P', 'It grows by Q, because motion adds uncertainty', 'It stays the same', 'It becomes equal to R'], a: 1,
          why: '<code>P⁻ = P + Q</code>. Wheels slip and motors are imperfect, so every move makes the robot less sure where it is.' },
        { q: 'The prediction has P⁻ = 0.50 and the GPS has R = 0.80. What is the Kalman gain K?', o: ['0.62', '1.30', '0.38', '0.50'], a: 2,
          why: 'K = P⁻ / (P⁻ + R) = 0.50 / 1.30 ≈ 0.38, so the estimate moves 38% of the way toward the GPS reading.' },
        { q: 'The robot drives through a tunnel for two ticks with no GPS. What does the filter do?', o: ['Runs only the predict step, so the estimate follows odometry and P keeps growing', 'Stops and waits for GPS', 'Reuses the last GPS reading', 'Sets P to zero'], a: 0,
          why: 'With no measurement there is no update. Uncertainty grows each tick, so the next GPS fix gets a larger gain.' },
        { q: 'Why is the fused band narrower than both the prediction band and the GPS band?', o: ['Because the GPS is always right', 'Because Q is subtracted', 'It is not; it lies between them', 'Two independent noisy estimates combined have less variance than either: P = P⁻R / (P⁻ + R)'], a: 3,
          why: '(1 − K)P⁻ = P⁻R / (P⁻ + R), which is smaller than both P⁻ and R. Each source cancels part of the other’s error.' }
      ],
      tryit: {
        task: 'Write <code>kalman_1d(odom, gps, x=0.0, P=0.2, Q=0.3, R=0.8)</code> that returns a list of <code>(x, sigma)</code> after each tick, skipping the update when the reading is <code>None</code>. Check the last value is about <code>(5.17, 0.70)</code> for the lesson’s data. Then try <code>R=0.05</code>: what happens to the gain?',
        hint: 'Each tick: <code>x += u; P += Q</code>. If there is a reading: <code>K = P / (P + R)</code>, <code>x += K * (z - x)</code>, <code>P *= (1 - K)</code>. Sigma is <code>P ** 0.5</code>.',
        solution: [
          'def kalman_1d(odom, gps, x=0.0, P=0.2, Q=0.3, R=0.8):',
          '    out = []',
          '    for u, z in zip(odom, gps):',
          '        x, P = x + u, P + Q               # predict',
          '        if z is not None:',
          '            K = P / (P + R)               # gain',
          '            x, P = x + K * (z - x), (1 - K) * P',
          '        out.append((round(x, 2), round(P ** 0.5, 2)))',
          '    return out',
          '',
          'odom = [1.0] * 5',
          'gps = [1.3, 1.8, None, None, 5.3]',
          'print(kalman_1d(odom, gps)[-1])          # (5.17, 0.7)',
          'print(kalman_1d(odom, gps, R=0.05)[-1])  # K near 1: follows GPS'
        ].join('\n'),
        lang: 'python'
      }
    },

    'robot-learning': {
      quiz: [
        { q: 'What is <b>behaviour cloning</b>?', o: ['Learning by trial and error from a reward', 'Supervised learning that maps states to the actions an expert took in demos', 'Copying the robot’s weights to another robot', 'Planning a path with a map'], a: 1,
          why: 'Demos give (state, action) pairs; the policy is trained to predict the expert’s action for each state.' },
        { q: 'Why do small errors <b>compound</b> in behaviour cloning?', o: ['The robot’s battery runs down', 'The reward is too small', 'Each error moves the robot to a state the demos never covered, where its next action is even worse', 'The demos were too long'], a: 2,
          why: 'The policy was only trained near the expert’s path. Off the path its guesses are poor, so it drifts further each step.' },
        { q: 'What extra data does <b>DAgger</b> collect?', o: ['Expert actions for the states the learned robot actually visited', 'More perfect demos from the same start', 'Random actions', 'Rewards from a simulator'], a: 0,
          why: 'Labelling the robot’s own mistakes teaches it how to steer back, which perfect demos never show.' },
        { q: 'Rewards are +10 at the charger, −5 for a bump and −0.1 per step. An episode reaches the charger in 8 steps. What is its return?', o: ['10', '−0.8', '8', '9.2'], a: 3,
          why: '10 − 8 × 0.1 = 9.2. The step penalty rewards shorter paths.' }
      ],
      tryit: {
        task: 'Simulate drift. Write <code>rollout(gain, wall=0.6, steps=8)</code> that starts at <code>off = 0</code> and each step does <code>off = gain * off + 0.05</code>, stopping if <code>off &gt; wall</code>. Return the list of offsets and whether it crashed. Compare <code>gain=1.5</code> (plain cloning) with <code>gain=0.5</code> (after corrective data).',
        hint: 'A gain above 1 makes each error bigger than the last; below 1 the error settles at <code>0.05 / (1 - gain)</code>.',
        solution: [
          'def rollout(gain, wall=0.6, steps=8):',
          '    off, path = 0.0, []',
          '    for t in range(steps):',
          '        off = gain * off + 0.05',
          '        path.append(round(off, 2))',
          '        if off > wall:',
          '            return path, True       # crashed',
          '    return path, False',
          '',
          'print(rollout(1.5))  # 5 steps, ends at 0.66, True',
          'print(rollout(0.5))  # settles near 0.1, False'
        ].join('\n'),
        lang: 'python'
      }
    },

    'vla-models': {
      quiz: [
        { q: 'What does a vision-language-action model output?', o: ['A caption for the image', 'Action tokens that decode into robot moves', 'A reward score', 'A 3-D map of the room'], a: 1,
          why: 'It reads image and text tokens and writes action tokens — for example dx, dy, dz and grip — one step at a time.' },
        { q: 'Actions use 256 bins over −10 to +10 cm. Which token is dx = −10 cm?', o: ['0', '128', '255', '−10'], a: 0,
          why: 'round((−10 + 10) / 20 × 255) = 0. The lowest value maps to the first bin; +10 cm maps to 255.' },
        { q: 'No robot demo contained an apple, yet the model picks one up. Where does that ability mainly come from?', o: ['A special apple sensor', 'The safety layer', 'The vision-language backbone pre-trained on web images and text', 'Random luck'], a: 2,
          why: 'The backbone already knows what apples and colours look like; robot data mainly teaches how to act.' },
        { q: 'Why keep a hard-coded safety layer even with a strong VLA model?', o: ['To make the model faster', 'Because tokens must be even numbers', 'To translate the instruction', 'A learned model can still output wrong actions, so speed, force, workspace limits and an emergency stop must hold regardless'], a: 3,
          why: 'Safety must not depend on the model being right. Simple, testable rules sit between the model and the motors.' }
      ],
      tryit: {
        task: 'Write <code>to_token(d)</code>, <code>to_cm(tok)</code> and <code>safe(pos, d)</code> for 256 bins over ±10 cm. Check that <code>to_token(-8) == 26</code>, that a round trip loses at most about 0.04 cm, and that <code>safe([15, 28, 5], [0, 0, -10])</code> returns <code>[0, 0, -5]</code>.',
        hint: 'Bin width is 20 / 255 ≈ 0.078 cm, so rounding loses at most half of that. In <code>safe</code>, clamp each value to ±10, then make sure <code>z + dz</code> never goes below 0.',
        solution: [
          'LO, HI, BINS = -10, 10, 256',
          '',
          'def to_token(d):',
          '    return round((d - LO) / (HI - LO) * (BINS - 1))',
          '',
          'def to_cm(tok):',
          '    return LO + tok / (BINS - 1) * (HI - LO)',
          '',
          'def safe(pos, d):',
          '    d = [max(LO, min(HI, v)) for v in d]',
          '    z = max(0, pos[2] + d[2])',
          '    return [d[0], d[1], z - pos[2]]',
          '',
          'print(to_token(-8))                                  # 26',
          'print(max(abs(to_cm(to_token(d / 10)) - d / 10)',
          '          for d in range(-100, 101)))               # ~0.039',
          'print(safe([15, 28, 5], [0, 0, -10]))                # [0, 0, -5]'
        ].join('\n'),
        lang: 'python'
      }
    }
  });
})();
