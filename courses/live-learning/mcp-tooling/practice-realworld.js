/* MCP & Agent Tooling track: "Check yourself" quizzes and "Try it" tasks for the Real world lessons.
 * People, companies, incidents and figures are fictional examples. General education, not legal advice. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'company-data': {
    quiz: [
      { q: 'Hoshi Logistics classified six sources. How many did phase 1 connect?', o: ['6', '5', '4', '2'], a: 2,
        why: 'HR files and salaries stay out (restricted, not needed) and sales forecasts wait, so 4 of 6 are connected.' },
      { q: 'An Osaka branch user asks the assistant about customers. The CRM has 1,200. How many should the assistant be able to see?', o: ['All 1,200, so answers are complete', 'The 310 the user could see anyway', 'None: customer data is never allowed', 'Only the first 100'], a: 1,
        why: 'The server acts as the user and applies their normal permissions. The assistant never sees more than the person could.' },
      { q: 'Where should phone numbers be masked?', o: ['On the server, before data leaves it', 'In the model’s system prompt', 'In the chat UI after the answer', 'Nowhere: the audit log needs them'], a: 0,
        why: 'Once data reaches the model it can show up in any answer. Mask at the source.' },
      { q: 'What belongs in the audit log for each call?', o: ['Nothing: logs are a privacy risk', 'Only errors', 'The full unmasked rows', 'Who called which tool, with which arguments and how many rows came back'], a: 3,
        why: 'That answers “what did the assistant read and for whom?” without copying the personal data itself.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write <code>plan(sources)</code> that takes <code>{name: class}</code> and returns three lists: <b>connect</b> (public, internal), <b>review</b> (confidential: needs owner sign-off, masking and per-user access) and <b>exclude</b> (restricted). Run it on five sources.',
      hint: 'A dictionary from class to bucket keeps it short. Loop over the sources and append each name to its bucket.',
      solution: [
        'BUCKET = {"public": "connect", "internal": "connect",',
        '          "confidential": "review", "restricted": "exclude"}',
        'def plan(sources):',
        '    out = {"connect": [], "review": [], "exclude": []}',
        '    for name, cls in sources.items():',
        '        out[BUCKET[cls]].append(name)',
        '    return out',
        'print(plan({"faq": "public", "wiki": "internal",',
        '            "crm": "confidential", "payroll": "restricted",',
        '            "tracking": "internal"}))',
        '# connect: faq, wiki, tracking · review: crm · exclude: payroll'
      ].join('\n'),
      lang: 'python'
    }
  },

  'tool-descriptions': {
    quiz: [
      { q: 'What does a model use to choose between tools?', o: ['The tool’s source code', 'The server’s log files', 'The name, description and input schema it is given', 'The number of times each tool was used before'], a: 2,
        why: 'That is all the model sees. Vague names and descriptions leave it guessing.' },
      { q: 'In the lesson’s eval, how did the score change after the rewrite?', o: ['From 3 / 8 to 8 / 8', 'From 0 / 8 to 4 / 8', 'From 8 / 8 to 3 / 8', 'It stayed at 3 / 8'], a: 0,
        why: 'The vague tools gave the stand-in model nothing to match, so it fell back to the first tool. Clear descriptions matched every request.' },
      { q: 'Which description is best for a rescheduling tool?', o: ['“Performs an action.”', '“Delivery tool.”', '“Changes things in the delivery system.”', '“Move a delivery to a new day. Use only when the customer asks to change the date.”'], a: 3,
        why: 'It says what it does and when to use it, which also tells the model when <b>not</b> to.' },
      { q: 'A team changes three tool descriptions. What should happen next?', o: ['Nothing: descriptions are only comments', 'Rerun the tool-selection eval set', 'Retrain the model', 'Delete the old tools without testing'], a: 1,
        why: 'Descriptions change model behaviour, so treat them like code: measure before and after.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write a <code>lint(tool)</code> that flags weak tool definitions: a name without an underscore (not verb_noun), a description under 40 characters, or a parameter without a description. Run it on <code>query</code> and on <code>get_invoice</code>.',
      hint: 'Return a list of problem strings; an empty list means the tool passes.',
      solution: [
        'def lint(tool):',
        '    probs = []',
        '    if "_" not in tool["name"]:',
        '        probs.append("name is not verb_noun")',
        '    if len(tool["description"]) < 40:',
        '        probs.append("description too short")',
        '    for p, spec in tool["inputSchema"]["properties"].items():',
        '        if not spec.get("description"):',
        '            probs.append(f"parameter {p} has no description")',
        '    return probs',
        'query = {"name": "query", "description": "Runs a query.",',
        '         "inputSchema": {"properties": {"q": {"type": "string"}}}}',
        'invoice = {"name": "get_invoice",',
        '  "description": "Get one invoice by number: amount, due date and paid or not.",',
        '  "inputSchema": {"properties": {"number": {"type": "string",',
        '     "description": "Invoice number, e.g. INV-88"}}}}',
        'print(lint(query))     # 3 problems',
        'print(lint(invoice))   # []'
      ].join('\n'),
      lang: 'python'
    }
  },

  'tool-incident': {
    quiz: [
      { q: 'The DELETE matched 1,240 accounts. How many were real customers?', o: ['62', '1,240', '1,178', '100'], a: 2,
        why: '1,240 − 62 test accounts = 1,178 real customers whose addresses happened to contain “test”.' },
      { q: 'What does “blameless” mean in this postmortem?', o: ['Nobody did anything wrong', 'The model is blamed instead of a person', 'The incident is not written down', 'It looks for the system conditions that allowed the harm, not a person to punish'], a: 3,
        why: 'People and models will make mistakes. The useful question is why the system let a mistake become an outage.' },
      { q: 'Which fix changes what can go wrong <b>at all</b>?', o: ['Replacing run_sql with a narrow delete tool that refuses production and caps the count', 'Adding “be careful” to the system prompt', 'Using a larger model', 'Asking Ken to type more precise requests'], a: 0,
        why: 'Hard limits in the tool and permissions hold even when the request or the model is wrong. Prompts only lower the odds.' },
      { q: 'How long was the impact, from the delete at 10:03 to the restore at 13:15?', o: ['38 min', '3 h 12 min', '1 h 2 min', '2 h 10 min'], a: 1,
        why: '13:15 − 10:03 = 192 minutes = 3 h 12 min. Detection alone took 38 minutes, and came from customers.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write <code>review_tool(tool)</code> for a pre-production checklist. It returns warnings when a tool takes <b>free-form code</b> (a parameter named sql, query or command), has a <b>default environment of prod</b>, or is destructive with <b>no max count</b>. Test it on the old run_sql tool.',
      hint: 'Look at the parameter names, the "default" of an "env" parameter, and a "destructive" flag together with a "max" field.',
      solution: [
        'def review_tool(t):',
        '    warn = []',
        '    params = t["params"]',
        '    if {"sql", "query", "command"} & set(params):',
        '        warn.append("free-form code parameter")',
        '    if params.get("env", {}).get("default") == "prod":',
        '        warn.append("defaults to production")',
        '    if t.get("destructive") and "max" not in t:',
        '        warn.append("destructive without a max count")',
        '    return warn',
        'run_sql = {"name": "run_sql", "destructive": True,',
        '           "params": {"sql": {}, "env": {"default": "prod"}}}',
        'print(review_tool(run_sql))   # 3 warnings'
      ].join('\n'),
      lang: 'python'
    }
  }
});
