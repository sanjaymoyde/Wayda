import logger from "../config/logger.mjs";
import { buildCheckoutUrl } from "../services/checkoutService.mjs";

export async function createCheckout(req, res) {
  try {
    logger.info("Creating Shopify checkout", {
      body: req.body,
    });

    const { items } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Cart items are required",
      });
    }

    const checkoutUrl = buildCheckoutUrl(items);

    logger.info("Shopify checkout URL created", {
      checkoutUrl,
    });

    return res.json({
      success: true,
      checkoutUrl,
    });
  } catch (err) {
    logger.error("Failed to create Shopify checkout", {
      message: err.message,
      stack: err.stack,
    });

    return res.status(500).json({
      success: false,
      message: "Failed to create checkout",
    });
  }
}
