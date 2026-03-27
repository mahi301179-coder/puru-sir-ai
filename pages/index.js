import { useState } from "react";

export default function Home() {
  const [topic, setTopic] = useState("Chapter_12_Light");
  const [chapter, setChapter] = useState("");
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [videos, setVideos] = useState([]);

  async function loadChapter() {
    const res = await fetch("/api/chapter", {
      method: "POST",
      body: JSON.stringify({ topic })
    });

    const data = await res.json();
    setChapter(data.chapter);
    setVideos(data.videos || []);
  }

  async function handleAsk() {
    const res = await fetch("/api/doubt", {
      method: "POST",
      body: JSON.stringify({ topic, question })
    });

    const data = await res.json();
    setAnswer(data.answer);
  }

  return (
    <div style={{
      maxWidth: "700px",
      margin: "auto",
      fontFamily: "Arial",
      fontSize: "15px",
      color: "#000",
      lineHeight: "1.6",
      padding: "20px"
    }}>

      <h2>AI Teacher</h2>

      <input
        value={topic}
        onChange={(e) => setTopic(e.target.value)}
        placeholder="Enter chapter name"
        style={{ width: "100%", padding: "8px", marginBottom: "10px" }}
      />

      <button onClick={loadChapter} style={{ padding: "8px 16px" }}>
        Start Learning
      </button>

      <hr style={{ margin: "20px 0" }} />

      <h3>{topic}</h3>

      <div style={{ whiteSpace: "pre-wrap" }}>{chapter}</div>

      <hr style={{ margin: "20px 0" }} />

      <h4>Videos</h4>
      {videos.map((v, i) => (
        <div key={i}>
          <a href={v.url} target="_blank" rel="noreferrer" style={{ color: "#0000EE" }}>{v.title}</a>
        </div>
      ))}

      <hr style={{ margin: "20px 0" }} />

      <h4>Ask Question</h4>

      <input
        value={question}
        onChange={(e) => setQuestion(e.target.value)}
        placeholder="Type your question"
        style={{ width: "100%", padding: "8px", marginBottom: "10px" }}
      />

      <button onClick={handleAsk} style={{ padding: "8px 16px" }}>
        Submit
      </button>

      <div style={{ whiteSpace: "pre-wrap", marginTop: "10px" }}>{answer}</div>

    </div>
  );
}
