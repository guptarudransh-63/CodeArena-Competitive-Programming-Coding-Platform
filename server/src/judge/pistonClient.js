import axios from 'axios';
import { VERDICTS, LANGUAGES } from '../config/constants.js';

export class PistonClient {
  constructor() {
    this.apiUrl = (process.env.PISTON_API_URL || 'https://emkc.org/api/v2/piston').replace(/\/+$/, '');
  }

  async executeTestCase({ code, language, stdin = '', timeLimit = 2.0 }) {
    const langConfig = LANGUAGES[language];
    if (!langConfig || !langConfig.pistonName) {
      throw new Error(`Unsupported language for Piston: ${language}`);
    }

    const payload = {
      language: langConfig.pistonName,
      version: langConfig.pistonVersion,
      files: [
        {
          name: language === 'java' ? 'Solution.java' : `solution.${langConfig.extension}`,
          content: code
        }
      ],
      stdin: stdin || '',
      run_timeout: Math.ceil(timeLimit * 1000),
      compile_timeout: 10000
    };

    const startTime = Date.now();
    const res = await axios.post(`${this.apiUrl}/execute`, payload, { timeout: 15000 });
    const elapsed = Date.now() - startTime;
    const data = res.data;

    // Check compile errors
    if (data.compile && data.compile.code !== 0) {
      return {
        verdict: VERDICTS.COMPILATION_ERROR,
        stdout: '',
        stderr: data.compile.stderr || data.compile.output,
        compileError: data.compile.stderr || data.compile.output,
        time: elapsed,
        memory: 0
      };
    }

    const runOutput = data.run || {};
    const stdout = runOutput.stdout || runOutput.output || '';
    const stderr = runOutput.stderr || '';

    // Check signals/exit codes
    if (runOutput.signal === 'SIGKILL' || runOutput.code === 137) {
      return {
        verdict: VERDICTS.TIME_LIMIT_EXCEEDED,
        stdout,
        stderr: 'Time limit exceeded',
        compileError: '',
        time: timeLimit * 1000,
        memory: 0
      };
    }

    if (runOutput.code !== 0) {
      return {
        verdict: VERDICTS.RUNTIME_ERROR,
        stdout,
        stderr: stderr || `Process exited with code ${runOutput.code}`,
        compileError: '',
        time: elapsed,
        memory: 0
      };
    }

    return {
      verdict: VERDICTS.ACCEPTED, // Initial until output comparison
      stdout,
      stderr,
      compileError: '',
      time: elapsed,
      memory: 0
    };
  }
}

export const pistonClient = new PistonClient();
