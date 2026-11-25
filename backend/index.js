require('dotenv').config();

const dns = require("dns");

dns.setServers([
    "8.8.8.8",
    "8.8.4.4"
]);

// Import packages
const express = require('express');
const mongoose = require('mongoose');
const cookieParser = require("cookie-parser");
const cors = require('cors');

// Import routes
const authRoute = require("./Server/Routes/AuthRoute");

// Import models
const { HoldingsModel } = require('./model/HoldingsModel');
const { ProductsModel } = require('./model/ProductsModel');
const { OrdersModel } = require('./model/OrdersModel');

// Initialize app
const app = express();

const PORT = process.env.PORT || 3002;
const uri = process.env.MONGO_URL;

// Middleware
// Credentials must be enabled explicitly: the frontend sends the auth cookie
// from a different port, and a wildcard origin would be rejected by browsers.
const allowedOrigins = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(",").map((origin) => origin.trim())
  : [
      "http://localhost:3000",
      "http://localhost:3001",
      "http://127.0.0.1:3000",
      "http://127.0.0.1:3001",
    ];

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Auth routes
app.use("/", authRoute);

// Add Dummy Holdings Data , Products Data and Orders Data to MongoDB
// app.get('/addHoldings', async (req, res) => {
//     let data = [
//         {
//             name: "BHARTIARTL",
//             qty: 2,
//             avg: 538.05,
//             price: 541.15,
//             net: "+0.58%",
//             day: "+2.99%",
//         },
//         {
//             name: "HDFCBANK",
//             qty: 2,
//             avg: 1383.4,
//             price: 1522.35,
//             net: "+10.04%",
//             day: "+0.11%",
//         },
//         {
//             name: "HINDUNILVR",
//             qty: 1,
//             avg: 2335.85,
//             price: 2417.4,
//             net: "+3.49%",
//             day: "+0.21%",
//         },
//         {
//             name: "INFY",
//             qty: 1,
//             avg: 1350.5,
//             price: 1555.45,
//             net: "+15.18%",
//             day: "-1.60%",
//             isLoss: true,
//         },
//         {
//             name: "ITC",
//             qty: 5,
//             avg: 202.0,
//             price: 207.9,
//             net: "+2.92%",
//             day: "+0.80%",
//         },
//         {
//             name: "KPITTECH",
//             qty: 5,
//             avg: 250.3,
//             price: 266.45,
//             net: "+6.45%",
//             day: "+3.54%",
//         },
//         {
//             name: "M&M",
//             qty: 2,
//             avg: 809.9,
//             price: 779.8,
//             net: "-3.72%",
//             day: "-0.01%",
//             isLoss: true,
//         },
//         {
//             name: "RELIANCE",
//             qty: 1,
//             avg: 2193.7,
//             price: 2112.4,
//             net: "-3.71%",
//             day: "+1.44%",
//         },
//         {
//             name: "SBIN",
//             qty: 4,
//             avg: 324.35,
//             price: 430.2,
//             net: "+32.63%",
//             day: "-0.34%",
//             isLoss: true,
//         },
//         {
//             name: "SGBMAY29",
//             qty: 2,
//             avg: 4727.0,
//             price: 4719.0,
//             net: "-0.17%",
//             day: "+0.15%",
//         },
//         {
//             name: "TATAPOWER",
//             qty: 5,
//             avg: 104.2,
//             price: 124.15,
//             net: "+19.15%",
//             day: "-0.24%",
//             isLoss: true,
//         },
//         {
//             name: "TCS",
//             qty: 1,
//             avg: 3041.7,
//             price: 3194.8,
//             net: "+5.03%",
//             day: "-0.25%",
//             isLoss: true,
//         },
//         {
//             name: "WIPRO",
//             qty: 4,
//             avg: 489.3,
//             price: 577.75,
//             net: "+18.08%",
//             day: "+0.32%",
//         },
//     ];

//     data.forEach((items) => {
//         let newHolding = new HoldingsModel({
//             name: items.name,
//             qty: items.qty,
//             avg: items.avg,
//             price: items.price,
//             net: items.net,
//             day: items.day,
//         });
//         newHolding.save();
//     });
//     res.send('Holdings added successfully');
// });


// app.get('/addPosition', async (req, res) => {
//     let data = [
//         {
//             product: "CNC",
//             name: "EVEREADY",
//             qty: 2,
//             avg: 316.27,
//             price: 312.35,
//             net: "+0.58%",
//             day: "-1.24%",
//             isLoss: true,
//         },
//         {
//             product: "CNC",
//             name: "JUBLFOOD",
//             qty: 1,
//             avg: 3124.75,
//             price: 3082.65,
//             net: "+10.04%",
//             day: "-1.35%",
//             isLoss: true,
//         },
//     ];

//     data.forEach((items) => {
//         let newProduct = new ProductsModel({
//             product: items.product,
//             name: items.name,
//             qty: items.qty,
//             avg: items.avg,
//             price: items.price,
//             net: items.net,
//             day: items.day,
//             isLoss: items.isLoss,
//         });
//         newProduct.save();
//     });
//     res.send('Products added successfully');
// });


// app.get('/addOrders', async (req, res) => {
//     let data = [
//         {
//             name: "INFY",
//             price: 1555.45,
//             percent: "-1.60%",
//             isDown: true,
//         },
//         {
//             name: "ONGC",
//             price: 116.8,
//             percent: "-0.09%",
//             isDown: true,
//         },
//         {
//             name: "TCS",
//             price: 3194.8,
//             percent: "-0.25%",
//             isDown: true,
//         },
//         {
//             name: "KPITTECH",
//             price: 266.45,
//             percent: "3.54%",
//             isDown: false,
//         },
//         {
//             name: "QUICKHEAL",
//             price: 308.55,
//             percent: "-0.15%",
//             isDown: true,
//         },
//         {
//             name: "WIPRO",
//             price: 577.75,
//             percent: "0.32%",
//             isDown: false,
//         },
//         {
//             name: "M&M",
//             price: 779.8,
//             percent: "-0.01%",
//             isDown: true,
//         },
//         {
//             name: "RELIANCE",
//             price: 2112.4,
//             percent: "1.44%",
//             isDown: false,
//         },
//         {
//             name: "HUL",
//             price: 512.4,
//             percent: "1.04%",
//             isDown: false,
//         },
//     ];

//     data.forEach((items) => {
//         let newOrder = new OrdersModel({
//             name: items.name,
//             price: items.price,
//             percent: items.percent,
//             isDown: items.isDown    ,
//         });
//         newOrder.save();
//     });
//     res.send('Orders added successfully');
// });


app.get('/allHoldings', async(req,res)=>{
    let holdings = await HoldingsModel.find({});
    res.json(holdings);
});

app.get('/allProducts', async(req,res)=>{
    let products = await ProductsModel.find({});
    res.json(products);
});



app.post('/newOrder', async(req,res)=>{
    let newOrder = new OrdersModel({
        name: req.body.name,
        price: req.body.price,
        percent: req.body.percent,
        mode: req.body.mode,
    })

    newOrder.save();
    res.send("Order added successfully");
});

app.get('/allOrders', async(req,res)=>{
    let orders = await OrdersModel.find({});
    res.json(orders);
});

// Unknown API routes get a JSON response instead of the default HTML page.
app.use((req, res) => {
    res.status(404).json({ success: false, message: "Endpoint not found." });
});

app.use((error, req, res, next) => {
    console.error("Unhandled API error:", error);
    if (res.headersSent) return next(error);
    res.status(error.status || 500).json({
        success: false,
        message: error.status
            ? error.message
            : "Something went wrong on the server. Please try again.",
    });
});

const startServer = async () => {
    if (uri) {
        try {
            await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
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