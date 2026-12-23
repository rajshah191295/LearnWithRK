/* Reinforcement Learning track — cheat sheet + mini project (rendered by renderResource in player.js).
 * Covers all four levels: Foundations, Intermediate, Advanced and Real world. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'The basics',
      rows: [
        ['Loop', 'Agent sees state s, takes action a, the environment returns reward r and next state s′; repeat'],
        ['Return', '<code>G = r₁ + γ·r₂ + γ²·r₃ + …</code>; γ (0.9–0.999) sets how far ahead the agent cares'],
        ['MDP', 'States, actions, transition chances P(s′ | s, a), rewards, γ. The next state depends only on the current one'],
        ['Policy π', 'A rule for choosing actions: a table, a function or a network; greedy, ε-greedy or stochastic'],
        ['Values', '<code>V(s)</code> = expected return from s; <code>Q(s, a)</code> = expected return after taking a in s'],
        ['Bellman', '<code>V(s) = Σ P(s′ | s, a) · (r + γ·V(s′))</code>, using the action the policy picks (or the max for the best policy)']
      ]
    },
    {
      h: 'Learning values',
      rows: [
        ['Value iteration', 'Model known: sweep <code>V(s) ← maxₐ Σ p·(r + γ·V(s′))</code> until it stops changing'],
        ['TD error', '<code>δ = r + γ·V(s′) − V(s)</code>: learn after every step from your own next guess'],
        ['Q-learning', 'Off-policy: target <code>r + γ·maxₐ′ Q(s′, a′)</code>, the value of the best next action'],
        ['SARSA', 'On-policy: target <code>r + γ·Q(s′, a′)</code> with the action actually taken; safer near cliffs'],
        ['DQN', 'A network predicts Q; replay buffer + frozen target network keep training stable']
      ]
    },
    {
      h: 'Learning policies',
      rows: [
        ['Policy gradient', '<code>∇J ≈ Σ ∇log π(a|s) · G</code>: make high-return actions more likely (REINFORCE)'],
        ['Baseline / advantage', 'Subtract a baseline: <code>A = G − V(s)</code> keeps the direction and cuts variance'],
        ['Actor-critic', 'Actor = policy; critic = value function; the TD error is the actor’s instant signal'],
        ['PPO', '<code>r = π / π_old</code>; maximise <code>min(r·A, clip(r, 1 − ε, 1 + ε)·A)</code>, ε ≈ 0.2, a few epochs per batch'],
        ['Entropy bonus', 'Adds a small reward for randomness so the policy does not collapse too early']
      ]
    },
    {
      h: 'Exploration & rewards',
      rows: [
        ['ε-greedy', 'Random action with probability ε, otherwise the best; decay ε over time'],
        ['Optimistic start', 'Start Q high, so untried actions look attractive until tried'],
        ['UCB', '<code>Q + c·√(ln N / n)</code>: a bonus for actions tried less often'],
        ['Regret', 'Reward lost compared with always choosing the best action'],
        ['Reward shaping', 'Extra hints speed learning; potential-based shaping <code>F = γ·Φ(s′) − Φ(s)</code> keeps the best policy the same'],
        ['Reward hacking', 'The agent maximises what you wrote, not what you meant; watch its behaviour, not just the score']
      ]
    },
    {
      h: 'Planning',
      rows: [
        ['MCTS', 'Select (UCB1) → expand → simulate → backpropagate; play the most-visited move'],
        ['UCB1', '<code>w/n + c·√(ln N / n)</code>, c ≈ √2'],
        ['Dyna-Q', 'Store real transitions in a model; after each real step, do n imagined Q-updates from it'],
        ['Finite horizon', 'Start at the end with V = 0 and step back one period at a time (e.g. 52 weeks)'],
        ['Model risk', 'Planning is only as good as the model; keep correcting it with real data']
      ]
    },
    {
      h: 'RL at work',
      rows: [
        ['Bandit vs A/B test', 'Bandit: earns more during the test, good for short-lived choices. A/B: precise effect, good for big decisions'],
        ['Margin of a rate', '<code>1.96 · √(p(1 − p) / n)</code>: fewer views → wider margin'],
        ['Business MDP', 'State = what you know when you decide; action = what you control; reward = money in − money out'],
        ['Sim-to-real', 'Measure the real world, randomise the simulator over that range, roll out in watched stages'],
        ['Debug checklist', 'Random baseline → reward scale → terminated vs truncated → 5+ seeds'],
        ['Honest report', 'Mean, median, spread and worst seed, compared with a simple baseline under the same budget']
      ]
    }
  ],
  project: {
    title: 'Train and debug a grid-world agent',
    intro: 'Put the whole track into practice in plain Python, with no libraries. Build a small maze, measure a random baseline, train a tabular Q-learning agent, and then report the result honestly over several seeds, the way the real-world lessons do.',
    steps: [
      '<b>Run the starter.</b> It builds the maze, a <code>step()</code> function and a random baseline. Write down the random agent’s average return.',
      '<b>Q-learning.</b> Fill in <code>q_learn()</code>: ε-greedy actions, then <code>Q[s, a] += α·(target − Q[s, a])</code>.',
      '<b>Done flags.</b> When the goal is reached, the target is just <code>r</code>. When the 100-step time limit stops an episode, still bootstrap from <code>max Q(s′)</code>.',
      '<b>Evaluate greedily.</b> After training, run the greedy policy (ε = 0) for 20 episodes. It must clearly beat the random baseline.',
      '<b>Decay ε.</b> Start at ε = 0.5 and multiply by 0.99 after each episode (minimum 0.05). Compare learning speed with a fixed ε = 0.2.',
      '<b>Seeds.</b> Train with 5 different <code>random.seed()</code> values and report the mean, median, standard deviation and worst run.',
      '<b>Show the policy.</b> Print the maze with an arrow (↑ ↓ ← →) in each free cell for its best action, and check it makes sense.'
    ],
    starter: [
      'import random',
      '',
      'GRID = ["S..#....",',
      '        ".#...#..",',
      '        "...#...G"]',
      'MOVES = [(-1, 0), (1, 0), (0, -1), (0, 1)]',
      'LIMIT = 100              # time limit',
      '',
      'def step(pos, a):',
      '    r = pos[0] + MOVES[a][0]',
      '    c = pos[1] + MOVES[a][1]',
      '    inside = (0 <= r < len(GRID)',
      '              and 0 <= c < len(GRID[0]))',
      '    if not inside or GRID[r][c] == "#":',
      '        r, c = pos               # bump',
      '    goal = GRID[r][c] == "G"',
      '    return (r, c), 10 if goal else -1, goal',
      '',
      'def run(policy):',
      '    pos, total = (0, 0), 0',
      '    for t in range(LIMIT):',
      '        pos, rew, goal = step(pos,',
      '                              policy(pos))',
      '        total += rew',
      '        if goal:',
      '            break',
      '    return total',
      '',
      'rand = lambda pos: random.randrange(4)',
      'base = [run(rand) for _ in range(100)]',
      'print("random:", sum(base) / len(base))',
      '',
      'Q = {}                 # (pos, a) -> value',
      '',
      'def q_learn(episodes=500, alpha=0.5,',
      '            gamma=0.95, eps=0.2):',
      '    # TODO: for each episode, start at',
      '    # (0, 0); pick an eps-greedy action;',
      '    # step; update Q toward',
      '    #   r                 if goal reached',
      '    #   r + gamma * max Q  otherwise',
      '    #   (also at the time limit!)',
      '    pass',
      '',
      'q_learn()',
      'greedy = lambda pos: max(range(4),',
      '    key=lambda a: Q.get((pos, a), 0.0))',
      'print("trained:", run(greedy))'
    ].join('\n'),
    lang: 'python',
    stretch: [
      '<b>SARSA vs Q-learning:</b> add a “cliff” row that costs −50 and sends the agent back to the start. Train both and compare the paths they choose.',
      '<b>Dyna-Q:</b> store every real transition in a model and do 10 planning updates per real step. Count how many real steps each version needs to reach the goal reliably.',
      '<b>Reward shaping:</b> add a potential-based bonus <code>γ·Φ(s′) − Φ(s)</code> with Φ = minus the distance to the goal, and measure how much faster learning gets.',
      '<b>Bandit warm-up:</b> before the maze, write a 3-armed bandit with a 10% exploration floor and compute its regret against always pulling the best arm.'
    ]
  }
};
