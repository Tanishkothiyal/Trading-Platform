require("dotenv").config({ quiet: true });

const dns = require("dns");
const mongoose = require("mongoose");

const app = require("./Server/app");

// Some local networks fail to resolve MongoDB Atlas SRV records with their
// default DNS server. Google DNS is a reliable fallback.
dns.setServers(["8.8.8.8", "8.8.4.4"]);

const PORT = process.env.PORT || 3002;
const uri = process.env.MONGO_URL;

const startServer = async () => {
  if (uri) {
    try {
      await mongoose.connect(uri, { serverSelectionTimeoutMS: 60000 });
      console.log("MongoDB connected");
    } catch (error) {
      console.error("MongoDB connection failed:", error.message);
    }
  } else {
    console.error("MONGO_URL is not configured. Check the backend .env file.");
  }

  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
};

startServer();
