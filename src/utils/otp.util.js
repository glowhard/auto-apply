const generateOTP = () => Math.floor(100000 + Math.random() * 900000).toString(); // Generates a 6-digit OTP

const getExpiryDate = (minutes = 10) => {
  const now = new Date();
  now.setMinutes(now.getMinutes() + minutes);
  return now;
};

module.exports = {
  generateOTP,
  getExpiryDate,
};
