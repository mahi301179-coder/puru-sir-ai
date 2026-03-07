import { useState } from "react";
import { Users, CreditCard, TrendingUp, UserPlus, Clock, Gift, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import Navbar from "@/components/Navbar";
import { toast } from "sonner";

const mockStudents = [
  { id: 1, name: "Ravi Kumar", email: "ravi@example.com", class: 10, stream: "-", status: "trial" as const, trialEnd: "2024-12-20" },
  { id: 2, name: "Priya Sharma", email: "priya@example.com", class: 12, stream: "Science", status: "active" as const, trialEnd: "-" },
  { id: 3, name: "Arjun Patel", email: "arjun@example.com", class: 8, stream: "-", status: "expired" as const, trialEnd: "2024-12-10" },
  { id: 4, name: "Sneha Gupta", email: "sneha@example.com", class: 11, stream: "Arts", status: "trial" as const, trialEnd: "2024-12-22" },
  { id: 5, name: "Amit Singh", email: "amit@example.com", class: 9, stream: "-", status: "active" as const, trialEnd: "-" },
];

const statusColors = { trial: "bg-accent/10 text-accent", active: "bg-primary/10 text-primary", expired: "bg-destructive/10 text-destructive" };

const stats = [
  { icon: Users, label: "Total Students", value: "1,247" },
  { icon: CreditCard, label: "Active Subscriptions", value: "834" },
  { icon: Gift, label: "Trial Users", value: "189" },
  { icon: Clock, label: "Expired Trials", value: "224" },
  { icon: TrendingUp, label: "Monthly Revenue", value: "₹4,12,500" },
  { icon: UserPlus, label: "New Signups Today", value: "23" },
];

export default function Admin() {
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");

  const filtered = mockStudents.filter(s => {
    if (filter !== "all" && s.status !== filter) return false;
    if (search && !s.name.toLowerCase().includes(search.toLowerCase()) && !s.email.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="container py-8">
        <h1 className="mb-6 font-display text-2xl font-bold text-foreground">Admin Dashboard</h1>

        {/* Stats */}
        <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          {stats.map((st, i) => (
            <div key={i} className="rounded-2xl bg-card p-4 shadow-card">
              <st.icon className="mb-2 h-5 w-5 text-primary" />
              <p className="text-xs text-muted-foreground">{st.label}</p>
              <p className="font-display text-xl font-bold text-foreground">{st.value}</p>
            </div>
          ))}
        </div>

        {/* Trial Analytics */}
        <div className="mb-8 grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl bg-card p-6 shadow-card">
            <h3 className="mb-4 font-display text-lg font-bold text-foreground">Trial Conversion Rate</h3>
            <div className="flex items-center gap-4">
              <div className="relative h-24 w-24">
                <svg viewBox="0 0 36 36" className="h-24 w-24 -rotate-90">
                  <circle cx="18" cy="18" r="15.9" fill="none" stroke="hsl(var(--muted))" strokeWidth="3" />
                  <circle cx="18" cy="18" r="15.9" fill="none" stroke="hsl(var(--primary))" strokeWidth="3" strokeDasharray="68 100" strokeLinecap="round" />
                </svg>
                <span className="absolute inset-0 flex items-center justify-center font-display text-lg font-bold text-primary">68%</span>
              </div>
              <div className="text-sm text-muted-foreground">68% of trial users convert to paid subscriptions</div>
            </div>
          </div>
          <div className="rounded-2xl bg-card p-6 shadow-card">
            <h3 className="mb-4 font-display text-lg font-bold text-foreground">Quick Actions</h3>
            <div className="space-y-2">
              <Button className="w-full gradient-primary border-0 text-primary-foreground" onClick={() => toast.success("Reminder emails sent!")}>📧 Send Reminders to Expiring Trials</Button>
              <Button variant="outline" className="w-full" onClick={() => toast.info("Export started...")}>📊 Export Student Data</Button>
            </div>
          </div>
        </div>

        {/* Student Table */}
        <div className="rounded-2xl bg-card p-6 shadow-card">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-display text-lg font-bold text-foreground">Student Management</h3>
            <div className="flex gap-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search..." className="pl-9 w-48" />
              </div>
              <Select value={filter} onValueChange={setFilter}>
                <SelectTrigger className="w-32"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="trial">Trial</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="expired">Expired</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-border text-left text-xs text-muted-foreground">
                <th className="pb-3 font-semibold">Name</th><th className="pb-3 font-semibold">Email</th><th className="pb-3 font-semibold">Class</th><th className="pb-3 font-semibold">Stream</th><th className="pb-3 font-semibold">Status</th><th className="pb-3 font-semibold">Trial End</th><th className="pb-3 font-semibold">Actions</th>
              </tr></thead>
              <tbody>
                {filtered.map(st => (
                  <tr key={st.id} className="border-b border-border/50">
                    <td className="py-3 font-medium text-foreground">{st.name}</td>
                    <td className="py-3 text-muted-foreground">{st.email}</td>
                    <td className="py-3">{st.class}</td>
                    <td className="py-3">{st.stream}</td>
                    <td className="py-3"><span className={`rounded-full px-2.5 py-1 text-xs font-bold ${statusColors[st.status]}`}>{st.status}</span></td>
                    <td className="py-3 text-muted-foreground">{st.trialEnd}</td>
                    <td className="py-3">
                      <Button variant="outline" size="sm" onClick={() => toast.success(`Trial extended for ${st.name}`)}>Extend Trial</Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
