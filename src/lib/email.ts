type EmailPayload = {
  to: string;
  subject: string;
  html: string;
};

export async function sendTransactionalEmail(payload: EmailPayload) {
  const from = process.env.EMAIL_FROM || "orders@medikofarm-k.com";

  if (process.env.RESEND_API_KEY) {
    await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ from, ...payload }),
    });
    return;
  }

  if (process.env.SENDGRID_API_KEY) {
    await fetch("https://api.sendgrid.com/v3/mail/send", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.SENDGRID_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        personalizations: [{ to: [{ email: payload.to }] }],
        from: { email: from },
        subject: payload.subject,
        content: [{ type: "text/html", value: payload.html }],
      }),
    });
  }
}

export async function sendOrderEmails({
  customerEmail,
  orderNumber,
  total,
}: {
  customerEmail: string;
  orderNumber: string;
  total: string;
}) {
  await sendTransactionalEmail({
    to: customerEmail,
    subject: `MEDIKOFARM-K order ${orderNumber}`,
    html: `<p>Your order <strong>${orderNumber}</strong> has been received.</p><p>Total: ${total}</p>`,
  });

  const adminEmail = process.env.ADMIN_NOTIFICATION_EMAIL;
  if (adminEmail) {
    await sendTransactionalEmail({
      to: adminEmail,
      subject: `New MEDIKOFARM-K order ${orderNumber}`,
      html: `<p>New order received: <strong>${orderNumber}</strong>.</p><p>Total: ${total}</p>`,
    });
  }
}

export async function sendWholesaleDecisionEmail({
  to,
  approved,
}: {
  to: string;
  approved: boolean;
}) {
  await sendTransactionalEmail({
    to,
    subject: approved ? "MEDIKOFARM-K wholesale approved" : "MEDIKOFARM-K wholesale request update",
    html: approved
      ? "<p>Your wholesale access has been approved.</p>"
      : "<p>Your wholesale request has been reviewed. Please contact support for details.</p>",
  });
}
