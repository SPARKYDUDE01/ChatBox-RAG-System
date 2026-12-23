const db = require("../db");
const axios = require("axios");
const FormData = require("form-data");
const fs = require("fs");
const uploadDocument = (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "No file uploaded",
      });
    }

    const title = req.file.originalname;
    const fileUrl = req.file.path;
    const uploadedBy = "admin";
    console.log("FILE PATH:", fileUrl);

    const query =
      "INSERT INTO documents(title, file_url, uploaded_by) VALUES (?, ?, ?)";

    db.query(query, [title, fileUrl, uploadedBy], async (err, result) => {
      if (err) {
        console.log("MYSQL ERROR:");
        console.log(err);

        return res.status(500).json({
          success: false,
          error: err.message,
        });
      }

      try {
        const formData = new FormData();
        console.log("Sending to Gemini:", fileUrl);

        formData.append("file", fs.createReadStream(fileUrl));

        formData.append("user_id", "0");

        formData.append("visibility", "company");

        const ragResponse = await axios.post(
          "http://localhost:8000/upload-document",
          formData,
          {
            headers: formData.getHeaders(),
          },
        );

        console.log("RAG Indexed:", ragResponse.data);
      } catch (ragError) {
        console.log("RAG Upload Failed:");

        if (ragError.response) {
          console.log(ragError.response.data);
        }

        console.log(ragError.message);
      }

      return res.status(200).json({
        success: true,
        message: "Document Uploaded Successfully",
        documentId: result.insertId,
      });
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

const getAllDocuments = (req, res) => {
  const query = `
    SELECT *
    FROM documents
    ORDER BY created_at DESC
  `;

  db.query(query, (err, results) => {
    if (err) {
      console.log(err);

      return res.status(500).json({
        success: false,
        message: "Failed to fetch documents",
      });
    }

    res.json({
      success: true,
      documents: results,
    });
  });
};

const uploadUserDocument = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "No file uploaded",
      });
    }

    const title = req.file.originalname;
    const fileUrl = req.file.path;

    const userId = req.body.userId;
    const username = req.body.username;

    console.log("REQ BODY:", req.body);
    console.log("USER ID:", userId);
    console.log("USERNAME:", username);

    const query = `
      INSERT INTO documents
      (
        title,
        file_url,
        uploaded_by,
        user_id,
        visibility
      )
      VALUES (?, ?, ?, ?, ?)
    `;

    db.query(
      query,
      [title, fileUrl, username, userId, "private"],
      async (err, result) => {
        if (err) {
          console.log(err);

          return res.status(500).json({
            success: false,
          });
        }

        try {
          const formData = new FormData();

          formData.append("file", fs.createReadStream(fileUrl));

          formData.append("user_id", String(userId));

          formData.append("visibility", "private");

          console.log("Sending User PDF To Gemini:", fileUrl);

          const ragResponse = await axios.post(
            "http://localhost:8000/upload-document",
            formData,
            {
              headers: formData.getHeaders(),
            },
          );

          console.log("User PDF Indexed:", ragResponse.data);
        } catch (ragError) {
          console.log("Gemini Upload Failed");

          console.log(ragError.response?.data);

          console.log(ragError.message);
        }

        return res.json({
          success: true,
          documentId: result.insertId,
        });
      },
    );
  } catch (error) {
    console.log(error);

    res.status(500).json({
      success: false,
    });
  }
};

const getDocuments = (req, res) => {
  const userId = req.params.userId;

  const query = `
    SELECT *
    FROM documents
    WHERE visibility = 'company'
       OR user_id = ?
    ORDER BY created_at DESC
  `;

  db.query(query, [userId], (err, results) => {
    if (err) {
      console.log(err);

      return res.status(500).json({
        success: false,
      });
    }

    res.json({
      success: true,
      documents: results,
    });
  });
};

const getAdminDocuments = (req, res) => {

    const sql = `
    SELECT
        d.id,
        d.title,
        d.file_url,
        d.uploaded_by,
        d.created_at,
        d.visibility,
        COUNT(ch.id) AS total_queries
    FROM documents d
    LEFT JOIN chat_history ch
        ON d.title = ch.pdf_name
    GROUP BY
        d.id,
        d.title,
        d.file_url,
        d.uploaded_by,
        d.created_at,
        d.visibility
    ORDER BY d.created_at DESC
    `;

    db.query(sql, (err, results) => {

        if (err) {
            console.log(err);

            return res.status(500).json({
                success: false
            });
        }

        res.json({
            success: true,
            documents: results
        });

    });
};

const deleteDocument = (req, res) => {

    const { id } = req.params;

    const getDocQuery = `
        SELECT *
        FROM documents
        WHERE id = ?
    `;

    db.query(getDocQuery, [id], (err, result) => {

        if (err) {
            console.log(err);

            return res.status(500).json({
                success: false
            });
        }

        if (result.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Document not found"
            });
        }

        const document = result[0];

        // delete physical pdf
        if (fs.existsSync(document.file_url)) {
            fs.unlinkSync(document.file_url);
        }

        const deleteQuery = `
            DELETE FROM documents
            WHERE id = ?
        `;

        db.query(deleteQuery, [id], (err) => {

            if (err) {
                console.log(err);

                return res.status(500).json({
                    success: false
                });
            }

            res.json({
                success: true,
                message: "Document deleted successfully"
            });

        });

    });

};

module.exports = {
  uploadDocument,
  uploadUserDocument,
  getAllDocuments,
  getDocuments,
  getAdminDocuments,
  deleteDocument
};
