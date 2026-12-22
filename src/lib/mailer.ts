export interface MailDispatchResult {
  sent: boolean;
  configured: boolean;
  reason?: string;
}

export function isEmailDeliveryConfigured(): boolean {
  return Boolean(
    process.env.RESEND_API_KEY ||
      (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS)
  );
}

/**
 * Optional email dispatcher.
 * When `RESEND_API_KEY` is configured, dispatches via Resend REST API (zero extra deps).
 * Otherwise cleanly skips email delivery so onboarding falls back to the one-time credential slip.
 */
export async function sendTransactionalEmail(params: {
  to: string;
  subject: string;
  text: string;
}): Promise<MailDispatchResult> {
  const resendKey = process.env.RESEND_API_KEY;
  const from = process.env.SMTP_FROM || "CSE Nexus <noreply@institution.edu>";

  if (!resendKey) {
    return {
      sent: false,
      configured: false,
      reason: "Email provider not configured; use printable credential slip.",
    };
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [params.to],
        subject: params.subject,
        text: params.text,
      }),
    });

    if (!res.ok) {
      return {
        sent: false,
        configured: true,
        reason: `Email API returned ${res.status}`,
      };
    }

    return { sent: true, configured: true };
  } catch (err) {
    console.error("[mailer] Failed sending email:", err);
    return {
      sent: false,
      configured: true,
      reason: "Network failure dispatching email",
    };
  }
}
