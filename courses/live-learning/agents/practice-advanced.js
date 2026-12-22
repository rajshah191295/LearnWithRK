/* AI Agents track — "Check yourself" quizzes and "Try it" tasks for the advanced lessons (advanced.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'multi-agent': {
    quiz: [
      { q: 'What is the orchestrator’s main job?', o: ['Doing all the research itself', 'Splitting the task, handing out sub-tasks and merging the results', 'Checking the workers’ spelling', 'Storing the model weights'], a: 1,
        why: 'The orchestrator plans and coordinates. The detailed work happens in the workers, each in its own clean context.' },
      { q: 'Three workers take 18 s, 22 s and 15 s and run in parallel. Planning takes 4 s and merging 6 s. How long is the whole run?', o: ['55 s', '61 s', '32 s', '22 s'], a: 2,
        why: 'In parallel you wait for the slowest worker: 4 + 22 + 6 = 32 s. One agent doing them in turn would need 18 + 22 + 15 + 6 = 61 s.' },
      { q: 'Why does the team use more tokens than one agent?', o: ['Parallel calls are priced higher', 'Every agent reads its own instructions, tools and context, and the orchestrator adds planning and merging', 'Workers must use a bigger model', 'Tokens are counted twice in parallel'], a: 1,
        why: 'Each agent starts its own context with its own prompt and tools. Planning and merging add more calls on top.' },
      { q: 'Which task is the <b>worst</b> fit for parallel workers?', o: ['Reviewing 10 separate files', 'Researching 5 companies', 'Translating 20 independent product pages', 'A chain of steps where each step needs the result of the one before'], a: 3,
        why: 'Parallel workers help only when parts are independent. A chain of dependent steps cannot run in parallel and is better in one agent.' }
    ],
    tryit: {
      task: 'Write <code>run_times(plan, workers, merge)</code> that returns the total time for one agent (workers one after another) and for an orchestrator team (workers in parallel). Check that <code>run_times(4, [18, 22, 15], 6)</code> gives <code>(61, 32)</code>.',
      hint: 'One agent: <code>sum(workers) + merge</code> (it does not need a separate plan). Team: <code>plan + max(workers) + merge</code>.',
      solution: [
        'def run_times(plan, workers, merge):',
        '    one_agent = sum(workers) + merge',
        '    team = plan + max(workers) + merge',
        '    return one_agent, team',
        '',
        'print(run_times(4, [18, 22, 15], 6))   # (61, 32)',
        'print(run_times(4, [10, 10, 10, 10], 6))   # (46, 20)'
      ].join('\n'),
      lang: 'python'
    }
  },

  'reflection': {
    quiz: [
      { q: 'What are the three steps of the reflection loop?', o: ['Plan, act, observe', 'Generate, critique, revise', 'Embed, search, answer', 'Split, run, merge'], a: 1,
        why: 'The generator writes a draft, a critic scores it against criteria, and the generator revises using that feedback.' },
      { q: 'Why give the critic a <b>rubric</b> instead of asking “is this good?”', o: ['It makes the model faster', 'Rubrics are needed for parallel calls', 'Clear criteria give specific, comparable scores and feedback', 'It lowers the token cost to zero'], a: 2,
        why: 'With concrete rules the critic can say exactly what fails and how to fix it, and scores can be compared between rounds.' },
      { q: 'The pass mark is 8 and the scores are 3, 7, 9. How many critique calls run?', o: ['3', '2', '4', '9'], a: 0,
        why: 'Round 1 scores 3, round 2 scores 7, round 3 scores 9 ≥ 8 and the loop stops: 3 critiques (plus the first draft and 2 revisions).' },
      { q: 'Why does the loop also need <code>MAX_ROUNDS</code>?', o: ['To make the score higher', 'So the critic can skip rules', 'Python needs it for <code>for</code> loops', 'The score may never reach the pass mark, so a cap stops endless loops and cost'], a: 3,
        why: 'Without a cap a hard task can loop forever. Stop on “passed or N rounds”, whichever comes first.' }
    ],
    tryit: {
      task: 'Write <code>reflect(scores, pass_mark, max_rounds)</code>. <code>scores</code> lists the score each round would get. Return how many rounds run and the final score. Check <code>reflect([3, 7, 9], 8, 4)</code> → <code>(3, 9)</code> and <code>reflect([3, 4, 5, 5, 6], 8, 4)</code> → <code>(4, 5)</code>.',
      hint: 'Loop over <code>scores[:max_rounds]</code> with <code>enumerate(..., 1)</code> and return as soon as a score reaches the pass mark.',
      solution: [
        'def reflect(scores, pass_mark, max_rounds):',
        '    rnd, score = 0, None',
        '    for rnd, score in enumerate(scores[:max_rounds], 1):',
        '        if score >= pass_mark:',
        '            break                # passed: stop early',
        '    return rnd, score',
        '',
        'print(reflect([3, 7, 9], 8, 4))        # (3, 9)',
        'print(reflect([3, 4, 5, 5, 6], 8, 4))  # (4, 5): cap reached'
      ].join('\n'),
      lang: 'python'
    }
  },

  'context-engineering': {
    quiz: [
      { q: 'Why set a <b>budget</b> below the context window?', o: ['The model refuses prompts above the budget', 'To compact early, before the window is full and facts are cut', 'Budgets make tokens cheaper', 'The window grows when you reach the budget'], a: 1,
        why: 'Acting at the budget leaves room for the next tool output and avoids a sudden overflow.' },
      { q: 'What is a scratchpad (notes file) for?', o: ['Storing exact key facts outside the context so they survive compaction', 'Making the system prompt longer', 'Holding the model’s weights', 'Logging every token the model reads'], a: 0,
        why: 'Notes on disk keep file names, IDs and findings safe. The agent reads them back only when needed.' },
      { q: 'A sub-agent reads 6.0k tokens of logs and returns a 0.4k answer. How much does the main context grow?', o: ['6.4k', '6.0k', '0.4k', 'Nothing at all'], a: 2,
        why: 'The sub-agent’s reading happens in its own clean context. Only its short answer is added to the main one.' },
      { q: 'The context holds 1.5k of system prompt and three tool outputs of 4.0k, 2.5k and 5.5k. Each output is compacted to 0.4k and 0.5k of notes are added. What is the new size?', o: ['13.5k', '3.2k', '1.2k', '2.7k'], a: 1,
        why: '1.5 + 3 × 0.4 + 0.5 = 3.2k, down from 1.5 + 4.0 + 2.5 + 5.5 = 13.5k.' }
    ],
    tryit: {
      task: 'Write <code>manage(context, output, budget, summary_size)</code>. <code>context</code> is a list of token counts; item 0 is the system prompt. If adding <code>output</code> would pass the budget, first replace every other item with <code>summary_size</code>. Then add the output and return the new list. Check: <code>manage([1500, 4000, 2500, 5500], 1200, 14000, 400)</code> → <code>[1500, 400, 400, 400, 1200]</code>.',
      hint: 'Test <code>sum(context) + output &gt; budget</code>. If true, build <code>[context[0]] + [summary_size] * (len(context) - 1)</code>.',
      solution: [
        'def manage(context, output, budget, summary_size):',
        '    if sum(context) + output > budget:',
        '        context = [context[0]] + [summary_size] * (len(context) - 1)',
        '    return context + [output]',
        '',
        'ctx = manage([1500, 4000, 2500, 5500], 1200, 14000, 400)',
        'print(ctx, sum(ctx))     # [1500, 400, 400, 400, 1200] 3900',
        'print(manage([1500, 4000], 1200, 14000, 400))   # under budget: no compaction'
      ].join('\n'),
      lang: 'python'
    }
  },

  'computer-use': {
    quiz: [
      { q: 'What is the order of one computer-use turn?', o: ['Click, then decide, then screenshot', 'Screenshot, model decides, click or type, then a new screenshot', 'Call the API, then take a screenshot', 'Type everything first, then take one screenshot'], a: 1,
        why: 'The agent must see the screen before acting, and needs a new screenshot to check what the action did.' },
      { q: 'A screen is 1280 × 800 px. A button is drawn from x = 960 to 1100 and y = 236 to 280. Where should the agent click?', o: ['(1030, 258)', '(960, 236)', '(1100, 280)', '(258, 1030)'], a: 0,
        why: 'Aim at the centre: x = (960 + 1100) / 2 = 1030, y = (236 + 280) / 2 = 258. x is across, y is down.' },
      { q: 'Why is computer use slower and more costly than an API tool?', o: ['Mouse clicks are billed per pixel', 'APIs are always free', 'Every step needs a screenshot and a model call on the image', 'The screen must be refreshed by a human'], a: 2,
        why: 'Six turns of screenshot + model call took about 18 s and 9k tokens in the lesson; one API call did the same job in under a second.' },
      { q: 'Which action should pause for a human to confirm?', o: ['Scrolling down a page', 'Taking a screenshot', 'Typing into a search box', 'Clicking “Issue refund”'], a: 3,
        why: 'Actions that move money, delete data or send messages are hard to undo, so a human should approve them first.' }
    ],
    tryit: {
      task: 'Write <code>center(box)</code> that returns the click point of a box <code>{"x", "y", "w", "h"}</code>, and <code>needs_confirm(action)</code> that returns <code>True</code> when the target label contains a risky word (refund, pay, delete, send). Check <code>center({"x": 200, "y": 500, "w": 240, "h": 60})</code> → <code>(320, 530)</code>.',
      hint: 'The centre is <code>x + w // 2</code> and <code>y + h // 2</code>. For the check, lower-case the label and use <code>any(word in label for word in RISKY)</code>.',
      solution: [
        'RISKY = ("refund", "pay", "delete", "send")',
        '',
        'def center(box):',
        '    return box["x"] + box["w"] // 2, box["y"] + box["h"] // 2',
        '',
        'def needs_confirm(action):',
        '    label = action.get("label", "").lower()',
        '    return any(word in label for word in RISKY)',
        '',
        'print(center({"x": 200, "y": 500, "w": 240, "h": 60}))   # (320, 530)',
        'print(needs_confirm({"label": "Issue refund"}))         # True',
        'print(needs_confirm({"label": "Search orders"}))        # False'
      ].join('\n'),
      lang: 'python'
    }
  }
});
