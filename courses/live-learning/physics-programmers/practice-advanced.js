/* Physics for Programmers track: "Check yourself" quiz and "Try it" task for the Advanced lessons (advanced.js).
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches. Numbers match the lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'integrators': {
    quiz: [
      { q: 'On the spring test bench (dt = 0.1), by how much does explicit Euler multiply the energy each step?', o: ['It stays exactly the same', '(1 + dt²), so 1% per step', '(1 − dt), so it shrinks', 'It doubles every step'], a: 1,
        why: 'For this oscillator, explicit Euler multiplies the energy by (1 + dt²) = 1.01 every step, so after 200 steps it is 1.01²⁰⁰ ≈ 7.3 times larger.' },
      { q: 'What is the only change from explicit Euler to semi-implicit Euler?', o: ['A smaller dt', 'Four force samples per step', 'Using the new velocity to update the position', 'Adding damping'], a: 2,
        why: 'Update v first, then use that new v to move x. Same cost, but the energy stays bounded instead of growing.' },
      { q: 'Which integrator needs four force evaluations per step?', o: ['RK4', 'Velocity Verlet', 'Semi-implicit Euler', 'Explicit Euler'], a: 0,
        why: 'RK4 samples the slope four times per step. It is very accurate for smooth problems but costs about four times as much per step.' },
      { q: 'What is a quick, general way to catch a bad integrator in a mechanics simulation?', o: ['Check the frame rate', 'Look at one frame', 'Make the objects heavier', 'Plot a quantity that should be conserved, such as total energy, over a long run'], a: 3,
        why: 'Energy (or momentum) should stay constant in a closed system. Steady growth or decay shows an integration problem.' }
    ],
    tryit: {
      task: 'Simulate a ball in a <b>circular orbit</b>: a = −x / r³ (unit gravity), start at (1, 0) with velocity (0, 1), dt = 0.01, for 10 orbits. Compare the final radius with <b>explicit Euler</b> and <b>semi-implicit Euler</b>.',
      hint: 'One orbit takes 2π time units, so 10 orbits ≈ round(20π / dt) steps. Explicit: update x and v from old values; semi-implicit: v first.',
      solution: [
        'import math',
        'def run(semi, dt=0.01):',
        '    x, y, vx, vy = 1.0, 0.0, 0.0, 1.0',
        '    for _ in range(round(20 * math.pi / dt)):',
        '        r3 = (x*x + y*y) ** 1.5',
        '        ax, ay = -x / r3, -y / r3',
        '        if semi:',
        '            vx += ax*dt; vy += ay*dt',
        '            x += vx*dt; y += vy*dt',
        '        else:',
        '            x, y = x + vx*dt, y + vy*dt',
        '            vx += ax*dt; vy += ay*dt',
        '    return math.hypot(x, y)',
        'print(run(False), run(True))',
        '# explicit drifts out (~1.65); semi ~1.0'
      ].join('\n'),
      lang: 'python'
    }
  },

  'collisions': {
    quiz: [
      { q: 'Ball A (2 kg, 3 m/s) hits ball B (1 kg, at rest) elastically. What are their velocities after?', o: ['A 1 m/s, B 4 m/s', 'A 0 m/s, B 3 m/s', 'A 1.5 m/s, B 3 m/s', 'A 2 m/s, B 2 m/s'], a: 0,
        why: 'The 1-D elastic formulas give 1 and 4 m/s. Check: momentum 2·1 + 1·4 = 6 and energy 1 + 8 = 9 J, both as before.' },
      { q: 'Which quantity is conserved in every collision between two balls, elastic or not?', o: ['Kinetic energy', 'Speed of each ball', 'Total momentum', 'Velocity of the heavier ball'], a: 2,
        why: 'With no outside force, total momentum is conserved. Kinetic energy is only conserved when e = 1.' },
      { q: 'At 50 m/s and 60 fps, an object moves 0.83 m per frame and passes through a 0.1 m wall. What is this called?', o: ['Jitter', 'Tunnelling', 'Resonance', 'Aliasing'], a: 1,
        why: 'The object is never inside the wall at a check, so the collision is missed. Substeps or continuous (swept) collision detection fix it.' },
      { q: 'Your game checks every pair of 2,000 objects each frame and runs slowly. What is the standard fix?', o: ['Check only every other frame', 'Use a bigger dt', 'Make the objects smaller', 'Use a broad phase (grid or tree) to find nearby pairs first'], a: 3,
        why: '2,000 objects make about 2 million pairs. A broad phase quickly rules out far-apart pairs, so only a few exact tests are needed.' }
    ],
    tryit: {
      task: 'Write <code>collide(m1, v1, m2, v2, e)</code> for a 1-D collision with restitution e. Test it with (2, 3, 1, 0, 1.0) and (2, 3, 1, 0, 0.5), and print the momentum before and after each time.',
      hint: 'w1 = (p − m2·e·(v1 − v2)) / (m1 + m2) and w2 = (p + m1·e·(v1 − v2)) / (m1 + m2), where p is the total momentum.',
      solution: [
        'def collide(m1, v1, m2, v2, e):',
        '    p = m1*v1 + m2*v2',
        '    w1 = (p - m2*e*(v1 - v2)) / (m1 + m2)',
        '    w2 = (p + m1*e*(v1 - v2)) / (m1 + m2)',
        '    return w1, w2',
        'for e in (1.0, 0.5):',
        '    w1, w2 = collide(2, 3, 1, 0, e)',
        '    print(w1, w2, 2*3 + 1*0, 2*w1 + 1*w2)',
        '# 1.0 4.0 6 6.0 | 1.5 3.0 6 6.0'
      ].join('\n'),
      lang: 'python'
    }
  },

  'waves': {
    quiz: [
      { q: 'A string grid has dx = 0.0125 m and wave speed c = 10 m/s. What is the largest stable dt for this scheme?', o: ['0.0125 s', '0.01 s', '0.00125 s', '0.125 s'], a: 2,
        why: 'Stability needs C = c·dt/dx ≤ 1, so dt ≤ dx / c = 0.0125 / 10 = 0.00125 s.' },
      { q: 'A pulse hits a fixed end of the string. What comes back?', o: ['The same pulse, upside down', 'Nothing, it is absorbed', 'The same pulse, the right way up', 'Two smaller pulses'], a: 0,
        why: 'The fixed end cannot move, so the reflection is inverted. A free end reflects it the right way up.' },
      { q: 'You halve dx for more detail and keep dt. The simulation explodes. Why?', o: ['The string got heavier', 'The Courant number doubled and passed 1', 'There are too many points for Python', 'The wave speed halved'], a: 1,
        why: 'C = c·dt/dx doubles when dx halves. Halve dt too, to keep C ≤ 1.' },
      { q: 'A 1 m string fixed at both ends has wave speed 10 m/s. What is the frequency of its first standing wave?', o: ['10 Hz', '20 Hz', '2.5 Hz', '5 Hz'], a: 3,
        why: 'f₁ = c / (2L) = 10 / 2 = 5 Hz. The wavelength is 2 m, and v = f · λ = 5 × 2 = 10 m/s.' }
    ],
    tryit: {
      task: 'Write a function that returns the largest stable <b>dt</b> for a string with N points, length L and wave speed c (C = 1). Then print the first three standing-wave frequencies for <b>L = 0.65 m</b>, <b>c = 143 m/s</b> (a fictional guitar string).',
      hint: 'dx = L / (N − 1) and dt = dx / c. Standing waves: f_n = n · c / (2L).',
      solution: [
        'def max_dt(N, L, c):',
        '    dx = L / (N - 1)',
        '    return dx / c        # C = 1',
        'print(max_dt(81, 1.0, 10.0))   # 0.00125',
        'L, c = 0.65, 143.0',
        'for n in (1, 2, 3):',
        '    print(n, round(n * c / (2 * L), 1))',
        '# 1 110.0 | 2 220.0 | 3 330.0'
      ].join('\n'),
      lang: 'python'
    }
  }
});
