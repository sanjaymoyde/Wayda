import axios from "axios";
import { SHOP_DOMAIN, CLIENT_ID, CLIENT_SECRET } from "../config/shopifyConfig.mjs";
import logger from "../config/logger.mjs";

let token = null;
let expiresAt = null;
let isRefreshing = false;
let refreshPromise = null;

export async function generateToken() {
  logger.info("Generating new Shopify access token", {
    shop: SHOP_DOMAIN,
  });

  const response = await axios.post(
    `https://${SHOP_DOMAIN}/admin/oauth/access_token`,
    {
      client_id: CLIENT_ID,
      client_secret: CLIENT_SECRET,
      grant_type: "client_credentials",
    },
    { timeout: 10000 } //  prevent hang
  );

  token = response.data.access_token;
  const expiresIn = response.data.expires_in;
  expiresAt = Date.now() + expiresIn * 1000;

  logger.info("Shopify token generated successfully", {
    expiresInSeconds: expiresIn,
    expiresAt: new Date(expiresAt).toLocaleTimeString(),
  });

  return token;
}

export async function getToken() {
  if (token && Date.now() < expiresAt) {
    return token;
  }

  //  Lock mechanism
  if (isRefreshing) {
    logger.warn("Token refresh already in progress. Waiting...");
    return refreshPromise;
  }

  isRefreshing = true;
  refreshPromise = generateToken()
    .catch((err) => {
      logger.error("Failed to generate Shopify token", {
        error: err.message,
      });
      throw err;
    })
    .finally(() => {
      isRefreshing = false;
      refreshPromise = null;
    });

  return refreshPromise;
}


