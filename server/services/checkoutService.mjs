import { SHOP_DOMAIN } from "../config/shopifyConfig.mjs";

export function buildCheckoutUrl(items) {
  const cartItems = items.map((item) => {
    if (!item.variantId || !item.quantity) {
      throw new Error("variantId and quantity are required");
    }

    return `${item.variantId}:${item.quantity}`;
  });

  return `https://${SHOP_DOMAIN}/cart/${cartItems.join(",")}`;
}
