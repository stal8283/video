import { createFileRoute } from "@tanstack/react-router";
import { json } from "@/lib/eo/validate.server";

/**
 * Where students send the money. Set as Whop app secrets so they stay out of the repository:
 *   PAY_HOLDER   account holder's name
 *   PAY_CCP      CCP account number and key, e.g. "0012345678 clé 90"
 *   PAY_RIP      RIP for BaridiMob / virement, e.g. "00799999001234567890"
 */
export const Route = createFileRoute("/api/pay/config")({
  server: {
    handlers: {
      GET: async () =>
        json({
          holder: process.env.PAY_HOLDER || null,
          ccp: process.env.PAY_CCP || null,
          rip: process.env.PAY_RIP || null,
        }),
    },
  },
});
