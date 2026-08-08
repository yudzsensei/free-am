import { NextResponse } from "next/server";

const ipCache = new Set();

export async function POST(request: Request) {
  try {
    const forwardedFor = request.headers.get("x-forwarded-for");
    const ip = forwardedFor ? forwardedFor.split(',')[0] : "127.0.0.1";

    if (ipCache.has(ip)) {
      return NextResponse.json(
        { message: "satu device hanya bisa 1 kali" },
        { status: 429 } 
      );
    }

    const body = await request.json();
    const { email } = body;

    if (!email) {
      return NextResponse.json({ message: "Email wajib diisi" }, { status: 400 });
    }

    const apiKey = "yudzx";
    const apiUrl = `https://api.theresav.biz.id/premium/alightmotion/send?email=${encodeURIComponent(email)}&apikey=${apiKey}`;

    const res = await fetch(apiUrl, { cache: "no-store" });
    const data = await res.json();

    if (data.message && data.message.toLowerCase().includes("berhasil")) {
      ipCache.add(ip);
    }

    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
  }
}
