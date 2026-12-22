/* Physical AI track — "Check yourself" quizzes and "Try it" tasks for the Foundations lessons (core.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'sense-think-act': {
    quiz: [
      { q: 'What are the four parts of the robot loop, in order?', o: ['Act, sense, decide, update belief', 'Sense, update belief, decide, act', 'Decide, sense, act, update belief', 'Update belief, act, sense, decide'], a: 1,
        why: 'The robot first reads its sensors, folds the reading into its picture of the world, chooses a command, then sends it to the motors — and repeats.' },
      { q: 'A robot drives at 2 m/s and its loop runs at 10 Hz. How far does it move between two checks?', o: ['2 cm', '5 cm', '20 cm', '2 m'], a: 2,
        why: 'Distance per tick = speed ÷ rate = 2 ÷ 10 = 0.2 m = 20 cm.' },
      { q: 'In the lesson, why did the 2 Hz robot hit the wall even though its rule was correct?', o: ['Its sensor was broken', 'It moved 50 cm per tick, more than the 30 cm margin, so it passed the stop point before it looked again', 'It decided to go faster', 'The wall moved'], a: 1,
        why: 'At its last check the gap was 0.50 m (still safe), and by the next check it had already travelled 0.50 m — into the wall.' },
      { q: 'A heavy camera model takes 200 ms per frame. What is the best design?', o: ['Run it inside the fast safety loop anyway', 'Run it in its own slower loop and keep a fast, simple safety loop for stopping', 'Turn off the safety loop', 'Make the robot drive faster to save time'], a: 1,
        why: 'Robots run several loops at different rates. The safety loop must stay fast; slow perception updates the belief when it can.' }
    ],
    tryit: {
      task: 'Write <code>run(rate_hz, speed, wall=2.0, stop=0.3)</code> that simulates the loop and returns <code>"stopped"</code> or <code>"bump"</code>. Then find the <b>lowest whole-number rate</b> at which a robot driving 1.0 m/s never bumps.',
      hint: 'Use whole centimetres to avoid rounding trouble: step = <code>speed * 100 / rate_hz</code>. Loop: if the gap ≤ stop → stopped; move one step (no further than the wall); if at the wall → bump. Then try rates 1, 2, 3, … until it stops safely.',
      solution: [
        'def run(rate_hz, speed, wall=200, stop=30):   # centimetres',
        '    step = speed * 100 / rate_hz',
        '    x = 0.0',
        '    while True:',
        '        if wall - x <= stop:',
        '            return "stopped"',
        '        x = min(x + step, wall)',
        '        if x >= wall:',
        '            return "bump"',
        '',
        'print(run(20, 1.0), run(2, 1.0))   # stopped bump',
        'rate = 1',
        'while run(rate, 1.0) == "bump":',
        '    rate += 1',
        'print(rate)                        # 4 Hz: 25 cm per tick (3 Hz: 33 cm still bumps)'
      ].join('\n'),
      lang: 'python'
    }
  },

  'perception': {
    quiz: [
      { q: 'Which sensor tells you <b>what</b> an object is (its colour and look) but not directly how far away it is?', o: ['Lidar', 'Camera', 'Wheel encoder', 'Depth camera'], a: 1,
        why: 'A normal camera records colour per pixel; distance has to be inferred. Lidar and depth cameras measure distance directly.' },
      { q: 'A lidar beam at angle 90° reads r = 2.0 m (robot at the origin, facing +x). Where is the point?', o: ['(2.0, 0.0)', '(0.0, 2.0)', '(1.4, 1.4)', '(0.0, −2.0)'], a: 1,
        why: 'x = r·cos 90° = 0 and y = r·sin 90° = 2.0, so the point is straight to the left at (0, 2).' },
      { q: 'Why does the segmenting step cut where two neighbouring points are more than 0.5 m apart?', o: ['To remove noise from every point', 'A big jump usually means the beam moved from one object to another (for example from a barrel to the wall behind it)', 'To make the point cloud smaller', 'Because lidar cannot measure past 0.5 m'], a: 1,
        why: 'Points on one surface are close to their neighbours; a sudden jump marks an edge between different objects.' },
      { q: 'In the lesson the wall segment had 67 points and the barrel 5. Why was only the barrel kept as an obstacle?', o: ['It had more points', 'It was red in the camera', 'It was narrow (under 1 m wide) with at least 3 points; the wall was far too wide', 'It was farther away'], a: 2,
        why: 'The size filter keeps small clusters that look like objects and ignores the long, wide wall segment.' }
    ],
    tryit: {
      task: 'Given 8 lidar ranges, one every 10°, <code>[3.0, 3.0, 3.0, 1.2, 1.1, 1.2, 3.0, 3.0]</code>, convert them to points, split into segments where neighbours are more than <code>1.0 m</code> apart, and print the nearest range in each segment.',
      hint: 'Use <code>math.radians(i * 10)</code> for the angle and <code>math.dist</code> for the gap. Beams 3–5 are much nearer than their neighbours, so the gaps on both sides of them are big.',
      solution: [
        'import math',
        'ranges = [3.0, 3.0, 3.0, 1.2, 1.1, 1.2, 3.0, 3.0]',
        'pts = [(r * math.cos(math.radians(i * 10)),',
        '        r * math.sin(math.radians(i * 10))) for i, r in enumerate(ranges)]',
        '',
        'segs, cur = [], [0]',
        'for i in range(1, len(pts)):',
        '    if math.dist(pts[i], pts[i - 1]) > 1.0:',
        '        segs.append(cur); cur = []',
        '    cur.append(i)',
        'segs.append(cur)',
        '',
        'for s in segs:',
        '    print(s, min(ranges[i] for i in s))',
        '# [0, 1, 2] 3.0 / [3, 4, 5] 1.1 / [6, 7] 3.0  -> beams 3-5 are a near object'
      ].join('\n'),
      lang: 'python'
    }
  },

  'slam': {
    quiz: [
      { q: 'What does SLAM stand for?', o: ['Sensor Logging And Motion', 'Simultaneous Localization And Mapping', 'Single Lidar Area Map', 'Smart Learning And Movement'], a: 1,
        why: 'The robot builds the map and works out where it is in that map at the same time.' },
      { q: 'Why does the odometry estimate drift further and further from the truth?', o: ['The map is too small', 'Each step’s small error is added to all the steps before it, and nothing corrects it', 'The robot drives too slowly', 'The lidar is noisy'], a: 1,
        why: 'Odometry only adds up motion. A 1–2° error per step became a 31° heading error and 0.93 m position error after 20 steps.' },
      { q: 'In an occupancy grid, what happens to the cells a range beam passes through before it hits a wall?', o: ['They are marked occupied', 'They stay unknown', 'They are marked free', 'They are deleted'], a: 2,
        why: 'If the beam travelled through a cell, nothing was there, so the cell is free. Only the cell at the hit point is occupied.' },
      { q: 'The robot sees landmark L again near where it started. What should it do with that information?', o: ['Ignore it — odometry is always right', 'Restart the map from scratch', 'Treat it as a loop closure: compute the error and spread the correction back along the whole path, then rebuild the map', 'Move only the last pose to the right place'], a: 2,
        why: 'The error built up over every step, so the fix is spread over every step. Moving only the last pose would leave the rest of the path and map bent.' }
    ],
    tryit: {
      task: 'Write <code>integrate(moves, fix=0)</code> for poses <code>(x, y, heading)</code>. The robot drives a square: 4 sides of 4 steps of 1 m, turning 90° left at each corner, but each step adds a <b>+2°</b> heading error. Print how far the end is from the start, then fix it: the true end heading is 270°, so spread the heading error over all steps and print the distance again.',
      hint: 'Build <code>moves</code> as 16 pairs <code>(1.0, turn + 2)</code> where <code>turn</code> is 90 on the first step of sides 2–4 and 0 otherwise. The fix per step is <code>(270 − end heading) / 16</code> degrees.',
      solution: [
        'import math',
        'moves = [(1.0, (90 if k == 0 and side else 0) + 2)',
        '         for side in range(4) for k in range(4)]',
        '',
        'def integrate(moves, fix=0.0):',
        '    poses = [(0.0, 0.0, 0.0)]',
        '    for d, turn in moves:',
        '        x, y, th = poses[-1]',
        '        th += math.radians(turn + fix)',
        '        poses.append((x + d * math.cos(th), y + d * math.sin(th), th))',
        '    return poses',
        '',
        'p = integrate(moves)',
        'print(round(math.hypot(p[-1][0], p[-1][1]), 2))   # ~1.46 m off',
        'fix = (270 - math.degrees(p[-1][2])) / len(moves)   # -2.0 deg',
        'p = integrate(moves, fix)',
        'print(round(math.hypot(p[-1][0], p[-1][1]), 2))   # 0.0 - back at start'
      ].join('\n'),
      lang: 'python'
    }
  }
});
