import { useMemo, useState } from 'react';

const dsaTopics = [
  {
    id: 'lru-lfu-cache',
    number: '01',
    title: 'LRU and LFU Cache',
    difficulty: 'Medium/Hard',
    summary: 'Design bounded caches with O(1) get and put operations.',
    approach: 'LRU combines a HashMap with a doubly linked list: the map locates nodes in O(1), and the list moves recently used entries to the front. LFU adds a frequency map and ordered frequency buckets; eviction removes the first node in the minimum-frequency bucket.',
    complexity: 'LRU: O(1) time and O(capacity) space. LFU: O(1) average time and O(n) space.',
    keyPoints: [
      'Separate lookup, recency, and frequency responsibilities.',
      'Use sentinels to avoid null and edge-case handling.',
      'LFU ties must be broken by least recently used order.',
      'A put of an existing key updates value and usage.',
    ],
    code: `class LRUCache {
  Map<Integer, Node> map = new HashMap<>();
  Node head = new Node(), tail = new Node();
  int capacity;

  int get(int key) {
    Node node = map.get(key);
    if (node == null) return -1;
    moveToFront(node);
    return node.value;
  }

  void put(int key, int value) {
    Node node = map.get(key);
    if (node != null) {
      node.value = value;
      moveToFront(node);
    } else {
      if (map.size() == capacity) {
        map.remove(tail.previous.key);
        remove(tail.previous);
      }
      Node created = new Node(key, value);
      map.put(key, created);
      addFront(created);
    }
  }
}`,
  },
  {
    id: 'median-stream',
    number: '02',
    title: 'Median from a Data Stream',
    difficulty: 'Hard',
    summary: 'Return the median after every number is inserted.',
    approach: 'Keep a max heap for the lower half and a min heap for the upper half. Rebalance after insertion so the lower heap is equal to or one element larger than the upper heap.',
    complexity: 'Insert: O(log n), find median: O(1), space: O(n)',
    keyPoints: [
      'Never merge the heaps.',
      'Two heaps represent an always-sorted partition.',
      'For odd size, the lower heap contains the median.',
      'Rebalancing is the central invariant.',
    ],
    code: `PriorityQueue<Integer> low = new PriorityQueue<>(Collections.reverseOrder());
PriorityQueue<Integer> high = new PriorityQueue<>();

void addNum(int number) {
  low.offer(number);
  high.offer(low.poll());
  if (low.size() < high.size()) low.offer(high.poll());
}

double findMedian() {
  return low.size() == high.size()
      ? (low.peek() + high.peek()) / 2.0
      : low.peek();
}`,
  },
  {
    id: 'word-ladder',
    number: '03',
    title: 'Word Ladder',
    difficulty: 'Hard',
    summary: 'Find the shortest sequence of valid one-letter transformations.',
    approach: 'Model each word as a graph node. BFS from the begin word, replacing each character with every letter, and only visit words in the dictionary. BFS guarantees the shortest edge count.',
    complexity: 'O(L × 26 × N) expected, O(N × L) space',
    keyPoints: [
      'Remove a word immediately after discovery.',
      'Return the level plus one for the first hit.',
      'Bidirectional BFS can reduce branching.',
      'Wildcard buckets are also a valid preprocessing strategy.',
    ],
    code: `Queue<String> queue = new ArrayDeque<>();
queue.offer(beginWord);
Set<String> seen = new HashSet<>(wordList);
seen.add(beginWord);
int distance = 1;

while (!queue.isEmpty()) {
  int level = queue.size();
  while (level-- > 0) {
    String word = queue.poll();
    if (word.equals(endWord)) return distance;
    char[] chars = word.toCharArray();
    for (int i = 0; i < chars.length; i++) {
      char original = chars[i];
      for (char c = 'a'; c <= 'z'; c++) {
        chars[i] = c;
        String next = new String(chars);
        if (seen.remove(next)) queue.offer(next);
      }
      chars[i] = original;
    }
  }
  distance++;
}`,
  },
  {
    id: 'merge-k-lists',
    number: '04',
    title: 'Merge K Sorted Lists',
    difficulty: 'Hard',
    summary: 'Merge several already-sorted linked lists into one sorted list.',
    approach: 'Put the first node from every list into a min heap keyed by value. Repeatedly pop the minimum and push that node’s next neighbor.',
    complexity: 'O(N log k) time, O(k) heap space',
    keyPoints: [
      'Divide-and-conquer merging is an alternative.',
      'A dummy node simplifies output construction.',
      'Heap size equals the number of active lists.',
      'N is the total number of nodes.',
    ],
    code: `PriorityQueue<ListNode> heap =
    new PriorityQueue<>((a, b) -> a.val - b.val);
for (ListNode list : lists) if (list != null) heap.offer(list);

ListNode dummy = new ListNode(0), tail = dummy;
while (!heap.isEmpty()) {
  ListNode node = heap.poll();
  tail.next = node;
  tail = tail.next;
  if (node.next != null) heap.offer(node.next);
}`,
  },
  {
    id: 'directed-cycle',
    number: '05',
    title: 'Detect a Cycle in a Directed Graph',
    difficulty: 'Medium',
    summary: 'Determine whether any directed edge creates a cycle.',
    approach: 'Run DFS with three states: unvisited, visiting, and visited. A back edge to a visiting node proves a cycle. Kahn’s algorithm is a useful iterative alternative; leftover nodes indicate a cycle.',
    complexity: 'O(V + E) time and O(V) space',
    keyPoints: [
      'A grey node means recursion is active.',
      'A back edge to grey is enough for directed-cycle detection.',
      'Cross edges do not necessarily indicate cycles.',
      'Kahn’s algorithm also detects whether a topological order exists.',
    ],
    code: `boolean dfs(int node) {
  if (state[node] == 1) return true;
  if (state[node] == 2) return false;
  state[node] = 1;
  for (int next : graph[node]) {
    if (dfs(next)) return true;
  }
  state[node] = 2;
  return false;
}`,
  },
  {
    id: 'maximum-subarray',
    number: '06',
    title: 'Maximum Subarray — Kadane and Variations',
    difficulty: 'Easy/Medium',
    summary: 'Find the maximum sum of a contiguous subarray.',
    approach: 'Kadane tracks the best sum ending at the current index. Reset it to the current value when the previous running sum is negative. Circular and at-most-K variations need additional DP or decomposition.',
    complexity: 'Standard: O(n) time and O(1) space',
    keyPoints: [
      'A negative prefix can never improve a future subarray.',
      'Restore the start index for returning a subarray.',
      'For circular arrays, compare normal Kadane with total minus minimum subarray.',
      'Maximum product uses separate positive and negative running values.',
    ],
    code: `int current = nums[0], best = nums[0];
for (int i = 1; i < nums.length; i++) {
  current = Math.max(nums[i], current + nums[i]);
  best = Math.max(best, current);
}
return best;`,
  },
  {
    id: 'kth-largest-stream',
    number: '07',
    title: 'Kth Largest Element in a Stream',
    difficulty: 'Easy',
    summary: 'Maintain the kth largest value while numbers are added.',
    approach: 'Maintain a min heap of exactly k largest values. The heap root is the kth largest. When a new value arrives, add it and discard the heap minimum if the heap exceeds k.',
    complexity: 'Initialization O(n log k), add O(log k), space O(k)',
    keyPoints: [
      'Heap size represents only k candidates.',
      'The heap root is the answer.',
      'Do not sort the complete stream.',
      'Duplicate values count as separate elements.',
    ],
    code: `PriorityQueue<Integer> heap = new PriorityQueue<>();

int add(int value) {
  heap.offer(value);
  if (heap.size() > k) heap.poll();
  return heap.peek();
}`,
  },
  {
    id: 'task-scheduler',
    number: '08',
    title: 'Task Scheduler',
    difficulty: 'Medium',
    summary: 'Schedule repeated tasks with a cooling interval.',
    approach: 'Use a max heap of remaining task counts and a cooldown queue of (remaining count, next available time). Every tick, execute the hottest available task and defer it until its cooldown expires.',
    complexity: 'O(T log 26) time, O(26) space',
    keyPoints: [
      'Maximum frequency alone gives a useful lower bound.',
      'Heap scheduling minimizes idle slots.',
      'The greedy formula is (maxFrequency - 1) × (n + 1) + finalTaskCount.',
      'Cooling intervals are measured between starts.',
    ],
    code: `PriorityQueue<Integer> heap = new PriorityQueue<>(Collections.reverseOrder());
int idle = 0;
int time = 0;
while (!heap.isEmpty()) {
  while (!heap.isEmpty() && heap.peek() == 0) heap.poll();
  // Schedule the highest remaining task when available,
  // and push it back after n+1 time units.
}`,
  },
  {
    id: 'two-sum-k-sum',
    number: '09',
    title: 'Two Sum Variations and K-Sum',
    difficulty: 'Easy/Medium',
    summary: 'Find indices or value combinations that meet a target.',
    approach: 'Use a HashMap for unsorted Two Sum. Sort and move two pointers for pair sums. Generalize K-Sum with recursive fixed-prefix selection and pruning; stop duplicates on each level.',
    complexity: 'Two Sum O(n) average; sorted pair O(n); K-Sum O(n^(k-1))',
    keyPoints: [
      'Specify whether values or indices are required.',
      'With a sorted array, pointer movement is deterministic.',
      'Pruning with sorted bounds avoids impossible branches.',
      'Deduplicate combinations only after sorting.',
    ],
    code: `int[] twoSum(int[] nums, int target) {
  Map<Integer, Integer> seen = new HashMap<>();
  for (int i = 0; i < nums.length; i++) {
    Integer j = seen.get(target - nums[i]);
    if (j != null) return new int[] {j, i};
    seen.put(nums[i], i);
  }
  return new int[] {-1, -1};
}`,
  },
  {
    id: 'binary-search-answer',
    number: '10',
    title: 'Binary Search on the Answer',
    difficulty: 'Medium',
    summary: 'Find the minimum or maximum feasible capacity, days, or weight.',
    approach: 'Transform the question into: “Is answer x feasible?” If feasibility is monotonic, binary-search the minimum or maximum x. Build the feasibility check for the current candidate.',
    complexity: 'O(log(range) × feasibilityCost) time',
    keyPoints: [
      'Define valid lower and upper bounds.',
      'Feasible answers must form a monotonic range.',
      'The predicate must be independent for each candidate.',
      'Use overflow-safe mid: low + (high - low) / 2.',
    ],
    code: `int left = minimumAnswer, right = maximumAnswer;
while (left < right) {
  int mid = left + (right - left) / 2;
  if (feasible(mid)) right = mid;
  else left = mid + 1;
}
return left;`,
  },
  {
    id: 'lis',
    number: '11',
    title: 'Longest Increasing Subsequence',
    difficulty: 'Medium',
    summary: 'Find the longest strictly increasing subsequence.',
    approach: 'A 1-D DP computes the longest chain ending at each index in O(n²). Patience sorting uses tails[i] to represent the smallest tail of an increasing subsequence of length i + 1.',
    complexity: 'DP: O(n²) time. Patience sorting: O(n log n), O(n) space',
    keyPoints: [
      'Strictly increasing means replace only equal-or-larger tails.',
      'Tails is not the LIS itself.',
      'Lower bound bisect is the core O(n log n) operation.',
      'DP directly yields predecessor reconstruction.',
    ],
    code: `List<Integer> tails = new ArrayList<>();
for (int value : nums) {
  int low = 0, high = tails.size();
  while (low < high) {
    int mid = low + (high - low) / 2;
    if (tails.get(mid) < value) low = mid + 1;
    else high = mid;
  }
  if (low == tails.size()) tails.add(value);
  else tails.set(low, value);
}`,
  },
  {
    id: 'copy-random-list',
    number: '12',
    title: 'Copy a Linked List with Random Pointers',
    difficulty: 'Medium',
    summary: 'Deep-copy a linked list with next and random references.',
    approach: 'Use an original-to-copy HashMap: two passes create or reuse copies for next and random pointers. The interleaving-node method avoids extra hash-map space.',
    complexity: 'Map: O(n) time and O(n) space. Interleaving: O(n) time and O(1) extra space',
    keyPoints: [
      'Deep copy means no references to original nodes.',
      'Random pointers may reference nodes ahead or behind.',
      'The map handles arbitrary graph-like pointer order.',
      'Restore the original list after the interleaving method.',
    ],
    code: `Map<Node, Node> copies = new HashMap<>();
Node current = head;
while (current != null) {
  copies.put(current, new Node(current.val));
  current = current.next;
}
current = head;
while (current != null) {
  copies.get(current).next = copies.get(current.next);
  copies.get(current).random = copies.get(current.random);
  current = current.next;
}`,
  },
  {
    id: 'serialize-tree',
    number: '13',
    title: 'Serialize and Deserialize a Binary Tree',
    difficulty: 'Hard',
    summary: 'Encode a tree into a string and reconstruct it exactly.',
    approach: 'Preorder traversal with explicit null markers provides enough information to rebuild the tree recursively. BFS level-order serialization is another stable format.',
    complexity: 'O(n) time and O(n) serialized size',
    keyPoints: [
      'Null markers are mandatory.',
      'Choose a delimiter that cannot occur in values.',
      'Preorder makes parsing naturally recursive.',
      'Validate malformed input at a system boundary.',
    ],
    code: `void serialize(TreeNode node, StringBuilder out) {
  if (node == null) { out.append("#,"); return; }
  out.append(node.val).append(',');
  serialize(node.left, out);
  serialize(node.right, out);
}

TreeNode deserialize(Queue<String> nodes) {
  String value = nodes.poll();
  if ("#".equals(value)) return null;
  TreeNode node = new TreeNode(Integer.parseInt(value));
  node.left = deserialize(nodes);
  node.right = deserialize(nodes);
  return node;
}`,
  },
  {
    id: 'trapping-rain-water',
    number: '14',
    title: 'Trapping Rain Water',
    difficulty: 'Hard',
    summary: 'Compute how much water a histogram of heights retains.',
    approach: 'Two pointers track the maximum height seen from left and right. Process the shorter boundary side; the distance between that boundary and the current height contributes water.',
    complexity: 'O(n) time and O(1) space',
    keyPoints: [
      'Water at i depends on min(leftMax, rightMax) minus height[i].',
      'The shorter boundary is always safe to process.',
      'A monotonic stack is an alternative prefix-suffix method.',
      'Negative heights are invalid input.',
    ],
    code: `int left = 0, right = heights.length - 1;
int leftMax = 0, rightMax = 0, water = 0;
while (left < right) {
  if (heights[left] <= heights[right]) {
    leftMax = Math.max(leftMax, heights[left]);
    water += leftMax - heights[left++];
  } else {
    rightMax = Math.max(rightMax, heights[right]);
    water += rightMax - heights[right--];
  }
}`,
  },
  {
    id: 'top-k-frequent',
    number: '15',
    title: 'Top K Frequent Elements',
    difficulty: 'Medium',
    summary: 'Return the k values with the greatest frequencies.',
    approach: 'Count frequencies with a HashMap, then use a min heap of size k keyed by frequency. Bucket sort can achieve O(n) time by grouping values by frequency.',
    complexity: 'Heap: O(n log k), bucket sort: O(n)',
    keyPoints: [
      'Heap size stays at k.',
      'Frequency is the heap priority, not the value.',
      'Bucket sort is useful when n is also the maximum frequency.',
      'Tie-breaking only matters if the problem specifies an order.',
    ],
    code: `Map<Integer, Integer> counts = new HashMap<>();
for (int value : nums) counts.merge(value, 1, Integer::sum);

PriorityQueue<Integer> heap =
    new PriorityQueue<>((a, b) -> counts.get(a) - counts.get(b));
for (int value : counts.keySet()) {
  heap.offer(value);
  if (heap.size() > k) heap.poll();
}`,
  },
  {
    id: 'word-break',
    number: '16',
    title: 'Word Break',
    difficulty: 'Medium',
    summary: 'Determine whether a string can be segmented by dictionary words.',
    approach: 'DP reachable[i] means the prefix of length i is segmentable. For each reachable prefix, try every dictionary match or a trie edge. A trie is useful for many dictionary words and repeated prefixes.',
    complexity: 'HashSet: O(n × d × average word length), trie: O(n × maxWordLength)',
    keyPoints: [
      'Store reachable end positions to avoid restarting the entire string.',
      'A word-break-II variant requires backtracking.',
      'Deduplicate shared completions with memoization.',
      'For large dictionaries, try a trie instead of repeated substring checks.',
    ],
    code: `boolean[] dp = new boolean[s.length() + 1];
dp[0] = true;
Set<String> words = new HashSet<>(dictionary);
for (int end = 1; end <= s.length(); end++) {
  for (int start = 0; start < end; start++) {
    if (dp[start] && words.contains(s.substring(start, end))) {
      dp[end] = true;
      break;
    }
  }
}
return dp[s.length()];`,
  },
];

const systemTopics = [
  {
    id: 'api-rate-limiter',
    number: '17',
    title: 'API Rate Limiter',
    summary: 'Protect services from traffic bursts and abusive clients.',
    approach: 'Choose a rate-limit policy, identify the throttling key, and enforce it at an API gateway or shared service. Token bucket smooths bursts while fixed or sliding windows provide clear quota semantics.',
    components: 'Load balancer; API gateway; Redis counter or Lua script; configuration service; monitoring.',
    scaling: 'Partition Redis by account or region, use atomic increment and TTL operations, and replicate for availability.',
    keyPoints: ['Token bucket is the most common burst-tolerant policy.', 'Prefer atomic Redis operations over read-modify-write.', 'Communicate 429 and Retry-After headers.', 'Apply limits per tenant, user, IP, or route with precedence rules.'],
  },
  {
    id: 'seat-booking',
    number: '18',
    title: 'Seat Booking — BookMyShow',
    summary: 'Reserve seats atomically and expire holds safely.',
    approach: 'A seat inventory model stores AVAILABLE, HELD, and SOLD states. User selection creates a short-lived hold, payment confirms it, and a timeout job or queue converts an expired hold back to available.',
    components: 'Web and mobile clients; booking API; inventory service; relational database; payment gateway; event bus.',
    scaling: 'Shard by venue/show. Use optimistic version checks or row locks only for the small set of selected seats.',
    keyPoints: ['Never allow two confirmed payments for one seat.', 'Use a transaction outbox for booking events.', 'Keep holds idempotent and short-lived.', 'Use distributed locks or conditional writes for final confirmation.'],
  },
  {
    id: 'distributed-cache',
    number: '19',
    title: 'Distributed Cache',
    summary: 'Provide low-latency shared key/value reads and writes.',
    approach: 'Partition keys across cache nodes using consistent hashing or a managed cache cluster. Use TTL, write-through, write-back, or cache-aside and define cache stampede protection.',
    components: 'Application clients; cache proxies or cluster; eviction engine; metadata service; monitoring.',
    scaling: 'Add replicas for read availability and shards for write and memory scale. Replicate or isolate hot keys.',
    keyPoints: ['Cache-aside is simple but requires stampede mitigation.', 'Use TTL jitter to avoid synchronized expiry.', 'Negative caching prevents repeated misses.', 'Define per-key and per-cluster capacity limits.'],
  },
  {
    id: 'realtime-leaderboard',
    number: '20',
    title: 'Real-time Leaderboard',
    summary: 'Rank users by score and return top-N or nearby ranks.',
    approach: 'Use a sorted set in Redis or an in-memory ordered structure. Updates execute atomically and reads query rank ranges. Batch heavier ranking work in an analytics pipeline.',
    components: 'Game or event clients; leaderboard service; Redis sorted set; stream processor; object store.',
    scaling: 'Shard leaderboards by game, region, or time window. Expire old weekly or daily boards.',
    keyPoints: ['Update only with validated and deduplicated events.', 'Separate top-N reads from full rank scans.', 'Use snapshots for exact historical leaderboards.', 'Define tie-breaking before deployment.'],
  },
  {
    id: 'payment-system',
    number: '21',
    title: 'Payment System',
    summary: 'Process charges safely with retries and reconciliation.',
    approach: 'Generate an idempotency key per payment intent. A state machine moves from CREATED to AUTHORIZED to CAPTURED or FAILED. Persist ledger entries and reconcile gateway events.',
    components: 'Payment API; idempotency store; ledger; fraud service; payment gateway; outbox and workers.',
    scaling: 'Partition ledgers by account or merchant and keep gateway calls asynchronous. Do not retry provider calls blindly.',
    keyPoints: ['The ledger is append-only and balanced by debit/credit entries.', 'Idempotency prevents duplicate charges.', 'Webhook signatures and event IDs are mandatory.', 'Reconciliation must detect missing or out-of-order provider events.'],
  },
  {
    id: 'flash-sale',
    number: '22',
    title: 'Flash Sale',
    summary: 'Handle extreme traffic without overselling inventory.',
    approach: 'Put CDN and queueing at the edge, validate sale eligibility, reserve inventory atomically, and process checkout asynchronously. Use a small inventory cache plus a transactional source of truth.',
    components: 'CDN; queue; rate limiter; sale service; inventory store; payment worker; notification service.',
    scaling: 'Pre-warm capacity and cache; partition inventory; degrade to waiting-room or virtual queue.',
    keyPoints: ['Reservation is not the same as final purchase.', 'Atomic decrement prevents overselling.', 'Queue depth and wait estimates need visibility.', 'Drop bots and abuse before the application tier.'],
  },
  {
    id: 'distributed-job-scheduler',
    number: '23',
    title: 'Distributed Job Scheduler',
    summary: 'Run durable jobs at the correct time and at least once.',
    approach: 'Persist job metadata, schedule due jobs, lease them to workers, and retry with backoff. Workers make side effects idempotent so duplicate execution is safe.',
    components: 'Scheduler API; durable job store; dispatcher; worker pool; lease manager; dead-letter queue.',
    scaling: 'Sharded partitions and multiple scheduler leaders with fencing. Add worker autoscaling.',
    keyPoints: ['At-least-once delivery requires idempotent workers.', 'A lease prevents silent stuck execution.', 'Cron jobs need missed-run policy.', 'Expose job status and dead-letter replay.'],
  },
  {
    id: 'news-feed',
    number: '24',
    title: 'News Feed',
    summary: 'Produce personalized, ordered posts for users.',
    approach: 'Choose fan-out-on-write for low-read latency or fan-out-on-read for high-fan-out accounts. Hybrid designs precompute normal feeds and merge celebrity or activity streams at read time.',
    components: 'Post service; feed service; cache; graph store; fanout workers; ranking pipeline.',
    scaling: 'Partition timelines by user and paginate with cursors. Cache recent feeds and hot posts.',
    keyPoints: ['Ranking differs from chronological delivery.', 'A celebrity can blow up push fan-out.', 'Mutations require invalidation or merge behavior.', 'Deduplicate and respect privacy at write and read time.'],
  },
  {
    id: 'food-delivery',
    number: '25',
    title: 'Food Delivery',
    summary: 'Coordinate restaurants, couriers, customers, and payment.',
    approach: 'Model an order state machine and location streams independently. Match couriers to orders using geospatial search and delivery constraints, then publish status events.',
    components: 'Customer and courier apps; order service; restaurant service; geo index; dispatch service; tracking.',
    scaling: 'Partition by city or geohash. Separate hot location data from durable order state.',
    keyPoints: ['Use saga steps for restaurant acceptance and courier assignment.', 'ETAs are probabilistic and improve with real data.', 'Location updates must be sampled and deduplicated.', 'Payment capture follows successful or cancelled states.'],
  },
  {
    id: 'notification-system',
    number: '26',
    title: 'Notification System',
    summary: 'Deliver push, SMS, email, and in-app notifications reliably.',
    approach: 'Acceptance API persists a notification request, selects templates and channels, and publishes provider jobs. Provider workers retry transient failures and process webhooks.',
    components: 'Notification API; preferences store; template service; queue; provider adapters; delivery log.',
    scaling: 'Partition by tenant or channel and apply provider quotas independently.',
    keyPoints: ['Respect opt-outs and quiet hours.', 'Deduplicate by notification and delivery IDs.', 'Retry only provider-confirmed transient errors.', 'Track delivered, bounced, and rejected states separately.'],
  },
  {
    id: 'url-shortener',
    number: '27',
    title: 'URL Shortener',
    summary: 'Map short keys to long URLs with redirects and analytics.',
    approach: 'Generate a collision-resistant key, persist the mapping, and redirect with 301 or 302 semantics. Read through a cache and stream click events to analytics.',
    components: 'Shortener API; key generation service; SQL or KV store; cache; event pipeline.',
    scaling: 'Preallocate keys or use base62 IDs. Partition mappings and cache hot aliases.',
    keyPoints: ['301 can be cached aggressively; 302 preserves click counting.', 'A 301 shortener should never delete or reuse keys casually.', 'Validate schemes and prevent unsafe redirect abuse.', 'Analytics must not block redirect latency.'],
  },
  {
    id: 'ride-hailing',
    number: '28',
    title: 'Ride Hailing',
    summary: 'Match riders with nearby available drivers and track trips.',
    approach: 'Ingest driver location updates into a geospatial index, then match by ETA, radius, and constraints. Ride state is durable and dispatch is an optimistic offer with expiry.',
    components: 'Rider and driver apps; location service; geo index; dispatch service; trip service; payment.',
    scaling: 'Partition by city/geohash and use a time-window index for location freshness.',
    keyPoints: ['Location data is high-volume, eventually consistent, and ephemeral.', 'A trip state machine prevents duplicate dispatch.', 'Surge pricing requires transparent policy and guardrails.', 'OTP or pickup verification prevents wrong-driver mismatch.'],
  },
  {
    id: 'chat-app',
    number: '29',
    title: 'Chat Application',
    summary: 'Deliver ordered real-time messages with history and presence.',
    approach: 'Store messages durably by conversation and stream events through a pub/sub or gateway. Clients maintain sequence cursors and reconnect with missed-message replay.',
    components: 'Chat API; WebSocket gateway; message store; event broker; push service; object store.',
    scaling: 'Partition conversations and replicas. Separate fanout traffic from the write path.',
    keyPoints: ['A message ID and sequence make duplicates and gaps observable.', 'Ordering is per conversation, not global.', 'Presence is best-effort and TTL-based.', 'Read receipts, typing, and encryption are separate policies.'],
  },
  {
    id: 'web-crawler',
    number: '30',
    title: 'Web Crawler',
    summary: 'Discover and fetch public web pages without overloading hosts.',
    approach: 'A frontier queues URLs by priority and host. Fetch workers obey robots.txt, deduplicate by normalized URL and content, and stream extracted links back to the frontier.',
    components: 'URL frontier; scheduler; DNS and fetch workers; dedup store; parser; blob/object store.',
    scaling: 'Partition frontier by host hash and enforce per-host rate limits. Add retries and politeness delays.',
    keyPoints: ['Never recurse unboundedly or ignore robots.txt.', 'Track URL and content fingerprints separately.', 'Content changes need crawl budget and freshness policies.', 'Store raw response metadata for reproducibility.'],
  },
  {
    id: 'ad-click-aggregation',
    number: '31',
    title: 'Ad Click Aggregation',
    summary: 'Count ad impressions and clicks accurately with late data.',
    approach: 'Deduplicate events using an event ID and aggregate with a stream processor using event-time windows. Persist micro-batches and reconcile with storage snapshots.',
    components: 'Click endpoint; Kafka or equivalent; stream processor; OLAP store; fraud service.',
    scaling: 'Partition by ad or campaign and scale stateful windows independently.',
    keyPoints: ['Exactly-once is usually exactly-once in a transaction boundary, not globally.', 'Separate raw events from billing aggregates.', 'Late events require allowed lateness and updates.', 'Fraud rules can remove or quarantine clicks.'],
  },
  {
    id: 'nearby-search',
    number: '32',
    title: 'Nearby Search',
    summary: 'Find places or drivers within a geographic radius.',
    approach: 'Index points using geohash, S2, or H3 cells. Query neighboring cells, calculate true distance, and rank by relevance, distance, or ETA.',
    components: 'Location ingestion; geospatial index; search service; ranking service; map tiles.',
    scaling: 'Partition by geospatial region and cache popular areas. Move stale points out at TTL.',
    keyPoints: ['Geohash edges require querying neighboring buckets.', 'Rank with real distance and availability, not cell membership.', 'Location updates use high-write-low-storage patterns.', 'Privacy rules determine whether exact locations can be retained.'],
  },
];

function JavaTopic({ topic }) {
  return (
    <>
      <h2>{topic.number}. {topic.title}</h2>
      <div className="master-meta">
        <span>{topic.difficulty}</span>
        <span>DSA</span>
      </div>
      <p className="master-summary">{topic.summary}</p>
      <h3>How it works</h3>
      <p>{topic.approach}</p>
      <h3>Key points</h3>
      <ul>{topic.keyPoints.map((point) => <li key={point}>{point}</li>)}</ul>
      <h3>Complexity</h3>
      <p>{topic.complexity}</p>
      {topic.code && (
        <>
          <h3>Java pattern</h3>
          <pre><code>{topic.code}</code></pre>
        </>
      )}
    </>
  );
}

function SystemTopic({ topic }) {
  return (
    <>
      <h2>{topic.number}. {topic.title}</h2>
      <div className="master-meta">
        <span>System Design</span>
        <span>Architecture</span>
      </div>
      <p className="master-summary">{topic.summary}</p>
      <h3>Recommended architecture</h3>
      <p>{topic.approach}</p>
      <h3>Core components</h3>
      <p>{topic.components}</p>
      <h3>Scaling and reliability</h3>
      <p>{topic.scaling}</p>
      <h3>Interview considerations</h3>
      <ul>{topic.keyPoints.map((point) => <li key={point}>{point}</li>)}</ul>
    </>
  );
}

export default function MasterInterviewCatalog({ category = 'DSA' }) {
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState(category === 'System Design' ? 'api-rate-limiter' : 'lru-lfu-cache');
  const [tracker, setTracker] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('master-interview-tracker') || '{}');
    } catch {
      return {};
    }
  });

  const topics = category === 'System Design' ? systemTopics : dsaTopics;
  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return topics;
    return topics.filter((topic) =>
      `${topic.title} ${topic.summary} ${topic.approach} ${topic.keyPoints?.join(' ') || ''}`
        .toLowerCase()
        .includes(normalized),
    );
  }, [query, topics]);

  const selected = filtered.find((topic) => topic.id === selectedId) || filtered[0];
  const trackerKey = `${category}:${selected?.id || ''}`;
  const confirmed = Boolean(tracker[trackerKey]);

  const toggleConfirmed = () => {
    setTracker((current) => {
      const next = { ...current };
      if (next[trackerKey]) delete next[trackerKey];
      else next[trackerKey] = new Date().toISOString();
      localStorage.setItem('master-interview-tracker', JSON.stringify(next));
      return next;
    });
  };

  return (
    <article className="concept-practice github-catalog">
      <header className="concept-heading">
        <p className="eyebrow">{category === 'System Design' ? 'SYSTEM DESIGN' : 'DATA STRUCTURES AND ALGORITHMS'}</p>
        <h1>{category === 'System Design' ? 'Top 16 System Design Topics' : 'Top 16 DSA Topics'}</h1>
        <p>Detailed explanations, interview strategies, complexity analysis, and Java patterns.</p>
      </header>

      <div className="catalog-layout master-layout">
        <aside className="question-browser">
          <input
            className="question-search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={`Search ${category} topics`}
          />
          <div className="question-browser-list master-browser-list">
            {filtered.map((topic) => (
              <button
                type="button"
                key={topic.id}
                className={selected?.id === topic.id ? 'question-browser-item active' : 'question-browser-item'}
                onClick={() => setSelectedId(topic.id)}
              >
                <span>{topic.number}</span>
                <strong>{topic.title}</strong>
              </button>
            ))}
          </div>
        </aside>

        {selected && (
          <section className="catalog-answer">
            <div className="panel-title">
              <span>{category}</span>
              <strong>Topic {selected.number}</strong>
            </div>
            <div className="catalog-answer-content master-answer">
              {category === 'System Design'
                ? <SystemTopic topic={selected} />
                : <JavaTopic topic={selected} />}
              <div className="practice-confirmation">
                <button
                  type="button"
                  className={confirmed ? 'confirm-practice confirmed' : 'confirm-practice'}
                  onClick={toggleConfirmed}
                >
                  {confirmed ? '✓ Practiced and confirmed' : '✓ I practiced this topic'}
                </button>
                <span>{confirmed ? 'Saved to your tracker' : 'Confirm after reviewing it yourself'}</span>
              </div>
            </div>
          </section>
        )}
      </div>
    </article>
  );
}
