/* Cloud Computing track — "Check yourself" quizzes and "Try it" tasks for the Foundations lessons. */
window.LL_PRACTICE = Object.assign(window.LL_PRACTICE || {}, {
  'service-models': {
    quiz: [
      {
        q: 'You rent a virtual machine (IaaS). Which job is still <b>yours</b>?',
        o: ['Replacing failed physical servers', 'Patching the operating system', 'Running the virtualization layer', 'Cooling the data centre'],
        a: 1,
        why: 'With IaaS the provider runs the bottom 4 layers (networking, storage, servers, virtualization). From the OS up — patches included — is your job, like the <code>dnf update</code> in the lesson.'
      },
      {
        q: 'In the lesson’s 8-layer stack, how many layers do you still run with <b>PaaS</b>?',
        o: ['0', '4', '2 — the application and its data', '6'],
        a: 2,
        why: 'PaaS adds the OS and runtime to the provider’s side (6 of 8), so you only ship the app and own its data.'
      },
      {
        q: 'Which of these stays <b>your</b> responsibility even with SaaS?',
        o: ['Your data and who can access it', 'Upgrading the runtime', 'Patching the servers', 'Scaling the database'],
        a: 0,
        why: 'In every model your data, users and access settings remain yours. A badly shared folder in a SaaS tool is still your problem.'
      },
      {
        q: 'A team writes its own web API but does not want to manage servers or OS patches. Which model fits best?',
        o: ['On-prem', 'IaaS', 'SaaS', 'PaaS'],
        a: 3,
        why: 'PaaS runs the code you push and handles the OS, runtime and scaling. SaaS would not run their own code; IaaS would leave patching to them.'
      }
    ],
    tryit: {
      task: 'Model the stack in Python. Put the 8 layers in a list from bottom to top and store how many layers the provider runs for each model (<code>On-prem 0</code>, <code>IaaS 4</code>, <code>PaaS 6</code>, <code>SaaS 8</code>). Write <code>who_runs(model, layer)</code> that returns <code>"provider"</code> or <code>"you"</code>, and print how many layers are yours in each model.',
      hint: 'The provider runs layer <code>i</code> when <code>i &lt; k</code>, where <code>i</code> is the layer’s index from the bottom and <code>k</code> is the model’s number.',
      solution: [
        'LAYERS = ["Networking", "Storage", "Servers", "Virtualization",',
        '          "OS", "Runtime", "Application", "Data"]   # bottom -> top',
        'PROVIDER_RUNS = {"On-prem": 0, "IaaS": 4, "PaaS": 6, "SaaS": 8}',
        '',
        'def who_runs(model, layer):',
        '    i = LAYERS.index(layer)',
        '    return "provider" if i < PROVIDER_RUNS[model] else "you"',
        '',
        'for model in PROVIDER_RUNS:',
        '    mine = [l for l in LAYERS if who_runs(model, l) == "you"]',
        '    print(model, len(mine), mine)',
        '',
        'print(who_runs("IaaS", "OS"))       # you',
        'print(who_runs("PaaS", "OS"))       # provider'
      ].join('\n'),
      lang: 'python'
    }
  },

  'regions-zones': {
    quiz: [
      {
        q: 'What is an Availability Zone?',
        o: ['A country where the provider sells services', 'One or more separate data centres inside a region, with their own power, cooling and network', 'A backup copy of a region', 'A group of users close to each other'],
        a: 1,
        why: 'A region is a place on the map; its zones are separate data centres a few kilometres apart, so one fire or power cut does not take them all down.'
      },
      {
        q: 'The app runs in 3 zones behind a load balancer and zone a has an outage. What happens?',
        o: ['The app goes down until zone a is back', 'Users are sent to another region', 'The load balancer sends traffic to the 2 healthy zones and the app stays up', 'Only users in zone a are affected'],
        a: 2,
        why: 'That is the point of spreading out: the lesson showed “UP · 2 of 3 AZs”. With a single zone the same outage took the app down.'
      },
      {
        q: 'Users in Singapore wait about 220 ms for an app in us-east-1. What fixes that?',
        o: ['Deploy the app in a region near them, such as ap-southeast-1', 'Add more zones in us-east-1', 'Use a bigger instance type', 'Raise the load balancer timeout'],
        a: 0,
        why: 'Latency comes from distance. More zones in the same region are just as far away; a nearby region brought it to about 8–10 ms.'
      },
      {
        q: 'Why does the lesson’s command use <code>--min-size 3</code> with three subnets?',
        o: ['Three is the provider’s minimum', 'To get three times the CPU of one instance', 'Subnets require three instances each', 'So there is one instance in each zone and a zone failure leaves two running'],
        a: 3,
        why: 'Each subnet lives in one zone. Three instances over three subnets put one copy in every zone.'
      }
    ],
    tryit: {
      task: 'Two small calculations. (1) If each zone is down 0.1% of the time, independently, how often are <b>all</b> zones down for 1, 2 and 3 zones? (2) Given a latency table, write <code>nearest(city, table)</code> that returns the region with the lowest latency for that city.',
      hint: 'All of <code>n</code> independent zones are down with probability <code>p ** n</code>. For the table use <code>min(regions, key=...)</code>.',
      solution: [
        'p = 0.001                      # one zone down 0.1% of the time',
        'for n in (1, 2, 3):',
        '    print(n, "zones: all down", p ** n)',
        '# 1 -> 0.001, 2 -> 1e-06, 3 -> 1e-09',
        '',
        'LATENCY_MS = {',
        '    "Singapore": {"us-east-1": 220, "eu-west-1": 160,',
        '                  "ap-southeast-1": 8},',
        '    "London":    {"us-east-1": 75, "eu-west-1": 10,',
        '                  "ap-southeast-1": 170},',
        '}',
        '',
        'def nearest(city, table):',
        '    regions = table[city]',
        '    return min(regions, key=regions.get)',
        '',
        'print(nearest("Singapore", LATENCY_MS))   # ap-southeast-1',
        'print(nearest("London", LATENCY_MS))      # eu-west-1'
      ].join('\n'),
      lang: 'python'
    }
  },

  'load-balancing': {
    quiz: [
      {
        q: 'The health check runs every 10 s and the unhealthy threshold is 2. Roughly how soon does a broken instance stop getting traffic?',
        o: ['Immediately', 'After about 20 s', 'After about 2 minutes', 'Only when the auto scaling group replaces it'],
        a: 1,
        why: 'It must fail 2 checks in a row, 10 s apart — about 20 s. The load balancer then routes around it.'
      },
      {
        q: 'Two instances run at 75% CPU and the target is 60%. What desired capacity does target tracking choose?',
        o: ['2', '4', '5', '3'],
        a: 3,
        why: '2 × 75 ÷ 60 = 2.5, rounded up to 3. With 3 instances the same traffic gives 50% CPU.'
      },
      {
        q: 'At 100 req/s the formula would allow 1 instance, but the group keeps 2. Why?',
        o: ['<code>--min-size 2</code> sets a floor', 'The load balancer needs an even number', 'Scale-in is not supported', 'The target is 60%'],
        a: 0,
        why: 'Capacity always stays between min and max. Two instances also keep the app up if one fails.'
      },
      {
        q: 'What does <code>--health-check-type ELB</code> add to the auto scaling group?',
        o: ['A second load balancer', 'Faster scale-out', 'The group also replaces instances that fail the load balancer’s health check, not just dead machines', 'Encrypted traffic'],
        a: 2,
        why: 'That is how instance B — running but answering 500 — was terminated and replaced by C.'
      }
    ],
    tryit: {
      task: 'Write <code>cpu(rps, n)</code> for instances that each handle 200 req/s at 100% CPU, and <code>desired(n, avg_cpu, target, lo, hi)</code> for target tracking. Check the lesson: 300 req/s on 2 instances is 75%, desired becomes 3, CPU falls to 50%; at 100 req/s on 3 instances (17%) desired goes back to the minimum 2.',
      hint: 'Desired = <code>ceil(n × avg_cpu ÷ target)</code>, then clamp it with <code>max(lo, min(hi, ...))</code>.',
      solution: [
        'import math',
        '',
        'CAP = 200                       # req/s per instance at 100% CPU',
        '',
        'def cpu(rps, n):',
        '    return round(rps / n / CAP * 100)',
        '',
        'def desired(n, avg_cpu, target=60, lo=2, hi=4):',
        '    want = math.ceil(n * avg_cpu / target)',
        '    return max(lo, min(hi, want))',
        '',
        'print(cpu(300, 2))              # 75',
        'print(desired(2, 75))           # 3',
        'print(cpu(300, 3))              # 50',
        'print(cpu(100, 3), desired(3, cpu(100, 3)))   # 17 2'
      ].join('\n'),
      lang: 'python'
    }
  },

  'storage-types': {
    quiz: [
      {
        q: 'Versioning is on and you upload <code>photos/cat.jpg</code> a second time. What does the bucket hold?',
        o: ['Only the new file; the old one is gone', 'An error: the key already exists', 'v2 as the latest version, and v1 kept', 'Two keys: cat.jpg and cat (1).jpg'],
        a: 2,
        why: 'Objects are not edited in place. A new upload stores a new version, and versioning keeps the old one so you can restore it.'
      },
      {
        q: 'Which storage fits the data directory of a database running on one VM?',
        o: ['Block storage', 'Object storage', 'File storage', 'A CDN'],
        a: 0,
        why: 'A database wants a fast, low-level disk that it formats and mounts — exactly what a block volume attached to one VM gives.'
      },
      {
        q: 'Ten web servers must read and write the same folder of uploaded files using normal file paths. Which fits?',
        o: ['A block volume attached to all ten', 'File storage (an NFS share) mounted on every server', 'Ten separate block volumes', 'The VM’s boot disk'],
        a: 1,
        why: 'File storage is a shared folder that many VMs mount at once. A standard block volume attaches to only one VM (the second attach failed with VolumeInUse).'
      },
      {
        q: 'In object storage, what is <code>photos/</code> in the key <code>photos/cat.jpg</code>?',
        o: ['A real folder that must be created first', 'A separate bucket', 'A disk partition', 'Just part of a flat key name, used as a prefix'],
        a: 3,
        why: 'Buckets are flat: the key is one string. Tools show prefixes like <code>photos/</code> as folders for convenience.'
      }
    ],
    tryit: {
      task: 'Simulate a versioned bucket in Python. <code>put(key, data)</code> adds a new version, <code>get(key)</code> returns the latest, and <code>get(key, version)</code> returns an older one (versions start at 1). Upload <code>photos/cat.jpg</code> twice and read both versions back.',
      hint: 'A dict from key to a list of versions is enough. The latest version is the last item of the list.',
      solution: [
        'class Bucket:',
        '    def __init__(self):',
        '        self.objects = {}           # key -> [v1, v2, ...]',
        '',
        '    def put(self, key, data):',
        '        self.objects.setdefault(key, []).append(data)',
        '        return len(self.objects[key])   # new version number',
        '',
        '    def get(self, key, version=None):',
        '        versions = self.objects[key]',
        '        return versions[-1] if version is None else versions[version - 1]',
        '',
        'b = Bucket()',
        'print(b.put("photos/cat.jpg", "cat v1"))    # 1',
        'print(b.put("photos/cat.jpg", "cat v2"))    # 2',
        'print(b.get("photos/cat.jpg"))              # cat v2',
        'print(b.get("photos/cat.jpg", 1))           # cat v1'
      ].join('\n'),
      lang: 'python'
    }
  },

  'serverless': {
    quiz: [
      {
        q: 'Why is the storage client created <b>outside</b> the handler function?',
        o: ['Python does not allow it inside', 'It runs once per instance during the cold start, and warm invocations reuse it', 'It makes the function free', 'It keeps the function from scaling out'],
        a: 1,
        why: 'Code at module level runs during init (the 400 ms cold start). Every later event on that warm instance skips it and only runs the 120 ms handler.'
      },
      {
        q: 'One instance is warm when 8 uploads arrive at the same moment. How many cold starts happen?',
        o: ['0', '1', '8', '7'],
        a: 3,
        why: 'Each instance handles one event at a time, so the platform runs 8 in parallel: the warm one plus 7 new ones that each pay a cold start.'
      },
      {
        q: 'A function uses 1 GB of memory and runs 200 ms per request. How many GB-seconds do 1 million requests use?',
        o: ['200,000', '200', '1,000,000', '20,000'],
        a: 0,
        why: '1,000,000 × 0.2 s × 1 GB = 200,000 GB-s. Compute is billed per GB-second on top of a price per request.'
      },
      {
        q: 'When no events arrive for a while, what does an idle function cost for compute?',
        o: ['The same as when busy', 'A fixed hourly rate', 'Nothing: instances are removed and you pay only while code runs', 'Half price'],
        a: 2,
        why: 'Concurrency scales back to zero, so idle time costs nothing — the trade-off is a cold start for the next event.'
      }
    ],
    tryit: {
      task: 'Write <code>monthly_cost(requests, ms, mem_gb)</code> with the lesson’s illustrative prices ($0.20 per million requests and $0.0000166667 per GB-second). Check that 3M requests × 120 ms × 0.5 GB costs about $3.60. Then write <code>avg_latency(cold_share)</code> for a 400 ms init and a 120 ms handler.',
      hint: 'GB-seconds = requests × (ms ÷ 1000) × mem_gb. The average latency is the handler time plus the cold share times the init time.',
      solution: [
        'P_REQ = 0.20 / 1_000_000        # per request',
        'P_GBS = 0.0000166667            # per GB-second',
        'INIT_MS, RUN_MS = 400, 120',
        '',
        'def monthly_cost(requests, ms, mem_gb):',
        '    gb_s = requests * ms / 1000 * mem_gb',
        '    return requests * P_REQ + gb_s * P_GBS',
        '',
        'def avg_latency(cold_share):',
        '    return RUN_MS + cold_share * INIT_MS',
        '',
        'print(round(monthly_cost(3_000_000, 120, 0.5), 2))  # 3.6',
        'print(avg_latency(0.01))   # 124.0 ms if 1% are cold',
        'print(avg_latency(1.0))    # 520.0 ms if all are cold'
      ].join('\n'),
      lang: 'python'
    }
  },

  'vpc-networking': {
    quiz: [
      {
        q: 'What makes a subnet <b>public</b>?',
        o: ['Its name contains “public”', 'Its route table sends <code>0.0.0.0/0</code> to an internet gateway', 'It has a larger CIDR block', 'A security group allows port 443'],
        a: 1,
        why: 'The route <code>0.0.0.0/0 → igw</code> is what gives the subnet a path to and from the internet.'
      },
      {
        q: 'The app server in the private subnet must download updates. What makes that possible?',
        o: ['A route <code>0.0.0.0/0 → nat</code> to a NAT gateway in the public subnet', 'Moving the database to the public subnet', 'Opening port 22 in the security group', 'A second VPC'],
        a: 0,
        why: 'The NAT gateway lets private instances start connections out to the internet and receive the replies.'
      },
      {
        q: 'A scanner on the internet tries to connect to <code>10.0.2.15</code> directly. Why does it fail?',
        o: ['The security group blocks all traffic', 'The NAT gateway is turned off', 'Private subnets have no route in from the internet; NAT only allows connections started from inside', 'The address is in use'],
        a: 2,
        why: 'NAT is one-way: replies come back, but nothing outside can start a connection to a private address.'
      },
      {
        q: 'The load balancer’s security group allows only tcp 443 from anywhere. What happens to an SSH attempt on port 22?',
        o: ['It is allowed because the subnet is public', 'It is sent to the app server', 'It is logged and then allowed', 'It is dropped: anything without an allow rule is denied'],
        a: 3,
        why: 'Security groups are allow-lists. There is no rule for port 22, so the packet never reaches the load balancer.'
      }
    ],
    tryit: {
      task: 'Use Python’s <code>ipaddress</code> module to write <code>route(dest, table)</code> that picks the <b>longest matching prefix</b> from a route table, and <code>allowed(port, rules)</code> for a security group. Test the private route table (<code>10.0.0.0/16 → local</code>, <code>0.0.0.0/0 → nat</code>) with <code>10.0.2.30</code> and <code>151.101.1.1</code>, and the rules with ports 443 and 22.',
      hint: '<code>ip_address(dest) in ip_network(cidr)</code> tests a match; among the matches choose the one with the biggest <code>prefixlen</code>.',
      solution: [
        'from ipaddress import ip_address, ip_network',
        '',
        'PRIVATE_RT = [("10.0.0.0/16", "local"), ("0.0.0.0/0", "nat")]',
        'SG_WEB = [("tcp", 443)]                 # inbound allow-list',
        '',
        'def route(dest, table):',
        '    ip = ip_address(dest)',
        '    hits = [(ip_network(c), t) for c, t in table if ip in ip_network(c)]',
        '    return max(hits, key=lambda h: h[0].prefixlen)[1]',
        '',
        'def allowed(port, rules):',
        '    return ("tcp", port) in rules',
        '',
        'print(route("10.0.2.30", PRIVATE_RT))     # local',
        'print(route("151.101.1.1", PRIVATE_RT))   # nat',
        'print(allowed(443, SG_WEB), allowed(22, SG_WEB))   # True False'
      ].join('\n'),
      lang: 'python'
    }
  }
});
