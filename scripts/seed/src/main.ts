import courseAI from "@/data/courseAI";
import courseCC from "@/data/courseCC";
import courseMath from "@/data/courseMath";
import { db } from "@/lib/prisma";
import CourseService from "@/services/course.service";
import YoutubeService from "@/services/youtube.service";

async function main() {
  const youtubeApiKey: string | undefined = process.env.YOUTUBE_API_KEY;
  if (!youtubeApiKey) {
    throw new Error("A variável de ambiente do YouTube não foi definida.");
  }

  try {
    const youtubeService: YoutubeService = new YoutubeService(youtubeApiKey);
    const courseService: CourseService = new CourseService(youtubeService);
    for (const course of [courseCC, courseMath, courseAI]) {
      await courseService.create(course);
    }
  } finally {
    await db.close();
  }
}

main().catch(async (e) => {
  console.error(e)
  process.exit(1)
})
