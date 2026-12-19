"use server";

import { Resend } from "resend";
import { z } from "zod";
import { isRateLimited } from "@/lib/rateLimit";

const supportSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Enter your name.")
    .max(100, "Use 100 characters or fewer."),
  email: z
    .string()
    .trim()
    .max(254, "Use 254 characters or fewer.")
    .pipe(z.email("Enter a valid email address, like john@example.com.")),
  message: z
    .string()
    .trim()
    .min(1, "Describe your problem.")
    .max(5000, "Use 5000 characters or fewer."),
});

// Requests can be sent without using the form, so a field may be missing or a file.
function textValue(formData, field) {
  const value = formData.get(field);
  return typeof value === "string" ? value : "";
}

async function sendEmail({ name, email, message }) {
  const { RESEND_API_KEY, SUPPORT_EMAIL_TO, SUPPORT_EMAIL_FROM } = process.env;
  if (!RESEND_API_KEY || !SUPPORT_EMAIL_TO || !SUPPORT_EMAIL_FROM) {
    throw new Error(
      "Set RESEND_API_KEY, SUPPORT_EMAIL_TO and SUPPORT_EMAIL_FROM in .env.local.",
    );
  }

  const resend = new Resend(RESEND_API_KEY);
  const { error } = await resend.emails.send({
    from: SUPPORT_EMAIL_FROM,
    to: SUPPORT_EMAIL_TO,
    replyTo: email,
    subject: `Support message from ${name.replace(/\s+/g, " ")}`,
    text: `Name: ${name}\nEmail: ${email}\n\n${message}`,
  });

  // Resend returns most errors instead of throwing them.
  if (error) throw new Error(`${error.name}: ${error.message}`);
}

// Support doesn't otherwise need the database, so a database problem mustn't block messages.
async function hasSentTooMany() {
  try {
    return await isRateLimited("support", { limit: 5, minutes: 60 });
  } catch (error) {
    console.error("Support rate limit not checked:", error.message);
    return false;
  }
}

export async function sendSupportMessage(previousState, formData) {
  // People can't see this field, so only bots fill it in. Pretend it worked.
  if (textValue(formData, "pp-extra")) return { status: "success" };

  const values = {
    name: textValue(formData, "name"),
    email: textValue(formData, "email"),
    message: textValue(formData, "message"),
  };

  const result = supportSchema.safeParse(values);
  if (!result.success) {
    return {
      status: "invalid",
      errors: z.flattenError(result.error).fieldErrors,
      values,
    };
  }

  if (await hasSentTooMany()) return { status: "limited", values };

  try {
    await sendEmail(result.data);
  } catch (error) {
    console.error("Support message not sent:", error.message);
    return { status: "failed", values };
  }

  return { status: "success" };
}
