'use client';

import { useState } from 'react';
import { Send } from 'lucide-react';

interface TextAnswerInputProps {
  onSubmit: (answer: string) => void;
}

export default function TextAnswerInput({ onSubmit }: TextAnswerInputProps) {
  const [answer, setAnswer] = useState('');

  const wordCount = answer.trim().split(/\s+/).filter(Boolean).length;
  const charCount = answer.length;

  const handleSubmit = () => {
    if (answer.trim().length < 10) {
      alert('Please provide a more detailed answer (at least 10 characters)');
      return;
    }

    onSubmit(answer);
  };

  return (
    <div className="bg-white p-6 rounded-2xl shadow-lg border-2 border-blue-200">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Your Answer</h3>

      <textarea
        value={answer}
        onChange={(e) => setAnswer(e.target.value)}
        placeholder="Type your answer here... Be specific and provide examples when possible."
        className="w-full h-48 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none text-base"
        autoFocus
      />

      <div className="flex items-center justify-between mt-4">
        <div className="text-sm text-gray-500">
          <span className="mr-4">{wordCount} words</span>
          <span>{charCount} characters</span>
        </div>

        <button
          onClick={handleSubmit}
          disabled={answer.trim().length < 10}
          className={`flex items-center gap-2 px-6 py-3 rounded-lg font-semibold text-white transition-all ${
            answer.trim().length < 10
              ? 'bg-gray-300 cursor-not-allowed'
              : 'bg-blue-600 hover:bg-blue-700 hover:shadow-lg'
          }`}
        >
          <Send className="w-4 h-4" />
          Submit Answer
        </button>
      </div>

      <p className="text-xs text-gray-400 mt-2">
        Tip: Use the STAR method (Situation, Task, Action, Result) for behavioral
        questions.
      </p>
    </div>
  );
}
