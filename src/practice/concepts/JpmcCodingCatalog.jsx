import { useMemo, useState } from 'react';

const problems = [
  {
    id: 'two-sum',
    title: 'Two Sum',
    difficulty: 'Easy',
    topic: 'Array and Hash Map',
    prompt: 'Given an integer array nums and an integer target, return indices of the two numbers whose sum equals target. Assume exactly one valid answer exists.',
    approach: 'One pass with a HashMap. For each value, check whether target - value has already been seen. Store value to index.',
    complexity: 'Time: O(n), Space: O(n)',
    code: `class Solution {
  public int[] twoSum(int[] nums, int target) {
    Map<Integer, Integer> seen = new HashMap<>();

    for (int i = 0; i < nums.length; i++) {
      int complement = target - nums[i];
      if (seen.containsKey(complement)) {
        return new int[] { seen.get(complement), i };
      }
      seen.put(nums[i], i);
    }
    throw new IllegalArgumentException("No two-sum solution");
  }
}`,
  },
  {
    id: 'valid-parentheses',
    title: 'Valid Parentheses',
    difficulty: 'Easy',
    topic: 'Stack',
    prompt: 'Given a string containing only brackets, determine whether every opening bracket is closed by the same type in the correct order.',
    approach: 'Push opening brackets onto a stack. For a closing bracket, verify that the stack is not empty and the top matches.',
    complexity: 'Time: O(n), Space: O(n)',
    code: `class Solution {
  public boolean isValid(String s) {
    Deque<Character> stack = new ArrayDeque<>();
    Map<Character, Character> pairs = Map.of(')', '(', ']', '[', '}', '{');

    for (char ch : s.toCharArray()) {
      if (ch == '(' || ch == '[' || ch == '{') {
        stack.push(ch);
      } else if (stack.isEmpty() || stack.pop() != pairs.get(ch)) {
        return false;
      }
    }
    return stack.isEmpty();
  }
}`,
  },
  {
    id: 'merge-sorted',
    title: 'Merge Two Sorted Lists',
    difficulty: 'Easy',
    topic: 'Linked List',
    prompt: 'Merge two sorted singly linked lists into one sorted list.',
    approach: 'Use a dummy head and move the node with the smaller value. Append the remaining list after comparison finishes.',
    complexity: 'Time: O(n + m), Space: O(1)',
    code: `class Solution {
  public ListNode mergeTwoLists(ListNode first, ListNode second) {
    ListNode dummy = new ListNode(0);
    ListNode tail = dummy;

    while (first != null && second != null) {
      if (first.val <= second.val) {
        tail.next = first;
        first = first.next;
      } else {
        tail.next = second;
        second = second.next;
      }
      tail = tail.next;
    }
    tail.next = first != null ? first : second;
    return dummy.next;
  }
}`,
  },
  {
    id: 'lru-cache',
    title: 'Design an LRU Cache',
    difficulty: 'Medium',
    topic: 'Design and Hash Map',
    prompt: 'Implement get and put operations. get and put must execute in O(1), and put should evict the least recently used key when capacity is reached.',
    approach: 'Combine a HashMap with a doubly linked list. The head is most recently used and the tail is least recently used.',
    complexity: 'Time: O(1) per operation, Space: O(capacity)',
    code: `class LRUCache {
  private final int capacity;
  private final Map<Integer, Node> map = new HashMap<>();
  private final Node head = new Node();
  private final Node tail = new Node();

  public LRUCache(int capacity) {
    this.capacity = capacity;
    head.next = tail;
    tail.previous = head;
  }

  public int get(int key) {
    Node node = map.get(key);
    if (node == null) return -1;
    moveToFront(node);
    return node.value;
  }

  public void put(int key, int value) {
    Node node = map.get(key);
    if (node != null) {
      node.value = value;
      moveToFront(node);
      return;
    }
    Node created = new Node(key, value);
    map.put(key, created);
    addFront(created);
    if (map.size() > capacity) {
      Node removed = tail.previous;
      remove(removed);
      map.remove(removed.key);
    }
  }
}`,
  },
  {
    id: 'group-anagrams',
    title: 'Group Anagrams',
    difficulty: 'Medium',
    topic: 'String and Hash Map',
    prompt: 'Group strings that contain the same letters in the same quantities.',
    approach: 'Sort each string and use the sorted value as a HashMap key. All anagrams share that key.',
    complexity: 'Time: O(n*k log k), Space: O(n*k)',
    code: `class Solution {
  public List<List<String>> groupAnagrams(String[] strs) {
    Map<String, List<String>> groups = new HashMap<>();

    for (String value : strs) {
      char[] letters = value.toCharArray();
      Arrays.sort(letters);
      String key = new String(letters);
      groups.computeIfAbsent(key, ignored -> new ArrayList<>()).add(value);
    }
    return new ArrayList<>(groups.values());
  }
}`,
  },
  {
    id: 'binary-search',
    title: 'Binary Search',
    difficulty: 'Easy',
    topic: 'Binary Search',
    prompt: 'Search a sorted array and return the index of target, or -1 if target is absent.',
    approach: 'Keep a left and right boundary. Compare the middle value and discard the half that cannot contain target.',
    complexity: 'Time: O(log n), Space: O(1)',
    code: `class Solution {
  public int search(int[] nums, int target) {
    int left = 0;
    int right = nums.length - 1;

    while (left <= right) {
      int middle = left + (right - left) / 2;
      if (nums[middle] == target) return middle;
      if (nums[middle] < target) left = middle + 1;
      else right = middle - 1;
    }
    return -1;
  }
}`,
  },
  {
    id: 'longest-substring',
    title: 'Longest Substring Without Repeating Characters',
    difficulty: 'Medium',
    topic: 'Sliding Window',
    prompt: 'Return the length of the longest substring that contains no repeated characters.',
    approach: 'Slide a window with a HashMap of the latest character index. Move left past the previous occurrence.',
    complexity: 'Time: O(n), Space: O(min(n, alphabet))',
    code: `class Solution {
  public int lengthOfLongestSubstring(String s) {
    Map<Character, Integer> latest = new HashMap<>();
    int left = 0;
    int longest = 0;

    for (int right = 0; right < s.length(); right++) {
      char ch = s.charAt(right);
      if (latest.containsKey(ch)) {
        left = Math.max(left, latest.get(ch) + 1);
      }
      latest.put(ch, right);
      longest = Math.max(longest, right - left + 1);
    }
    return longest;
  }
}`,
  },
  {
    id: 'climbing-stairs',
    title: 'Climbing Stairs',
    difficulty: 'Easy',
    topic: 'Dynamic Programming',
    prompt: 'You can climb one or two steps. Return the number of distinct ways to reach the top.',
    approach: 'Use Fibonacci-style dynamic programming. ways[i] equals ways[i-1] plus ways[i-2].',
    complexity: 'Time: O(n), Space: O(1)',
    code: `class Solution {
  public int climbStairs(int n) {
    if (n <= 2) return n;
    int previousTwo = 1;
    int previousOne = 2;

    for (int i = 3; i <= n; i++) {
      int current = previousOne + previousTwo;
      previousTwo = previousOne;
      previousOne = current;
    }
    return previousOne;
  }
}`,
  },
  {
    id: 'level-order',
    title: 'Binary Tree Level Order Traversal',
    difficulty: 'Medium',
    topic: 'Tree and BFS',
    prompt: 'Return the values of a binary tree grouped by level.',
    approach: 'Use a queue starting with the root. Process exactly the nodes in the current queue size, collecting the next level.',
    complexity: 'Time: O(n), Space: O(n)',
    code: `class Solution {
  public List<List<Integer>> levelOrder(TreeNode root) {
    List<List<Integer>> result = new ArrayList<>();
    if (root == null) return result;

    Queue<TreeNode> queue = new ArrayDeque<>();
    queue.offer(root);
    while (!queue.isEmpty()) {
      int size = queue.size();
      List<Integer> level = new ArrayList<>();
      for (int i = 0; i < size; i++) {
        TreeNode node = queue.poll();
        level.add(node.val);
        if (node.left != null) queue.offer(node.left);
        if (node.right != null) queue.offer(node.right);
      }
      result.add(level);
    }
    return result;
  }
}`,
  },
  {
    id: 'product-except-self',
    title: 'Product of Array Except Self',
    difficulty: 'Medium',
    topic: 'Prefix and Suffix',
    prompt: 'Return an array where output[i] is the product of every element except nums[i]. Do not use division.',
    approach: 'Build left-prefix products into the result, then multiply each position by a running right product.',
    complexity: 'Time: O(n), Space: O(1) excluding output',
    code: `class Solution {
  public int[] productExceptSelf(int[] nums) {
    int[] result = new int[nums.length];
    result[0] = 1;

    for (int i = 1; i < nums.length; i++) {
      result[i] = result[i - 1] * nums[i - 1];
    }
    int right = 1;
    for (int i = nums.length - 1; i >= 0; i--) {
      result[i] *= right;
      right *= nums[i];
    }
    return result;
  }
}`,
  },
];

export default function JpmcCodingCatalog() {
  const [selectedId, setSelectedId] = useState(problems[0].id);
  const [query, setQuery] = useState('');
  const [difficulty, setDifficulty] = useState('All');
  const [showAnswer, setShowAnswer] = useState(false);
  const [tracker, setTracker] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('interview-practice-tracker') || '{}');
    } catch {
      return {};
    }
  });

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return problems.filter((problem) =>
      (difficulty === 'All' || problem.difficulty === difficulty)
      && (!normalized || `${problem.title} ${problem.topic} ${problem.prompt}`.toLowerCase().includes(normalized)),
    );
  }, [query, difficulty]);

  const selected =
    filtered.find((problem) => problem.id === selectedId) || filtered[0];
  const trackerKey = `jpmc-coding:${selected?.id || ''}`;
  const isConfirmed = Boolean(tracker[trackerKey]);

  const toggleConfirmed = () => {
    setTracker((current) => {
      const next = { ...current };
      if (next[trackerKey]) delete next[trackerKey];
      else next[trackerKey] = new Date().toISOString();
      localStorage.setItem('interview-practice-tracker', JSON.stringify(next));
      return next;
    });
  };

  return (
    <article className="concept-practice github-catalog">
      <header className="concept-heading">
        <p className="eyebrow">JPMC CODING ROUND</p>
        <h1>Coding and Problem Solving</h1>
        <p>Practice the problem yourself, then review the Java solution and complexity.</p>
      </header>

      <div className="coding-filter-bar">
        {['All', 'Easy', 'Medium', 'Hard'].map((level) => (
          <button
            type="button"
            key={level}
            className={difficulty === level ? 'active' : ''}
            onClick={() => setDifficulty(level)}
          >
            {level}
          </button>
        ))}
      </div>

      <div className="system-design-layout coding-layout">
        <aside className="system-topic-browser coding-browser">
          <input
            className="question-search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search coding questions"
          />
          <div className="system-topic-list">
            {filtered.map((problem) => (
              <button
                type="button"
                key={problem.id}
                className={selected?.id === problem.id ? 'system-topic active' : 'system-topic'}
                onClick={() => {
                  setSelectedId(problem.id);
                  setShowAnswer(false);
                }}
              >
                <span>{problem.difficulty}</span>
                <strong>{problem.title}</strong>
                <em>{problem.topic}</em>
              </button>
            ))}
          </div>
        </aside>

        {selected && (
          <section className="catalog-answer coding-answer">
            <div className="panel-title">
              <span>{selected.topic}</span>
              <strong>{selected.difficulty}</strong>
            </div>
            <div className="catalog-answer-content system-answer">
              <h2>{selected.title}</h2>
              <div className="coding-prompt">
                <h3>Problem</h3>
                <p>{selected.prompt}</p>
                <div className="coding-actions">
                  <button type="button" onClick={() => setShowAnswer((value) => !value)}>
                    {showAnswer ? 'Hide answer' : 'Reveal hint and solution'}
                  </button>
                  <button
                    type="button"
                    className={isConfirmed ? 'confirmed' : ''}
                    onClick={toggleConfirmed}
                  >
                    {isConfirmed ? '✓ Practiced and confirmed' : '✓ I practiced this problem'}
                  </button>
                </div>
              </div>

              {showAnswer && (
                <div className="coding-solution">
                  <h3>Approach</h3>
                  <p>{selected.approach}</p>
                  <h3>Complexity</h3>
                  <p>{selected.complexity}</p>
                  <h3>Java solution</h3>
                  <pre><code>{selected.code}</code></pre>
                </div>
              )}
            </div>
          </section>
        )}
      </div>
    </article>
  );
}
