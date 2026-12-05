import { cookies } from 'next/headers';
import { addComment, getCommentsByPostId } from '@/lib/comments';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const postId = searchParams.get('postId') || 'general';
  const cookieStore = await cookies();
  const isLoggedIn = Boolean(cookieStore.get('session'));

  return Response.json({
    comments: getCommentsByPostId(postId),
    isLoggedIn,
  });
}

export async function POST(request: Request) {
  // Task W.3: ป้องกันสิทธิ์ฝั่ง Server (ต้องมี session cookie)
  const cookieStore = await cookies();
  const session = cookieStore.get('session');
  if (!session) {
    return Response.json({ error: 'กรุณาเข้าสู่ระบบก่อนแสดงความคิดเห็น' }, { status: 401 });
  }

  const body = await request.json();
  const { postId = 'general', content, rating } = body;

  // Task W.2: Server Validation (อย่างน้อย field ละ 1 เงื่อนไข)
  if (!content || typeof content !== 'string' || content.trim().length < 5) {
    return Response.json({ error: 'ความคิดเห็นต้องมีความยาวอย่างน้อย 5 ตัวอักษร' }, { status: 400 });
  }
  if (typeof rating !== 'number' || rating < 1 || rating > 5) {
    return Response.json({ error: 'คะแนนต้องอยู่ระหว่าง 1 ถึง 5' }, { status: 400 });
  }

  const saved = addComment({
    postId,
    author: `สมาชิก (ID: ${session.value})`,
    content: content.trim(),
    rating,
  });

  return Response.json({ ok: true, item: saved }, { status: 201 });
}