'use client';

import { useState, useEffect } from 'react';
import { use } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Home, BarChart3, CheckCircle2 } from 'lucide-react';
import { InterviewSession } from '@/types';

export default function SummaryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = use(params);
  const router = useRouter();
  const [interview, setInterview] = useState<InterviewSession | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchInterview = async () => {
      try {
        const response = await fetch(`/api/interview/${resolvedParams.id}`);
        if (!response.ok) {
          throw new Error('Failed to fetch interview');
        }

        const data = await response.json();
        setInterview(data);
        setIsLoading(false);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load summary');
        setIsLoading(false);
      }
    };

    fetchInterview();
  }, [resolvedParams.id]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 text-lg">Loading summary...</p>
        </div>
      </div>
    );
  }

  if (error || !interview) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center">
        <div className="bg-white p-8 rounded-2xl shadow-lg max-w-md">
          <h2 className="text-2xl font-bold text-red-600 mb-4">Error</h2>
          <p className="text-gray-600 mb-6">{error || 'Interview not found'}</p>
          <button
            onClick={() => router.push('/')}
            className="w-full px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  const getScoreColor = (score: number | null | undefined) => {
    if (!score) return 'text-gray-400';
    if (score >= 8) return 'text-green-600';
    if (score >= 6) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreBgColor = (score: number | null | undefined) => {
    if (!score) return 'bg-gray-100';
    if (score >= 8) return 'bg-green-100';
    if (score >= 6) return 'bg-yellow-100';
    return 'bg-red-100';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-gray-900">Interview Summary</h1>
            <div className="flex items-center gap-2">
              <Link
                href="/history"
                className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors flex items-center gap-2"
              >
                <BarChart3 className="w-4 h-4" />
                History
              </Link>
              <Link
                href="/"
                className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors flex items-center gap-2"
              >
                <Home className="w-4 h-4" />
                Home
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        {/* Completion Banner */}
        <div className="bg-gradient-to-r from-green-500 to-emerald-500 text-white p-8 rounded-2xl shadow-lg mb-8 text-center">
          <CheckCircle2 className="w-16 h-16 mx-auto mb-4" />
          <h2 className="text-3xl font-bold mb-2">Interview Complete!</h2>
          <p className="text-green-100">
            You've successfully completed your {interview.jobRole} interview
          </p>
        </div>

        {/* Overall Score Card */}
        <div
          className={`mb-8 p-8 rounded-2xl shadow-lg ${getScoreBgColor(
            interview.overallScore
          )}`}
        >
          <div className="text-center">
            <p className="text-sm font-medium text-gray-600 mb-2 uppercase tracking-wide">
              Overall Performance Score
            </p>
            <p
              className={`text-6xl font-bold ${getScoreColor(
                interview.overallScore
              )}`}
            >
              {interview.overallScore?.toFixed(1) || 'N/A'}
              <span className="text-3xl">/10</span>
            </p>
            <div className="mt-4 flex items-center justify-center gap-6 text-sm text-gray-600">
              <span className="flex items-center gap-2">
                <span className="font-medium">Role:</span> {interview.jobRole}
              </span>
              <span className="flex items-center gap-2">
                <span className="font-medium">Mode:</span>{' '}
                {interview.mode === 'text' ? 'Text' : 'Voice'}
              </span>
              <span className="flex items-center gap-2">
                <span className="font-medium">Date:</span>{' '}
                {new Date(interview.createdAt).toLocaleDateString()}
              </span>
            </div>
          </div>
        </div>

        {/* Questions & Answers */}
        <div className="space-y-6">
          <h3 className="text-2xl font-bold text-gray-900 mb-6">
            Question-by-Question Review
          </h3>

          {interview.questions.map((question, index) => {
            const feedback = question.feedback
              ? JSON.parse(question.feedback)
              : null;

            return (
              <div
                key={question.id}
                className="bg-white p-6 rounded-2xl shadow-md border border-gray-200"
              >
                {/* Question Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <span className="inline-block px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-semibold mb-2">
                      Question {question.order}
                    </span>
                    <h4 className="text-lg font-bold text-gray-900">
                      {question.questionText}
                    </h4>
                  </div>
                  <div
                    className={`ml-4 px-4 py-2 rounded-lg ${getScoreBgColor(
                      question.overallScore
                    )}`}
                  >
                    <p
                      className={`text-2xl font-bold ${getScoreColor(
                        question.overallScore
                      )}`}
                    >
                      {question.overallScore?.toFixed(1) || 'N/A'}
                      <span className="text-sm">/10</span>
                    </p>
                  </div>
                </div>

                {/* Answer */}
                <div className="mb-4">
                  <p className="text-sm font-semibold text-gray-700 mb-2">
                    Your Answer:
                  </p>
                  <p className="text-gray-600 leading-relaxed bg-gray-50 p-4 rounded-lg">
                    {question.answerText || 'No answer provided'}
                  </p>
                </div>

                {/* Scores Breakdown */}
                {question.structureScore !== null && (
                  <div className="grid grid-cols-3 gap-4 mb-4">
                    <div className="text-center p-3 bg-gray-50 rounded-lg">
                      <p className="text-xs text-gray-500 mb-1">Structure</p>
                      <p className={`text-xl font-bold ${getScoreColor(question.structureScore)}`}>
                        {question.structureScore}/10
                      </p>
                    </div>
                    <div className="text-center p-3 bg-gray-50 rounded-lg">
                      <p className="text-xs text-gray-500 mb-1">Relevance</p>
                      <p className={`text-xl font-bold ${getScoreColor(question.relevanceScore)}`}>
                        {question.relevanceScore}/10
                      </p>
                    </div>
                    <div className="text-center p-3 bg-gray-50 rounded-lg">
                      <p className="text-xs text-gray-500 mb-1">Tone</p>
                      <p className={`text-xl font-bold ${getScoreColor(question.toneScore)}`}>
                        {question.toneScore}/10
                      </p>
                    </div>
                  </div>
                )}

                {/* Suggestions */}
                {feedback && feedback.suggestions && (
                  <div>
                    <p className="text-sm font-semibold text-gray-700 mb-2">
                      Improvement Suggestions:
                    </p>
                    <ul className="space-y-2">
                      {feedback.suggestions.map(
                        (suggestion: string, idx: number) => (
                          <li
                            key={idx}
                            className="flex items-start gap-2 text-sm text-gray-600"
                          >
                            <CheckCircle2 className="w-4 h-4 text-blue-500 flex-shrink-0 mt-0.5" />
                            <span>{suggestion}</span>
                          </li>
                        )
                      )}
                    </ul>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Action Buttons */}
        <div className="mt-12 flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/"
            className="px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold text-center transition-colors"
          >
            Start New Interview
          </Link>
          <Link
            href="/history"
            className="px-8 py-4 bg-white hover:bg-gray-50 text-gray-700 border-2 border-gray-200 rounded-lg font-semibold text-center transition-colors"
          >
            View All Interviews
          </Link>
        </div>
      </main>
    </div>
  );
}
