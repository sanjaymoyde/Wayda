import express from "express";
import { getProducts } from "../controllers/productController.mjs";
import { getProductMetafields } from "../controllers/productMetafield.mjs";

const router = express.Router();

// get all products

router.get("/products", getProducts);

// get metafields of single product

router.get("/products/metafield/:productId", getProductMetafields);

export default router;
