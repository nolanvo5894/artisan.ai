'use client';

import { useState } from 'react';

const colorFocus: Record<string, string> = {
  pink: 'focus:border-rose-400 focus:ring-rose-100',
  blue: 'focus:border-sky-400 focus:ring-sky-100',
  green: 'focus:border-emerald-400 focus:ring-emerald-100',
  amber: 'focus:border-amber-400 focus:ring-amber-100',
  purple: 'focus:border-purple-400 focus:ring-purple-100',
  red: 'focus:border-red-400 focus:ring-red-100',
  indigo: 'focus:border-indigo-400 focus:ring-indigo-100',
  teal: 'focus:border-teal-400 focus:ring-teal-100',
  orange: 'focus:border-orange-400 focus:ring-orange-100',
};

const colorButton: Record<string, string> = {
  pink: 'bg-rose-700 hover:bg-rose-800',
  blue: 'bg-sky-700 hover:bg-sky-800',
  green: 'bg-emerald-700 hover:bg-emerald-800',
  amber: 'bg-amber-700 hover:bg-amber-800',
  purple: 'bg-purple-700 hover:bg-purple-800',
  red: 'bg-red-700 hover:bg-red-800',
  indigo: 'bg-indigo-700 hover:bg-indigo-800',
  teal: 'bg-teal-700 hover:bg-teal-800',
  orange: 'bg-orange-700 hover:bg-orange-800',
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
    <form onSubmit={handleSubmit} className="flex gap-2.5">
      <input
        type="text"
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder={placeholder || "Describe what you're looking for..."}
        className={`flex-1 rounded-xl border border-warm-border bg-paper px-4 py-3 text-foreground text-[14px] placeholder:text-ash ${focus} focus:outline-none focus:ring-2 transition-all`}
        disabled={disabled}
      />
      <button
        type="submit"
        disabled={disabled || !message.trim()}
        className={`rounded-xl ${btn} px-5 py-3 text-[13px] font-medium text-white transition-all disabled:opacity-40 disabled:cursor-not-allowed active:scale-[0.97]`}
      >
        {disabled ? (
          <span className="flex items-center gap-2">
            <svg className="animate-spin h-3.5 w-3.5" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            Working...
          </span>
        ) : (
          <span className="flex items-center gap-1.5">
            Send
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12h15m0 0l-6.75-6.75M19.5 12l-6.75 6.75" />
            </svg>
          </span>
        )}
      </button>
    </form>
  );
}
