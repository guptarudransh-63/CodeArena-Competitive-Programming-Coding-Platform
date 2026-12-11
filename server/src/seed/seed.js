import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import Problem from '../models/Problem.js';
import TestCase from '../models/TestCase.js';
import Submission from '../models/Submission.js';
import Contest from '../models/Contest.js';
import Announcement from '../models/Announcement.js';
import { VERDICTS } from '../config/constants.js';

dotenv.config();

const SEED_PROBLEMS = [
  {
    problemNumber: 1,
    title: 'Two Sum',
    slug: 'two-sum',
    difficulty: 'Easy',
    tags: ['Arrays', 'Hashing'],
    description: `Given an array of integers \`nums\` and an integer \`target\`, return the **indices** of the two numbers such that they add up to \`target\`.

You may assume that each input would have **exactly one solution**, and you may not use the same element twice.

You can return the answer in any order. For standard I/O format, print the two indices separated by a space.`,
    inputFormat: `The first line contains an integer \`n\` representing the length of the array.
The second line contains \`n\` space-separated integers representing \`nums\`.
The third line contains an integer representing \`target\`.`,
    outputFormat: `Print two space-separated 0-based indices corresponding to the solution.`,
    constraints: `2 <= nums.length <= 10^4
-10^9 <= nums[i] <= 10^9
-10^9 <= target <= 10^9
Only one valid answer exists.`,
    timeLimit: 2.0,
    memoryLimit: 256,
    sampleTestCases: [
      {
        input: `4\n2 7 11 15\n9`,
        output: `0 1`,
        explanation: `Because nums[0] + nums[1] == 9, we return 0 1.`
      },
      {
        input: `3\n3 2 4\n6`,
        output: `1 2`,
        explanation: `Because nums[1] + nums[2] == 6, we return 1 2.`
      }
    ],
    hiddenTestCases: [
      {
        input: `2\n3 3\n6`,
        output: `0 1`
      },
      {
        input: `5\n-3 4 3 90 2\n0`,
        output: `0 2`
      },
      {
        input: `6\n1 5 8 12 17 25\n25`,
        output: `2 4`
      }
    ],
    starterCode: {
      cpp: `#include <iostream>
#include <vector>
#include <unordered_map>
using namespace std;

int main() {
    ios_base::sync_with_stdio(false);
    cin.tie(NULL);

    int n;
    if (!(cin >> n)) return 0;
    vector<int> nums(n);
    for (int i = 0; i < n; i++) cin >> nums[i];
    int target;
    cin >> target;

    unordered_map<int, int> mp;
    for (int i = 0; i < n; i++) {
        int complement = target - nums[i];
        if (mp.count(complement)) {
            cout << mp[complement] << " " << i << "\\n";
            return 0;
        }
        mp[nums[i]] = i;
    }
    return 0;
}`,
      python: `import sys

def solve():
    input_data = sys.stdin.read().split()
    if not input_data:
        return
    n = int(input_data[0])
    nums = [int(x) for x in input_data[1:n+1]]
    target = int(input_data[n+1])

    seen = {}
    for i, num in enumerate(nums):
        diff = target - num
        if diff in seen:
            print(f"{seen[diff]} {i}")
            return
        seen[num] = i

if __name__ == '__main__':
    solve()`,
      java: `import java.util.Scanner;
import java.util.HashMap;

public class Solution {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        if (!scanner.hasNextInt()) return;
        int n = scanner.nextInt();
        int[] nums = new int[n];
        for (int i = 0; i < n; i++) nums[i] = scanner.nextInt();
        int target = scanner.nextInt();

        HashMap<Integer, Integer> map = new HashMap<>();
        for (int i = 0; i < n; i++) {
            int complement = target - nums[i];
            if (map.containsKey(complement)) {
                System.out.println(map.get(complement) + " " + i);
                return;
            }
            map.put(nums[i], i);
        }
    }
}`,
      javascript: `const fs = require('fs');

function solve() {
    const input = fs.readFileSync(0, 'utf-8').trim().split(/\\s+/);
    if (!input || input.length < 2) return;
    const n = parseInt(input[0], 10);
    const nums = [];
    for (let i = 1; i <= n; i++) nums.push(parseInt(input[i], 10));
    const target = parseInt(input[n + 1], 10);

    const map = new Map();
    for (let i = 0; i < n; i++) {
        const diff = target - nums[i];
        if (map.has(diff)) {
            console.log(map.get(diff) + ' ' + i);
            return;
        }
        map.set(nums[i], i);
    }
}

solve();`
    },
    editorial: `### Method 1: Hash Map (One Pass)

We can iterate through the array and check whether the complement \`target - nums[i]\` exists in a hash map.
If it exists, we return the index stored in the map and the current index.
Otherwise, we add \`nums[i]\` and its index to the map.

- **Time Complexity:** $O(N)$
- **Space Complexity:** $O(N)$`
  },
  {
    problemNumber: 2,
    title: 'Valid Parentheses',
    slug: 'valid-parentheses',
    difficulty: 'Easy',
    tags: ['Stacks and Queues', 'Strings'],
    description: `Given a string \`s\` containing just the characters \`'('\`, \`')'\`, \`'{'\`, \`'}'\`, \`'['\` and \`']'\`, determine if the input string is valid.

An input string is valid if:
1. Open brackets must be closed by the same type of brackets.
2. Open brackets must be closed in the correct order.
3. Every close bracket has a corresponding open bracket of the same type.

Print \`true\` if valid, or \`false\` if invalid.`,
    inputFormat: `A single line containing the string \`s\`.`,
    outputFormat: `Print \`true\` if the string is valid, otherwise print \`false\`.`,
    constraints: `1 <= s.length <= 10^4
\`s\` consists of parentheses only \`'()[]{}'\`.`,
    timeLimit: 1.0,
    memoryLimit: 256,
    sampleTestCases: [
      {
        input: `()`,
        output: `true`,
        explanation: `The open bracket '(' is closed by ')'.`
      },
      {
        input: `()[]{}`,
        output: `true`,
        explanation: `All bracket pairs close properly.`
      },
      {
        input: `(]`,
        output: `false`,
        explanation: `'(' cannot be closed by ']'.`
      }
    ],
    hiddenTestCases: [
      {
        input: `([)]`,
        output: `false`
      },
      {
        input: `{[]}`,
        output: `true`
      },
      {
        input: `(((`,
        output: `false`
      },
      {
        input: `]`,
        output: `false`
      }
    ],
    starterCode: {
      cpp: `#include <iostream>
#include <string>
#include <stack>
using namespace std;

int main() {
    string s;
    if (!(cin >> s)) {
        cout << "true\\n";
        return 0;
    }
    stack<char> st;
    for (char c : s) {
        if (c == '(' || c == '{' || c == '[') {
            st.push(c);
        } else {
            if (st.empty()) {
                cout << "false\\n";
                return 0;
            }
            char top = st.top();
            st.pop();
            if ((c == ')' && top != '(') ||
                (c == '}' && top != '{') ||
                (c == ']' && top != '[')) {
                cout << "false\\n";
                return 0;
            }
        }
    }
    cout << (st.empty() ? "true" : "false") << "\\n";
    return 0;
}`,
      python: `import sys

def isValid():
    line = sys.stdin.read().strip()
    stack = []
    pairs = {')': '(', '}': '{', ']': '['}

    for char in line:
        if char in pairs:
            if not stack or stack[-1] != pairs[char]:
                print("false")
                return
            stack.pop()
        else:
            stack.append(char)

    print("true" if not stack else "false")

if __name__ == '__main__':
    isValid()`,
      java: `import java.util.Scanner;
import java.util.Stack;

public class Solution {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (!sc.hasNext()) {
            System.out.println("true");
            return;
        }
        String s = sc.next();
        Stack<Character> stack = new Stack<>();

        for (char c : s.toCharArray()) {
            if (c == '(' || c == '{' || c == '[') {
                stack.push(c);
            } else {
                if (stack.isEmpty()) {
                    System.out.println("false");
                    return;
                }
                char top = stack.pop();
                if ((c == ')' && top != '(') ||
                    (c == '}' && top != '{') ||
                    (c == ']' && top != '[')) {
                    System.out.println("false");
                    return;
                }
            }
        }
        System.out.println(stack.isEmpty() ? "true" : "false");
    }
}`,
      javascript: `const fs = require('fs');

function solve() {
    const s = fs.readFileSync(0, 'utf-8').trim();
    const stack = [];
    const map = { ')': '(', '}': '{', ']': '[' };

    for (let i = 0; i < s.length; i++) {
        const char = s[i];
        if (char in map) {
            if (stack.length === 0 || stack[stack.length - 1] !== map[char]) {
                console.log('false');
                return;
            }
            stack.pop();
        } else {
            stack.push(char);
        }
    }

    console.log(stack.length === 0 ? 'true' : 'false');
}

solve();`
    },
    editorial: `### Stack Approach

Use a LIFO stack to keep track of unclosed opening brackets. When a closing bracket is encountered, verify that the top of the stack matches the expected opening character.

- **Time Complexity:** $O(N)$
- **Space Complexity:** $O(N)$`
  },
  {
    problemNumber: 3,
    title: 'Maximum Subarray',
    slug: 'maximum-subarray',
    difficulty: 'Medium',
    tags: ['Arrays', 'Dynamic Programming', 'Greedy Algorithms'],
    description: `Given an integer array \`nums\`, find the subarray with the largest sum, and return its sum.

A **subarray** is a contiguous non-empty sequence of elements within an array.`,
    inputFormat: `The first line contains an integer \`n\` representing the length of the array.
The second line contains \`n\` space-separated integers.`,
    outputFormat: `Print the maximum subarray sum.`,
    constraints: `1 <= nums.length <= 10^5
-10^4 <= nums[i] <= 10^4`,
    timeLimit: 1.5,
    memoryLimit: 256,
    sampleTestCases: [
      {
        input: `9\n-2 1 -3 4 -1 2 1 -5 4`,
        output: `6`,
        explanation: `The subarray [4, -1, 2, 1] has the largest sum 6.`
      },
      {
        input: `1\n1`,
        output: `1`,
        explanation: `The single element has sum 1.`
      },
      {
        input: `5\n5 4 -1 7 8`,
        output: `23`,
        explanation: `The subarray [5, 4, -1, 7, 8] has the largest sum 23.`
      }
    ],
    hiddenTestCases: [
      {
        input: `3\n-3 -2 -1`,
        output: `-1`
      },
      {
        input: `4\n-1 -2 -3 -4`,
        output: `-1`
      },
      {
        input: `6\n10 -5 10 -5 10 -5`,
        output: `20`
      }
    ],
    starterCode: {
      cpp: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int main() {
    int n;
    if (!(cin >> n)) return 0;
    vector<long long> a(n);
    for (int i = 0; i < n; i++) cin >> a[i];

    long long currentSum = a[0];
    long long maxSum = a[0];

    for (int i = 1; i < n; i++) {
        currentSum = max(a[i], currentSum + a[i]);
        maxSum = max(maxSum, currentSum);
    }
    cout << maxSum << "\\n";
    return 0;
}`,
      python: `import sys

def solve():
    tokens = sys.stdin.read().split()
    if not tokens:
        return
    n = int(tokens[0])
    nums = [int(x) for x in tokens[1:n+1]]

    current_sum = nums[0]
    max_sum = nums[0]

    for x in nums[1:]:
        current_sum = max(x, current_sum + x)
        max_sum = max(max_sum, current_sum)

    print(max_sum)

if __name__ == '__main__':
    solve()`,
      java: `import java.util.Scanner;

public class Solution {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int n = sc.nextInt();
        long[] a = new long[n];
        for (int i = 0; i < n; i++) a[i] = sc.nextLong();

        long currentSum = a[0];
        long maxSum = a[0];

        for (int i = 1; i < n; i++) {
            currentSum = Math.max(a[i], currentSum + a[i]);
            maxSum = Math.max(maxSum, currentSum);
        }
        System.out.println(maxSum);
    }
}`,
      javascript: `const fs = require('fs');

function solve() {
    const input = fs.readFileSync(0, 'utf-8').trim().split(/\\s+/);
    if (!input || input.length < 2) return;
    const n = parseInt(input[0], 10);
    const nums = [];
    for (let i = 1; i <= n; i++) nums.push(parseInt(input[i], 10));

    let currentSum = nums[0];
    let maxSum = nums[0];

    for (let i = 1; i < n; i++) {
        currentSum = Math.max(nums[i], currentSum + nums[i]);
        maxSum = Math.max(maxSum, currentSum);
    }
    console.log(maxSum);
}

solve();`
    },
    editorial: `### Kadane's Algorithm

Kadane's algorithm maintains the maximum subarray ending at each index $i$. At each element, we either start a new subarray or extend the previous one:
$$\\text{currentSum} = \\max(\\text{nums}[i], \\text{currentSum} + \\text{nums}[i])$$

- **Time Complexity:** $O(N)$
- **Space Complexity:** $O(1)$`
  },
  {
    problemNumber: 4,
    title: 'Coin Change',
    slug: 'coin-change',
    difficulty: 'Medium',
    tags: ['Dynamic Programming', 'Arrays'],
    description: `You are given an integer array \`coins\` representing coins of different denominations and an integer \`amount\` representing a total amount of money.

Return the fewest number of coins that you need to make up that amount. If that amount of money cannot be made up by any combination of the coins, return \`-1\`.

You may assume that you have an infinite number of each kind of coin.`,
    inputFormat: `The first line contains two space-separated integers \`n\` (number of coins) and \`amount\`.
The second line contains \`n\` space-separated integers representing coin denominations.`,
    outputFormat: `Print the minimum number of coins needed, or \`-1\` if impossible.`,
    constraints: `1 <= coins.length <= 12
1 <= coins[i] <= 2^31 - 1
0 <= amount <= 10^4`,
    timeLimit: 2.0,
    memoryLimit: 256,
    sampleTestCases: [
      {
        input: `3 11\n1 2 5`,
        output: `3`,
        explanation: `11 = 5 + 5 + 1 (3 coins)`
      },
      {
        input: `1 3\n2`,
        output: `-1`,
        explanation: `Cannot make amount 3 with only 2-cent coins.`
      },
      {
        input: `1 0\n1`,
        output: `0`,
        explanation: `0 coins required for amount 0.`
      }
    ],
    hiddenTestCases: [
      {
        input: `4 6249\n186 419 83 408`,
        output: `20`
      },
      {
        input: `2 7\n2 4`,
        output: `-1`
      }
    ],
    starterCode: {
      cpp: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int main() {
    int n, amount;
    if (!(cin >> n >> amount)) return 0;
    vector<int> coins(n);
    for (int i = 0; i < n; i++) cin >> coins[i];

    const int INF = 1e9;
    vector<int> dp(amount + 1, INF);
    dp[0] = 0;

    for (int i = 1; i <= amount; i++) {
        for (int c : coins) {
            if (i >= c && dp[i - c] != INF) {
                dp[i] = min(dp[i], dp[i - c] + 1);
            }
        }
    }

    cout << (dp[amount] >= INF ? -1 : dp[amount]) << "\\n";
    return 0;
}`,
      python: `import sys

def solve():
    tokens = sys.stdin.read().split()
    if not tokens:
        return
    n = int(tokens[0])
    amount = int(tokens[1])
    coins = [int(x) for x in tokens[2:n+2]]

    dp = [float('inf')] * (amount + 1)
    dp[0] = 0

    for i in range(1, amount + 1):
        for c in coins:
            if i >= c:
                dp[i] = min(dp[i], dp[i - c] + 1)

    print(dp[amount] if dp[amount] != float('inf') else -1)

if __name__ == '__main__':
    solve()`,
      java: `import java.util.Scanner;
import java.util.Arrays;

public class Solution {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int n = sc.nextInt();
        int amount = sc.nextInt();
        int[] coins = new int[n];
        for (int i = 0; i < n; i++) coins[i] = sc.nextInt();

        int[] dp = new int[amount + 1];
        Arrays.fill(dp, amount + 1);
        dp[0] = 0;

        for (int i = 1; i <= amount; i++) {
            for (int c : coins) {
                if (i >= c) {
                    dp[i] = Math.min(dp[i], dp[i - c] + 1);
                }
            }
        }
        System.out.println(dp[amount] > amount ? -1 : dp[amount]);
    }
}`,
      javascript: `const fs = require('fs');

function solve() {
    const input = fs.readFileSync(0, 'utf-8').trim().split(/\\s+/);
    if (!input || input.length < 2) return;
    const n = parseInt(input[0], 10);
    const amount = parseInt(input[1], 10);
    const coins = [];
    for (let i = 2; i < 2 + n; i++) coins.push(parseInt(input[i], 10));

    const dp = new Array(amount + 1).fill(Infinity);
    dp[0] = 0;

    for (let i = 1; i <= amount; i++) {
        for (const c of coins) {
            if (i >= c) {
                dp[i] = Math.min(dp[i], dp[i - c] + 1);
            }
        }
    }
    console.log(dp[amount] === Infinity ? -1 : dp[amount]);
}

solve();`
    },
    editorial: `### Dynamic Programming (Bottom-Up)

Define $DP[i]$ as the minimum number of coins to produce amount $i$.
For each amount from $1$ to $\\text{amount}$, transition across all available coins:
$$DP[i] = \\min_{c \\in \\text{coins}} (DP[i - c] + 1)$$

- **Time Complexity:** $O(N \\times \\text{amount})$
- **Space Complexity:** $O(\\text{amount})$`
  },
  {
    problemNumber: 5,
    title: 'Trapping Rain Water',
    slug: 'trapping-rain-water',
    difficulty: 'Hard',
    tags: ['Arrays', 'Two Pointers', 'Dynamic Programming', 'Stacks and Queues'],
    description: `Given \`n\` non-negative integers representing an elevation map where the width of each bar is \`1\`, compute how much water it can trap after raining.`,
    inputFormat: `The first line contains an integer \`n\` representing the number of elevation bars.
The second line contains \`n\` space-separated integers representing the bar heights.`,
    outputFormat: `Print the total units of trapped rain water.`,
    constraints: `n == height.length
1 <= n <= 2 * 10^4
0 <= height[i] <= 10^5`,
    timeLimit: 2.0,
    memoryLimit: 256,
    sampleTestCases: [
      {
        input: `12\n0 1 0 2 1 0 1 3 2 1 2 1`,
        output: `6`,
        explanation: `6 units of water are trapped between bars.`
      },
      {
        input: `6\n4 2 0 3 2 5`,
        output: `9`,
        explanation: `9 units of water are trapped.`
      }
    ],
    hiddenTestCases: [
      {
        input: `3\n2 0 2`,
        output: `2`
      },
      {
        input: `4\n3 2 1 0`,
        output: `0`
      },
      {
        input: `5\n5 1 2 1 5`,
        output: `11`
      }
    ],
    starterCode: {
      cpp: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int main() {
    int n;
    if (!(cin >> n)) return 0;
    vector<int> h(n);
    for (int i = 0; i < n; i++) cin >> h[i];

    int left = 0, right = n - 1;
    int maxLeft = 0, maxRight = 0;
    long long water = 0;

    while (left <= right) {
        if (h[left] <= h[right]) {
            if (h[left] >= maxLeft) maxLeft = h[left];
            else water += maxLeft - h[left];
            left++;
        } else {
            if (h[right] >= maxRight) maxRight = h[right];
            else water += maxRight - h[right];
            right--;
        }
    }
    cout << water << "\\n";
    return 0;
}`,
      python: `import sys

def solve():
    tokens = sys.stdin.read().split()
    if not tokens:
        return
    n = int(tokens[0])
    h = [int(x) for x in tokens[1:n+1]]

    left, right = 0, n - 1
    max_left, max_right = 0, 0
    water = 0

    while left <= right:
        if h[left] <= h[right]:
            if h[left] >= max_left:
                max_left = h[left]
            else:
                water += max_left - h[left]
            left += 1
        else:
            if h[right] >= max_right:
                max_right = h[right]
            else:
                water += max_right - h[right]
            right -= 1

    print(water)

if __name__ == '__main__':
    solve()`,
      java: `import java.util.Scanner;

public class Solution {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int n = sc.nextInt();
        int[] h = new int[n];
        for (int i = 0; i < n; i++) h[i] = sc.nextInt();

        int left = 0, right = n - 1;
        int maxLeft = 0, maxRight = 0;
        long water = 0;

        while (left <= right) {
            if (h[left] <= h[right]) {
                if (h[left] >= maxLeft) maxLeft = h[left];
                else water += maxLeft - h[left];
                left++;
            } else {
                if (h[right] >= maxRight) maxRight = h[right];
                else water += maxRight - h[right];
                right--;
            }
        }
        System.out.println(water);
    }
}`,
      javascript: `const fs = require('fs');

function solve() {
    const input = fs.readFileSync(0, 'utf-8').trim().split(/\\s+/);
    if (!input || input.length < 2) return;
    const n = parseInt(input[0], 10);
    const h = [];
    for (let i = 1; i <= n; i++) h.push(parseInt(input[i], 10));

    let left = 0, right = n - 1;
    let maxLeft = 0, maxRight = 0;
    let water = 0;

    while (left <= right) {
        if (h[left] <= h[right]) {
            if (h[left] >= maxLeft) maxLeft = h[left];
            else water += maxLeft - h[left];
            left++;
        } else {
            if (h[right] >= maxRight) maxRight = h[right];
            else water += maxRight - h[right];
            right--;
        }
    }
    console.log(water);
}

solve();`
    },
    editorial: `### Two Pointers Technique

Maintain two pointers \`left\` and \`right\` alongside \`maxLeft\` and \`maxRight\`. The height of trapped water above column $i$ is constrained by $\\min(\\text{maxLeft}, \\text{maxRight}) - \\text{height}[i]$.
By advancing the pointer with the smaller boundary, we ensure accurate water computation in a single linear pass.

- **Time Complexity:** $O(N)$
- **Space Complexity:** $O(1)$`
  }
];

export const seedDatabase = async () => {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/codearena';
  await mongoose.connect(uri);
  console.log('[Seed] Connected to MongoDB');

  // Clear existing collections
  await Promise.all([
    User.deleteMany({}),
    Problem.deleteMany({}),
    TestCase.deleteMany({}),
    Submission.deleteMany({}),
    Contest.deleteMany({}),
    Announcement.deleteMany({})
  ]);
  console.log('[Seed] Cleared existing data');

  // 1. Create Users (Admin + Demo Contestants)
  const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@CodeArena2025!';
  const userPassword = 'Password123!';

  const admin = await User.create({
    username: process.env.ADMIN_USERNAME || 'admin',
    email: process.env.ADMIN_EMAIL || 'admin@codearena.com',
    password: adminPassword,
    role: 'admin',
    avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=AdminBoss',
    bio: 'Lead System Administrator & Judge Architect at CodeArena.',
    rating: 2400,
    maxRating: 2400
  });

  const alex = await User.create({
    username: 'tourist_alex',
    email: 'alex@codearena.com',
    password: userPassword,
    role: 'user',
    avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=tourist_alex',
    bio: 'Grandmaster competitive programmer. Algorithms & data structures enthusiast.',
    rating: 2150,
    maxRating: 2200,
    solvedCount: 15,
    totalSubmissions: 22,
    streak: { current: 7, longest: 14, lastActiveDate: new Date() },
    difficultyStats: { easy: 6, medium: 7, hard: 2 },
    badges: [
      { name: 'Grandmaster', description: 'Crossed 2100 rating points', icon: 'trophy' },
      { name: 'Streak Legend', description: '7-day active coding streak', icon: 'flame' }
    ]
  });

  const sam = await User.create({
    username: 'algorithm_pro',
    email: 'pro@codearena.com',
    password: userPassword,
    role: 'user',
    avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=algorithm_pro',
    bio: 'Competitive coding is my cardio. Preparing for ICPC World Finals.',
    rating: 1850,
    maxRating: 1900,
    solvedCount: 9,
    totalSubmissions: 16,
    streak: { current: 3, longest: 8, lastActiveDate: new Date() },
    difficultyStats: { easy: 4, medium: 4, hard: 1 }
  });

  const devUser = await User.create({
    username: 'coder_sam',
    email: 'sam@codearena.com',
    password: userPassword,
    role: 'user',
    avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=coder_sam',
    bio: 'Full stack developer sharpening algorithmic problem solving skills.',
    rating: 1420,
    maxRating: 1450,
    solvedCount: 3,
    totalSubmissions: 7,
    streak: { current: 2, longest: 4, lastActiveDate: new Date() },
    difficultyStats: { easy: 2, medium: 1, hard: 0 }
  });

  console.log('[Seed] Created users: admin, tourist_alex, algorithm_pro, coder_sam');

  // 2. Insert Problems and Test Cases
  const createdProblems = [];
  for (const probData of SEED_PROBLEMS) {
    const { hiddenTestCases, sampleTestCases, ...problemFields } = probData;
    const problem = await Problem.create({
      ...problemFields,
      sampleTestCases,
      author: admin._id,
      totalSubmissions: 15,
      totalAccepted: 11,
      acceptanceRate: 73.3
    });
    createdProblems.push(problem);

    const testCasesToInsert = [];
    sampleTestCases.forEach((tc, idx) => {
      testCasesToInsert.push({
        problem: problem._id,
        input: tc.input,
        expectedOutput: tc.output,
        isHidden: false,
        isSample: true,
        order: idx,
        explanation: tc.explanation || ''
      });
    });

    hiddenTestCases.forEach((tc, idx) => {
      testCasesToInsert.push({
        problem: problem._id,
        input: tc.input,
        expectedOutput: tc.output,
        isHidden: true,
        isSample: false,
        order: sampleTestCases.length + idx
      });
    });

    await TestCase.insertMany(testCasesToInsert);
  }
  console.log(`[Seed] Created ${createdProblems.length} problems with full test suites`);

  // 3. Create Contests (1 Running Live, 1 Upcoming, 1 Ended)
  const now = new Date();
  const liveStart = new Date(now.getTime() - 45 * 60 * 1000); // started 45 mins ago
  const liveEnd = new Date(now.getTime() + 75 * 60 * 1000); // ends in 75 mins

  const upcomingStart = new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000);
  const upcomingEnd = new Date(upcomingStart.getTime() + 120 * 60 * 1000);

  const endedStart = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const endedEnd = new Date(endedStart.getTime() + 120 * 60 * 1000);

  const liveContest = await Contest.create({
    title: 'CodeArena Grand Prix Round #1',
    slug: 'codearena-grand-prix-round-1',
    description: 'Welcome to the flagship CodeArena Grand Prix Round #1! Solve algorithmic challenges, test your speed against global developers, and rise on the real-time scoreboard.',
    startTime: liveStart,
    endTime: liveEnd,
    durationMinutes: 120,
    problems: [
      { problem: createdProblems[0]._id, points: 500, order: 0 },
      { problem: createdProblems[1]._id, points: 1000, order: 1 },
      { problem: createdProblems[2]._id, points: 1500, order: 2 },
      { problem: createdProblems[3]._id, points: 2000, order: 3 }
    ],
    registeredUsers: [alex._id, sam._id, devUser._id],
    announcements: [
      {
        title: 'Contest is Live!',
        message: 'Problems A, B, C, and D are now available. Good luck to all competitors!',
        createdAt: liveStart
      },
      {
        title: 'Clarification on Problem B',
        message: 'Empty string is not considered valid input in test suites.',
        createdAt: new Date(liveStart.getTime() + 15 * 60 * 1000)
      }
    ],
    author: admin._id
  });

  await Contest.create({
    title: 'CodeArena Weekly Sprint #42',
    slug: 'codearena-weekly-sprint-42',
    description: 'Weekly 2-hour speed coding round focusing on array manipulation, two pointers, and dynamic programming fundamentals.',
    startTime: upcomingStart,
    endTime: upcomingEnd,
    durationMinutes: 120,
    problems: [
      { problem: createdProblems[0]._id, points: 500, order: 0 },
      { problem: createdProblems[1]._id, points: 750, order: 1 },
      { problem: createdProblems[4]._id, points: 1500, order: 2 }
    ],
    registeredUsers: [alex._id],
    author: admin._id
  });

  await Contest.create({
    title: 'CodeArena Invitational 2024',
    slug: 'codearena-invitational-2024',
    description: 'Past championship competition featuring hard graph theory and dynamic programming challenges.',
    startTime: endedStart,
    endTime: endedEnd,
    durationMinutes: 120,
    problems: [
      { problem: createdProblems[2]._id, points: 500, order: 0 },
      { problem: createdProblems[3]._id, points: 1000, order: 1 },
      { problem: createdProblems[4]._id, points: 2000, order: 2 }
    ],
    registeredUsers: [alex._id, sam._id],
    author: admin._id
  });

  console.log('[Seed] Created contests (Live, Upcoming, Ended)');

  // 4. Create Initial Submissions for live contest
  await Submission.create({
    user: alex._id,
    problem: createdProblems[0]._id,
    contest: liveContest._id,
    code: createdProblems[0].starterCode.python,
    language: 'python',
    verdict: VERDICTS.ACCEPTED,
    passedCases: 5,
    totalCases: 5,
    executionTime: 42,
    memory: 7800,
    score: 100,
    createdAt: new Date(liveStart.getTime() + 12 * 60 * 1000)
  });

  await Submission.create({
    user: alex._id,
    problem: createdProblems[1]._id,
    contest: liveContest._id,
    code: createdProblems[1].starterCode.cpp,
    language: 'cpp',
    verdict: VERDICTS.ACCEPTED,
    passedCases: 7,
    totalCases: 7,
    executionTime: 18,
    memory: 3200,
    score: 100,
    createdAt: new Date(liveStart.getTime() + 28 * 60 * 1000)
  });

  await Submission.create({
    user: sam._id,
    problem: createdProblems[0]._id,
    contest: liveContest._id,
    code: createdProblems[0].starterCode.cpp,
    language: 'cpp',
    verdict: VERDICTS.ACCEPTED,
    passedCases: 5,
    totalCases: 5,
    executionTime: 22,
    memory: 3400,
    score: 100,
    createdAt: new Date(liveStart.getTime() + 19 * 60 * 1000)
  });

  // 5. System Announcements
  await Announcement.create({
    title: 'Welcome to CodeArena Platform v1.0',
    content: 'We are thrilled to launch CodeArena — an advanced competitive programming platform equipped with real-time judging, interactive Monaco workspace, and live contests.',
    category: 'system',
    pinned: true,
    author: admin._id
  });

  console.log('[Seed] Database seeding completed successfully!');
  await mongoose.disconnect();
};

if (process.argv[1].endsWith('seed.js')) {
  seedDatabase()
    .then(() => {
      console.log('Done.');
      process.exit(0);
    })
    .catch((err) => {
      console.error('Seed failed:', err);
      process.exit(1);
    });
}
