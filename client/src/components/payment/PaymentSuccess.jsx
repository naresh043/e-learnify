import Lottie from "lottie-react";
import { Download, ArrowRight } from "lucide-react";
import successAnim from "../../assets/lottie/payment-success.json";
import { Modal, Button } from "../ui";
import { formatCurrency, formatDate } from "../../utils/formatters";
import styles from "./paymentSuccess.module.css";

export default function PaymentSuccessPopup({
  open,
  receipt,
  onClose,
  onDashboard,
  onDownload,
}) {
  return (
    <Modal open={open} onClose={onClose} title="Enrollment Confirmed" maxWidth={480}>
      <div className={styles.body}>
        <Lottie animationData={successAnim} loop={false} className={styles.lottie} />
        <h4 className={styles.heading}>Payment Successful</h4>
        <p className={styles.subtitle}>
          You now have full access to this course in your learning workspace.
        </p>

        {receipt && (
          <div className={styles.receiptBox}>
            <div className={styles.row}>
              <span className={styles.label}>Course</span>
              <span className={styles.value}>{receipt.courseName}</span>
            </div>
            <div className={styles.row}>
              <span className={styles.label}>Amount</span>
              <span className={`${styles.value} tabular-nums`}>
                {formatCurrency(receipt.amount, receipt.currency || "INR")}
              </span>
            </div>
            <div className={styles.row}>
              <span className={styles.label}>Payment ID</span>
              <span className={`${styles.value} mono`}>{receipt.paymentId}</span>
            </div>
            <div className={styles.row}>
              <span className={styles.label}>Order ID</span>
              <span className={`${styles.value} mono`}>{receipt.orderId}</span>
            </div>
            <div className={styles.row}>
              <span className={styles.label}>Date</span>
              <span className={styles.value}>
                {formatDate(receipt.date, "MMM dd, yyyy, hh:mm a")}
              </span>
            </div>
          </div>
        )}

        <div className={styles.actions}>
          <Button variant="secondary" fullWidth onClick={onDownload}>
            <Download size={16} /> Download PDF
          </Button>
          <Button variant="primary" fullWidth onClick={onDashboard}>
            Go to My Learning <ArrowRight size={16} />
          </Button>
        </div>
      </div>
    </Modal>
  );
}
