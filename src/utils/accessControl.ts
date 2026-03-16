import { getCurrentUser, validateUserStatus } from "./userManager";
import { toast } from "sonner";

export function checkAccess() {
  const user = getCurrentUser();
  
  if (!user) {
    window.location.href = "/signup";
    return false;
  }

  // Refresh status based on current date
  const updatedUser = validateUserStatus(user);

  // SECTION 4: Email Verification Check (Silenced to stop excessive logging)
  // if (!updatedUser.is_email_verified && updatedUser.subscription_status === 'trial') {
  //     console.warn("User email not verified."); 
  // }

  // SECTION 9: SUBSCRIPTION ACCESS CONTROL
  const canAccess = updatedUser.subscription_status === "active" || updatedUser.subscription_status === "trial";

  if (canAccess) {
    return true;
  } else {
    // SECTION 5: Redirect to Payment
    toast.error("Access restricted. Please subscribe to continue your learning journey with Puru Sir.", {
        id: "access-denied",
        duration: 5000
    });
    
    window.location.href = "/payment";
    return false;
  }
}
