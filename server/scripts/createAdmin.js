const readline = require("readline/promises");
const { stdin, stdout } = require("process");
const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const path = require("path");

require("dotenv").config({ path: path.join(__dirname, "..", ".env") });

const connectDB = require("../config/db");
const User = require("../models/User");

async function createAdmin() {
  const prompt = readline.createInterface({ input: stdin, output: stdout });

  try {
    await connectDB();

    const name = (await prompt.question("Admin name: ")).trim();
    const email = (await prompt.question("Admin email: ")).trim().toLowerCase();
    const password = await prompt.question("Admin password (at least 8 characters): ");

    if (!name || !email || password.length < 8) {
      throw new Error("Enter a name, valid email, and password with at least 8 characters.");
    }

    if (await User.exists({ email })) {
      throw new Error("That email already has an account.");
    }

    await User.create({
      name,
      email,
      password: await bcrypt.hash(password, 10),
      role: "admin",
    });

    console.log("Admin account created. Sign in at /admin/login.");
  } finally {
    prompt.close();
    await mongoose.disconnect();
  }
}

createAdmin().catch((error) => {
  console.error("Could not create admin:", error.message);
  process.exitCode = 1;
});
