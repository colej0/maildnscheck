// Keep a valid empty module so the client can still load the original import.
module.exports = function emptyPolyfillLoader() {
  return "module.exports = {};\n";
};
