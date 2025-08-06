const MODULES_API = "/api/v1/courses?enrollment_state=active"; // Step 1: get courses

async function getModules() {
  // 1. Get courses
  const coursesRes = await fetch(MODULES_API, { credentials: 'include' });
  if (!coursesRes.ok) {
    document.getElementById('modules').innerText = 'Failed to load courses.';
    return;
  }
  const courses = await coursesRes.json();
  const modulesList = [];

  for (const course of courses) {
    // 2. Get modules for each course
    const modulesRes = await fetch(`/api/v1/courses/${course.id}/modules`, { credentials: 'include' });
    if (!modulesRes.ok) continue;
    const modules = await modulesRes.json();

    for (const module of modules) {
      if (!module.completed_at) {
        modulesList.push({
          id: `${course.id}-${module.id}`,
          name: `${course.name}: ${module.name}`
        });
      }
    }
  }
  return modulesList;
}

function loadHiddenModules() {
  return new Promise((resolve) => {
    chrome.storage.local.get(['hiddenModules'], (result) => {
      resolve(result.hiddenModules || []);
    });
  });
}

function saveHiddenModules(hidden) {
  chrome.storage.local.set({ hiddenModules: hidden });
}

function renderModules(modules, hiddenModules) {
  const container = document.getElementById('modules');
  container.innerHTML = '';

  let count = 0;
  modules.forEach(module => {
    if (hiddenModules.includes(module.id)) return;

    const div = document.createElement('div');
    div.className = 'module';

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.addEventListener('change', () => {
      hiddenModules.push(module.id);
      saveHiddenModules(hiddenModules);
      div.remove();
    });

    const label = document.createElement('label');
    label.innerText = module.name;

    div.appendChild(checkbox);
    div.appendChild(label);
    container.appendChild(div);
    count++;
  });

  if (count === 0) {
    container.innerText = 'No incomplete modules!';
  }
}

(async function() {
  const hiddenModules = await loadHiddenModules();
  const modules = await getModules();
  if (!modules) return;
  renderModules(modules, hiddenModules);
})();