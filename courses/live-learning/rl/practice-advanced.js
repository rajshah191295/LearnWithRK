/* Reinforcement Learning track — "Check yourself" quizzes and "Try it" tasks for the advanced lessons
 * (PPO, Monte Carlo Tree Search, model-based RL). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'ppo': {
    quiz: [
      {
        q: 'Sample #2 in the lesson has ratio r = 1.40 and advantage A = +1.0, with ε = 0.2. What is its clipped objective L = min(r·A, clip(r, 0.8, 1.2)·A)?',
        o: ['1.40', '1.20', '0.80', '−1.20'],
        a: 1,
        why: 'r·A = 1.40 and clip(r)·A = 1.20. The min keeps 1.20, so the gain stops growing past r = 1.2 and this sample stops pushing the policy further.'
      },
      {
        q: 'Why can PPO safely run <b>K = 4 epochs</b> on the same batch?',
        o: [
          'Clipping removes the reward for moving the ratio far from 1, so the policy stays close to π<sub>old</sub>, where the old batch is still a fair sample',
          'Because the batch is very large, so it never goes out of date',
          'Because the advantages are recomputed after every minibatch',
          'Because PPO does not use gradients'
        ],
        a: 0,
        why: 'Data from π<sub>old</sub> describes π well only while π stays near π<sub>old</sub>. The clip keeps it near, so several passes over one batch are safe.'
      },
      {
        q: 'Sample #4 has A = −1.0 and r = 1.40 (the policy made a bad action <i>more</i> likely). Why is it <b>not</b> clipped?',
        o: [
          'Because 1.40 is inside the 0.8–1.2 range',
          'Because negative advantages are ignored by PPO',
          'Because clipping only applies in epoch 1',
          'The min picks the lower value, −1.40 rather than −1.20, so the full penalty stays and the gradient pushes the policy back'
        ],
        a: 3,
        why: 'PPO’s objective is pessimistic: clipping can remove an incentive to move further, but it never hides a penalty for a change that made things worse.'
      },
      {
        q: 'At the very start of epoch 1, what is the ratio r for every sample?',
        o: ['0, because nothing has been learned yet', '0.8, the lower clip bound', '1.00, because π is still equal to π<sub>old</sub>', '1.2, the upper clip bound'],
        a: 2,
        why: 'r = π<sub>new</sub>(a|s) / π<sub>old</sub>(a|s). Before any gradient step the two policies are the same, so every ratio is 1 and L = A.'
      }
    ],
    tryit: {
      task: 'Write <code>ppo_term(old, new, adv, eps=0.2)</code> that returns the clipped objective for one sample. Use it on the lesson’s batch, <code>[(0.50, 0.55, 2.0), (0.40, 0.56, 1.0), (0.50, 0.30, -1.5), (0.25, 0.35, -1.0)]</code>, and print <code>loss = -mean(L)</code>. You should get −0.2.',
      hint: '<code>r = new / old</code>; clip with <code>max(1 - eps, min(1 + eps, r))</code>; return <code>min(r * adv, clipped * adv)</code>.',
      solution: [
        'def ppo_term(old, new, adv, eps=0.2):',
        '    r = new / old',
        '    c = max(1 - eps, min(1 + eps, r))',
        '    return min(r * adv, c * adv)',
        '',
        'batch = [(0.50, 0.55, 2.0),',
        '         (0.40, 0.56, 1.0),',
        '         (0.50, 0.30, -1.5),',
        '         (0.25, 0.35, -1.0)]',
        'L = [ppo_term(*b) for b in batch]',
        'print([round(x, 2) for x in L])',
        'print(round(-sum(L) / len(L), 2))',
        '# [2.2, 1.2, -1.2, -1.4]  -0.2'
      ].join('\n'),
      lang: 'python'
    }
  },

  'mcts': {
    quiz: [
      {
        q: 'Which MCTS phase adds a <b>new node</b> to the tree?',
        o: ['Selection', 'Simulation', 'Expansion', 'Backpropagation'],
        a: 2,
        why: 'Expansion pops one untried move and adds its child (C3 in the lesson, starting at 0/0). Selection only walks existing nodes.'
      },
      {
        q: 'At N = 10, child A had 3/4 wins and C had 2/3. Why did UCB1 select <b>C</b>?',
        o: [
          'C had the higher win rate',
          'UCB1 always picks the right-most child',
          'A was already fully expanded',
          'C had fewer visits, so its exploration bonus was larger, and its total score (1.91) beat A’s (1.82)'
        ],
        a: 3,
        why: 'UCB1 = w/n + c·√(ln N / n). A wins on w/n (0.75 vs 0.67), but C’s bonus is bigger because n = 3, and the sum decides.'
      },
      {
        q: 'After 1,000 iterations, which move does the lesson’s <code>mcts()</code> return?',
        o: ['The most-visited child, A (600 visits)', 'The child with the highest UCB1 score', 'A random child', 'The child whose last rollout was a win'],
        a: 0,
        why: 'Visit counts are a robust summary: search spends its visits on moves that keep scoring well, and a high count is less noisy than a raw win rate.'
      },
      {
        q: 'In backpropagation the code does <code>r = 1 - r</code> at each level. Why?',
        o: [
          'To keep the win counts below 1',
          'Each node stores wins for the player who moved into it, and players alternate, so a win for one is a loss for the other',
          'To add random noise to the statistics',
          'Because the rollout result is always wrong'
        ],
        a: 1,
        why: 'In a two-player game, the loss for us at C3 counts as a win for the opponent there (1/1), while C on our level gets 0 wins (2/4).'
      }
    ],
    tryit: {
      task: 'Write <code>ucb1(w, n, N, c=√2)</code> and use it to score the lesson’s children at N = 10: A = 3/4, B = 1/3, C = 2/3. Print the scores and the selected child. Then change N to 11 and C to 2/4 and check that A is selected next.',
      hint: '<code>w / n + c * math.sqrt(math.log(N) / n)</code>. Use <code>max(..., key=...)</code> to pick the best.',
      solution: [
        'import math',
        '',
        'def ucb1(w, n, N, c=math.sqrt(2)):',
        '    return w / n + c * math.sqrt(',
        '        math.log(N) / n)',
        '',
        'def pick(kids, N):',
        '    s = {k: ucb1(w, n, N)',
        '         for k, (w, n) in kids.items()}',
        '    return max(s, key=s.get), s',
        '',
        'print(pick({"A": (3, 4), "B": (1, 3),',
        '            "C": (2, 3)}, 10))   # C',
        'print(pick({"A": (3, 4), "B": (1, 3),',
        '            "C": (2, 4)}, 11))   # A'
      ].join('\n'),
      lang: 'python'
    }
  },

  'model-based': {
    quiz: [
      {
        q: 'In Dyna-Q, what does the learned <code>model</code> store?',
        o: ['The Q-table', 'A neural-network policy', 'Only the rewards', 'For each (s, a) the agent has tried: the reward and next state that followed'],
        a: 3,
        why: '<code>model[s, a] = (r, s2)</code>. Planning later picks a stored pair and replays it as if it were a real step.'
      },
      {
        q: 'After the real step, Q(3,→) = 0.5. A planning update replays (2,→) with r = 0 and s′ = 3. With α = 0.5 and γ = 0.9, what is the new Q(2,→)?',
        o: ['0.450', '0.500', '0.225', '0.000'],
        a: 2,
        why: 'Q(2,→) = 0 + 0.5 · (0 + 0.9 · 0.5 − 0) = 0.225. The goal’s value moves one step back without touching the environment.'
      },
      {
        q: 'What is the main benefit of the n = 50 planning updates per real step?',
        o: [
          'They make the environment run faster',
          'Each real experience is reused many times, so far fewer real interactions are needed',
          'They remove the need for exploration',
          'They guarantee the optimal policy after one step'
        ],
        a: 1,
        why: 'This is sample efficiency: compute is spent on imagined updates instead of costly real steps. In the lesson, 4 real steps were enough to reach Q ≈ γ<sup>k</sup>.'
      },
      {
        q: 'When can model-based RL go wrong?',
        o: [
          'When the learned model is wrong: planning then learns confidently from transitions that do not really happen',
          'When the reward is ever 0',
          'When the corridor has more than 4 states',
          'When γ is below 1'
        ],
        a: 0,
        why: 'Planning is only as good as the model. Errors can compound, so real experience must keep correcting the model.'
      }
    ],
    tryit: {
      task: 'Rebuild the lesson’s corridor in plain Python: states 0–4, one action →, reward 1 for reaching 4. Run one real episode that also fills a model, then do 50 planning updates that sweep backwards over the model (3, 2, 1, 0, 3, …). Print Q; it should be close to [0.73, 0.81, 0.9, 1.0].',
      hint: 'Use a list <code>Q = [0.0] * 4</code> and <code>model[s] = (r, s2)</code>. At the goal there is no future, so use 0 instead of <code>Q[s2]</code>.',
      solution: [
        'alpha, gamma = 0.5, 0.9',
        'Q = [0.0] * 4      # Q[s] for action ->',
        'model = {}         # s -> (r, s2)',
        '',
        'def update(s, r, s2):',
        '    best = 0 if s2 == 4 else Q[s2]',
        '    Q[s] += alpha * (r + gamma * best',
        '                     - Q[s])',
        '',
        'for s in range(4):          # real',
        '    r, s2 = int(s == 3), s + 1',
        '    update(s, r, s2)',
        '    model[s] = (r, s2)',
        '',
        'for i in range(50):         # planning',
        '    s = 3 - i % 4',
        '    update(s, *model[s])',
        'print([round(q, 2) for q in Q])',
        '# [0.72, 0.81, 0.9, 1.0]'
      ].join('\n'),
      lang: 'python'
    }
  }
});
