'use client';

import { useState, useRef, useEffect } from 'react';
import { Mic, Square, Play, RotateCcw, Send } from 'lucide-react';

interface VoiceRecorderProps {
  interviewId: string;
  onTranscriptReceived: (transcript: string) => void;
}

export default function VoiceRecorder({
  interviewId,
  onTranscriptReceived,
}: VoiceRecorderProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [recordingTime, setRecordingTime] = useState(0);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [transcript, setTranscript] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
      if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
      }
    };
  }, [audioUrl]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        setAudioBlob(blob);
        setAudioUrl(URL.createObjectURL(blob));

        // Stop all tracks
        stream.getTracks().forEach((track) => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRecordingTime(0);
      setError(null);

      // Start timer
      timerRef.current = setInterval(() => {
        setRecordingTime((prev) => prev + 1);
      }, 1000);
    } catch (err) {
      setError(
        'Microphone access denied. Please allow microphone permissions and try again.'
      );
      console.error('Error accessing microphone:', err);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);

      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }
  };

  const playRecording = () => {
    if (audioUrl) {
      const audio = new Audio(audioUrl);
      audio.play();
    }
  };

  const resetRecording = () => {
    setAudioBlob(null);
    setAudioUrl(null);
    setRecordingTime(0);
    setTranscript(null);
    chunksRef.current = [];
  };

  const transcribeAndSubmit = async () => {
    if (!audioBlob) return;

    setIsTranscribing(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('audio', audioBlob, 'recording.webm');

      const response = await fetch(`/api/interview/${interviewId}/transcribe`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Failed to transcribe audio');
      }

      const data = await response.json();
      setTranscript(data.transcript);
      setIsTranscribing(false);

      // Submit the transcript as the answer
      onTranscriptReceived(data.transcript);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to transcribe audio');
      setIsTranscribing(false);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="bg-white p-6 rounded-2xl shadow-lg border-2 border-purple-200">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Record Your Answer</h3>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
          {error}
        </div>
      )}

      {/* Recording Controls */}
      <div className="flex flex-col items-center py-8">
        {!isRecording && !audioBlob && (
          <button
            onClick={startRecording}
            className="w-24 h-24 rounded-full bg-purple-600 hover:bg-purple-700 text-white flex items-center justify-center transition-all hover:shadow-xl"
          >
            <Mic className="w-12 h-12" />
          </button>
        )}

        {isRecording && (
          <div className="flex flex-col items-center gap-4">
            <div className="relative">
              <button
                onClick={stopRecording}
                className="w-24 h-24 rounded-full bg-red-600 hover:bg-red-700 text-white flex items-center justify-center transition-all animate-pulse"
              >
                <Square className="w-12 h-12" />
              </button>
              <div className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 rounded-full animate-ping"></div>
            </div>
            <div className="text-2xl font-mono font-bold text-gray-700">
              {formatTime(recordingTime)}
            </div>
            <p className="text-sm text-gray-500">Recording in progress...</p>
          </div>
        )}

        {audioBlob && !isTranscribing && (
          <div className="flex flex-col items-center gap-6 w-full">
            <div className="flex items-center gap-4">
              <button
                onClick={playRecording}
                className="p-4 rounded-full bg-gray-100 hover:bg-gray-200 transition-colors"
                title="Play recording"
              >
                <Play className="w-6 h-6 text-gray-700" />
              </button>
              <button
                onClick={resetRecording}
                className="p-4 rounded-full bg-gray-100 hover:bg-gray-200 transition-colors"
                title="Re-record"
              >
                <RotateCcw className="w-6 h-6 text-gray-700" />
              </button>
            </div>

            <div className="text-sm text-gray-600">
              Duration: {formatTime(recordingTime)}
            </div>

            <button
              onClick={transcribeAndSubmit}
              className="flex items-center gap-2 px-8 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-semibold transition-all hover:shadow-lg"
            >
              <Send className="w-4 h-4" />
              Submit Recording
            </button>
          </div>
        )}

        {isTranscribing && (
          <div className="flex flex-col items-center gap-4">
            <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-purple-600"></div>
            <p className="text-gray-600">Transcribing your answer...</p>
          </div>
        )}
      </div>

      <p className="text-xs text-gray-400 text-center mt-4">
        {!isRecording && !audioBlob &&
          'Click the microphone to start recording your answer'}
        {audioBlob && !isTranscribing &&
          'Review your recording before submitting'}
      </p>
    </div>
  );
}
