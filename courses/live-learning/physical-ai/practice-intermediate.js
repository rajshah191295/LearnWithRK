/* Physical AI track — "Check yourself" quizzes and "Try it" tasks for the intermediate lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'path-planning': {
    quiz: [
      { q: 'Why does the planner <b>inflate</b> obstacles before running A*?', o: ['To make the map image look clearer', 'So the robot can be planned for as a single point: any free cell is a safe place for its centre', 'To make A* expand fewer cells', 'Because lidar always measures obstacles too small'], a: 1,
        why: 'Growing every obstacle by the robot radius moves the robot’s size into the map. After that, the planner only needs to keep the robot’s centre in free cells.' },
      { q: 'The robot radius is 0.4 m and each cell is 0.4 m. A gap between two shelves is 2 cells wide. What happens after inflation?', o: ['The gap stays 2 cells wide', 'The gap grows to 4 cells', 'The gap closes: each shelf grows 1 cell into it', 'The shelves disappear from the map'], a: 2,
        why: 'Each shelf grows by ceil(0.4 / 0.4) = 1 cell, so both gap cells become blocked. A 0.8 m robot in a 0.8 m gap would touch both shelves.' },
      { q: 'What does the lesson’s <code>smooth()</code> function do?', o: ['Removes obstacles that are too small', 'Adds more cells to the path so it is denser', 'Runs A* again with a different heuristic', 'From each point, jumps to the farthest later point that a straight line can reach without touching a blocked cell'], a: 3,
        why: 'It keeps only the points where the robot really must turn, so 18 small grid moves become 3 straight legs.' },
      { q: 'A cart is parked in the planned aisle. What should the robot do?', o: ['Add the cart to the map, inflate it, and run A* again from where it is now', 'Drive on: the plan was already checked', 'Go back to the start and plan again from there', 'Stop forever and wait for a person'], a: 0,
        why: 'Replanning starts from the robot’s current position with the updated map. Real robots do this many times a second.' }
    ],
    tryit: {
      task: 'Write <code>inflate(grid, r)</code> for a grid stored as a list of strings (<code>"#"</code> = occupied, <code>"."</code> = free). Every cell within <code>r</code> cells (in both directions, a square) of a <code>"#"</code> becomes blocked. Return a list of lists with 1 for blocked and 0 for free, and print how many free cells are left before and after inflating with <code>r = 1</code>.',
      hint: 'Loop over every occupied cell <code>(y, x)</code>, then over <code>dy</code> and <code>dx</code> from <code>-r</code> to <code>r</code>. Check that <code>y + dy</code> and <code>x + dx</code> are inside the grid before setting the cell to 1.',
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
      { q: 'A drone with a <b>P-only</b> controller (Kp = 2) carries a parcel that needs a command of 2 to hold. Where does it settle?', o: ['Exactly at the target', '1 m below the target, because P needs an error of 1 m to output 2', 'Above the target', 'It never stops climbing'], a: 1,
        why: 'P outputs Kp × error. To output 2 with Kp = 2 the error must be 1 m, so the drone hovers 1 m short.' },
      { q: 'Which term removes the steady error that P leaves behind?', o: ['D, because it reacts to change', 'A bigger Kp always removes it completely', 'I, because it keeps adding up the error until the error is zero', 'None — steady error can never be removed'], a: 2,
        why: 'The integral keeps growing while any error remains, so the push keeps rising until the error is gone. In the lesson, I ends up carrying the whole parcel.' },
      { q: 'What is the main job of the <b>D</b> term?', o: ['Damp the motion: it brakes when the error is shrinking fast, which cuts overshoot', 'Hold the weight of the parcel', 'Make the controller react more slowly to everything', 'Measure the height more precisely'], a: 0,
        why: 'D uses the rate of change of the error. When the drone rushes toward the target, D pushes back before it overshoots.' },
      { q: 'In the lesson, the integral only sums when the error is under 2 m. Why?', o: ['To save memory', 'Because the sensor is not accurate below 2 m', 'To make the drone climb faster', 'Anti-windup: during the long climb the sum would pile up and cause a big overshoot'], a: 3,
        why: 'Integral windup is a classic PID problem. Clamping or limiting when the integral runs keeps the I term from storing a huge push during the climb.' }
    ],
    tryit: {
      task: 'Write a <code>PID</code> class with <code>update(error, dt)</code> that returns <code>kp*e + ki*integral + kd*derivative</code>. Use it to hold a cart’s <b>speed</b> at 2 m/s: each step, <code>speed += (u - 0.5 * speed) * dt</code> (0.5 is drag). Run 200 steps of 0.05 s and print the final speed for P-only (<code>kp=2</code>) and for PI (<code>kp=2, ki=1</code>).',
      hint: 'Store <code>integral</code> and <code>prev</code> (the previous error) on the object. Set <code>prev</code> to <code>None</code> at first so the first derivative is 0. P-only should stop short of 2.0 m/s; PI should reach about 2.0 m/s.',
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
      { q: 'Which is <b>not</b> a reason to train robots in simulation first?', o: ['Many copies can run faster than real time', 'Crashes do not break real hardware', 'Simulation is a perfect copy of the real world', 'Resets are instant and free'], a: 2,
        why: 'Simulation is never perfect — that difference is exactly the reality gap the lesson is about.' },
      { q: 'A policy scores 96.8% in a fixed simulator but 42% on the real robot. What is this called?', o: ['The reality gap', 'Overfitting to the test set', 'Integral windup', 'Catastrophic forgetting'], a: 0,
        why: 'The policy learned a world with one exact friction, light and noise level. The real world is different, so success drops.' },
      { q: 'What does <b>domain randomization</b> do?', o: ['Picks a random robot for every test', 'Shuffles the order of the training data only', 'Adds random noise to the final policy weights', 'Draws new physics and visual settings every training episode, from ranges that cover the real world'], a: 3,
        why: 'If the policy works across many different worlds, the real one looks like just another sample from the range.' },
      { q: 'After randomization, sim success fell from 96.8% to 91.2% while real success rose from 42% to 84%. Is that good?', o: ['No — the sim score must never go down', 'Yes — the sim task is now harder, and the real result is what matters', 'No — it means the ranges were too narrow', 'It cannot be judged without more sim tests'], a: 1,
        why: 'Training and testing on varied worlds is harder, so the sim score drops a little. The goal is the real robot, where the gap shrank from 54.8 to 7.2 points.' }
    ],
    tryit: {
      task: 'Write <code>sample_world(ranges)</code> that returns a dict with one random value per setting, drawn uniformly from its <code>(low, high)</code> range. Then write <code>covers(ranges, real)</code> that returns the names of the settings whose real value falls <b>outside</b> the training range. Test it with friction (0.3, 1.2), light (0.5, 1.6), noise (0, 3) and a real world of friction 0.45, light 1.8, noise 2.2.',
      hint: '<code>random.uniform(low, high)</code> draws one value. For <code>covers</code>, loop over <code>ranges.items()</code> and keep the names where <code>not low &lt;= real[name] &lt;= high</code>.',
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
