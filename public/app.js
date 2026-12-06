const form = document.querySelector("#student-form");
const list = document.querySelector("#students");
const status = document.querySelector("#status");

function safe(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  }[character]));
}

async function loadStudents() {
  const response = await fetch("/api/students");
  const students = await response.json();
  list.innerHTML = students.map((student) =>
    '<article class="student"><span>' + safe(student.name) +
    '</span><small>STUDENT ' + String(student.id).padStart(2, "0") +
    '</small></article>').join("");
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const response = await fetch("/api/students", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: new FormData(form).get("name") })
  });
  const result = await response.json();
  status.textContent = response.ok ? "Student added." : result.error;
  if (response.ok) { form.reset(); loadStudents(); }
});

loadStudents();
