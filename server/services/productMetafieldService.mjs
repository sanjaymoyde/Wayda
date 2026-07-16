// services/shopifyService.mjs
import axios from "axios";
import { SHOP_DOMAIN, API_VERSION } from "../config/shopifyConfig.mjs";
import { getToken } from "./tokenService.mjs";
import logger from "../config/logger.mjs";

export async function fetchProductMetafields(productId) {
  try {
    const token = await getToken();

    logger.info("Fetching product metafields", { productId });

    const response = await axios.get(
      `https://${SHOP_DOMAIN}/admin/api/${API_VERSION}/products/${productId}/metafields.json`,
      {
        headers: {
          "X-Shopify-Access-Token": token,
        },
      }
    );

    return response.data.metafields;
  } catch (error) {
    logger.error("Failed to fetch product metafields", {
      productId,
      message: error.message,
      status: error.response?.status,
      data: error.response?.data,
    });

    throw error;
  }
}
