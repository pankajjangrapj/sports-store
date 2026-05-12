// Notification utility — mock SMS/Email triggers
// Replace console.log calls with real providers (Twilio, Nodemailer) in production

interface NotificationPayload {
  orderId: string;
  status: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  total: number;
  firstItem: string;
}

const statusMessages: Record<string, (p: NotificationPayload) => string> = {
  PROCESSING: (p) =>
    `Hi ${p.customerName}! Your Sports Store order #${p.orderId.slice(-8).toUpperCase()} for "${p.firstItem}" has been placed successfully. Total payable: ₹${p.total}. Payment: Cash on Delivery.`,
  PACKED: (p) =>
    `Your Sports Store order #${p.orderId.slice(-8).toUpperCase()} is packed and ready to ship! You will receive a tracking update soon.`,
  IN_TRANSIT: (p) =>
    `Your Sports Store order #${p.orderId.slice(-8).toUpperCase()} is on its way! Our courier is heading to your area.`,
  OUT_FOR_DELIVERY: (p) =>
    `🚚 Your order #${p.orderId.slice(-8).toUpperCase()} is OUT FOR DELIVERY today! Please keep ₹${p.total} cash ready. Thank you for shopping at Sports Store!`,
  DELIVERED: (p) =>
    `✅ Your order #${p.orderId.slice(-8).toUpperCase()} has been delivered! We hope you love your gear. Leave a review at sportsstore.in.`,
  CANCELLED: (p) =>
    `Your Sports Store order #${p.orderId.slice(-8).toUpperCase()} has been cancelled. If this was unexpected, please contact support@sportsstore.in.`,
  RTO: (p) =>
    `Your Sports Store order #${p.orderId.slice(-8).toUpperCase()} could not be delivered and is being returned. Please contact support to reschedule.`,
};

export function notifyOrderStatusChange(payload: NotificationPayload) {
  const message = statusMessages[payload.status]?.(payload);
  if (!message) return;

  // ─────────────────────────────────────────────
  // MOCK OUTPUT — Replace with real API calls:
  //   SMS:   Twilio / MSG91 / Fast2SMS
  //   Email: Nodemailer / SendGrid / Resend
  //   WhatsApp: Twilio WhatsApp API
  // ─────────────────────────────────────────────
  console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log(`📱 [MOCK SMS → ${payload.customerPhone || "N/A"}]`);
  console.log(`📧 [MOCK EMAIL → ${payload.customerEmail}]`);
  console.log(`📦 Order Status: ${payload.status}`);
  console.log(`💬 Message: ${message}`);
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");
}
