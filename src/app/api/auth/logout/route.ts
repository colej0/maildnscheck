import { NextResponse } from "next/server";
import { clearSession } from "@/lib/auth";
import { appUrl } from "@/lib/env";

export async function POST() {
  await clearSession();
  return NextResponse.redirect(new URL("/", appUrl()), { status: 303 });
}
