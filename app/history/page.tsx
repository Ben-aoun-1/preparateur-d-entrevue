'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Home, ArrowRight, Calendar, Briefcase } from 'lucide-react';
import { InterviewSession } from '@/types';

export default function HistoryPage() {
  const [interviews, setInterviews] = useState<InterviewSession[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchInterviews = async () => {
      try {
        const response = await fetch('/api/interviews');
        if (!response.ok) {
          throw new Error('Failed to fetch interviews');
        }

        const data = await response.json();
        setInterviews(data);
        setIsLoading(false);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load history');
        setIsLoading(false);
      }
    };

    fetchInterviews();
  }, []);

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
            <h1 className="text-2xl font-bold text-gray-900">Interview History</h1>
            <Link
              href="/"
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
            >
              <Home className="w-4 h-4" />
              Home
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {isLoading && (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600 text-lg">Loading history...</p>
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
            <p className="text-red-700">{error}</p>
          </div>
        )}

        {!isLoading && !error && interviews.length === 0 && (
          <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
            <div className="mb-6">
              <Briefcase className="w-16 h-16 text-gray-300 mx-auto" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              No Interviews Yet
            </h2>
            <p className="text-gray-600 mb-6">
              Start your first interview to see your history here
            </p>
            <Link
              href="/"
              className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition-colors"
            >
              Start First Interview
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}

        {!isLoading && !error && interviews.length > 0 && (
          <div>
            <div className="mb-6 flex items-center justify-between">
              <p className="text-gray-600">
                Total Interviews: <span className="font-semibold">{interviews.length}</span>
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {interviews.map((interview) => (
                <Link
                  key={interview.id}
                  href={`/interview/${interview.id}/summary`}
                  className="group bg-white p-6 rounded-2xl shadow-md hover:shadow-xl border-2 border-gray-100 hover:border-blue-300 transition-all"
                >
                  {/* Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <h3 className="text-lg font-bold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">
                        {interview.jobRole}
                      </h3>
                      <div className="flex items-center gap-2 text-sm text-gray-500">
                        <Calendar className="w-4 h-4" />
                        {new Date(interview.createdAt).toLocaleDateString()}
                      </div>
                    </div>

                    {interview.overallScore && (
                      <div
                        className={`px-4 py-2 rounded-lg ${getScoreBgColor(
                          interview.overallScore
                        )}`}
                      >
                        <p
                          className={`text-2xl font-bold ${getScoreColor(
                            interview.overallScore
                          )}`}
                        >
                          {interview.overallScore.toFixed(1)}
                          <span className="text-sm">/10</span>
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Details */}
                  <div className="space-y-2 mb-4">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600">Mode:</span>
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-semibold ${
                          interview.mode === 'text'
                            ? 'bg-blue-100 text-blue-700'
                            : 'bg-purple-100 text-purple-700'
                        }`}
                      >
                        {interview.mode === 'text' ? 'Text' : 'Voice'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600">Questions:</span>
                      <span className="font-semibold text-gray-900">
                        {interview.questions?.length || 0} / 5
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600">Status:</span>
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-semibold ${
                          interview.status === 'completed'
                            ? 'bg-green-100 text-green-700'
                            : 'bg-yellow-100 text-yellow-700'
                        }`}
                      >
                        {interview.status === 'completed' ? 'Completed' : 'In Progress'}
                      </span>
                    </div>
                  </div>

                  {/* View Button */}
                  <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                    <span className="text-sm font-medium text-blue-600 group-hover:text-blue-700">
                      View Details
                    </span>
                    <ArrowRight className="w-4 h-4 text-blue-600 group-hover:translate-x-1 transition-transform" />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
