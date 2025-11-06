/**
 * sends a success response
 * @param {Object} res - express response object
 * @param {Object} [data={}] - response data
 * @param {number} [statusCode=200] - http status code
 * @param {string} [message] - success message
 * @returns {Object} - express response
 */
function success(res, data = {}, statusCode = 200, message) {
  return res.status(statusCode).json({
    status: 1,
    message,
    data,
  });
}

/**
 * sends an error response
 * @param {Object} res - express response object
 * @param {Object} [error={}] - error details
 * @param {number} [statusCode=500] - http status code
 * @param {string} [message] - error message
 * @returns {Object} - express response
 */
function error(res, error = {}, statusCode = 500, message) {
  delete error.statusCode;
  delete error.message;

  return res.status(statusCode).json({
    status: 0,
    message,
    error,
  });
}

/**
 * sends a paginated response
 * @param {Object} res - express response object
 * @param {Array} data - paginated data
 * @param {number} [page=1] - current page
 * @param {number} [limit=10] - items per page
 * @param {number} [totalCount=0] - total number of items
 * @param {number} [statusCode=200] - http status code
 * @param {string} [message] - response message
 * @returns {Object} - express response
 */
function paginateResponse(res, data, page = 1, limit = 10, totalCount = 0, statusCode = 200, message) {
  return res.status(statusCode).json({
    success: 1,
    message,
    data,
    pagination: {
      page,
      limit,
      totalPages: Math.ceil(totalCount / limit),
      totalItems: totalCount,
    },
  });
}

/**
 * normalizes query parameters
 * @param {Object} query - query parameters
 * @param {Array} [allowedKeys=[]] - allowed parameter keys
 * @returns {Object} - normalized query parameters
 */
function normalizeQuery(query, allowedKeys = []) {
  const result = {};
  allowedKeys.forEach((key) => {
    if (query[key] !== undefined) {
      const val = query[key];
      result[key] = val === 'true' ? true : val === 'false' ? false : isNaN(val) ? val : Number(val);
    }
  });
  return result;
}

module.exports = {
  success,
  error,
  paginateResponse,
  normalizeQuery,
};
