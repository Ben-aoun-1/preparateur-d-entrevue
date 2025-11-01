'use client';

import { useState, useEffect } from 'react';
import { use } from 'react';
import { useRouter } from 'next/navigation';
import QuestionDisplay from '@/components/QuestionDisplay';
import TextAnswerInput from '@/components/TextAnswerInput';
import VoiceRecorder from '@/components/VoiceRecorder';
import FeedbackDisplay from '@/components/FeedbackDisplay';
import { InterviewMode, InterviewPhase, QuestionData, EvaluationResponse } from '@/types';

export default function InterviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = use(params);
  const router = useRouter();

  const [mode, setMode] = useState<InterviewMode | null>(null);
  const [phase, setPhase] = useState<InterviewPhase>('question');
  const [currentQuestion, setCurrentQuestion] = useState<QuestionData | null>(null);
  const [currentAnswer, setCurrentAnswer] = useState('');
  const [evaluation, setEvaluation] = useState<EvaluationResponse | null>(null);
  const [questionNumber, setQuestionNumber] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch interview details on mount
  useEffect(() => {
    const fetchInterviewDetails = async () => {
      try {
        const response = await fetch(`/api/interview/${resolvedParams.id}`);
        if (!response.ok) {
          throw new Error('Failed to fetch interview');
        }

        const data = await response.json();
        setMode(data.mode);

        // Get the first unanswered question or the latest question
        const latestQuestion = data.questions[data.questions.length - 1];
        setCurrentQuestion(latestQuestion);
        setQuestionNumber(latestQuestion.order);

        // If question already has an answer and feedback, show feedback
        if (latestQuestion.answerText && latestQuestion.feedback) {
          const feedbackData = JSON.parse(latestQuestion.feedback);
          setEvaluation({
            structureScore: latestQuestion.structureScore,
            relevanceScore: latestQuestion.relevanceScore,
            toneScore: latestQuestion.toneScore,
            overallScore: latestQuestion.overallScore,
            suggestions: feedbackData.suggestions || [],
          });
          setPhase('feedback');
        } else if (latestQuestion.answerText) {
          setPhase('answering');
        }

        setIsLoading(false);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load interview');
        setIsLoading(false);
      }
    };

    fetchInterviewDetails();
  }, [resolvedParams.id]);

  const handleAnswerSubmit = async (answer: string) => {
    if (!currentQuestion) return;

    setCurrentAnswer(answer);
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/interview/${resolvedParams.id}/answer`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          questionId: currentQuestion.id,
          answerText: answer,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to submit answer');
      }

      const data = await response.json();
      setEvaluation(data.evaluation);
      setPhase('feedback');
      setIsLoading(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit answer');
      setIsLoading(false);
    }
  };

  const handleContinue = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/interview/${resolvedParams.id}/next-question`, {
        method: 'POST',
      });

      if (!response.ok) {
        throw new Error('Failed to get next question');
      }

      const data = await response.json();

      if (data.completed) {
        // Interview is complete, redirect to summary
        router.push(`/interview/${resolvedParams.id}/summary`);
      } else {
        // Set up next question
        setCurrentQuestion(data.nextQuestion);
        setQuestionNumber(data.nextQuestion.order);
        setCurrentAnswer('');
        setEvaluation(null);
        setPhase('question');
        setIsLoading(false);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to continue');
      setIsLoading(false);
    }
  };

  if (isLoading && !currentQuestion) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 text-lg">Loading interview...</p>
        </div>
      </div>
    );
  }

  if (error && !currentQuestion) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center">
        <div className="bg-white p-8 rounded-2xl shadow-lg max-w-md">
          <h2 className="text-2xl font-bold text-red-600 mb-4">Error</h2>
          <p className="text-gray-600 mb-6">{error}</p>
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm">
        <div className="mx-auto max-w-4xl px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <h1 className="text-xl font-bold text-gray-900">Interview in Progress</h1>
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-600">
                Question {questionNumber} of 5
              </span>
              <span
                className={`px-3 py-1 rounded-full text-xs font-semibold ${
                  mode === 'text'
                    ? 'bg-blue-100 text-blue-700'
                    : 'bg-purple-100 text-purple-700'
                }`}
              >
                {mode === 'text' ? 'Text Mode' : 'Voice Mode'}
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
            {error}
          </div>
        )}

        {/* Question Display */}
        {currentQuestion && phase === 'question' && (
          <QuestionDisplay
            question={currentQuestion.questionText}
            questionNumber={questionNumber}
            mode={mode!}
            onAudioReady={() => setPhase('answering')}
          />
        )}

        {/* Answer Input */}
        {phase === 'answering' && !isLoading && (
          <div className="mt-8">
            {mode === 'text' ? (
              <TextAnswerInput onSubmit={handleAnswerSubmit} />
            ) : (
              <VoiceRecorder
                interviewId={resolvedParams.id}
                onTranscriptReceived={handleAnswerSubmit}
              />
            )}
          </div>
        )}

        {/* Feedback Display */}
        {phase === 'feedback' && evaluation && (
          <FeedbackDisplay
            evaluation={evaluation}
            mode={mode!}
            onContinue={handleContinue}
            isLoading={isLoading}
          />
        )}

        {/* Loading State */}
        {isLoading && phase !== 'question' && (
          <div className="mt-12 text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-4 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">
              {phase === 'answering' ? 'Evaluating your answer...' : 'Loading...'}
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
