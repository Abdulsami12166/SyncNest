const mongoose = require('mongoose');

const connectDb = async () => {
  const { MONGODB_URI } = process.env;

  if (!MONGODB_URI) {
    throw new Error('MONGODB_URI is missing in the environment.');
  }

  await mongoose.connect(MONGODB_URI);
};

module.exports = connectDb;
