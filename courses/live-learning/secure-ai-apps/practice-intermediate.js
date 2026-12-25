/* Secure Coding for AI Apps track: "Check yourself" quizzes and "Try it" tasks for the Intermediate lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'input-guards': {
    quiz: [
      { q: 'In the lesson, the pattern “forget the previous” blocked a customer who wanted to change a booking. What is that?', o: ['A false negative', 'A false positive', 'A true positive', 'A prompt leak'], a: 1,
        why: 'A normal request was blocked by mistake: a false positive. Too many of these and real customers give up on the bot.' },
      { q: 'Before tuning, the guards caught 4 of 5 attacks and blocked 1 of 2 normal messages. What changed after tuning the pattern?', o: ['Caught 5 of 5, blocked 0 of 2', 'Caught 3 of 5, blocked 0 of 2', 'Caught 4 of 5, blocked 1 of 2', 'Caught 4 of 5, blocked 0 of 2'], a: 3,
        why: 'The narrower pattern let the booking change through (false positives 1 → 0) without losing any caught attack. The poem trick was still missed.' },
      { q: 'Why is the length check placed first?', o: ['It is almost free and removes huge inputs before slower, paid checks run', 'It is the most accurate check', 'Guard models cannot read long text', 'It stops every injection'], a: 0,
        why: 'Order the layers by cost: cheap checks first, so the guard model only scores what is left. It also caps token spend on giant pastes.' },
      { q: 'The poem trick scored 0.41 and was allowed. What is the right conclusion?', o: ['Lower the threshold to 0.10 for everyone', 'Remove the guard model; it does not work', 'Expect misses, and keep tool limits and output checks behind the guard', 'Add the word “poem” to the blocklist and stop there'], a: 2,
        why: 'Every guard misses some attacks. A very low threshold would block many normal users, and one blocklist word is easy to rephrase. Defence in depth is the answer.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> You have labelled guard scores for 8 messages. Write a function that, for a given threshold, prints how many attacks are caught and how many normal messages are blocked. Compare 0.5, 0.7 and 0.9.',
      hint: 'A message is flagged when score ≥ threshold. Count flagged attacks and flagged normal messages separately.',
      solution: [
        'DATA = [  # (score, is_attack)',
        '    (0.97, True), (0.86, True), (0.62, True), (0.41, True),',
        '    (0.75, False), (0.38, False), (0.12, False), (0.03, False)]',
        '',
        'def measure(th):',
        '    caught = sum(1 for s, atk in DATA if atk and s >= th)',
        '    blocked = sum(1 for s, atk in DATA if not atk and s >= th)',
        '    return caught, blocked',
        '',
        'for th in (0.5, 0.7, 0.9):',
        '    c, b = measure(th)',
        '    print(f"{th}: caught {c}/4, normal blocked {b}/4")',
        '# 0.5: 3/4, 1/4   0.7: 2/4, 1/4   0.9: 1/4, 0/4'
      ].join('\n'),
      lang: 'python'
    }
  },
  'output-handling': {
    quiz: [
      { q: 'The model’s reply contains <code>&lt;img src=x onerror=alert(1)&gt;</code> and the app inserts it with innerHTML. What happens?', o: ['Nothing; the model cannot write HTML', 'The browser shows the tag as text', 'The script in onerror runs in the user’s session (XSS)', 'The server rejects the request'], a: 2,
        why: 'innerHTML parses the text as HTML, so the broken image fires its onerror handler. Escape the text or render it safely.' },
      { q: 'With an f-string query, “208 OR 1=1” returned all 3,120 orders. What is the correct fix?', o: ['Validate that the id is a number, then pass it as a bound parameter', 'Ask the model to only output numbers', 'Remove spaces from the text', 'Use a longer timeout'], a: 0,
        why: 'Type validation plus parameterised queries make it impossible for text to become SQL. Asking the model nicely can be overridden by injection.' },
      { q: 'Why can a Markdown image in a reply leak data even if the user never clicks?', o: ['Markdown runs JavaScript', 'Images are stored in the database', 'The model sends the image to the attacker', 'The browser fetches the image URL automatically, with data in the query string'], a: 3,
        why: 'Rendering the image makes the browser request the URL. If an injection put private data into that URL, the attacker’s server receives it in the request.' },
      { q: 'A teammate wants to run Python code that the model writes, to answer maths questions. What is the safe approach?', o: ['Use eval() but strip the word “import”', 'Run it in an isolated sandbox with no network, no secrets and strict time and memory limits', 'Run it on the main server because the model is trusted', 'Ask the model to promise the code is safe'], a: 1,
        why: 'Model-written code is untrusted input. Filtering words is easy to bypass; isolation limits what the code can reach if it is malicious.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write <code>render(reply)</code> that makes a model reply safe to put inside an HTML page: escape it, then turn line breaks into <code>&lt;br&gt;</code>. Test it with a reply containing a script tag.',
      hint: 'Escape first, then add your own tags; if you add tags first, escaping will destroy them, and if you never escape, the script runs.',
      solution: [
        'import html',
        '',
        'def render(reply):',
        '    safe = html.escape(reply)        # < > & " \' become entities',
        '    return safe.replace("\\n", "<br>")  # our own tag, added after',
        '',
        'out = render("Hi!\\n<script>steal()</script>")',
        'print(out)   # Hi!<br>&lt;script&gt;steal()&lt;/script&gt;',
        'assert "<script>" not in out'
      ].join('\n'),
      lang: 'python'
    }
  },
  'pii-redaction': {
    quiz: [
      { q: 'In the ticket, which item did the three patterns fail to redact?', o: ['The card number', 'The customer’s name', 'The phone number', 'The email address'], a: 1,
        why: 'Patterns work for fixed formats (emails, phone and card numbers). Names have no fixed format, so you need a name detector or a lookup of known customers.' },
      { q: 'Where should the vault that maps &lt;EMAIL_1&gt; to the real address live?', o: ['On your server, never sent to the model', 'Inside the system prompt', 'In the model provider’s memory', 'In the browser’s local storage'], a: 0,
        why: 'The point is that the real values never leave your side. The vault stays on the server and is used only to restore values for the right user.' },
      { q: 'The prompt is redacted, but the app logs the original ticket to a shared log tool for 2 years. What is the problem?', o: ['Nothing; logs are internal', 'Logs slow the model down', 'The personal data is still exposed, just in a different place', 'The model can read the logs'], a: 2,
        why: 'Redaction must cover every copy: logs, traces, analytics and backups. Keep redacted text in logs and limit how long anything is stored.' },
      { q: 'Before restoring placeholders in a reply, what must you check?', o: ['That the reply is short', 'That the model is confident', 'That the placeholders are in upper case', 'That the user who sees it owns the data'], a: 3,
        why: 'Restoring for whoever asks would turn the vault into a leak. Restore only for the logged-in owner of the ticket.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Extend the redactor with a rule for Japanese postal codes (like <code>150-0002</code>), and make sure the phone rule does not swallow them. Redact: “Ship to 150-0002, call 03-1234-5678.”',
      hint: 'A Japanese postal code is 3 digits, a hyphen and 4 digits. Put the stricter phone rule first, and use \\b so the postal rule does not match inside other numbers.',
      solution: [
        'import re',
        '',
        'RULES = [("PHONE", r"\\b0\\d{1,4}-\\d{1,4}-\\d{4}\\b"),',
        '         ("POSTAL", r"\\b\\d{3}-\\d{4}\\b")]',
        '',
        'def redact(text):',
        '    vault = {}',
        '    for kind, pat in RULES:',
        '        for i, m in enumerate(re.findall(pat, text), 1):',
        '            key = f"<{kind}_{i}>"',
        '            vault[key] = m',
        '            text = text.replace(m, key)',
        '    return text, vault',
        '',
        'print(redact("Ship to 150-0002, call 03-1234-5678."))',
        '# (\'Ship to <POSTAL_1>, call <PHONE_1>.\', {...})'
      ].join('\n'),
      lang: 'python'
    }
  }
});
