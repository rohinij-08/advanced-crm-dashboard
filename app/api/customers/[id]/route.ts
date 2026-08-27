import { NextResponse } from "next/server";
import { customers } from "@/lib/mock-data";
import type { CustomerInput } from "@/types/customer";

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const index = customers.findIndex((customer) => customer.id === id);
  if (index < 0) return NextResponse.json({ message: "Customer not found" }, { status: 404 });
  const body = (await request.json()) as CustomerInput;
  customers[index] = { ...customers[index], ...body };
  return NextResponse.json(customers[index]);
}

export async function DELETE(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const index = customers.findIndex((customer) => customer.id === id);
  if (index < 0) return NextResponse.json({ message: "Customer not found" }, { status: 404 });
  customers.splice(index, 1);
  return NextResponse.json({ ok: true });
}
