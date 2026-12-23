const express = require("express");
const fs = require("fs");
const path = require("path");
const upload = require("../middleware/upload");
const router = express.Router();
const { uploadDocument, uploadUserDocument,getAllDocuments,getDocuments,getAdminDocuments ,deleteDocument} = require("../controllers/documentController");
router.post("/upload", upload.single("pdf"), uploadDocument);
router.post("/upload-user",upload.single("pdf"),uploadUserDocument);
router.get("/all", getAllDocuments);
router.get("/user/:userId", getDocuments);
router.get("/admin-documents",getAdminDocuments);
router.delete("/:id", deleteDocument);
router.get("/storage", (req, res) => {
  try {
    const uploadFolder = path.join(__dirname, "../uploads");

    const files = fs.readdirSync(uploadFolder);

    let totalBytes = 0;

    files.forEach((file) => {
      const filePath = path.join(uploadFolder, file);

      const stats = fs.statSync(filePath);

      totalBytes += stats.size;
    });

    const totalMB = (totalBytes / (1024 * 1024)).toFixed(2);

    res.json({
      success: true,
      storageUsed: `${totalMB} MB`,
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      success: false,
      message: "Failed to calculate storage",
    });
  }
});

module.exports = router;
