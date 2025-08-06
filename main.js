const LS_KEY = "canvas-dvusd-hidden-modules";
const LS_CRED = "canvas-dvusd-credentials";

function saveHiddenModules(hidden) {
  localStorage.setItem(LS_KEY, JSON.stringify(hidden));
}
function loadHiddenModules() {
  try {
    return JSON.parse(localStorage.getItem(LS_KEY)) || [];
  } catch {
    return [];
  }
}
function saveCreds(domain, token) {
  localStorage.setItem(LS_CRED, JSON.stringify({domain, token}));
}
function loadCreds() {
  try {
    return JSON.parse(localStorage.getItem(LS_CRED)) || {};
  } catch {
    return {};
  }
}

function showSetup(show) {
  document.getElementById('setup').style.display = show ? '' : 'none';
  document.getElementById('modules').style.display = show ? 'none' : '';
}

async function getModules(domain, token) {
  // 1. Get courses (active enrollments)
  const coursesRes = await fetch(`https://${domain}/api/v1/courses?enrollment_state=active`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!coursesRes.ok) throw new Error("Failed to load courses. Check your API token and domain.");
  const courses = await coursesRes.json();
  const modulesList = [];
  for (const course of courses) {
    // 2. Get modules for each course
    const modulesRes = await fetch(`https://${domain}/api/v1/courses/${course.id}/modules`, {
      headers: { Authorization: `Bearer ${token}` }
    });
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
    checkbox.title = "Hide this module";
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

async function loadModules(domain, token) {
  const hiddenModules = loadHiddenModules();
  document.getElementById('modules').innerText = 'Loading...';
  try {
    const modules = await getModules(domain, token);
    renderModules(modules, hiddenModules);
  } catch (e) {
    document.getElementById('modules').innerText = e.message;
  }
}

window.addEventListener('DOMContentLoaded', () => {
  const creds = loadCreds();
  const showCredSetup = !creds.domain || !creds.token;
  showSetup(showCredSetup);
  if (!showCredSetup) loadModules(creds.domain, creds.token);

  document.getElementById('setup-btn').onclick = () => showSetup(true);

  // Setup form logic
  document.getElementById('save-setup').onclick = () => {
    const domain = document.getElementById('domain').value.trim();
    const token = document.getElementById('token').value.trim();
    if (!domain || !token) return;
    saveCreds(domain, token);
    showSetup(false);
    loadModules(domain, token);
  };
});