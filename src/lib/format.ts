export function formatMinor(amountMinor: number, currency = "INR", digits = 2) {
  const major = amountMinor / 10 ** digits;
  try {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency,
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    }).format(major);
  } catch {
    return `${currency} ${major.toFixed(digits)}`;
  }
}

export function formatDate(value?: string | null) {
  if (!value) return "-";
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export function statusLabel(status: string) {
  const labels: Record<string, string> = {
    PENDING: "Pending",
    APPROVED: "Approved",
    IN_PAYOUT: "In payout",
    PAID: "Paid",
    REJECTED: "Rejected",
    PROCESSING: "Processing",
    ACTIVE: "Active",
    INACTIVE: "Inactive",
    DRAFT: "Draft",
  };
  return labels[status] || status;
}
