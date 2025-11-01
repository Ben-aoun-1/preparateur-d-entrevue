'use client';

import { useState, useEffect, useRef } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { InterviewMode } from '@/types';

interface QuestionDisplayProps {
  question: string;
  questionNumber: number;
  mode: InterviewMode;
  onAudioReady?: () => void;
}

export default function QuestionDisplay({
  question,
  questionNumber,
  mode,
  onAudioReady,
}: QuestionDisplayProps) {
  const [isGeneratingAudio, setIsGeneratingAudio] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const hasGeneratedAudio = useRef(false);

  useEffect(() => {
    // Prevent duplicate audio generation in React Strict Mode
    if (hasGeneratedAudio.current) return;

    if (mode === 'voice' && question) {
      hasGeneratedAudio.current = true;
      generateAudio();
    } else if (mode === 'text') {
      // In text mode, immediately ready
      onAudioReady?.();
    }

    // Cleanup function
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, [question, mode]);

  const generateAudio = async () => {
    setIsGeneratingAudio(true);

    try {
      const response = await fetch('/api/tts/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text: question }),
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
        onAudioReady?.();
      });

      audio.play();
      setIsPlaying(true);
      setIsGeneratingAudio(false);
    } catch (error) {
      console.error('Error generating audio:', error);
      setIsGeneratingAudio(false);
      // Fallback: just proceed without audio
      onAudioReady?.();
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

  return (
    <div className="bg-white p-8 rounded-2xl shadow-lg border-2 border-gray-200">
      <div className="flex items-start justify-between mb-6">
        <div className="flex-1">
          <span className="inline-block px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-semibold mb-4">
            Question {questionNumber}
          </span>
          <h2 className="text-2xl font-bold text-gray-900 leading-relaxed">
            {question}
          </h2>
        </div>

        {mode === 'voice' && audioUrl && (
          <button
            onClick={toggleAudio}
            className="ml-4 p-3 rounded-full bg-purple-100 hover:bg-purple-200 transition-colors"
            title={isPlaying ? 'Pause audio' : 'Play audio'}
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
        <div className="flex items-center justify-center py-4">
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
            <span className="ml-2 text-sm">Generating audio...</span>
          </div>
        </div>
      )}

      {mode === 'text' && (
        <p className="text-sm text-gray-500 mt-4">
          Take your time to craft a thoughtful response.
        </p>
      )}

      {mode === 'voice' && !isGeneratingAudio && audioUrl && (
        <p className="text-sm text-gray-500 mt-4">
          {isPlaying
            ? 'Question is being read to you...'
            : 'Click the icon to replay the question.'}
        </p>
      )}
    </div>
  );
}
