import type { LoaderFunctionArgs } from "@remix-run/node";
import { json } from "@remix-run/node";
import { useLoaderData } from "@remix-run/react";
import {
  Page,
  Layout,
  Text,
  Card,
  BlockStack,
  List,
  InlineStack,
  Badge,
} from "@shopify/polaris";
import { TitleBar } from "@shopify/app-bridge-react";
import { authenticate } from "../shopify.server";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { session } = await authenticate.admin(request);
  return json({ shop: session.shop });
};

export default function Index() {
  const { shop } = useLoaderData<typeof loader>();

  return (
    <Page>
      <TitleBar title="Free Reorder" />
      <BlockStack gap="500">
        <Layout>
          <Layout.Section>
            <Card>
              <BlockStack gap="400">
                <BlockStack gap="200">
                  <InlineStack gap="200" blockAlign="center">
                    <Text as="h2" variant="headingMd">
                      Turn repeat customers into one-click orders
                    </Text>
                    <Badge tone="success">Free &amp; unlimited</Badge>
                  </InlineStack>
                  <Text variant="bodyMd" as="p">
                    Free Reorder adds a block to your customer account page
                    that shows each logged-in customer their recent orders —
                    with a Reorder button that puts the same items back in
                    the cart in one click. Quantities can be edited before
                    reordering, and items that are out of stock are skipped
                    with a clear notice instead of failing the whole order.
                    Free, with no limit on orders.
                  </Text>
                </BlockStack>
                <BlockStack gap="200">
                  <Text as="h3" variant="headingMd">
                    Quick start
                  </Text>
                  <List type="number">
                    <List.Item>
                      Go to Online Store → Themes → Customize and open the
                      Customers / Account template.
                    </List.Item>
                    <List.Item>
                      Add the &quot;Free Reorder&quot; block where your
                      customers see their order history and save.
                    </List.Item>
                    <List.Item>
                      Log in as a test customer with a past order and check
                      the Reorder button adds the items to the cart.
                    </List.Item>
                  </List>
                </BlockStack>
                <Text variant="bodyMd" as="p" tone="subdued">
                  Installed on {shop}. The block reads the customer&apos;s
                  own orders from Shopify — this app stores no order data
                  of its own.
                </Text>
              </BlockStack>
            </Card>
          </Layout.Section>
          <Layout.Section variant="oneThird">
            <Card>
              <BlockStack gap="200">
                <Text as="h2" variant="headingMd">
                  How it works
                </Text>
                <Text as="p" variant="bodyMd">
                  On the account page the block lists the customer&apos;s
                  most recent orders (3 by default) with their line items.
                  When the customer clicks Reorder, the block checks each
                  item&apos;s live availability in the public product feed
                  and adds the available ones to the cart — then takes the
                  customer straight to the cart.
                </Text>
                <Text as="p" variant="bodyMd">
                  Out-of-stock items are skipped and named in a notice, so
                  the customer always knows what came back and what
                  didn&apos;t. No tracking, no cookies, no call to the app
                  server — everything happens in the shopper&apos;s browser.
                </Text>
              </BlockStack>
            </Card>
          </Layout.Section>
        </Layout>
      </BlockStack>
    </Page>
  );
}
