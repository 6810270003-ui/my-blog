'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function LogoutPage() {
  const router = useRouter();
  const [done, setDone] = useState(false);

  useEffect(() => {
    fetch('/api/logout', { method: 'POST' }).then(() => {
      setDone(true);
      router.refresh();
    });
  }, [router]);

  return (
    <main className="p-8 max-w-md mx-auto text-center">
      <div className="bg-white p-6 rounded-lg border shadow-sm space-y-4">
        <h1 className="text-2xl font-bold text-gray-800">
          {done ? 'ออกจากระบบเรียบร้อยแล้ว' : 'กำลังออกจากระบบ...'}
        </h1>
        <p className="text-sm text-gray-600">
          {done
            ? 'Session ของคุณถูกลบออกแล้ว หากต้องการใช้งานฟีเจอร์สมาชิกกรุณาเข้าสู่ระบบใหม่'
            : 'กรุณารอสักครู่...'}
        </p>

        {done && (
          <div className="flex justify-center gap-3 pt-2">
            <Link
              href="/login"
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded text-sm"
            >
              เข้าสู่ระบบอีกครั้ง
            </Link>
            <Link
              href="/blog-spa"
              className="border border-gray-300 hover:bg-gray-100 text-gray-700 px-4 py-2 rounded text-sm"
            >
              กลับหน้าบทความ
            </Link>
          </div>
        )}
      </div>
    </main>
  );
}