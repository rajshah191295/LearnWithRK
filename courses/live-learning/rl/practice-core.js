/* Reinforcement Learning track — "Check yourself" quizzes and "Try it" tasks for the Foundations lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'rl-loop': {
    quiz: [
      { q: 'In the corridor lesson, what does <code>env.step(act)</code> give back?',
        o: ['Only the reward', 'The next observation, the reward, <code>terminated</code>, <code>truncated</code> and <code>info</code>', 'The best action for the next step', 'The discounted return G of the episode'], a: 1,
        why: 'The environment answers every action with the new state and a reward, plus two flags that say whether the episode is over. The agent has to work out the best action itself.' },
      { q: 'The rewards are −1, −1, −1, +10 and γ = 0.9. What is the return G?',
        o: ['8.00', '7.29', '10.00', '4.58'], a: 3,
        why: 'G = −1 − 0.9·1 − 0.81·1 + 0.729·10 = −1 − 0.9 − 0.81 + 7.29 = 4.58. Later rewards are weighted by γ<sup>t</sup>.' },
      { q: 'What does <code>terminated = True</code> mean?',
        o: ['The episode reached a natural end, such as the goal', 'A time limit cut the episode short', 'The policy raised an error', 'The last reward was negative'], a: 0,
        why: '<code>terminated</code> marks a real end state (goal, crash). A time limit sets <code>truncated</code> instead, and then you should still bootstrap from V(s′).' },
      { q: 'Why does every step in the corridor cost −1?',
        o: ['To make the agent act at random', 'To stop the episode early', 'So that each extra step lowers the return, which rewards reaching the goal quickly', 'Because all rewards must add up to zero'], a: 2,
        why: 'A small step cost turns "reach the goal" into "reach the goal fast": a longer path collects more −1s and earns a smaller return.' }
    ],
    tryit: {
      task: 'Write <code>discounted_return(rewards, gamma)</code>. Check that the lesson\'s rewards <code>[-1, -1, -1, 10]</code> with γ = 0.9 give 4.58. Then try γ = 0.5: does the goal still pay off?',
      hint: 'Use <code>enumerate</code> to get the time step t and weight each reward by <code>gamma ** t</code>.',
      solution: [
        'def discounted_return(rewards, gamma):',
        '    return sum(gamma ** t * r for t, r',
        '               in enumerate(rewards))',
        '',
        'rs = [-1, -1, -1, 10]',
        'G = discounted_return(rs, 0.9)',
        'print(round(G, 2))          # 4.58',
        'G = discounted_return(rs, 0.5)',
        'print(round(G, 2))          # -0.5',
        '# with gamma 0.5 the +10 is worth only',
        '# 1.25 after 3 steps: the step costs win'
      ].join('\n'),
      lang: 'python'
    }
  },

  'bandit': {
    quiz: [
      { q: 'Pull 1: <code>rand = 0.62</code>, ε = 0.1 and all Q are 0. Which arm is pulled?',
        o: ['A random arm', 'C, because it has the best true payout', 'A, because <code>argmax</code> returns the first of tied values', 'None — the agent waits for more data'], a: 2,
        why: '0.62 ≥ 0.1, so the agent exploits. All estimates tie at 0, and <code>np.argmax</code> picks the first index: arm A.' },
      { q: 'Q<sub>A</sub> = 0.50 after 2 pulls. The 3rd pull of A pays 0. What is the new Q<sub>A</sub>?',
        o: ['0.33', '0.25', '0.50', '0.00'], a: 0,
        why: 'Incremental mean: Q ← Q + (r − Q)/N = 0.50 + (0 − 0.50)/3 = 0.33.' },
      { q: 'Why does the lesson keep ε above 0?',
        o: ['It makes each pull faster', 'It makes Q exact after one pull', 'It removes the need to count pulls', 'Without it the agent could stay on arm A forever and never find the better arm C'], a: 3,
        why: 'Pure greed only updates the arm it already likes. The exploring pull 4 is what discovered that C pays more.' },
      { q: 'After 1,000 pulls, C gets about 93% of the pulls, not 100%. Why?',
        o: ['C pays out only 70% of the time', 'With ε = 0.1, about 10% of pulls are random, and only a third of those land on C', 'The estimates never settle', 'The code caps how often an arm can be pulled'], a: 1,
        why: 'About 90% exploit (almost always C) plus 10% ÷ 3 ≈ 3% random pulls of C gives ≈ 93%. The rest are random pulls of A and B.' }
    ],
    tryit: {
      task: 'Run the lesson\'s ε-greedy bandit for 1,000 pulls with a fixed seed and print Q and N. Then set <code>eps = 0</code> and run again. Which arm does pure greed end up on?',
      hint: 'Use <code>rng = np.random.default_rng(0)</code> so runs repeat. Put the loop in a function <code>run(eps)</code> that returns Q and N.',
      solution: [
        'import numpy as np',
        '',
        'def run(eps, steps=1000, seed=0):',
        '    rng = np.random.default_rng(seed)',
        '    p = np.array([0.3, 0.5, 0.7])',
        '    Q, N = np.zeros(3), np.zeros(3)',
        '    for t in range(steps):',
        '        if rng.random() < eps:',
        '            a = rng.integers(3)',
        '        else:',
        '            a = int(np.argmax(Q))',
        '        r = float(rng.random() < p[a])',
        '        N[a] += 1',
        '        Q[a] += (r - Q[a]) / N[a]',
        '    return Q.round(2), N',
        '',
        'print(run(0.1))  # most pulls go to C',
        'print(run(0.0))  # all 1000 pulls go to A:',
        '# Q stays 0 for B and C, never tried'
      ].join('\n'),
      lang: 'python'
    }
  },

  'value-iteration': {
    quiz: [
      { q: 'In sweep 1, why does only cell (0,2) get a positive value?',
        o: ['It is the start cell', 'The wall blocks the other cells', 'It is closest to the trap', 'It is the only cell next to the goal; every other neighbour still has V = 0'], a: 3,
        why: 'Each sweep looks one step ahead. Only (0,2) can step into the goal (V = 1), so only it gets −0.04 + 0.9·1. Value spreads one step further each sweep.' },
      { q: 'What is V(0,2) after sweep 1, with step reward −0.04 and γ = 0.9?',
        o: ['0.90', '0.86', '1.00', '0.96'], a: 1,
        why: 'V = R + γ·V(goal) = −0.04 + 0.9·1 = 0.86.' },
      { q: 'When does the <code>while True</code> loop stop?',
        o: ['When the largest change in one sweep, delta, is below 1e-6', 'After exactly 6 sweeps, always', 'When the agent reaches the goal', 'When every value is positive'], a: 0,
        why: 'The loop measures the biggest change across all states. In this grid sweep 6 changes nothing, so delta = 0 &lt; 1e-6 and it breaks.' },
      { q: 'What does value iteration need that the bandit lesson did not?',
        o: ['A neural network', 'A replay buffer', 'A known model: where each action leads and what it pays', 'A random number generator'], a: 2,
        why: 'The update calls <code>step(s, a)</code> to look ahead. That is planning with a known model; no trial and error is needed.' }
    ],
    tryit: {
      task: 'A 1-D corridor has cells 0–4. Cell 4 is the goal with V = 1. Actions are left and right (left at cell 0 stays put), step reward −0.04, γ = 0.9. Write value iteration and print the final values.',
      hint: 'Only cells 0–3 are updated. For each cell take the max of <code>-0.04 + 0.9 * V[left]</code> and <code>-0.04 + 0.9 * V[right]</code>, and stop when the biggest change is below 1e-6.',
      solution: [
        'V = [0.0, 0.0, 0.0, 0.0, 1.0]',
        'while True:',
        '    new = V[:]',
        '    for s in range(4):',
        '        left, right = max(s - 1, 0), s + 1',
        '        new[s] = max(-0.04 + 0.9 * V[left],',
        '                     -0.04 + 0.9 * V[right])',
        '    delta = max(abs(a - b)',
        '                for a, b in zip(new, V))',
        '    V = new',
        '    if delta < 1e-6:',
        '        break',
        'print([round(v, 3) for v in V])',
        '# [0.519, 0.621, 0.734, 0.86, 1.0]'
      ].join('\n'),
      lang: 'python'
    }
  },

  'dqn': {
    quiz: [
      { q: 'Why does CartPole need a network instead of a Q-table?',
        o: ['The state is 4 continuous numbers, so there are endless states', 'Tables cannot hold negative numbers', 'A network needs no rewards', 'CartPole has thousands of actions'], a: 0,
        why: 'A table needs one row per state. Continuous positions and speeds never repeat exactly, so a network generalises from similar states instead.' },
      { q: 'For the sampled tuple (s₃, ←, 1.0, s₄, 0), the target net gives Q<sub>tgt</sub>(s₄) = [2.00, 1.60] and γ = 0.99. What is y?',
        o: ['2.00', '3.00', '2.98', '2.58'], a: 2,
        why: 'y = r + γ·max Q<sub>tgt</sub>(s′, ·) = 1.0 + 0.99·2.00 = 2.98. done = 0, so the future counts.' },
      { q: 'Why does DQN learn from a random minibatch of the replay buffer?',
        o: ['To use less memory', 'To break the link between consecutive, very similar steps and to reuse old experience', 'So it can skip the target network', 'Because the environment is random'], a: 1,
        why: 'Back-to-back steps are highly correlated, which makes gradient updates unstable. Random samples look closer to independent data, and each step can be learned from many times.' },
      { q: 'What is the job of the target network?',
        o: ['It chooses the actions', 'It stores the transitions', 'It computes the gradient', 'It gives stable targets: a frozen copy that is synced only every 500 steps'], a: 3,
        why: 'If the same net produced both the prediction and the target, every update would move the target too. A slowly-updated copy keeps the target still for a while.' }
    ],
    tryit: {
      task: 'Write <code>td_targets(r, done, q_next, gamma)</code> for a whole batch with NumPy, where <code>q_next</code> holds the target net\'s Q-values for s′. Check the lesson\'s example (2.98), and check that a terminal step gives just r.',
      hint: 'Take <code>q_next.max(axis=1)</code> and multiply the future part by <code>(1 - done)</code>.',
      solution: [
        'import numpy as np',
        '',
        'def td_targets(r, done, q_next, gamma=0.99):',
        '    best = q_next.max(axis=1)',
        '    return r + gamma * (1 - done) * best',
        '',
        'r = np.array([1.0, 1.0])',
        'done = np.array([0.0, 1.0])',
        'q_next = np.array([[2.00, 1.60],',
        '                   [5.00, 4.00]])',
        'print(td_targets(r, done, q_next).round(2))',
        '# [2.98 1.  ]  terminal step: just r'
      ].join('\n'),
      lang: 'python'
    }
  },

  'policy-gradient': {
    quiz: [
      { q: 'The policy net outputs logits [0.2, 0, −0.2] for ←, ↑, →. What does softmax make of them?',
        o: ['0.33 / 0.33 / 0.33', '0.40 / 0.33 / 0.27', '0.20 / 0.00 / −0.20', '0.50 / 0.30 / 0.20'], a: 1,
        why: 'softmax(z) = e<sup>z</sup> / Σe<sup>z</sup>: e<sup>0.2</sup> = 1.22, e<sup>0</sup> = 1, e<sup>−0.2</sup> = 0.82, total 3.04 → 0.40, 0.33, 0.27.' },
      { q: 'Episode 1 has rewards 0, 0, 1 and γ = 0.9. What is the return at t = 0?',
        o: ['1.00', '0.90', '1.90', '0.81'], a: 3,
        why: 'Backward: G₂ = 1, G₁ = 0 + 0.9·1 = 0.9, G₀ = 0 + 0.9·0.9 = 0.81.' },
      { q: 'Episode 2 picks ← at s₀ and ends with return G = −0.9. What does the update do?',
        o: ['Raises π(←)', 'Leaves π unchanged', 'Lowers π(←) and gives the other actions more probability', 'Sets π(←) to 0'], a: 2,
        why: 'The step is ∇log π(←)·G. A negative G pushes the logit of ← down, so π(←) falls from 0.34 to 0.25 and the rest gain.' },
      { q: 'Why is the loss written as <code>-sum(logp * G)</code>?',
        o: ['Minimising it is the same as gradient ascent on the expected return', 'It is the squared TD error', 'It measures the size of the network', 'It keeps the policy deterministic'], a: 0,
        why: 'Optimisers minimise. Putting a minus in front turns "increase log π(a|s)·G" into a loss to minimise.' }
    ],
    tryit: {
      task: 'Write <code>returns(rewards, gamma)</code> that walks backward and returns G for every step. Then apply one REINFORCE update directly to the logits of s₀: <code>z += lr * G * (onehot(a) - softmax(z))</code>, with z = [0.2, 0, −0.2], a = → (index 2), G = 0.81 and lr = 0.5. Does π(→) reach 0.37?',
      hint: 'Loop over <code>reversed(rewards)</code> with <code>G = r + gamma * G</code> and insert each G at the front.',
      solution: [
        'import numpy as np',
        '',
        'def returns(rewards, gamma):',
        '    G, out = 0.0, []',
        '    for r in reversed(rewards):',
        '        G = r + gamma * G',
        '        out.insert(0, G)',
        '    return out',
        '',
        'def softmax(z):',
        '    e = np.exp(z - z.max())',
        '    return e / e.sum()',
        '',
        'G = returns([0, 0, 1], 0.9)',
        'print([round(g, 2) for g in G])',
        '# [0.81, 0.9, 1.0]',
        'z = np.array([0.2, 0.0, -0.2])',
        'onehot = np.eye(3)[2]          # action ->',
        'z += 0.5 * G[0] * (onehot - softmax(z))',
        'print(softmax(z).round(2))',
        '# [0.34 0.29 0.37]'
      ].join('\n'),
      lang: 'python'
    }
  },

  'actor-critic': {
    quiz: [
      { q: 'In s₀ the critic says V(s₀) = 0.50. The step gives r = 0 and V(s₁) = 0.80, γ = 0.9. What is the TD error δ?',
        o: ['+0.30', '−0.22', '+0.80', '+0.22'], a: 3,
        why: 'δ = r + γ·V(s′) − V(s) = 0 + 0.9·0.80 − 0.50 = +0.22.' },
      { q: 'What does δ &gt; 0 tell the actor?',
        o: ['The action went better than expected, so make it more likely', 'The action was bad, so make it less likely', 'End the episode now', 'Copy the critic\'s weights'], a: 0,
        why: 'δ works as the advantage: positive means the outcome beat the critic\'s forecast, so the actor\'s loss pushes that action\'s probability up.' },
      { q: 'With learning rate 0.5 and the loss ½δ², the critic moves V(s₀) = 0.50 by δ = +0.22. What is the new V(s₀)?',
        o: ['0.72', '0.61', '0.50', '0.39'], a: 1,
        why: 'The gradient step on ½δ² moves V by lr·δ = 0.5·0.22 = 0.11, so V(s₀) = 0.61 — halfway to the target 0.72.' },
      { q: 'What is the main gain of actor-critic over plain REINFORCE?',
        o: ['It needs no neural network', 'It never has to explore', 'It learns at every step from the TD error instead of waiting for the full return, with lower variance', 'It needs a model of the environment'], a: 2,
        why: 'REINFORCE waits for the end of the episode and uses a noisy return. The critic gives an instant, lower-variance signal at each step.' }
    ],
    tryit: {
      task: 'Write <code>ac_step(V_s, V_s2, r, gamma=0.9, lr=0.5)</code> that returns the TD error δ and the critic\'s new V(s). Check both steps of the lesson: (0.50, 0.80, r = 0) and (0.80, 0.40, r = −1).',
      hint: 'δ = r + γ·V(s′) − V(s); the critic moves by <code>lr * delta</code>.',
      solution: [
        'def ac_step(V_s, V_s2, r, gamma=0.9,',
        '            lr=0.5):',
        '    delta = r + gamma * V_s2 - V_s',
        '    V_new = V_s + lr * delta',
        '    return round(delta, 2), round(V_new, 2)',
        '',
        'print(ac_step(0.50, 0.80, 0))',
        '# (0.22, 0.61)',
        'print(ac_step(0.80, 0.40, -1))',
        '# (-1.44, 0.08)'
      ].join('\n'),
      lang: 'python'
    }
  }
});
