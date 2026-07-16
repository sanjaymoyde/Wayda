import express from "express";
import { createCheckout } from "../controllers/checkoutController.mjs";

const router = express.Router();

router.post("/checkout", createCheckout);

export default router;

