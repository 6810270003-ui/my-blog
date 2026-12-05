'use client';
import { useState } from 'react';

export default function WarmupPage() {
  const [text, setText] = useState('');
  return (
    <div className="p-8">
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="พิมพ์ตรงนี้..."
        className="border border-gray-400 p-2 rounded mb-2"
      />
      <p>พิมพ์ว่า: {text}</p>
    </div>
  );
}