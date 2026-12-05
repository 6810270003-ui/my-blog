"use client"; // ← บรรทัดแรกเสมอ
import { useState, useEffect } from "react";
import type { ExternalItem } from "@/lib/external";
import { useRouter, useSearchParams } from 'next/navigation';
import CommentSection from "@/components/CommentSection";


export default function BlogSpaPage() {
  const [items, setItems] = useState<ExternalItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [source, setSource] = useState<"products" | "news">("products");
  const router = useRouter();
  
  const searchParams = useSearchParams();
const [id, setId] = useState<string | undefined>(undefined); // เก็บค่า session id
  // อ่านค่าเริ่มต้นจาก URL (?source=news)
  const initialSource =
    searchParams.get('source') === 'news' ? 'news' : 'products';
   // เปลี่ยนจาก document.cookie มาดึงจาก /api/me
  useEffect(() => {
    fetch("/api/me")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.id) {
          setId(data.id);
        }
      });
  }, []); 
  function selectSource(s: 'products' | 'news') {
    setSource(s);
    router.replace(`/blog-spa?source=${s}`); // ← ไม่ reload
  }

  useEffect(() => {
    setIsLoading(true);
    fetch(`/api/aggregate?source=${source}`)
      .then((r) => r.json())
      .then((data: { external: ExternalItem[] }) => {
        setItems(data.external);
        setIsLoading(false);
      });
  }, [source]); // ← ทำงานใหม่ทุกครั้งที่ source เปลี่ยน

  return (
    <main className="p-8">
      <h1 className="text-2xl font-bold text-blue-900 mb-6">
        🧩 Blog Aggregator (SPA)
      </h1>
      <div className="flex gap-3 mb-6">
        <button
          onClick={() => selectSource("products")}
          className={`px-5 py-2.5 rounded-xl font-medium transition-all duration-200 cursor-pointer shadow-sm active:scale-95 ${
            source === "products"
              ? "bg-sky-500 text-white shadow-sky-200"
              : "bg-sky-200 text-sky-700 hover:bg-sky-200"
          }`}
        >
          Products
        </button>

        <button
          onClick={() => selectSource("news")}
          className={`px-5 py-2.5 rounded-xl font-medium transition-all duration-200 cursor-pointer shadow-sm active:scale-95 ${
            source === "news"
              ? "bg-sky-500 text-white shadow-sky-200"
              : "bg-sky-200 text-sky-700 hover:bg-sky-200"
          }`}
        >
          News
        </button>
      </div>

      {isLoading ? (
        <p className="text-gray-400">กำลังโหลด...</p>
      ) : (
        <div className="grid grid-cols-2 gap-4">
          {items.map((item) => (
            <div key={item.id} className="p-4 bg-white rounded-lg border">
              <h2 className="font-bold text-blue-800">{item.title}</h2>
              <p className="text-gray-500 text-sm">{item.subtitle}</p>
            </div>
          ))}
        </div>
      )}

      {/* ✅ วางบรรทัดนี้ไว้ก่อนปิด </main> */}
      {id ? <CommentSection postId={source} />: "login เพื่อคอมเม้น"}
      
    </main>
  );
}