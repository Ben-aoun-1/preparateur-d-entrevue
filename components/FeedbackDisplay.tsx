'use client';

import { useState, useEffect, useRef } from 'react';
import { ArrowRight, CheckCircle2, Volume2, VolumeX } from 'lucide-react';
import { EvaluationResponse, InterviewMode } from '@/types';

interface FeedbackDisplayProps {
  evaluation: EvaluationResponse;
  mode: InterviewMode;
  onContinue: () => void;
  isLoading: boolean;
}

export default function FeedbackDisplay({
  evaluation,
  mode,
  onContinue,
  isLoading,
}: FeedbackDisplayProps) {
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isGeneratingAudio, setIsGeneratingAudio] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const hasGeneratedAudio = useRef(false);

  useEffect(() => {
    // Prevent duplicate audio generation in React Strict Mode
    if (hasGeneratedAudio.current) return;

    if (mode === 'voice') {
      hasGeneratedAudio.current = true;
      generateFeedbackAudio();
    }

    // Cleanup function
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, [evaluation, mode]);

  const generateFeedbackAudio = async () => {
    setIsGeneratingAudio(true);

    const feedbackText = `Your overall score is ${evaluation.overallScore.toFixed(1)} out of 10.
    Structure score: ${evaluation.structureScore}.
    Relevance score: ${evaluation.relevanceScore}.
    Tone score: ${evaluation.toneScore}.
    Here are some suggestions for improvement: ${evaluation.suggestions.join('. ')}`;

    try {
      const response = await fetch('/api/tts/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text: feedbackText }),
      });

      if (!response.ok) {
        throw new Error('Failed to generate audio');
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      setAudioUrl(url);

      // Auto-play in voice mode
      const audio = new Audio(url);
      audioRef.current = audio;

      audio.addEventListener('ended', () => {
        setIsPlaying(false);
      });

      audio.play();
      setIsPlaying(true);
      setIsGeneratingAudio(false);
    } catch (error) {
      console.error('Error generating audio:', error);
      setIsGeneratingAudio(false);
    }
  };

  const toggleAudio = () => {
    if (!audioRef.current || !audioUrl) return;

    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play();
      setIsPlaying(true);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 8) return 'text-green-600';
    if (score >= 6) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreBgColor = (score: number) => {
    if (score >= 8) return 'bg-green-100';
    if (score >= 6) return 'bg-yellow-100';
    return 'bg-red-100';
  };

  const ScoreBar = ({ score, label }: { score: number; label: string }) => (
    <div className="mb-4">
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-medium text-gray-700">{label}</span>
        <span className={`text-lg font-bold ${getScoreColor(score)}`}>
          {score}/10
        </span>
      </div>
      <div className="w-full h-3 bg-gray-200 rounded-full overflow-hidden">
        <div
          className={`h-full transition-all duration-500 ${
            score >= 8
              ? 'bg-green-500'
              : score >= 6
              ? 'bg-yellow-500'
              : 'bg-red-500'
          }`}
          style={{ width: `${(score / 10) * 100}%` }}
        ></div>
      </div>
    </div>
  );

  return (
    <div className="bg-white p-8 rounded-2xl shadow-lg border-2 border-gray-200 animate-fadeIn">
      {/* Header with Audio Control */}
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-2xl font-bold text-gray-900">Your Performance</h3>
        {mode === 'voice' && audioUrl && !isGeneratingAudio && (
          <button
            onClick={toggleAudio}
            className="p-3 rounded-full bg-purple-100 hover:bg-purple-200 transition-colors"
            title={isPlaying ? 'Pause feedback' : 'Play feedback'}
          >
            {isPlaying ? (
              <VolumeX className="w-6 h-6 text-purple-700" />
            ) : (
              <Volume2 className="w-6 h-6 text-purple-700" />
            )}
          </button>
        )}
      </div>

      {mode === 'voice' && isGeneratingAudio && (
        <div className="mb-6 p-4 bg-purple-50 rounded-lg flex items-center justify-center gap-2">
          <div className="animate-pulse flex items-center gap-2 text-purple-600">
            <div className="w-2 h-2 bg-purple-600 rounded-full animate-bounce"></div>
            <div
              className="w-2 h-2 bg-purple-600 rounded-full animate-bounce"
              style={{ animationDelay: '0.1s' }}
            ></div>
            <div
              className="w-2 h-2 bg-purple-600 rounded-full animate-bounce"
              style={{ animationDelay: '0.2s' }}
            ></div>
            <span className="ml-2 text-sm">Generating feedback audio...</span>
          </div>
        </div>
      )}

      {/* Overall Score */}
      <div className={`mb-8 p-6 rounded-xl ${getScoreBgColor(evaluation.overallScore)}`}>
        <div className="text-center">
          <p className="text-sm font-medium text-gray-600 mb-2">Overall Score</p>
          <p className={`text-5xl font-bold ${getScoreColor(evaluation.overallScore)}`}>
            {evaluation.overallScore.toFixed(1)}
            <span className="text-2xl">/10</span>
          </p>
        </div>
      </div>

      {/* Individual Scores */}
      <div className="mb-8">
        <h4 className="text-lg font-semibold text-gray-900 mb-4">Detailed Breakdown</h4>
        <ScoreBar score={evaluation.structureScore} label="Structure & Organization" />
        <ScoreBar score={evaluation.relevanceScore} label="Relevance & Content" />
        <ScoreBar score={evaluation.toneScore} label="Tone & Communication" />
      </div>

      {/* Improvement Suggestions */}
      <div className="mb-8">
        <h4 className="text-lg font-semibold text-gray-900 mb-4">
          Suggestions for Improvement
        </h4>
        <ul className="space-y-3">
          {evaluation.suggestions.map((suggestion, index) => (
            <li key={index} className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
              <span className="text-gray-700 leading-relaxed">{suggestion}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Continue Button */}
      <div className="text-center">
        <button
          onClick={onContinue}
          disabled={isLoading}
          className={`inline-flex items-center gap-2 px-8 py-4 rounded-lg font-semibold text-white transition-all ${
            mode === 'text'
              ? 'bg-blue-600 hover:bg-blue-700'
              : 'bg-purple-600 hover:bg-purple-700'
          } ${isLoading ? 'opacity-50 cursor-not-allowed' : 'hover:shadow-lg'}`}
        >
          {isLoading ? 'Loading...' : 'Continue to Next Question'}
          <ArrowRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
