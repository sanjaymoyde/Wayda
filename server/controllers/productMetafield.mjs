import { fetchProductMetafields } from "../services/productMetafieldService.mjs";
import logger from "../config/logger.mjs";

export async function getProductMetafields(req, res) {
  try {
    const { productId } = req.params;

    logger.info("Get metafields for product", { productId });

    const metafields = await fetchProductMetafields(productId);

    res.json({
      productId,
      metafields,
    });
  } catch (err) {
    logger.error("Error fetching product metafields", {
      message: err.message,
      stack: err.stack,
    });

    res.status(500).json({ error: "Failed to fetch product metafields" });
  }
}
