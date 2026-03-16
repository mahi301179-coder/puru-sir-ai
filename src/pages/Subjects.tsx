import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PuruAvatar from "@/components/PuruAvatar";
import { type Stream } from "@/lib/data";
import { getCurrentUser, validateUserStatus } from "@/utils/userManager";
import { getSelectedClass, setSelectedClass } from "@/utils/classSelection";
import { toast } from "sonner";

export default function Subjects() {
  const user = getCurrentUser();
  const navigate = useNavigate();
  const [classNum, setClassNum] = useState(getSelectedClass());
  const [stream, setStream] = useState<Stream>("science");
  const [isTrialExpired, setIsTrialExpired] = useState(false);
  const [subjectsApi, setSubjectsApi] = useState<string[]>([]);
  const [lang, setLang] = useState<string>("English");

  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }
    if (user) {
      const validated = validateUserStatus(user);
      setIsTrialExpired(validated.subscription_status === 'expired');
      const enforced = Number(user.class_selected);
      setClassNum(enforced);
      setSelectedClass(enforced);
    }
  }, [user, navigate]);

  useEffect(() => {
    let ignore = false;
    (async () => {
      try {
        const resp = await fetch(`/api/content/subjects?class=${classNum}`);
        const data = await resp.json();
        if (!ignore) setSubjectsApi(data.subjects || []);
      } catch {
        setSubjectsApi([]);
      }
    })();
    return () => { ignore = true; };
  }, [classNum]);

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="container py-8">
        <div className="mb-6 flex flex-wrap items-center gap-4">
          <PuruAvatar size="sm" state="idle" />
          <div>
            <h1 className="font-display text-2xl font-bold text-foreground">Choose Your Subjects</h1>
            <p className="text-sm text-muted-foreground">Class {classNum} • Explore chapters</p>
          </div>
        </div>

        <div className="mb-8 flex flex-wrap gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-muted-foreground">Language</span>
            <select
              value={lang}
              onChange={(e) => setLang(e.target.value)}
              className="h-9 rounded-xl border border-border bg-background px-3 text-sm"
            >
              <option>English</option>
              <option>Hindi</option>
              <option>Marathi</option>
              <option>Urdu</option>
              <option>Sanskrit</option>
            </select>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={async () => {
              try {
                const resp = await fetch(`/api/content/subjects?class=${classNum}`);
                const data = await resp.json();
                const count = data.subjects?.length || 0;
                const names = (data.subjects || []).join(", ");
                toast.success(`Found ${count} subjects: ${names}`);
              } catch {
                toast.error("Could not load subjects from content API.");
              }
            }}
          >
            Load from Content API
          </Button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {subjectsApi.map((sub) => (
            <div key={sub} className="group relative rounded-2xl bg-card p-6 shadow-card transition-all hover:-translate-y-1 hover:shadow-elevated">
              {isTrialExpired && <div className="absolute inset-0 z-10 flex items-center justify-center rounded-2xl bg-card/80 backdrop-blur-sm"><div className="text-center"><Lock className="mx-auto mb-2 h-8 w-8 text-muted-foreground" /><p className="text-sm font-bold text-muted-foreground">Subscribe to Access</p></div></div>}
              <span className="text-4xl">📘</span>
              <h3 className="mt-3 font-display text-lg font-bold text-foreground capitalize">{sub.replace(/-/g, " ")}</h3>
              <p className="text-sm text-muted-foreground">Class {classNum}</p>
              <Link to={`/chapters?subject=${sub}&class=${classNum}&lang=${encodeURIComponent(lang)}`}>
                <Button className="mt-4 w-full gradient-primary border-0 text-primary-foreground" size="sm">Start Learning</Button>
              </Link>
            </div>
          ))}
        </div>
      </div>
      <Footer />
    </div>
  );
}
