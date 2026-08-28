// Hand-authored OpenAPI 3 document served by Swagger UI at /swagger.
// Kept in sync with the route handlers in src/routes/ and the DTOs in
// src/types.ts. This mirrors the Swagger surface the original .NET API exposed.

export const openApiDocument = {
  openapi: "3.0.3",
  info: {
    title: "ShopWise API",
    version: "1.0.0",
    description:
      "E-commerce API: products, cart, orders, and JWT authentication.",
  },
  servers: [{ url: "/", description: "This server" }],
  tags: [
    { name: "Auth" },
    { name: "Products" },
    { name: "Cart" },
    { name: "Orders" },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
      },
    },
    schemas: {
      Error: {
        type: "object",
        properties: { message: { type: "string" } },
      },
      RegisterRequest: {
        type: "object",
        required: ["email", "password", "fullName"],
        properties: {
          email: { type: "string" },
          password: { type: "string" },
          fullName: { type: "string" },
        },
      },
      LoginRequest: {
        type: "object",
        required: ["email", "password"],
        properties: {
          email: { type: "string" },
          password: { type: "string" },
        },
      },
      AuthResponse: {
        type: "object",
        properties: {
          token: { type: "string" },
          email: { type: "string" },
          fullName: { type: "string" },
          role: { type: "string" },
        },
      },
      ProductResponse: {
        type: "object",
        properties: {
          id: { type: "integer" },
          name: { type: "string" },
          description: { type: "string", nullable: true },
          price: { type: "number" },
          stock: { type: "integer" },
          imageUrl: { type: "string", nullable: true },
          categoryId: { type: "integer" },
          categoryName: { type: "string" },
        },
      },
      CreateProductRequest: {
        type: "object",
        required: ["name", "price", "stock", "categoryId"],
        properties: {
          name: { type: "string" },
          description: { type: "string", nullable: true },
          price: { type: "number" },
          stock: { type: "integer" },
          imageUrl: { type: "string", nullable: true },
          categoryId: { type: "integer" },
        },
      },
      CartItemResponse: {
        type: "object",
        properties: {
          productId: { type: "integer" },
          productName: { type: "string" },
          unitPrice: { type: "number" },
          quantity: { type: "integer" },
          subtotal: { type: "number" },
        },
      },
      CartResponse: {
        type: "object",
        properties: {
          cartId: { type: "integer" },
          items: {
            type: "array",
            items: { $ref: "#/components/schemas/CartItemResponse" },
          },
          total: { type: "number" },
        },
      },
      AddToCartRequest: {
        type: "object",
        required: ["productId", "quantity"],
        properties: {
          productId: { type: "integer" },
          quantity: { type: "integer" },
        },
      },
      OrderItemResponse: {
        type: "object",
        properties: {
          productId: { type: "integer" },
          productName: { type: "string" },
          quantity: { type: "integer" },
          unitPrice: { type: "number" },
          subtotal: { type: "number" },
        },
      },
      OrderResponse: {
        type: "object",
        properties: {
          id: { type: "integer" },
          status: { type: "string" },
          totalAmount: { type: "number" },
          createdAt: { type: "string", format: "date-time" },
          items: {
            type: "array",
            items: { $ref: "#/components/schemas/OrderItemResponse" },
          },
        },
      },
    },
  },
  paths: {
    "/api/auth/register": {
      post: {
        tags: ["Auth"],
        summary: "Register a new customer account",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/RegisterRequest" },
            },
          },
        },
        responses: {
          "200": {
            description: "Account created",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/AuthResponse" },
              },
            },
          },
          "409": {
            description: "Email already in use",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/Error" },
              },
            },
          },
        },
      },
    },
    "/api/auth/login": {
      post: {
        tags: ["Auth"],
        summary: "Log in and receive a JWT",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/LoginRequest" },
            },
          },
        },
        responses: {
          "200": {
            description: "Authenticated",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/AuthResponse" },
              },
            },
          },
          "401": {
            description: "Invalid credentials",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/Error" },
              },
            },
          },
        },
      },
    },
    "/api/products": {
      get: {
        tags: ["Products"],
        summary: "List products",
        parameters: [
          {
            name: "search",
            in: "query",
            required: false,
            schema: { type: "string" },
            description: "Filter by product name (substring match).",
          },
        ],
        responses: {
          "200": {
            description: "Products",
            content: {
              "application/json": {
                schema: {
                  type: "array",
                  items: { $ref: "#/components/schemas/ProductResponse" },
                },
              },
            },
          },
        },
      },
      post: {
        tags: ["Products"],
        summary: "Create a product (admin only)",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/CreateProductRequest" },
            },
          },
        },
        responses: {
          "200": {
            description: "Created",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ProductResponse" },
              },
            },
          },
          "401": { description: "Unauthorized" },
          "403": { description: "Forbidden (not an admin)" },
        },
      },
    },
    "/api/products/{id}": {
      get: {
        tags: ["Products"],
        summary: "Get a product by id",
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "integer" },
          },
        ],
        responses: {
          "200": {
            description: "Product",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ProductResponse" },
              },
            },
          },
          "404": { description: "Not found" },
        },
      },
      delete: {
        tags: ["Products"],
        summary: "Soft-delete a product",
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "integer" },
          },
        ],
        responses: {
          "204": { description: "Deleted" },
          "404": { description: "Not found" },
        },
      },
    },
    "/api/products/{id}/generate-image": {
      post: {
        tags: ["Products"],
        summary: "Generate a product image via Gemini (admin only)",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "integer" },
          },
        ],
        responses: {
          "200": {
            description: "Updated product with new image URL",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ProductResponse" },
              },
            },
          },
          "401": { description: "Unauthorized / image provider error" },
          "403": { description: "Forbidden (not an admin)" },
          "404": { description: "Not found" },
          "500": { description: "Image generation not configured" },
          "502": { description: "Image provider request failed" },
        },
      },
    },
    "/api/cart": {
      get: {
        tags: ["Cart"],
        summary: "Get the current user's cart",
        security: [{ bearerAuth: [] }],
        responses: {
          "200": {
            description: "Cart",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/CartResponse" },
              },
            },
          },
          "401": { description: "Unauthorized" },
          "404": { description: "No cart for user" },
        },
      },
      delete: {
        tags: ["Cart"],
        summary: "Clear the cart",
        security: [{ bearerAuth: [] }],
        responses: {
          "204": { description: "Cleared" },
          "401": { description: "Unauthorized" },
        },
      },
    },
    "/api/cart/items": {
      post: {
        tags: ["Cart"],
        summary: "Add an item to the cart",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/AddToCartRequest" },
            },
          },
        },
        responses: {
          "200": {
            description: "Updated cart",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/CartResponse" },
              },
            },
          },
          "401": { description: "Unauthorized" },
          "404": { description: "No cart for user" },
        },
      },
    },
    "/api/cart/items/{productId}": {
      delete: {
        tags: ["Cart"],
        summary: "Remove an item from the cart",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "productId",
            in: "path",
            required: true,
            schema: { type: "integer" },
          },
        ],
        responses: {
          "204": { description: "Removed" },
          "401": { description: "Unauthorized" },
          "404": { description: "Item not found" },
        },
      },
    },
    "/api/orders": {
      get: {
        tags: ["Orders"],
        summary: "List the current user's orders",
        security: [{ bearerAuth: [] }],
        responses: {
          "200": {
            description: "Orders",
            content: {
              "application/json": {
                schema: {
                  type: "array",
                  items: { $ref: "#/components/schemas/OrderResponse" },
                },
              },
            },
          },
          "401": { description: "Unauthorized" },
        },
      },
      post: {
        tags: ["Orders"],
        summary: "Place an order from the current cart",
        security: [{ bearerAuth: [] }],
        responses: {
          "200": {
            description: "Order placed",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/OrderResponse" },
              },
            },
          },
          "400": {
            description: "Cart is empty",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/Error" },
              },
            },
          },
          "401": { description: "Unauthorized" },
        },
      },
    },
    "/api/orders/search": {
      get: {
        tags: ["Orders"],
        summary: "Search orders by status (admin only)",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "term",
            in: "query",
            required: false,
            schema: { type: "string" },
          },
        ],
        responses: {
          "200": { description: "Matching orders" },
          "401": { description: "Unauthorized" },
          "403": { description: "Forbidden (not an admin)" },
        },
      },
    },
    "/api/orders/{id}": {
      get: {
        tags: ["Orders"],
        summary: "Get one of the current user's orders",
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "integer" },
          },
        ],
        responses: {
          "200": {
            description: "Order",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/OrderResponse" },
              },
            },
          },
          "401": { description: "Unauthorized" },
          "404": { description: "Not found" },
        },
      },
    },
  },
} as const;
