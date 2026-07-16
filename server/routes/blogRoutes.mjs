import express from "express";
import { getBlogs, getBlogArticles } from "../controllers/blogController/blogController.mjs";

const router = express.Router();

// Get all blogs
router.get("/", getBlogs);

// Get articles for a specific blog
router.get("/articles/:blogId", getBlogArticles);

export default router;
