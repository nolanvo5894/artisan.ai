'use client';

import { useState } from 'react';

const colorFocus: Record<string, string> = {
  pink: 'focus:border-pink-400 focus:ring-pink-200',
  blue: 'focus:border-blue-400 focus:ring-blue-200',
  green: 'focus:border-green-400 focus:ring-green-200',
  amber: 'focus:border-amber-400 focus:ring-amber-200',
  purple: 'focus:border-purple-400 focus:ring-purple-200',
  red: 'focus:border-red-400 focus:ring-red-200',
  indigo: 'focus:border-indigo-400 focus:ring-indigo-200',
  teal: 'focus:border-teal-400 focus:ring-teal-200',
  orange: 'focus:border-orange-400 focus:ring-orange-200',
};

const colorButton: Record<string, string> = {
  pink: 'bg-pink-500 hover:bg-pink-600',
  blue: 'bg-blue-500 hover:bg-blue-600',
  green: 'bg-green-500 hover:bg-green-600',
  amber: 'bg-amber-500 hover:bg-amber-600',
  purple: 'bg-purple-500 hover:bg-purple-600',
  red: 'bg-red-500 hover:bg-red-600',
  indigo: 'bg-indigo-500 hover:bg-indigo-600',
  teal: 'bg-teal-500 hover:bg-teal-600',
  orange: 'bg-orange-500 hover:bg-orange-600',
};

interface ChatInputProps {
  onSend: (message: string) => void;
  disabled?: boolean;
  placeholder?: string;
  accentColor?: string;
}

export default function ChatInput({ onSend, disabled, placeholder, accentColor = 'pink' }: ChatInputProps) {
  const [message, setMessage] = useState('');

  const focus = colorFocus[accentColor] || colorFocus.pink;
  const btn = colorButton[accentColor] || colorButton.pink;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim() || disabled) return;
    onSend(message.trim());
    setMessage('');
  };

  return (
    <form onSubmit={handleSubmit} className="flex gap-3">
      <input
        type="text"
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder={placeholder || "Describe what you're looking for..."}
        className={`flex-1 rounded-xl border border-stone-300 bg-white px-4 py-3 text-stone-900 placeholder:text-stone-400 ${focus} focus:outline-none focus:ring-2 transition-all`}
        disabled={disabled}
      />
      <button
        type="submit"
        disabled={disabled || !message.trim()}
        className={`rounded-xl ${btn} px-6 py-3 font-medium text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed active:scale-95`}
      >
        {disabled ? (
          <span className="flex items-center gap-2">
            <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            Creating...
          </span>
        ) : (
          'Send'
        )}
      </button>
    </form>
  );
}
