/* Physics for Programmers track: "Check yourself" quiz and "Try it" task for the Real world lessons (realworld.js).
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches. Numbers match the lessons.
 * Companies are fictional. Building engineering is education only. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'fixed-timestep': {
    quiz: [
      { q: 'Physics uses each frame’s own dt. Players on 60 Hz screens jump lower than on 144 Hz. What is the root cause?', o: ['60 Hz monitors are slower to draw', 'The jump result depends on dt, so different frame rates give different physics', 'Gravity is set per monitor', 'Rounding in the renderer'], a: 1,
        why: 'Time-stepped integration has an error that depends on dt. With a variable dt, each machine runs slightly different physics.' },
      { q: 'With a fixed physics step of 1/120 s, how many steps run in a 16.7 ms (60 Hz) frame, on average?', o: ['1', '0.5', '2', '120'], a: 2,
        why: '16.7 ms / 8.3 ms ≈ 2. The accumulator collects the frame time and runs one step for each 8.3 ms it holds.' },
      { q: 'Why clamp the frame time (for example to 0.1 s) before adding it to the accumulator?', o: ['To stop the spiral of death after a long hitch', 'To make the game run faster', 'To save memory', 'To make physics more accurate'], a: 0,
        why: 'After a long pause, the game would try to run dozens of catch-up steps, making the next frame even later. The clamp limits the catch-up.' },
      { q: 'What is the interpolation alpha used for?', o: ['To change the physics step size', 'To decide which objects collide', 'To pick the frame rate', 'To draw between the last two physics states for smooth motion'], a: 3,
        why: 'alpha = acc / DT says how far the current moment is between two physics steps. Drawing there removes stutter.' }
    ],
    tryit: {
      task: 'Write the accumulator loop. Feed it these frame times (s): <code>[1/60, 1/60, 1/144, 1/144, 1/144, 1/30, 0.25]</code> with <b>DT = 1/120</b> and a <b>0.1 s clamp</b>. Print the steps run and alpha for each frame.',
      hint: 'acc += min(frame, 0.1); then while acc ≥ DT: acc −= DT and count a step. alpha = acc / DT.',
      solution: [
        'DT, acc = 1 / 120, 0.0',
        'frames = [1/60, 1/60, 1/144, 1/144,',
        '          1/144, 1/30, 0.25]',
        'for fr in frames:',
        '    acc += min(fr, 0.1)',
        '    n = 0',
        '    while acc >= DT:',
        '        acc -= DT',
        '        n += 1',
        '    print(n, round(acc / DT, 2))',
        '# steps: 2 2 0 1 1 4 12'
      ].join('\n'),
      lang: 'python'
    }
  },

  'imu-drift': {
    quiz: [
      { q: 'A parked robot’s accelerometer has a bias of 0.02 m/s². After 60 s of double integration, how big is the position error?', o: ['1.2 m', '0.6 m', '3.6 m', '36 m'], a: 3,
        why: 'Position error = ½ · b · t² = 0.5 × 0.02 × 60² = 36 m. (1.2 m/s is the velocity error after 60 s.)' },
      { q: 'If you track for 6 times longer, the bias error in position grows by about…', o: ['36×', '6×', '12×', '2.4×'], a: 0,
        why: 'The error grows with t², and 6² = 36. That is why IMU-only position goes bad so quickly.' },
      { q: 'What is a zero-velocity update (ZUPT)?', o: ['Turning the sensor off', 'Setting velocity to zero when another source says the device is still', 'Doubling the sample rate', 'Removing gravity from the reading'], a: 1,
        why: 'When wheels (or a foot sensor) report standing still, the true velocity is known: zero. Resetting it stops the t² growth.' },
      { q: 'Which combination gave the smallest error in the lesson?', o: ['Raw integration with a faster loop', 'Zero-velocity resets only', 'Bias calibration, resets and floor markers', 'Bias calibration only'], a: 2,
        why: 'Each outside fact removes part of the error. With calibration, resets and markers every 10 s, the error stayed below 0.10 m.' }
    ],
    tryit: {
      task: 'A fictional cleaning robot has a residual bias of <b>0.005 m/s²</b> after calibration. It drives in legs of <b>T seconds</b> and resets velocity at each stop. Find the <b>longest leg</b> that keeps the error of one leg below <b>0.05 m</b>.',
      hint: 'One leg adds ½ · b · T². Solve ½ · b · T² ≤ 0.05 for T, or try T values in a loop.',
      solution: [
        'import math',
        'b, limit = 0.005, 0.05',
        'T = math.sqrt(2 * limit / b)',
        'print(round(T, 2))   # 4.47 s',
        'for T in (2, 4, 4.4, 5):',
        '    print(T, round(0.5 * b * T * T, 3))',
        '# 4 s -> 0.04 m ok, 5 s -> 0.0625 m too big'
      ].join('\n'),
      lang: 'python'
    }
  },

  'resonance': {
    quiz: [
      { q: 'A building has a natural period of 2.0 s and 5% damping. The ground shakes with a 2.0 s period. What is the sway gain?', o: ['1', '2.5', '10', '20'], a: 2,
        why: 'At resonance (r = 1) the gain is 1 / (2ζ) = 1 / 0.1 = 10.' },
      { q: 'What does raising the damping ratio from 0.05 to 0.20 do to the resonance peak?', o: ['Lowers it from 10 to 2.5', 'Moves it to 4 s', 'Raises it', 'Nothing'], a: 0,
        why: 'Gain at resonance ≈ 1 / (2ζ): 10 at ζ = 0.05, 2.5 at ζ = 0.20. Damping turns sway energy into heat.' },
      { q: 'Why does a short burst of shaking at the resonant period do less harm than long shaking?', o: ['Short shaking has no energy', 'The building’s period changes', 'Damping is stronger at first', 'The sway builds up swing by swing, so it needs many cycles to grow'], a: 3,
        why: 'In the lesson the sway was 2.7× after 2 s and 9.6× after 20 s. Each push adds a little; it takes time to reach the peak.' },
      { q: 'How does a tuned mass damper reduce sway?', o: ['It makes the building lighter', 'A mass on its own spring, tuned to the building, swings against it and absorbs energy', 'It stops the ground from moving', 'It changes the building’s height'], a: 1,
        why: 'Tuned to the building’s period, it moves out of phase and drains energy. In the simple model, 2% extra mass cut the peak from 10 to about 6.1.' }
    ],
    tryit: {
      task: 'For a <b>12-floor</b> building, estimate the natural period with the 0.1 s-per-floor rule, then print the gain for ground periods of <b>0.5, 1.0, 1.2, 2.0 and 3.0 s</b> with <b>ζ = 0.05</b>. Which ground period is the most dangerous?',
      hint: 'Tn = 0.1 × 12 = 1.2 s. r = Tn / Tg and gain = 1 / √((1 − r²)² + (2ζr)²).',
      solution: [
        'import math',
        'Tn, zeta = 0.1 * 12, 0.05',
        'def gain(Tg):',
        '    r = Tn / Tg',
        '    d = (1 - r*r)**2 + (2*zeta*r)**2',
        '    return 1 / math.sqrt(d)',
        'for Tg in (0.5, 1.0, 1.2, 2.0, 3.0):',
        '    print(Tg, round(gain(Tg), 2))',
        '# 1.2 s (= Tn) gives 10.0: resonance',
        '# education only: real design needs',
        '# engineers and the official rules'
      ].join('\n'),
      lang: 'python'
    }
  }
});
