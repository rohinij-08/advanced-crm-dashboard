"use client";
import type { Customer } from "@/types/customer";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatDate, initials } from "@/lib/utils";
import { Pencil, Trash2 } from "lucide-react";

export function CustomerDetail({ customer, open, onOpenChange, onEdit, onDelete }: { customer: Customer | null; open: boolean; onOpenChange: (open: boolean) => void; onEdit: () => void; onDelete: () => void }) {
  if (!customer) return null;
  return <Dialog open={open} onOpenChange={onOpenChange}><DialogContent className="max-w-2xl"><DialogHeader><DialogTitle>Customer Details</DialogTitle></DialogHeader>
    <div className="mt-3 flex items-center gap-4 border-b border-border pb-5"><div className="grid h-14 w-14 place-items-center rounded-full bg-teal-500 text-lg font-bold">{initials(customer.name)}</div><div className="flex-1"><h3 className="text-lg font-semibold">{customer.name}</h3><p className="text-sm text-muted-foreground">{customer.company}</p></div><div className="flex gap-2"><Button variant="outline" size="sm" onClick={onDelete}><Trash2 className="mr-1.5 h-4 w-4" />Delete</Button><Button size="sm" onClick={onEdit}><Pencil className="mr-1.5 h-4 w-4" />Edit Customer</Button></div></div>
    <div className="grid gap-6 py-5 sm:grid-cols-2"><section><h4 className="mb-3 text-sm font-semibold">Contact Information</h4><Info label="Email" value={customer.email} /><Info label="Phone" value={customer.phone} /></section><section><h4 className="mb-3 text-sm font-semibold">Company & Status</h4><Info label="Company" value={customer.company} /><div className="mt-3"><p className="text-xs text-muted-foreground">Status</p><Badge className={customer.status === "Active" ? "bg-emerald-500/20 text-emerald-300" : "bg-slate-500/20 text-slate-300"}>{customer.status === "Active" ? "Active Customer" : "Inactive Customer"}</Badge></div></section></div>
    <div className="border-t border-border pt-5"><h4 className="mb-3 text-sm font-semibold">Timelines</h4><Info label="Last Contact" value={formatDate(customer.lastContactDate)} /><div className="mt-4"><p className="mb-2 text-sm font-semibold">Notes & Interactions</p><div className="rounded-lg border border-border bg-black/10 p-4 text-sm text-slate-300">{customer.notes || "No notes recorded for this customer."}</div></div></div>
  </DialogContent></Dialog>;
}
function Info({ label, value }: { label: string; value: string }) { return <div className="mb-3"><p className="text-xs text-muted-foreground">{label}</p><p className="mt-1 text-sm">{value}</p></div>; }
