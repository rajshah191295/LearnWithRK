/* AI Agents track — "Check yourself" quizzes and "Try it" tasks for the Foundations lessons (core.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'agent-loop': {
    quiz: [
      { q: 'What are the steps of one turn of the agent loop?', o: ['Train, test, deploy, monitor', 'The model thinks and picks an action, your code runs the tool, the result is added to the messages', 'The user writes a prompt and the model replies once', 'The tool picks a model, then the model runs the tool'], a: 1,
        why: 'Think → act → observe. The observation is appended to <code>messages</code>, and the loop goes round again.' },
      { q: 'In the lesson, how many messages are in the list when the agent gives its final answer?', o: ['3', '4', '5', '6'], a: 3,
        why: '1 user goal + 2 × (assistant call + tool result) + 1 final assistant answer = 6.' },
      { q: 'Why does <code>run_agent</code> have a <code>max_steps</code> limit?', o: ['To make the model smarter', 'Because tools can only run 5 times in Python', 'So a confused model cannot loop forever and waste time and money', 'To keep the prompt short'], a: 2,
        why: 'If the model never produces an answer, the limit still ends the loop. Real agents also cap time and cost.' },
      { q: 'Why is the whole <code>messages</code> list sent to the model on every turn?', o: ['The model has no memory between calls, so the list is its working memory', 'It makes the reply faster', 'The API requires at least 5 messages', 'So the tool can read it'], a: 0,
        why: 'Each model call starts fresh. Earlier actions and tool results only “exist” for the model if they are in the messages.' }
    ],
    tryit: {
      task: 'Change the stand-in model so it <b>never</b> answers: it always asks for <code>weather</code>. Run <code>run_agent</code> with <code>max_steps=3</code>. What does it return, and how many messages are in the list at the end?',
      hint: 'Make <code>llm()</code> always return the weather call. Each step adds 2 messages (assistant + tool) to the 1 user message. Return the list as well so you can count it.',
      solution: [
        'def weather(city): return {"Lisbon": 21}[city]',
        'TOOLS = {"weather": weather}',
        '',
        'def llm(messages):                     # never answers',
        '    return {"tool": "weather", "args": {"city": "Lisbon"}}',
        '',
        'def run_agent(goal, max_steps=3):',
        '    messages = [{"role": "user", "content": goal}]',
        '    for step in range(max_steps):',
        '        reply = llm(messages)',
        '        messages.append({"role": "assistant", "content": reply})',
        '        if "answer" in reply:',
        '            return reply["answer"], messages',
        '        result = TOOLS[reply["tool"]](**reply["args"])',
        '        messages.append({"role": "tool", "content": result})',
        '    return "Stopped: hit max_steps", messages',
        '',
        'text, msgs = run_agent("How warm is Lisbon?")',
        'print(text, len(msgs))   # Stopped: hit max_steps 7'
      ].join('\n'),
      lang: 'python'
    }
  },

  'tool-calling': {
    quiz: [
      { q: 'Which three parts make up a tool definition?', o: ['Name, description and a JSON schema for the arguments', 'URL, password and timeout', 'Model, prompt and temperature', 'Input, output and price'], a: 0,
        why: 'The model reads the name and description to choose a tool, and the schema to know which arguments to send.' },
      { q: 'What does the model return when it wants to use a tool?', o: ['The tool’s result', 'A structured call: the tool name plus its arguments', 'Python code that it runs itself', 'Nothing — the tool starts on its own'], a: 1,
        why: 'The model only asks. Your code receives <code>{name, arguments}</code> and decides whether to run it.' },
      { q: 'The model asks for <code>unit: "K"</code> but the schema allows only C or F. What should your code do?', o: ['Run the tool anyway', 'Crash the program', 'Quietly change it to "C"', 'Skip the tool and send the error back as a tool message'], a: 3,
        why: 'Returning a clear error lets the model correct its call on the next turn, as it did with <code>unit: "F"</code>.' },
      { q: 'What is 21 °C in °F, as the lesson’s tool computes it?', o: ['53.8', '69.8', '70.0', '42'], a: 1,
        why: '21 × 9 / 5 + 32 = 37.8 + 32 = 69.8.' }
    ],
    tryit: {
      task: 'Add a calculator tool. Write a schema for <code>add(a, b)</code> where both are required numbers, and a <code>validate(args)</code> that returns an error string for a missing field or a value that is not a number. Test it with <code>{"a": 2, "b": 3}</code>, <code>{"a": 2}</code> and <code>{"a": 2, "b": "x"}</code>.',
      hint: 'Loop over <code>schema["required"]</code> to find missing keys. Use <code>isinstance(v, (int, float))</code> to check numbers.',
      solution: [
        'add_tool = {"name": "add",',
        '  "description": "Add two numbers",',
        '  "input_schema": {"type": "object",',
        '    "properties": {"a": {"type": "number"},',
        '                   "b": {"type": "number"}},',
        '    "required": ["a", "b"]}}',
        '',
        'def validate(args, schema=add_tool["input_schema"]):',
        '    for key in schema["required"]:',
        '        if key not in args:',
        '            return "missing " + key',
        '        if not isinstance(args[key], (int, float)):',
        '            return key + " must be a number"',
        '',
        'def add(a, b): return a + b',
        '',
        'for args in [{"a": 2, "b": 3}, {"a": 2}, {"a": 2, "b": "x"}]:',
        '    err = validate(args)',
        '    print(f"error: {err}" if err else add(**args))',
        '# 5 / error: missing b / error: b must be a number'
      ].join('\n'),
      lang: 'python'
    }
  },

  'agent-memory': {
    quiz: [
      { q: 'What is an agent’s short-term memory?', o: ['A database of saved facts', 'The model’s weights', 'The messages currently in its context window', 'The tool list'], a: 2,
        why: 'Short-term memory is what the model can see in this call. It is lost when the session ends.' },
      { q: 'The window holds 6 messages and a 7th arrives. The oldest 4 are summarised into 1. How many messages are in the context now?', o: ['4', '3', '6', '7'], a: 0,
        why: '1 summary + the 3 most recent messages = 4, leaving room for the conversation to continue.' },
      { q: 'How does the agent know the user is vegetarian in a brand-new session?', o: ['The model remembers it from training', 'The fact was saved to long-term memory and recalled into the new context', 'The context window is never cleared', 'The user is asked again'], a: 1,
        why: 'Long-term memory lives outside the model. The agent loads saved facts into the prompt when the new session starts.' },
      { q: 'What is a risk of summarising old turns?', o: ['The model becomes slower to train', 'Tools stop working', 'The window gets bigger', 'A detail the user cares about can be lost in the summary'], a: 3,
        why: 'A summary is shorter by design. Save key facts separately, or tell the summariser what must be kept.' }
    ],
    tryit: {
      task: 'Write <code>add(context, msg, window=6, keep=3)</code>: when the context is longer than <code>window</code>, replace everything except the last <code>keep</code> messages with one summary message. Use a stand-in <code>summarize(msgs)</code> that returns <code>"summary of N messages"</code>. Add 7 messages and print the result.',
      hint: 'Split with <code>context[:-keep]</code> and <code>context[-keep:]</code>. Assign back with <code>context[:] = ...</code> so the caller’s list changes.',
      solution: [
        'def summarize(msgs):                   # stand-in llm() call',
        '    return f"summary of {len(msgs)} messages"',
        '',
        'def add(context, msg, window=6, keep=3):',
        '    context.append(msg)',
        '    if len(context) > window:',
        '        old, recent = context[:-keep], context[-keep:]',
        '        note = {"role": "system", "content": summarize(old)}',
        '        context[:] = [note] + recent',
        '',
        'context = []',
        'for i in range(7):',
        '    add(context, {"role": "user", "content": f"msg {i}"})',
        'print([m["content"] for m in context])',
        '# [\'summary of 4 messages\', \'msg 4\', \'msg 5\', \'msg 6\']'
      ].join('\n'),
      lang: 'python'
    }
  },

  'planning': {
    quiz: [
      { q: 'What is task decomposition?', o: ['Deleting tasks that are too hard', 'Running all tasks at the same time', 'Breaking a big goal into small, ordered sub-tasks', 'Training a smaller model'], a: 2,
        why: 'Small steps are easier for the model to do with one or two tool calls, and easier to track.' },
      { q: 'In the lesson, what happens right after “Fetch DB sales” fails?', o: ['It is marked failed and the error goes back to the planner, which adds a new step', 'The agent stops and reports success', 'The next step runs as if nothing happened', 'The whole plan is deleted'], a: 0,
        why: 'Marking it failed keeps the board honest, and the error tells the planner what to change.' },
      { q: 'Where was the new step “Load backup CSV” inserted?', o: ['At the very start', 'At the end of the plan', 'It replaced every step', 'Right after the failed step, before the remaining ones'], a: 3,
        why: '<code>plan[i + 1:i + 1] = ...</code> inserts after position <code>i</code>, so the later steps move down.' },
      { q: 'At the end, the board showed 4 done and 1 failed. Why was the goal still reached?', o: ['Failed steps count as done', 'A recovery step replaced the failed one', 'The planner ignored the failure', 'The report was not needed'], a: 1,
        why: 'The backup CSV gave the same data, so the remaining steps could still finish the goal.' }
    ],
    tryit: {
      task: 'Add a retry limit. Change the loop so the planner is asked for a new route at most <b>2</b> times. If a third failure happens, stop and return <code>"needs a human"</code>. Test with a <code>run()</code> that always fails for any task containing <code>"DB"</code> or <code>"CSV"</code>, and a planner that always suggests <code>"Load backup CSV"</code>.',
      hint: 'Keep a counter <code>replans = 0</code>. In the <code>except</code> block, check it before calling the planner, and increase it after.',
      solution: [
        'def llm_plan(goal, error=None):',
        '    if error: return ["Load backup CSV"]',
        '    return ["Pick dates", "Fetch DB sales", "Email team"]',
        '',
        'def run(task):',
        '    if "DB" in task or "CSV" in task:',
        '        raise TimeoutError("still down")',
        '',
        'def todo(ts): return [{"task": t, "status": "todo"} for t in ts]',
        '',
        'def execute(goal, max_replans=2):',
        '    plan, i, replans = todo(llm_plan(goal)), 0, 0',
        '    while i < len(plan):',
        '        try:',
        '            run(plan[i]["task"])',
        '            plan[i]["status"] = "done"',
        '        except TimeoutError as err:',
        '            plan[i]["status"] = "failed"',
        '            if replans == max_replans:',
        '                return "needs a human", plan',
        '            replans += 1',
        '            plan[i + 1:i + 1] = todo(llm_plan(goal, err))',
        '        i += 1',
        '    return "done", plan',
        '',
        'print(execute("Send the weekly sales report")[0])  # needs a human'
      ].join('\n'),
      lang: 'python'
    }
  }
});
