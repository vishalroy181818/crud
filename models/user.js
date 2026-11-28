const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema({
  name: String,
  Fname: String,
  Mname: String,
  dob: String,
  phone: String,
  date: String,
  id: String,
  email: { type: String, unique: true },
  owner: { type: String, index: true },   // NAYA: login user (admin) ka email jisne ye baby register kiya
  //password: String
});

module.exports = mongoose.model("user", UserSchema);

//signup
