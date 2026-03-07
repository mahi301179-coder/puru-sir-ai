import { useState } from "react";
import { Link } from "react-router-dom";
import { Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PuruAvatar from "@/components/PuruAvatar";
import { getSubjects, type Stream } from "@/lib/data";

export default function Subjects() {
  const [classNum, setClassNum] = useState(10);
  const [stream, setStream] = useState<Stream>("science");
  const isTrialExpired = false; // mock
  const subjects = getSubjects(classNum, stream);

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="container py-8">
        <div className="mb-6 flex flex-wrap items-center gap-4">
          <PuruAvatar size="sm" state="idle" />
          <div>
            <h1 className="font-display text-2xl font-bold text-foreground">Choose Your Subjects</h1>
            <p className="text-sm text-muted-foreground">Select your class and explore chapters</p>
          </div>
        </div>

        <div className="mb-8 flex flex-wrap gap-3">
          <Select value={String(classNum)} onValueChange={(v) => setClassNum(Number(v))}>
            <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
            <SelectContent>{Array.from({ length: 7 }, (_, i) => i + 6).map(c => <SelectItem key={c} value={String(c)}>Class {c}</SelectItem>)}</SelectContent>
          </Select>
          {(classNum === 11 || classNum === 12) && (
            <Select value={stream} onValueChange={(v) => setStream(v as Stream)}>
              <SelectTrigger className="w-48"><SelectValue /></SelectTrigger>
              <SelectContent><SelectItem value="science">Science Stream</SelectItem><SelectItem value="arts">Arts / Humanities</SelectItem></SelectContent>
            </Select>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {subjects.map((sub) => (
            <div key={sub.id} className="group relative rounded-2xl bg-card p-6 shadow-card transition-all hover:-translate-y-1 hover:shadow-elevated">
              {isTrialExpired && <div className="absolute inset-0 z-10 flex items-center justify-center rounded-2xl bg-card/80 backdrop-blur-sm"><div className="text-center"><Lock className="mx-auto mb-2 h-8 w-8 text-muted-foreground" /><p className="text-sm font-bold text-muted-foreground">Subscribe to Access</p></div></div>}
              <span className="text-4xl">{sub.icon}</span>
              <h3 className="mt-3 font-display text-lg font-bold text-foreground">{sub.name}</h3>
              <p className="text-sm text-muted-foreground">{sub.chapterCount} Chapters</p>
              <Link to={`/chapters?subject=${sub.id}&class=${classNum}&stream=${stream}`}>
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
