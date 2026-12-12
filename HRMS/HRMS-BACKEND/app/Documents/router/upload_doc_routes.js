const doc_controller = require("../controller/upload_doc_controller");
const { upload } = require("../../middleware/uploadDocs");

const handleUpload = (req, res, next) => {
  upload.single("file")(req, res, (err) => {
    if (err) {
      return res.status(400).send({
        code: 400,
        status: false,
        message: typeof err === "string" ? err : err.message || "File upload failed",
      });
    }
    return doc_controller.uploadDoc(req, res, next);
  });
};

module.exports = (app) => {
  app.post("/documents", handleUpload);
  app.post("/api/v1/documents", handleUpload);
};
