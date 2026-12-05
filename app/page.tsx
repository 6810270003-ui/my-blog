"use client";

import { useState, useEffect, Suspense } from "react";
import type { ExternalItem } from "@/lib/external";
import { useRouter, useSearchParams } from "next/navigation";

function BlogSpaContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // อ่านค่าเริ่มต้นจาก URL Query String (?source=...&q=...&item=...)
  const initialSource = searchParams.get("source") || "products";
  const initialQuery = searchParams.get("q") || "";
  const initialItemId = searchParams.get("item") || null;

  // States หลักของแอปพลิเคชัน
  const [items, setItems] = useState<ExternalItem[]>([]);
  const [source, setSource] = useState<string>(initialSource);
  const [searchQuery, setSearchQuery] = useState<string>(initialQuery);
  const [selectedItemId, setSelectedItemId] = useState<string | null>(initialItemId);

  // States สำหรับจัดการ UI (W.4)
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // [W.3] ซิงก์ State ทั้งหมดลงใน URL Query String (ใช้ push เพื่อให้กด Back ย้อนกลับได้)
  function syncUrl(newSource: string, newQuery: string, newItemId: string | null) {
    const params = new URLSearchParams();
    params.set("source", newSource);
    if (newQuery.trim() !== "") params.set("q", newQuery);
    if (newItemId) params.set("item", newItemId);

    router.push(`/blog-spa?${params.toString()}`, { scroll: false });
  }

  // เปลี่ยนหมวดหมู่ข้อมูล
  function handleSelectSource(newSource: string) {
    setSource(newSource);
    setSelectedItemId(null);
    syncUrl(newSource, searchQuery, null);
  }

  // [W.1] เปลี่ยนคำค้นหา (กรองฝั่ง Client ทันที ไม่ fetch ใหม่)
  function handleSearchChange(newQuery: string) {
    setSearchQuery(newQuery);
    syncUrl(source, newQuery, selectedItemId);
  }

  // [W.2] เปิด/ปิด Modal ดูรายละเอียดเพิ่มเติม
  function handleSelectItem(id: string | null) {
    setSelectedItemId(id);
    syncUrl(source, searchQuery, id);
  }

  // ดึงข้อมูลจาก API เฉพาะเมื่อ `source` เปลี่ยนเท่านั้น
  useEffect(() => {
    setIsLoading(true);
    setErrorMsg(null);

    fetch(`/api/aggregate?source=${source}`)
      .then(async (res) => {
        if (!res.ok) {
          throw new Error(`ไม่พบแหล่งข้อมูล "${source}" ในระบบ (HTTP ${res.status})`);
        }
        return res.json();
      })
      .then((data: { external?: ExternalItem[]; error?: string }) => {
        if (data.error) throw new Error(data.error);
        setItems(data.external || []);
        setIsLoading(false);
      })
      .catch((err: Error) => {
        setItems([]);
        setErrorMsg(err.message || "เกิดข้อผิดพลาดในการเชื่อมต่อเซิร์ฟเวอร์");
        setIsLoading(false);
      });
  }, [source]); // ← Dependency มีแค่ source ดังนั้นการพิมพ์ค้นหาหรือเปิด Modal จะไม่ยิง API ซ้ำ

  // รองรับการกดปุ่ม Escape บนคีย์บอร์ดเพื่อปิด Modal
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && selectedItemId) {
        handleSelectItem(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedItemId, source, searchQuery]);

  // [W.1] กรองรายการฝั่ง Client ทันทีจากข้อมูลในหน่วยความจำ
  const filteredItems = items.filter((item) => {
    const keyword = searchQuery.toLowerCase();
    return (
      item.title.toLowerCase().includes(keyword) ||
      (item.subtitle ?? "").toLowerCase().includes(keyword)
    );
  });

  // ค้นหาข้อมูลรายการที่ถูกเลือกเพื่อแสดงใน Modal
  const selectedItem = items.find((item) => String(item.id) === selectedItemId) || null;

  return (
    <main className="p-8 max-w-4xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
        <h1 className="text-2xl font-bold text-blue-900">
          🧩 Blog Aggregator (SPA)
        </h1>
        <span className="text-xs font-medium text-sky-700 bg-sky-100 px-3 py-1 rounded-full self-start">
          แสดงผล {filteredItems.length} จาก {items.length} รายการ
        </span>
      </div>

      {/* แถบควบคุม: ปุ่มเลือกหมวดหมู่ + ช่องค้นหา */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div className="flex flex-wrap gap-2.5">
          <button
            onClick={() => handleSelectSource("products")}
            className={`px-5 py-2.5 rounded-xl font-medium transition-all duration-200 cursor-pointer shadow-sm active:scale-95 ${
              source === "products"
                ? "bg-sky-500 text-white shadow-sky-200"
                : "bg-sky-100 text-sky-700 hover:bg-sky-200"
            }`}
          >
            Products
          </button>

          <button
            onClick={() => handleSelectSource("news")}
            className={`px-5 py-2.5 rounded-xl font-medium transition-all duration-200 cursor-pointer shadow-sm active:scale-95 ${
              source === "news"
                ? "bg-sky-500 text-white shadow-sky-200"
                : "bg-sky-100 text-sky-700 hover:bg-sky-200"
            }`}
          >
            News
          </button>

          {/* ปุ่มทดสอบสถานะ Error ตามโจทย์ W.4 */}
          <button
            onClick={() => handleSelectSource("invalid_source")}
            className={`px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 cursor-pointer border ${
              source === "invalid_source"
                ? "bg-rose-500 text-white border-rose-500"
                : "bg-rose-50 text-rose-600 border-rose-200 hover:bg-rose-100"
            }`}
          >
            ทดสอบ Source ผิด
          </button>
        </div>

        {/* [W.1] ช่องค้นหา Real-time */}
        <div className="relative w-full sm:w-72">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder="🔍 ค้นหาชื่อหรือรายละเอียด..."
            className="w-full px-4 py-2.5 pr-9 rounded-xl border border-sky-200 bg-sky-50/50 text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-sky-400 transition-all"
          />
          {searchQuery && (
            <button
              onClick={() => handleSearchChange("")}
              aria-label="ล้างคำค้นหา"
              className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-700 cursor-pointer"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* [W.4] การแสดงผลตามสถานะต่างๆ */}
      {isLoading ? (
        // สถานะที่ 1: Skeleton Loading (ออกแบบให้มีโครงสร้างเหมือนการ์ดจริง)
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="p-5 bg-sky-50/60 rounded-xl border border-sky-100 animate-pulse"
            >
              <div className="h-5 bg-sky-200 rounded w-3/4 mb-3"></div>
              <div className="h-4 bg-sky-100 rounded w-1/2"></div>
            </div>
          ))}
        </div>
      ) : errorMsg ? (
        // สถานะที่ 2: Error State (เมื่อ API ส่ง Error หรือ source ไม่ถูกต้อง)
        <div className="p-8 text-center bg-rose-50 border border-rose-200 rounded-2xl">
          <p className="text-3xl mb-2">⚠️</p>
          <h3 className="text-lg font-bold text-rose-800 mb-1">
            ไม่สามารถโหลดข้อมูลได้
          </h3>
          <p className="text-rose-600 text-sm mb-4">{errorMsg}</p>
          <button
            onClick={() => handleSelectSource("products")}
            className="px-5 py-2 bg-rose-600 text-white text-sm font-medium rounded-xl hover:bg-rose-700 cursor-pointer transition-colors"
          >
            กลับไปหน้า Products
          </button>
        </div>
      ) : filteredItems.length === 0 ? (
        // สถานะที่ 3: Empty State (แยกกรณีค้นหาไม่เจอ vs หมวดหมู่ไม่มีข้อมูล)
        <div className="p-10 text-center bg-slate-50 border border-dashed border-slate-300 rounded-2xl">
          <p className="text-3xl mb-2">📭</p>
          <h3 className="text-lg font-bold text-slate-700 mb-1">
            {searchQuery ? "ไม่พบรายการที่ตรงกับคำค้นหา" : "ไม่มีข้อมูลในหมวดหมู่นี้"}
          </h3>
          <p className="text-slate-500 text-sm mb-4">
            {searchQuery
              ? `ไม่พบข้อมูลที่ตรงกับ "${searchQuery}" ในหมวด ${source}`
              : `แหล่งข้อมูล "${source}" ไม่มีรายการให้แสดงผลในขณะนี้`}
          </p>
          <button
            onClick={() =>
              searchQuery ? handleSearchChange("") : handleSelectSource("products")
            }
            className="px-5 py-2 bg-sky-500 text-white text-sm font-medium rounded-xl hover:bg-sky-600 cursor-pointer transition-colors"
          >
            {searchQuery ? "ล้างคำค้นหา" : "กลับสู่หมวดหมู่หลัก"}
          </button>
        </div>
      ) : (
        // สถานะที่ 4: แสดงรายการข้อมูลปกติ
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              onClick={() => handleSelectItem(String(item.id))}
              className="p-5 bg-white rounded-xl border border-gray-200 hover:border-sky-400 hover:shadow-md transition-all cursor-pointer group"
            >
              <div className="flex justify-between items-start gap-2">
                <h2 className="font-bold text-blue-800 group-hover:text-sky-600 transition-colors">
                  {item.title}
                </h2>
                <span className="text-xs px-2.5 py-1 rounded-lg bg-sky-50 text-sky-600 font-medium shrink-0 group-hover:bg-sky-100">
                  รายละเอียด →
                </span>
              </div>
              <p className="text-gray-500 text-sm mt-2 line-clamp-2">
                {item.subtitle}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* [W.2] Modal แสดงรายละเอียดเพิ่มเติมแบบไม่ Reload หน้า */}
      {selectedItem && (
        <div
          onClick={() => handleSelectItem(null)}
          className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl border border-sky-100"
          >
            <div className="flex justify-between items-center mb-4">
              <span className="px-3 py-1 bg-sky-100 text-sky-700 text-xs font-semibold rounded-full uppercase">
                {source} • ID: {selectedItem.id}
              </span>
              <button
                onClick={() => handleSelectItem(null)}
                aria-label="ปิดหน้าต่าง"
                className="text-gray-400 hover:text-gray-700 text-lg font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <h2 className="text-xl font-bold text-blue-950 mb-3">
              {selectedItem.title}
            </h2>
            <p className="text-gray-600 leading-relaxed mb-6">
              {selectedItem.subtitle}
            </p>

            <div className="flex justify-between items-center pt-4 border-t border-gray-100">
              <span className="text-xs text-gray-400">
                กดปุ่ม ESC หรือคลิกพื้นที่ว่างเพื่อปิด
              </span>
              <button
                onClick={() => handleSelectItem(null)}
                className="px-5 py-2 bg-sky-500 text-white font-medium rounded-xl hover:bg-sky-600 cursor-pointer transition-colors"
              >
                ปิดหน้าต่าง
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

export default function BlogSpaPage() {
  return (
    <Suspense fallback={<p className="p-8 text-gray-400">กำลังเตรียมหน้าเว็บ...</p>}>
      <BlogSpaContent />
    </Suspense>
  );
}