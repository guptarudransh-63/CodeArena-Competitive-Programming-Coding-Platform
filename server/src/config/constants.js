export const VERDICTS = {
  PENDING: 'Pending',
  JUDGING: 'Judging',
  ACCEPTED: 'Accepted',
  WRONG_ANSWER: 'Wrong Answer',
  TIME_LIMIT_EXCEEDED: 'Time Limit Exceeded',
  MEMORY_LIMIT_EXCEEDED: 'Memory Limit Exceeded',
  RUNTIME_ERROR: 'Runtime Error',
  COMPILATION_ERROR: 'Compilation Error',
  INTERNAL_ERROR: 'Internal Error'
};

export const VERDICT_SHORT = {
  [VERDICTS.ACCEPTED]: 'AC',
  [VERDICTS.WRONG_ANSWER]: 'WA',
  [VERDICTS.TIME_LIMIT_EXCEEDED]: 'TLE',
  [VERDICTS.MEMORY_LIMIT_EXCEEDED]: 'MLE',
  [VERDICTS.RUNTIME_ERROR]: 'RE',
  [VERDICTS.COMPILATION_ERROR]: 'CE',
  [VERDICTS.INTERNAL_ERROR]: 'IE',
  [VERDICTS.PENDING]: 'PENDING',
  [VERDICTS.JUDGING]: 'JUDGING'
};

export const DIFFICULTIES = ['Easy', 'Medium', 'Hard'];

export const LANGUAGES = {
  cpp: {
    id: 54, // Judge0 ID (C++ GCC 9.2.0)
    pistonName: 'c++',
    pistonVersion: '10.2.0',
    name: 'C++',
    extension: 'cpp',
    monaco: 'cpp',
    compileCommand: 'g++ -O3 -std=c++17 -o solution solution.cpp',
    runCommand: './solution'
  },
  python: {
    id: 71, // Judge0 ID (Python 3.8.1)
    pistonName: 'python',
    pistonVersion: '3.10.0',
    name: 'Python 3',
    extension: 'py',
    monaco: 'python',
    compileCommand: null,
    runCommand: 'python3 solution.py'
  },
  java: {
    id: 62, // Judge0 ID (Java OpenJDK 13.0.1)
    pistonName: 'java',
    pistonVersion: '15.0.2',
    name: 'Java',
    extension: 'java',
    monaco: 'java',
    compileCommand: 'javac Solution.java',
    runCommand: 'java Solution'
  },
  javascript: {
    id: 63, // Judge0 ID (JavaScript Node.js 12.14.0)
    pistonName: 'javascript',
    pistonVersion: '18.15.0',
    name: 'JavaScript',
    extension: 'js',
    monaco: 'javascript',
    compileCommand: null,
    runCommand: 'node solution.js'
  }
};

export const PROBLEM_CATEGORIES = [
  'Arrays',
  'Strings',
  'Hashing',
  'Binary Search',
  'Sorting',
  'Linked Lists',
  'Stacks and Queues',
  'Trees',
  'Graphs',
  'Dynamic Programming',
  'Greedy Algorithms',
  'Backtracking',
  'Mathematics',
  'Bit Manipulation',
  'Heaps',
  'Sliding Window'
];
