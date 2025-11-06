const isValidMobile = (mobile) => {
  const phoneRegex = /^\d{10}$/;
  return phoneRegex.test(mobile);
};

const isValidEmail = (email) => {
  const emailRegex = /^[\w-.]+@([\w-]+\.)+[\w-]{2,4}$/;
  return emailRegex.test(email);
};

const isValidCode = (code) => {
  return /^\d{6}$/.test(code); // Validates 6-digit numeric code
};

module.exports = {
  isValidMobile,
  isValidEmail,
  isValidCode,
};
