import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X, GraduationCap } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const location = useLocation();

  const links = [
    { to: "/", label: "Home" },
    { to: "/subjects", label: "Subjects" },
    { to: "/#pricing", label: "Pricing" },
    { to: "/dashboard", label: "Dashboard" },
  ];

  return (
    <nav className="sticky top-0 z-50 border-b border-border bg-card/80 backdrop-blur-lg">
      <div className="container flex h-16 items-center justify-between">
        <Link to="/" className="flex items-center gap-2 font-display text-xl font-bold text-primary">
          <GraduationCap className="h-7 w-7" />
          Puru Sir
        </Link>

        <div className="hidden items-center gap-6 md:flex">
          {links.map((l) => (
            <Link key={l.to} to={l.to} className={`text-sm font-semibold transition-colors hover:text-primary ${location.pathname === l.to ? "text-primary" : "text-muted-foreground"}`}>
              {l.label}
            </Link>
          ))}
          <Link to="/login"><Button variant="outline" size="sm">Login</Button></Link>
          <Link to="/signup"><Button size="sm" className="gradient-primary border-0 text-primary-foreground">Start Free Trial</Button></Link>
        </div>

        <button className="md:hidden" onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
      </div>

      {open && (
        <div className="border-t border-border bg-card p-4 md:hidden">
          {links.map((l) => (
            <Link key={l.to} to={l.to} onClick={() => setOpen(false)} className="block py-2 text-sm font-semibold text-foreground">
              {l.label}
            </Link>
          ))}
          <div className="mt-3 flex gap-2">
            <Link to="/login" onClick={() => setOpen(false)}><Button variant="outline" size="sm">Login</Button></Link>
            <Link to="/signup" onClick={() => setOpen(false)}><Button size="sm" className="gradient-primary border-0 text-primary-foreground">Start Free Trial</Button></Link>
          </div>
        </div>
      )}
    </nav>
  );
}
