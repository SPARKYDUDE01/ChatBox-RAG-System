const db = require("../db");
const fs = require("fs");
const path = require("path");

const getDashboardStats = (req, res) => {

  const sql = `
  SELECT
    (SELECT COUNT(*) FROM documents) AS totalDocuments,
    (SELECT COUNT(*) FROM chat_history) AS totalQueries,
    (SELECT COUNT(*) FROM users WHERE status='active') AS activeUsers
  `;

  db.query(sql, (err, result) => {

    if (err) {
      return res.status(500).json({
        success: false
      });
    }

    let totalSize = 0;

    const uploadPath = path.join(__dirname, "../uploads");

    if (fs.existsSync(uploadPath)) {

      const files = fs.readdirSync(uploadPath);

      files.forEach(file => {

        const filePath = path.join(uploadPath, file);

        totalSize += fs.statSync(filePath).size;
      });
    }

    res.json({
      success: true,

      totalDocuments:
        result[0].totalDocuments,

      totalQueries:
        result[0].totalQueries,

      activeUsers:
        result[0].activeUsers,

      storageUsed:
        (
          totalSize /
          (1024 * 1024)
        ).toFixed(2) + " MB"
    });

  });

};

module.exports = {
  getDashboardStats
};
