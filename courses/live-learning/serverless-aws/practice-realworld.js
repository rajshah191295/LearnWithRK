/* Serverless on AWS track: "Check yourself" quiz and "Try it" task for the Real world lessons.
 * Numbers match the lessons' data. People, companies and figures are fictional examples. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'flash-sale-incident': {
    quiz: [
      { q: 'At 10:01 Lambda metrics look normal but checkout fails. What did the team find?', o: ['The account concurrency limit was hit', 'API Gateway was down', 'DynamoDB throttled writes on one hot partition key', 'The Lambda code had a syntax error'], a: 2,
        why: 'All seat holds used EVENT#1001. One partition takes about 1,000 writes per second; 3,000 arrived.' },
      { q: '3,000 writes per second are spread over 10 shard keys. About how many writes does each key get?', o: ['300', '30', '1,000', '3,000'], a: 0,
        why: '3,000 ÷ 10 = 300 per key, well under the per-partition limit.' },
      { q: 'Why did retries make the incident worse?', o: ['Retries are not allowed in DynamoDB', 'They used exponential backoff', 'They were sent to a DLQ', 'They had no jitter, so thousands of clients retried at the same moment'], a: 3,
        why: 'Without random jitter, retries line up into new waves of traffic. Backoff with jitter spreads them out.' },
      { q: 'What makes a postmortem "blameless"?', o: ['Nobody writes it down', 'It asks how the system and process allowed the failure, and lists actions with owners', 'It is only shared with managers', 'It names the engineer who deployed last'], a: 1,
        why: 'Blameless reviews focus on causes and fixes, so people report problems openly and the same failure does not repeat.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write a Python helper that returns the retry waits for attempt 1 to 5 using exponential backoff with “full jitter” (random between 0 and base × 2<sup>n</sup>, capped at 10 s), and a function that maps a seat number to one of 10 shard keys.',
      hint: 'Use random.uniform(0, min(cap, base * 2 ** n)). For the shard, use the seat number modulo the shard count.',
      solution: 'import random\n\ndef waits(base=0.2, cap=10.0, attempts=5):\n    return [random.uniform(0, min(cap, base * 2 ** n)) for n in range(attempts)]\n\ndef shard_key(event_id, seat_no, shards=10):\n    return f"EVENT#{event_id}#{seat_no % shards}"\n\nprint([round(w, 2) for w in waits()])\nprint(shard_key(1001, 4527))   # EVENT#1001#7',
      lang: 'python'
    }
  },
  'cost-review': {
    quiz: [
      { q: 'With the lesson’s example prices, what does an average of 50 rps cost per month on Lambda + HTTP API?', o: ['$14.86', '$148.61', '$300.00', '$371.52'], a: 3,
        why: '129.6 million requests: $25.92 requests + $216.00 compute + $129.60 API = $371.52.' },
      { q: 'Where is the break-even with the $300 flat container setup?', o: ['About 2 rps', 'About 40 rps on average', 'About 400 rps', 'There is none; serverless is always cheaper'], a: 1,
        why: 'One rps costs about $7.43 a month, so $300 ÷ $7.43 ≈ 40 rps. Above that, steady load favours always-on capacity.' },
      { q: 'Which cheap change lowers the Lambda compute price by about 20%?', o: ['Switching the architecture to arm64 (Graviton)', 'Raising the memory to 10 GB', 'Using a REST API instead of an HTTP API', 'Turning on provisioned concurrency'], a: 0,
        why: 'arm64 has a lower price per GB-second: $328.32 instead of $371.52 at 50 rps in the example.' },
      { q: 'Why did the recommendation still favour serverless at 50 rps?', o: ['Containers cannot run Python', 'AWS does not allow containers for small teams', 'The extra engineering time for containers costs more than the small bill difference', 'Serverless is always faster'], a: 2,
        why: 'Total cost includes people. A few engineer-days a month of patching and scaling work outweighs a difference of about $72.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> A client’s API averages 8 rps on weekdays from 09:00 to 18:00 and almost nothing at other times (22 workdays a month). Using the lesson’s prices, 0.5 GB and 0.2 s, compute the monthly serverless cost and compare it with the $300 container option.',
      hint: 'Requests = 8 × 3,600 × 9 × 22. Then apply the same three price parts.',
      solution: 'REQ, GBS, API = 0.20 / 1e6, 0.0000166667, 1.00 / 1e6\nn = 8 * 3600 * 9 * 22                      # 5,702,400 requests\ncost = n * REQ + 0.5 * 0.2 * n * GBS + n * API\nprint(n, round(cost, 2))                   # 5702400 16.35 -> far below $300',
      lang: 'python'
    }
  },
  'japan-project': {
    quiz: [
      { q: 'The client requires member data to stay in Japan and wants disaster recovery. Which setup fits?', o: ['Primary in Tokyo, replica in Singapore', 'Primary in Tokyo (ap-northeast-1), replica in Osaka (ap-northeast-3)', 'One Region only, with daily screenshots', 'Primary in us-east-1 for lower prices'], a: 1,
        why: 'AWS has two Regions in Japan, so data can stay in the country while still having a second site.' },
      { q: 'What is ringi (稟議)?', o: ['A Japanese data protection law', 'An AWS support plan', 'A Japanese internal approval process where a proposal circulates for sign-off', 'A type of point card'], a: 2,
        why: 'Plan time and documents for it: scope, cost, risks and schedule help the proposal move through approval.' },
      { q: 'Points expire monthly. Which serverless pieces fit best?', o: ['An EventBridge schedule starting a Step Functions workflow', 'A Lambda function that sleeps for a month', 'A cron job on an EC2 instance', 'API Gateway caching'], a: 0,
        why: 'A schedule starts the flow; Step Functions handles steps, retries and history for the batch.' },
      { q: 'Which item is most often underestimated in plans for large Japanese clients?', o: ['Choosing the Lambda runtime', 'Naming the DynamoDB table', 'Writing the first handler', 'Approval and security review time, with evidence to submit'], a: 3,
        why: 'Detailed security checklists and approvals take real time; the lesson’s plan reserves two weeks for the review and load test.' }
    ],
    tryit: {
      task: '<b>What would you do?</b> Write the risk list you would attach to Minato Mart’s ringi document: five risks, each with likelihood (low/medium/high), impact and a mitigation. Use a Python list of dicts so it can become a table.',
      hint: 'Think about the Sunday peak, the Tokyo Region failing, personal data, the security review schedule and adoption by store staff.',
      solution: 'RISKS = [\n  {"risk": "Sunday flyer peak overloads writes", "lh": "medium", "impact": "high",\n   "mitigation": "load test at 2x, SQS buffer, alarms"},\n  {"risk": "Tokyo Region problem", "lh": "low", "impact": "high",\n   "mitigation": "global table in Osaka, tested failover runbook"},\n  {"risk": "Personal data handling questioned", "lh": "medium", "impact": "high",\n   "mitigation": "legal review against APPI guidance, data map, encryption"},\n  {"risk": "Security review takes longer", "lh": "high", "impact": "medium",\n   "mitigation": "start checklist in week 3, keep evidence as we build"},\n  {"risk": "Store staff unsure how to help members", "lh": "medium", "impact": "medium",\n   "mitigation": "pilot in 10 stores, short guide in Japanese"},\n]\nfor r in RISKS:\n    print(f"{r[\'risk\']:<42} {r[\'lh\']:<7} {r[\'impact\']:<7} {r[\'mitigation\']}")',
      lang: 'python'
    }
  }
});
