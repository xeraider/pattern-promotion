// Text for the Cancellation and Refund Policy page, in the same format as terms.js.
// A bullet can also be `{ strong, text }`, which starts it with bold text.

export const refundIntro = ["Last updated: 21 December 2026"];

export const refundSections = [
  {
    title: "Rental Requests",
    content: [
      "Submitting a rental request does not guarantee a booking. All requests must be reviewed and accepted by Pattern Promotion before a rental is confirmed.",
    ],
  },
  {
    title: "Customer Cancellations",
    content: [
      "For confirmed bookings, our standard change-of-mind cancellation policy is:",
      [
        { strong: "7 or more days before rental:", text: "Full refund." },
        { strong: "3–6 days before rental:", text: "50% refund." },
        {
          strong: "Less than 72 hours before rental:",
          text: "No standard change-of-mind refund.",
        },
      ],
      "Shipping costs already incurred may be deducted where appropriate and legally permitted.",
      "These conditions do not affect your statutory consumer rights.",
    ],
  },
  {
    title: "Cancellations by Pattern Promotion",
    content: [
      "If we cannot provide your booked garment due to damage, unavailability or other unforeseen circumstances, we will:",
      [
        "Notify you as soon as possible.",
        "Offer an alternative garment or rental date where available.",
        "Provide an appropriate refund if a suitable alternative cannot be arranged or accepted.",
      ],
      "Customers will not be charged cancellation fees when Pattern Promotion cancels a booking.",
    ],
  },
  {
    title: "Damaged, Incorrect or Misrepresented Garments",
    content: [
      "If a garment arrives damaged, incorrect or significantly different from its description, contact us as soon as possible with details and photographs.",
      "Depending on the circumstances, we may offer a replacement, alternative garment, refund or another appropriate remedy.",
    ],
  },
  {
    title: "Sizing and Fit",
    content: [
      "We provide garment measurements and sizing information to help customers choose appropriately.",
      "If a garment matches its description and provided measurements but does not suit your personal fit preferences, this will not ordinarily qualify for a refund.",
      "If the sizing information is inaccurate or the garment is significantly different from its description, your rights under New Zealand consumer law apply.",
    ],
  },
  {
    title: "Delivery Issues",
    content: [
      "Please contact us promptly if your parcel is delayed, lost or incorrectly delivered.",
      "If a delivery issue prevents us from providing the agreed rental service, we will work with you to arrange an appropriate solution or refund.",
    ],
  },
  {
    title: "Refund Processing",
    content: [
      "Approved refunds will generally be returned through the original payment method. Processing times may vary depending on your payment provider.",
      "We will explain any partial refunds or deductions.",
    ],
  },
  {
    title: "Consumer Rights",
    content: [
      "Nothing in this policy excludes or limits your rights under the New Zealand Consumer Guarantees Act 1993 or other applicable consumer protection legislation.",
    ],
  },
  {
    title: "Contact Us",
    content: [
      "For cancellation, refund or booking enquiries, contact:",
      { strong: "Pattern Promotion" },
      "Email: patternpromotion@gmail.com",
    ],
  },
];
