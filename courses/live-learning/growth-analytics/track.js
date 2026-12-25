/* Growth & Product Analytics track: cheat sheet + mini project (rendered by renderResource in player.js).
 * People, companies and figures are fictional examples; prices are example prices. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Events and tracking',
      rows: [
        ['Event', 'One action: user id, event name, timestamp, properties'],
        ['Naming', 'object_action in the past tense: trip_created, friend_invited'],
        ['Property', 'Context on an event: city, plan, platform, app_version'],
        ['Tracking plan', 'Agreed names, required properties, types and owners'],
        ['Event id', 'Unique per event; drop repeats to remove retries'],
        ['Time', 'Store in UTC; Japan (JST) is UTC+9, no daylight saving'],
        ['Personal data', 'Ids only, never emails or phone numbers; follow local law (in Japan, the APPI)']
      ]
    },
    {
      h: 'Funnels and conversion',
      rows: [
        ['Step conversion', 'Users at a step ÷ users at the step before'],
        ['Overall conversion', 'Users at the last step ÷ users at the first step'],
        ['Drop-off', 'Users lost between two steps'],
        ['Ordered funnel', 'Steps must happen in order, for the same user'],
        ['Conversion window', 'Time allowed from the first step (e.g. 7 days)'],
        ['Same relative lift', 'Gives the same relative change at the end, whatever the step']
      ]
    },
    {
      h: 'Retention and activation',
      rows: [
        ['Cohort', 'Users grouped by start period (sign-up week or month)'],
        ['Day-N retention', 'Share of the cohort active on day N'],
        ['Flattening curve', 'A lasting core of users: a sign of product–market fit'],
        ['Cohort table', 'Row = cohort over time · column = same age · diagonal = same calendar week'],
        ['Weighted average', 'Sum of active ÷ sum of cohort sizes'],
        ['Activation', 'Early action that marks users likely to stay; confirm it with a test']
      ]
    },
    {
      h: 'Metrics that steer',
      rows: [
        ['North Star', 'One number for the value users get (e.g. shared trips per week)'],
        ['Input metrics', 'Drivers teams can move: reach × depth × rate'],
        ['Guardrails', 'Must not get worse: opt-outs, crashes, complaints'],
        ['Vanity metric', 'Looks good, guides nothing (total downloads)'],
        ['Viral coefficient k', 'Invites per user × invite conversion; total = seed ÷ (1 − k) when k < 1'],
        ['ICE score', 'Impact × Confidence × Ease, a rough way to sort ideas']
      ]
    },
    {
      h: 'Experiments and money',
      rows: [
        ['p-value', 'How often a gap this big appears if there is no real difference'],
        ['95% interval', 'Range of true effects that fit the data'],
        ['Sample size', 'Fix it before starting; smaller lifts need far more users'],
        ['Peeking', 'Stopping at the first good day inflates false wins'],
        ['SRM', 'Groups not the planned size: find the bug before trusting results'],
        ['LTV', 'Monthly margin ÷ monthly churn (simple form; assumes flat churn)'],
        ['CAC and payback', 'Cost to win a customer · months until margin covers it'],
        ['Simpson\'s paradox', 'Every segment falls while the total rises: check the mix']
      ]
    }
  ],
  project: {
    title: 'A Weekly Growth Report from Raw Events',
    intro: 'Turn a raw event log for a fictional app into the report a growth team reads every Monday: a funnel, cohort retention, an activation check and the North Star with its inputs. The starter generates a reproducible event log with the standard library, so everyone gets the same numbers.',
    steps: [
      '<b>Run the starter.</b> It creates about 2,000 users over four weeks with events signed_up, trip_created and friend_invited, each with a day number.',
      '<b>Build the funnel.</b> Count distinct users per step, ordered and within 7 days of sign-up. Print step rates, the overall rate and people lost.',
      '<b>Make a cohort table.</b> Group users by sign-up week and print the share with any trip_created in each later week, as a triangle.',
      '<b>Check one activation idea.</b> Compare week-3 retention of users who invited a friend in their first 7 days with those who did not.',
      '<b>Compute the North Star.</b> Shared trips per week = active planners × trips per planner × share rate, for the last two weeks, and say which input moved.',
      '<b>Write the summary.</b> Five lines in plain words: what moved, why, one guardrail to watch, one experiment to run next, and its owner.'
    ],
    starter: '# Weekly growth report · starter (standard library only)\nimport random\nfrom collections import defaultdict\n\nrandom.seed(7)                     # same data for everyone\nEVENTS = []                        # (user, event, day 0-27)\nfor u in range(2000):\n    start = random.randrange(28)\n    EVENTS.append((u, "signed_up", start))\n    if random.random() < 0.55:\n        t = start + random.randrange(10)\n        EVENTS.append((u, "trip_created", t))\n        if random.random() < 0.35:\n            EVENTS.append((u, "friend_invited", t + random.randrange(4)))\n        for later in range(t + 7, 28, 7):    # some come back weekly\n            if random.random() < 0.45:\n                EVENTS.append((u, "trip_created", later))\nEVENTS = [e for e in EVENTS if e[2] < 28]\n\nby_user = defaultdict(list)\nfor u, name, day in EVENTS:\n    by_user[u].append((day, name))\nprint(len(EVENTS), "events from", len(by_user), "users")\n\ndef funnel(window=7):\n    """TODO: ordered funnel signed_up -> trip_created -> friend_invited."""\n    pass\n\ndef cohort_table():\n    """TODO: rows = sign-up week, columns = weeks since sign-up."""\n    pass\n\nfunnel()\ncohort_table()',
    done: [
      'The funnel prints three step counts that only fall, with step and overall rates.',
      'The cohort table is a triangle: week 0 is 100% for every cohort.',
      'The activation check prints two retention rates and the number of users in each group.',
      'The North Star equals the product of its three inputs for both weeks.',
      'The summary names one guardrail and one next experiment with an owner.'
    ],
    stretch: [
      'Convert the day numbers to dates in JST and group by calendar week starting on Monday.',
      'Add a platform property and show the funnel per platform; look for a Simpson\'s paradox.',
      'Simulate an A/B test on the invite prompt and compute the p-value and a 95% interval.',
      'Load the same events into SQLite and rewrite the ordered funnel as SQL with CTEs.'
    ]
  }
};
