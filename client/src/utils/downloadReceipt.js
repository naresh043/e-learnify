import jsPDF from "jspdf";
import { formatDate } from "./formatters";

export const downloadReceipt = (receipt) => {
  if (!receipt) return;

  const doc = new jsPDF();

  // Header band
  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, 210, 42, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(22);
  doc.setFont("helvetica", "bold");
  doc.text("E-Tech", 20, 22);

  doc.setFontSize(11);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(203, 213, 225);
  doc.text("Official Payment Receipt", 20, 31);

  // Status badge text
  doc.setTextColor(52, 211, 153);
  doc.setFontSize(11);
  doc.setFont("helvetica", "bold");
  doc.text("PAID", 190, 26, { align: "right" });

  // Details block
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(12);
  doc.setFont("helvetica", "bold");
  doc.text("Transaction Summary", 20, 60);

  doc.setDrawColor(226, 232, 240);
  doc.line(20, 65, 190, 65);

  const rows = [
    ["Receipt ID", String(receipt.receiptId || "—")],
    ["Course", String(receipt.courseName || "—")],
    ["Amount Paid", `${receipt.currency || "INR"} ${Number(receipt.amount || 0).toLocaleString("en-IN")}`],
    ["Payment ID", String(receipt.paymentId || "—")],
    ["Order ID", String(receipt.orderId || "—")],
    ["Payment Date", formatDate(receipt.date, "MMM dd, yyyy, hh:mm a")],
    ["Provider", String(receipt.provider || "Razorpay").toUpperCase()],
  ];

  let y = 78;
  doc.setFontSize(11);
  for (const [label, value] of rows) {
    doc.setFont("helvetica", "normal");
    doc.setTextColor(100, 116, 139);
    doc.text(label, 20, y);

    doc.setFont("helvetica", "bold");
    doc.setTextColor(15, 23, 42);
    doc.text(value, 190, y, { align: "right", maxWidth: 115 });
    y += 12;
  }

  // Footer
  doc.setDrawColor(226, 232, 240);
  doc.line(20, 180, 190, 180);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(100, 116, 139);
  doc.text(
    "This is a system-generated receipt from E-Tech E-Learning Platform. No signature required.",
    20,
    190
  );

  doc.save(`etech-receipt-${receipt.paymentId || receipt.receiptId || "order"}.pdf`);
};
