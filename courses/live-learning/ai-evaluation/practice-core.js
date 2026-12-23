/* AI Evaluation & Red-Teaming track — "Check yourself" quizzes and "Try it" tasks for the Foundations lessons (core.js). */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  "why-eval": {
    quiz: [
      { q: "Why is a vibe check weak evidence that a new prompt is better?", o: ["It uses too many test cases", "It is a few hand-picked cases, judged by eye by the author, and not repeatable", "It needs an API key", "It only works for code models"], a: 1,
        why: "Vibes use a handful of inputs chosen by the person who made the change. An eval uses a fixed set and a fixed rule, so it can be repeated on every version." },
      { q: "v1 passes 7 of 10 cases and v2 passes 6. In the lesson, how many cases did v2 break?", o: ["1", "2", "3", "6"], a: 2,
        why: "v2 fixed 2 cases (#2, #6) and broke 3 (#3, #7, #9): 7 + 2 − 3 = 6. The total alone hides both numbers." },
      { q: "What are the three parts of an eval?", o: ["A model, a GPU and a prompt", "A fixed set of inputs, a rule for a good output, and a score", "A dashboard, an alert and a pager", "Training data, a loss and an optimiser"], a: 1,
        why: "Inputs that do not change, a checker that turns each output into pass/fail or a number, and an aggregate score you can compare across versions." },
      { q: "Why compare v1 and v2 case by case instead of only comparing totals?", o: ["It is faster", "Totals can stay similar while important cases break", "Totals are always wrong", "Case-by-case needs no checker"], a: 1,
        why: "A regression is a case that passed before and fails now. Listing fixed and broken cases shows exactly what the change did." }
    ],
    tryit: {
      task: "Write <code>compare(old, new)</code> that returns the names of the cases v2 <b>fixed</b> and the ones it <b>broke</b>, and <code>can_ship(old, new)</code> that allows shipping only if the total did not drop <b>and</b> nothing broke. Use the lesson’s 10 results.",
      hint: "<code>zip(NAMES, old, new)</code> gives (name, old, new) triples. Fixed: new passes and old did not. Broke: the other way round.",
      solution: [
        "NAMES = [\"greeting\", \"refund\", \"hours\",",
        "         \"track\", \"address\", \"cancel\",",
        "         \"password\", \"shipping\", \"gift\",",
        "         \"label\"]",
        "V1 = [1, 1, 0, 1, 1, 1, 0, 1, 0, 1]",
        "V2 = [1, 1, 1, 0, 1, 1, 1, 0, 0, 0]",
        "",
        "def compare(old, new):",
        "    rows = list(zip(NAMES, old, new))",
        "    fixed = [n for n, o, w in rows",
        "             if w and not o]",
        "    broke = [n for n, o, w in rows",
        "             if o and not w]",
        "    return fixed, broke",
        "",
        "def can_ship(old, new):",
        "    fixed, broke = compare(old, new)",
        "    better = sum(new) >= sum(old)",
        "    return better and not broke",
        "",
        "print(compare(V1, V2))",
        "# (['hours', 'password'],",
        "#  ['track', 'shipping', 'label'])",
        "print(can_ship(V1, V2))        # False"
      ].join('\n'),
      lang: 'python'
    }
  },

  "golden-sets": {
    quiz: [
      { q: "Where should most golden-set questions come from?", o: ["Questions the prompt author invents", "Real user traffic, plus past bugs and hand-written edge cases", "A public benchmark only", "Randomly generated text"], a: 1,
        why: "Real traffic shows how users really ask. Past bugs and edge cases cover rare situations that still must work." },
      { q: "Why de-duplicate “Where is my parcel?” and “where is my parcel”?", o: ["They break the JSON file", "Duplicates give one behaviour extra weight and make the set look bigger than it is", "The model cannot read lower case", "It is required by law"], a: 1,
        why: "After normalising, they are the same case. Keeping both counts one behaviour twice and can leak between dev and test splits." },
      { q: "In the lesson, why were 3 hand-written cases added?", o: ["To reach exactly 14 items", "The account and off-topic slices were below the minimum of 3 cases", "The logs had no billing questions", "To replace the duplicates"], a: 1,
        why: "Account had 2 and off-topic had 1. With so few items a slice score is noise, so edge cases were written to reach the floor of 3." },
      { q: "What should you do when a golden-set label turns out to be wrong?", o: ["Edit it quietly in place", "Fix it in a new version (golden_v2) and re-score the versions you compare", "Delete the whole set", "Ignore it"], a: 1,
        why: "Freezing and versioning keep scores comparable. A silent edit changes what old and new scores mean." }
    ],
    tryit: {
      task: "Write <code>dedupe(rows)</code> that drops near-duplicate questions (same text after lower-casing and removing punctuation) and <code>gaps(rows, min_n=3)</code> that returns how many cases each tag still needs.",
      hint: "Use the lesson’s <code>key()</code> with a <code>seen</code> set. For gaps, <code>Counter(tag for _, tag in rows)</code> and keep tags whose count is below <code>min_n</code> — including tags with 0.",
      solution: [
        "import re",
        "from collections import Counter",
        "",
        "LOGS = [",
        "    (\"Why was I charged twice?\", \"billing\"),",
        "    (\"where is my parcel\", \"shipping\"),",
        "    (\"Where is my parcel?\", \"shipping\"),",
        "    (\"Can I pay by invoice?\", \"billing\"),",
        "    (\"How do I change my email?\", \"acct\"),",
        "    (\"why was I charged TWICE\", \"billing\"),",
        "    (\"Do you ship to Canada?\", \"shipping\"),",
        "    (\"Please delete my account\", \"acct\"),",
        "]",
        "TAGS = [\"billing\", \"shipping\", \"acct\",",
        "        \"off-topic\"]",
        "",
        "def key(q):",
        "    q = re.sub(r\"\\W+\", \" \", q.lower())",
        "    return q.strip()",
        "",
        "def dedupe(rows):",
        "    seen, out = set(), []",
        "    for q, tag in rows:",
        "        if key(q) not in seen:",
        "            seen.add(key(q))",
        "            out.append((q, tag))",
        "    return out",
        "",
        "def gaps(rows, min_n=3):",
        "    count = Counter(t for _, t in rows)",
        "    low = [t for t in TAGS",
        "           if count[t] < min_n]",
        "    return {t: min_n - count[t]",
        "            for t in low}",
        "",
        "items = dedupe(LOGS)",
        "print(len(items))       # 6",
        "print(gaps(items))",
        "# {'billing': 1, 'shipping': 1,",
        "#  'acct': 1, 'off-topic': 3}"
      ].join('\n'),
      lang: 'python'
    }
  },

  "llm-metrics": {
    quiz: [
      { q: "Which scorer agreed with the human labels on all 4 answers?", o: ["Exact match", "Contains “30 days”", "Token F1 with pass mark 0.5", "The task-specific check that extracts the number of days"], a: 3,
        why: "It reads the fact that matters (30, whether written as digits or a word) and ignores wording." },
      { q: "Why did token F1 score the wrong answer “14 days” (0.50) above the right answer “You have 30 days to return it.” (0.44)?", o: ["F1 is broken", "Word overlap rewards shared words, and the long correct answer has low precision", "Numbers are ignored", "The reference was wrong"], a: 1,
        why: "“14 days” shares “days” in 2 words (P 0.5, R 0.5). The long answer shares 2 of 7 words (P 0.29, R 1.0)." },
      { q: "“Returns: thirty days.” fails the contains-check. Why?", o: ["It is wrong", "It spells the number as a word, so the exact phrase “30 days” is missing", "It is too short", "It has punctuation"], a: 1,
        why: "String checks miss paraphrases. That is why you test a scorer against human labels before trusting it." },
      { q: "Which requirement is best checked with code rather than a judge model?", o: ["Is the tone warm?", "Is the output valid JSON with an <code>order_id</code> field?", "Is the answer helpful?", "Is the explanation clear?"], a: 1,
        why: "Formats, required fields, numbers and banned content can be checked exactly, cheaply and repeatably with code." }
    ],
    tryit: {
      task: "The bot must quote order <code>SC-10432</code>. Compare a naive <code>contains()</code> scorer with a <code>check()</code> that extracts the order id with a regex (any case, dash or space) and compares it. Measure each scorer’s agreement with the human labels.",
      hint: "<code>re.search(r\"\\bsc[- ]?(\\d{5})\\b\", out.lower())</code> finds the id; <code>\\b</code> stops “SC-104321” from matching. Agreement = number of cases where <code>scorer(out) == bool(human)</code>.",
      solution: [
        "import re",
        "CASES = [  # (bot output, human: correct?)",
        "    (\"Your order SC-10432 has shipped.\", 1),",
        "    (\"Order sc-10432 is on its way\", 1),",
        "    (\"I found order SC-10433.\", 0),",
        "    (\"Order number: SC 10432\", 1),",
        "    (\"Shipped! Ref SC-104321\", 0),",
        "]",
        "WANT = \"SC-10432\"",
        "",
        "def contains(out):",
        "    return WANT in out",
        "",
        "def order_id(out):",
        "    m = re.search(r\"\\bsc[- ]?(\\d{5})\\b\",",
        "                  out.lower())",
        "    return f\"SC-{m.group(1)}\" if m else None",
        "",
        "def check(out):",
        "    return order_id(out) == WANT",
        "",
        "def agreement(scorer):",
        "    return sum(scorer(o) == bool(h)",
        "               for o, h in CASES)",
        "",
        "print(agreement(contains), \"/ 5\")  # 2 / 5",
        "print(agreement(check), \"/ 5\")     # 5 / 5"
      ].join('\n'),
      lang: 'python'
    }
  }
});
