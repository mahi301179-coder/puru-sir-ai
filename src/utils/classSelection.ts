import { getCurrentUser } from "./userManager";

const KEY = "selectedClass";

export function getSelectedClass(): number {
  const user = getCurrentUser();
  const stored = sessionStorage.getItem(KEY);
  const fallback = user ? Number(user.class_selected) : 10;
  return stored ? Number(stored) : fallback;
}

export function setSelectedClass(cls: number) {
  const user = getCurrentUser();
  const allowed = user ? Number(user.class_selected) : cls;
  if (cls !== allowed) {
    sessionStorage.setItem(KEY, String(allowed));
  } else {
    sessionStorage.setItem(KEY, String(cls));
  }
}
