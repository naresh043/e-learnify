require("dotenv").config();
const app = require("./src/app");
const dbConnect = require("./src/config/db");
const { env } = require("./src/config/env");

const startServer = async () => {
  try {
    await dbConnect();
    console.log("Database connected successfully.");

    app.listen(env.PORT, () => {
      console.log(`Server running on port ${env.PORT} (${env.NODE_ENV})`);
    });
  } catch (err) {
    console.error("Failed to start server:", err.message);
    process.exit(1);
  }
};

startServer();
