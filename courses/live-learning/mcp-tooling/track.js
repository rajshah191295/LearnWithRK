/* MCP & Agent Tooling track: cheat sheet + mini project (rendered by renderResource in player.js).
 * People, companies and figures are fictional examples. Details of MCP evolve between versions; check the current specification. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Roles and messages',
      rows: [
        ['Host', 'The AI app (chat, IDE, assistant); owns the model, the user and security decisions'],
        ['Client', 'Inside the host; one client keeps one connection to one server'],
        ['Server', 'Offers tools, resources and prompts from one system; local or remote'],
        ['JSON-RPC 2.0', 'Requests have an <code>id</code>; responses repeat it; notifications have no id and no reply'],
        ['Lifecycle', '<code>initialize</code> → result (version, capabilities, info) → <code>notifications/initialized</code>']
      ]
    },
    {
      h: 'Primitives',
      rows: [
        ['Tools', 'Model-controlled actions and lookups: <code>tools/list</code>, <code>tools/call</code>'],
        ['Resources', 'Application-controlled data by URI: <code>resources/list</code>, <code>resources/read</code>'],
        ['Prompts', 'User-controlled templates: <code>prompts/list</code>, <code>prompts/get</code>'],
        ['Tool result', '<code>content</code> parts (text, images, …); <code>isError: true</code> when the tool failed'],
        ['Protocol error', 'JSON-RPC <code>error</code> object, e.g. -32601 method not found']
      ]
    },
    {
      h: 'Building a server',
      rows: [
        ['Tool definition', 'name + description + <code>inputSchema</code> (JSON Schema)'],
        ['Validate', 'Check required fields, types, ranges and patterns on every call'],
        ['Good errors', 'Name the field and the valid value, so the model can retry'],
        ['stdio', 'Child process; one JSON message per line on stdin/stdout; logs on stderr'],
        ['Streamable HTTP', 'One endpoint; POST messages; JSON or SSE replies; sessions and auth'],
        ['Inspector', 'Interactive client for listing and calling tools and reading raw messages']
      ]
    },
    {
      h: 'Security',
      rows: [
        ['Least privilege', 'Smallest scopes per agent; read-only accounts for read-only servers'],
        ['Tokens', 'Check audience, expiry and scopes; never pass a client’s token through'],
        ['Call-time checks', 'Filter <code>tools/list</code> and check permission again on every call'],
        ['Injection', 'Tool results are untrusted data; allowlists and approval after reading them'],
        ['Approval', 'Destructive or external actions wait for a human who sees the exact arguments'],
        ['Annotations', '<code>readOnlyHint</code>, <code>destructiveHint</code>… are hints, not guarantees']
      ]
    },
    {
      h: 'Running it in production',
      rows: [
        ['Limits', 'Calls per minute, steps per task, timeout per call, characters per result'],
        ['Big results', 'Filters and a capped limit in the schema; clip with a clear “more” marker'],
        ['Company data', 'Classify, read-only views, act as the user, mask, audit, pilot'],
        ['Descriptions', 'verb_noun names, when to use (and not), every parameter documented'],
        ['Evals', 'Labelled real requests; rerun when tools, descriptions or models change'],
        ['Postmortems', 'Blameless; fix tools and permissions, not only prompts']
      ]
    }
  ],
  project: {
    title: 'A Safe Notes Server',
    intro: 'Build a small MCP-style server over a folder of team notes, using only the standard library. It answers JSON-RPC messages over stdio, offers a search tool and a read tool, validates every call, and refuses anything outside its folder or over its limits.',
    steps: [
      '<b>Dispatcher.</b> Handle <code>initialize</code>, <code>tools/list</code> and <code>tools/call</code>; ignore notifications; answer unknown methods with error -32601.',
      '<b>Tools.</b> <code>search_notes(query, limit)</code> returns matching file names; <code>read_note(name)</code> returns the text. Write clear descriptions and an <code>inputSchema</code> for each.',
      '<b>Validation.</b> Check required fields and types; <code>limit</code> must be 1 to 20; return <code>isError</code> results with a message that says how to fix the call.',
      '<b>Safety.</b> <code>read_note</code> refuses names with <code>/</code>, <code>\\</code> or <code>..</code> (no leaving the folder) and clips text to 2,000 characters with a “more” marker.',
      '<b>Limits and log.</b> Allow at most 10 calls per minute; write one log line per call (tool, arguments, result size) to stderr.',
      '<b>Tests.</b> Write at least six test cases that call <code>handle()</code> directly, including the error paths.'
    ],
    starter: [
      'import json, sys, time',
      'from pathlib import Path',
      'NOTES = Path("notes")            # a folder of .txt files',
      'MAX_CHARS, PER_MIN = 2000, 10',
      'calls = []                       # recent call times',
      '',
      'def search_notes(query, limit=5):',
      '    """Find note files whose text contains the query."""',
      '    raise NotImplementedError',
      '',
      'def read_note(name):',
      '    """Return one note by file name, clipped to MAX_CHARS."""',
      '    raise NotImplementedError',
      '',
      'TOOLS = {"search_notes": search_notes, "read_note": read_note}',
      '',
      'def handle(msg):',
      '    if "id" not in msg:',
      '        return None              # notification',
      '    # TODO: initialize, tools/list, tools/call, errors',
      '    raise NotImplementedError',
      '',
      'if __name__ == "__main__":',
      '    for line in sys.stdin:',
      '        out = handle(json.loads(line))',
      '        if out is not None:',
      '            print(json.dumps(out), flush=True)'
    ].join('\n'),
    done: [
      '<code>tools/list</code> returns both tools with descriptions and input schemas',
      'A call with <code>limit: 50</code> or a missing field returns <code>isError</code> with a helpful message',
      '<code>read_note("../secret.txt")</code> is refused',
      'A long note comes back clipped, with a “more” marker',
      'The 11th call within a minute is refused',
      'Nothing but protocol messages is written to stdout; all six tests pass'
    ],
    stretch: [
      'Expose each note as a resource (<code>notes://&lt;name&gt;</code>) with <code>resources/list</code> and <code>resources/read</code>.',
      'Add a <code>summarize-note</code> prompt that the user can pick.',
      'Add an <code>append_note</code> tool that only runs after a confirmation step, and log who approved it.',
      'Connect the server to a real MCP host or the MCP Inspector using an official SDK and compare.'
    ]
  }
};
