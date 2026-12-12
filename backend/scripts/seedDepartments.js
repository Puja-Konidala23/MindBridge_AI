import "dotenv/config";
import mongoose from "mongoose";
import Department from "../src/models/Department.js";

const departments = [
  "Academic Affairs",
  "Finance",
  "Student Counselling",
  "Student Safety",
  "Infrastructure",
  "Hostel Administration",
  "Examination Cell",
  "Student Affairs"
];

try {
  await mongoose.connect(process.env.MONGO_URI);

  for (const name of departments) {
    await Department.updateOne(
      { name },
      {
        $setOnInsert: {
          name,
          isActive: true
        }
      },
      { upsert: true }
    );
  }

  console.log("Departments created successfully");

} catch (error) {
  console.error(error.message);
} finally {
  await mongoose.disconnect();
}