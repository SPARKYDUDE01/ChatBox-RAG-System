require("dotenv").config();
const express = require("express");
const path = require("path");
const cors = require("cors");
const authRoutes = require("./routes/authRoutes");
const adminRoutes = require("./routes/adminRoutes");
const documentRoutes = require("./routes/documentRoutes");
const chatRoutes = require("./routes/chatRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const app = express();
app.use(cors());
app.use(express.json());
app.use("/api/auth",authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/document",documentRoutes);
app.use("/api/chat",chatRoutes);
app.use("/api/dashboard",dashboardRoutes);
app.use("/uploads",express.static(
    path.join(__dirname, "uploads")
  )
);
app.listen(5000,()=>{
console.log("Server running on port 5000")}
);
