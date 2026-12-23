const STATUS_STYLES: Record<string, { label: string; className: string }> = {
  REQUEST_CREATED: { label: 'Created', className: 'badge-info' },
  MATCHING: { label: 'Matching', className: 'badge-warning' },
  REQUEST_SENT: { label: 'Sent to Cardholders', className: 'badge-info' },
  ACCEPTED: { label: 'Accepted', className: 'badge-success' },
  PAYMENT_PENDING: { label: 'Payment Pending', className: 'badge-warning' },
  PAYMENT_VERIFIED: { label: 'Payment Verified', className: 'badge-success' },
  CHECKOUT_ACTIVE: { label: 'Checkout Active', className: 'badge-info' },
  COMPLETED: { label: 'Completed', className: 'badge-success' },
  EXPIRED: { label: 'Expired', className: 'badge-neutral' },
  CANCELLED: { label: 'Cancelled', className: 'badge-error' },
  PAYMENT_FAILED: { label: 'Payment Failed', className: 'badge-error' },
  REFUND_PENDING: { label: 'Refund Pending', className: 'badge-warning' },
  REFUNDED: { label: 'Refunded', className: 'badge-neutral' },
  DISPUTED: { label: 'Disputed', className: 'badge-error' },
  DECLINED: { label: 'Declined', className: 'badge-error' },
  TIMEOUT: { label: 'Taken / Expired', className: 'badge-neutral' },
};

export default function StatusBadge({ status }: { status: string }) {
  const style = STATUS_STYLES[status] || {
    label: status.replace(/_/g, ' '),
    className: 'badge-neutral',
  };
  return <span className={style.className}>{style.label}</span>;
}
