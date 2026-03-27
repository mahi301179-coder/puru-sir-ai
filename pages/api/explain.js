import { explainConcept } from "../../backend/teacherEngine";

export default async function handler(req, res) {
  const { topic } = JSON.parse(req.body);

  const explanation = await explainConcept(topic);

  res.status(200).json({ explanation });
}
