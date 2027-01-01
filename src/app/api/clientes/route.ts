import { NextResponse } from "next/server";
import { createCustomer, getCustomer, listCustomers, createCustomerSchema } from "@/modules/crm";
import { getAuthenticatedUser } from "@/modules/auth";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  let user;
  try { user = await getAuthenticatedUser(); } catch { return NextResponse.json({ message: "Authentication service unavailable." }, { status: 503 }); }
  if (!user) return NextResponse.json({ message: "Authentication required." }, { status: 401 });
  const id = new URL(request.url).searchParams.get("id");
  const result = id ? await getCustomer(id) : await listCustomers();
  if (!result.ok) return NextResponse.json({ message: result.error.message }, { status: result.error.code === "NOT_FOUND" ? 404 : result.error.code === "INVALID_ID" ? 400 : 503 });
  return NextResponse.json(result.value, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  let user;
  try { user = await getAuthenticatedUser(); } catch { return NextResponse.json({ message: "Authentication service unavailable." }, { status: 503 }); }
  if (!user) return NextResponse.json({ message: "Authentication required." }, { status: 401 });
  const origin = request.headers.get("origin");
  let originMatches = false;
  try { originMatches = !!origin && new URL(origin).origin === new URL(request.url).origin; } catch { originMatches = false; }
  if (!originMatches) {
    return NextResponse.json({ message: "Request origin is not allowed." }, { status: 403 });
  }
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ message: "Invalid JSON body." }, { status: 400 }); }
  const inputSchema = createCustomerSchema.omit({ createdById: true });
  const parsed = inputSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ message: parsed.error.issues[0]?.message ?? "Invalid customer." }, { status: 422 });
  const result = await createCustomer({ ...parsed.data, createdById: user.id });
  if (!result.ok) return NextResponse.json({ message: result.error.message }, { status: result.error.code === "INVALID_INPUT" ? 422 : 503 });
  return NextResponse.json(result.value, { status: 201, headers: { "Cache-Control": "no-store" } });
}
