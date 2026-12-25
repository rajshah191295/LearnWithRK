/* OWASP Top 10 Hands-on track: "Check yourself" quizzes and "Try it" tasks for the Foundations lessons.
 * Rules: 4 questions, the answer index `a` varies, every option is plausible, `why` teaches.
 * People, companies and figures are fictional examples. Solutions are Python 3, standard library only. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'top10-map': {
    quiz: [
      { q: 'What is the OWASP Top 10?', o: ['A law that web apps must follow', 'A ranked awareness list of the most critical web app risk categories', 'A complete checklist that proves an app is secure', 'A list of the ten most common CVE ids'], a: 1,
        why: 'It is an awareness document built from data and a community survey. It names risk categories, not single bugs, and is not a full standard; ASVS goes deeper.' },
      { q: 'Changing /orders/1043 to /orders/1044 shows another customer’s order. Which category?', o: ['A03 Injection', 'A07 Authentication Failures', 'A01 Broken Access Control', 'A05 Security Misconfiguration'], a: 2,
        why: 'The user is properly logged in (authentication works), but the app never checks whether this order belongs to them. Acting outside your permissions is broken access control.' },
      { q: 'The server downloads any URL a user types in, including internal addresses. Which category?', o: ['A10 Server-Side Request Forgery', 'A08 Integrity Failures', 'A06 Outdated Components', 'A04 Insecure Design'], a: 0,
        why: 'The attacker makes your server send requests on their behalf, often into the internal network. That is SSRF, A10 in the 2021 list.' },
      { q: 'How should a team use the Top 10 in practice?', o: ['Fix only issues that appear in it', 'Wait for the next edition before starting', 'Only for compliance paperwork', 'As a map of where to look first in reviews, tests and training'], a: 3,
        why: 'It points at the most common and damaging categories. Use it to focus reviews and training, and add your own risks and a deeper standard where needed.' }
    ],
    tryit: {
      task: '<b>Map a feature list.</b> A booking app has: a password-reset e-mail flow, a PDF export that fetches a logo from a URL the admin types, and a search box. Write a dict that maps each feature to the most likely Top 10 (2021) category and print it.',
      hint: 'Ask what could go wrong: weak reset tokens are about proving identity; fetching a URL from the server is a classic of one category; search boxes often reach a query language.',
      solution: [
        'FEATURES = {',
        '    "password reset e-mail": "A07 Identification and Authentication Failures",',
        '    "PDF export fetches logo URL": "A10 Server-Side Request Forgery",',
        '    "search box": "A03 Injection",',
        '}',
        'for feature, cat in FEATURES.items():',
        '    print(f"{feature:30} -> {cat}")'
      ].join('\n'),
      lang: 'python'
    }
  },
  'sql-injection': {
    quiz: [
      { q: 'The query is built as "... WHERE name = \'" + name + "\'". The user types x\' OR \'1\'=\'1. What happens?', o: ['The database rejects it as a syntax error', 'The condition becomes true for every row, so all rows return', 'Only rows named x are returned', 'The quotes are removed automatically'], a: 1,
        why: 'The first quote in the input closes the string literal, and OR \'1\'=\'1\' is always true. In the lesson, 3 of 3 rows came back.' },
      { q: 'Why do placeholders (?) stop SQL injection?', o: ['They escape quotes more carefully than you can', 'They encrypt the value', 'The query is parsed first and the value is bound afterwards, so it can never become SQL', 'They limit the value to letters and numbers'], a: 2,
        why: 'With a parameterized query, the structure is fixed before the value arrives. The value is always treated as data, whatever characters it contains.' },
      { q: 'A sort column comes from the URL (?sort=price). What is the safe approach?', o: ['Map it to an allowlist of known column names', 'Use a ? placeholder for the column name', 'Escape it with a backslash', 'Wrap it in double quotes'], a: 0,
        why: 'Placeholders bind values, not identifiers such as table or column names. Accept only names from a fixed list and reject everything else.' },
      { q: 'Which extra measure limits the damage if an injection still slips through?', o: ['Longer table names', 'Hiding error messages only', 'Storing data in JSON columns', 'A database user with only the privileges the app needs'], a: 3,
        why: 'Least privilege means an injected query cannot drop tables or read unrelated data. Hiding errors helps a little, but the attacker can still extract data blind.' }
    ],
    tryit: {
      task: '<b>Fix the search.</b> Rewrite find_bad(name) as a safe function using sqlite3 placeholders, then show that x\' OR \'1\'=\'1 returns 0 rows and aiko returns 1.',
      hint: 'Keep the SQL text fixed with a ? and pass the value as a tuple: db.execute(sql, (name,)).',
      solution: [
        'import sqlite3',
        'db = sqlite3.connect(":memory:")',
        'db.execute("CREATE TABLE users (name TEXT, email TEXT)")',
        'db.executemany("INSERT INTO users VALUES (?, ?)", [',
        '    ("aiko", "aiko@example.test"), ("ben", "ben@example.test"), ("chen", "chen@example.test")])',
        '',
        'def find(name):',
        '    return db.execute("SELECT email FROM users WHERE name = ?", (name,)).fetchall()',
        '',
        'print(len(find("x\' OR \'1\'=\'1")))   # 0',
        'print(len(find("aiko")))             # 1'
      ].join('\n'),
      lang: 'python'
    }
  },
  'broken-access': {
    quiz: [
      { q: 'Mika is logged in and opens /invoices/1044, which belongs to Ren. The server returns it. What was missing?', o: ['Authentication', 'An authorization (ownership) check on the server', 'HTTPS', 'A CAPTCHA'], a: 1,
        why: 'Mika proved who she is. The server never asked whether she may see invoice 1044. That is an IDOR: access by id without an ownership check.' },
      { q: 'The team hides the “view” link for other users’ invoices. Is that enough?', o: ['Yes, users cannot click what they cannot see', 'Yes, if the page also uses HTTPS', 'Only for mobile apps', 'No: anyone can send the request directly, so the server must check'], a: 3,
        why: 'The interface is not a security boundary. Tools like curl send any request. Every request must be checked on the server.' },
      { q: 'Invoice ids are changed to random UUIDs. What is the effect?', o: ['Guessing gets harder, but the server still needs the ownership check', 'The IDOR is fully fixed', 'It breaks HTTPS', 'It replaces the need for login'], a: 0,
        why: 'Random ids add a layer, but they leak in links, logs and e-mails. They never replace the authorization check.' },
      { q: 'Which test best catches broken access control?', o: ['Load testing the invoice page', 'Checking the page in two browsers', 'Logging in as user A and requesting user B’s records, expecting 403', 'Scanning for outdated libraries'], a: 2,
        why: 'Access-control bugs are logic bugs that scanners often miss. A two-user test on every route that takes an id finds them directly.' }
    ],
    tryit: {
      task: '<b>Add the check.</b> Write get_invoice(user, inv_id) for INVOICES = {1043: ("mika", 12800), 1044: ("ren", 56000)} that raises PermissionError when the user is not the owner. Show that mika gets 1043 and is refused 1044.',
      hint: 'Load the record first, compare its owner with the user, and deny by default.',
      solution: [
        'INVOICES = {1043: ("mika", 12800), 1044: ("ren", 56000)}',
        '',
        'def get_invoice(user, inv_id):',
        '    owner, amount = INVOICES[inv_id]',
        '    if owner != user:',
        '        raise PermissionError("403")',
        '    return owner, amount',
        '',
        'print(get_invoice("mika", 1043))   # (\'mika\', 12800)',
        'try:',
        '    get_invoice("mika", 1044)',
        'except PermissionError as e:',
        '    print("refused", e)            # refused 403'
      ].join('\n'),
      lang: 'python'
    }
  },
  'xss': {
    quiz: [
      { q: 'A comment containing a script tag is saved and shown to every visitor. What kind of XSS is this?', o: ['Reflected XSS', 'DOM-based XSS', 'SQL injection', 'Stored XSS'], a: 3,
        why: 'The payload is stored on the server and runs for everyone who views the page later. Reflected XSS comes back immediately from one request.' },
      { q: 'What does html.escape do to &lt;script&gt;?', o: ['Turns it into &amp;lt;script&amp;gt;, so the browser shows it as text', 'Deletes the tag', 'Encrypts it', 'Moves it to the end of the page'], a: 0,
        why: 'Escaping replaces the special characters with entities. The browser displays the characters instead of treating them as markup.' },
      { q: 'Why is escaping done on output rather than on input?', o: ['Input escaping is slower', 'Databases cannot store < characters', 'The right escaping depends on where the text is shown: HTML, attribute, JavaScript or URL', 'Browsers ignore escaped input'], a: 2,
        why: 'One value may appear in several contexts, each with different rules. Escaping at the point of output applies the right rule for that place.' },
      { q: 'The session cookie is HttpOnly. What does that change for an XSS attack?', o: ['XSS can no longer happen', 'Scripts cannot read the cookie, but they can still act as the user in the page', 'The cookie is encrypted', 'The page loads faster'], a: 1,
        why: 'HttpOnly protects the cookie from document.cookie, which limits theft. The injected script still runs and can send requests as the user, so escaping is still needed.' }
    ],
    tryit: {
      task: '<b>Render safely.</b> Write render_comment(text) that returns "&lt;p&gt;…&lt;/p&gt;" with the text escaped for HTML. Test it with &lt;img src=x onerror=alert(1)&gt; and with Tom &amp; Jerry.',
      hint: 'html.escape covers &amp;, &lt;, &gt; and quotes. Wrap the escaped text, never the raw one.',
      solution: [
        'import html',
        '',
        'def render_comment(text):',
        '    return "<p>" + html.escape(text) + "</p>"',
        '',
        'print(render_comment("<img src=x onerror=alert(1)>"))',
        '# <p>&lt;img src=x onerror=alert(1)&gt;</p>',
        'print(render_comment("Tom & Jerry"))',
        '# <p>Tom &amp; Jerry</p>'
      ].join('\n'),
      lang: 'python'
    }
  }
});
