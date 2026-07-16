import axios from "axios";
import { SHOP_DOMAIN, API_VERSION } from "../config/shopifyConfig.mjs";
import { getToken } from "./tokenService.mjs";
import logger from "../config/logger.mjs";
export async function fetchBlogs() {
  try {
    const token = await getToken();

    const response = await axios.get(
      `https://${SHOP_DOMAIN}/admin/api/${API_VERSION}/blogs.json?limit=250`,
      {
        headers: {
          "X-Shopify-Access-Token": token,
        },
      }
    );

    logger.info("Blogs fetched", {
      count: response.data.blogs.length,
      blogs: response.data.blogs.map(b => ({
        id: b.id,
        title: b.title,
      })),
    });

    return response.data.blogs;
  } catch (error) {
    logger.error("Error fetching blogs", {
      message: error.message,
      status: error.response?.status,
      data: error.response?.data,
    });
    throw error;
  }
}

// Fetch articles for a specific blog
export async function fetchArticles(blogId) {
  try {
    const token = await getToken();

    logger.info("Fetching articles from Shopify", {
      blogId,
      shop: SHOP_DOMAIN,
      apiVersion: API_VERSION,
    });

    const response = await axios.get(
      `https://${SHOP_DOMAIN}/admin/api/${API_VERSION}/blogs/${blogId}/articles.json`,
      {
        headers: {
          "X-Shopify-Access-Token": token,
        },
      }
    );

    logger.info("Articles fetched successfully", {
      blogId,
      count: response.data.articles.length,
    });

    return response.data.articles;
  } catch (error) {
    logger.error("Error fetching articles from Shopify", {
      blogId,
      message: error.message,
      status: error.response?.status,
      data: error.response?.data,
    });

    throw error;
  }
}



