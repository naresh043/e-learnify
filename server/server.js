require("dotenv").config();
const app = require("./src/app");
const dbConnect = require("./src/config/db");

const PORT = process.env.PORT || 3000;

dbConnect()
  .then(() => {
    console.log("Database connected successfully!");

    app.listen(PORT, () => {
      console.log("Server is running on port" + PORT);
    });
  })
  .catch((err) => {
    console.error("Database connection failed:", err);
  });
