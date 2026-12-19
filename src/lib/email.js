import "server-only";
import { Resend } from "resend";
import { formatDateRange, fromDateString } from "@/utils/dates";

// Never put text the customer typed in these emails. Anyone can enter someone else's
// address, so it would let them send their own words to strangers.
const emails = {
  received: {
    subject: "We've received your request",
    opening: "Thanks for your rental request. We've received it and will check it soon.",
    closing: "This is a request, so your dates aren't confirmed yet. We'll email you when we've decided.",
  },
  accepted: {
    subject: "Your request has been accepted",
    opening: "Good news: we've accepted your rental request.",
    closing: "We'll contact you about payment and delivery.",
  },
  declined: {
    subject: "About your rental request",
    opening: "Sorry, we can't accept your rental request this time.",
    closing: "You're welcome to request other dates or another dress.",
  },
};

// `type` is "received", "accepted" or "declined".
export async function sendRequestEmail(type, { email, dressName, from, to }) {
  const { RESEND_API_KEY, SUPPORT_EMAIL_TO, SUPPORT_EMAIL_FROM } = process.env;
  if (!RESEND_API_KEY || !SUPPORT_EMAIL_TO || !SUPPORT_EMAIL_FROM) {
    throw new Error(
      "Set RESEND_API_KEY, SUPPORT_EMAIL_TO and SUPPORT_EMAIL_FROM in .env.local.",
    );
  }

  const { subject, opening, closing } = emails[type];
  const dates = formatDateRange(fromDateString(from), fromDateString(to));

  const { error } = await new Resend(RESEND_API_KEY).emails.send({
    from: SUPPORT_EMAIL_FROM,
    to: email,
    replyTo: SUPPORT_EMAIL_TO,
    subject: `${subject}: ${dressName}`,
    text: `Hello,\n\n${opening}\n\nDress: ${dressName}\nDates: ${dates}\n\n${closing}\n\nIf you have any questions, reply to this email.\n\nPattern Promotion`,
  });

  // Resend returns most errors instead of throwing them.
  if (error) throw new Error(`${error.name}: ${error.message}`);
}
