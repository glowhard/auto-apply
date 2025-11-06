const mime = require('mime-types');

/**
 * Gets the MIME type of a file based on its filename
 * @param {string} fileName - The name of the file
 * @returns {string} The MIME type of the file, or 'application/octet-stream' if not found
 */
function getFileType(fileName) {
  return mime.lookup(fileName) || 'application/octet-stream';
}

module.exports = {
  getFileType,
};
