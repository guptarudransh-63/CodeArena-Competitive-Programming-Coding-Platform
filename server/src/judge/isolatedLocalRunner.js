import fs from 'fs/promises';
import path from 'path';
import os from 'os';
import crypto from 'crypto';
import { spawn } from 'child_process';
import { VERDICTS } from '../config/constants.js';

const SAFE_ENV = {
  PATH: process.env.PATH || '/usr/local/bin:/usr/bin:/bin:/opt/homebrew/bin',
  LANG: 'en_US.UTF-8',
  LC_ALL: 'en_US.UTF-8'
};

const MAX_OUTPUT_SIZE = 1024 * 1024; // 1MB output cap to prevent memory exhaustion

/**
 * Executes a command with timeout, clean environment, and standard I/O streaming
 */
const runProcess = ({ cmd, args, cwd, stdin = '', timeoutMs = 2000 }) => {
  return new Promise((resolve) => {
    let stdout = '';
    let stderr = '';
    let isKilled = false;
    let startTime = Date.now();

    const child = spawn(cmd, args, {
      cwd,
      env: SAFE_ENV,
      detached: true,
      stdio: ['pipe', 'pipe', 'pipe']
    });

    const timer = setTimeout(() => {
      isKilled = true;
      try {
        process.kill(-child.pid, 'SIGKILL');
      } catch (e) {
        try { child.kill('SIGKILL'); } catch (err) {}
      }
    }, timeoutMs);

    child.stdout.on('data', (chunk) => {
      if (stdout.length < MAX_OUTPUT_SIZE) {
        stdout += chunk.toString();
      }
    });

    child.stderr.on('data', (chunk) => {
      if (stderr.length < MAX_OUTPUT_SIZE) {
        stderr += chunk.toString();
      }
    });

    if (stdin) {
      child.stdin.write(stdin);
    }
    child.stdin.end();

    child.on('error', (err) => {
      clearTimeout(timer);
      const elapsed = Date.now() - startTime;
      resolve({
        code: 1,
        stdout,
        stderr: err.message,
        isTimeout: false,
        elapsed
      });
    });

    child.on('close', (code, signal) => {
      clearTimeout(timer);
      const elapsed = Date.now() - startTime;
      resolve({
        code,
        signal,
        stdout,
        stderr,
        isTimeout: isKilled || signal === 'SIGKILL' || code === 137,
        elapsed
      });
    });
  });
};

export class IsolatedLocalRunner {
  async executeTestCase({ code, language, stdin = '', timeLimit = 2.0, memoryLimit = 256 }) {
    const runId = crypto.randomBytes(8).toString('hex');
    const sandboxDir = path.join(os.tmpdir(), `codearena_${runId}`);
    const timeoutMs = Math.ceil(timeLimit * 1000);

    try {
      await fs.mkdir(sandboxDir, { recursive: true });

      if (language === 'cpp') {
        const sourceFile = path.join(sandboxDir, 'solution.cpp');
        const binaryFile = path.join(sandboxDir, 'solution.out');
        await fs.writeFile(sourceFile, code, 'utf-8');

        // Compile
        const compileRes = await runProcess({
          cmd: 'g++',
          args: ['-O3', '-std=c++17', sourceFile, '-o', binaryFile],
          cwd: sandboxDir,
          timeoutMs: 10000
        });

        if (compileRes.code !== 0) {
          return {
            verdict: VERDICTS.COMPILATION_ERROR,
            stdout: '',
            stderr: compileRes.stderr || 'Compilation failed',
            compileError: compileRes.stderr,
            time: compileRes.elapsed,
            memory: 0
          };
        }

        // Execute binary
        const runRes = await runProcess({
          cmd: binaryFile,
          args: [],
          cwd: sandboxDir,
          stdin,
          timeoutMs
        });

        if (runRes.isTimeout) {
          return {
            verdict: VERDICTS.TIME_LIMIT_EXCEEDED,
            stdout: runRes.stdout,
            stderr: 'Time limit exceeded',
            compileError: '',
            time: timeoutMs,
            memory: 0
          };
        }

        if (runRes.code !== 0) {
          return {
            verdict: VERDICTS.RUNTIME_ERROR,
            stdout: runRes.stdout,
            stderr: runRes.stderr || `Runtime error with exit code ${runRes.code}`,
            compileError: '',
            time: runRes.elapsed,
            memory: 0
          };
        }

        return {
          verdict: VERDICTS.ACCEPTED,
          stdout: runRes.stdout,
          stderr: runRes.stderr,
          compileError: '',
          time: runRes.elapsed,
          memory: 0
        };
      }

      if (language === 'python') {
        const sourceFile = path.join(sandboxDir, 'solution.py');
        await fs.writeFile(sourceFile, code, 'utf-8');

        const runRes = await runProcess({
          cmd: 'python3',
          args: ['-u', sourceFile],
          cwd: sandboxDir,
          stdin,
          timeoutMs
        });

        if (runRes.isTimeout) {
          return {
            verdict: VERDICTS.TIME_LIMIT_EXCEEDED,
            stdout: runRes.stdout,
            stderr: 'Time limit exceeded',
            compileError: '',
            time: timeoutMs,
            memory: 0
          };
        }

        if (runRes.code !== 0) {
          // If syntax error in python, report as compilation/syntax error
          if (runRes.stderr && runRes.stderr.includes('SyntaxError')) {
            return {
              verdict: VERDICTS.COMPILATION_ERROR,
              stdout: runRes.stdout,
              stderr: runRes.stderr,
              compileError: runRes.stderr,
              time: runRes.elapsed,
              memory: 0
            };
          }

          return {
            verdict: VERDICTS.RUNTIME_ERROR,
            stdout: runRes.stdout,
            stderr: runRes.stderr || `Process exited with code ${runRes.code}`,
            compileError: '',
            time: runRes.elapsed,
            memory: 0
          };
        }

        return {
          verdict: VERDICTS.ACCEPTED,
          stdout: runRes.stdout,
          stderr: runRes.stderr,
          compileError: '',
          time: runRes.elapsed,
          memory: 0
        };
      }

      if (language === 'java') {
        const sourceFile = path.join(sandboxDir, 'Solution.java');
        await fs.writeFile(sourceFile, code, 'utf-8');

        // Compile
        const compileRes = await runProcess({
          cmd: 'javac',
          args: [sourceFile],
          cwd: sandboxDir,
          timeoutMs: 12000
        });

        if (compileRes.code !== 0) {
          return {
            verdict: VERDICTS.COMPILATION_ERROR,
            stdout: '',
            stderr: compileRes.stderr,
            compileError: compileRes.stderr,
            time: compileRes.elapsed,
            memory: 0
          };
        }

        // Execute
        const runRes = await runProcess({
          cmd: 'java',
          args: ['-Xmx256m', 'Solution'],
          cwd: sandboxDir,
          stdin,
          timeoutMs
        });

        if (runRes.isTimeout) {
          return {
            verdict: VERDICTS.TIME_LIMIT_EXCEEDED,
            stdout: runRes.stdout,
            stderr: 'Time limit exceeded',
            compileError: '',
            time: timeoutMs,
            memory: 0
          };
        }

        if (runRes.code !== 0) {
          return {
            verdict: VERDICTS.RUNTIME_ERROR,
            stdout: runRes.stdout,
            stderr: runRes.stderr || `Java runtime error with code ${runRes.code}`,
            compileError: '',
            time: runRes.elapsed,
            memory: 0
          };
        }

        return {
          verdict: VERDICTS.ACCEPTED,
          stdout: runRes.stdout,
          stderr: runRes.stderr,
          compileError: '',
          time: runRes.elapsed,
          memory: 0
        };
      }

      if (language === 'javascript') {
        const sourceFile = path.join(sandboxDir, 'solution.js');
        await fs.writeFile(sourceFile, code, 'utf-8');

        const runRes = await runProcess({
          cmd: 'node',
          args: ['--max-old-space-size=256', sourceFile],
          cwd: sandboxDir,
          stdin,
          timeoutMs
        });

        if (runRes.isTimeout) {
          return {
            verdict: VERDICTS.TIME_LIMIT_EXCEEDED,
            stdout: runRes.stdout,
            stderr: 'Time limit exceeded',
            compileError: '',
            time: timeoutMs,
            memory: 0
          };
        }

        if (runRes.code !== 0) {
          if (runRes.stderr && runRes.stderr.includes('SyntaxError')) {
            return {
              verdict: VERDICTS.COMPILATION_ERROR,
              stdout: runRes.stdout,
              stderr: runRes.stderr,
              compileError: runRes.stderr,
              time: runRes.elapsed,
              memory: 0
            };
          }

          return {
            verdict: VERDICTS.RUNTIME_ERROR,
            stdout: runRes.stdout,
            stderr: runRes.stderr,
            compileError: '',
            time: runRes.elapsed,
            memory: 0
          };
        }

        return {
          verdict: VERDICTS.ACCEPTED,
          stdout: runRes.stdout,
          stderr: runRes.stderr,
          compileError: '',
          time: runRes.elapsed,
          memory: 0
        };
      }

      throw new Error(`Unsupported programming language: ${language}`);
    } finally {
      // Clean up temporary sandbox directory
      try {
        await fs.rm(sandboxDir, { recursive: true, force: true });
      } catch (err) {
        // Ignore cleanup errors
      }
    }
  }
}

export const isolatedLocalRunner = new IsolatedLocalRunner();
