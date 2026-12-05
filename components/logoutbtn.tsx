'use client';
import { useRouter } from 'next/navigation';

export default function LogoutButton() {
  const router = useRouter();

  async function handleLogout() {
    await fetch('/api/logout', { method: 'POST' });
    router.push('/login');
    router.refresh();
  }

  return (
    <button
      onClick={handleLogout}
      className="ml-auto bg-red-600 hover:bg-red-700 text-white text-sm px-3 py-1.5 rounded transition-colors cursor-pointer"
    >
      ออกจากระบบ
    </button>
  );
}