'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';

interface CommentData {
  id: string;
  author: string;
  content: string;
  rating: number;
  createdAt: string;
}

export default function CommentSection({ postId = 'general' }: { postId?: string }) {
  const [comments, setComments] = useState<CommentData[]>([]);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [content, setContent] = useState('');
  const [rating, setRating] = useState(5);
  const [error, setError] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');

  useEffect(() => {
    fetch(`/api/comments?postId=${postId}`)
      .then((res) => res.json())
      .then((data) => {
        setComments(data.comments || []);
        setIsLoggedIn(Boolean(data.isLoggedIn));
      });
  }, [postId]);

  // Task W.2: Client Validation (อย่างน้อย field ละ 1 เงื่อนไข)
  const isContentValid = content.trim().length >= 5;
  const isRatingValid = rating >= 1 && rating <= 5;
  const isFormValid = isContentValid && isRatingValid;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!isFormValid) {
      setError('กรุณาพิมพ์ความคิดเห็นอย่างน้อย 5 ตัวอักษร และเลือกคะแนน 1-5');
      return;
    }

    setError('');
    setStatus('sending');

    const res = await fetch('/api/comments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ postId, content, rating }),
    });

    const data = await res.json();
    if (!res.ok) {
      setStatus('error');
      setError(data.error || 'ส่งข้อมูลไม่สำเร็จ');
      return;
    }

    setComments((prev) => [...prev, data.item]);
    setContent('');
    setRating(5);
    setStatus('success');
  }

  async function handleLogout() {
    await fetch('/api/logout', { method: 'POST' });
    setIsLoggedIn(false);
    setStatus('idle');
  }

  return (
    <section className="mt-8 border-t pt-6 max-w-2xl">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold">
          ความคิดเห็นและคะแนน ({comments.length})
        </h2>
        {isLoggedIn && (
          <button
            type="button"
            onClick={handleLogout}
            className="text-xs text-red-600 border border-red-300 px-2.5 py-1 rounded hover:bg-red-50"
          >
            ออกจากระบบ (Logout)
          </button>
        )}
      </div>

      {/* แสดงรายการคอมเมนต์ */}
      <div className="space-y-3 mb-6">
        {comments.length === 0 ? (
          <p className="text-gray-500 text-sm">ยังไม่มีความคิดเห็นสำหรับหัวข้อนี้</p>
        ) : (
          comments.map((c) => (
            <div key={c.id} className="p-3 border rounded bg-gray-50">
              <div className="flex justify-between text-xs text-gray-500 mb-1">
                <span className="font-semibold text-gray-700">{c.author}</span>
                <span>คะแนน: {c.rating}/5</span>
              </div>
              <p className="text-gray-800">{c.content}</p>
            </div>
          ))
        )}
      </div>

      {/* Task W.3: ป้องกันการใช้งานฟอร์มหากยังไม่ Login */}
      {!isLoggedIn ? (
        <div className="p-4 bg-amber-50 border border-amber-200 rounded">
          <p className="text-sm text-amber-800 mb-2">
            คุณต้องเข้าสู่ระบบก่อนจึงจะสามารถส่งความคิดเห็นและให้คะแนนได้
          </p>
          <Link href="/login" className="text-sm font-semibold text-blue-600 underline">
            ไปที่หน้าเข้าสู่ระบบ →
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-3 bg-white p-4 border rounded">
          <div>
            <label className="block text-sm font-medium mb-1">ให้คะแนนบทความ (1-5)</label>
            <select
              value={rating}
              onChange={(e) => setRating(Number(e.target.value))}
              className="border p-2 rounded w-full"
            >
              {[5, 4, 3, 2, 1].map((num) => (
                <option key={num} value={num}>
                  {num} ดาว
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">ความคิดเห็นของคุณ</label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="พิมพ์ความคิดเห็นอย่างน้อย 5 ตัวอักษร..."
              className="border p-2 rounded w-full"
              rows={3}
            />
          </div>

          {error && <p className="text-red-600 text-sm">{error}</p>}
          {status === 'success' && (
            <p className="text-green-600 text-sm">บันทึกความคิดเห็นสำเร็จ!</p>
          )}

          <button
            type="submit"
            disabled={!isFormValid || status === 'sending'}
            className={`px-4 py-2 rounded text-white ${
              isFormValid ? 'bg-blue-600 hover:bg-blue-700' : 'bg-gray-300 cursor-not-allowed'
            }`}
          >
            {status === 'sending' ? 'กำลังส่ง...' : 'ส่งความคิดเห็น'}
          </button>
        </form>
      )}
    </section>
  );
}