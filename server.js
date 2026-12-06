const express = require("express");
const fs = require("fs/promises");
const path = require("path");

const app = express();
const port = process.env.PORT || 3000;
const studentsFile = path.join(__dirname, "data", "students.json");
const studentClients = new Set();

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.get("/api/students/stream", async (req, res, next) => {
  try {
    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");
    res.flushHeaders();
    const students = JSON.parse(await fs.readFile(studentsFile, "utf8"));
    res.write("data: " + JSON.stringify(students) + "\\n\\n");
    studentClients.add(res);
    req.on("close", () => studentClients.delete(res));
  } catch (error) { next(error); }
});

function broadcastStudents(students) {
  const payload = "data: " + JSON.stringify(students) + "\\n\\n";
  for (const client of studentClients) client.write(payload);
}

app.get("/api/students", async (_req, res, next) => {
  try {
    res.json(JSON.parse(await fs.readFile(studentsFile, "utf8")));
  } catch (error) { next(error); }
});

app.post("/api/students", async (req, res, next) => {
  try {
    const name = String(req.body?.name || "").trim();
    if (!name) return res.status(400).json({ error: "Student name is required." });
    const students = JSON.parse(await fs.readFile(studentsFile, "utf8"));
    const student = { id: students.reduce((max, item) => Math.max(max, item.id), 0) + 1, name };
    students.push(student);
    await fs.writeFile(studentsFile, JSON.stringify(students, null, 2) + "\n");
    broadcastStudents(students);
    res.status(201).json(student);
  } catch (error) { next(error); }
});

app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(500).json({ error: "Server error." });
});

app.listen(port, () => console.log("TXON_02 running at http://localhost:" + port));
