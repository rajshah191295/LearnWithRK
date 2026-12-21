/* Reinforcement Learning track — "Go deeper" notes for every lesson (core + advanced). */
window.LL_DEEPER = {
  'rl-loop': {
    facts: [
      ['Formalism', 'Markov Decision Process (S, A, P, R, γ): the next state depends only on the current state and action'],
      ['Return', '<code>G<sub>t</sub> = r<sub>t+1</sub> + γ·r<sub>t+2</sub> + γ²·r<sub>t+3</sub> + …</code>'],
      ['Discount γ', 'Usually 0.9–0.999; keeps infinite-horizon returns finite and sets the planning horizon (~1/(1−γ) steps)'],
      ['Gymnasium API', '<code>obs, r, terminated, truncated, info = env.step(a)</code>']
    ],
    pitfalls: [
      '<b>Reward hacking</b>: the agent maximizes the reward you wrote, not the behaviour you meant — e.g. looping to farm a bonus instead of finishing.',
      'Treating <code>truncated</code> (time limit) like <code>terminated</code>: on truncation you should still bootstrap from V(s′).',
      'Sparse rewards (only at the goal) make learning very slow without exploration bonuses or reward shaping.'
    ],
    uses: [
      'Game-playing agents (Atari, Go, StarCraft, Dota).',
      'Robot locomotion and manipulation, usually trained in simulation first.',
      'RLHF: fine-tuning LLMs against a learned reward model of human preferences.',
      'Recommendation, ad bidding and resource scheduling as sequential decisions.'
    ],
    interview: [
      { q: 'How does RL differ from supervised learning?', a: 'There are no correct labels, only a scalar reward that may be delayed; the agent\'s own actions decide which data it sees, so it must balance exploration and exploitation.' },
      { q: 'Why discount future rewards?', a: 'γ &lt; 1 keeps the return finite in continuing tasks, reduces variance, and expresses a preference for sooner rewards; γ = 1 is fine only for episodic tasks.' },
      { q: 'What is the Markov property?', a: 'The current state contains all information needed to predict the future: P(s′, r | s, a) does not depend on earlier history. If observations are partial, you stack frames or use a recurrent policy.' }
    ]
  },

  'bandit': {
    facts: [
      ['Setting', 'One state, k actions: no state transitions, so no credit assignment over time'],
      ['Update', '<code>Q ← Q + (r − Q) / N</code> (sample mean); use a constant step α for non-stationary rewards'],
      ['ε-greedy', 'Random arm with probability ε (e.g. 0.1), otherwise <code>argmax Q</code>'],
      ['Metric', '<b>Regret</b> = reward lost vs always pulling the best arm; UCB and Thompson sampling get O(log T)']
    ],
    pitfalls: [
      'A fixed ε explores forever, so regret keeps growing linearly; decay ε or use UCB / Thompson sampling.',
      'Pure greedy (ε = 0) can lock onto a bad arm after one lucky pull.',
      'Sample averages adapt slowly when payout rates drift over time.'
    ],
    uses: [
      'A/B/n testing that shifts traffic to the winning variant while the test runs.',
      'Choosing ads, headlines or thumbnails to show.',
      'Recommendation with contextual bandits (e.g. LinUCB).',
      'Adaptive clinical trials and dynamic pricing.'
    ],
    interview: [
      { q: 'What is the exploration–exploitation trade-off?', a: 'Exploiting picks the best-known action for reward now; exploring tries others to improve the estimates. Too little exploration can miss the best arm, too much wastes reward.' },
      { q: 'How does UCB1 explore without randomness?', a: 'It picks <code>argmax Q + c·√(ln t / N)</code>: arms tried rarely get a large bonus, so uncertainty itself drives exploration ("optimism in the face of uncertainty").' },
      { q: 'How does Thompson sampling work?', a: 'Keep a posterior per arm (e.g. Beta(wins+1, losses+1)), sample one value from each, and pull the arm with the highest sample; arms are chosen with the probability that they are best.' }
    ]
  },

  'value-iteration': {
    facts: [
      ['Type', '<b>Model-based</b> dynamic programming — needs P(s′|s,a) and R'],
      ['Update', '<code>V(s) ← max<sub>a</sub> Σ<sub>s′</sub> P(s′|s,a)·[R + γ·V(s′)]</code>'],
      ['Convergence', 'The Bellman optimality operator is a γ-contraction, so V converges to V* for γ &lt; 1'],
      ['Cost', 'O(|S|²·|A|) per sweep — fine for small tables, infeasible for large state spaces']
    ],
    pitfalls: [
      'Requires a known, exact model of the environment — rarely available in practice.',
      'Curse of dimensionality: the table grows exponentially with the number of state variables.',
      'Stopping on a loose threshold gives approximate values (the greedy policy is often already optimal earlier).'
    ],
    uses: [
      'Planning in known MDPs: inventory control, maintenance scheduling, grid navigation.',
      'Exact baselines for testing learning algorithms on small problems.',
      'The conceptual basis of Q-learning, DQN and fitted value iteration.'
    ],
    interview: [
      { q: 'Value iteration vs policy iteration?', a: 'Policy iteration alternates full policy evaluation and greedy improvement and needs few iterations; value iteration folds a single max-backup into each sweep, so iterations are cheaper but more numerous.' },
      { q: 'Why does value iteration converge?', a: 'The Bellman optimality backup is a contraction in the max-norm with factor γ, so each sweep shrinks the error by at least γ and the fixed point V* is unique.' }
    ]
  },

  'dqn': {
    facts: [
      ['Type', '<b>Off-policy</b>, model-free, value-based; discrete actions only'],
      ['Target', '<code>y = r + γ·(1 − done)·max<sub>a′</sub> Q<sub>tgt</sub>(s′, a′)</code>'],
      ['Stabilizers', 'Experience replay (~10⁵–10⁶ transitions) and a target network synced every C steps (or soft-updated)'],
      ['Typical', 'ε-greedy decaying 1.0 → 0.05, Adam/RMSProp, Huber loss, minibatch 32']
    ],
    pitfalls: [
      'Max over noisy Q-values causes <b>overestimation</b>; Double DQN selects a′ with the online net and evaluates it with the target net.',
      'The "deadly triad" (function approximation + bootstrapping + off-policy) can diverge without replay and a target network.',
      'Forgetting <code>(1 − done)</code> bootstraps past the end of an episode.',
      'Very sensitive to hyperparameters and reward scale; it cannot handle continuous actions directly.'
    ],
    uses: [
      'Atari games from pixels (DeepMind, 2015).',
      'Discrete control: traffic signals, job scheduling, network routing.',
      'Recommendation and ad-bidding systems with a discrete action set.'
    ],
    interview: [
      { q: 'Why use a replay buffer?', a: 'Consecutive transitions are highly correlated; sampling random minibatches from a buffer makes updates closer to i.i.d. and reuses each transition many times.' },
      { q: 'Why a separate target network?', a: 'If the same network produced both the prediction and the target, every update would move the target too; freezing a copy for C steps gives a stable regression target.' },
      { q: 'Why is DQN off-policy?', a: 'Its target uses the greedy max over a′, not the action the behaviour (ε-greedy) policy would take, so it can learn from old data produced by earlier policies.' }
    ]
  },

  'policy-gradient': {
    facts: [
      ['Type', '<b>On-policy</b>, model-free, policy-based; handles discrete and continuous actions'],
      ['Gradient', '<code>∇J(θ) = E[∇ log π<sub>θ</sub>(a|s) · G<sub>t</sub>]</code> (REINFORCE)'],
      ['Baseline', 'Subtracting b(s), usually V(s), cuts variance without adding bias'],
      ['Output', 'A stochastic policy: softmax logits or the mean/std of a Gaussian']
    ],
    pitfalls: [
      'Very <b>high variance</b>: Monte Carlo returns over a whole episode are noisy, so learning is slow without a baseline.',
      '<b>Sample inefficient</b>: on-policy data must be thrown away after each update.',
      'A step size that is too large can collapse the policy to a bad deterministic one with no way back.',
      'Entropy can drop too early; an entropy bonus keeps exploring.'
    ],
    uses: [
      'Continuous control in robotics and simulated locomotion.',
      'The basis of PPO, used in RLHF for LLMs.',
      'Sequence generation and combinatorial optimization with non-differentiable rewards.'
    ],
    interview: [
      { q: 'What is the log-derivative trick?', a: '<code>∇π = π·∇log π</code>, which turns the gradient of an expectation over sampled actions into an expectation we can estimate from samples, without differentiating the environment.' },
      { q: 'Why does a baseline not bias the gradient?', a: 'E[∇ log π(a|s)·b(s)] = b(s)·∇Σ<sub>a</sub> π(a|s) = b(s)·∇1 = 0, so subtracting any action-independent baseline keeps the expectation the same while lowering variance.' }
    ]
  },

  'actor-critic': {
    facts: [
      ['Type', '<b>On-policy</b> (A2C/A3C), model-free; actor = policy, critic = value function'],
      ['TD error', '<code>δ = r + γ·V(s′) − V(s)</code>, a one-step estimate of the advantage'],
      ['Updates', 'Actor: <code>−log π(a|s)·δ</code>; critic: <code>½·δ²</code>; often + an entropy bonus'],
      ['Variants', 'n-step returns or GAE(λ) trade bias against variance']
    ],
    pitfalls: [
      'A poor critic gives biased advantages and misleads the actor; the critic often needs a larger learning rate or more steps.',
      'Letting gradients from the actor loss flow into the target, or forgetting to <code>detach()</code> δ.',
      'A shared body can let one head\'s loss swamp the other; weight the value loss (e.g. 0.5).'
    ],
    uses: [
      'A2C/A3C baselines on Atari and continuous control.',
      'The core of PPO, SAC, TD3 and IMPALA.',
      'Game and robotics agents trained with many parallel environments.'
    ],
    interview: [
      { q: 'Actor-critic vs REINFORCE?', a: 'REINFORCE waits for the full Monte Carlo return (unbiased, high variance); actor-critic bootstraps from V(s′) and updates every step — lower variance at the cost of some bias.' },
      { q: 'What is the advantage function?', a: 'A(s, a) = Q(s, a) − V(s): how much better an action is than the policy\'s average in that state. The TD error δ is an unbiased sample of it when V is exact.' }
    ]
  },

  'ppo': {
    facts: [
      ['Type', '<b>On-policy</b>, model-free, actor-critic'],
      ['Objective', '<code>L = E[min(r·A, clip(r, 1−ε, 1+ε)·A)]</code>, r = π<sub>θ</sub>(a|s) / π<sub>old</sub>(a|s)'],
      ['Hyperparameters', 'ε = 0.1–0.3 (0.2 default), 3–10 epochs, minibatches of 64–4096, GAE λ = 0.95, γ = 0.99'],
      ['Full loss', 'Clip loss + c₁·value loss − c₂·entropy bonus']
    ],
    pitfalls: [
      'Too many epochs or a large learning rate still drift far from π<sub>old</sub>; monitor approximate KL and stop early.',
      'Computing the ratio from probabilities instead of <code>exp(logp − logp_old)</code> is numerically unstable.',
      'Small "implementation details" — advantage normalization, observation/reward scaling, gradient clipping — change results a lot.',
      'Still on-policy: each batch is discarded after K epochs, so it needs many environment steps.'
    ],
    uses: [
      'RLHF for instruction-tuned LLMs (InstructGPT / ChatGPT).',
      'OpenAI Five (Dota 2) and many game agents.',
      'Robot locomotion trained in massively parallel simulators.'
    ],
    interview: [
      { q: 'Why clip the ratio?', a: 'Reusing a batch for several epochs lets the policy over-optimize a surrogate that is only accurate near π<sub>old</sub>; clipping removes any gain from moving r outside [1−ε, 1+ε], so updates stay small.' },
      { q: 'Why take the min of the clipped and unclipped terms?', a: 'It makes the objective a pessimistic lower bound: improvements are capped, but if a change makes things worse (e.g. r &gt; 1+ε with A &lt; 0) the full penalty is kept.' },
      { q: 'PPO vs TRPO?', a: 'TRPO enforces a hard KL constraint with a second-order (conjugate-gradient) step; PPO approximates the same trust region with a first-order clipped objective that is much simpler to implement.' }
    ]
  },

  'mcts': {
    facts: [
      ['Type', '<b>Planning</b> with a simulator or known rules (model-based); anytime — stop whenever the budget runs out'],
      ['Selection', '<code>UCB1 = w/n + c·√(ln N / n)</code>, c ≈ √2 for rewards in [0, 1]'],
      ['Phases', 'Selection → Expansion → Simulation (rollout) → Backpropagation'],
      ['Final move', 'Most-visited child (robust); AlphaZero samples from visit counts early in self-play']
    ],
    pitfalls: [
      'In two-player games, wins must be counted from the perspective of the player who moved; mixing perspectives makes the search help the opponent.',
      'Random rollouts are poor evaluators in long or tactical games — modern systems use a value network instead.',
      'Huge branching factors spread visits thin; priors (PUCT) or progressive widening are needed.',
      'Choosing the child with the best win rate can pick a move with only a handful of lucky visits.'
    ],
    uses: [
      'AlphaGo, AlphaZero and MuZero (Go, chess, shogi, Atari).',
      'General game playing and board / card game AI.',
      'Planning and scheduling problems, and search over reasoning steps for LLMs.'
    ],
    interview: [
      { q: 'Why pick the most-visited move instead of the highest win rate?', a: 'UCB1 already sends more visits to moves that keep scoring well, so visit count is a less noisy signal; a high win rate from few visits may just be luck.' },
      { q: 'What does the c constant control?', a: 'The exploration bonus: larger c spreads visits to less-tried moves, smaller c deepens the search on the current best; √2 is the theoretical choice for rewards in [0, 1].' },
      { q: 'How did AlphaZero change MCTS?', a: 'It replaces random rollouts with a value network and guides selection with PUCT, which adds a policy-network prior P(s, a) to the exploration term.' }
    ]
  },

  'model-based': {
    facts: [
      ['Type', '<b>Model-based</b>: learn p(s′, r | s, a), then plan; Dyna-Q\'s value updates are off-policy Q-learning'],
      ['Dyna loop', '1 real step → direct RL update + model update → n simulated updates from the model'],
      ['Key knob', '<code>n_plan</code>: more planning per real step = fewer real interactions, more compute'],
      ['Modern examples', 'PETS, MBPO, Dreamer (world models), MuZero (learned model + MCTS)']
    ],
    pitfalls: [
      '<b>Model bias</b>: the agent can exploit errors in the learned model and plan policies that fail in reality.',
      'Compounding errors over long imagined rollouts; MBPO keeps rollouts short and branches them from real states.',
      'A tabular model of a stochastic or changing environment gets stale (Dyna-Q+ adds an exploration bonus for old transitions).',
      'Extra compute and engineering: two models to train, and model accuracy does not always mean better control.'
    ],
    uses: [
      'Robotics, where real interactions are slow, costly or risky.',
      'Dreamer-style agents that learn behaviours inside a learned world model.',
      'MuZero for games and video compression; model-predictive control in industry.'
    ],
    interview: [
      { q: 'Why is model-based RL more sample-efficient?', a: 'Each real transition trains a model that can generate many simulated transitions, so the value function or policy gets far more updates per real environment step.' },
      { q: 'How do you limit the damage from model errors?', a: 'Use ensembles to estimate uncertainty, keep imagined rollouts short, mix real and model data, and keep refitting the model on fresh experience.' }
    ]
  }
};
