import { answerDoubt } from "../../backend/teacherEngine";

export default async function handler(req, res) {
  const { topic, question } = JSON.parse(req.body);

  const answer = await answerDoubt(topic, question);

  res.status(200).json({ answer });
}
