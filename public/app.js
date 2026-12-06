const form = document.querySelector("#student-form");
const list = document.querySelector("#students");
const status = document.querySelector("#status");
const search = document.querySelector("#search");
let students = [];

const safe = (value) => String(value).replace(/[&<>"']/g, (character) => ({
  "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"
}[character]));

function render() {
  const query = search.value.trim().toLowerCase();
  const visible = students.filter((student) => student.name.toLowerCase().includes(query));
  list.innerHTML = visible.length ? visible.map((student, index) =>
    '<article class="student"><span class="avatar">' + safe(student.name[0].toUpperCase()) +
    '</span><span class="student-name">' + safe(student.name) + '</span><span class="student-meta">ID ' +
    String(student.id).padStart(2, "0") + '</span></article>'
  ).join("") : '<p class="empty">No students match that search.</p>';
  document.querySelector("#count").textContent = students.length;
  document.querySelector("#visible-count").textContent = visible.length + " of " + students.length + " visible";
}

async function loadStudents() {
  const response = await fetch("/api/students");
  students = await response.json();
  render();
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const response = await fetch("/api/students", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: new FormData(form).get("name") })
  });
  const result = await response.json();
  status.textContent = response.ok ? "Directory updated — welcome aboard." : result.error;
  status.style.color = response.ok ? "#b8f0d4" : "#ff9d9d";
  if (response.ok) { form.reset(); await loadStudents(); }
});

search.addEventListener("input", render);
loadStudents();


const studentStream = new EventSource("/api/students/stream");
studentStream.onmessage = (event) => {
  students = JSON.parse(event.data);
  render();
};
