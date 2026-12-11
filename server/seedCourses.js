import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { connectDB } from './config/db.js';
import { coursesData } from './data/coursesData.js';
import Course from './models/Course.js';
import User from './models/User.js';

dotenv.config();

export async function seedCoursesIfEmpty({ syncExisting = false } = {}) {
  const instructor =
    (await User.findOne({ email: 'instructor@edulearn.com' })) ||
    (await User.findOne({ role: 'instructor' }));

  if (!instructor) {
    console.warn('Skipping course seed: no instructor user found.');
    return;
  }

  const existingCount = await Course.countDocuments();
  if (existingCount > 0 && !syncExisting) return;

  if (existingCount === 0) {
    const docs = coursesData.map((course) => ({
      ...course,
      instructorId: instructor._id,
      instructorName: instructor.name,
    }));
    await Course.insertMany(docs);
    console.log(`Seeded ${docs.length} initial courses into MongoDB.`);
    return;
  }

  for (const course of coursesData) {
    await Course.findOneAndUpdate(
      { title: course.title },
      {
        $set: {
          thumbnail: course.thumbnail,
          description: course.description,
          modules: course.modules,
        },
        $setOnInsert: {
          category: course.category,
          level: course.level,
          price: course.price,
          duration: course.duration,
          rating: course.rating,
          reviewsCount: course.reviewsCount,
          enrolledCount: course.enrolledCount,
          completionRate: course.completionRate,
          status: course.status,
          instructorId: instructor._id,
          instructorName: instructor.name,
        },
      },
      { upsert: true }
    );
  }
  console.log(`Synced ${coursesData.length} courses from coursesData.js into MongoDB.`);
}

const isDirectRun = process.argv[1] === fileURLToPath(import.meta.url);
if (isDirectRun) {
  const syncExisting = process.argv.includes('--sync');
  connectDB()
    .then(() => seedCoursesIfEmpty({ syncExisting }))
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('Course seed failed:', err.message);
      process.exit(1);
    });
}