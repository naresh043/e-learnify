import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { Download, Receipt } from "lucide-react";
import { paymentAPI } from "../../services/api";
import { getErrorMessage } from "../../config/axiosConfig";
import { formatCurrency, formatDate } from "../../utils/formatters";
import { downloadReceipt } from "../../utils/downloadReceipt";
import {
  Button,
  Badge,
  Breadcrumbs,
  Skeleton,
  EmptyState,
  ErrorState,
} from "../../components/ui";
import styles from "../../styles/profile/receipts.module.css";

export default function PaymentReceipts() {
  const [receipts, setReceipts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadReceipts = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await paymentAPI.getMyReceipts();
      setReceipts(res.data?.data || []);
    } catch (err) {
      setError(getErrorMessage(err, "Unable to load payment receipts."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReceipts();
  }, [loadReceipts]);

  return (
    <div>
      <Breadcrumbs
        items={[
          { label: "Dashboard", to: "/app" },
          { label: "Profile", to: "/app/me" },
          { label: "Payment Receipts" },
        ]}
      />

      <div className="page-header">
        <div>
          <h1 className="page-title">Payment Receipts</h1>
          <p className="page-subtitle">
            View your verified course purchases and download PDF invoices anytime.
          </p>
        </div>
      </div>

      {loading ? (
        <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} height={68} radius={12} />
          ))}
        </div>
      ) : error ? (
        <ErrorState title="Could not load receipts" description={error} onRetry={loadReceipts} />
      ) : receipts.length === 0 ? (
        <EmptyState
          icon={Receipt}
          title="No payment receipts yet"
          description="Receipts from paid course enrollments will appear here automatically."
          action={
            <Link to="/app/courses">
              <Button variant="primary">Browse Courses</Button>
            </Link>
          }
        />
      ) : (
        <>
          {/* Desktop / Tablet Table */}
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Course</th>
                  <th>Payment ID</th>
                  <th>Date</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th style={{ textAlign: "right" }}>Receipt</th>
                </tr>
              </thead>
              <tbody>
                {receipts.map((r) => (
                  <tr key={r.receiptId}>
                    <td className={styles.courseCell}>{r.courseName}</td>
                    <td className="mono" style={{ fontSize: "0.8rem" }}>{r.paymentId}</td>
                    <td>{formatDate(r.date)}</td>
                    <td className="tabular-nums" style={{ fontWeight: 700, color: "var(--text-primary)" }}>
                      {formatCurrency(r.amount, r.currency)}
                    </td>
                    <td>
                      <Badge variant={r.status === "SUCCESS" ? "success" : "danger"}>
                        {r.status}
                      </Badge>
                    </td>
                    <td style={{ textAlign: "right" }}>
                      <Button variant="secondary" size="sm" onClick={() => downloadReceipt(r)}>
                        <Download size={14} /> PDF
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards */}
          <div className={styles.mobileList}>
            {receipts.map((r) => (
              <article key={r.receiptId} className={styles.mobileCard}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "0.5rem" }}>
                  <strong style={{ fontSize: "0.95rem" }}>{r.courseName}</strong>
                  <Badge variant={r.status === "SUCCESS" ? "success" : "danger"}>
                    {r.status}
                  </Badge>
                </div>
                <div className={styles.mobileRow}>
                  <span className={styles.mobileLabel}>Amount</span>
                  <span className={`${styles.mobileValue} tabular-nums`}>
                    {formatCurrency(r.amount, r.currency)}
                  </span>
                </div>
                <div className={styles.mobileRow}>
                  <span className={styles.mobileLabel}>Payment ID</span>
                  <span className={`${styles.mobileValue} mono`}>{r.paymentId}</span>
                </div>
                <div className={styles.mobileRow}>
                  <span className={styles.mobileLabel}>Date</span>
                  <span className={styles.mobileValue}>{formatDate(r.date)}</span>
                </div>
                <Button variant="secondary" size="sm" fullWidth onClick={() => downloadReceipt(r)}>
                  <Download size={14} /> Download PDF Receipt
                </Button>
              </article>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
