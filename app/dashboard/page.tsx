"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

interface UserProfile {
  name: string;
  email: string;
  role: string;
}

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    // ดึงข้อมูลผู้ใช้ (ถ้ามี API เช่น /api/me สามารถนำมาใส่ตรงนี้ได้)
    // ตัวอย่างจำลองการโหลดข้อมูลเมื่อเข้าหน้า Dashboard สำเร็จ
    const timer = setTimeout(() => {
      setUser({
        name: "ผู้ใช้งานสมาชิก",
        email: "member@myblog.com",
        role: "Member",
      });
      setIsLoading(false);
    }, 300);

    return () => clearTimeout(timer);
  }, []);

  function handleLogout() {
    // สั่งเปลี่ยนหน้าไปที่ /logout ที่คุณสร้างไว้เมื่อกดปุ่มเท่านั้น
    router.push("/logout");
  }

  if (isLoading) {
    return (
      <main className="p-8 text-center">
        <p className="text-gray-400">กำลังโหลดข้อมูล Dashboard...</p>
      </main>
    );
  }

  return (
    <main className="space-y-6">
      {/* ส่วนหัว Dashboard */}
      <div className="bg-white p-6 rounded-xl border shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-blue-900">
            📊 แผงควบคุม (Dashboard)
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            ยินดีต้อนรับกลับ, <span className="font-medium text-blue-700">{user?.name}</span> ({user?.email})
          </p>
        </div>

        <button
          onClick={handleLogout}
          className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer self-start sm:self-auto"
        >
          ออกจากระบบ
        </button>
      </div>

      {/* การ์ดสรุปข้อมูล */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-xl border shadow-sm">
          <p className="text-sm text-gray-500">บทความทั้งหมด</p>
          <p className="text-3xl font-bold text-blue-900 mt-2">12</p>
          <Link
            href="/posts"
            className="text-xs text-sky-600 hover:underline mt-3 inline-block"
          >
            ดูบทความทั้งหมด →
          </Link>
        </div>

        <div className="bg-white p-5 rounded-xl border shadow-sm">
          <p className="text-sm text-gray-500">คอมเมนต์ของคุณ</p>
          <p className="text-3xl font-bold text-sky-600 mt-2">5</p>
          <Link
            href="/blog-spa"
            className="text-xs text-sky-600 hover:underline mt-3 inline-block"
          >
            ไปที่หน้า Blog SPA →
          </Link>
        </div>

        <div className="bg-white p-5 rounded-xl border shadow-sm">
          <p className="text-sm text-gray-500">สถานะบัญชี</p>
          <p className="text-lg font-bold text-emerald-600 mt-3">
            ● เข้าสู่ระบบแล้ว
          </p>
          <p className="text-xs text-gray-400 mt-2">สิทธิ์: {user?.role}</p>
        </div>
      </div>

      {/* เมนูลัด */}
      <div className="bg-white p-6 rounded-xl border shadow-sm">
        <h2 className="text-lg font-bold text-blue-900 mb-4">เมนูลัด</h2>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/blog-spa"
            className="px-4 py-2 bg-sky-50 text-sky-700 hover:bg-sky-100 rounded-lg text-sm font-medium transition-colors"
          >
            🧩 Blog Aggregator (SPA)
          </Link>
          <Link
            href="/courses"
            className="px-4 py-2 bg-blue-50 text-blue-700 hover:bg-blue-100 rounded-lg text-sm font-medium transition-colors"
          >
            📚 จัดการรายวิชา
          </Link>
          <Link
            href="/calculator"
            className="px-4 py-2 bg-gray-100 text-gray-700 hover:bg-gray-200 rounded-lg text-sm font-medium transition-colors"
          >
            🧮 เครื่องคำนวณ
          </Link>
        </div>
      </div>
    </main>
  );
}