"use client";
import { useMemo, useState } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { ChevronDown, ChevronUp, GripVertical, Pencil, Trash2 } from "lucide-react";
import type { Customer } from "@/types/customer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatDate, initials } from "@/lib/utils";

type SortKey = "name" | "email" | "lastContactDate";
export function CustomerTable({ customers, onSelect, onEdit, onDelete, selected, onSelectedChange }: { customers: Customer[]; onSelect: (customer: Customer) => void; onEdit: (customer: Customer) => void; onDelete: (customer: Customer) => void; selected: string[]; onSelectedChange: (ids: string[]) => void }) {
  const [sort, setSort] = useState<{ key: SortKey; dir: "asc" | "desc" }>({ key: "name", dir: "asc" });
  const sorted = useMemo(() => [...customers].sort((a,b) => { const av = a[sort.key].toLowerCase(); const bv = b[sort.key].toLowerCase(); return av.localeCompare(bv) * (sort.dir === "asc" ? 1 : -1); }), [customers, sort]);
  const all = sorted.length > 0 && sorted.every((c) => selected.includes(c.id));
  const toggleAll = () => onSelectedChange(all ? [] : sorted.map((c) => c.id));
  const toggle = (id: string) => onSelectedChange(selected.includes(id) ? selected.filter((x) => x !== id) : [...selected, id]);
  const changeSort = (key: SortKey) => setSortState(setSort, key);
  return <div className="overflow-x-auto"><Table><TableHeader><TableRow><TableHead className="w-10"><input aria-label="Select all" type="checkbox" checked={all} onChange={toggleAll} /></TableHead><TableHead>Name <SortButton active={sort.key === "name"} dir={sort.dir} onClick={() => changeSort("name")} /></TableHead><TableHead>Email <SortButton active={sort.key === "email"} dir={sort.dir} onClick={() => changeSort("email")} /></TableHead><TableHead>Phone</TableHead><TableHead>Company</TableHead><TableHead>Status</TableHead><TableHead>Last Contact <SortButton active={sort.key === "lastContactDate"} dir={sort.dir} onClick={() => changeSort("lastContactDate")} /></TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader><TableBody>{sorted.map((customer) => <SortableRow key={customer.id} customer={customer} selected={selected.includes(customer.id)} toggle={toggle} onSelect={onSelect} onEdit={onEdit} onDelete={onDelete} />)}</TableBody></Table></div>;
}
function setSortState(setSort: React.Dispatch<React.SetStateAction<{key: SortKey; dir: "asc" | "desc"}>>, key: SortKey) { setSort((current) => ({ key, dir: current.key === key && current.dir === "asc" ? "desc" : "asc" })); }
function SortButton({ active, dir, onClick }: { active: boolean; dir: "asc" | "desc"; onClick: () => void }) { return <button onClick={onClick} className="ml-1 inline-flex align-middle">{active && dir === "asc" ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3 opacity-50" />}</button>; }
function SortableRow({ customer, selected, toggle, onSelect, onEdit, onDelete }: { customer: Customer; selected: boolean; toggle: (id: string) => void; onSelect: (c: Customer) => void; onEdit: (c: Customer) => void; onDelete: (c: Customer) => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: customer.id });
  return <TableRow ref={setNodeRef} style={{ transform: CSS.Transform.toString(transform), transition }} className={isDragging ? "opacity-50" : ""}><TableCell><input type="checkbox" checked={selected} onChange={() => toggle(customer.id)} /></TableCell><TableCell><button className="flex min-w-[170px] items-center gap-2 text-left" onClick={() => onSelect(customer)}><span {...attributes} {...listeners} className="cursor-grab text-slate-500"><GripVertical className="h-4 w-4" /></span><span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-teal-500/80 text-[10px] font-bold">{initials(customer.name)}</span><span className="font-medium hover:text-teal-300">{customer.name}</span></button></TableCell><TableCell className="text-slate-300">{customer.email}</TableCell><TableCell className="whitespace-nowrap text-slate-300">{customer.phone}</TableCell><TableCell>{customer.company}</TableCell><TableCell><Badge className={customer.status === "Active" ? "bg-emerald-500/15 text-emerald-300" : "bg-slate-500/15 text-slate-300"}>{customer.status}</Badge></TableCell><TableCell className="whitespace-nowrap text-slate-300">{formatDate(customer.lastContactDate)}</TableCell><TableCell><div className="flex justify-end gap-1"><Button variant="ghost" size="icon" onClick={() => onEdit(customer)} title="Edit"><Pencil className="h-4 w-4" /></Button><Button variant="ghost" size="icon" onClick={() => onDelete(customer)} title="Delete"><Trash2 className="h-4 w-4 text-red-400" /></Button></div></TableCell></TableRow>;
}
