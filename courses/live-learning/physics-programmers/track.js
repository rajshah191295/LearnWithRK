/* Physics for Programmers track: cheat sheet + mini project (rendered by renderResource in player.js). */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Motion and the update loop',
      rows: [
        ['State', 'Position x, velocity v (and the clock t) for every body'],
        ['x += v · dt', 'Move by velocity times the time step; always use the real dt'],
        ['v += a · dt', 'Acceleration changes velocity; update v before x (semi-implicit Euler)'],
        ['Velocity vs speed', 'Velocity has a direction (a sign in 1-D); speed is its size |v|'],
        ['Free fall', 'g ≈ 9.8 m/s² down; time to fall h: √(2h / g)']
      ]
    },
    {
      h: 'Forces',
      rows: [
        ['F = m · a', 'Sum every force into one net force, then a = F_net / m'],
        ['Weight', 'm · g, in newtons'],
        ['Sliding friction', '≈ μ · m · g on flat ground, against the motion; zero at rest with no push'],
        ['Quadratic drag', 'F = k · v · |v|, with k = ½ · ρ · Cd · A'],
        ['Terminal velocity', 'v = √(m · g / k): drag equals weight'],
        ['Spring (Hooke)', 'F = −k · x − c · v; period T = 2π · √(m / k)']
      ]
    },
    {
      h: 'Motion in 2-D',
      rows: [
        ['Components', 'vx = v · cos θ, vy = v · sin θ (angles in radians in code)'],
        ['Projectile', 'vx stays constant; only vy changes under gravity'],
        ['Range (flat, no air)', 'R = v² · sin(2θ) / g, largest at 45°'],
        ['Peak height', 'h = vy² / (2g), where vy = 0'],
        ['Aiming', 'sin(2θ) = d · g / v²; two angles, or none if the value is above 1']
      ]
    },
    {
      h: 'Integrators and stability',
      rows: [
        ['Explicit Euler', 'Old x and v for both updates; gains energy on oscillators'],
        ['Semi-implicit Euler', 'v first, then x with new v; cheap, stable, the usual game choice'],
        ['Velocity Verlet', 'Averages old and new acceleration; good for long runs (orbits, molecules)'],
        ['RK4', 'Four force samples per step; accurate over short runs, not symplectic'],
        ['Energy check', 'Plot ½mv² + potential over a long run: growth or decay means trouble'],
        ['Courant number', 'C = c · dt / dx ≤ 1 for the explicit wave scheme']
      ]
    },
    {
      h: 'Collisions and waves',
      rows: [
        ['Momentum', 'p = m · v; conserved in every collision without outside forces'],
        ['Restitution e', 'Speed apart / speed together; 1 elastic, 0 sticky'],
        ['Tunnelling', 'Fast objects skip thin walls; use substeps or swept tests'],
        ['Wave speed', 'v = f · λ; standing waves on a string: f = n · c / (2L)'],
        ['Resonance', 'Driving at the natural period; gain ≈ 1 / (2ζ) at r = 1']
      ]
    },
    {
      h: 'Real-world habits',
      rows: [
        ['Fixed timestep', 'Physics at a fixed DT with an accumulator; draw with alpha = acc / DT'],
        ['Clamp frame time', 'Cap real dt (for example 0.1 s) to avoid the spiral of death'],
        ['Sensor drift', 'Bias b → position error ½ · b · t²; fuse with stops, markers, odometry'],
        ['Test physics', 'Assert conserved quantities and key numbers (jump height, range) in unit tests'],
        ['Safety-critical work', 'Buildings, vehicles, medical devices: education here only; follow official rules and experts']
      ]
    }
  ],
  project: {
    title: 'A Bouncing-Ball Sandbox with a Physics Test Suite',
    intro: 'Build a small 2-D physics sandbox in plain Python: balls fall under gravity, feel air drag, bounce off the floor and walls, and run on a fixed timestep. Then prove it works with tests that check energy, momentum and frame-rate independence, the way a game studio would.',
    steps: [
      '<b>Model the state.</b> A Ball has x, y, vx, vy, radius, mass and restitution e. Keep a list of balls in a World.',
      '<b>Step the physics.</b> Write <code>step(world, dt)</code>: add gravity and drag (k · v · |v|) to each ball, then update velocity first and position second.',
      '<b>Bounce.</b> If a ball goes below the floor or past a wall, push it back inside and flip that velocity component, multiplied by e.',
      '<b>Fixed timestep.</b> Wrap it in an accumulator loop with DT = 1/120 s and a 0.1 s clamp. Feed it frame times of 1/30, 1/60 and 1/144 s.',
      '<b>Ball–ball hits.</b> When two balls overlap, separate them along the line between their centres and apply the 1-D collision formula along that line.',
      '<b>Measure.</b> Log total energy (½mv² + m·g·y) every second and print it as a small table.',
      '<b>Test.</b> Write asserts: with e = 1 and no drag, energy stays within 1% over 60 s; total momentum is unchanged by a ball–ball hit; the first bounce height is the same at 30, 60 and 144 fps.'
    ],
    starter: [
      'from dataclasses import dataclass',
      '',
      'G, K_DRAG, DT = 9.8, 0.0, 1 / 120',
      '',
      '@dataclass',
      'class Ball:',
      '    x: float',
      '    y: float',
      '    vx: float = 0.0',
      '    vy: float = 0.0',
      '    r: float = 0.1',
      '    m: float = 1.0',
      '    e: float = 0.8   # restitution',
      '',
      'def step(balls, dt):',
      '    for b in balls:',
      '        b.vy -= G * dt            # 1. forces -> velocity',
      '        # TODO: drag, walls',
      '        b.x += b.vx * dt          # 2. velocity -> position',
      '        b.y += b.vy * dt',
      '        if b.y < b.r:             # floor bounce',
      '            b.y = b.r',
      '            b.vy = -b.vy * b.e',
      '',
      'def run(frame_dt, seconds):',
      '    balls = [Ball(x=1.0, y=2.0, vx=0.5)]',
      '    acc, t = 0.0, 0.0',
      '    while t < seconds:',
      '        acc += min(frame_dt, 0.1)',
      '        while acc >= DT:',
      '            step(balls, DT)',
      '            acc -= DT',
      '        t += frame_dt',
      '    return balls',
      '',
      'print(run(1 / 60, 3.0))'
    ].join('\n'),
    done: [
      'Balls fall, bounce and come to rest; drag can be switched on with K_DRAG.',
      'Physics runs at a fixed DT of 1/120 s, whatever frame time you feed in.',
      'The energy table shows no growth over 60 s with e = 1 and no drag.',
      'The three asserts (energy, momentum, frame-rate independence) pass.',
      'Every number on screen comes from the simulation, not from hand-typed values.'
    ],
    stretch: [
      'Replace the floor with a slope and add sliding friction.',
      'Add springs between balls to make a soft body or a rope.',
      'Draw the balls with the turtle or tkinter module, using interpolation alpha for smooth motion.',
      'Add a uniform grid broad phase and time 500 balls with and without it.'
    ]
  }
};
