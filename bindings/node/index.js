const path = require("path");

const LANGUAGE_NAME = "bfm";

try {
  module.exports = require("../../build/Release/tree_sitter_bfm_binding");
} catch (_) {
  try {
    module.exports = require("../../build/Debug/tree_sitter_bfm_binding");
  } catch (_) {
    module.exports = require(path.join(__dirname, "..", "..", "build", "Release", "tree_sitter_bfm_binding.node"));
  }
}

module.exports.name = LANGUAGE_NAME;

try {
  module.exports.nodeTypeInfo = require("../../src/node-types.json");
} catch (_) {}
