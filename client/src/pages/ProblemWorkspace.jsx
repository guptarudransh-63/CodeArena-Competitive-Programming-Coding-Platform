import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import Editor from '@monaco-editor/react';
import {
  Play,
  Send,
  RotateCcw,
  Copy,
  Maximize2,
  Minimize2,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Sparkles,
  BookOpen,
  Code2,
  History,
  Check,
  ChevronDown,
  Terminal,
  Settings,
  ChevronRight,
  ShieldCheck,
  Loader2
} from 'lucide-react';
import api from '../services/api';
import { VerdictBadge, DifficultyBadge } from '../components/VerdictBadge';
import { triggerAcceptedConfetti } from '../utils/confetti';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';

const DEFAULT_STARTER_CODES = {
  cpp: `#include <iostream>
using namespace std;

int main() {
    // Write your solution here
    return 0;
}`,
  python: `import sys

def solve():
    # Write your solution here
    pass

if __name__ == '__main__':
    solve()`,
  java: `import java.util.Scanner;

public class Solution {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        // Write your solution here
    }
}`,
  javascript: `const fs = require('fs');

function solve() {
    const input = fs.readFileSync(0, 'utf-8').trim();
    // Write your solution here
}

solve();`
};

export const ProblemWorkspace = () => {
  const { slug } = useParams();
  const { user, isAuthenticated } = useAuth();
  const socket = useSocket();

  const [problem, setProblem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('statement'); // 'statement', 'editorial', 'submissions'
  
  // Editor state
  const [language, setLanguage] = useState('python');
  const [code, setCode] = useState('');
  const [editorTheme, setEditorTheme] = useState('vs-dark');
  const [fontSize, setFontSize] = useState(14);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const editorRef = useRef(null);

  // Bottom Console / Runner state
  const [consoleTab, setConsoleTab] = useState('testcases'); // 'testcases', 'results'
  const [selectedTestCaseIndex, setSelectedTestCaseIndex] = useState(0);
  const [customInput, setCustomInput] = useState('');
  const [useCustomInput, setUseCustomInput] = useState(false);

  // Execution & Submission state
  const [isRunning, setIsRunning] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [runResults, setRunResults] = useState(null);
  const [submissionResult, setSubmissionResult] = useState(null);
  const [judgingProgress, setJudgingProgress] = useState(null);
  const [recentSubmissions, setRecentSubmissions] = useState([]);

  // Fetch problem details
  useEffect(() => {
    const fetchProblem = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/problems/${slug}`);
        const p = res.data.problem;
        setProblem(p);

        // Load saved draft or starter code
        const draftKey = `codearena_draft_${p.slug}_${language}`;
        const savedDraft = localStorage.getItem(draftKey);
        if (savedDraft) {
          setCode(savedDraft);
        } else if (p.starterCode && p.starterCode[language]) {
          setCode(p.starterCode[language]);
        } else {
          setCode(DEFAULT_STARTER_CODES[language] || '');
        }

        // Set default custom input to sample case 1
        if (p.sampleTestCases && p.sampleTestCases.length > 0) {
          setCustomInput(p.sampleTestCases[0].input);
        }
      } catch (err) {
        console.error('Failed to load problem:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchProblem();
  }, [slug]);

  // Load problem submission history if logged in
  useEffect(() => {
    if (!problem || !isAuthenticated) return;
    const fetchHistory = async () => {
      try {
        const res = await api.get(`/submissions?problemId=${problem._id}&limit=10`);
        setRecentSubmissions(res.data.submissions || []);
      } catch (err) {
        console.error('Failed to load history:', err);
      }
    };
    fetchHistory();
  }, [problem, isAuthenticated, submissionResult]);

  // Handle language switch
  const handleLanguageChange = (newLang) => {
    // Save current code to draft
    if (problem) {
      localStorage.setItem(`codearena_draft_${problem.slug}_${language}`, code);
    }
    setLanguage(newLang);

    // Retrieve new draft or starter code
    const draftKey = `codearena_draft_${problem?.slug}_${newLang}`;
    const savedDraft = localStorage.getItem(draftKey);
    if (savedDraft) {
      setCode(savedDraft);
    } else if (problem?.starterCode && problem.starterCode[newLang]) {
      setCode(problem.starterCode[newLang]);
    } else {
      setCode(DEFAULT_STARTER_CODES[newLang] || '');
    }
  };

  // Auto-save draft on edit
  const handleEditorChange = (value) => {
    setCode(value);
    if (problem) {
      localStorage.setItem(`codearena_draft_${problem.slug}_${language}`, value);
    }
  };

  const handleResetCode = () => {
    if (window.confirm('Reset code to original starter template?')) {
      const original = problem?.starterCode?.[language] || DEFAULT_STARTER_CODES[language] || '';
      setCode(original);
      if (problem) {
        localStorage.removeItem(`codearena_draft_${problem.slug}_${language}`);
      }
    }
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(code);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  // Socket listener for judging progress
  useEffect(() => {
    if (!socket) return;

    socket.on('submission:progress', (data) => {
      setJudgingProgress(data);
    });

    socket.on('submission:judged', (data) => {
      setIsSubmitting(false);
      setJudgingProgress(null);
      setSubmissionResult(data);
      setConsoleTab('results');
      if (data.verdict === 'Accepted') {
        triggerAcceptedConfetti();
      }
    });

    return () => {
      socket.off('submission:progress');
      socket.off('submission:judged');
    };
  }, [socket]);

  // Run Sample Code (Interactive Test)
  const handleRunCode = async () => {
    if (!problem || !code.trim()) return;
    setIsRunning(true);
    setConsoleTab('results');
    setSubmissionResult(null);

    try {
      const res = await api.post('/submissions/run', {
        problemId: problem._id,
        code,
        language,
        customInput: useCustomInput ? customInput : undefined
      });
      setRunResults(res.data.results);
    } catch (err) {
      setRunResults({
        verdict: 'Internal Error',
        error: err.response?.data?.message || err.message,
        testCases: []
      });
    } finally {
      setIsRunning(false);
    }
  };

  // Submit Code (Full Judge against Hidden Cases)
  const handleSubmitCode = async () => {
    if (!isAuthenticated) {
      alert('Please log in to submit your solution for evaluation.');
      return;
    }
    if (!problem || !code.trim()) return;

    setIsSubmitting(true);
    setConsoleTab('results');
    setRunResults(null);
    setSubmissionResult(null);
    setJudgingProgress({ status: 'Connecting to sandbox execution engine...' });

    try {
      const res = await api.post('/submissions/submit', {
        problemId: problem._id,
        code,
        language
      });
      // Submission queued, socket will emit updates
    } catch (err) {
      setIsSubmitting(false);
      setJudgingProgress(null);
      setSubmissionResult({
        verdict: 'Internal Error',
        errorDetails: err.response?.data?.message || err.message
      });
    }
  };

  if (loading) {
    return (
      <div className="h-[calc(100vh-4rem)] flex items-center justify-center bg-[#0b0f19] text-slate-400">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-500 mr-3" />
        <span>Loading problem workspace...</span>
      </div>
    );
  }

  if (!problem) {
    return (
      <div className="h-[calc(100vh-4rem)] flex flex-col items-center justify-center bg-[#0b0f19] text-slate-400">
        <h2 className="text-xl font-bold text-white mb-2">Problem Not Found</h2>
        <Link to="/problems" className="text-indigo-400 hover:underline">
          Return to problem library
        </Link>
      </div>
    );
  }

  return (
    <div className={`flex flex-col bg-[#0b0f19] ${isFullscreen ? 'fixed inset-0 z-50' : 'h-[calc(100vh-4rem)]'}`}>
      
      {/* Workspace Top Toolbar */}
      <div className="h-12 border-b border-slate-800 bg-slate-950 px-4 flex items-center justify-between">
        
        {/* Left: Problem title badge */}
        <div className="flex items-center space-x-3">
          <Link
            to="/problems"
            className="text-xs font-medium text-slate-400 hover:text-white flex items-center space-x-1"
          >
            <span>Problems</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>
          <span className="font-bold text-sm text-slate-200">
            {problem.problemNumber}. {problem.title}
          </span>
          <DifficultyBadge difficulty={problem.difficulty} />
        </div>

        {/* Right: Actions */}
        <div className="flex items-center space-x-2">
          
          {/* Run Code Button */}
          <button
            onClick={handleRunCode}
            disabled={isRunning || isSubmitting}
            className="px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center space-x-1.5 transition-all disabled:opacity-50"
          >
            {isRunning ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-400" />
            ) : (
              <Play className="w-3.5 h-3.5 text-indigo-400 fill-indigo-400" />
            )}
            <span>{isRunning ? 'Running...' : 'Run'}</span>
          </button>

          {/* Submit Button */}
          <button
            onClick={handleSubmitCode}
            disabled={isRunning || isSubmitting}
            className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center space-x-1.5 shadow-sm shadow-emerald-600/30 transition-all disabled:opacity-50"
          >
            {isSubmitting ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin text-white" />
            ) : (
              <Send className="w-3.5 h-3.5" />
            )}
            <span>{isSubmitting ? 'Judging...' : 'Submit'}</span>
          </button>

          {/* Fullscreen Toggle */}
          <button
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
            title="Toggle Fullscreen"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>

        </div>
      </div>

      {/* Main Split Panels */}
      <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
        
        {/* Left Panel: Problem Statement, Editorial, Submissions */}
        <div className="w-full md:w-1/2 flex flex-col border-r border-slate-800 bg-[#0c101b] overflow-hidden">
          
          {/* Tabs */}
          <div className="flex items-center border-b border-slate-800 bg-slate-950/60 px-2">
            <button
              onClick={() => setActiveTab('statement')}
              className={`px-3 py-2 text-xs font-semibold flex items-center space-x-1.5 border-b-2 transition-colors ${
                activeTab === 'statement'
                  ? 'border-indigo-500 text-indigo-400 bg-slate-900/40'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Description</span>
            </button>

            <button
              onClick={() => setActiveTab('editorial')}
              className={`px-3 py-2 text-xs font-semibold flex items-center space-x-1.5 border-b-2 transition-colors ${
                activeTab === 'editorial'
                  ? 'border-indigo-500 text-indigo-400 bg-slate-900/40'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>Editorial</span>
            </button>

            <button
              onClick={() => setActiveTab('submissions')}
              className={`px-3 py-2 text-xs font-semibold flex items-center space-x-1.5 border-b-2 transition-colors ${
                activeTab === 'submissions'
                  ? 'border-indigo-500 text-indigo-400 bg-slate-900/40'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <History className="w-3.5 h-3.5" />
              <span>Submissions ({recentSubmissions.length})</span>
            </button>
          </div>

          {/* Tab Content */}
          <div className="flex-1 overflow-y-auto p-5 text-sm leading-relaxed text-slate-300">
            
            {/* Statement Tab */}
            {activeTab === 'statement' && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-xl font-bold text-white mb-2">
                    {problem.problemNumber}. {problem.title}
                  </h2>
                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {problem.tags?.map((t) => (
                      <span
                        key={t}
                        className="px-2 py-0.5 rounded text-[10px] bg-slate-800 text-slate-300 border border-slate-700/60"
                      >
                        {t}
                      </span>
                    ))}
                    <span className="px-2 py-0.5 rounded text-[10px] bg-indigo-950/60 text-indigo-300 border border-indigo-800/40">
                      Time: {problem.timeLimit}s • Mem: {problem.memoryLimit}MB
                    </span>
                  </div>
                </div>

                {/* Description */}
                <div className="prose prose-invert max-w-none text-slate-300 text-xs sm:text-sm whitespace-pre-line leading-relaxed">
                  {problem.description}
                </div>

                {/* Input Format */}
                <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800/80">
                  <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider mb-1.5">
                    Input Format
                  </h4>
                  <p className="text-xs text-slate-300 whitespace-pre-line leading-relaxed">
                    {problem.inputFormat}
                  </p>
                </div>

                {/* Output Format */}
                <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800/80">
                  <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider mb-1.5">
                    Output Format
                  </h4>
                  <p className="text-xs text-slate-300 whitespace-pre-line leading-relaxed">
                    {problem.outputFormat}
                  </p>
                </div>

                {/* Constraints */}
                <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800/80">
                  <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider mb-1.5">
                    Constraints
                  </h4>
                  <pre className="text-xs font-mono text-slate-300 whitespace-pre-line">
                    {problem.constraints}
                  </pre>
                </div>

                {/* Sample Test Cases */}
                <div>
                  <h4 className="text-sm font-bold text-white mb-3">Sample Test Cases</h4>
                  <div className="space-y-4">
                    {problem.sampleTestCases?.map((sample, idx) => (
                      <div
                        key={idx}
                        className="rounded-xl bg-slate-900/80 border border-slate-800 overflow-hidden"
                      >
                        <div className="px-3 py-1.5 bg-slate-950/80 border-b border-slate-800 text-xs font-semibold text-slate-400">
                          Example {idx + 1}
                        </div>
                        <div className="p-3 space-y-3 font-mono text-xs">
                          <div>
                            <span className="text-slate-500 block mb-1">Input:</span>
                            <pre className="p-2 bg-slate-950 rounded border border-slate-800/60 text-slate-200">
                              {sample.input}
                            </pre>
                          </div>
                          <div>
                            <span className="text-slate-500 block mb-1">Output:</span>
                            <pre className="p-2 bg-slate-950 rounded border border-slate-800/60 text-emerald-400">
                              {sample.output}
                            </pre>
                          </div>
                          {sample.explanation && (
                            <div className="font-sans text-xs text-slate-400">
                              <strong className="text-slate-300">Explanation: </strong>
                              {sample.explanation}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            )}

            {/* Editorial Tab */}
            {activeTab === 'editorial' && (
              <div className="space-y-4">
                <h3 className="text-lg font-bold text-white">Editorial & Algorithmic Analysis</h3>
                {problem.editorial ? (
                  <div className="prose prose-invert max-w-none text-xs sm:text-sm whitespace-pre-line leading-relaxed">
                    {problem.editorial}
                  </div>
                ) : (
                  <p className="text-xs text-slate-500">No editorial published for this problem yet.</p>
                )}
              </div>
            )}

            {/* Submissions Tab */}
            {activeTab === 'submissions' && (
              <div className="space-y-3">
                <h3 className="text-sm font-bold text-white">Your Recent Submissions</h3>
                {recentSubmissions.length === 0 ? (
                  <p className="text-xs text-slate-500 py-6 text-center">
                    No submissions recorded yet for this problem.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {recentSubmissions.map((sub) => (
                      <Link
                        key={sub._id}
                        to={`/submissions/${sub._id}`}
                        className="block p-3 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 transition-all"
                      >
                        <div className="flex items-center justify-between mb-1.5">
                          <VerdictBadge verdict={sub.verdict} size="sm" />
                          <span className="text-[11px] text-slate-500">
                            {new Date(sub.createdAt).toLocaleDateString()} {new Date(sub.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-xs font-mono text-slate-400">
                          <span>{sub.language.toUpperCase()}</span>
                          <span>{sub.executionTime} ms • {Math.round(sub.memory || 0)} KB</span>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            )}

          </div>
        </div>

        {/* Right Panel: Monaco Editor + Console / Results */}
        <div className="w-full md:w-1/2 flex flex-col bg-[#0f1422] overflow-hidden">
          
          {/* Editor Header Toolbar */}
          <div className="h-10 border-b border-slate-800 bg-slate-950 px-3 flex items-center justify-between">
            
            {/* Language Selector */}
            <div className="flex items-center space-x-2">
              <Code2 className="w-3.5 h-3.5 text-indigo-400" />
              <select
                value={language}
                onChange={(e) => handleLanguageChange(e.target.value)}
                className="bg-slate-900 border border-slate-800 rounded px-2 py-0.5 text-xs font-medium text-slate-200 focus:outline-none focus:border-indigo-500"
              >
                <option value="python">Python 3</option>
                <option value="cpp">C++ (GCC 17)</option>
                <option value="java">Java (OpenJDK)</option>
                <option value="javascript">JavaScript (Node)</option>
              </select>
            </div>

            {/* Editor Utilities */}
            <div className="flex items-center space-x-2">
              
              {/* Font Size */}
              <select
                value={fontSize}
                onChange={(e) => setFontSize(Number(e.target.value))}
                className="bg-slate-900 border border-slate-800 rounded px-1.5 py-0.5 text-[11px] text-slate-400 focus:outline-none"
              >
                <option value={12}>12px</option>
                <option value={14}>14px</option>
                <option value={16}>16px</option>
                <option value={18}>18px</option>
              </select>

              {/* Reset Code */}
              <button
                onClick={handleResetCode}
                className="p-1 rounded text-slate-400 hover:text-white hover:bg-slate-800"
                title="Reset to starter code"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>

              {/* Copy Code */}
              <button
                onClick={handleCopyCode}
                className="p-1 rounded text-slate-400 hover:text-white hover:bg-slate-800"
                title="Copy code"
              >
                {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              </button>

            </div>
          </div>

          {/* Monaco Editor Canvas */}
          <div className="flex-1 relative">
            <Editor
              height="100%"
              language={language === 'cpp' ? 'cpp' : language === 'python' ? 'python' : language}
              theme={editorTheme}
              value={code}
              onChange={handleEditorChange}
              onMount={(editor) => {
                editorRef.current = editor;
              }}
              options={{
                fontSize: fontSize,
                fontFamily: "'Fira Code', 'JetBrains Mono', Consolas, monospace",
                minimap: { enabled: false },
                scrollBeyondLastLine: false,
                lineNumbers: 'on',
                roundedSelection: false,
                bracketPairColorization: { enabled: true },
                automaticLayout: true,
                tabSize: 4
              }}
            />
          </div>

          {/* Bottom Console Panel */}
          <div className="h-64 border-t border-slate-800 bg-[#090d16] flex flex-col">
            
            {/* Console Toolbar */}
            <div className="h-9 border-b border-slate-800 bg-slate-950 px-3 flex items-center justify-between">
              
              <div className="flex items-center space-x-1">
                <button
                  onClick={() => setConsoleTab('testcases')}
                  className={`px-3 py-1 rounded text-xs font-semibold transition-colors ${
                    consoleTab === 'testcases'
                      ? 'bg-slate-800 text-white'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Test Cases
                </button>
                <button
                  onClick={() => setConsoleTab('results')}
                  className={`px-3 py-1 rounded text-xs font-semibold flex items-center space-x-1 transition-colors ${
                    consoleTab === 'results'
                      ? 'bg-slate-800 text-white'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <span>Results</span>
                  {(submissionResult || runResults) && (
                    <span className="w-2 h-2 rounded-full bg-indigo-400"></span>
                  )}
                </button>
              </div>

              {consoleTab === 'testcases' && (
                <div className="flex items-center space-x-2 text-xs">
                  <label className="flex items-center space-x-1 text-slate-400 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={useCustomInput}
                      onChange={(e) => setUseCustomInput(e.target.checked)}
                      className="rounded bg-slate-800 border-slate-700 text-indigo-600 focus:ring-0"
                    />
                    <span>Custom Input</span>
                  </label>
                </div>
              )}
            </div>

            {/* Console Body */}
            <div className="flex-1 p-3 overflow-y-auto text-xs font-mono">
              
              {/* Test Cases Tab */}
              {consoleTab === 'testcases' && (
                <div>
                  {useCustomInput ? (
                    <div>
                      <span className="text-slate-500 block mb-1">Standard Input (stdin):</span>
                      <textarea
                        value={customInput}
                        onChange={(e) => setCustomInput(e.target.value)}
                        placeholder="Enter standard input..."
                        rows={5}
                        className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-slate-200 focus:outline-none focus:border-indigo-500"
                      />
                    </div>
                  ) : (
                    <div>
                      <div className="flex items-center space-x-2 mb-3">
                        {problem.sampleTestCases?.map((_, idx) => (
                          <button
                            key={idx}
                            onClick={() => setSelectedTestCaseIndex(idx)}
                            className={`px-2.5 py-1 rounded text-xs font-semibold transition-all ${
                              selectedTestCaseIndex === idx
                                ? 'bg-indigo-600 text-white'
                                : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200'
                            }`}
                          >
                            Case {idx + 1}
                          </button>
                        ))}
                      </div>

                      {problem.sampleTestCases?.[selectedTestCaseIndex] && (
                        <div className="space-y-2">
                          <div>
                            <span className="text-slate-500 block mb-1">Input:</span>
                            <pre className="p-2 bg-slate-950 rounded border border-slate-800 text-slate-200">
                              {problem.sampleTestCases[selectedTestCaseIndex].input}
                            </pre>
                          </div>
                          <div>
                            <span className="text-slate-500 block mb-1">Expected Output:</span>
                            <pre className="p-2 bg-slate-950 rounded border border-slate-800 text-emerald-400">
                              {problem.sampleTestCases[selectedTestCaseIndex].output}
                            </pre>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Results Tab */}
              {consoleTab === 'results' && (
                <div>
                  {/* Judging in Progress */}
                  {(isSubmitting || judgingProgress) && (
                    <div className="py-6 flex flex-col items-center justify-center space-y-3 text-slate-300">
                      <Loader2 className="w-8 h-8 animate-spin text-indigo-400" />
                      <p className="font-semibold">{judgingProgress?.status || 'Judging submission...'}</p>
                      {judgingProgress?.total && (
                        <div className="w-48 bg-slate-800 h-2 rounded-full overflow-hidden">
                          <div
                            className="bg-indigo-500 h-full transition-all duration-300"
                            style={{
                              width: `${(judgingProgress.current / judgingProgress.total) * 100}%`
                            }}
                          />
                        </div>
                      )}
                    </div>
                  )}

                  {/* Sample Run Results */}
                  {!isSubmitting && runResults && (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                        <div className="flex items-center space-x-2">
                          <VerdictBadge verdict={runResults.verdict} />
                          <span className="text-slate-400 font-sans text-xs">
                            Runtime: {runResults.executionTime} ms
                          </span>
                        </div>
                      </div>

                      {runResults.error && (
                        <div className="p-2.5 rounded bg-rose-950/40 border border-rose-800/40 text-rose-300 whitespace-pre-wrap">
                          {runResults.error}
                        </div>
                      )}

                      <div className="space-y-3">
                        {runResults.testCases?.map((tc, idx) => (
                          <div
                            key={idx}
                            className={`p-2.5 rounded border ${
                              tc.passed
                                ? 'bg-emerald-950/20 border-emerald-800/30'
                                : 'bg-rose-950/20 border-rose-800/30'
                            }`}
                          >
                            <div className="flex items-center justify-between mb-1">
                              <span className="font-bold text-slate-200">Test Case {tc.caseIndex}</span>
                              <VerdictBadge verdict={tc.verdict} size="sm" />
                            </div>
                            <div className="grid grid-cols-2 gap-2 text-[11px] mt-2">
                              <div>
                                <span className="text-slate-500 block">Actual Output:</span>
                                <pre className="p-1.5 bg-slate-950 rounded text-slate-200 whitespace-pre-wrap">
                                  {tc.actualOutput || '(no output)'}
                                </pre>
                              </div>
                              <div>
                                <span className="text-slate-500 block">Expected Output:</span>
                                <pre className="p-1.5 bg-slate-950 rounded text-emerald-400 whitespace-pre-wrap">
                                  {tc.expectedOutput}
                                </pre>
                              </div>
                            </div>
                            {tc.error && (
                              <div className="mt-2 text-rose-400 text-[11px]">
                                Error: {tc.error}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Submission Verdict Results */}
                  {!isSubmitting && submissionResult && (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                        <div className="flex items-center space-x-3">
                          <VerdictBadge verdict={submissionResult.verdict} size="md" />
                          <span className="text-slate-300 font-sans text-xs">
                            Passed {submissionResult.passedCases} / {submissionResult.totalCases} test cases
                          </span>
                        </div>
                        <div className="text-slate-400 text-xs">
                          {submissionResult.executionTime} ms • {Math.round(submissionResult.memory || 0)} KB
                        </div>
                      </div>

                      {submissionResult.errorDetails && (
                        <div className="p-3 rounded bg-rose-950/40 border border-rose-800/40 text-rose-300 whitespace-pre-wrap">
                          {submissionResult.errorDetails}
                        </div>
                      )}

                      {submissionResult.verdict === 'Accepted' && (
                        <div className="p-3 rounded bg-emerald-950/30 border border-emerald-800/40 text-emerald-300 flex items-center space-x-2">
                          <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                          <span>Congratulations! Your solution passed all hidden test cases.</span>
                        </div>
                      )}
                    </div>
                  )}

                  {!isRunning && !isSubmitting && !runResults && !submissionResult && (
                    <div className="py-8 text-center text-slate-500 font-sans">
                      Click "Run" to test with sample inputs, or "Submit" to judge your solution.
                    </div>
                  )}
                </div>
              )}

            </div>
          </div>

        </div>

      </div>

    </div>
  );
};
