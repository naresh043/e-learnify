const mongoose = require("mongoose");
const { env } = require("./env");

const dbConnect = async () => {
  if (!env.MONGO_URI) {
    throw new Error("MONGO_URI is not defined in environment variables.");
  }

  await mongoose.connect(env.MONGO_URI, {
    serverSelectionTimeoutMS: 10000,
  });
};

module.exports = dbConnect;
