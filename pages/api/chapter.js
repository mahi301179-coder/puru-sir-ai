import { generateChapter } from "../../backend/teacherEngine";
import { getVideos } from "../../backend/youtube";

export default async function handler(req, res) {
  const { topic } = JSON.parse(req.body);

  const chapter = await generateChapter(topic);
  const videos = await getVideos(topic);

  res.status(200).json({ chapter, videos });
}
