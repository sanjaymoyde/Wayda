
// get using admin api


import axios from "axios";
import { SHOP_DOMAIN, API_VERSION } from "../config/shopifyConfig.mjs";
import { getToken } from "./tokenService.mjs";
import logger from "../config/logger.mjs"; //  add

export async function fetchProducts() {
  try {
    const token = await getToken();

    logger.info("Fetching products from Shopify", {
      shop: SHOP_DOMAIN,
      apiVersion: API_VERSION,
    });

    const response = await axios.get(
      `https://${SHOP_DOMAIN}/admin/api/${API_VERSION}/products.json?limit=250`,
      {
        headers: {
          // minor change here
          "X-Shopify-Access-Token": token,
        },
      }
    );

    logger.info("Products fetched successfully", {
      count: response.data.products.length,
    });

    return response.data.products;
  } catch (error) {
    logger.error("Error fetching products from Shopify", {
      message: error.message,
      status: error.response?.status,
      data: error.response?.data,
    });

    throw error; // important
  }
}







// // Get using store front api

// import axios from "axios";
// import { SHOP_DOMAIN, API_VERSION } from "../config/shopifyConfig.mjs";
// import { getToken } from "./tokenService.mjs";
// import logger from "../config/logger.mjs"; //  add

// export async function fetchProducts() {
//   try {
//     const token = await getToken();

//     logger.info("Fetching products from Shopify", {
//       shop: SHOP_DOMAIN,
//       apiVersion: API_VERSION,
//     });

//     const response = await axios.post(
//       `https://${SHOP_DOMAIN}/api/${API_VERSION}/graphql.json`,
//       {
//         query: `
//           query {
//             products(first: 250) {
//               edges {
//                 node {
//                   id
//                   title
//                   handle
//                 }
//               }
//             }
//           }
//         `,
//       },
//       {
//         headers: {
//           "Content-Type": "application/json",
//           "X-Shopify-Storefront-Access-Token": token,
//         },
//       }
//     );

//     logger.info("Products fetched successfully", {
//       count: response.data.data.products.edges.length,
//     });

//     return response.data.data.products.edges.map(edge => edge.node);
//   } catch (error) {
//     logger.error("Error fetching products from Shopify", {
//       message: error.message,
//       status: error.response?.status,
//       data: error.response?.data,
//     });

//     throw error; // important
//   }
// }





