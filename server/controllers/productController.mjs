import { fetchProducts } from "../services/shopifyService.mjs";
import logger from "../config/logger.mjs"; // add

export async function getProducts(req, res) {
  try {
    logger.info("Fetching products from Shopify");

    const products = await fetchProducts();

    logger.info("Products fetched successfully", {
      count: products.length,
    });

    res.json(products);
  } catch (err) {
    logger.error("Failed to fetch products", {
      message: err.message,
      stack: err.stack,
    });

    res.status(500).json({ error: "Failed to fetch products" });
  }
}
