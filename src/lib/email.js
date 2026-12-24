import "server-only";
import { Resend } from "resend";
import { DELIVERY_METHODS } from "@/data/rentalSettings";
import { formatDateRange, fromDateString } from "@/utils/dates";
import { formatPrice } from "@/utils/money";

// Never put text the customer typed in the emails to customers. Anyone can enter someone else's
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
    closing: "We'll contact you about payment and delivery, including the delivery fee.",
    pickupClosing: "We'll contact you about payment and pickup.",
  },
  declined: {
    subject: "About your rental request",
    opening: "Sorry, we can't accept your rental request this time.",
    closing: "You're welcome to request other dates or another dress.",
  },
  cancelled: {
    subject: "Your rental request has been cancelled",
    opening: "The rental request we accepted has now been cancelled.",
    closing: "You're welcome to request other dates or another dress.",
  },
};

// `createMessage` is given our support address and returns the email's contents.
async function sendEmail(createMessage) {
  const { RESEND_API_KEY, SUPPORT_EMAIL_TO, SUPPORT_EMAIL_FROM } = process.env;
  if (!RESEND_API_KEY || !SUPPORT_EMAIL_TO || !SUPPORT_EMAIL_FROM) {
    throw new Error(
      "Set RESEND_API_KEY, SUPPORT_EMAIL_TO and SUPPORT_EMAIL_FROM in .env.local.",
    );
  }

  const { error } = await new Resend(RESEND_API_KEY).emails.send({
    from: SUPPORT_EMAIL_FROM,
    ...createMessage(SUPPORT_EMAIL_TO),
  });

  // Resend returns most errors instead of throwing them.
  if (error) throw new Error(`${error.name}: ${error.message}`);
}

function describeDates(from, to) {
  return formatDateRange(fromDateString(from), fromDateString(to));
}

// Bookings entered in admin have no function days or price, and nor do older requests.
// Older ones have no delivery method either.
function describeRental({
  dressName,
  size,
  from,
  to,
  functionFrom,
  functionTo,
  totalPrice,
  deliveryMethod,
}) {
  const lines = [`Dress: ${dressName}`, `Size: ${size}`];
  if (functionFrom) lines.push(`Function: ${describeDates(functionFrom, functionTo)}`);
  lines.push(`Rental dates: ${describeDates(from, to)}`);
  if (totalPrice) {
    const feeNote = deliveryMethod === "delivery" ? " (delivery fee not included)" : "";
    lines.push(`Rental price: ${formatPrice(totalPrice)}${feeNote}`);
  }
  if (deliveryMethod) lines.push(`Pickup or delivery: ${DELIVERY_METHODS[deliveryMethod]}`);
  return lines.join("\n");
}

// `type` is "received", "accepted", "declined" or "cancelled".
export async function sendRequestEmail(type, request) {
  const { subject, opening, closing: usualClosing, pickupClosing } = emails[type];
  const closing =
    request.deliveryMethod === "pickup" && pickupClosing ? pickupClosing : usualClosing;

  await sendEmail((supportAddress) => ({
    to: request.email,
    replyTo: supportAddress,
    subject: `${subject}: ${request.dressName}`,
    text: `Hello,\n\n${opening}\n\n${describeRental(request)}\n\n${closing}\n\nIf you have any questions, reply to this email.\n\nPattern Promotion`,
  }));
}

// Tells us about a new request. Customer details stay in the dashboard.
export async function sendNewRequestAlert(request) {
  await sendEmail((supportAddress) => ({
    to: supportAddress,
    subject: `New rental request: ${request.dressName}`,
    text: `There is a new rental request.\n\n${describeRental(request)}\n\nLog in to /admin on the site to accept or decline it.`,
  }));
}
