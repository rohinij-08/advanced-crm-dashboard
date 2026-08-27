"use client";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import type { Customer, CustomerInput } from "@/types/customer";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const schema = z.object({
  name: z.string().trim().min(2, "Name is required"),
  email: z.string().trim().email("Enter a valid email"),
  phone: z.string().trim().regex(/^[6-9][0-9]{9}$/, "Enter a valid 10-digit mobile number"),
  company: z.string().trim().min(1, "Company is required"),
  status: z.enum(["Active", "Inactive"]),
  lastContactDate: z.string().min(1, "Date is required"),
  notes: z.string().max(500, "Keep notes under 500 characters"),
});

type FormValues = z.infer<typeof schema>;

export function CustomerForm({ open, onOpenChange, customer, onSubmit, submitting }: { open: boolean; onOpenChange: (open: boolean) => void; customer?: Customer | null; onSubmit: (data: CustomerInput) => void; submitting?: boolean }) {
  const form = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: { name: "", email: "", phone: "", company: "Acme Corp", status: "Active", lastContactDate: new Date().toISOString().slice(0, 10), notes: "" } });
  useEffect(() => {
    if (open) form.reset(customer ? { name: customer.name, email: customer.email, phone: customer.phone, company: customer.company, status: customer.status, lastContactDate: customer.lastContactDate.slice(0, 10), notes: customer.notes } : { name: "", email: "", phone: "", company: "Acme Corp", status: "Active", lastContactDate: new Date().toISOString().slice(0, 10), notes: "" });
  }, [open, customer, form]);

  return <Dialog open={open} onOpenChange={onOpenChange}><DialogContent><DialogHeader><DialogTitle>{customer ? "Edit Customer" : "Add Customer"}</DialogTitle></DialogHeader>
    <form className="mt-5 grid gap-4" onSubmit={form.handleSubmit((data) => onSubmit(data))}>
      <Field label="Name *" error={form.formState.errors.name?.message}><Input {...form.register("name")} placeholder="Arun Kumar" /></Field>
      <Field label="Email *" error={form.formState.errors.email?.message}><Input {...form.register("email")} type="email" placeholder="arun.kumar@gmail.com" /></Field>
      <Field label="Phone *" error={form.formState.errors.phone?.message}><Input {...form.register("phone")} placeholder="9876543210" inputMode="numeric" maxLength={10} /></Field>
      <div className="grid gap-4 sm:grid-cols-2"><Field label="Company" error={form.formState.errors.company?.message}><Input {...form.register("company")} /></Field><Field label="Status" error={form.formState.errors.status?.message}><Select value={form.watch("status")} onValueChange={(value: FormValues["status"]) => form.setValue("status", value)}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="Active">Active Customer</SelectItem><SelectItem value="Inactive">Inactive Customer</SelectItem></SelectContent></Select></Field></div>
      <Field label="Last Contact Date" error={form.formState.errors.lastContactDate?.message}><Input {...form.register("lastContactDate")} type="date" /></Field>
      <Field label="Notes" error={form.formState.errors.notes?.message}><Textarea {...form.register("notes")} placeholder="Meeting notes and follow-up items..." /></Field>
      <div className="flex justify-end gap-2 pt-2"><Button type="button" variant="secondary" onClick={() => onOpenChange(false)}>Cancel</Button><Button disabled={submitting} type="submit">{submitting ? "Saving..." : customer ? "Save Changes" : "Add Customer"}</Button></div>
    </form>
  </DialogContent></Dialog>;
}
function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) { return <div className="grid gap-1.5"><Label>{label}</Label>{children}{error && <p className="text-xs text-red-400">{error}</p>}</div>; }
