import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PuruAvatar from "@/components/PuruAvatar";
import avatarImg from "@/assets/puru-sir-avatar.png";
import { getSubscriptionPrice } from "@/utils/pricing";
import { getCurrentUser, activateSubscription, recordPayment } from "@/utils/userManager";
import { toast } from "sonner";
import { CreditCard, ShieldCheck, Clock } from "lucide-react";

export default function Payment() {
  const navigate = useNavigate();
  const location = useLocation();
  const user = getCurrentUser();
  const [loading, setLoading] = useState(false);
  const classOverride = (location.state as any)?.classOverride as string | undefined;

  useEffect(() => {
    if (!user) {
      navigate("/signup");
      return;
    }
    
    if (user.subscription_status === "expired") {
      toast.error("Your 3-day free trial has expired. Please subscribe to continue learning with Puru Sir.");
    }
  }, [user, navigate]);

  if (!user) return null;

  const handlePayment = () => {
    setLoading(true);
    const effectiveClass = classOverride || user.class_selected;
    const amount = getSubscriptionPrice(effectiveClass);
    const RAZORPAY_KEY = import.meta.env.VITE_RAZORPAY_KEY_ID || "rzp_test_placeholder";

    const options = {
      key: RAZORPAY_KEY,
      amount: amount * 100, // in paisa
      currency: "INR",
      name: "Puru Sir AI",
      description: `Class ${effectiveClass} Monthly Subscription`,
      image: avatarImg, // Using imported avatar as fallback for logo.png
      handler: async function (response: any) {
        // console.log("Razorpay Response:", response);
        
        try {
            // SECTION 8: Backend Verification
            const verifyResp = await fetch('/api/payment-verify', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    paymentId: response.razorpay_payment_id,
                    orderId: response.razorpay_order_id,
                    signature: response.razorpay_signature
                })
            });

            if (verifyResp.ok) {
                // SECTION 6: Update Subscription Status in Google Sheet & Database
                activateSubscription(user.user_id, `Standard Class ${effectiveClass}`, response.razorpay_payment_id);
                recordPayment({
                  studentId: user.user_id,
                  paymentId: response.razorpay_payment_id,
                  amount,
                  date: new Date().toISOString(),
                  status: 'success'
                });
                
                toast.success("Payment Verified! Your subscription is now active. 🎉");
                navigate("/dashboard");
            } else {
                toast.error("Payment verification failed on server. Please contact support.");
            }
        } catch (e) {
            toast.error("An error occurred during verification.");
        } finally {
            setLoading(false);
        }
      },
      prefill: {
        name: user.name,
        email: user.email,
        contact: user.mobile
      },
      theme: { color: "#1e40af" },
    };

    const rzp = new (window as any).Razorpay(options);
    rzp.on('payment.failed', function (response: any){
        toast.error("Payment failed. " + response.error.description);
        setLoading(false);
    });
    rzp.open();
  };

  return (
    <div className="min-h-screen gradient-hero">
      <Navbar />
      <div className="container grid items-center gap-12 py-16 md:grid-cols-2">
        <div className="flex flex-col items-center text-center md:items-start md:text-left">
          <PuruAvatar size="lg" state="thinking" message="Invest in your future! 🚀" showBubble />
          <h2 className="mt-6 font-display text-3xl font-black text-foreground">AI Teacher Subscription</h2>
          <p className="mt-2 text-muted-foreground text-lg">Monthly plan • Unlock unlimited NCERT learning with diagrams and videos.</p>
        </div>

        <div className="mx-auto w-full max-w-md rounded-3xl bg-card p-10 shadow-elevated border border-border">
          <h1 className="mb-6 text-center font-display text-2xl font-bold text-foreground">Complete Subscription</h1>
          
          <div className="space-y-6">
            <div className="p-6 rounded-2xl bg-primary/5 border border-primary/10">
              <div className="flex justify-between items-center mb-4">
                <span className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Plan Summary</span>
                <span className="px-3 py-1 bg-primary/10 text-primary text-xs font-bold rounded-full">Monthly</span>
              </div>
              <h3 className="text-xl font-bold">Class {(classOverride || user.class_selected)} Subscription</h3>
              <p className="text-muted-foreground text-sm flex items-center gap-1 mt-1">
                <Clock className="h-3 w-3" /> Valid for 30 days
              </p>
              
              <div className="mt-6 flex items-baseline gap-1">
                <span className="text-4xl font-display font-bold text-foreground">₹{getSubscriptionPrice(classOverride || user.class_selected)}</span>
                <span className="text-muted-foreground">/month</span>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center gap-3 text-sm text-foreground/80">
                <ShieldCheck className="h-4 w-4 text-emerald-500" />
                Unlimited AI lessons
              </div>
              <div className="flex items-center gap-3 text-sm text-foreground/80">
                <ShieldCheck className="h-4 w-4 text-emerald-500" />
                All NCERT subjects (Class {user.class_selected})
              </div>
              <div className="flex items-center gap-3 text-sm text-foreground/80">
                <ShieldCheck className="h-4 w-4 text-emerald-500" />
                Diagram explanations and video support
              </div>
            </div>

            <Button 
              onClick={handlePayment} 
              disabled={loading}
              className="w-full gradient-primary border-0 text-primary-foreground h-14 text-lg font-bold rounded-2xl shadow-glow" 
              size="lg"
            >
              <CreditCard className="mr-2 h-5 w-5" />
              {loading ? "Processing..." : "Pay with Razorpay"}
            </Button>
            
            <p className="text-center text-[10px] text-muted-foreground uppercase tracking-tighter">
              Secure 256-bit encrypted payment
            </p>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
