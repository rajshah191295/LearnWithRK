/* Physical AI track — "Check yourself" quizzes and "Try it" tasks for the real-world lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'self-driving-stack': {
    quiz: [
      { q: 'In which order do the four stages of the driving loop run?', o: ['Planning → perception → control → prediction', 'Perception → prediction → planning → control', 'Control → planning → prediction → perception', 'Prediction → perception → control → planning'], a: 1,
        why: 'First see what is there (perception), then guess where it will go (prediction), then choose a path (planning), then move the pedals and wheel (control).' },
      { q: 'A person is 4.0 m from our lane centre, walking towards it at 1.4 m/s. Where are they after 2 s?', o: ['5.4 m', '2.8 m', '1.2 m', '0 m'], a: 2,
        why: 'x = 4.0 − 1.4 × 2 = 1.2 m. That is inside a ±1.75 m lane, so the planner must react.' },
      { q: 'The car drives at 10 m/s and must stop in 18 m. What deceleration does it need?', o: ['About 2.8 m/s²', 'About 0.6 m/s²', 'About 5.6 m/s²', 'About 10 m/s²'], a: 0,
        why: 'a = v² / (2d) = 100 / 36 ≈ 2.78 m/s², a comfortable stop.' },
      { q: 'The stages take 42 + 18 + 25 + 5 ms with a 100 ms budget. What should happen if one cycle takes 130 ms?', o: ['Nothing — the average is still fine', 'Skip control for that cycle', 'Run the next cycle twice as fast', 'Treat it as a fault: use a safe fallback command and log it'], a: 3,
        why: 'A late cycle means the car acts on old data. A watchdog catches it and falls back to a safe command instead of trusting a stale plan.' }
    ],
    tryit: {
      task: 'Write <code>decide(v, ped_x, ped_vx, ped_y, lane=1.75, gap=2.0, max_brake=8.0)</code> that returns the brake fraction (0 to 1). Predict the person’s x when the car reaches them; if it is inside the lane, brake to stop <code>gap</code> metres before them. Check that <code>decide(10, 4.0, -1.4, 20)</code> is about 0.35 and that a person walking away (<code>ped_vx=+1.4</code>) gives 0.',
      hint: 'Arrival time is <code>ped_y / v</code>. Predicted x is <code>ped_x + ped_vx * t</code>. Stop distance is <code>ped_y - gap</code> and deceleration is <code>v**2 / (2 * d)</code>.',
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
      { q: 'Robots R2 (5 steps away, 80%), R3 (2 steps, 15%) and R4 (4 steps, 70%) are free. The rule is “nearest free robot with at least 20% battery”. Who gets the order?', o: ['R3', 'R2', 'R4', 'Nobody'], a: 2,
        why: 'R3 is nearest but below 20%, so it is skipped. Of R2 and R4, R4 is nearer (4 steps).' },
      { q: 'Two robots want to enter the same crossing cell in the same tick. What does a reservation table do?', o: ['Lets both enter, then stops them', 'Gives the cell to one robot; the other waits until it is free', 'Deletes one of the orders', 'Makes both robots replan forever'], a: 1,
        why: 'Only one robot can hold a cell. The other waits a tick, which prevents both collisions and deadlocks.' },
      { q: 'What is the Manhattan distance from (1, 3) to (5, 3)?', o: ['4', '3', '5', '16'], a: 0,
        why: '|1 − 5| + |3 − 3| = 4 steps on a grid without diagonals.' },
      { q: 'Each robot trip takes 120 s, robots charge 25% of the time, and one pick station handles one order every 30 s. How many orders per hour can 8 robots make?', o: ['180', '240', '90', '120'], a: 3,
        why: 'Robots could do 8 × 0.75 × 3600 / 120 = 180/h, but the station caps it at 3600 / 30 = 120/h. The station is the bottleneck.' }
    ],
    tryit: {
      task: 'Write <code>per_hour(robots, trip_s=120, charge=0.25, stations=1, station_s=30)</code> that returns orders per hour as the minimum of what the robots and the stations can do. Print it for 2 to 10 robots with 1 station, then with 2 stations, and find where adding robots stops helping.',
      hint: 'Robot capacity is <code>robots * (1 - charge) * 3600 / trip_s</code>. Station capacity is <code>stations * 3600 / station_s</code>. Return <code>min()</code> of the two.',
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
      { q: 'A 100 kg robot slows from 3.0 m/s to 1.5 m/s. How does its kinetic energy change?', o: ['It halves', 'It stays the same', 'It drops to a quarter', 'It doubles'], a: 2,
        why: 'Energy = ½ m v². Halving v divides the energy by 4 (450 J → 112.5 J), which is why speed limits near people matter so much.' },
      { q: 'Why should the emergency stop work in hardware, not only in the AI software?', o: ['Hardware is cheaper', 'It must still stop the robot if the software hangs or crashes', 'Software cannot read buttons', 'It makes the robot faster'], a: 1,
        why: 'The last layer of defence must not depend on the system it protects.' },
      { q: 'The AI asks for 2.4 m/s and 80 N. Limits are 1.5 m/s and 50 N, the robot is inside the geofence and sensors are fine. What reaches the motors?', o: ['1.5 m/s and 50 N', '2.4 m/s and 80 N', '0 m/s (hold)', '0.5 m/s (pull over)'], a: 0,
        why: 'Layer 2 clips both values to the limits; layers 3 and 4 pass, so the clipped command is sent.' },
      { q: 'A limited rollout logs 120,000 km with 24 interventions. The goal is 10,000 km per intervention. What next?', o: ['Expand now: 120,000 km is a lot', 'Stop the program', 'Remove the safety drivers', 'Keep the limited rollout: 5,000 km per intervention is below the goal'], a: 3,
        why: '120,000 / 24 = 5,000 km per intervention, half the target. Fix the causes and keep testing before expanding.' }
    ],
    tryit: {
      task: 'Write <code>safety_filter(cmd, state)</code> with four layers: emergency stop, speed/force limits (1.5 m/s, 50 N), a geofence <code>(0, 0, 20, 10)</code>, and a fallback when sensors fail (0.5 m/s, pull over). Test it with: the normal case, the e-stop pressed, a next position of <code>(21, 4)</code>, and <code>sensors_ok=False</code>.',
      hint: 'Check the layers in order and return early. Copy <code>cmd</code> first (<code>dict(cmd)</code>) so you do not change the caller’s data.',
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
