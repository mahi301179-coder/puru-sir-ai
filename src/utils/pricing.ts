export function getSubscriptionPrice(studentClass: string | number) {
  const sClass = Number(studentClass);

  if (sClass >= 6 && sClass <= 8) {
    return 299;
  }

  if (sClass >= 9 && sClass <= 10) {
    return 399;
  }

  if (sClass === 11) {
    return 499;
  }

  if (sClass === 12) {
    return 699;
  }

  return 299; // Default fallback
}
