import type { ActionFunctionArgs } from "@remix-run/node";
import { authenticate } from "../shopify.server";
import db from "../db.server";

export const action = async ({ request }: ActionFunctionArgs) => {
  const { shop, topic } = await authenticate.webhook(request);

  console.log(`Received ${topic} webhook for ${shop}`);

  // GDPR shop/redact: sent 48 hours after a shop uninstalls the app.
  // Erase everything this app stored for the shop: its sessions.
  // (Free Reorder keeps no merchant/customer data of its own — reorder
  // history lives in Shopify's own customer orders, never in this app.)
  await db.session.deleteMany({ where: { shop } });

  return new Response();
};
