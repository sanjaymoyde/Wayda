import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";

import productRoutes from "./routes/productRoutes.mjs";
import checkoutRoutes from "./routes/checkoutRoutes.mjs";
import blogRoutes from "./routes/blogRoutes.mjs";

const app = express();

app.use(cors());
app.use(express.json());

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const publicPath = path.join(__dirname, "public");

app.use(express.static(publicPath));

/* API Routes */
app.use("/api", productRoutes);
app.use("/api/shopify", checkoutRoutes);
app.use("/api/blogs", blogRoutes);

/* SPA Fallback */
app.get(/.*/, (req, res) => {
  res.sendFile(path.join(publicPath, "index.html"));
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
