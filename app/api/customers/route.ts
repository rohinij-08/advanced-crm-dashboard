import { NextResponse } from "next/server";
import { customers } from "@/lib/mock-data";
import type { CustomerInput } from "@/types/customer";

export async function GET() {
  await new Promise((resolve) => setTimeout(resolve, 350));
  return NextResponse.json(customers);
}

export async function POST(request: Request) {
  const body = (await request.json()) as CustomerInput;
  const customer = { ...body, id: `CUS-${Date.now()}`, createdAt: new Date().toISOString() };
  customers.unshift(customer);
  return NextResponse.json(customer, { status: 201 });
}
