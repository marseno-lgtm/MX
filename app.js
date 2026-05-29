const projects = [
  {
    name: "Refonte client",
    color: "#0f8b8d",
    status: "En cours",
    owner: "Amélie",
    due: "12 juin",
    progress: 68,
    health: "Surveiller les validations juridiques",
  },
  {
    name: "Lancement mobile",
    color: "#6f4bd8",
    status: "En attente",
    owner: "Karim",
    due: "19 juin",
    progress: 44,
    health: "Dépendance forte avec design système",
  },
  {
    name: "Opérations internes",
    color: "#d97706",
    status: "En cours",
    owner: "Nadia",
    due: "28 juin",
    progress: 82,
    health: "Rythme stable",
  },
];

const people = [
  { name: "Amélie", role: "Lead projet", tasks: 5, capacity: 82 },
  { name: "Karim", role: "Produit", tasks: 4, capacity: 74 },
  { name: "Loïc", role: "Développement", tasks: 6, capacity: 91 },
  { name: "Nadia", role: "Opérations", tasks: 3, capacity: 62 },
];

let tasks = [
  {
    id: "task-1",
    title: "Finaliser la carte des jalons",
    project: "Refonte client",
    owner: "Amélie",
    start: "2026-05-29",
    due: "2026-06-03",
    status: "À faire",
    priority: "high",
    summary: "Clarifier les livrables par lot et confirmer les responsables.",
    subtasks: [
      { title: "Lister les jalons", done: true },
      { title: "Valider les responsables", done: false },
      { title: "Publier le calendrier", done: false },
    ],
  },
  {
    id: "task-2",
    title: "Tester le parcours d'approbation",
    project: "Opérations internes",
    owner: "Loïc",
    start: "2026-06-02",
    due: "2026-06-07",
    status: "En cours",
    priority: "medium",
    dependsOn: ["task-1"],
    summary: "Vérifier le passage demande, validation, retour et archivage.",
    subtasks: [
      { title: "Créer le scénario de test", done: true },
      { title: "Simuler une approbation", done: true },
      { title: "Documenter les écarts", done: false },
    ],
  },
  {
    id: "task-3",
    title: "Obtenir les textes campagne",
    project: "Lancement mobile",
    owner: "Karim",
    start: "2026-06-03",
    due: "2026-06-05",
    status: "Bloquée",
    priority: "high",
    dependsOn: ["task-1"],
    summary: "En attente des versions finales de l'équipe marketing.",
    subtasks: [
      { title: "Relancer marketing", done: true },
      { title: "Réviser les titres", done: false },
      { title: "Approuver la version finale", done: false },
    ],
  },
  {
    id: "task-4",
    title: "Préparer le rituel hebdo",
    project: "Refonte client",
    owner: "Nadia",
    start: "2026-05-30",
    due: "2026-06-01",
    status: "À faire",
    priority: "low",
    summary: "Rassembler décisions, risques et demandes d'arbitrage.",
    subtasks: [
      { title: "Compiler les décisions", done: false },
      { title: "Préparer les points bloquants", done: false },
    ],
  },
  {
    id: "task-5",
    title: "Auditer les accès fournisseurs",
    project: "Opérations internes",
    owner: "Loïc",
    start: "2026-06-04",
    due: "2026-06-10",
    status: "En cours",
    priority: "medium",
    dependsOn: ["task-2"],
    summary: "Repérer les accès dormants avant la revue mensuelle.",
    subtasks: [
      { title: "Exporter les accès", done: true },
      { title: "Identifier les comptes dormants", done: false },
      { title: "Planifier la révocation", done: false },
    ],
  },
];

let activeFilter = "Toutes";
let draggedTaskId = null;

const ganttTimelineStart = "2026-05-29";
const ganttTimelineDays = 18;

const statusColumns = [
  { name: "À faire", limit: 6, description: "Travail prêt à démarrer" },
  { name: "En cours", limit: 4, description: "Ce qui occupe l'équipe" },
  { name: "Bloquée", limit: 3, description: "À débloquer rapidement" },
];
const priorityLabels = {
  high: "Haute",
  medium: "Moyenne",
  low: "Basse",
};

const projectList = document.querySelector("#projectList");
const projectDetailList = document.querySelector("#projectDetailList");
const priorityList = document.querySelector("#priorityList");
const taskBoard = document.querySelector("#taskBoard");
const ganttGrid = document.querySelector("#ganttGrid");
const ganttSummary = document.querySelector("#ganttSummary");
const peopleGrid = document.querySelector("#peopleGrid");
const searchInput = document.querySelector("#searchInput");
const taskModal = document.querySelector("#taskModal");
const taskForm = document.querySelector("#taskForm");
const projectModal = document.querySelector("#projectModal");
const projectForm = document.querySelector("#projectForm");
const peopleForm = document.querySelector("#peopleForm");
const openTaskCount = document.querySelector("#openTaskCount");
const projectCount = document.querySelector("#projectCount");
const catImage = document.querySelector("#catImage");
const newCatButton = document.querySelector("#newCatButton");

function renderProjects() {
  projectList.innerHTML = projects
    .map(
      (project) => {
        const stats = getProjectStats(project.name);
        return `
          <article class="project-card" style="--project-color: ${project.color}">
            <div class="project-detail-title">
              <span class="project-badge">
                <span class="project-dot"></span>
                ${project.name}
              </span>
              <div class="item-title-row">
                <h3>${project.name}</h3>
                <button class="delete-button" data-delete-project="${project.name}" type="button" aria-label="Supprimer le projet ${project.name}">×</button>
              </div>
              <div class="project-meta">
                <span>${project.owner}</span>
                <span>Échéance ${project.due}</span>
              </div>
            </div>
            <div class="progress-track" aria-label="Progression ${stats.progress}%">
              <div class="progress-fill" style="width: ${stats.progress}%; background: ${project.color}"></div>
            </div>
            <div class="project-rollup">
              <span>${stats.tasks} tâches</span>
              <span>${stats.doneSubtasks}/${stats.subtasks} sous-tâches faites</span>
            </div>
            <p>${project.health}</p>
            ${renderOverviewProjectTasks(project.name)}
          </article>
        `;
      }
    )
    .join("");
}

function renderOverviewProjectTasks(projectName) {
  const projectTasks = tasks.filter((task) => task.project === projectName);

  if (!projectTasks.length) {
    return `<div class="empty-state">Aucune tâche dans ce projet.</div>`;
  }

  return `
    <div class="overview-project-tasks">
      ${projectTasks.map(renderOverviewProjectTask).join("")}
    </div>
  `;
}

function renderOverviewProjectTask(task) {
  const progress = getSubtaskProgress(task);

  return `
    <article class="overview-project-task">
      <div class="overview-task-heading">
        <div class="project-task-copy">
          <div class="item-title-row compact">
            <h4>${task.title}</h4>
            <button class="delete-button small" data-delete-task="${task.id}" type="button" aria-label="Supprimer la tâche ${task.title}">×</button>
          </div>
          <span>${task.status} · ${task.owner} · ${progress.done}/${progress.total} sous-tâches</span>
        </div>
        <span class="pill ${task.priority}">${priorityLabels[task.priority]}</span>
      </div>
      ${renderDependencies(task)}
      ${renderSubtasks(task)}
    </article>
  `;
}

function renderProjectDetails() {
  const query = searchInput.value.trim().toLowerCase();

  projectDetailList.innerHTML = projects
    .map((project) => {
      const projectTasks = tasks.filter((task) => {
        const subtasks = (task.subtasks || []).map((subtask) => subtask.title).join(" ");
        const searchable = `${project.name} ${task.title} ${task.owner} ${task.summary} ${subtasks}`.toLowerCase();
        return task.project === project.name && searchable.includes(query);
      });
      const stats = getProjectStats(project.name);

      return `
        <article class="project-detail-card" style="--project-color: ${project.color}">
          <header class="project-detail-header">
            <div class="project-detail-title">
              <span class="project-badge">
                <span class="project-dot"></span>
                ${project.status}
              </span>
              <div class="item-title-row">
                <h3>${project.name}</h3>
                <button class="delete-button" data-delete-project="${project.name}" type="button" aria-label="Supprimer le projet ${project.name}">×</button>
              </div>
              <div class="project-meta">
                <span>Responsable: ${project.owner}</span>
                <span>Echeance: ${project.due}</span>
              </div>
            </div>
            <div class="project-detail-stats">
              <span><strong>${stats.tasks}</strong> tâches</span>
              <span><strong>${stats.doneSubtasks}/${stats.subtasks}</strong> sous-tâches</span>
              <span><strong>${stats.progress}%</strong> complété</span>
            </div>
          </header>
          <p class="project-health">${project.health}</p>
          <div class="progress-track" aria-label="Progression ${stats.progress}%">
            <div class="progress-fill" style="width: ${stats.progress}%; background: ${project.color}"></div>
          </div>
          <div class="project-task-section-title">
            <span>Tâches du projet</span>
            <small>${projectTasks.length} affichées</small>
          </div>
          <div class="project-task-list">
            ${
              projectTasks.length
                ? projectTasks.map(renderProjectTask).join("")
                : `<div class="empty-state">Aucune tâche de ce projet ne correspond à la recherche.</div>`
            }
          </div>
        </article>
      `;
    })
    .join("");
}

function renderProjectTask(task) {
  const progress = getSubtaskProgress(task);

  return `
    <article class="project-task-row">
      <div class="project-task-main">
        <div class="project-task-copy">
          <div class="item-title-row compact">
            <h4>${task.title}</h4>
            <button class="delete-button small" data-delete-task="${task.id}" type="button" aria-label="Supprimer la tâche ${task.title}">×</button>
          </div>
          <p>${task.summary}</p>
        </div>
        <div class="project-task-meta">
          <span class="pill ${task.priority}">${priorityLabels[task.priority]}</span>
          <span>${task.status}</span>
          <span>${task.owner}</span>
          <span>${formatDate(task.start)} - ${formatDate(task.due)}</span>
          <span>${progress.done}/${progress.total} sous-tâches</span>
        </div>
      </div>
      ${renderDependencies(task)}
      ${renderSubtasks(task)}
    </article>
  `;
}

function renderPriorities(filteredTasks) {
  const priorities = filteredTasks
    .filter((task) => task.priority === "high" || task.status === "Bloquée")
    .slice(0, 4);

  priorityList.innerHTML = priorities.length
    ? priorities
        .map(
          (task) => `
            <article class="priority-item">
              <span class="priority-dot"></span>
              <div>
                <h3>${task.title}</h3>
                <p>${task.project} · ${task.owner} · ${formatDate(task.due)}</p>
              </div>
            </article>
          `
        )
        .join("")
    : `<div class="empty-state">Aucune priorité ne correspond à la recherche.</div>`;
}

function getProjectStats(projectName) {
  const projectTasks = tasks.filter((task) => task.project === projectName);
  const subtasks = projectTasks.flatMap((task) => task.subtasks || []);
  const doneSubtasks = subtasks.filter((subtask) => subtask.done).length;
  const progress = subtasks.length ? Math.round((doneSubtasks / subtasks.length) * 100) : 0;

  return {
    tasks: projectTasks.length,
    subtasks: subtasks.length,
    doneSubtasks,
    progress,
  };
}

function getSubtaskProgress(task) {
  const subtasks = task.subtasks || [];
  const done = subtasks.filter((subtask) => subtask.done).length;
  return {
    done,
    total: subtasks.length,
  };
}

function countVisibleProjects(visibleTasks) {
  return new Set(visibleTasks.map((task) => task.project)).size;
}

function countSubtasks(visibleTasks) {
  return visibleTasks.reduce((total, task) => total + (task.subtasks?.length || 0), 0);
}

function countDependencies(visibleTasks) {
  const visibleTaskIds = new Set(visibleTasks.map((task) => task.id));
  return visibleTasks.reduce(
    (total, task) =>
      total +
      (task.dependsOn || []).filter((dependencyId) => visibleTaskIds.has(dependencyId)).length +
      (task.subtasks || []).reduce((subtaskTotal, subtask) => subtaskTotal + (subtask.dependsOn || []).length, 0),
    0
  );
}

function renderTasks() {
  const query = searchInput.value.trim().toLowerCase();
  const filteredTasks = tasks.filter((task) => {
    const matchesFilter = activeFilter === "Toutes" || task.status === activeFilter;
    const subtasks = (task.subtasks || []).map((subtask) => subtask.title).join(" ");
    const searchable = `${task.title} ${task.project} ${task.owner} ${task.summary} ${subtasks}`.toLowerCase();
    return matchesFilter && searchable.includes(query);
  });

  taskBoard.innerHTML = statusColumns
    .map((column) => {
      const columnTasks = filteredTasks.filter((task) => task.status === column.name);
      const totalTasks = tasks.filter((task) => task.status === column.name).length;
      const isOverLimit = totalTasks > column.limit;
      return `
        <section class="task-column" data-status="${column.name}" aria-label="${column.name}">
          <div class="column-title">
            <div>
              <span>${column.name}</span>
              <small>${column.description}</small>
            </div>
            <span class="pill ${isOverLimit ? "high" : ""}">${totalTasks}/${column.limit}</span>
          </div>
          <div class="kanban-dropzone" data-status="${column.name}">
          ${
            columnTasks.length
              ? columnTasks.map(renderTaskCard).join("")
              : `<div class="empty-state">Rien ici pour le moment.</div>`
          }
          </div>
        </section>
      `;
    })
    .join("");

  updateOverviewMetrics();
  renderPeople();
  renderPriorities(filteredTasks);
  renderProjectDetails();
  renderGantt();
  bindKanbanInteractions();
  bindSubtaskInteractions();
  bindDependencyInteractions();
  bindDeleteInteractions();
}

function updateOverviewMetrics() {
  openTaskCount.textContent = tasks.length;
  projectCount.textContent = projects.length;
}

function renderTaskCard(task) {
  const progress = getSubtaskProgress(task);
  const project = getProjectByName(task.project);
  return `
    <article class="task-card" draggable="true" data-task-id="${task.id}" style="--project-color: ${project.color}">
      <div>
        <span class="project-badge">
          <span class="project-dot"></span>
          ${task.project}
        </span>
        <div class="item-title-row compact">
          <h3>${task.title}</h3>
          <button class="delete-button small" data-delete-task="${task.id}" type="button" aria-label="Supprimer la tâche ${task.title}">×</button>
        </div>
        <p>${task.summary}</p>
      </div>
      ${renderDependencies(task)}
      ${renderSubtasks(task)}
      <div class="task-meta">
        <span>${progress.done}/${progress.total} sous-tâches</span>
        <span>${task.owner}</span>
        <span>${formatDate(task.due)}</span>
      </div>
      <div class="card-footer">
        <span class="pill ${task.priority}">${priorityLabels[task.priority]}</span>
        <span class="drag-hint">Glisser</span>
      </div>
    </article>
  `;
}

function renderDependencies(task) {
  const dependencies = (task.dependsOn || [])
    .map((dependencyId) => tasks.find((item) => item.id === dependencyId))
    .filter(Boolean);
  const availableTasks = getAvailableDependencyTasks(task);

  return `
    <div class="dependency-editor" aria-label="Dépendances de ${task.title}">
      <div class="dependency-heading">
        <span>Dépendances</span>
        <strong>${dependencies.length}</strong>
      </div>
      <div class="dependency-list">
        ${
          dependencies.length
            ? dependencies
                .map(
                  (dependency) => `
                    <span class="dependency-chip">
                      ${dependency.title}
                      <button class="delete-button mini" data-remove-dependency="${dependency.id}" data-task-id="${task.id}" type="button" aria-label="Retirer la dépendance ${dependency.title}">×</button>
                    </span>
                  `
                )
                .join("")
            : `<span class="dependency-empty">Aucune dépendance</span>`
        }
      </div>
      <form class="dependency-form task-dependency-form" data-task-id="${task.id}">
        <select name="dependencyId" aria-label="Ajouter une dépendance à ${task.title}" ${availableTasks.length ? "" : "disabled"}>
          <option value="">Choisir une tâche</option>
          ${availableTasks.map((dependency) => `<option value="${dependency.id}">${dependency.title}</option>`).join("")}
        </select>
        <button type="button" data-add-dependency ${availableTasks.length ? "" : "disabled"}>Ajouter</button>
      </form>
    </div>
  `;
}

function getAvailableDependencyTasks(task) {
  const existingDependencies = new Set(task.dependsOn || []);
  return tasks.filter((candidate) => {
    if (candidate.id === task.id || existingDependencies.has(candidate.id)) {
      return false;
    }

    return !wouldCreateDependencyCycle(task.id, candidate.id);
  });
}

function ensureSubtaskIds(task) {
  (task.subtasks || []).forEach((subtask, index) => {
    subtask.id = subtask.id || `${task.id}-subtask-${index}-${Date.now()}`;
  });
}

function getAvailableSubtaskDependencies(task, subtask) {
  ensureSubtaskIds(task);
  const existingDependencies = new Set(subtask.dependsOn || []);

  return (task.subtasks || []).filter((candidate) => {
    if (candidate.id === subtask.id || existingDependencies.has(candidate.id)) {
      return false;
    }

    return !wouldCreateSubtaskDependencyCycle(task, subtask.id, candidate.id);
  });
}

function wouldCreateSubtaskDependencyCycle(task, subtaskId, dependencyId) {
  ensureSubtaskIds(task);
  const visited = new Set();
  const stack = [dependencyId];

  while (stack.length) {
    const currentId = stack.pop();

    if (currentId === subtaskId) {
      return true;
    }

    if (visited.has(currentId)) {
      continue;
    }

    visited.add(currentId);
    const currentSubtask = (task.subtasks || []).find((subtask) => subtask.id === currentId);
    stack.push(...(currentSubtask?.dependsOn || []));
  }

  return false;
}

function wouldCreateDependencyCycle(taskId, dependencyId) {
  const visited = new Set();
  const stack = [dependencyId];

  while (stack.length) {
    const currentId = stack.pop();

    if (currentId === taskId) {
      return true;
    }

    if (visited.has(currentId)) {
      continue;
    }

    visited.add(currentId);
    const currentTask = tasks.find((task) => task.id === currentId);
    stack.push(...(currentTask?.dependsOn || []));
  }

  return false;
}

function getProjectByName(projectName) {
  return projects.find((project) => project.name === projectName) || {
    name: projectName,
    color: "#697477",
  };
}

function renderSubtasks(task) {
  const subtasks = task.subtasks || [];
  ensureSubtaskIds(task);

  return `
    <div class="subtask-list" aria-label="Sous-tâches">
      ${
        subtasks.length
          ? subtasks
              .map(
                (subtask, index) => `
                  <label class="subtask-item">
                    <input type="checkbox" ${subtask.done ? "checked" : ""} data-task-id="${task.id}" data-subtask-index="${index}" />
                    <span>${subtask.title}</span>
                    <button class="delete-button mini" data-delete-task="${task.id}" data-delete-subtask-index="${index}" type="button" aria-label="Supprimer la sous-tâche ${subtask.title}">×</button>
                  </label>
                  ${renderSubtaskDependencies(task, subtask)}
                `
              )
              .join("")
          : `<span class="subtask-empty">Aucune sous-tâche</span>`
      }
      ${renderSubtaskForm(task)}
    </div>
  `;
}

function renderSubtaskDependencies(task, subtask) {
  const dependencies = (subtask.dependsOn || [])
    .map((dependencyId) => (task.subtasks || []).find((item) => item.id === dependencyId))
    .filter(Boolean);
  const availableSubtasks = getAvailableSubtaskDependencies(task, subtask);

  return `
    <div class="dependency-editor subtask-dependency-editor" aria-label="Dépendances de la sous-tâche ${subtask.title}">
      <div class="dependency-heading">
        <span>Dépendances de sous-tâche</span>
        <strong>${dependencies.length}</strong>
      </div>
      <div class="dependency-list">
        ${
          dependencies.length
            ? dependencies
                .map(
                  (dependency) => `
                    <span class="dependency-chip subtask-dependency-chip">
                      ${dependency.title}
                      <button class="delete-button mini" data-remove-subtask-dependency="${dependency.id}" data-task-id="${task.id}" data-subtask-id="${subtask.id}" type="button" aria-label="Retirer la dépendance ${dependency.title}">×</button>
                    </span>
                  `
                )
                .join("")
            : `<span class="dependency-empty">Aucune dépendance</span>`
        }
      </div>
      <form class="dependency-form subtask-dependency-form" data-task-id="${task.id}" data-subtask-id="${subtask.id}">
        <select name="subtaskDependencyId" aria-label="Ajouter une dépendance à ${subtask.title}" ${availableSubtasks.length ? "" : "disabled"}>
          <option value="">Choisir une sous-tâche</option>
          ${availableSubtasks.map((dependency) => `<option value="${dependency.id}">${dependency.title}</option>`).join("")}
        </select>
        <button type="button" data-add-subtask-dependency ${availableSubtasks.length ? "" : "disabled"}>Ajouter</button>
      </form>
    </div>
  `;
}

function renderSubtaskForm(task) {
  return `
    <form class="inline-subtask-form" data-task-id="${task.id}">
      <input type="text" name="subtaskTitle" placeholder="Ajouter une sous-tâche" aria-label="Ajouter une sous-tâche" />
      <button type="submit" aria-label="Ajouter">+</button>
    </form>
  `;
}

function bindKanbanInteractions() {
  document.querySelectorAll(".task-card").forEach((card) => {
    card.addEventListener("dragstart", (event) => {
      draggedTaskId = card.dataset.taskId;
      card.classList.add("dragging");
      event.dataTransfer.effectAllowed = "move";
      event.dataTransfer.setData("text/plain", draggedTaskId);
    });

    card.addEventListener("dragend", () => {
      draggedTaskId = null;
      document.querySelectorAll(".task-card").forEach((item) => item.classList.remove("dragging"));
      document.querySelectorAll(".task-column").forEach((column) => column.classList.remove("drag-over"));
    });
  });

  document.querySelectorAll(".kanban-dropzone").forEach((zone) => {
    zone.addEventListener("dragover", (event) => {
      event.preventDefault();
      zone.closest(".task-column").classList.add("drag-over");
    });

    zone.addEventListener("dragleave", () => {
      zone.closest(".task-column").classList.remove("drag-over");
    });

    zone.addEventListener("drop", (event) => {
      event.preventDefault();
      const taskId = event.dataTransfer.getData("text/plain") || draggedTaskId;
      const task = tasks.find((item) => item.id === taskId);
      if (task) {
        task.status = zone.dataset.status;
        activeFilter = "Toutes";
        document.querySelectorAll(".segment").forEach((item) => {
          item.classList.toggle("active", item.dataset.filter === "Toutes");
        });
        renderTasks();
      }
    });
  });
}

function bindSubtaskInteractions() {
  document.querySelectorAll(".subtask-item input").forEach((checkbox) => {
    checkbox.addEventListener("pointerdown", (event) => {
      event.stopPropagation();
    });

    checkbox.addEventListener("change", () => {
      const task = tasks.find((item) => item.id === checkbox.dataset.taskId);
      const subtask = task?.subtasks?.[Number(checkbox.dataset.subtaskIndex)];

      if (subtask) {
        subtask.done = checkbox.checked;
        renderProjects();
        renderTasks();
      }
    });
  });

  document.querySelectorAll(".inline-subtask-form, .gantt-subtask-form").forEach((form) => {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      addSubtask(form.dataset.taskId, form.elements.subtaskTitle.value);
      form.reset();
    });
  });
}

function bindDependencyInteractions() {
  document.querySelectorAll(".dependency-editor").forEach((editor) => {
    editor.addEventListener("pointerdown", (event) => {
      event.stopPropagation();
    });
  });

  document.querySelectorAll(".task-dependency-form").forEach((form) => {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      submitDependencyForm(form);
    });

    form.querySelector("[data-add-dependency]")?.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      submitDependencyForm(form);
    });
  });

  document.querySelectorAll("[data-remove-dependency]").forEach((button) => {
    button.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      removeDependency(button.dataset.taskId, button.dataset.removeDependency);
    });
  });

  document.querySelectorAll(".subtask-dependency-form").forEach((form) => {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      submitSubtaskDependencyForm(form);
    });

    form.querySelector("[data-add-subtask-dependency]")?.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      submitSubtaskDependencyForm(form);
    });
  });

  document.querySelectorAll("[data-remove-subtask-dependency]").forEach((button) => {
    button.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      removeSubtaskDependency(button.dataset.taskId, button.dataset.subtaskId, button.dataset.removeSubtaskDependency);
    });
  });
}

function submitDependencyForm(form) {
  const select = form.querySelector('select[name="dependencyId"]');
  const added = addDependency(form.dataset.taskId, select?.value || "");

  if (added && select) {
    select.value = "";
  }
}

function addDependency(taskId, dependencyId) {
  const task = tasks.find((item) => item.id === taskId);

  if (!task || !dependencyId || taskId === dependencyId || wouldCreateDependencyCycle(taskId, dependencyId)) {
    return false;
  }

  task.dependsOn = Array.from(new Set([...(task.dependsOn || []), dependencyId]));
  renderProjects();
  renderTasks();
  return true;
}

function removeDependency(taskId, dependencyId) {
  const task = tasks.find((item) => item.id === taskId);

  if (!task) {
    return;
  }

  task.dependsOn = (task.dependsOn || []).filter((id) => id !== dependencyId);
  renderProjects();
  renderTasks();
}

function submitSubtaskDependencyForm(form) {
  const select = form.querySelector('select[name="subtaskDependencyId"]');
  const added = addSubtaskDependency(form.dataset.taskId, form.dataset.subtaskId, select?.value || "");

  if (added && select) {
    select.value = "";
  }
}

function addSubtaskDependency(taskId, subtaskId, dependencyId) {
  const task = tasks.find((item) => item.id === taskId);
  const subtask = task?.subtasks?.find((item) => item.id === subtaskId);

  if (
    !task ||
    !subtask ||
    !dependencyId ||
    subtaskId === dependencyId ||
    wouldCreateSubtaskDependencyCycle(task, subtaskId, dependencyId)
  ) {
    return false;
  }

  subtask.dependsOn = Array.from(new Set([...(subtask.dependsOn || []), dependencyId]));
  renderProjects();
  renderTasks();
  return true;
}

function removeSubtaskDependency(taskId, subtaskId, dependencyId) {
  const task = tasks.find((item) => item.id === taskId);
  const subtask = task?.subtasks?.find((item) => item.id === subtaskId);

  if (!subtask) {
    return;
  }

  subtask.dependsOn = (subtask.dependsOn || []).filter((id) => id !== dependencyId);
  renderProjects();
  renderTasks();
}

function addSubtask(taskId, title) {
  const task = tasks.find((item) => item.id === taskId);
  const cleanTitle = title.trim();

  if (!task || !cleanTitle) {
    return;
  }

  task.subtasks = [...(task.subtasks || []), { id: `${task.id}-subtask-${Date.now()}`, title: cleanTitle, done: false }];
  renderProjects();
  renderTasks();
}

function bindDeleteInteractions() {
  document.querySelectorAll(".delete-button").forEach((button) => {
    button.addEventListener("pointerdown", (event) => {
      event.stopPropagation();
    });
  });

  document.querySelectorAll("[data-delete-project]").forEach((button) => {
    button.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      deleteProject(button.dataset.deleteProject);
    });
  });

  document.querySelectorAll("[data-delete-subtask-index]").forEach((button) => {
    button.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      deleteSubtask(button.dataset.deleteTask, Number(button.dataset.deleteSubtaskIndex));
    });
  });

  document.querySelectorAll("[data-delete-task]:not([data-delete-subtask-index])").forEach((button) => {
    button.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      deleteTask(button.dataset.deleteTask);
    });
  });
}

function deleteProject(projectName) {
  const projectIndex = projects.findIndex((project) => project.name === projectName);

  if (projectIndex === -1) {
    return;
  }

  projects.splice(projectIndex, 1);
  tasks = tasks.filter((task) => task.project !== projectName);
  renderProjectOptions();
  renderProjects();
  renderTasks();
}

function deleteTask(taskId) {
  tasks = tasks
    .filter((task) => task.id !== taskId)
    .map((task) => ({
      ...task,
      dependsOn: (task.dependsOn || []).filter((dependencyId) => dependencyId !== taskId),
    }));
  renderProjects();
  renderTasks();
}

function deleteSubtask(taskId, subtaskIndex) {
  const task = tasks.find((item) => item.id === taskId);

  if (!task?.subtasks) {
    return;
  }

  const deletedSubtaskId = task.subtasks[subtaskIndex]?.id;
  task.subtasks.splice(subtaskIndex, 1);
  task.subtasks.forEach((subtask) => {
    subtask.dependsOn = (subtask.dependsOn || []).filter((dependencyId) => dependencyId !== deletedSubtaskId);
  });
  renderProjects();
  renderTasks();
}

function renderProjectOptions() {
  taskForm.elements.project.innerHTML = projects
    .map((project) => `<option value="${project.name}">${project.name}</option>`)
    .join("");
}

function renderGantt() {
  const query = searchInput.value.trim().toLowerCase();
  const activeProjects = projects.filter((project) => project.status === "En cours");
  const activeProjectNames = new Set(activeProjects.map((project) => project.name));
  const visibleTasks = tasks.filter((task) => {
    const subtasks = (task.subtasks || []).map((subtask) => subtask.title).join(" ");
    const searchable = `${task.title} ${task.project} ${task.owner} ${task.summary} ${subtasks}`.toLowerCase();
    return activeProjectNames.has(task.project) && searchable.includes(query);
  });

  const timelineStart = parseLocalDate(ganttTimelineStart);
  const days = Array.from({ length: ganttTimelineDays }, (_, index) => addDays(timelineStart, index));
  const todayIndex = days.findIndex((day) => toDateKey(day) === ganttTimelineStart);

  ganttSummary.innerHTML = `
    <span class="pill">${activeProjects.length} projets en cours</span>
    <span class="pill">${visibleTasks.length} tâches</span>
    <span class="pill">${countSubtasks(visibleTasks)} sous-tâches</span>
    <span class="pill">${countDependencies(visibleTasks)} dépendances</span>
    <span class="pill">${formatDate(toDateKey(days[0]))} - ${formatDate(toDateKey(days[days.length - 1]))}</span>
  `;

  ganttGrid.innerHTML = `
    <svg class="dependency-layer" id="dependencyLayer" aria-hidden="true">
      <defs>
        <marker id="dependencyArrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
          <path d="M0,0 L8,4 L0,8 Z"></path>
        </marker>
      </defs>
    </svg>
    <div class="gantt-header gantt-label-cell">Projet / tâche</div>
    ${days.map((day) => `<div class="gantt-header">${formatTimelineDay(day)}</div>`).join("")}
    ${
      visibleTasks.length
        ? renderGanttProjectGroups(activeProjects, visibleTasks, days, todayIndex)
        : `<div class="empty-state gantt-empty">Aucune tâche de projet en cours ne correspond à la recherche.</div>`
    }
  `;
  bindGanttResize();
  requestAnimationFrame(drawDependencyArrows);
}

function renderGanttProjectGroups(ganttProjects, visibleTasks, days, todayIndex) {
  return ganttProjects
    .map((project) => {
      const projectTasks = visibleTasks.filter((task) => task.project === project.name);

      if (!projectTasks.length) {
        return "";
      }

      const stats = getProjectStats(project.name);
      return `
        <div class="gantt-project-row-label">
          <strong>${project.name}</strong>
          <span>${stats.tasks} tâches · ${stats.doneSubtasks}/${stats.subtasks} sous-tâches</span>
        </div>
        <div class="gantt-project-row-track" style="grid-column: 2 / span ${days.length}">
          ${days.map((_, index) => `<span class="gantt-day-cell ${index === todayIndex ? "today" : ""}"></span>`).join("")}
        </div>
        ${projectTasks.map((task) => renderGanttTaskWithSubtasks(task, days, todayIndex)).join("")}
      `;
    })
    .join("");
}

function renderGanttTaskWithSubtasks(task, days, todayIndex) {
  return `
    ${renderGanttRow(task, days, todayIndex)}
    ${(task.subtasks || []).map((subtask, index) => renderGanttSubtaskRow(task, subtask, index, days, todayIndex)).join("")}
  `;
}

function renderGanttRow(task, days, todayIndex) {
  const startIndex = clamp(dayDiff(days[0], parseLocalDate(task.start || task.due)), 0, days.length - 1);
  const endIndex = clamp(dayDiff(days[0], parseLocalDate(task.due || task.start)), startIndex, days.length - 1);
  const span = endIndex - startIndex + 1;
  const progress = getSubtaskProgress(task);

  return `
    <div class="gantt-task-label">
      <span class="gantt-project-name">${task.project}</span>
      <div class="item-title-row compact">
        <strong>${task.title}</strong>
        <button class="delete-button small" data-delete-task="${task.id}" type="button" aria-label="Supprimer la tâche ${task.title}">×</button>
      </div>
      <span>${task.owner} · ${progress.done}/${progress.total} sous-tâches</span>
      ${renderDependencies(task)}
      <form class="gantt-subtask-form" data-task-id="${task.id}">
        <input type="text" name="subtaskTitle" placeholder="Ajouter une sous-tâche" aria-label="Ajouter une sous-tâche à ${task.title}" />
        <button type="submit" aria-label="Ajouter">+</button>
      </form>
    </div>
    <div class="gantt-row-track" data-task-id="${task.id}" style="grid-column: 2 / span ${days.length}">
      ${days.map((_, index) => `<span class="gantt-day-cell ${index === todayIndex ? "today" : ""}"></span>`).join("")}
      <div
        class="gantt-bar ${task.priority}"
        data-task-id="${task.id}"
        data-item-type="task"
        data-start-index="${startIndex}"
        data-end-index="${endIndex}"
        style="grid-column: ${startIndex + 1} / span ${span}"
      >
        <button class="gantt-handle start" data-edge="start" type="button" aria-label="Modifier le début de ${task.title}"></button>
        <span>${task.status} · ${formatDate(task.start)} - ${formatDate(task.due)}</span>
        <button class="gantt-handle end" data-edge="end" type="button" aria-label="Modifier l'échéance de ${task.title}"></button>
      </div>
    </div>
  `;
}

function renderGanttSubtaskRow(task, subtask, index, days, todayIndex) {
  ensureSubtaskIds(task);
  const subtaskStart = subtask.start || task.start || task.due;
  const subtaskDue = subtask.due || task.due || task.start;
  const startIndex = clamp(dayDiff(days[0], parseLocalDate(subtaskStart)), 0, days.length - 1);
  const endIndex = clamp(dayDiff(days[0], parseLocalDate(subtaskDue)), startIndex, days.length - 1);
  const span = endIndex - startIndex + 1;
  const subtaskId = subtask.id;

  return `
    <div class="gantt-subtask-label">
      <span>Sous-tâche</span>
      <div class="item-title-row compact">
        <strong>${subtask.title}</strong>
        <button class="delete-button mini" data-delete-task="${task.id}" data-delete-subtask-index="${index}" type="button" aria-label="Supprimer la sous-tâche ${subtask.title}">×</button>
      </div>
      <small>${subtask.done ? "Complétée" : "À faire"} · ${formatDate(subtaskStart)} - ${formatDate(subtaskDue)}</small>
      ${renderSubtaskDependencies(task, subtask)}
    </div>
    <div class="gantt-row-track subtask-track" data-task-id="${subtaskId}" style="grid-column: 2 / span ${days.length}">
      ${days.map((_, dayIndex) => `<span class="gantt-day-cell ${dayIndex === todayIndex ? "today" : ""}"></span>`).join("")}
      <div
        class="gantt-bar subtask"
        data-task-id="${subtaskId}"
        data-item-type="subtask"
        data-parent-task-id="${task.id}"
        data-subtask-index="${index}"
        data-start-index="${startIndex}"
        data-end-index="${endIndex}"
        style="grid-column: ${startIndex + 1} / span ${span}"
      >
        <button class="gantt-handle start" data-edge="start" type="button" aria-label="Modifier le début de ${subtask.title}"></button>
        <span>${subtask.done ? "Fait" : "À faire"} · ${subtask.title}</span>
        <button class="gantt-handle end" data-edge="end" type="button" aria-label="Modifier l'échéance de ${subtask.title}"></button>
      </div>
    </div>
  `;
}

function drawDependencyArrows() {
  const layer = document.querySelector("#dependencyLayer");

  if (!layer) {
    return;
  }

  const gridWidth = ganttGrid.scrollWidth;
  const gridHeight = ganttGrid.scrollHeight;
  layer.setAttribute("viewBox", `0 0 ${gridWidth} ${gridHeight}`);
  layer.setAttribute("width", gridWidth);
  layer.setAttribute("height", gridHeight);
  layer.querySelectorAll(".dependency-path").forEach((path) => path.remove());

  tasks.forEach((task) => {
    (task.dependsOn || []).forEach((dependencyId) => {
      const fromBar = ganttGrid.querySelector(`.gantt-bar[data-task-id="${dependencyId}"]`);
      const toBar = ganttGrid.querySelector(`.gantt-bar[data-task-id="${task.id}"]`);

      drawDependencyPath(layer, fromBar, toBar);
    });

    (task.subtasks || []).forEach((subtask) => {
      (subtask.dependsOn || []).forEach((dependencyId) => {
        const fromBar = ganttGrid.querySelector(`.gantt-bar[data-task-id="${dependencyId}"]`);
        const toBar = ganttGrid.querySelector(`.gantt-bar[data-task-id="${subtask.id}"]`);

        drawDependencyPath(layer, fromBar, toBar);
      });
    });
  });
}

function drawDependencyPath(layer, fromBar, toBar) {
  if (!fromBar || !toBar) {
    return;
  }

  const fromTrack = fromBar.closest(".gantt-row-track");
  const toTrack = toBar.closest(".gantt-row-track");
  const x1 = fromTrack.offsetLeft + fromBar.offsetLeft + fromBar.offsetWidth;
  const y1 = fromTrack.offsetTop + fromBar.offsetTop + fromBar.offsetHeight / 2;
  const x2 = toTrack.offsetLeft + toBar.offsetLeft;
  const y2 = toTrack.offsetTop + toBar.offsetTop + toBar.offsetHeight / 2;
  const bend = Math.max(24, Math.abs(x2 - x1) / 2);
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");

  path.setAttribute("class", "dependency-path");
  path.setAttribute("d", `M ${x1} ${y1} C ${x1 + bend} ${y1}, ${x2 - bend} ${y2}, ${x2 - 8} ${y2}`);
  layer.appendChild(path);
}

function renderGanttSubtasks(task) {
  const subtasks = task.subtasks || [];

  if (!subtasks.length) {
    return "";
  }

  return `
    <div class="gantt-subtasks">
      ${subtasks
        .map(
          (subtask) => `
            <span class="${subtask.done ? "done" : ""}">${subtask.title}</span>
          `
        )
        .join("")}
    </div>
  `;
}

function bindGanttResize() {
  document.querySelectorAll(".gantt-bar").forEach((bar) => {
    bar.addEventListener("pointerdown", (event) => {
      if (event.target.closest("button")) {
        return;
      }

      startGanttDateDrag(event, bar, "move");
    });
  });

  document.querySelectorAll(".gantt-handle").forEach((handle) => {
    handle.addEventListener("pointerdown", (event) => {
      event.stopPropagation();
      startGanttDateDrag(event, handle.closest(".gantt-bar"), handle.dataset.edge);
    });
  });
}

function startGanttDateDrag(event, bar, mode) {
  const track = bar.closest(".gantt-row-track");
  const item = getGanttItemFromBar(bar);

  if (!item) {
    return;
  }

  event.preventDefault();
  bar.setPointerCapture(event.pointerId);

  const trackRect = track.getBoundingClientRect();
  const dayWidth = trackRect.width / ganttTimelineDays;
  const initialPointerIndex = getTimelineIndex(event.clientX, trackRect, dayWidth);
  const initialStart = Number(bar.dataset.startIndex);
  const initialEnd = Number(bar.dataset.endIndex);
  const duration = initialEnd - initialStart;

  document.body.classList.add("resizing-gantt");
  bar.classList.add("resizing");

  const updatePreview = (clientX) => {
    const index = getTimelineIndex(clientX, trackRect, dayWidth);
    let nextStart = initialStart;
    let nextEnd = initialEnd;

    if (mode === "start") {
      nextStart = clamp(index, 0, initialEnd);
    } else if (mode === "end") {
      nextEnd = clamp(index, initialStart, ganttTimelineDays - 1);
    } else {
      const delta = index - initialPointerIndex;
      nextStart = clamp(initialStart + delta, 0, ganttTimelineDays - 1 - duration);
      nextEnd = nextStart + duration;
    }

    updateGanttBarPreview(bar, item, nextStart, nextEnd);
  };

  const finishDrag = () => {
    const nextStart = Number(bar.dataset.nextStartIndex || initialStart);
    const nextEnd = Number(bar.dataset.nextEndIndex || initialEnd);

    item.start = dateKeyFromIndex(nextStart);
    item.due = dateKeyFromIndex(nextEnd);

    document.body.classList.remove("resizing-gantt");
    bar.classList.remove("resizing");
    window.removeEventListener("pointermove", moveDrag);
    window.removeEventListener("pointerup", finishDrag);
    window.removeEventListener("pointercancel", finishDrag);
    renderTasks();
  };

  const moveDrag = (moveEvent) => {
    updatePreview(moveEvent.clientX);
  };

  window.addEventListener("pointermove", moveDrag);
  window.addEventListener("pointerup", finishDrag);
  window.addEventListener("pointercancel", finishDrag);
}

function getGanttItemFromBar(bar) {
  if (bar.dataset.itemType === "subtask") {
    const task = tasks.find((item) => item.id === bar.dataset.parentTaskId);
    const subtask = task?.subtasks?.[Number(bar.dataset.subtaskIndex)];

    if (!task || !subtask) {
      return null;
    }

    subtask.start = subtask.start || task.start || task.due;
    subtask.due = subtask.due || task.due || task.start;
    return subtask;
  }

  return tasks.find((item) => item.id === bar.dataset.taskId);
}

function getTimelineIndex(clientX, trackRect, dayWidth) {
  return clamp(Math.floor((clientX - trackRect.left) / dayWidth), 0, ganttTimelineDays - 1);
}

function updateGanttBarPreview(bar, item, nextStart, nextEnd) {
  const nextSpan = nextEnd - nextStart + 1;

  bar.dataset.nextStartIndex = String(nextStart);
  bar.dataset.nextEndIndex = String(nextEnd);
  bar.style.gridColumn = `${nextStart + 1} / span ${nextSpan}`;
  bar.querySelector("span").textContent =
    `${item.status || (item.done ? "Fait" : "À faire")} · ${formatDate(dateKeyFromIndex(nextStart))} - ${formatDate(dateKeyFromIndex(nextEnd))}`;
}

function renderPeople() {
  peopleGrid.innerHTML = people
    .map(
      (person) => `
        <article class="person-card">
          <div class="item-title-row">
            <div class="avatar-row">
              <span class="avatar">${person.name.slice(0, 1)}</span>
              <div>
                <h3>${person.name}</h3>
                <div class="person-meta">${person.role}</div>
              </div>
            </div>
            <button class="delete-button small" data-delete-person="${person.name}" type="button" aria-label="Supprimer ${person.name}">×</button>
          </div>
          <p>${getPersonTaskCount(person.name)} tâches actives</p>
        </article>
      `
    )
    .join("") || `<div class="empty-state">Aucune personne dans l'equipe.</div>`;

  bindPeopleDeleteInteractions();
}

function getPersonTaskCount(personName) {
  return tasks.filter((task) => task.owner === personName).length;
}

function renderPeopleOptions() {
  const currentTaskOwner = taskForm.elements.owner.value;
  const currentProjectOwner = projectForm.elements.owner.value;
  const options = people.length
    ? people.map((person) => `<option value="${person.name}">${person.name}</option>`).join("")
    : `<option value="Non assigne">Non assigne</option>`;

  taskForm.elements.owner.innerHTML = options;
  projectForm.elements.owner.innerHTML = options;

  if (people.some((person) => person.name === currentTaskOwner)) {
    taskForm.elements.owner.value = currentTaskOwner;
  }

  if (people.some((person) => person.name === currentProjectOwner)) {
    projectForm.elements.owner.value = currentProjectOwner;
  }
}

function bindPeopleDeleteInteractions() {
  document.querySelectorAll("[data-delete-person]").forEach((button) => {
    button.addEventListener("click", () => {
      deletePerson(button.dataset.deletePerson);
    });
  });
}

function addPerson(name, role, capacity) {
  const cleanName = name.trim();
  const cleanRole = role.trim();

  if (!cleanName || !cleanRole || people.some((person) => person.name.toLowerCase() === cleanName.toLowerCase())) {
    return;
  }

  people.push({
    name: cleanName,
    role: cleanRole,
    tasks: 0,
    capacity: clamp(Number(capacity) || 0, 0, 100),
  });

  renderPeopleOptions();
  renderPeople();
}

function deletePerson(personName) {
  const personIndex = people.findIndex((person) => person.name === personName);

  if (personIndex === -1) {
    return;
  }

  people.splice(personIndex, 1);
  tasks.forEach((task) => {
    if (task.owner === personName) {
      task.owner = "Non assigne";
    }
  });
  projects.forEach((project) => {
    if (project.owner === personName) {
      project.owner = "Non assigne";
    }
  });
  renderPeopleOptions();
  renderProjects();
  renderPeople();
  renderTasks();
}

function formatDate(value) {
  if (!value) {
    return "Sans date";
  }

  const date = new Date(`${value}T12:00:00`);
  return new Intl.DateTimeFormat("fr-CA", {
    day: "numeric",
    month: "short",
  }).format(date);
}

function formatTimelineDay(date) {
  return new Intl.DateTimeFormat("fr-CA", {
    day: "numeric",
    month: "short",
  }).format(date);
}

function parseLocalDate(value) {
  return new Date(`${value}T12:00:00`);
}

function addDays(date, days) {
  const nextDate = new Date(date);
  nextDate.setDate(nextDate.getDate() + days);
  return nextDate;
}

function dayDiff(start, end) {
  const millisecondsPerDay = 24 * 60 * 60 * 1000;
  return Math.round((end - start) / millisecondsPerDay);
}

function toDateKey(date) {
  return date.toISOString().slice(0, 10);
}

function dateKeyFromIndex(index) {
  return toDateKey(addDays(parseLocalDate(ganttTimelineStart), index));
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function showRandomCat() {
  if (!catImage) {
    return;
  }

  catImage.src = `https://cataas.com/cat?width=1100&height=700&${Date.now()}`;
}

document.querySelectorAll(".nav-item").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".nav-item").forEach((item) => item.classList.remove("active"));
    document.querySelectorAll(".view").forEach((view) => view.classList.remove("active"));
    button.classList.add("active");
    document.querySelector(`#${button.dataset.view}`).classList.add("active");
  });
});

document.querySelectorAll(".segment").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".segment").forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    activeFilter = button.dataset.filter;
    renderTasks();
  });
});

searchInput.addEventListener("input", renderTasks);

window.addEventListener("resize", () => {
  requestAnimationFrame(drawDependencyArrows);
});

document.querySelector("#openTaskForm").addEventListener("click", () => {
  renderProjectOptions();
  renderPeopleOptions();
  taskModal.classList.add("open");
  taskModal.setAttribute("aria-hidden", "false");
  taskForm.elements.title.focus();
});

document.querySelector("#openProjectForm").addEventListener("click", () => {
  renderPeopleOptions();
  projectModal.classList.add("open");
  projectModal.setAttribute("aria-hidden", "false");
  projectForm.elements.name.focus();
});

newCatButton?.addEventListener("click", showRandomCat);

document.querySelectorAll("[data-close-modal]").forEach((element) => {
  element.addEventListener("click", () => {
    closeTaskModal();
  });
});

document.querySelectorAll("[data-close-project-modal]").forEach((element) => {
  element.addEventListener("click", () => {
    closeProjectModal();
  });
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && taskModal.classList.contains("open")) {
    closeTaskModal();
  }
  if (event.key === "Escape" && projectModal.classList.contains("open")) {
    closeProjectModal();
  }
});

taskForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const formData = new FormData(taskForm);
  const subtasks = String(formData.get("subtasks") || "")
    .split("\n")
    .map((title) => title.trim())
    .filter(Boolean)
    .map((title) => ({ title, done: false }));

  tasks = [
    {
      id: `task-${Date.now()}`,
      title: formData.get("title"),
      project: formData.get("project"),
      owner: formData.get("owner"),
      start: "2026-05-29",
      due: formData.get("due"),
      status: "À faire",
      priority: "medium",
      summary: "Nouvelle tâche ajoutée depuis le formulaire.",
      subtasks,
    },
    ...tasks,
  ];
  taskForm.reset();
  closeTaskModal();
  renderProjects();
  renderTasks();
});

projectForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const formData = new FormData(projectForm);
  const name = String(formData.get("name") || "").trim();

  if (!name || projects.some((project) => project.name.toLowerCase() === name.toLowerCase())) {
    return;
  }

  projects.push({
    name,
    color: formData.get("color"),
    status: formData.get("status"),
    owner: formData.get("owner"),
    due: formatProjectDue(formData.get("due")),
    progress: 0,
    health: String(formData.get("health") || "Nouveau projet à planifier.").trim() || "Nouveau projet à planifier.",
  });

  projectForm.reset();
  closeProjectModal();
  renderProjectOptions();
  renderProjects();
  renderTasks();
});

peopleForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const formData = new FormData(peopleForm);

  addPerson(String(formData.get("name") || ""), String(formData.get("role") || ""), formData.get("capacity"));
  peopleForm.reset();
  peopleForm.elements.capacity.value = 70;
});

function closeTaskModal() {
  taskModal.classList.remove("open");
  taskModal.setAttribute("aria-hidden", "true");
}

function closeProjectModal() {
  projectModal.classList.remove("open");
  projectModal.setAttribute("aria-hidden", "true");
}

function formatProjectDue(value) {
  return value ? formatDate(value) : "Sans date";
}

renderProjectOptions();
renderPeopleOptions();
renderProjects();
renderPeople();
renderTasks();
showRandomCat();
