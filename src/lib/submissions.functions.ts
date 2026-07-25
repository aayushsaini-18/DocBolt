import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const contactSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100),
  email: z.string().trim().email("Please enter a valid email").max(255),
  subject: z.string().trim().min(1, "Subject is required").max(200),
  message: z.string().trim().min(1, "Message is required").max(5000),
  userAgent: z.string().max(500).optional(),
});

const requestSchema = z.object({
  text: z.string().trim().min(2, "Please describe the tool").max(500),
  email: z
    .string()
    .trim()
    .email()
    .max(255)
    .optional()
    .or(z.literal("").transform(() => undefined)),
  userAgent: z.string().max(500).optional(),
});

export const submitContact = createServerFn({ method: "POST" })
  .inputValidator((raw: unknown) => contactSchema.parse(raw))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("contact_submissions").insert({
      name: data.name,
      email: data.email,
      subject: data.subject,
      message: data.message,
      user_agent: data.userAgent ?? null,
    });
    if (error) {
      console.error("[contact] insert failed", error);
      throw new Error("We couldn't save your message. Please try again in a moment.");
    }
    return { ok: true as const };
  });

export const submitToolRequest = createServerFn({ method: "POST" })
  .inputValidator((raw: unknown) => requestSchema.parse(raw))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("tool_requests").insert({
      request_text: data.text,
      email: data.email ?? null,
      user_agent: data.userAgent ?? null,
    });
    if (error) {
      console.error("[tool-request] insert failed", error);
      throw new Error("We couldn't save your request. Please try again in a moment.");
    }
    return { ok: true as const };
  });