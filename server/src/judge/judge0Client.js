import axios from 'axios';
import { VERDICTS, LANGUAGES } from '../config/constants.js';

const toBase64 = (str) => Buffer.from(str || '').toString('base64');
const fromBase64 = (str) => (str ? Buffer.from(str, 'base64').toString('utf-8') : '');

const mapJudge0StatusToVerdict = (statusId) => {
  switch (statusId) {
    case 1:
      return VERDICTS.PENDING;
    case 2:
      return VERDICTS.JUDGING;
    case 3:
      return VERDICTS.ACCEPTED;
    case 4:
      return VERDICTS.WRONG_ANSWER;
    case 5:
      return VERDICTS.TIME_LIMIT_EXCEEDED;
    case 6:
      return VERDICTS.COMPILATION_ERROR;
    case 7:
    case 8:
    case 9:
    case 10:
    case 11:
    case 12:
      return VERDICTS.RUNTIME_ERROR;
    case 13:
    case 14:
    default:
      return VERDICTS.INTERNAL_ERROR;
  }
};

export class Judge0Client {
  constructor() {
    this.apiUrl = (process.env.JUDGE0_API_URL || 'https://judge0-ce.p.rapidapi.com').replace(/\/+$/, '');
    this.apiKey = process.env.JUDGE0_API_KEY || '';
    this.apiHost = process.env.JUDGE0_HOST || 'judge0-ce.p.rapidapi.com';
    this.pollInterval = parseInt(process.env.JUDGE0_POLL_INTERVAL_MS || '1000', 10);
    this.maxPollAttempts = parseInt(process.env.JUDGE0_MAX_POLL_ATTEMPTS || '20', 10);
  }

  isConfigured() {
    return Boolean(this.apiKey && this.apiKey.trim().length > 5);
  }

  getHeaders() {
    const headers = {
      'Content-Type': 'application/json'
    };
    if (this.apiKey) {
      if (this.apiUrl.includes('rapidapi.com')) {
        headers['X-RapidAPI-Key'] = this.apiKey;
        headers['X-RapidAPI-Host'] = this.apiHost;
      } else {
        headers['X-Auth-Token'] = this.apiKey;
      }
    }
    return headers;
  }

  async executeTestCase({ code, language, stdin = '', expectedOutput = '', timeLimit = 2.0, memoryLimit = 256 }) {
    const langConfig = LANGUAGES[language];
    if (!langConfig || !langConfig.id) {
      throw new Error(`Unsupported language for Judge0: ${language}`);
    }

    const payload = {
      source_code: toBase64(code),
      language_id: langConfig.id,
      stdin: toBase64(stdin),
      expected_output: expectedOutput ? toBase64(expectedOutput) : undefined,
      cpu_time_limit: Math.max(1, Math.min(10, Math.ceil(timeLimit))),
      memory_limit: memoryLimit * 1024 // Judge0 uses KB
    };

    // Submit request to Judge0
    const submitRes = await axios.post(
      `${this.apiUrl}/submissions?base64_encoded=true&wait=false`,
      payload,
      { headers: this.getHeaders(), timeout: 10000 }
    );

    const token = submitRes.data?.token;
    if (!token) {
      throw new Error('Judge0 did not return a submission token');
    }

    // Poll for result
    for (let attempt = 0; attempt < this.maxPollAttempts; attempt++) {
      await new Promise(r => setTimeout(r, this.pollInterval));

      const pollRes = await axios.get(
        `${this.apiUrl}/submissions/${token}?base64_encoded=true`,
        { headers: this.getHeaders(), timeout: 10000 }
      );

      const data = pollRes.data;
      const statusId = data.status?.id;

      // Status > 2 means finished (not in queue or processing)
      if (statusId > 2) {
        const stdout = fromBase64(data.stdout);
        const stderr = fromBase64(data.stderr);
        const compileOutput = fromBase64(data.compile_output);
        const verdict = mapJudge0StatusToVerdict(statusId);

        return {
          verdict,
          stdout,
          stderr,
          compileError: compileOutput,
          time: parseFloat(data.time || 0) * 1000, // convert s to ms
          memory: parseInt(data.memory || 0, 10), // in KB
          rawStatus: data.status?.description,
          token
        };
      }
    }

    return {
      verdict: VERDICTS.TIME_LIMIT_EXCEEDED,
      stdout: '',
      stderr: 'Execution timed out waiting for Judge0 response',
      compileError: '',
      time: timeLimit * 1000,
      memory: 0,
      token
    };
  }
}

export const judge0Client = new Judge0Client();
