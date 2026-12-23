const db = require("../db");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const registerUser = (req, res) => {
  const { username, email, password } = req.body;

  const sql = `
    INSERT INTO users
    (username,email,password)
    VALUES(?,?,?)
    `;

  db.query(sql, [username, email, password], (err, result) => {
    if (err) {
      console.log(err);

      return res.json({
        success: false,
        message: err.sqlMessage,
      });
    }

    res.json({
      success: true,
      message: "User Registered Successfully",
    });
  });
};




const loginUser = (req, res) => {
  const { login, password } = req.body;

  const sql = `
        SELECT *
        FROM users
        WHERE username = ?
        OR email = ?
    `;

  db.query(sql, [login, login], (err, result) => {
    if (err) {
      console.log(err);

      return res.json({
        success: false,
        message: "Database Error",
      });
    }

    if (result.length === 0) {
      return res.json({
        success: false,
        message: "User Not Found",
      });
    }

    const user = result[0];

    if (user.password !== password) {
      return res.json({
        success: false,
        message: "Wrong Password",
      });
    }

    const updateSql = `
           UPDATE users
           SET status = 'active'
           WHERE id = ?
           `;

    db.query(updateSql, [user.id], (err) => {
      if (err) {
        console.log(err);
        return res.json({
          success: false,
          message: "Status update failed",
        });
      }
    });
    const token = jwt.sign(
      {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: process.env.JWT_EXPIRES,
      },
    );

    return res.json({
      success: true,
      message: "Login Successful",
      token: token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
      },
    });
  });
};

const logoutUser = (req, res) => {
  const { id } = req.body;

  const sql = `
        UPDATE users
        SET status = 'Inactive'
        WHERE id = ?
    `;

  db.query(sql, [id], (err, result) => {
    if (err) {
      console.log(err);

      return res.json({
        success: false,
        message: "Logout Failed",
      });
    }

    return res.json({
      success: true,
      message: "Logout Successful",
    });
  });
};

const getUsers = (req, res) => {
  const sql = `
   SELECT
    u.id,
    u.username,
    u.email,
    u.status,
    u.role,

    COUNT(DISTINCT d.id) AS documents,

    COUNT(DISTINCT ch.id) AS chats

FROM users u

LEFT JOIN documents d
ON u.id = d.user_id

LEFT JOIN chat_history ch
ON u.id = ch.user_id

GROUP BY
    u.id,
    u.username,
    u.email,
    u.status,
    u.role
`;

  db.query(sql, (err, result) => {
    if (err) {
      console.log(err);

      return res.json({
        success: false,
      });
    }

    return res.json({
      success: true,
      users: result,
    });
  });
};

module.exports = {
  registerUser,
  loginUser,
  logoutUser,
  getUsers,
};
