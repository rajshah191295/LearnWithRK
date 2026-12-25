/* Physics for Programmers track: "Check yourself" quiz and "Try it" task for the Foundations lessons (core.js).
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches. Numbers match the lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'game-loop': {
    quiz: [
      { q: 'A ball at x = 3 m moves at v = 4 m/s. After one update with dt = 0.25 s, where is it?', o: ['3.25 m', '4 m', '7 m', '12 m'], a: 1,
        why: 'x += v · dt = 3 + 4 × 0.25 = 4 m. The update adds the distance travelled in one time step, not the whole velocity.' },
      { q: 'A game moves a sprite by 2 pixels every frame, with no dt. What happens on a 120 Hz screen compared with 60 Hz?', o: ['Nothing changes', 'It moves half as fast', 'It moves twice as fast', 'It stutters but covers the same distance'], a: 2,
        why: 'Twice as many frames per second means twice as many 2-pixel moves. Multiplying by dt makes the speed independent of the frame rate.' },
      { q: 'What does the slope of a position–time (x–t) graph tell you?', o: ['The velocity', 'The acceleration', 'The distance from the start', 'The frame rate'], a: 0,
        why: 'Slope = Δx / Δt, which is the velocity. In the lesson, 8 m in 4 s gave a slope of 2 m/s.' },
      { q: 'A ball has v = −3 m/s. What is its speed?', o: ['−3 m/s', '0 m/s', '9 m/s', '3 m/s'], a: 3,
        why: 'Speed is the size of the velocity, |v| = 3 m/s. The minus sign only says the direction (to the left).' }
    ],
    tryit: {
      task: 'A drone at the fictional company Sorabin flies along a corridor at <b>1.5 m/s</b>. Write a loop with <b>dt = 0.1 s</b> that prints the time and position until the drone reaches <b>6 m</b>. How long does it take?',
      hint: 'Keep x and t, update both inside a while loop, and stop when x reaches 6. Round the printed values, because 0.1 is not exact in binary.',
      solution: [
        'x, v, dt, t = 0.0, 1.5, 0.1, 0.0',
        'while x < 6.0 - 1e-9:',
        '    x += v * dt',
        '    t += dt',
        '    print(round(t, 1), round(x, 2))',
        '# ... 4.0 6.0  -> 4.0 s (= 6 / 1.5)'
      ].join('\n'),
      lang: 'python'
    }
  },

  'gravity-fall': {
    quiz: [
      { q: 'With up as positive, what sign should g have in the code?', o: ['Positive, +9.8', 'Negative, −9.8', 'Zero while falling', 'It depends on the mass'], a: 1,
        why: 'Gravity points down. If up is positive, the acceleration is −9.8 m/s². The mass does not matter for free fall without drag.' },
      { q: 'In semi-implicit Euler, which comes first in each tick?', o: ['Update velocity, then position with the new velocity', 'Update position, then velocity', 'Update both from the old values at once', 'Only position is updated'], a: 0,
        why: 'v += g·dt first, then y += v·dt with the new v. Swapping the order gives plain (explicit) Euler, which drifts more.' },
      { q: 'A simulation with dt = 0.25 s lands at 2.00 s, but √(2h/g) gives 2.02 s. What is the best next step?', o: ['Change g to 10', 'Ignore it, simulations are never right', 'Run again with a smaller dt and compare', 'Make the ball heavier'], a: 2,
        why: 'The gap is time-step error. Halving or shrinking dt and checking that the answer settles is the standard test (dt = 0.01 gave 2.02 s).' },
      { q: 'Why do the strobe dots of a falling ball get further apart?', o: ['The camera speeds up', 'Gravity gets stronger lower down', 'dt changes during the fall', 'The velocity keeps growing, so each equal time step covers more distance'], a: 3,
        why: 'Constant acceleration means velocity grows linearly, so the distance per time step grows too. Near the ground g is effectively constant.' }
    ],
    tryit: {
      task: 'A ball is thrown <b>straight up at 12 m/s</b> from the ground. Using semi-implicit Euler with <b>dt = 0.01 s</b>, find the <b>highest point</b> and the time it gets there. Compare with v² / (2g).',
      hint: 'Loop while v > 0 and track the largest y. The exact peak is 12² / (2 × 9.8).',
      solution: [
        'g, dt = -9.8, 0.01',
        'y, v, t, top = 0.0, 12.0, 0.0, 0.0',
        'while v > 0:',
        '    v += g * dt',
        '    y += v * dt',
        '    t += dt',
        '    top = max(top, y)',
        'print(round(top, 2), round(t, 2))  # ~7.29 1.23',
        'print(round(12**2 / (2 * 9.8), 2)) # 7.35'
      ].join('\n'),
      lang: 'python'
    }
  },

  'forces': {
    quiz: [
      { q: 'A 20 kg crate is pushed with 100 N while friction is 58.8 N. What is its acceleration?', o: ['5.00 m/s²', '2.94 m/s²', '7.94 m/s²', '2.06 m/s²'], a: 3,
        why: 'Net force = 100 − 58.8 = 41.2 N, and a = F / m = 41.2 / 20 = 2.06 m/s². Use the net force, not the push alone.' },
      { q: 'A crate rests on the floor and nobody pushes it. How big is the friction force?', o: ['Zero', 'μ · m · g', 'Equal to its weight', '9.8 N'], a: 0,
        why: 'Friction only acts against motion or an attempted push. With nothing pushing, there is nothing to oppose, so it is zero.' },
      { q: 'What is the weight of a 20 kg crate (g = 9.8 m/s²)?', o: ['20 N', '196 N', '2.04 N', '9.8 kg'], a: 1,
        why: 'Weight is a force: m · g = 20 × 9.8 = 196 N. Mass is in kilograms, weight in newtons.' },
      { q: 'How does a physics engine usually handle several forces on one body in a tick?', o: ['Uses only the largest force', 'Applies them in separate frames', 'Adds them into one net force, then a = F / m', 'Averages them'], a: 2,
        why: 'Forces add as vectors. The engine sums gravity, contacts, springs and so on into one net force, then integrates the resulting acceleration.' }
    ],
    tryit: {
      task: 'A fictional delivery cart (<b>50 kg</b>) has a motor force of <b>300 N</b> and rolling resistance of <b>0.05 · m · g</b>. Compute the net force, the acceleration, and its speed after <b>4 s</b> from rest.',
      hint: 'Resistance = 0.05 × 50 × 9.8. Net = motor − resistance. a = net / m, and v = a · t from rest.',
      solution: [
        'm, g = 50.0, 9.8',
        'motor = 300.0',
        'resist = 0.05 * m * g      # 24.5 N',
        'net = motor - resist       # 275.5 N',
        'a = net / m                # 5.51 m/s²',
        'v = a * 4.0',
        'print(round(net, 1), round(a, 2), round(v, 2))',
        '# 275.5 5.51 22.04'
      ].join('\n'),
      lang: 'python'
    }
  }
});
