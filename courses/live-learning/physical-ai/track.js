/* Physical AI track — cheat sheet + mini project (rendered by renderResource in player.js). */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'The robot loop',
      rows: [
        ['Sense → think → act', 'Read sensors, decide, send motor commands — then repeat, many times a second'],
        ['Control rate', 'Low-level motor loops run at 100–1,000 Hz; planning at 1–20 Hz; driving stacks ≈ 10 Hz'],
        ['State', 'What the robot believes about itself and the world: pose (x, y, heading), speed, nearby objects'],
        ['Actuators', 'Motors, wheels, joints and grippers that turn commands into movement'],
        ['Latency budget', 'All stages must finish inside one cycle; a late answer acts on old data']
      ]
    },
    {
      h: 'Sensors & fusion',
      rows: [
        ['Camera', 'Rich colour and texture, cheap; no direct depth, struggles in glare and darkness'],
        ['Lidar', 'Laser distance points (a point cloud); accurate 3-D shape, works in the dark'],
        ['Radar', 'Measures distance and speed; works in rain and fog, low detail'],
        ['IMU / wheel odometry', 'Fast motion estimates that drift over time'],
        ['Kalman filter', 'Predict with a motion model, then correct with a measurement: <code>x += K·(z − x)</code>, <code>K = P / (P + R)</code>'],
        ['Why fuse?', 'Each sensor fails differently; combining them is more accurate and robust than any one']
      ]
    },
    {
      h: 'Perception',
      rows: [
        ['Object detection', 'Boxes + class + confidence for each object in a frame (e.g. “person 0.97”)'],
        ['Segmentation', 'A label for every pixel or point: road, sidewalk, car, person'],
        ['Tracking', 'Link detections across frames so each object keeps an ID and a velocity'],
        ['Depth', 'From lidar, stereo cameras or a learned depth network'],
        ['Confidence threshold', 'Too high misses objects; too low creates ghosts — tune it on real data']
      ]
    },
    {
      h: 'Mapping & localization',
      rows: [
        ['Localization', 'Where am I on a known map? Match sensor data to the map'],
        ['SLAM', 'Simultaneous Localization And Mapping: build the map and find yourself in it at the same time'],
        ['Occupancy grid', 'Map cells marked free, occupied or unknown, each with a probability'],
        ['Loop closure', 'Recognising a place seen before and correcting the drift collected along the way'],
        ['Drift', 'Small odometry errors add up; landmarks and loop closures pull the estimate back']
      ]
    },
    {
      h: 'Planning & control',
      rows: [
        ['Path planning', 'Find a collision-free route on a map: BFS, Dijkstra, A* <code>f = g + h</code>'],
        ['Heuristic h', 'Estimated cost to the goal (Manhattan or straight-line); must not overestimate for A* to be optimal'],
        ['Prediction', 'Forecast where moving objects will be: <code>x(t) = x + v·t</code> as the simplest model'],
        ['PID', '<code>u = Kp·e + Ki·∑e·dt + Kd·de/dt</code>: P reacts, I removes steady error, D damps overshoot'],
        ['Tuning', 'Too much P oscillates; too little is sluggish; raise D to calm overshoot'],
        ['Stopping distance', '<code>d = v² / (2a)</code>: double the speed, four times the distance']
      ]
    },
    {
      h: 'Robot learning',
      rows: [
        ['Imitation learning', 'Copy expert demonstrations (behaviour cloning): observation → action'],
        ['Reinforcement learning', 'Learn by trial and reward, usually in simulation first'],
        ['Sim-to-real gap', 'Policies trained in simulation fail on real hardware due to physics and sensor differences'],
        ['Domain randomization', 'Vary friction, mass, lighting and noise in simulation so the policy survives reality'],
        ['VLA model', 'Vision-Language-Action: camera image + text instruction → robot actions, built on a large pretrained model'],
        ['Action chunking', 'Predict a short sequence of actions at once for smoother, faster control']
      ]
    },
    {
      h: 'Autonomy at scale',
      rows: [
        ['Self-driving stack', 'Perception → prediction → planning → control every ~100 ms, with a safe fallback if late'],
        ['Fleet task assignment', 'Nearest free robot with enough battery; batch methods (Hungarian) for many tasks'],
        ['Traffic control', 'Reserve cells or time slots so two robots never claim the same space; fixed priorities avoid deadlock'],
        ['Charging schedule', 'Charge below a threshold and stagger robots so chargers never become the bottleneck'],
        ['Throughput', '<code>min(robot capacity, station capacity, …)</code> — the slowest shared resource sets the pace']
      ]
    },
    {
      h: 'Safety & testing',
      rows: [
        ['Why it is different', 'Mistakes move mass: energy <code>½ m v²</code>, so halving speed cuts energy by 4×'],
        ['Safety layers', 'Emergency stop → speed/force limits → geofence → safe fallback, checked after the AI every cycle'],
        ['Safe fallback', 'A minimal-risk state the robot can always reach: slow down, pull over, stop'],
        ['Test ladder', 'Simulation with rare edge cases → closed track → limited rollout with safety drivers → wider rollout'],
        ['Metrics', 'km (or hours) between interventions, incidents per million km; set the target before testing']
      ]
    }
  ],
  project: {
    title: 'Simulate a robot that drives to a goal',
    intro: 'Put the whole track into practice in a small grid world. Your robot reads noisy sensors, plans a path around walls with A*, follows the path with a PID-like controller, stops safely if something blocks it, and you plot the result. The starter code uses only the Python standard library; <code>matplotlib</code> is optional for the plot.',
    steps: [
      '<b>Build the world.</b> Make a 12 × 12 grid as a list of strings: <code>#</code> for a wall, <code>.</code> for free space, plus a start and a goal cell.',
      '<b>Sense.</b> Write <code>read_sensors(pos)</code> that returns the distance to the nearest wall in 4 directions (up, down, left, right), with a little random noise, plus a noisy position estimate (like GPS).',
      '<b>Fuse.</b> Smooth the noisy position with a simple filter: <code>est += k * (measured - est)</code>. Try k = 0.6, then a small k such as 0.2: the estimate gets smoother but lags behind the true position.',
      '<b>Plan.</b> Write A* on the grid with the Manhattan distance as the heuristic. It returns the list of cells from start to goal, or <code>None</code> if there is no path.',
      '<b>Control.</b> Move the robot in continuous coordinates. Each step, aim at the next waypoint and set the speed with a P term (plus optional D): <code>v = Kp * error - Kd * d_error</code>, capped at a max speed.',
      '<b>Act and repeat.</b> Run the loop sense → fuse → control → move for at most 500 steps, switching to the next waypoint when you are within 0.2 cells of the current one.',
      '<b>Safety layer.</b> If a sensor says a wall is closer than 0.3 cells in the direction of travel, stop and replan. Add a speed limit and count how often the safety layer fires.',
      '<b>Plot.</b> Draw the walls, the planned path and the robot’s actual track. Print the number of steps, the path length and the final distance to the goal.',
      '<b>Experiment.</b> Change Kp, Kd and the sensor noise. Find settings that overshoot, settings that are too slow, and the settings you like best.'
    ],
    starter: [
      'import heapq, math, random',
      '',
      'GRID = ["............",',
      '        "..####......",',
      '        "......#.....",',
      '        "......#..##.",',
      '        "..#...#.....",',
      '        "..#.........",',
      '        "..#####.....",',
      '        "........#...",',
      '        ".....#..#...",',
      '        ".....#......",',
      '        "..........#.",',
      '        "............"]',
      'START, GOAL = (0, 0), (11, 11)          # (row, col)',
      '',
      'def free(r, c):',
      '    return 0 <= r < len(GRID) and 0 <= c < len(GRID[0]) and GRID[r][c] != "#"',
      '',
      'def astar(start, goal):',
      '    h = lambda p: abs(p[0] - goal[0]) + abs(p[1] - goal[1])',
      '    todo, came, cost = [(h(start), start)], {start: None}, {start: 0}',
      '    while todo:',
      '        _, cur = heapq.heappop(todo)',
      '        if cur == goal:',
      '            path = []',
      '            while cur:',
      '                path.append(cur); cur = came[cur]',
      '            return path[::-1]',
      '        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):',
      '            nxt = (cur[0] + dr, cur[1] + dc)',
      '            if free(*nxt) and cost[cur] + 1 < cost.get(nxt, 1e9):',
      '                cost[nxt], came[nxt] = cost[cur] + 1, cur',
      '                heapq.heappush(todo, (cost[nxt] + h(nxt), nxt))',
      '    return None',
      '',
      'def read_sensors(pos, noise=0.05):',
      '    # TODO: distances to the nearest wall up/down/left/right, plus noise',
      '    return {"gps": (pos[0] + random.gauss(0, noise), pos[1] + random.gauss(0, noise))}',
      '',
      'def control(est, target, kp=0.5, max_v=0.2):',
      '    ey, ex = target[0] - est[0], target[1] - est[1]',
      '    dist = math.hypot(ey, ex)',
      '    v = min(kp * dist, max_v)               # TODO: add a D term',
      '    return (v * ey / dist, v * ex / dist) if dist > 1e-9 else (0.0, 0.0)',
      '',
      'path = astar(START, GOAL)',
      'pos, est, track, i = [0.0, 0.0], [0.0, 0.0], [], 1',
      'for step in range(500):',
      '    g = read_sensors(pos)["gps"]',
      '    est = [e + 0.6 * (m - e) for e, m in zip(est, g)]   # simple filter',
      '    if math.dist(est, path[i]) < 0.2:',
      '        i += 1',
      '        if i == len(path):',
      '            break',
      '    vy, vx = control(est, path[i])           # TODO: safety layer here',
      '    pos = [pos[0] + vy, pos[1] + vx]',
      '    track.append(tuple(pos))',
      'print(f"steps: {step + 1}, waypoints: {len(path)}, end: ({pos[0]:.2f}, {pos[1]:.2f})")',
      '# TODO: plot GRID, path and track with matplotlib (plt.imshow + plt.plot)'
    ].join('\n'),
    lang: 'python',
    stretch: [
      '<b>Moving obstacle:</b> add a “person” that walks across a corridor. Predict where it will be in the next few steps and wait or replan if your path crosses it.',
      '<b>Real SLAM-lite:</b> start with an unknown map. Mark cells as walls only when the sensors see them, and replan whenever the map changes.',
      '<b>Two robots:</b> add a second robot with its own goal and a shared cell-reservation table so they never enter the same cell at the same time.',
      '<b>Domain randomization:</b> run 100 trials with random noise, max speed and gains. Report the success rate and the average time to the goal, like a small simulation test suite.'
    ]
  }
};
