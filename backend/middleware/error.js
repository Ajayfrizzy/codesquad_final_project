const { fail } = require("../utils/validation");
function notFound(_req, res) { return fail(res, 404, "Endpoint not found."); }
function handleError(err, req, res, next) {
  console.error(err);
  if (err.type === "entity.parse.failed") return fail(res, 400, "Malformed JSON body.");
  return fail(res, 500, "Unexpected server error.");
}
module.exports = { notFound, handleError };
