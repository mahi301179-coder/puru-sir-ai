import { useState, useEffect } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { 
  Users, GraduationCap, ClipboardList, 
  BarChart3, MessageSquare, Bell, Search,
  Filter, UserPlus, CheckCircle, XCircle,
  MoreVertical, FileText, PieChart
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import PuruAvatar from "@/components/PuruAvatar";
import { getCurrentUser } from "@/utils/userManager";

export default function TeacherDashboard() {
  const user = getCurrentUser();
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    setTimeout(() => setLoading(false), 800);
  }, []);

  if (!user) return null;

  const students = [
    { name: "Aarav Sharma", id: "ST001", progress: 85, attendance: "98%", status: "online", lastActive: "2 mins ago" },
    { name: "Zoya Khan", id: "ST002", progress: 42, attendance: "76%", status: "offline", lastActive: "3 hours ago" },
    { name: "Rahul Verma", id: "ST003", progress: 68, attendance: "92%", status: "idle", lastActive: "15 mins ago" },
    { name: "Sanya Gupta", id: "ST004", progress: 91, attendance: "100%", status: "online", lastActive: "Just now" }
  ];

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <div className="flex flex-col items-center gap-4">
        <PuruAvatar size="md" state="thinking" />
        <p className="text-slate-400 font-bold uppercase tracking-widest text-[10px] animate-pulse">Initializing Teacher Hub...</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 font-inter">
      <Navbar />
      
      {/* Teacher Command Center Header */}
      <div className="bg-slate-900 text-white py-16">
        <div className="container">
          <div className="flex flex-col lg:flex-row justify-between items-center gap-10">
            <div className="flex items-center gap-8">
              <PuruAvatar size="md" state="speaking" />
              <div>
                <h1 className="text-4xl font-montserrat font-black mb-2 tracking-tight">Classroom Command Hub</h1>
                <p className="text-slate-400 font-bold uppercase tracking-widest text-xs flex items-center gap-3">
                    Teacher ID: <span className="text-indigo-400">#TR-{user.user_id.toUpperCase()}</span> • Class Group: <span className="text-white">GRADE-{user.class_selected}</span>
                </p>
              </div>
            </div>
            
            <div className="flex gap-4">
                <Button className="bg-white text-slate-900 hover:bg-slate-100 rounded-full h-14 px-8 font-black uppercase tracking-widest text-xs border-0 shadow-xl shadow-black/40">
                   <UserPlus className="mr-2 h-4 w-4" /> Add Students
                </Button>
                <Button variant="outline" className="rounded-full border-white/20 text-white h-14 w-14 bg-white/5 hover:bg-white/10 p-0">
                   <Bell size={20} />
                </Button>
            </div>
          </div>
        </div>
      </div>

      <main className="container -mt-10 pb-24">
        {/* Quick Analytics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
           {[
             { label: "Active Students", value: "32", icon: Users, color: "text-blue-600", bg: "bg-blue-50" },
             { label: "Avg. Syllabus Completion", value: "64%", icon: GraduationCap, color: "text-emerald-600", bg: "bg-emerald-50" },
             { label: "Tests Conducted", value: "18", icon: ClipboardList, color: "text-amber-600", bg: "bg-amber-50" },
             { label: "Daily Engagement", value: "High", icon: BarChart3, color: "text-rose-600", bg: "bg-rose-50" }
           ].map((card, i) => (
             <div key={i} className="bg-white p-8 rounded-[2.5rem] shadow-xl shadow-slate-200/50 border border-slate-100 animate-in fade-in slide-in-from-bottom-4" style={{ animationDelay: `${i * 100}ms` }}>
                <div className={`p-4 rounded-2xl ${card.bg} ${card.color} w-fit mb-6`}>
                   <card.icon size={24} />
                </div>
                <p className="text-slate-400 font-bold uppercase tracking-widest text-[10px] mb-1">{card.label}</p>
                <p className="font-montserrat font-black text-3xl text-slate-800 tracking-tight">{card.value}</p>
             </div>
           ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Student Tracker Table */}
            <div className="lg:col-span-2 space-y-8">
                <div className="bg-white rounded-[3rem] shadow-2xl shadow-slate-200/40 border border-slate-100 overflow-hidden">
                    <div className="p-10 border-b border-slate-100 flex flex-wrap gap-6 items-center justify-between">
                        <h3 className="text-xl font-montserrat font-black text-slate-800">Student Progress Tracker</h3>
                        <div className="flex items-center gap-4 flex-1 max-w-sm">
                            <div className="relative flex-1">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
                                <Input 
                                    placeholder="Search student..." 
                                    className="pl-11 h-12 rounded-2xl border-slate-200 focus:ring-primary"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                />
                            </div>
                            <Button variant="outline" className="h-12 w-12 rounded-2xl p-0">
                                <Filter size={18} />
                            </Button>
                        </div>
                    </div>
                    
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-slate-50 border-b border-slate-100 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
                                <tr>
                                    <th className="px-10 py-5">Student</th>
                                    <th className="px-10 py-5">Status</th>
                                    <th className="px-10 py-5">Progress</th>
                                    <th className="px-10 py-5">Attendance</th>
                                    <th className="px-10 py-5 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {students.map((student, i) => (
                                    <tr key={i} className="hover:bg-slate-50/50 transition-colors group">
                                        <td className="px-10 py-6">
                                            <div className="flex items-center gap-4">
                                                <div className="h-10 w-10 rounded-full bg-slate-200 flex items-center justify-center font-black text-slate-500">
                                                    {student.name[0]}
                                                </div>
                                                <div>
                                                    <p className="font-bold text-slate-800">{student.name}</p>
                                                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{student.id}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-10 py-6">
                                            <div className="flex items-center gap-2">
                                                <span className={`h-2 w-2 rounded-full ${student.status === 'online' ? 'bg-emerald-500 animate-pulse' : student.status === 'idle' ? 'bg-amber-500' : 'bg-slate-300'}`} />
                                                <p className="text-xs font-bold text-slate-500 capitalize">{student.status}</p>
                                            </div>
                                        </td>
                                        <td className="px-10 py-6">
                                            <div className="flex items-center gap-3">
                                                <div className="h-1.5 w-24 bg-slate-100 rounded-full overflow-hidden">
                                                    <div className="h-full bg-primary rounded-full" style={{ width: `${student.progress}%` }} />
                                                </div>
                                                <p className="text-xs font-black text-slate-400">{student.progress}%</p>
                                            </div>
                                        </td>
                                        <td className="px-10 py-6 text-sm font-bold text-slate-800">{student.attendance}</td>
                                        <td className="px-10 py-6 text-right">
                                            <Button variant="ghost" size="icon" className="rounded-xl text-slate-400 hover:text-primary">
                                                <MoreVertical size={16} />
                                            </Button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* Sidebar Tools */}
            <div className="space-y-8">
                <div className="bg-white p-10 rounded-[3rem] shadow-xl shadow-slate-200/50 border border-slate-100">
                    <h3 className="text-xl font-montserrat font-black mb-6 flex items-center gap-3">
                        <PieChart className="text-rose-500" /> Quick Reports
                    </h3>
                    <div className="space-y-4">
                        {[
                            { label: "Weekly Progress Summary", icon: FileText, color: "text-blue-600" },
                            { label: "Student Doubt Analysis", icon: MessageSquare, color: "text-indigo-600" },
                            { label: "Performance Ranking", icon: BarChart3, color: "text-amber-600" }
                        ].map((tool, i) => (
                            <button key={i} className="w-full flex items-center gap-4 p-5 rounded-2xl border border-slate-100 hover:border-primary hover:bg-slate-50 transition-all group">
                                <div className={`p-3 rounded-xl bg-slate-50 ${tool.color} group-hover:bg-white group-hover:shadow-lg transition-all`}>
                                   <tool.icon size={20} />
                                </div>
                                <span className="font-bold text-slate-700 text-sm">{tool.label}</span>
                            </button>
                        ))}
                    </div>
                </div>

                <div className="bg-indigo-600 text-white p-10 rounded-[3rem] shadow-2xl shadow-indigo-200 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16" />
                    <h3 className="text-xl font-montserrat font-black mb-4">Class AI Assistant</h3>
                    <p className="text-indigo-100 text-sm mb-8 leading-relaxed">Let Puru Sir analyze your class performance and suggest specific revisions for the whole group.</p>
                    <Button className="w-full bg-white text-indigo-600 hover:bg-white/90 rounded-2xl h-14 font-black uppercase tracking-widest text-xs border-0">
                        Ask Puru Sir for Insights
                    </Button>
                </div>
            </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
