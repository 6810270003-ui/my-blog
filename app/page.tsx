import Image from "next/image";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faHouse, faCoffee } from "@fortawesome/free-solid-svg-icons";
import { faGithub } from "@fortawesome/free-brands-svg-icons";

export default function Home() {
  return (
      <main className="min-h-screen p-12 bg-gray-50">
        <div className="max-w-2xl mx-auto">
          <h1 className="text-4xl font-bold text-blue-900 mb-4">
            🎉 สวัสดี Next.js + TypeScript!
          </h1>
          <p className="text-gray-600 text-lg">
            ชื่อ: <strong>[นาย สมพล จุ๋ยมณี]</strong>
          </p>
          <p className="text-gray-600">
            รหัสนิสิต: <strong>[6810270003]</strong>
          </p>
          <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
            <p className="text-blue-700 font-medium">
              📅 วันที่: {new Date().toLocaleDateString("th-TH")}
            </p>
          </div>
        </div>
      </main>
  );
}
