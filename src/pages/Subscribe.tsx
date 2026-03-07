import { Link } from "react-router-dom";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PuruAvatar from "@/components/PuruAvatar";
import { pricingPlans } from "@/lib/data";
import { toast } from "sonner";

export default function Subscribe() {
  const handleSubscribe = (planName: string) => {
    toast.info(`Razorpay checkout for ${planName} — integration coming soon!`);
  };

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="container py-12">
        <div className="mb-8 text-center">
          <PuruAvatar size="md" state="idle" message="Subscribe to unlock all features! 🚀" showBubble className="mx-auto" />
          <h1 className="mt-6 font-display text-3xl font-bold text-foreground">Upgrade to Premium</h1>
          <p className="mt-2 text-muted-foreground">Continue learning with unlimited access</p>
          <div className="mx-auto mt-4 max-w-xs rounded-full bg-accent/10 py-2 text-center text-sm font-bold text-accent">🎁 2-day free trial included!</div>
        </div>

        <div className="mx-auto grid max-w-4xl gap-6 md:grid-cols-3">
          {pricingPlans.map((plan) => (
            <div key={plan.id} className={`relative rounded-2xl bg-card p-6 shadow-card transition-all hover:-translate-y-1 hover:shadow-elevated ${plan.popular ? "ring-2 ring-accent" : ""}`}>
              {plan.popular && <div className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full gradient-accent px-4 py-1 text-xs font-bold text-accent-foreground">Most Popular</div>}
              <h3 className="mb-1 font-display text-lg font-bold text-foreground">{plan.name}</h3>
              <div className="mb-4"><span className="font-display text-3xl font-extrabold text-primary">₹{plan.price}</span><span className="text-sm text-muted-foreground">/month</span></div>
              <ul className="mb-6 space-y-2">
                {plan.features.map((f, i) => <li key={i} className="flex items-center gap-2 text-sm text-foreground"><Check className="h-4 w-4 text-accent" />{f}</li>)}
              </ul>
              <Button onClick={() => handleSubscribe(plan.name)} className="w-full gradient-primary border-0 text-primary-foreground">Subscribe Now</Button>
            </div>
          ))}
        </div>
      </div>
      <Footer />
    </div>
  );
}
