/* Cloud Computing track — "Check yourself" quizzes and "Try it" tasks for the intermediate lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'autoscaling': {
    quiz: [
      {
        q: 'A rule says <i>CPU &gt; 70% for 2 datapoints</i>. The one-minute readings are 85%, 60%, 90%. Does the group scale out?',
        o: ['Yes, at the first 85% reading', 'Yes, because two of the three readings are high', 'No: the two high readings are not in a row', 'No: 90% is below the maximum'],
        a: 2,
        why: 'The 60% in the middle resets the count. The rule needs 2 high datapoints <b>in a row</b>, which is exactly how it ignores short spikes.'
      },
      {
        q: 'Right after a scale-out, why does the average CPU stay high for a few minutes?',
        o: ['The new instances are still booting and warming up, so they serve no traffic yet', 'The load balancer sends all traffic to the new instances', 'Cooldown makes CPU readings higher', 'The metric is measured only once an hour'],
        a: 0,
        why: 'During the warm-up the old instances still carry all the load. In the lesson CPU was 93% and 95% until the new instances started serving at t6.'
      },
      {
        q: 'In the lesson, what went wrong when there was <b>no cooldown</b>?',
        o: ['The group never scaled out', 'The alarm fired again at t5 and added 2 more instances that arrived after the load was handled: 8 instances at 45% CPU', 'Instances were removed while they were still busy', 'The scheduled action stopped working'],
        a: 1,
        why: 'The second action was based on readings that did not yet include the first 2 instances. A cooldown waits until the last action can be seen in the metric.'
      },
      {
        q: 'Why is the scale-in rule (5 low datapoints) slower than the scale-out rule (2 high datapoints)?',
        o: ['Removing instances costs money', 'The provider does not allow fast scale-in', 'Low CPU readings are less accurate', 'Too little capacity hurts users, while a few extra minutes of capacity only costs a little — and it stops flapping'],
        a: 3,
        why: 'Scale out fast to protect users, scale in slowly to avoid removing capacity that the next wave of traffic will need.'
      }
    ],
    tryit: {
      task: 'Write <code>simulate(load, cooldown)</code> that replays the lesson. Start with 4 serving instances, 100 req/s each. Every minute: CPU = round(load ÷ (serving × 100) × 100). After 2 readings above 70% in a row, add 2 instances that start serving 3 minutes later; with a cooldown, ignore alarms for 4 minutes after an action. Return the number of serving instances at the end. Use the load <code>[240, 250, 340, 360, 370, 380, 380, 370, 360, 200, 150, 140]</code>: you should get 6 with a cooldown and 8 without.',
      hint: 'Keep a list of the minutes when launched instances become ready. Each minute, count how many are ready. Keep a <code>streak</code> of high readings and an <code>until</code> minute for the cooldown.',
      solution: [
        'def simulate(load, cooldown):',
        '    ready, streak, until = [], 0, -1',
        '    serving = 4',
        '    for t, rps in enumerate(load):',
        '        serving = 4 + 2 * sum(1 for r in ready if r <= t)',
        '        cpu = round(rps / (serving * 100) * 100)',
        '        streak = streak + 1 if cpu > 70 else 0',
        '        if streak >= 2 and t >= until:',
        '            ready.append(t + 3)       # warm-up 3 min',
        '            streak = 0',
        '            until = t + (4 if cooldown else 0)',
        '    return serving',
        '',
        'load = [240, 250, 340, 360, 370, 380,',
        '        380, 370, 360, 200, 150, 140]',
        'print(simulate(load, True))    # 6',
        'print(simulate(load, False))   # 8'
      ].join('\n'),
      lang: 'python'
    }
  },

  'managed-databases': {
    quiz: [
      {
        q: 'The standby is updated <b>synchronously</b>. What does that give you when the primary’s zone fails?',
        o: ['Faster reads during normal operation', 'No committed data is lost, because every commit was already on the standby', 'Zero seconds of downtime', 'Protection against a bad DELETE'],
        a: 1,
        why: 'A commit returns only after the standby has it, so the data loss on failover is about zero. There is still a short outage (about 60 s in the lesson), and a DELETE is copied too.'
      },
      {
        q: 'The read replica lags 0.8 s behind. A user saves order 1041 and the app reads it back from the replica 0.3 s later. What happens?',
        o: ['The read waits until the replica catches up', 'The read is sent to the primary automatically', 'The replica may not have the order yet, so the user sees nothing', 'The write is rejected'],
        a: 2,
        why: 'Asynchronous replicas can be behind. Read your own fresh writes from the writer endpoint and use replicas for reads that can be a little stale.'
      },
      {
        q: 'Detection takes 20 s, promotion 10 s and the DNS TTL is 30 s. About how long can the app see errors during a failover?',
        o: ['About 10 s', 'About 20 s', 'About 30 s', 'About 60 s'],
        a: 3,
        why: '20 + 10 + 30 = 60 s. Apps should retry with back-off and must not cache the database IP address for longer than the TTL.'
      },
      {
        q: 'A bad <code>DELETE</code> empties a table on the primary. What gets the data back?',
        o: ['Fail over to the standby', 'Point-in-time restore to just before the DELETE, into a new instance', 'Promote the read replica', 'Restart the primary'],
        a: 1,
        why: 'The standby and the replicas received the DELETE within milliseconds. Only backups — a snapshot plus the transaction logs — can go back in time.'
      }
    ],
    tryit: {
      task: 'Write two helpers. <code>failover_seconds(detect, promote, ttl)</code> returns the expected outage. <code>log_segments(snapshot, target, every_min)</code> takes times like <code>"03:00"</code> and <code>"10:41:59"</code> and returns how many log segments must be replayed after the snapshot. Check: <code>failover_seconds(20, 10, 30)</code> is 60 and <code>log_segments("03:00", "10:41:59", 5)</code> is 93.',
      hint: 'Turn each time into seconds with <code>h * 3600 + m * 60 + s</code> (a missing seconds part is 0). The number of segments is the time span divided by the segment length, rounded <b>up</b> with <code>math.ceil</code>.',
      solution: [
        'import math',
        '',
        'def failover_seconds(detect, promote, ttl):',
        '    return detect + promote + ttl',
        '',
        'def secs(hms):',
        '    parts = [int(p) for p in hms.split(":")] + [0]',
        '    h, m, s = parts[:3]',
        '    return h * 3600 + m * 60 + s',
        '',
        'def log_segments(snapshot, target, every_min):',
        '    span = secs(target) - secs(snapshot)',
        '    return math.ceil(span / (every_min * 60))',
        '',
        'print(failover_seconds(20, 10, 30))           # 60',
        'print(log_segments("03:00", "10:41:59", 5))   # 93'
      ].join('\n'),
      lang: 'python'
    }
  },

  'queues-pubsub': {
    quiz: [
      {
        q: 'A worker receives a message and crashes before calling <code>queue.delete</code>. What happens to the message?',
        o: ['It is lost', 'It goes straight to the dead-letter queue', 'After the visibility timeout it becomes visible again and another worker can take it', 'It is copied to every worker'],
        a: 2,
        why: 'Receiving only hides a message. Deleting it is the acknowledgement. If that never happens, the message comes back after the visibility timeout.'
      },
      {
        q: 'Because of that behaviour, what must the handler be?',
        o: ['Idempotent: handling the same message twice has the same effect as handling it once', 'Faster than 1 second', 'Written in the same language as the producer', 'Single-threaded'],
        a: 0,
        why: 'Queues deliver <b>at least once</b>. Use an order ID or a dedup key so that a repeated message does not, for example, send two invoices.'
      },
      {
        q: 'A queue has 900 messages. Each worker handles 5 per second. How long do 3 workers need to clear it?',
        o: ['20 s', '60 s', '180 s', '300 s'],
        a: 1,
        why: '900 ÷ (3 × 5) = 60 s. Scaling workers on queue depth uses exactly this sum.'
      },
      {
        q: 'Email, billing and analytics must <b>each</b> get every “order placed” event. What fits best?',
        o: ['One queue shared by all three services', 'The checkout service calls each service directly', 'A dead-letter queue', 'A topic with one subscription (its own queue) per service'],
        a: 3,
        why: 'A shared queue gives each message to only one consumer. A topic copies it to every subscription, and each service reads at its own pace.'
      }
    ],
    tryit: {
      task: 'Build a tiny in-memory queue with a visibility timeout. <code>receive(now)</code> returns the first visible message, hides it for 30 s and counts the receive; after 3 receives it moves the message to a <code>dlq</code> list instead. <code>delete(msg)</code> removes it. Simulate a message that is received at 0 s, 30 s and 60 s and never deleted: at 90 s it should be in the DLQ.',
      hint: 'Store each message as a dict with <code>body</code>, <code>visible_at</code> and <code>count</code>. A message is visible when <code>now &gt;= visible_at</code>. Check the count <b>before</b> handing the message out.',
      solution: [
        'class Queue:',
        '    def __init__(self, vis=30, max_tries=3):',
        '        self.msgs, self.dlq = [], []',
        '        self.vis, self.max = vis, max_tries',
        '',
        '    def send(self, body):',
        '        self.msgs.append({"body": body, "visible_at": 0, "count": 0})',
        '',
        '    def receive(self, now):',
        '        for m in list(self.msgs):',
        '            if now < m["visible_at"]:',
        '                continue',
        '            if m["count"] >= self.max:',
        '                self.msgs.remove(m)',
        '                self.dlq.append(m["body"])',
        '                continue',
        '            m["count"] += 1',
        '            m["visible_at"] = now + self.vis',
        '            return m',
        '        return None',
        '',
        '    def delete(self, m):',
        '        self.msgs.remove(m)',
        '',
        'q = Queue()',
        'q.send("m7")',
        'for now in (0, 30, 60):',
        '    print(now, q.receive(now)["count"])   # 1, 2, 3',
        'print(q.receive(90), q.dlq)              # None [\'m7\']'
      ].join('\n'),
      lang: 'python'
    }
  },

  'cost-basics': {
    quiz: [
      {
        q: 'A VM costs $0.20 an hour and runs all month. About how much is that per month?',
        o: ['$20', '$146', '$48', '$730'],
        a: 1,
        why: 'A month is about 730 hours: 0.20 × 730 = $146. Most cloud prices are unit price × quantity × time.'
      },
      {
        q: 'Web servers average 15% CPU. What should you do <b>first</b>?',
        o: ['Buy a 3-year commitment for them', 'Add more servers', 'Right-size them to a smaller VM type', 'Move them to another region'],
        a: 2,
        why: 'They are much bigger than needed. Fix the size first — committing before right-sizing would lock in the waste.'
      },
      {
        q: 'Dev VMs are used 12 hours a day, 5 days a week. If they only run then (about 260 h a month instead of 730), roughly how much of their cost do you save?',
        o: ['About 64%', 'About 36%', 'About 50%', 'About 12%'],
        a: 0,
        why: '(730 − 260) ÷ 730 ≈ 0.64. Schedules for non-production environments are one of the easiest savings.'
      },
      {
        q: 'Which part of the bill is easy to forget because it grows with traffic, not with servers?',
        o: ['The managed database', 'The VM hours', 'Data transfer out to the internet (egress)', 'The number of tags'],
        a: 2,
        why: 'Egress is billed per GB sent out. Compression, caching and keeping traffic inside one region reduce it.'
      }
    ],
    tryit: {
      task: 'Write <code>monthly(bill)</code> that sums a bill dict, then apply the lesson’s levers one by one and print the total after each: right-size web to $0.10/h, run dev for 260 h, take 40% off web for a 1-year commitment, move 1,500 of 2,000 GB to a $0.004 cold tier, and cut egress by 40%. Start from <code>web 4 × 0.20 × 730</code>, <code>db 0.50 × 730</code>, <code>storage 2000 × 0.023</code>, <code>egress 3000 × 0.09</code>, <code>dev 2 × 0.20 × 730</code>. The totals should go 1557 → 1265 → 1077 → 960 → 932 → 824.',
      hint: 'Change one key of the dict per lever, then call <code>round(monthly(bill))</code>. The commitment applies to the <b>already right-sized</b> web cost.',
      solution: [
        'H = 730',
        'bill = {"web": 4 * 0.20 * H, "db": 0.50 * H,',
        '        "storage": 2000 * 0.023, "egress": 3000 * 0.09,',
        '        "dev": 2 * 0.20 * H}',
        '',
        'def monthly(b):',
        '    return sum(b.values())',
        '',
        'print(round(monthly(bill)))            # 1557',
        'bill["web"] = 4 * 0.10 * H',
        'print(round(monthly(bill)))            # 1265',
        'bill["dev"] = 2 * 0.20 * 260',
        'print(round(monthly(bill)))            # 1077',
        'bill["web"] *= 1 - 0.40',
        'print(round(monthly(bill)))            # 960',
        'bill["storage"] = 500 * 0.023 + 1500 * 0.004',
        'print(round(monthly(bill)))            # 932',
        'bill["egress"] *= 0.6',
        'print(round(monthly(bill)))            # 824'
      ].join('\n'),
      lang: 'python'
    }
  }
});
