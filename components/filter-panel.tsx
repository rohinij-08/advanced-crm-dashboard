"use client";
import { useState } from "react";
import type { CustomerStatus, FilterState } from "@/types/customer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { X, Save, RotateCcw, Star } from "lucide-react";

const PRESETS: Record<string, FilterState> = {
  "Active Customers": { statuses: ["Active"], companies: [], fromDate: "", toDate: "", phone: "", email: "" },
  "Recent Contacts": { statuses: [], companies: [], fromDate: "2026-06-01", toDate: "2026-08-31", phone: "", email: "" },
  "Inactive Leads": { statuses: ["Inactive"], companies: [], fromDate: "", toDate: "", phone: "", email: "" },
};

export function FilterPanel({ open, onClose, value, onApply, companies }: { open: boolean; onClose: () => void; value: FilterState; onApply: (value: FilterState) => void; companies: string[] }) {
  const [draft, setDraft] = useState(value);
  const [saved, setSaved] = useState<string[]>(["Active Customers", "Recent Contacts", "Inactive Leads"]);
  const [saveName, setSaveName] = useState("");
  if (!open) return null;
  const toggleStatus = (status: CustomerStatus) => setDraft((d) => ({ ...d, statuses: d.statuses.includes(status) ? d.statuses.filter((s) => s !== status) : [...d.statuses, status] }));
  const toggleCompany = (company: string) => setDraft((d) => ({ ...d, companies: d.companies.includes(company) ? d.companies.filter((c) => c !== company) : [...d.companies, company] }));
  const clear = () => setDraft({ statuses: [], companies: [], fromDate: "", toDate: "", phone: "", email: "" });
  const save = () => { if (!saveName.trim()) return; setSaved((items) => [saveName.trim(), ...items]); setSaveName(""); };

  return <aside className="fixed right-0 top-0 z-40 flex h-screen w-full max-w-[390px] flex-col border-l border-border bg-[#111622] shadow-2xl"><div className="flex items-center justify-between border-b border-border px-5 py-4"><h2 className="text-base font-semibold">Filters</h2><Button variant="ghost" size="icon" onClick={onClose}><X className="h-4 w-4" /></Button></div><div className="crm-scroll flex-1 overflow-y-auto p-5">
    <div className="mb-5 flex gap-2"><Input value={saveName} onChange={(e) => setSaveName(e.target.value)} placeholder="Name this filter..." /><Button variant="outline" size="icon" onClick={save} title="Save filter"><Save className="h-4 w-4" /></Button></div>
    <FilterSection title="Status"><div className="space-y-3">{(["Active", "Inactive"] as CustomerStatus[]).map((status) => <CheckRow key={status} checked={draft.statuses.includes(status)} label={status === "Active" ? "Active Customer" : "Inactive Customer"} onCheckedChange={() => toggleStatus(status)} />)}</div></FilterSection>
    <FilterSection title="Company"><div className="max-h-40 space-y-3 overflow-auto">{companies.map((company) => <CheckRow key={company} checked={draft.companies.includes(company)} label={company} onCheckedChange={() => toggleCompany(company)} />)}</div></FilterSection>
    <FilterSection title="Date Range (Last Contact)"><div className="grid grid-cols-2 gap-3"><div><Label>From</Label><Input className="mt-1" type="date" value={draft.fromDate} onChange={(e) => setDraft({ ...draft, fromDate: e.target.value })} /></div><div><Label>To</Label><Input className="mt-1" type="date" value={draft.toDate} onChange={(e) => setDraft({ ...draft, toDate: e.target.value })} /></div></div></FilterSection>
    <FilterSection title="Phone Number"><Input value={draft.phone} onChange={(e) => setDraft({ ...draft, phone: e.target.value })} placeholder="Search phone..." /></FilterSection>
    <FilterSection title="Email Contains"><Input value={draft.email} onChange={(e) => setDraft({ ...draft, email: e.target.value })} placeholder="e.g. @gmail.com" /></FilterSection>
    <Button className="w-full" onClick={() => { onApply(draft); onClose(); }}>Apply Filters</Button>
    <div className="mt-6 flex items-center justify-between"><h3 className="text-sm font-semibold">Saved & Pre-built Filters</h3><Button variant="ghost" size="sm" onClick={clear}><RotateCcw className="mr-1.5 h-3.5 w-3.5" />Clear All</Button></div>
    <div className="mt-3 space-y-1">{saved.map((name) => <button key={name} onClick={() => setDraft(PRESETS[name] || draft)} className="flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-sm hover:bg-accent"><span>{name}</span>{name === "Active Customers" && <Star className="h-3.5 w-3.5 text-yellow-400" />}</button>)}</div>
  </div></aside>;
}
function FilterSection({ title, children }: { title: string; children: React.ReactNode }) { return <section className="mb-6"><h3 className="mb-3 text-xs font-semibold text-slate-300">{title}</h3>{children}</section>; }
function CheckRow({ checked, label, onCheckedChange }: { checked: boolean; label: string; onCheckedChange: () => void }) { return <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-300"><Checkbox checked={checked} onCheckedChange={onCheckedChange} /><span>{label}</span></label>; }
