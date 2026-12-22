import { format, isValid, formatDistanceToNow } from "date-fns";

export const formatCurrency = (amount, currency = "INR") => {
  const num = Number(amount);
  if (!Number.isFinite(num) || num <= 0) return "Free";
  try {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(num);
  } catch {
    return `₹${num}`;
  }
};

export const formatDate = (value, pattern = "MMM dd, yyyy") => {
  if (!value) return "—";
  const date = new Date(value);
  return isValid(date) ? format(date, pattern) : "—";
};

export const formatRelativeDate = (value) => {
  if (!value) return "Recently";
  const date = new Date(value);
  return isValid(date) ? formatDistanceToNow(date, { addSuffix: true }) : "Recently";
};

export const getInitials = (name = "") => {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "ET";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

export const getProgressLabel = (progress = 0) => {
  const p = Number(progress) || 0;
  if (p === 0) return "Not started";
  if (p < 25) return "Getting started";
  if (p < 50) return "Building momentum";
  if (p < 75) return "Over halfway";
  if (p < 100) return "Almost finished";
  return "Completed";
};
