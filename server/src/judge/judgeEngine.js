import { judge0Client } from './judge0Client.js';
import { pistonClient } from './pistonClient.js';
import { isolatedLocalRunner } from './isolatedLocalRunner.js';
import { compareOutputs } from './outputComparator.js';
import { VERDICTS } from '../config/constants.js';

export class JudgeEngine {
  constructor() {
    this.enginePreference = process.env.JUDGE_ENGINE || 'local';
  }

  async executeSingleCase({ code, language, stdin, expectedOutput, timeLimit, memoryLimit }) {
    // 1. If Judge0 is selected and configured
    if (this.enginePreference === 'judge0' && judge0Client.isConfigured()) {
      try {
        const result = await judge0Client.executeTestCase({
          code,
          language,
          stdin,
          expectedOutput,
          timeLimit,
          memoryLimit
        });
        return result;
      } catch (err) {
        console.warn(`[JudgeEngine] Judge0 failed (${err.message}). Falling back to local isolated runner.`);
      }
    }

    // 2. If Piston is selected
    if (this.enginePreference === 'piston') {
      try {
        const result = await pistonClient.executeTestCase({
          code,
          language,
          stdin,
          timeLimit
        });
        return result;
      } catch (err) {
        console.warn(`[JudgeEngine] Piston failed (${err.message}). Falling back to local isolated runner.`);
      }
    }

    // 3. Fallback: isolated secure local runner
    return await isolatedLocalRunner.executeTestCase({
      code,
      language,
      stdin,
      timeLimit,
      memoryLimit
    });
  }

  /**
   * Run code against sample test cases (interactive Run Code button)
   */
  async runSampleCases({ code, language, sampleCases = [], timeLimit = 2.0, memoryLimit = 256 }) {
    const results = [];
    let allPassed = true;
    let maxTime = 0;
    let overallVerdict = VERDICTS.ACCEPTED;

    for (let i = 0; i < sampleCases.length; i++) {
      const tc = sampleCases[i];
      const execResult = await this.executeSingleCase({
        code,
        language,
        stdin: tc.input,
        expectedOutput: tc.output,
        timeLimit,
        memoryLimit
      });

      maxTime = Math.max(maxTime, execResult.time || 0);

      // Check compilation error first
      if (execResult.verdict === VERDICTS.COMPILATION_ERROR) {
        return {
          verdict: VERDICTS.COMPILATION_ERROR,
          error: execResult.compileError || execResult.stderr,
          executionTime: execResult.time,
          testCases: [
            {
              caseIndex: i + 1,
              input: tc.input,
              expectedOutput: tc.output,
              actualOutput: '',
              passed: false,
              verdict: VERDICTS.COMPILATION_ERROR,
              error: execResult.compileError || execResult.stderr
            }
          ]
        };
      }

      // If runtime error or TLE
      if (execResult.verdict !== VERDICTS.ACCEPTED) {
        allPassed = false;
        overallVerdict = execResult.verdict;
        results.push({
          caseIndex: i + 1,
          input: tc.input,
          expectedOutput: tc.output,
          actualOutput: execResult.stdout || '',
          passed: false,
          verdict: execResult.verdict,
          error: execResult.stderr,
          executionTime: execResult.time
        });
        continue;
      }

      // Compare outputs
      const isMatch = compareOutputs(execResult.stdout, tc.output);
      if (!isMatch) {
        allPassed = false;
        if (overallVerdict === VERDICTS.ACCEPTED) {
          overallVerdict = VERDICTS.WRONG_ANSWER;
        }
      }

      results.push({
        caseIndex: i + 1,
        input: tc.input,
        expectedOutput: tc.output,
        actualOutput: execResult.stdout || '',
        passed: isMatch,
        verdict: isMatch ? VERDICTS.ACCEPTED : VERDICTS.WRONG_ANSWER,
        error: execResult.stderr,
        executionTime: execResult.time
      });
    }

    return {
      verdict: allPassed ? VERDICTS.ACCEPTED : overallVerdict,
      executionTime: maxTime,
      testCases: results
    };
  }

  /**
   * Complete evaluation of a submission against all test cases (sample + hidden)
   */
  async judgeSubmission({ code, language, testCases = [], timeLimit = 2.0, memoryLimit = 256, onProgress }) {
    const totalCases = testCases.length;
    let passedCases = 0;
    let maxTime = 0;
    let maxMemory = 0;
    let finalVerdict = VERDICTS.ACCEPTED;
    let errorDetails = '';
    const caseResults = [];

    for (let i = 0; i < totalCases; i++) {
      const tc = testCases[i];

      if (onProgress) {
        onProgress({
          current: i + 1,
          total: totalCases,
          status: `Judging test case ${i + 1} of ${totalCases}`
        });
      }

      const execResult = await this.executeSingleCase({
        code,
        language,
        stdin: tc.input,
        expectedOutput: tc.expectedOutput,
        timeLimit,
        memoryLimit
      });

      maxTime = Math.max(maxTime, execResult.time || 0);
      maxMemory = Math.max(maxMemory, execResult.memory || 0);

      // Compilation error halts further judging immediately
      if (execResult.verdict === VERDICTS.COMPILATION_ERROR) {
        finalVerdict = VERDICTS.COMPILATION_ERROR;
        errorDetails = execResult.compileError || execResult.stderr;
        caseResults.push({
          testCaseIndex: i + 1,
          isSample: tc.isSample || !tc.isHidden,
          passed: false,
          verdict: VERDICTS.COMPILATION_ERROR,
          executionTime: execResult.time,
          memory: execResult.memory,
          error: errorDetails
        });
        break;
      }

      // Runtime or TLE
      if (execResult.verdict !== VERDICTS.ACCEPTED) {
        if (finalVerdict === VERDICTS.ACCEPTED) {
          finalVerdict = execResult.verdict;
          errorDetails = execResult.stderr;
        }
        caseResults.push({
          testCaseIndex: i + 1,
          isSample: tc.isSample || !tc.isHidden,
          passed: false,
          verdict: execResult.verdict,
          executionTime: execResult.time,
          memory: execResult.memory,
          error: execResult.stderr,
          // Only show actual input/output if it's a sample test case
          input: tc.isSample || !tc.isHidden ? tc.input : undefined,
          expectedOutput: tc.isSample || !tc.isHidden ? tc.expectedOutput : undefined,
          actualOutput: tc.isSample || !tc.isHidden ? execResult.stdout : undefined
        });
        continue;
      }

      // Output comparison
      const isMatch = compareOutputs(execResult.stdout, tc.expectedOutput);
      if (isMatch) {
        passedCases++;
      } else {
        if (finalVerdict === VERDICTS.ACCEPTED) {
          finalVerdict = VERDICTS.WRONG_ANSWER;
        }
      }

      caseResults.push({
        testCaseIndex: i + 1,
        isSample: tc.isSample || !tc.isHidden,
        passed: isMatch,
        verdict: isMatch ? VERDICTS.ACCEPTED : VERDICTS.WRONG_ANSWER,
        executionTime: execResult.time,
        memory: execResult.memory,
        input: tc.isSample || !tc.isHidden ? tc.input : undefined,
        expectedOutput: tc.isSample || !tc.isHidden ? tc.expectedOutput : undefined,
        actualOutput: tc.isSample || !tc.isHidden ? execResult.stdout : undefined
      });
    }

    const score = totalCases > 0 ? Math.round((passedCases / totalCases) * 100) : 0;

    return {
      verdict: finalVerdict,
      passedCases,
      totalCases,
      executionTime: maxTime,
      memory: maxMemory,
      errorDetails,
      caseResults,
      score
    };
  }
}

export const judgeEngine = new JudgeEngine();
