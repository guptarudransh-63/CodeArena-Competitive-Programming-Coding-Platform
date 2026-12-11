import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import Editor from '@monaco-editor/react';
import {
  Code2,
  Clock,
  Cpu,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Copy,
  Check,
  ChevronLeft,
  ShieldCheck,
  Loader2
} from 'lucide-react';
import api from '../services/api';
import { VerdictBadge } from '../components/VerdictBadge';
import { useAuth } from '../context/AuthContext';

export const SubmissionDetail = () => {
  const { id } = useParams();
  const { user, isAdmin } = useAuth();

  const [submission, setSubmission] = useState(null);
  const [canViewCode, setCanViewCode] = useState(true);
  const [loading, setLoading] = useState(true);
  const [rejudging, setRejudging] = useState(false);
  const [isCopied, setIsCopied] = useState(false);

  useEffect(() => {
    fetchSubmission();
  }, [id]);

  const fetchSubmission = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/submissions/${id}`);
      setSubmission(res.data.submission);
      setCanViewCode(res.data.canViewCode);
    } catch (err) {
      console.error('Failed to load submission:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleRejudge = async () => {
    if (!isAdmin) return;
    setRejudging(true);
    try {
      await api.post(`/submissions/${id}/rejudge`);
      setTimeout(fetchSubmission, 2000);
    } catch (err) {
      alert('Rejudge failed: ' + err.message);
    } finally {
      setRejudging(false);
    }
  };

  const handleCopyCode = () => {
    if (submission?.code) {
      navigator.clipboard.writeText(submission.code);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    }
  };

  if (loading) {
    return (
      <div className="h-[calc(100vh-4rem)] flex items-center justify-center bg-[#0b0f19] text-slate-400">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-500 mr-3" />
        <span>Loading submission details...</span>
      </div>
    );
  }

  if (!submission) {
    return (
      <div className="h-[calc(100vh-4rem)] flex flex-col items-center justify-center bg-[#0b0f19] text-slate-400">
        <h2 className="text-xl font-bold text-white mb-2">Submission Not Found</h2>
        <Link to="/submissions" className="text-indigo-400 hover:underline">
          Back to submissions
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      
      {/* Top Navigation */}
      <div className="flex items-center justify-between mb-6">
        <Link
          to="/submissions"
          className="text-xs text-slate-400 hover:text-white flex items-center space-x-1"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Back to Submissions</span>
        </Link>

        {isAdmin && (
          <button
            onClick={handleRejudge}
            disabled={rejudging}
            className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center space-x-1.5 disabled:opacity-50"
          >
            <RotateCcw className={`w-3.5 h-3.5 ${rejudging ? 'animate-spin' : ''}`} />
            <span>{rejudging ? 'Rejudging...' : 'Rejudge Submission'}</span>
          </button>
        )}
      </div>

      {/* Overview Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 mb-6 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-800">
          <div>
            <div className="flex items-center space-x-3 mb-2">
              <VerdictBadge verdict={submission.verdict} size="md" />
              <span className="text-xs font-mono text-slate-400">
                Score: {submission.score} / 100
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-white">
              <Link
                to={`/problems/${submission.problem?.slug}`}
                className="hover:text-indigo-400 transition-colors"
              >
                {submission.problem?.problemNumber}. {submission.problem?.title}
              </Link>
            </h1>
          </div>

          <div className="flex items-center space-x-3">
            <img
              src={submission.user?.avatar || 'https://api.dicebear.com/7.x/bottts/svg?seed=CodeArena'}
              alt={submission.user?.username}
              className="w-10 h-10 rounded-full bg-slate-800 border border-slate-700"
            />
            <div>
              <Link
                to={`/profile/${submission.user?.username}`}
                className="text-sm font-bold text-slate-200 hover:text-indigo-400"
              >
                {submission.user?.username}
              </Link>
              <div className="text-xs text-slate-500">
                Submitted on {new Date(submission.createdAt).toLocaleString()}
              </div>
            </div>
          </div>
        </div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-6">
          <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800">
            <span className="text-xs text-slate-500 block mb-1">Language</span>
            <span className="text-sm font-mono font-bold text-slate-200">
              {submission.language.toUpperCase()}
            </span>
          </div>

          <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800">
            <span className="text-xs text-slate-500 block mb-1">Passed Test Cases</span>
            <span className="text-sm font-mono font-bold text-slate-200">
              {submission.passedCases} / {submission.totalCases}
            </span>
          </div>

          <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800">
            <span className="text-xs text-slate-500 block mb-1">Execution Time</span>
            <span className="text-sm font-mono font-bold text-indigo-400">
              {submission.executionTime} ms
            </span>
          </div>

          <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800">
            <span className="text-xs text-slate-500 block mb-1">Memory Consumed</span>
            <span className="text-sm font-mono font-bold text-cyan-400">
              {Math.round(submission.memory || 0)} KB
            </span>
          </div>
        </div>

        {/* Compiler or Runtime Errors */}
        {submission.errorDetails && (
          <div className="mt-6 p-4 rounded-xl bg-rose-950/30 border border-rose-800/40 text-xs font-mono text-rose-300 whitespace-pre-wrap">
            <h4 className="font-bold text-rose-400 mb-1 flex items-center space-x-1">
              <AlertTriangle className="w-4 h-4" />
              <span>Diagnostic Output:</span>
            </h4>
            {submission.errorDetails}
          </div>
        )}
      </div>

      {/* Submitted Code Viewer */}
      {canViewCode ? (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl mb-6">
          <div className="px-4 py-2.5 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center space-x-2 text-xs font-semibold text-slate-300">
              <Code2 className="w-4 h-4 text-indigo-400" />
              <span>Submitted Source Code</span>
            </div>
            <button
              onClick={handleCopyCode}
              className="p-1 rounded text-slate-400 hover:text-white hover:bg-slate-800 text-xs flex items-center space-x-1"
            >
              {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{isCopied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
          <div className="h-96">
            <Editor
              height="100%"
              language={submission.language === 'cpp' ? 'cpp' : submission.language}
              theme="vs-dark"
              value={submission.code}
              options={{
                readOnly: true,
                fontSize: 13,
                fontFamily: "'Fira Code', 'JetBrains Mono', Consolas, monospace",
                minimap: { enabled: false },
                scrollBeyondLastLine: false,
                lineNumbers: 'on',
                automaticLayout: true
              }}
            />
          </div>
        </div>
      ) : (
        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 text-center text-xs text-slate-500 mb-6">
          Source code is private according to contest & owner settings.
        </div>
      )}

      {/* Test Cases Results Breakdown */}
      {submission.testCaseResults && submission.testCaseResults.length > 0 && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
          <h3 className="text-base font-bold text-white mb-4">Test Cases Evaluation Breakdown</h3>
          <div className="space-y-3">
            {submission.testCaseResults.map((tc, idx) => (
              <div
                key={idx}
                className={`p-3.5 rounded-xl border text-xs font-mono ${
                  tc.passed
                    ? 'bg-emerald-950/20 border-emerald-800/30 text-emerald-300'
                    : 'bg-rose-950/20 border-rose-800/30 text-rose-300'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-2 font-bold">
                    <span>Test Case #{tc.testCaseIndex || idx + 1}</span>
                    <span className="text-[10px] uppercase font-semibold px-2 py-0.5 rounded bg-slate-800 text-slate-400">
                      {tc.isSample ? 'Sample Case' : 'Hidden Case'}
                    </span>
                  </div>
                  <div className="flex items-center space-x-3 text-slate-400">
                    <span>{tc.executionTime || 0} ms</span>
                    <span>{Math.round(tc.memory || 0)} KB</span>
                    <VerdictBadge verdict={tc.verdict} size="sm" />
                  </div>
                </div>

                {tc.isSample && (
                  <div className="grid grid-cols-2 gap-3 mt-2 text-[11px]">
                    <div>
                      <span className="text-slate-500 block mb-0.5">Actual Output:</span>
                      <pre className="p-2 bg-slate-950 rounded text-slate-200 whitespace-pre-wrap">
                        {tc.actualOutput || '(none)'}
                      </pre>
                    </div>
                    <div>
                      <span className="text-slate-500 block mb-0.5">Expected Output:</span>
                      <pre className="p-2 bg-slate-950 rounded text-emerald-400 whitespace-pre-wrap">
                        {tc.expectedOutput}
                      </pre>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
};
