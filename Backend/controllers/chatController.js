const db = require("../db");
const saveChat = (req, res) => {
  const { userId, username, question, answer, pdf_name } = req.body;

  const query = `
        INSERT INTO chat_history
(
    user_id,
    username,
    question,
    answer,
    pdf_name
)
VALUES (?, ?, ?, ?, ?)
    `;

  db.query(
    query,
    [userId, username, question, answer, pdf_name],
    (err, result) => {
      if (err) {
        console.log(err);

        return res.status(500).json({
          success: false,
        });
      }

      res.json({
        success: true,
        chatId: result.insertId,
      });
    },
  );
};

const getAllChats = (req, res) => {
  const query = `
        SELECT *
        FROM chat_history
        ORDER BY created_at DESC
    `;

  db.query(query, (err, results) => {
    if (err) {
      console.log(err);

      return res.status(500).json({
        success: false,
      });
    }

    res.json({
      success: true,
      chats: results,
    });
  });
};

const getAnalytics = (req, res) => {

    const analytics = {};

    const topDocsQuery = `
       SELECT
            pdf_name,
            COUNT(*) AS total_queries
        FROM chat_history
        WHERE pdf_name IS NOT NULL
        AND answer NOT LIKE '%I could not find this information%'
        GROUP BY pdf_name
        ORDER BY total_queries DESC
        LIMIT 5
    `;

    const topUsersQuery = `
        SELECT
            username,
            COUNT(*) AS total_queries
        FROM chat_history
        GROUP BY username
        ORDER BY total_queries DESC
        LIMIT 5
    `;

    db.query(topDocsQuery, (err, docs) => {

        if (err) {
            console.log(err);
            return res.status(500).json({ success: false });
        }

        analytics.topDocs = docs;

        db.query(topUsersQuery, (err, users) => {

            if (err) {
                console.log(err);
                return res.status(500).json({ success: false });
            }

            analytics.topUsers = users;

            res.json({
                success: true,
                analytics
            });

        });

    });

};

const getUserChats = (req, res) => {

  const { id } = req.params;

  const sql = `
    SELECT *
    FROM chat_history
    WHERE user_id = ?
    ORDER BY created_at DESC
  `;

  db.query(sql, [id], (err, results) => {

    if (err) {
      console.log(err);

      return res.json({
        success: false
      });
    }

    return res.json({
      success: true,
      chats: results
    });

  });
};


module.exports = {
  saveChat,
  getAllChats,
  getAnalytics,
  getUserChats
};
