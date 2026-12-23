const express = require("express");
const router = express.Router();
const { saveChat, getAllChats ,getAnalytics,getUserChats} = require("../controllers/chatController");

router.post("/save", saveChat);
router.get("/all", getAllChats);
router.get("/analytics", getAnalytics);
router.get("/user/:id",getUserChats);

module.exports = router;
