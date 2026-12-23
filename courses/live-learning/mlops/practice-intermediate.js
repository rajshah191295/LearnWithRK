/* MLOps track — "Check yourself" quizzes and "Try it" tasks for the Intermediate lessons in intermediate.js. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'data-versioning': {
    quiz: [
      {
        q: 'Why does the lesson name each data file by a <b>hash of its content</b>?',
        o: [
          'Hashes compress the file so it takes less space',
          'Identical bytes always get the same id and any change gives a new one, so versions cannot be mixed up',
          'Hashes hide the data from people without access',
          'Git cannot store file names'
        ],
        a: 1,
        why: 'A content hash identifies the exact bytes. It also lets the store skip files it already has.'
      },
      {
        q: 'What goes into git, and what goes into the data store?',
        o: [
          'Both the big files and the pointers go into git',
          'Big files go into git; pointers go into the store',
          'Small pointer files (path + hash) go into git; the big files go into the store under their hash',
          'Nothing goes into git; everything is in the store'
        ],
        a: 2,
        why: '<code>add()</code> uploads the file to <code>STORE/&lt;hash&gt;</code> and writes a tiny <code>.ptr</code> file that is committed to git.'
      },
      {
        q: 'Month 1 stores 55 MB in three files. In month 2 only <code>train.csv</code> changes (now 48 MB). How much is stored in total?',
        o: ['118 MB', '48 MB', '110 MB', '103 MB'],
        a: 3,
        why: 'The two unchanged files already exist under the same hash, so only the new 48 MB blob is added: 55 + 48 = 103 MB. Two full copies would be 118 MB.'
      },
      {
        q: 'How do you rebuild the exact data that trained model m1?',
        o: [
          'Use the newest files in the workspace',
          'Retrain m1 and compare accuracy',
          'Ask the person who trained it',
          'Check out the commit whose pointers match m1’s logged data version, then download those blobs by hash'
        ],
        a: 3,
        why: 'm1 logged <code>data_version</code>. Commit c1 holds the pointers for that version, and <code>checkout()</code> downloads the blobs they name.'
      }
    ],
    tryit: {
      task: 'Write <code>snapshot(files)</code> where <code>files</code> maps a file name to its bytes. Store each file in a dict <code>store</code> keyed by a 6-character sha256 hash (skip it if the hash is already there), and return a dataset id: the 6-character hash of the sorted file hashes joined together. Show that changing one file changes the id, and that the store only grows by one blob.',
      hint: '<code>hashlib.sha256(data).hexdigest()[:6]</code> gives the short hash. Use <code>if h not in store</code> to avoid storing the same content twice.',
      solution: [
        'import hashlib',
        '',
        'store = {}',
        'h6 = lambda b: hashlib.sha256(b).hexdigest()[:6]',
        '',
        'def snapshot(files):',
        '    hashes = []',
        '    for name, data in files.items():',
        '        h = h6(data)',
        '        if h not in store:',
        '            store[h] = data',
        '        hashes.append(h)',
        '    return h6("".join(sorted(hashes)).encode())',
        '',
        'd1 = snapshot({"train.csv": b"1,0\\n2,1", "holdout.csv": b"3,0"})',
        'd2 = snapshot({"train.csv": b"1,0\\n2,1\\n4,1", "holdout.csv": b"3,0"})',
        'print(d1 != d2, len(store))   # True 3'
      ].join('\n'),
      lang: 'python'
    }
  },

  'model-registry': {
    quiz: [
      {
        q: 'Why does production call <code>load("churn@champion")</code> instead of loading a file such as <code>model_v3.pkl</code>?',
        o: [
          'Aliases load faster than files',
          'The alias can move to another version without changing or redeploying the service',
          'Files cannot be stored in a registry',
          'The alias makes the model more accurate'
        ],
        a: 1,
        why: 'Promotion is one pointer move in the registry. The service keeps asking for “champion” and gets whatever version it points to.'
      },
      {
        q: 'v2 scores AUC 0.82 while the champion v1 has 0.84. What does <code>promote(v2)</code> do in the lesson?',
        o: [
          'It deletes v2',
          'It moves the champion alias to v2 and archives v1',
          'It raises an error; v2 stays stored but no alias points to it',
          'It overwrites v1 with v2’s file'
        ],
        a: 2,
        why: '<code>if old and new["auc"] &lt;= old["auc"]: raise ValueError</code>. Versions are never deleted or edited, so v2 remains for reference.'
      },
      {
        q: 'What is the <b>challenger</b> alias used for?',
        o: [
          'Marking versions that failed promotion',
          'Naming the oldest version',
          'Pointing staging at a candidate version so it can be checked before it becomes champion',
          'Sending all production traffic to the newest version'
        ],
        a: 2,
        why: 'Staging loads <code>churn@challenger</code> (v3), runs its checks, and only then is v3 promoted to champion.'
      },
      {
        q: 'Which record lets you explain where a v3 prediction came from?',
        o: [
          'The alias table',
          'The service’s access log',
          'The AUC score alone',
          'The version’s lineage: training run, data hash and code commit'
        ],
        a: 3,
        why: 'Each version stores its run id and data version (and the code commit), so you can trace a prediction back to the exact inputs that built the model.'
      }
    ],
    tryit: {
      task: 'Extend the lesson’s registry with <code>rollback(name="champion")</code>: it moves the alias back to the version it pointed to before the last promotion. Keep a history list per alias. Register v1 (0.84) and v3 (0.87), promote both, then roll back and check that <code>load()</code> returns v1 again.',
      hint: 'In <code>promote</code>, append the old version to <code>history[name]</code> before moving the alias. <code>rollback</code> pops the last entry.',
      solution: [
        'versions, alias, history = {}, {}, {}',
        '',
        'def register(run, auc):',
        '    v = len(versions) + 1',
        '    versions[v] = {"run": run, "auc": auc}',
        '    return v',
        '',
        'def promote(v, name="champion"):',
        '    cur = alias.get(name)',
        '    if cur and versions[v]["auc"] <= versions[cur]["auc"]:',
        '        raise ValueError("not better")',
        '    if cur:',
        '        history.setdefault(name, []).append(cur)',
        '    alias[name] = v',
        '',
        'def rollback(name="champion"):',
        '    alias[name] = history[name].pop()',
        '',
        'promote(register("r-41", 0.84))',
        'promote(register("r-57", 0.87))',
        'rollback()',
        'print(alias["champion"])   # 1'
      ].join('\n'),
      lang: 'python'
    }
  },

  'ml-testing': {
    quiz: [
      {
        q: 'What does an <b>invariance</b> test check?',
        o: [
          'That a change which should not matter (like the customer’s name) leaves the prediction unchanged',
          'That the model never changes between versions',
          'That accuracy stays above 0.90',
          'That the training data has no nulls'
        ],
        a: 0,
        why: 'The lesson scores the same customer as “Aiko” and “Ben” and asserts the two scores are equal (0.18 and 0.18).'
      },
      {
        q: 'The directional test scores 0.18 with 0 tickets and 0.77 with 5 tickets. Why does it assert <code>hi &gt; lo</code> instead of <code>hi == 0.77</code>?',
        o: [
          'Because 0.77 is not a valid probability',
          'Because pytest cannot compare floats',
          'The direction is the real expectation; an exact value would break on every retrain',
          'Because the test runs before training'
        ],
        a: 2,
        why: 'Behaviour tests check properties that should hold for any good model. Exact outputs change whenever the model is retrained.'
      },
      {
        q: 'Overall accuracy is 0.916 on 2,000 rows, but new customers score 0.71 on 200 rows. What should happen?',
        o: [
          'Ship it: the overall accuracy passes',
          'Lower the slice threshold to 0.70',
          'Remove new customers from the holdout set',
          'CI blocks the change; improve the model for new customers and run the tests again'
        ],
        a: 3,
        why: 'The slice test fails (0.71 &lt; 0.80). Lowering the bar or hiding the slice would ship a model that fails the group it handles worst.'
      },
      {
        q: 'Which test would catch <code>spend_per_month</code> crashing when <code>months</code> is 0?',
        o: [
          'The accuracy test',
          'A unit test on the feature code',
          'The slice test',
          'The invariance test'
        ],
        a: 1,
        why: '<code>test_safe_features</code> calls the function with 0 months and checks it returns a sensible value instead of dividing by zero.'
      }
    ],
    tryit: {
      task: 'Write <code>slice_report(rows, threshold=0.80)</code>. Each row is <code>(segment, correct)</code> where <code>correct</code> is True or False. Return the accuracy per segment and the list of segments below the threshold. Build rows that match the lesson: new 142/200, mid 540/600, loyal 1150/1200.',
      hint: 'Count totals and correct answers per segment in two dicts, then divide.',
      solution: [
        'from collections import Counter',
        '',
        'def slice_report(rows, threshold=0.80):',
        '    total, ok = Counter(), Counter()',
        '    for seg, correct in rows:',
        '        total[seg] += 1',
        '        ok[seg] += correct',
        '    acc = {s: ok[s] / total[s] for s in total}',
        '    return acc, [s for s, a in acc.items() if a < threshold]',
        '',
        'def make(seg, good, n):',
        '    return [(seg, i < good) for i in range(n)]',
        '',
        'rows = make("new", 142, 200) + make("mid", 540, 600) + make("loyal", 1150, 1200)',
        'acc, failing = slice_report(rows)',
        'print(failing)   # [\'new\']  (0.71)'
      ].join('\n'),
      lang: 'python'
    }
  },

  'batch-vs-online': {
    quiz: [
      {
        q: 'The batch job scores 2,000,000 customers at 5,000 rows per second. How long does it take?',
        o: ['4,000 s', '40 s', '10,000 s', '400 s'],
        a: 3,
        why: '2,000,000 / 5,000 = 400 seconds, a little under 7 minutes.'
      },
      {
        q: 'At 10:00 a customer opens 3 tickets and turns autopay off. Why does the batch path still return 0.13?',
        o: [
          'The model ignores tickets',
          'The lookup failed',
          'The score table was written at 02:00 and is not updated until the next nightly run',
          'Batch scores are always rounded down'
        ],
        a: 2,
        why: 'A batch table only knows what was true when the job ran. This score stays stale for 16 hours, until 02:00 the next day.'
      },
      {
        q: 'Why is the online path slower per request (25 ms vs 2 ms)?',
        o: [
          'It reads the fresh customer row and runs the model for every request',
          'It scores all 2,000,000 customers each time',
          'Online APIs always add a fixed 23 ms delay',
          'The online model is a bigger model'
        ],
        a: 0,
        why: '10 ms to load the fresh row plus 15 ms of model time. The batch path only reads a precomputed number.'
      },
      {
        q: 'What does the <b>hybrid</b> approach do?',
        o: [
          'Runs the batch job every minute',
          'Calls both paths and averages the two scores',
          'Uses batch for new customers and online for old ones',
          'Computes slow features nightly and adds fast, recent signals at request time'
        ],
        a: 3,
        why: '<code>get_hybrid</code> merges <code>nightly_features[cid]</code> with <code>live_events(cid)</code>, so the heavy work is done ahead of time but the score still reflects today’s events.'
      }
    ],
    tryit: {
      task: 'Using the lesson’s <code>score(f)</code>, build a nightly table for three customers, then simulate the 10:00 event for <code>C-1042</code> (tickets 3, autopay 0). Print the batch score and the online score side by side.',
      hint: 'The batch table is just a dict built once. The online score calls <code>score()</code> again on the updated row.',
      solution: [
        'from math import exp',
        '',
        'def score(f):',
        '    z = (0.4 - 0.06 * f["tenure"] + 0.55 * f["tickets"]',
        '         - 1.2 * f["autopay"])',
        '    return round(1 / (1 + exp(-z)), 2)',
        '',
        'db = {',
        '    "C-1041": {"tenure": 10, "tickets": 0, "autopay": 1},',
        '    "C-1042": {"tenure": 18, "tickets": 0, "autopay": 1},',
        '    "C-1043": {"tenure": 4,  "tickets": 2, "autopay": 0},',
        '}',
        'table = {cid: score(f) for cid, f in db.items()}   # 02:00',
        '',
        'db["C-1042"].update(tickets=3, autopay=0)           # 10:00',
        'print(table["C-1042"], score(db["C-1042"]))        # 0.13 0.73'
      ].join('\n'),
      lang: 'python'
    }
  }
});
