/* Reinforcement Learning track — "Check yourself" quizzes and "Try it" tasks for the Intermediate lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'mdp': {
    quiz: [
      { q: 'In <code>P[\'L\'][\'search\']</code>, what does the entry <code>(.4, \'H\', -3)</code> mean?',
        o: ['The robot chooses H 40% of the time', 'Reaching H pays 0.4', 'With probability 0.4 the next state is H and the reward is −3', 'The policy searches 40% of the time'], a: 2,
        why: 'Each entry is (probability, next state, reward). Searching on Low drains the battery 40% of the time: the robot is rescued back to High and pays −3.' },
      { q: 'Sweep 1 starts from V(H) = V(L) = 0. What is V(H) after it?',
        o: ['0.00', '2.00', '1.80', '3.26'], a: 1,
        why: 'All next-state values are still 0, so V(H) = 0.7·(2 + 0) + 0.3·(2 + 0) = 2.00.' },
      { q: 'What does the Markov property say?',
        o: ['All rewards are positive', 'Every transition is certain', 'Values never change once computed', 'The next state and reward depend only on the current state and action, not on earlier history'], a: 3,
        why: 'That is what lets the Bellman equation use V(s′) alone: how the robot reached Low does not matter, only that it is on Low now.' },
      { q: 'After evaluation, Q(L, search) = 13.32 and Q(L, recharge) = 14.17. What does policy improvement do on Low?',
        o: ['Keeps recharge: it already has the highest Q', 'Switches to search', 'Picks an action at random', 'Starts the evaluation again from zero'], a: 0,
        why: 'Improvement makes π greedy with respect to Q. Recharge already wins, and on High search (15.75) beats wait (15.17), so π is optimal.' }
    ],
    tryit: {
      task: 'Use the lesson\'s <code>P</code>, <code>gamma</code> and <code>q()</code>. Evaluate two other policies: always search, and wait on High / recharge on Low. Which policy gives the highest V(H)?',
      hint: 'Put the evaluation loop in a function <code>evaluate(pi)</code> that returns V, then call it with each policy dictionary.',
      solution: [
        'def evaluate(pi, sweeps=500):',
        "    V = {'H': 0.0, 'L': 0.0}",
        '    for _ in range(sweeps):',
        '        V = {s: q(s, pi[s], V) for s in P}',
        '    return {s: round(v, 2)',
        '            for s, v in V.items()}',
        '',
        "for pi in ({'H': 'search', 'L': 'recharge'},",
        "           {'H': 'search', 'L': 'search'},",
        "           {'H': 'wait', 'L': 'recharge'}):",
        '    print(evaluate(pi))',
        "# {'H': 15.75, 'L': 14.17}  best",
        "# {'H': 12.6, 'L': 9.86}",
        "# {'H': 10.0, 'L': 9.0}"
      ].join('\n'),
      lang: 'python'
    }
  },

  'td-sarsa': {
    quiz: [
      { q: 'r = −1, γ = 0.9 and the next action a′ = ↓ has Q(s′, ↓) = −60. What is the SARSA target y?',
        o: ['−55.0', '−5.5', '−61.0', '−54.0'], a: 0,
        why: 'y = r + γ·Q(s′, a′) = −1 + 0.9·(−60) = −55.0. SARSA uses the action it will really take, even an exploratory one.' },
      { q: 'What makes Q-learning <b>off-policy</b>?',
        o: ['It uses a neural network', 'It never explores', 'It uses a larger step size α', 'Its target uses the best next action, whatever action the agent actually takes next'], a: 3,
        why: 'The max in the target learns about the greedy policy, while the data comes from the ε-greedy policy. SARSA learns about the policy that produced the data.' },
      { q: 'With ε = 0.1 on the cliff, why does SARSA learn the safer path?',
        o: ['It gets a bigger reward at the goal', 'Its values include its own random slips, so cells next to the cliff look bad', 'It uses γ = 1', 'It cannot see the cliff'], a: 1,
        why: 'Next to the cliff, a random ↓ sometimes costs −100. SARSA\'s targets include those slips, so it prefers to keep one row away.' },
      { q: 'Why does the target multiply the guess by <code>(not done)</code>?',
        o: ['To make learning faster', 'To explore more', 'After a terminal state there is no future, so the guess must count as 0', 'To skip the update'], a: 2,
        why: 'When the episode ends, the return is just the last reward. Bootstrapping from a terminal state would add a value that does not exist.' }
    ],
    tryit: {
      task: 'Reproduce both updates from the lesson (Q(s, →) = −6, α = 0.5, γ = 0.9). Then add <b>Expected SARSA</b>: average Q(s′, ·) under the ε-greedy policy (ε = 0.1, 4 actions) instead of using one sampled action.',
      hint: 'Under ε-greedy each action has probability ε/4, and the greedy action gets an extra 1 − ε.',
      solution: [
        'alpha, gamma, eps = 0.5, 0.9, 0.1',
        'q_sa, r = -6.0, -1.0',
        'q_next = [-7.0, -5.0, -60.0, -8.0]',
        'a2 = 2                          # explored',
        '',
        'def update(y):',
        '    return q_sa + alpha * (y - q_sa)',
        '',
        'sarsa = r + gamma * q_next[a2]',
        'qlearn = r + gamma * max(q_next)',
        'best = q_next.index(max(q_next))',
        'probs = [eps / 4 + (1 - eps) * (i == best)',
        '         for i in range(4)]',
        'exp = sum(p * q',
        '          for p, q in zip(probs, q_next))',
        'expected = r + gamma * exp',
        'for y in (sarsa, qlearn, expected):',
        '    print(round(update(y), 3))',
        '# -30.5, -5.75, -6.425'
      ].join('\n'),
      lang: 'python'
    }
  },

  'exploration': {
    quiz: [
      { q: 'With ε = max(0.05, 0.995<sup>ep</sup>), what is ε at episode 100?',
        o: ['0.50', '0.61', '0.95', '0.05'], a: 1,
        why: '0.995<sup>100</sup> ≈ 0.606, which is above the 0.05 floor.' },
      { q: 'Why does the optimistic-start code use a constant α = 0.5 instead of a sample average?',
        o: ['α must stay at 0', 'It makes the rewards larger', 'With a sample average the first real reward replaces the start value at once; a constant α lets the optimism fade over several tries', 'It decays ε'], a: 2,
        why: 'A sample average with N = 1 sets Q = r, erasing the 5.0 immediately. With α = 0.5, Q moves only halfway: 5.0 → 3.0 after a reward of 1.' },
      { q: 'With bonus β/√N and β = 1, how much extra does a state visited 4 times pay?',
        o: ['+0.50', '+0.25', '+2.00', '+1.00'], a: 0,
        why: '1/√4 = 0.50. A state seen 100 times pays only 0.10, so the agent is drawn toward rare states.' },
      { q: 'What is the main weakness of a fixed ε = 0.1?',
        o: ['It never explores', 'It needs a model of the world', 'It only works for bandits', 'It keeps taking 10% random actions even after the agent knows the best one'], a: 3,
        why: 'Exploration is most useful early. A fixed ε keeps paying the cost of random actions forever; decaying ε, optimism and bonuses all explore less as knowledge grows.' }
    ],
    tryit: {
      task: 'Write the decay schedule <code>epsilon(ep)</code> and find the first episode where ε reaches the floor of 0.05. Then write a linear schedule that goes from 1.0 to 0.05 over 500 episodes and print both at episodes 0, 250 and 500.',
      hint: 'Loop until <code>0.995 ** ep &lt;= 0.05</code>. For the linear one: <code>max(lo, 1.0 - ep * (1.0 - lo) / 500)</code>.',
      solution: [
        'def epsilon(ep, lo=0.05, k=0.995):',
        '    return max(lo, k ** ep)',
        '',
        'def linear(ep, lo=0.05, n=500):',
        '    step = (1.0 - lo) / n',
        '    return max(lo, 1.0 - ep * step)',
        '',
        'ep = 0',
        'while 0.995 ** ep > 0.05:',
        '    ep += 1',
        'print(ep)                        # 598',
        'for e in (0, 250, 500):',
        '    print(e, round(epsilon(e), 3),',
        '          round(linear(e), 3))',
        '# 0 1.0 1.0 | 250 0.286 0.525',
        '# 500 0.082 0.05'
      ].join('\n'),
      lang: 'python'
    }
  },

  'reward-shaping': {
    quiz: [
      { q: 'Why did the +1 flag bonus go wrong?',
        o: ['The bonus was too small to notice', 'The goal reward was removed', 'The agent could collect it again and again by looping, which paid more than finishing', 'Φ was negative'], a: 2,
        why: 'Looping 2 ↔ 3 for 50 steps collected the flag 24 times: 19.0, against 10.6 for finishing. That is reward hacking.' },
      { q: 'What is the potential-based shaping rule?',
        o: ['F = γ·Φ(s′) − Φ(s)', 'F = Φ(s) + Φ(s′)', 'F = +1 at every checkpoint', 'F = r · Φ(s)'], a: 0,
        why: 'The bonus is the (discounted) change in potential between two states.' },
      { q: 'With Φ(s) = s − 5 and γ = 1, what is F for a step back from cell 3 to cell 2?',
        o: ['+1', '0', '−2', '−1'], a: 3,
        why: 'F = Φ(2) − Φ(3) = −3 − (−2) = −1. Going forward again gives +1, so a loop adds up to 0.' },
      { q: 'Why does potential-based shaping keep the same optimal policy?',
        o: ['It removes the base reward', 'Along any path the F terms cancel down to the final potential minus the start potential, so no loop or detour can earn extra', 'It only applies at the goal', 'It changes γ'], a: 1,
        why: 'The sum telescopes: (Φ₁ − Φ₀) + (Φ₂ − Φ₁) + … = Φ<sub>end</sub> − Φ<sub>start</sub>. Only where you end up matters, not the route.' }
    ],
    tryit: {
      task: 'Using the lesson\'s <code>base</code>, <code>ret</code>, <code>finish</code> and <code>loop</code>, try a steeper potential Φ(s) = 2·(s − 5). Does finishing still beat looping? Then write a <i>bad</i> bonus of +0.5 for every step to the right, and check whether it can be farmed.',
      hint: 'A step-right bonus is not a potential difference: a loop pays +0.5 on every 2 → 3 move and nothing back.',
      solution: [
        'def phi2(s):',
        '    return 2 * (s - GOAL)',
        '',
        'def pbrs2(s, s2):',
        '    return base(s, s2) + phi2(s2) - phi2(s)',
        '',
        'def right_bonus(s, s2):',
        '    bonus = 0.5 if s2 > s else 0.0',
        '    return base(s, s2) + bonus',
        '',
        'for R in (pbrs2, right_bonus):',
        '    print(R.__name__,',
        '          round(ret(finish, R), 1),',
        '          round(ret(loop, R), 1))',
        '# pbrs2 19.6 -1.0  finishing still wins',
        '# right_bonus 12.1 8.0  finish wins, but',
        '# each lap earns +0.3: with a longer time',
        '# limit, looping would pay off'
      ].join('\n'),
      lang: 'python'
    }
  }
});
