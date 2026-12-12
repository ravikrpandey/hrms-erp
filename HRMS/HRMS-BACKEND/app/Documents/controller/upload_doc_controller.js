module.exports.uploadDoc = async (req, res) => {
  try {
    if (!req.file || !req.file.path) {
      return res.status(400).send({
        code: 400,
        status: false,
        message: "No file uploaded. Please attach a valid file.",
      });
    }
    return res.status(200).send({
      code: 200,
      status: true,
      url: req.file.path.replace(/\\/g, "/"),
    });
  } catch (error) {
    return res.status(500).send({ code: 500, status: false, message: error.message });
  }
};
