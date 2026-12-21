async function initActivity() {
  const res = await fetch("./data.json");
  const data = await res.json();

  document.title = data.titre;
  document.getElementById("act-title").textContent = data.titre;
  document.getElementById("act-subtitle").textContent = data.objectif;

  const lessonEl = document.getElementById("lesson-content");
  lessonEl.innerHTML = data.sections
    .map(
      (sec) => `
      <h3>${UI.escapeHtml(sec.titre)}</h3>
      <p>${UI.escapeHtml(sec.contenu)}</p>
    `
    )
    .join("");

  const quiz = new QuizEngine({
    container: "#quiz-container",
    questions: data.quiz,
    activityId: data.id,
    onProgress: (pct) => UI.setProgress("#progress-bar", pct)
  });
  quiz.start();
}

initActivity();
