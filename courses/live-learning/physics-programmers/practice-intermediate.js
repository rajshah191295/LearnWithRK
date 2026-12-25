/* Physics for Programmers track: "Check yourself" quiz and "Try it" task for the Intermediate lessons (intermediate.js).
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches. Numbers match the lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'projectile': {
    quiz: [
      { q: 'A ball is launched at 20 m/s and 45°. Ignoring air, which part of its velocity stays the same during the flight?', o: ['vy', 'vx', 'Both', 'Neither'], a: 1,
        why: 'Gravity only acts vertically, so vx stays 14.14 m/s the whole flight while vy changes by −9.8 m/s every second.' },
      { q: 'On flat ground with no air, which pair of launch angles gives the same range?', o: ['20° and 40°', '30° and 45°', '45° and 90°', '30° and 60°'], a: 3,
        why: 'Range depends on sin(2θ), and sin(60°) = sin(120°). Angles that add up to 90° give the same range (35.35 m at 20 m/s).' },
      { q: 'At the top of a projectile’s path, what is vy?', o: ['Zero', 'The same as vx', 'Its largest value', '−9.8 m/s'], a: 0,
        why: 'vy changes sign at the top: up before, down after. For an instant it is zero, which is how the peak height formula vy² / (2g) is found.' },
      { q: 'Your code calls math.sin(45) and gets a strange range. Why?', o: ['Python cannot do trigonometry', 'g should be positive', 'math.sin expects radians, so 45 is read as 45 radians', 'The angle must be negative'], a: 2,
        why: 'Python’s math functions use radians. Convert with math.radians(45) first.' }
    ],
    tryit: {
      task: 'A game turret fires shells at <b>25 m/s</b>. Write a function that returns the <b>low launch angle</b> (in degrees) to hit a target <b>40 m</b> away on flat ground, or <code>None</code> if it is out of reach. Try 40 m and 70 m.',
      hint: 'sin(2θ) = d · g / v². If that value is above 1, there is no solution. Otherwise θ = asin(s) / 2.',
      solution: [
        'import math',
        'def low_angle(d, v=25.0, g=9.8):',
        '    s = d * g / v**2',
        '    if s > 1:',
        '        return None    # out of reach',
        '    return math.degrees(math.asin(s)) / 2',
        'print(round(low_angle(40), 1))  # 19.4',
        'print(low_angle(70))            # None'
      ].join('\n'),
      lang: 'python'
    }
  },

  'air-drag': {
    quiz: [
      { q: 'Quadratic drag is F = k · v². If an object goes twice as fast, how does the drag change?', o: ['It doubles', 'It stays the same', 'It halves', 'It becomes four times larger'], a: 3,
        why: 'Drag grows with the square of speed: (2v)² = 4v². This is why drag matters so much more at high speed.' },
      { q: 'What is happening at terminal velocity?', o: ['The object stops', 'Drag equals weight, so the net force and acceleration are zero', 'Gravity switches off', 'Drag is larger than weight'], a: 1,
        why: 'The object keeps falling at a steady speed. The forces balance, so the velocity no longer changes.' },
      { q: 'With m = 1 kg, g = 9.8 m/s² and k = 0.025 kg/m, what is the terminal velocity?', o: ['19.8 m/s', '39.2 m/s', '9.8 m/s', '392 m/s'], a: 0,
        why: 'v = √(m·g / k) = √(9.8 / 0.025) = √392 ≈ 19.8 m/s. Note the square root.' },
      { q: 'Why write drag as k · v · |v| instead of k · v²?', o: ['It is faster to compute', 'It gives a bigger number', 'So the drag always points against the velocity, even when v is negative', 'Python cannot square negative numbers'], a: 2,
        why: 'v² is always positive, so it would push the wrong way when the object moves in the negative direction. v·|v| keeps the sign of v.' }
    ],
    tryit: {
      task: 'A <b>0.45 kg</b> ball with drag constant <b>k = 0.006 kg/m</b> is dropped. Simulate 10 s with <b>dt = 0.01</b> and print its speed every 2 s. Compare the final speed with √(m·g / k).',
      hint: 'Down is positive: a = g − k·v·|v| / m. Print when i is a multiple of 200.',
      solution: [
        'm, g, k = 0.45, 9.8, 0.006',
        'v, dt = 0.0, 0.01',
        'for i in range(1, 1001):',
        '    a = g - k * v * abs(v) / m',
        '    v += a * dt',
        '    if i % 200 == 0:',
        '        print(i // 100, round(v, 2))',
        'print(round((m * g / k) ** 0.5, 2))  # 27.11'
      ].join('\n'),
      lang: 'python'
    }
  },

  'springs': {
    quiz: [
      { q: 'A spring with k = 20 N/m is stretched 0.1 m to the right. What force does it apply?', o: ['2.0 N to the right', '0.2 N to the left', '2.0 N to the left', '200 N to the left'], a: 2,
        why: 'F = −k · x = −20 × 0.1 = −2.0 N. The minus sign means it pulls back toward the rest position (to the left).' },
      { q: 'You pull the block twice as far before letting go. What happens to the period?', o: ['It stays the same', 'It doubles', 'It halves', 'It grows by √2'], a: 0,
        why: 'T = 2π · √(m / k) does not include the amplitude. A bigger pull gives a bigger swing at the same period.' },
      { q: 'The mass becomes 4× larger (k unchanged). What happens to the period?', o: ['It becomes 4× longer', 'It doubles', 'It stays the same', 'It halves'], a: 1,
        why: 'T grows with √m, and √4 = 2. In the lesson 0.5 kg gave 0.99 s and 2 kg gave 1.99 s.' },
      { q: 'Your spring simulation’s swing slowly grows, with no damping and no outside push. What is the likely cause?', o: ['k is too small', 'The mass is negative', 'Too much damping', 'Explicit Euler adds energy every step'], a: 3,
        why: 'Explicit Euler gains energy on oscillators. Semi-implicit Euler (velocity first) or Verlet keep the energy bounded.' }
    ],
    tryit: {
      task: 'Build a UI “spring” for a menu panel: position x moves toward a <b>target of 300 px</b> from 0 with <b>k = 170</b>, <b>c = 26</b>, <b>m = 1</b>, dt = 1/60 s. Print x every 10 frames for 1 s. Does it overshoot?',
      hint: 'The spring force uses the distance to the target: F = −k·(x − target) − c·v. Use semi-implicit Euler.',
      solution: [
        'k, c, m = 170.0, 26.0, 1.0',
        'x, v, target, dt = 0.0, 0.0, 300.0, 1 / 60',
        'for frame in range(1, 61):',
        '    a = (-k * (x - target) - c * v) / m',
        '    v += a * dt',
        '    x += v * dt',
        '    if frame % 10 == 0:',
        '        print(frame, round(x, 1))',
        '# zeta = 26 / (2*sqrt(170)) ~ 1.0:',
        '# it settles with almost no overshoot'
      ].join('\n'),
      lang: 'python'
    }
  }
});
