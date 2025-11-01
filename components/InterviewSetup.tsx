'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { MessageSquare, Mic } from 'lucide-react';
import { InterviewMode, JOB_ROLES, JobRole } from '@/types';

export default function InterviewSetup() {
  const router = useRouter();
  const [selectedMode, setSelectedMode] = useState<InterviewMode | null>(null);
  const [selectedRole, setSelectedRole] = useState<JobRole | ''>('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleStartInterview = async () => {
    if (!selectedMode || !selectedRole) {
      setError('Please select both a mode and a job role');
      return;
    }

    setError(null);
    setIsLoading(true);

    try {
      const response = await fetch('/api/interview/start', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          mode: selectedMode,
          jobRole: selectedRole,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to start interview');
      }

      const data = await response.json();
      router.push(`/interview/${data.interviewId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      {/* Mode Selection */}
      <div className="mb-12">
        <h3 className="text-2xl font-bold text-gray-900 mb-6 text-center">
          Choose Your Interview Mode
        </h3>
        <div className="grid md:grid-cols-2 gap-6">
          {/* Text Mode Card */}
          <button
            onClick={() => setSelectedMode('text')}
            className={`p-8 rounded-2xl border-2 transition-all text-left hover:shadow-lg ${
              selectedMode === 'text'
                ? 'border-blue-500 bg-blue-50 shadow-lg'
                : 'border-gray-200 bg-white hover:border-blue-300'
            }`}
          >
            <div className="flex items-center gap-4 mb-4">
              <div
                className={`p-3 rounded-full ${
                  selectedMode === 'text'
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-100 text-gray-600'
                }`}
              >
                <MessageSquare className="w-8 h-8" />
              </div>
              <h4 className="text-2xl font-bold text-gray-900">Text Mode</h4>
            </div>
            <p className="text-gray-600 leading-relaxed">
              Type your questions and answers. Perfect for thoughtful responses
              and when you want to take your time crafting answers.
            </p>
            <ul className="mt-4 space-y-2 text-sm text-gray-500">
              <li>• Read questions at your own pace</li>
              <li>• Type detailed responses</li>
              <li>• Edit before submitting</li>
            </ul>
          </button>

          {/* Voice Mode Card */}
          <button
            onClick={() => setSelectedMode('voice')}
            className={`p-8 rounded-2xl border-2 transition-all text-left hover:shadow-lg ${
              selectedMode === 'voice'
                ? 'border-purple-500 bg-purple-50 shadow-lg'
                : 'border-gray-200 bg-white hover:border-purple-300'
            }`}
          >
            <div className="flex items-center gap-4 mb-4">
              <div
                className={`p-3 rounded-full ${
                  selectedMode === 'voice'
                    ? 'bg-purple-500 text-white'
                    : 'bg-gray-100 text-gray-600'
                }`}
              >
                <Mic className="w-8 h-8" />
              </div>
              <h4 className="text-2xl font-bold text-gray-900">Voice Mode</h4>
            </div>
            <p className="text-gray-600 leading-relaxed">
              Speak naturally like a real interview. Questions are read to you,
              and you respond by speaking. More immersive experience.
            </p>
            <ul className="mt-4 space-y-2 text-sm text-gray-500">
              <li>• Listen to spoken questions</li>
              <li>• Speak your responses naturally</li>
              <li>• Hear feedback read aloud</li>
            </ul>
          </button>
        </div>
      </div>

      {/* Job Role Selection */}
      {selectedMode && (
        <div className="mb-8 animate-fadeIn">
          <h3 className="text-2xl font-bold text-gray-900 mb-6 text-center">
            Select Your Target Role
          </h3>
          <div className="bg-white p-6 rounded-2xl border-2 border-gray-200 shadow-sm">
            <label
              htmlFor="jobRole"
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              Job Role
            </label>
            <select
              id="jobRole"
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value as JobRole)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-base"
            >
              <option value="">-- Select a role --</option>
              {JOB_ROLES.map((role) => (
                <option key={role} value={role}>
                  {role}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-center">
          {error}
        </div>
      )}

      {/* Start Button */}
      {selectedMode && selectedRole && (
        <div className="text-center animate-fadeIn">
          <button
            onClick={handleStartInterview}
            disabled={isLoading}
            className={`px-12 py-4 rounded-full text-lg font-semibold text-white transition-all shadow-lg hover:shadow-xl ${
              selectedMode === 'text'
                ? 'bg-blue-600 hover:bg-blue-700'
                : 'bg-purple-600 hover:bg-purple-700'
            } ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            {isLoading ? 'Starting Interview...' : 'Start Interview'}
          </button>
          <p className="mt-4 text-sm text-gray-500">
            You will answer 5 questions with instant feedback
          </p>
        </div>
      )}
    </div>
  );
}
