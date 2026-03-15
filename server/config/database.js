const mongoose = require("mongoose");
require("dotenv").config();

const MONGODB_URL = process.env.MONGODB_URL;

exports.connect = () => {
  mongoose
    .connect(MONGODB_URL)
    .then(() => console.log("DB Connection Success"))
    .catch((err) => {
      console.log("DB Connection Failed:", err);
      process.exit(1);
    });
};
