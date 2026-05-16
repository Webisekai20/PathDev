import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    console.log("Body received:", body);
    const { likerId, postId } = body;

    if (!likerId || !postId) {
      console.log("Missing fields!");
      return NextResponse.json(
        { error: "Missing required fields!" },
        { status: 400 },
      );
    }

    let like = await prisma.postLike.create({
      data: { likerId, postId },
    });

    return NextResponse.json(like);
  } catch (error) {
    console.error("POST /api/posts error:", error);
    return NextResponse.json(
      { error: (error as Error).message },
      { status: 500 },
    );
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ userId: string; postId: string }> },
) {
  try {
    const { userId, postId } = await params;

    let like = await prisma.postLike.delete({
      where: {
        postId_likerId: {
          postId: Number(postId),
          likerId: userId,
        },
      },
    });
    if (!like) {
      return NextResponse.json({ error: "Like not found" }, { status: 404 });
    }
    return NextResponse.json(like);
  } catch (e) {
    console.log("DELETE /api/postLike", e);
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}
