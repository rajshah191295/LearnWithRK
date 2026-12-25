/* Graph ML & Knowledge Graphs track: cheat sheet + mini project (rendered by renderResource in player.js).
 * All companies and figures are fictional examples for teaching. */
window.LL_TRACK = {
  cheatsheet: [
    {
      h: 'Graph basics',
      rows: [
        ['Node / edge', 'A thing / a relationship between two things; edges can be directed and weighted'],
        ['Degree', 'Edges at a node (in- and out-degree when directed); sum of degrees = 2 × edges'],
        ['Adjacency list', 'Neighbours per node; memory grows with edges; the default for sparse graphs'],
        ['Adjacency matrix', 'n × n grid; fast edge checks, n² memory; symmetric when undirected'],
        ['Density', 'Edges ÷ possible edges; real graphs are usually far below 1%']
      ]
    },
    {
      h: 'Knowledge graphs',
      rows: [
        ['Triple', '(subject, predicate, object): one fact = one labelled, directed edge'],
        ['Identifier', 'One id per real thing (an IRI in RDF), so facts from many sources join up'],
        ['Ontology', 'Classes, subclass hierarchy and allowed relationships'],
        ['Inference', 'New facts from rules (isA + subClassOf); mark them as derived'],
        ['RDF vs property graph', 'Triples + SPARQL vs nodes/edges with properties + Cypher or GQL'],
        ['Entity resolution', 'Normalise → block → score pairs → merge, and keep provenance']
      ]
    },
    {
      h: 'Queries and algorithms',
      rows: [
        ['Pattern query', '<code>MATCH (a:Person)-[:WORKS_ON]->(p:Project)</code>: anchor, expand, filter'],
        ['BFS', 'Fewest hops, ring by ring with a queue; mark nodes when first reached'],
        ['Dijkstra', 'Cheapest path with non-negative weights; settle the closest node, relax its edges'],
        ['PageRank', 'Score flows along links; damping 0.85; jump share = (1 − d) ÷ N'],
        ['Betweenness', 'Bridges that lie on many shortest paths'],
        ['Connected components', 'Groups reachable from each other; union-find builds them fast']
      ]
    },
    {
      h: 'Graph machine learning',
      rows: [
        ['Node embedding', 'A vector per node; DeepWalk/node2vec use random walks + skip-gram'],
        ['Cosine similarity', 'Dot product ÷ lengths; near 1 = same direction'],
        ['Message passing', 'Collect neighbour states → aggregate (mean, sum, attention) → update'],
        ['Receptive field', 'k layers see k hops; 2–3 layers is common; more layers over-smooth'],
        ['Transductive vs inductive', 'Only training nodes get vectors vs shared weights work on new nodes'],
        ['Link prediction', 'Score pairs; baseline = common neighbours; evaluate with precision@k and recall@k']
      ]
    },
    {
      h: 'In production',
      rows: [
        ['GraphRAG', 'Link entities, walk a bounded subgraph, pass numbered facts, make the model cite them'],
        ['Fraud rings', 'Link accounts by shared devices and phones; score groups; weigh weak links less'],
        ['Honest evaluation', 'Hide test edges before building features; prefer a time-based split'],
        ['Versioned loads', 'Every load is a new version; rollback = switch the version apps read'],
        ['Merge log', 'Provenance for every merge, so wrong merges can be split again'],
        ['Guard rails', 'Feed schema checks, no name-only merges, alerts on unusual merge counts']
      ]
    }
  ],
  project: {
    title: 'A Mini Supplier Knowledge Graph',
    intro: 'Build a small knowledge graph for the fictional shop Hanami Foods from messy supplier records, then use it to answer an impact question, rank suppliers and suggest missing links. Everything runs with the Python standard library.',
    steps: [
      '<b>Resolve entities.</b> Normalise the supplier names in <code>RAW</code> (lower case, drop “co.”, “ltd” and punctuation) and merge records with the same normalised name and postcode. Keep a dict from entity id to source rows.',
      '<b>Load triples.</b> Turn <code>FACTS</code> into triples that use the resolved entity ids, and build an adjacency list keyed by (node, predicate).',
      '<b>Answer a multi-hop question.</b> Write <code>affected(supplier)</code> that follows supplies → usedIn → orderedBy and returns the customers, together with the triples used as evidence.',
      '<b>Rank suppliers.</b> Run PageRank (d = 0.85, 50 rounds) on the directed graph of all triples and print the top three nodes.',
      '<b>Suggest links.</b> For products, score pairs that share no edge by common customers and print the best pairs as “often bought by the same customers”.',
      '<b>Add guard rails.</b> Make the load stop with a clear message if a fact refers to an unknown entity or if more than half of the raw records merge.'
    ],
    starter: [
      'import re',
      'from collections import defaultdict',
      '',
      '# messy supplier records: (name, postcode)',
      'RAW = [("Uji Leaf Co.", "611-0000"), ("UJI LEAF LTD", "611-0000"),',
      '       ("Kita Paper", "060-0000"), ("Sora Steel", "530-0000"),',
      '       ("Uji Leaf", "600-0000")]',
      '',
      '# facts that use raw names; map them to entity ids first',
      'FACTS = [("Uji Leaf Co.", "supplies", "Matcha"), ("Kita Paper", "supplies", "Box"),',
      '         ("Matcha", "usedIn", "MatchaBar"), ("Box", "usedIn", "MatchaBar"),',
      '         ("Box", "usedIn", "YuzuGummy"), ("MatchaBar", "orderedBy", "Aozora Cafe"),',
      '         ("YuzuGummy", "orderedBy", "Aozora Cafe"), ("YuzuGummy", "orderedBy", "Minato Mart")]',
      '',
      'def norm(name):',
      '    name = re.sub(r"[^a-z ]", "", name.lower())',
      '    return " ".join(w for w in name.split() if w not in ("co", "ltd"))',
      '',
      'entities = {}            # (norm name, postcode) -> entity id',
      'sources = defaultdict(list)',
      'for i, (name, pc) in enumerate(RAW):',
      '    key = (norm(name), pc)',
      '    eid = entities.setdefault(key, f"S{len(entities) + 1}")',
      '    sources[eid].append(i)',
      'print(entities)          # Uji Leaf Co. and UJI LEAF LTD share one id',
      '',
      '# TODO: map FACTS to entity ids, build the graph, then affected(), pagerank(), links'
    ].join('\n'),
    done: [
      'The two Uji Leaf records with the same postcode share one entity id, and the third (another postcode) does not.',
      '<code>affected("S1")</code> returns Aozora Cafe with the three evidence triples it used.',
      'PageRank scores add up to 1 (within 1e-9) and the top three are printed.',
      'Loading a fact with an unknown name stops with a message that names the fact.',
      'The link suggestion lists MatchaBar–YuzuGummy, which share the customer Aozora Cafe.'
    ],
    stretch: [
      'Store edges with properties (for example grams per product) and filter the impact walk on them.',
      'Add an inference rule: every product with a usedIn path from Matcha is a member of the class “contains matcha”.',
      'Hide one orderedBy edge, rerun the link suggestion, and report whether it comes back in the top two.'
    ]
  }
};
