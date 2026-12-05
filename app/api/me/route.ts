import { cookies } from "next/headers";

export async function GET() {
  const cookieStore = await cookies();
  const session = cookieStore.get("session")?.value;

  if (!session) {
    return Response.json({ id: null }, { status: 401 });
  }

  return Response.json({ id: session });
}