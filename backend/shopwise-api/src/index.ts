import express from "express";
import cors from "cors";
import swaggerUi from "swagger-ui-express";
import { config } from "./config.js";
import { openApiDocument } from "./openapi.js";
import { errorHandler } from "./middleware/error.js";
import { authRouter } from "./routes/auth.js";
import { productsRouter } from "./routes/products.js";
import { cartRouter } from "./routes/cart.js";
import { ordersRouter } from "./routes/orders.js";

const app = express();

app.use(cors());
app.use(express.json());

app.use(express.static(config.paths.publicDir));

if (!config.isProduction) {
  app.use("/swagger", swaggerUi.serve, swaggerUi.setup(openApiDocument));
}

app.use("/api/auth", authRouter);
app.use("/api/products", productsRouter);
app.use("/api/cart", cartRouter);
app.use("/api/orders", ordersRouter);

app.use(errorHandler);

app.listen(config.port, () => {
  console.log(`ShopWise API listening on http://0.0.0.0:${config.port}`);
});
