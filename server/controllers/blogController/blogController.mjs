import { fetchBlogs, fetchArticles } from "../../services/shopifyBlogService.mjs";
import logger from "../../config/logger.mjs";

// Get all blogs
export async function getBlogs(req, res) {
  try {
    logger.info("Controller: GET /api/blogs called");

    const blogs = await fetchBlogs();

    logger.info("Controller: Returning all blogs", { count: blogs.length });
    res.json(blogs);
  } catch (error) {
    logger.error("Controller: Failed to fetch blogs", {
      message: error.message,
      stack: error.stack,
    });
    res.status(500).json({ error: "Failed to fetch blogs" });
  }
}

// Get articles for a specific blog
export async function getBlogArticles(req, res) {
  try {
    const blogId = req.params.blogId;
    logger.info("Controller: GET /api/blogs/:blogId/articles called", { blogId });

    const articles = await fetchArticles(blogId);

    logger.info("Controller: Returning articles", { blogId, count: articles.length });
    res.json(articles);
  } catch (error) {
    logger.error("Controller: Failed to fetch articles", {
      blogId: req.params.blogId,
      message: error.message,
      stack: error.stack,
    });
    res.status(500).json({ error: "Failed to fetch articles" });
  }
}
