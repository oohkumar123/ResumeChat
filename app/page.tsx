'use client';

import { FormEvent, useEffect, useRef, useState } from 'react';
import { answer } from '@/lib/answer';

const SUGGESTIONS = [
  'What did Kumar do at C3.ai?',
  'What are their strongest skills?',
  'Have they worked with Vue.js?',
  'Which projects have live demos?',
  'Where did they study?',
];

export default function Chat() {
  const [messages, setMessages] = useState<{ from: 'user' | 'bot'; text: string }[]>([]);
  const [input, setInput] = useState('');
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (messages.length) end.current?.scrollIntoView({ block: 'end' });
  }, [messages]);

  function ask(question: string) {
    const text = question.trim();
    if (!text) return;
    setMessages((m) => [...m, { from: 'user', text }, { from: 'bot', text: answer(text) }]);
    setInput('');
  }

  const submit = (e: FormEvent) => {
    e.preventDefault();
    ask(input);
  };

  return (
    <main>
      <header>
        <h1>Ask about Kumar Desai</h1>
        <p>Quick answers about work experience, skills and projects.</p>
      </header>

      <div className="log" aria-live="polite">
        {messages.map((m, i) => (
          <div key={i} className={`msg ${m.from}`}>{m.text}</div>
        ))}
        <div className="suggestions">
          {SUGGESTIONS.map((s) => (
            <button key={s} onClick={() => ask(s)}>{s}</button>
          ))}
        </div>
        <div ref={end} />
      </div>

      <form onSubmit={submit}>
        <input value={input} onChange={(e) => setInput(e.target.value)} maxLength={300} placeholder="Ask a question" aria-label="Your question" />
        <button disabled={!input.trim()}>Send</button>
      </form>
      <footer>
        Answers are matched from the résumé in your browser. Nothing you type is sent anywhere.{' '}
        <a href="https://kumardesai.com">kumardesai.com</a>
        {' · '}<a href={`${process.env.NEXT_PUBLIC_BASE}/tests/index.html`}>Tests</a>
      </footer>
    </main>
  );
}
