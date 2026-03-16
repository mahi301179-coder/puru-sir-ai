import { useState, useEffect } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Users, CreditCard, Clock, TrendingUp, Search, Filter, ShieldCheck, Download, FileJson } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { getUsers } from "@/utils/userManager";
import { toast } from "sonner";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function Admin() {
    const [stats, setStats] = useState<any>(null);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [cls, setCls] = useState<string>("10");
    const [subject, setSubject] = useState<string>("science");
    const [chapter, setChapter] = useState<string>("");
    const [content, setContent] = useState<string>("{}");
    const [lang, setLang] = useState<string>("");

    useEffect(() => {
        // Fetch stats from our simulated backend
        fetch('/api/admin/stats')
            .then(res => res.json())
            .then(data => {
                setStats(data);
                setLoading(false);
            });
    }, []);

    const exportToCSV = () => {
        const users = getUsers();
        if (users.length === 0) {
            toast.error("No data available to export.");
            return;
        }

        const headers = [
            "Registration_ID", "Registration_Date", "Role", "Name", "Email", "Mobile", 
            "Class", "City", "State", "Country", "Parent_Email", "Parent_Name", 
            "Parent_Phone", "Trial_Start", "Trial_End", "Status", "Sub_Plan", 
            "Sub_Start", "Sub_End", "Payment_Ref"
        ];

        const rows = users.map(u => [
            u.user_id, u.signup_date, u.role, u.name, u.email, u.mobile, 
            u.class_selected, u.city || "", u.state || "", u.country || "", 
            u.parent_email || "", u.parent_name || "", u.parent_phone || "", 
            u.trial_start_date, u.trial_end_date, u.subscription_status, 
            u.subscription_plan, u.subscription_start_date, u.subscription_end_date, 
            u.payment_reference_id || ""
        ]);

        const csvContent = [headers, ...rows].map(e => e.join(",")).join("\n");
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.setAttribute("href", url);
        link.setAttribute("download", `puru_sir_database_${new Date().toISOString().split('T')[0]}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        toast.success("Database exported to CSV successfully! 📂");
    };

    const allUsers = getUsers();
    const filteredUsers = allUsers.filter(u => 
        u.name.toLowerCase().includes(search.toLowerCase()) || 
        u.email.toLowerCase().includes(search.toLowerCase())
    );

    if (loading) return (
        <div className="min-h-screen flex items-center justify-center">
            <div className="animate-spin h-10 w-10 border-4 border-primary border-t-transparent rounded-full" />
        </div>
    );

    return (
        <div className="min-h-screen bg-slate-50 font-inter">
            <Navbar />
            
            <div className="bg-slate-900 text-white py-12">
                <div className="container">
                    <div className="flex justify-between items-end">
                        <div>
                            <h1 className="text-4xl font-montserrat font-black mb-2">Admin Command Center</h1>
                            <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">Production Monitoring & Control</p>
                        </div>
                         <Button 
                            onClick={exportToCSV}
                            className="bg-white/10 hover:bg-white/20 text-white gap-2 rounded-full border border-white/10"
                        >
                            <Download size={16} /> Export CSV
                        </Button>
                    </div>
                </div>
            </div>

            <main className="container -mt-8 pb-20">
                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
                    {[
                        { label: "Total Students", value: stats.totalStudents, icon: Users, color: "text-blue-600", bg: "bg-blue-50" },
                        { label: "Active Subscriptions", value: stats.activeSubscriptions, icon: ShieldCheck, color: "text-emerald-600", bg: "bg-emerald-50" },
                        { label: "Monthly Revenue", value: `₹${stats.revenue.monthly.toLocaleString()}`, icon: CreditCard, color: "text-amber-600", bg: "bg-amber-50" },
                        { label: "Trial Users", value: stats.trialUsers, icon: Clock, color: "text-indigo-600", bg: "bg-indigo-50" }
                    ].map((card, i) => (
                        <div key={i} className="bg-white p-8 rounded-[2.5rem] shadow-xl shadow-slate-200/50 border border-slate-100 flex flex-col justify-between">
                            <div className={`p-4 rounded-2xl ${card.bg} ${card.color} w-fit mb-6`}>
                                <card.icon size={24} />
                            </div>
                            <div>
                                <p className="text-slate-400 font-bold uppercase tracking-widest text-[10px] mb-1">{card.label}</p>
                                <h2 className="text-3xl font-montserrat font-black text-slate-800 tracking-tight">{card.value}</h2>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Content Uploader */}
                <div className="bg-white p-10 rounded-[3rem] shadow-2xl shadow-slate-200/40 border border-slate-100 mb-12">
                    <h3 className="text-xl font-montserrat font-black mb-6 flex items-center gap-3">
                        <FileJson className="text-rose-600" /> Upload Chapter Content (File-system)
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                        <div>
                            <label className="text-xs font-bold text-slate-500 block mb-2">Class</label>
                            <Select value={cls} onValueChange={setCls}>
                                <SelectTrigger><SelectValue /></SelectTrigger>
                                <SelectContent>
                                    {Array.from({ length: 7 }, (_, i) => String(i + 6)).map((c) => (
                                        <SelectItem key={c} value={c}>Class {c}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div>
                            <label className="text-xs font-bold text-slate-500 block mb-2">Subject</label>
                            <Input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="e.g. science" />
                        </div>
                        <div>
                            <label className="text-xs font-bold text-slate-500 block mb-2">Chapter</label>
                            <Input value={chapter} onChange={(e) => setChapter(e.target.value)} placeholder="e.g. cell_structure" />
                        </div>
                        <div>
                            <label className="text-xs font-bold text-slate-500 block mb-2">Language (optional)</label>
                            <Input value={lang} onChange={(e) => setLang(e.target.value)} placeholder="e.g. hindi, marathi, english" />
                        </div>
                    </div>
                    <div className="mb-4">
                        <label className="text-xs font-bold text-slate-500 block mb-2">Content (JSON)</label>
                        <textarea
                            value={content}
                            onChange={(e) => setContent(e.target.value)}
                            className="w-full h-40 rounded-2xl border border-slate-200 p-4 font-mono text-sm"
                            placeholder='{"sections":[{"topic":"Intro","content":"..."}]}'
                        />
                    </div>
                    <div className="flex gap-3">
                        <Button
                            className="rounded-2xl"
                            onClick={async () => {
                                try {
                                    const parsed = JSON.parse(content);
                                    const resp = await fetch("/api/content/upload", {
                                        method: "POST",
                                        headers: {
                                            "Content-Type": "application/json",
                                            "X-Admin-Key": import.meta.env.VITE_ADMIN_KEY || ""
                                        },
                                        body: JSON.stringify({
                                            class: cls,
                                            subject,
                                            chapter,
                                            content: parsed,
                                            lang: lang || undefined
                                        })
                                    });
                                    if (!resp.ok) {
                                        const err = await resp.json().catch(() => ({}));
                                        throw new Error(err.error || "Upload failed");
                                    }
                                    toast.success("Chapter uploaded successfully.");
                                } catch (err: any) {
                                    toast.error(err.message || "Invalid JSON or upload error.");
                                }
                            }}
                        >
                            Upload
                        </Button>
                        <Button
                            variant="outline"
                            className="rounded-2xl"
                            onClick={async () => {
                                try {
                                    const resp = await fetch(`/api/content/chapters?class=${cls}&subject=${subject}`);
                                    const data = await resp.json();
                                    toast.info(`Chapters in class${cls}/${subject}: ${data.chapters?.length || 0}`);
                                } catch {
                                    toast.error("Unable to list chapters.");
                                }
                            }}
                        >
                            List Chapters
                        </Button>
                    </div>
                </div>

                {/* Charts Section */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
                    <div className="bg-white p-10 rounded-[3rem] shadow-2xl shadow-slate-200/40 border border-slate-100">
                        <h3 className="text-xl font-montserrat font-black mb-8 flex items-center gap-3">
                            <TrendingUp className="text-primary" /> Revenue Growth Trends
                        </h3>
                        <div className="h-[300px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={stats.revenueChart}>
                                    <defs>
                                        <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#1e40af" stopOpacity={0.8}/>
                                            <stop offset="95%" stopColor="#1e40af" stopOpacity={0}/>
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                                    <XAxis dataKey="name" fontSize={12} fontStyle="bold" axisLine={false} tickLine={false} />
                                    <YAxis fontSize={12} fontStyle="bold" axisLine={false} tickLine={false} tickFormatter={(v) => `₹${v}`} />
                                    <Tooltip />
                                    <Area type="monotone" dataKey="revenue" stroke="#1e40af" fillOpacity={1} fill="url(#colorRev)" strokeWidth={4} />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    <div className="bg-white p-10 rounded-[3rem] shadow-2xl shadow-slate-200/40 border border-slate-100">
                        <h3 className="text-xl font-montserrat font-black mb-8 flex items-center gap-3">
                            <Search className="text-indigo-600" /> Subscription Distribution
                        </h3>
                        <div className="h-[300px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={[
                                    { name: "6-8", count: 450 },
                                    { name: "9-10", count: 680 },
                                    { name: "11-12", count: 320 }
                                ]}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                                    <XAxis dataKey="name" fontSize={12} fontStyle="bold" axisLine={false} tickLine={false} />
                                    <YAxis axisLine={false} tickLine={false} />
                                    <Tooltip />
                                    <Bar dataKey="count" fill="#6366f1" radius={[10, 10, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>

                {/* User Table Management */}
                <div className="bg-white rounded-[3rem] shadow-2xl shadow-slate-200/40 border border-slate-100 overflow-hidden">
                    <div className="p-10 border-b border-slate-100 flex flex-wrap gap-6 items-center justify-between">
                        <h3 className="text-xl font-montserrat font-black">Student Records Management</h3>
                        <div className="flex items-center gap-4 flex-1 max-w-md">
                            <div className="relative flex-1">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
                                <Input 
                                    placeholder="Search by name, email or mobile..." 
                                    className="pl-11 h-12 rounded-2xl border-slate-200 focus:ring-primary"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                />
                            </div>
                            <Button variant="outline" className="h-12 w-12 rounded-2xl p-0">
                                <Filter size={20} />
                            </Button>
                        </div>
                    </div>
                    
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-slate-50 border-b border-slate-100 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
                                <tr>
                                    <th className="px-10 py-5">Student Information</th>
                                    <th className="px-10 py-5">Class</th>
                                    <th className="px-10 py-5">Status</th>
                                    <th className="px-10 py-5">Expiry Date</th>
                                    <th className="px-10 py-5 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {filteredUsers.map((user, i) => (
                                     <tr key={i} className="hover:bg-slate-50 transition-colors group">
                                         <td className="px-10 py-6">
                                             <div className="flex items-center gap-4">
                                                 <div className="h-10 w-10 rounded-full bg-slate-200 flex items-center justify-center font-black text-slate-500 text-xs">
                                                     {user.name[0]}
                                                 </div>
                                                 <div>
                                                     <p className="font-bold text-slate-800">{user.name}</p>
                                                     <p className="text-xs text-slate-400">{user.email}</p>
                                                 </div>
                                             </div>
                                         </td>
                                         <td className="px-10 py-6 text-sm font-bold text-slate-600">Class {user.class_selected}</td>
                                         <td className="px-10 py-6">
                                             <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${
                                                 user.subscription_status === 'active' ? 'bg-emerald-100 text-emerald-700' : 
                                                 user.subscription_status === 'trial' ? 'bg-blue-100 text-blue-700' : 'bg-rose-100 text-rose-700'
                                             }`}>
                                                 {user.subscription_status}
                                             </span>
                                         </td>
                                         <td className="px-10 py-6 text-sm font-bold text-slate-500">
                                             {user.subscription_status === 'active' ? user.subscription_end_date.split('T')[0] : user.trial_end_date.split('T')[0]}
                                         </td>
                                         <td className="px-10 py-6 text-right">
                                             <Button variant="ghost" size="sm" className="font-bold text-primary group-hover:bg-primary group-hover:text-white rounded-xl">Manage</Button>
                                         </td>
                                     </tr>
                                 ))}
                                 {filteredUsers.length === 0 && (
                                     <tr>
                                         <td colSpan={5} className="py-20 text-center text-slate-400 font-bold uppercase tracking-widest text-xs">
                                             No student records found
                                         </td>
                                     </tr>
                                 )}
                             </tbody>
                        </table>
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
}
