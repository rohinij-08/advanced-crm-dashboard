"use client";

import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { DndContext, closestCenter, type DragEndEvent } from "@dnd-kit/core";
import { arrayMove } from "@dnd-kit/sortable";
import { Bell, Building2, ChevronLeft, ChevronRight, Download, Filter, LayoutDashboard, Moon, Plus, Search, Settings, Sun, Trash2, Users, X } from "lucide-react";
import { toast } from "sonner";
import type { Customer, CustomerInput, FilterState } from "@/types/customer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { CustomerTable } from "@/components/customer-table";
import { CustomerForm } from "@/components/customer-form";
import { CustomerDetail } from "@/components/customer-detail";
import { FilterPanel } from "@/components/filter-panel";

const emptyFilters: FilterState = { statuses: [], companies: [], fromDate: "", toDate: "", phone: "", email: "" };

async function getCustomers(): Promise<Customer[]> { const res = await fetch("/api/customers"); if (!res.ok) throw new Error("Could not load customers"); return res.json(); }
async function createCustomer(data: CustomerInput) { const res = await fetch("/api/customers", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) }); if (!res.ok) throw new Error("Could not create customer"); return res.json(); }
async function updateCustomer(customer: Customer) { const res = await fetch(`/api/customers/${customer.id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(customer) }); if (!res.ok) throw new Error("Could not update customer"); return res.json(); }
async function deleteCustomer(id: string) { const res = await fetch(`/api/customers/${id}`, { method: "DELETE" }); if (!res.ok) throw new Error("Could not delete customer"); return res.json(); }

export default function Home() {
  const queryClient = useQueryClient();
  const { data = [], isLoading, isError, refetch } = useQuery({ queryKey: ["customers"], queryFn: getCustomers });
  const [rows, setRows] = useState<Customer[]>([]);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [filters, setFilters] = useState<FilterState>(emptyFilters);
  const [filterOpen, setFilterOpen] = useState(false);
  const [pageSize, setPageSize] = useState("10");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<string[]>([]);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Customer | null>(null);
  const [detail, setDetail] = useState<Customer | null>(null);
  const [deleting, setDeleting] = useState<Customer | null>(null);
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [activePage, setActivePage] = useState<"dashboard" | "customers" | "companies" | "settings">("dashboard");

  useEffect(() => { setRows(data); }, [data]);
  useEffect(() => { const t = setTimeout(() => setDebouncedSearch(search), 300); return () => clearTimeout(t); }, [search]);
  useEffect(() => { setPage(1); }, [debouncedSearch, filters, pageSize]);
  useEffect(() => { document.documentElement.classList.toggle("light", theme === "light"); }, [theme]);
  useEffect(() => { const listener = (event: KeyboardEvent) => { if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") { event.preventDefault(); setFilterOpen(true); } }; window.addEventListener("keydown", listener); return () => window.removeEventListener("keydown", listener); }, []);

  const companies = useMemo(() => [...new Set(rows.map((customer) => customer.company))], [rows]);
  const filtered = useMemo(() => rows.filter((customer) => {
    const q = debouncedSearch.toLowerCase();
    const matchesSearch = !q || [customer.name, customer.email, customer.company].some((value) => value.toLowerCase().includes(q));
    const matchesStatus = filters.statuses.length === 0 || filters.statuses.includes(customer.status);
    const matchesCompany = filters.companies.length === 0 || filters.companies.includes(customer.company);
    const date = customer.lastContactDate.slice(0, 10);
    const matchesFrom = !filters.fromDate || date >= filters.fromDate;
    const matchesTo = !filters.toDate || date <= filters.toDate;
    const matchesPhone = !filters.phone || customer.phone.toLowerCase().includes(filters.phone.toLowerCase());
    const matchesEmail = !filters.email || customer.email.toLowerCase().includes(filters.email.toLowerCase());
    return matchesSearch && matchesStatus && matchesCompany && matchesFrom && matchesTo && matchesPhone && matchesEmail;
  }), [rows, debouncedSearch, filters]);
  const totalPages = Math.max(1, Math.ceil(filtered.length / Number(pageSize)));
  const visible = filtered.slice((page - 1) * Number(pageSize), page * Number(pageSize));
  const activeFilterCount = filters.statuses.length + filters.companies.length + Number(Boolean(filters.fromDate)) + Number(Boolean(filters.toDate)) + Number(Boolean(filters.phone)) + Number(Boolean(filters.email));

  const createMutation = useMutation({ mutationFn: createCustomer, onSuccess: (created) => { queryClient.setQueryData<Customer[]>(["customers"], (old = []) => [created, ...old]); setFormOpen(false); toast.success("Customer added successfully"); }, onError: () => toast.error("Could not add customer") });
  const updateMutation = useMutation({ mutationFn: updateCustomer, onSuccess: (updated) => { queryClient.setQueryData<Customer[]>(["customers"], (old = []) => old.map((c) => c.id === updated.id ? updated : c)); setFormOpen(false); setDetail(null); toast.success("Customer updated successfully"); }, onError: () => toast.error("Could not update customer") });
  const deleteMutation = useMutation({ mutationFn: deleteCustomer, onSuccess: (_, id) => { queryClient.setQueryData<Customer[]>(["customers"], (old = []) => old.filter((c) => c.id !== id)); setDeleting(null); setDetail(null); setSelected((items) => items.filter((x) => x !== id)); toast.success("Customer deleted"); }, onError: () => toast.error("Could not delete customer") });

  const onSave = (input: CustomerInput) => editing ? updateMutation.mutate({ ...editing, ...input }) : createMutation.mutate(input);
  const openEdit = (customer: Customer) => { setEditing(customer); setFormOpen(true); setDetail(null); };
  const openAdd = () => { setEditing(null); setFormOpen(true); };
  const handleDragEnd = (event: DragEndEvent) => { const { active, over } = event; if (!over || active.id === over.id) return; setRows((items) => arrayMove(items, items.findIndex((x) => x.id === active.id), items.findIndex((x) => x.id === over.id))); toast.success("Customer order updated"); };
  const bulkDelete = async () => { for (const id of selected) await deleteMutation.mutateAsync(id); setSelected([]); };
  const exportCsv = () => { const headers = ["Name", "Email", "Phone", "Company", "Status", "Last Contact Date"]; const csv = [headers, ...filtered.map((c) => [c.name, c.email, c.phone, c.company, c.status, c.lastContactDate.slice(0,10)])].map((row) => row.map((v) => `"${String(v).replaceAll('"','""')}"`).join(",")).join("\n"); const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" })); const a = document.createElement("a"); a.href = url; a.download = "crm-customers.csv"; a.click(); URL.revokeObjectURL(url); toast.success("CSV exported"); };

  const navItems = [
    { id: "dashboard" as const, icon: <LayoutDashboard />, label: "Dashboard" },
    { id: "customers" as const, icon: <Users />, label: "Customers" },
    { id: "companies" as const, icon: <Building2 />, label: "Companies" },
    { id: "settings" as const, icon: <Settings />, label: "Settings" },
  ];
  const activeTitle = navItems.find((item) => item.id === activePage)?.label ?? "Dashboard";
  const activeCompanies = companies.map((company) => ({ company, count: rows.filter((c) => c.company === company).length }));

  return <main className="min-h-screen bg-[#071016] text-slate-100"><div className="flex min-h-screen">
    <aside className="hidden w-56 shrink-0 border-r border-slate-800/80 bg-[#0b151b] p-3 lg:block">
      <div className="flex items-center gap-2 px-3 py-4"><div className="grid h-9 w-9 place-items-center rounded-lg bg-gradient-to-br from-teal-400 to-emerald-600 font-bold text-slate-950 shadow-lg shadow-teal-500/20">GQ</div><div><span className="block font-bold tracking-wide">Greentiq CRM</span><span className="block text-[9px] uppercase tracking-[.18em] text-slate-500">Customer Management</span></div></div>
      <nav className="mt-5 space-y-1">{navItems.map((item) => <Nav key={item.id} active={activePage === item.id} icon={item.icon} text={item.label} onClick={() => setActivePage(item.id)} />)}</nav>
    </aside>
    <section className="min-w-0 flex-1"><header className="flex h-16 items-center justify-between border-b border-slate-800/80 bg-[#0b151b]/90 px-4 sm:px-6"><div className="flex min-w-0 flex-1 items-center gap-3"><div className="relative max-w-xl flex-1"><Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" /><Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search customers..." className="border-slate-800 bg-slate-950/50 pl-9" /><kbd className="absolute right-2 top-2 hidden rounded border border-slate-700 px-1.5 text-[10px] text-slate-500 sm:block">⌘K</kbd></div></div><div className="ml-3 flex items-center gap-1"><Button variant="ghost" size="icon"><Bell className="h-4 w-4" /></Button><Button variant="ghost" size="icon" onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>{theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}</Button><button onClick={() => setActivePage("settings")} className="ml-2 flex items-center gap-2 rounded-full px-2 py-1.5 hover:bg-slate-800/70"><div className="grid h-8 w-8 place-items-center rounded-full bg-gradient-to-br from-teal-400 to-emerald-600 text-xs font-bold text-slate-950">RJ</div><span className="hidden text-sm font-medium sm:block">Rohini J</span></button></div></header>
      <div className="border-b border-slate-800/80 bg-[#09141a] px-4 py-2 lg:hidden"><div className="flex gap-1 overflow-x-auto">{navItems.map((item) => <button key={item.id} onClick={() => setActivePage(item.id)} className={`flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm ${activePage === item.id ? "bg-teal-500/15 text-teal-300" : "text-slate-400"}`}>{item.icon}<span>{item.label}</span></button>)}</div></div>
      <div className="p-4 sm:p-6">
        {activePage === "settings" ? <SettingsPage theme={theme} setTheme={setTheme} /> : activePage === "companies" ? <CompaniesPage companies={activeCompanies} /> : <>
          <div className="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-end"><div><p className="text-xs uppercase tracking-[.2em] text-teal-400">Greentiq CRM</p><h1 className="mt-1 text-2xl font-bold">{activeTitle}</h1><p className="mt-1 text-sm text-slate-500">{activePage === "dashboard" ? "Customer activity and key metrics at a glance." : "Manage customer records, contact details and follow-ups."}</p></div><div className="flex flex-wrap gap-2"><Button variant="outline" onClick={exportCsv}><Download className="mr-2 h-4 w-4" />Export CSV</Button><Button variant="outline" onClick={() => setFilterOpen(true)}><Filter className="mr-2 h-4 w-4" />Filters{activeFilterCount > 0 && <Badge className="ml-2 bg-teal-500/20 text-teal-300">{activeFilterCount}</Badge>}</Button><Button onClick={openAdd}><Plus className="mr-2 h-4 w-4" />Add Customer</Button></div></div>
          <div className="mb-5 grid gap-3 md:grid-cols-3"><Stat icon={<Users />} label="Total Customers" value={rows.length.toLocaleString()} trend="+3.2%"/><Stat icon={<Building2 />} label="Active Customers" value={rows.filter((c) => c.status === "Active").length.toLocaleString()} trend="+5.8%"/><Stat icon={<Bell />} label="Contacted This Week" value={rows.filter((c) => Date.now() - new Date(c.lastContactDate).getTime() <= 7 * 24 * 60 * 60 * 1000).length.toLocaleString()} trend="Recent activity"/></div>
          <Card className="overflow-hidden"><div className="flex flex-col gap-3 border-b border-border p-4 md:flex-row md:items-center md:justify-between"><div><h2 className="font-semibold">{activePage === "dashboard" ? "Recent Customers" : "Customer List"}</h2><p className="text-xs text-muted-foreground">{filtered.length} matching records</p></div><div className="flex items-center gap-2">{selected.length > 0 && <><Badge className="bg-teal-500/15 text-teal-300">{selected.length} selected</Badge><Button size="sm" variant="destructive" onClick={bulkDelete}><Trash2 className="mr-1.5 h-3.5 w-3.5" />Bulk Delete</Button></>}{activeFilterCount > 0 && <Button size="sm" variant="ghost" onClick={() => setFilters(emptyFilters)}><X className="mr-1 h-3.5 w-3.5" />Clear</Button>}</div></div>
            {isLoading ? <LoadingRows /> : isError ? <div className="p-12 text-center"><p className="mb-3 text-red-300">Unable to load customers.</p><Button onClick={() => refetch()}>Retry</Button></div> : filtered.length === 0 ? <div className="p-12 text-center"><p className="font-medium">No customers found</p><p className="mt-1 text-sm text-muted-foreground">Try changing your search or filters.</p></div> : <DndContext collisionDetection={closestCenter} onDragEnd={handleDragEnd}><CustomerTable customers={visible} onSelect={setDetail} onEdit={openEdit} onDelete={setDeleting} selected={selected} onSelectedChange={setSelected} /></DndContext>}
            <div className="flex flex-col gap-3 border-t border-border px-4 py-3 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between"><span>Showing {filtered.length === 0 ? 0 : (page - 1) * Number(pageSize) + 1} to {Math.min(page * Number(pageSize), filtered.length)} of {filtered.length} entries</span><div className="flex items-center gap-3"><Select value={pageSize} onValueChange={setPageSize}><SelectTrigger className="w-28"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="10">10 / page</SelectItem><SelectItem value="25">25 / page</SelectItem><SelectItem value="50">50 / page</SelectItem></SelectContent></Select><div className="flex items-center gap-1"><Button variant="outline" size="icon" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}><ChevronLeft className="h-4 w-4" /></Button><span className="px-2">{page} / {totalPages}</span><Button variant="outline" size="icon" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}><ChevronRight className="h-4 w-4" /></Button></div></div></div>
          </Card>
        </>}
      </div>
    </section>
  </div>
  <FilterPanel open={filterOpen} onClose={() => setFilterOpen(false)} value={filters} onApply={setFilters} companies={companies} />
  <CustomerForm open={formOpen} onOpenChange={setFormOpen} customer={editing} onSubmit={onSave} submitting={createMutation.isPending || updateMutation.isPending} />
  <CustomerDetail customer={detail} open={Boolean(detail)} onOpenChange={(open) => !open && setDetail(null)} onEdit={() => detail && openEdit(detail)} onDelete={() => detail && setDeleting(detail)} />
  <AlertDialog open={Boolean(deleting)} onOpenChange={(open) => !open && setDeleting(null)}><AlertDialogContent><AlertDialogHeader><AlertDialogTitle>Delete customer?</AlertDialogTitle><AlertDialogDescription>This action cannot be undone. {deleting?.name} will be permanently removed from this CRM list.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction onClick={() => deleting && deleteMutation.mutate(deleting.id)} disabled={deleteMutation.isPending}>{deleteMutation.isPending ? "Deleting..." : "Delete"}</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog>
  </main>;
}

function Nav({ icon, text, active, onClick }: { icon: React.ReactNode; text: string; active?: boolean; onClick?: () => void }) { return <button onClick={onClick} className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm transition ${active ? "bg-teal-500/15 text-teal-300" : "text-slate-500 hover:bg-slate-800/60 hover:text-slate-200"}`}>{icon && <span className="[&>svg]:h-4 [&>svg]:w-4">{icon}</span>}{text}</button>; }
function Stat({ icon, label, value, trend, negative }: { icon: React.ReactNode; label: string; value: string; trend: string; negative?: boolean }) { return <Card className="p-4"><div className="flex items-start gap-3"><div className="grid h-10 w-10 place-items-center rounded-lg bg-teal-500/10 text-teal-400 [&>svg]:h-5 [&>svg]:w-5">{icon}</div><div><p className="text-2xl font-bold">{value}</p><p className="text-xs text-muted-foreground">{label}</p><p className={`mt-1 text-[11px] ${negative ? "text-red-400" : "text-emerald-400"}`}>Trend {trend}</p></div></div></Card>; }
function LoadingRows() { return <div className="space-y-2 p-4">{Array.from({ length: 10 }).map((_, i) => <div key={i} className="h-12 animate-pulse rounded-md bg-slate-800/50" />)}</div>; }

function CompaniesPage({ companies }: { companies: { company: string; count: number }[] }) {
  return <div><div className="mb-6"><p className="text-xs uppercase tracking-[.2em] text-teal-400">Greentiq CRM</p><h1 className="mt-1 text-2xl font-bold">Companies</h1><p className="mt-1 text-sm text-slate-500">Customer distribution by company.</p></div><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{companies.map(({ company, count }) => <Card key={company} className="p-5"><div className="flex items-center justify-between"><div className="grid h-10 w-10 place-items-center rounded-lg bg-teal-500/10 text-teal-400"><Building2 className="h-5 w-5" /></div><Badge>{count} customers</Badge></div><h2 className="mt-4 font-semibold">{company}</h2><p className="mt-1 text-sm text-muted-foreground">Active customer accounts</p></Card>)}</div></div>;
}

function SettingsPage({ theme, setTheme }: { theme: "dark" | "light"; setTheme: (theme: "dark" | "light") => void }) {
  return <div className="max-w-3xl"><div className="mb-6"><p className="text-xs uppercase tracking-[.2em] text-teal-400">Greentiq CRM</p><h1 className="mt-1 text-2xl font-bold">Settings</h1><p className="mt-1 text-sm text-slate-500">Manage your profile and application preferences.</p></div><div className="space-y-4"><Card className="p-5"><div className="flex items-center gap-4"><div className="grid h-14 w-14 place-items-center rounded-full bg-gradient-to-br from-teal-400 to-emerald-600 font-bold text-slate-950">RJ</div><div><h2 className="font-semibold">Rohini J</h2><p className="text-sm text-muted-foreground">Administrator</p></div></div></Card><Card className="p-5"><div className="flex items-center justify-between"><div><h2 className="font-semibold">Appearance</h2><p className="text-sm text-muted-foreground">Choose the interface theme.</p></div><Button variant="outline" onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>{theme === "dark" ? <Sun className="mr-2 h-4 w-4" /> : <Moon className="mr-2 h-4 w-4" />}{theme === "dark" ? "Light Mode" : "Dark Mode"}</Button></div></Card></div></div>;
}
