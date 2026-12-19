// app.js — Hash-routed views connected to separated contentStore.js
import { loadStore, saveStore, resetStore, suppressGroup } from "./contentStore.js";

let state = loadStore();
const app = document.getElementById("app");

function avg(obs, key) {
  if (!obs.length) return 0;
  const sum = obs.reduce((acc, row) => acc + Number(row[key] || 0), 0);
  return Math.round((sum / obs.length) * 10) / 10;
}

function escapeHtml(str = "") {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function setActiveNav(route) {
  document.querySelectorAll(".nav-links a").forEach((link) => {
    link.classList.toggle("active", link.dataset.route === route);
  });
}

function renderDashboard() {
  const validObs = state.observations.filter(
    (o) => suppressGroup(o.girlsTotal, state.meta.suppressionMin) !== null &&
           suppressGroup(o.boysTotal, state.meta.suppressionMin) !== null
  );

  const metrics = [
    { key: "leadershipGap", label: "Leadership roles", cls: "bar-leadership", note: "largest gap" },
    { key: "spaceGap", label: "Playground space", cls: "bar-space", note: "" },
    { key: "equipmentGap", label: "Equipment access", cls: "bar-equipment", note: "" },
    { key: "activityTimeGap", label: "Activity time", cls: "bar-activityTime", note: "smallest gap" }
  ].map((m) => ({ ...m, val: avg(validObs, m.key) }));

  const maxVal = Math.max(40, ...metrics.map((m) => m.val));

  app.innerHTML = `
    <div class="notice">
      <strong>Data status:</strong> ${escapeHtml(state.meta.dataStatus)}. Small groups under ${state.meta.suppressionMin} are automatically suppressed.
    </div>

    <div class="grid-4">
      ${metrics.map((m, i) => `
        <div class="kpi-card ${i === 0 ? "largest" : ""}">
          <p class="kpi-val">${m.val} pts</p>
          <p class="kpi-label">${m.label}${m.note ? ` — ${m.note}` : ""}</p>
        </div>
      `).join("")}
    </div>

    <section class="card">
      <h2>Access Gap Overview (percentage points, boys minus girls)</h2>
      ${metrics.map((m) => `
        <div class="bar-row">
          <div class="bar-meta">
            <span>${m.label}</span>
            <span>${m.val} pts</span>
          </div>
          <div class="bar-track">
            <div class="bar-fill ${m.cls}" style="width:${Math.min(100, (m.val / maxVal) * 100)}%"></div>
          </div>
        </div>
      `).join("")}
    </section>

    <section class="card">
      <h2>From Gap to Action</h2>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Activity / Focus</th>
              <th>Action</th>
              <th>Owner</th>
              <th>Start</th>
              <th>Success check</th>
            </tr>
          </thead>
          <tbody>
            ${state.activities.map((a) => `
              <tr>
                <td><strong>${escapeHtml(a.title)}</strong></td>
                <td>${escapeHtml(a.defaultAction.action)}</td>
                <td>${escapeHtml(a.defaultAction.owner)}</td>
                <td>${escapeHtml(a.defaultAction.startPoint)}</td>
                <td>${escapeHtml(a.defaultAction.successCheck)}</td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    </section>

    <section class="card">
      <h2>Add a Class Observation</h2>
      <form id="obsForm">
        <div class="grid-2">
          <div>
            <label for="obsGrade">Grade (6–9)</label>
            <select id="obsGrade" required>
              <option value="6">Grade 6</option>
              <option value="7">Grade 7</option>
              <option value="8">Grade 8</option>
              <option value="9">Grade 9</option>
            </select>
          </div>
          <div>
            <label for="obsGirls">Girls total (group size)</label>
            <input id="obsGirls" type="number" min="0" value="15" required />
          </div>
          <div>
            <label for="obsBoys">Boys total (group size)</label>
            <input id="obsBoys" type="number" min="0" value="15" required />
          </div>
          <div>
            <label for="obsLeadership">Leadership gap (pts)</label>
            <input id="obsLeadership" type="number" step="0.1" value="20" required />
          </div>
          <div>
            <label for="obsSpace">Space gap (pts)</label>
            <input id="obsSpace" type="number" step="0.1" value="18" required />
          </div>
          <div>
            <label for="obsEquip">Equipment gap (pts)</label>
            <input id="obsEquip" type="number" step="0.1" value="12" required />
          </div>
          <div>
            <label for="obsTime">Activity time gap (pts)</label>
            <input id="obsTime" type="number" step="0.1" value="10" required />
          </div>
        </div>
        <button class="btn" type="submit">Add observation &amp; recalculate</button>
      </form>
    </section>
  `;

  document.getElementById("obsForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const newObs = {
      id: "obs-" + Date.now(),
      grade: document.getElementById("obsGrade").value,
      girlsTotal: Number(document.getElementById("obsGirls").value),
      boysTotal: Number(document.getElementById("obsBoys").value),
      leadershipGap: Number(document.getElementById("obsLeadership").value),
      spaceGap: Number(document.getElementById("obsSpace").value),
      equipmentGap: Number(document.getElementById("obsEquip").value),
      activityTimeGap: Number(document.getElementById("obsTime").value),
      isSimulated: true
    };
    state.observations.push(newObs);
    saveStore(state);
    renderDashboard();
  });
}

function renderActivities() {
  app.innerHTML = `
    <section class="card">
      <h2>Modules &amp; Activities (Grades 6–9)</h2>
      <p>Browse editable PE modules, instructions, adaptations, and reflection prompts. No personal data is stored.</p>
    </section>
    <div class="grid-2">
      ${state.modules.map((m) => {
        const acts = state.activities.filter((a) => a.moduleId === m.id);
        return `
          <article class="card">
            <span class="tag">Grades ${escapeHtml(m.gradeBand)}</span>
            <h3>${escapeHtml(m.topic)}</h3>
            <p>${escapeHtml(m.shortExplanation)}</p>
            ${acts.map((a) => `
              <div style="border-top:1px solid #e4ebe8; padding-top:10px; margin-top:10px;">
                <strong>${escapeHtml(a.title)}</strong>
                <p><em>Instructions:</em> ${escapeHtml(a.instructions)}</p>
                <p><em>Adaptations:</em> ${escapeHtml(a.adaptations)}</p>
                <p><em>Reflection prompt:</em> ${escapeHtml(a.reflectionPrompt)}</p>
                <a class="btn btn-secondary" href="#/input">Share anonymous reflection</a>
              </div>
            `).join("")}
          </article>
        `;
      }).join("")}
    </div>
  `;
}

function renderWellbeing() {
  app.innerHTML = `
    <section class="card">
      <h2>Wellbeing &amp; Fair-Play Support</h2>
      <p>Inclusive PE routines designed to lower sideline stress and keep every student comfortable participating.</p>
    </section>
    <div class="grid-2">
      ${state.modules.map((m) => `
        <div class="card">
          <span class="tag">${escapeHtml(m.topic)}</span>
          <p style="margin-top:8px;">${escapeHtml(m.wellbeingNote)}</p>
        </div>
      `).join("")}
    </div>
    <section class="card">
      <h3>Quick Check-In Cues for Students</h3>
      <ul>
        <li>Ask for a co-lead or signal card if you want support during a leadership turn.</li>
        <li>Take a short water or breathing break at the cooldown zone anytime you need it.</li>
        <li>Use the <a href="#/input">Student Input</a> page to share how fair the lesson felt—anonymously.</li>
      </ul>
    </section>
  `;
}

function renderInput() {
  app.innerHTML = `
    <section class="card">
      <h2>Anonymous Student Input</h2>
      <div class="notice" style="margin-bottom:14px;">
        Do <strong>not</strong> enter your name, student ID, or email. Only grade band, activity, mood check, and reflection text are saved locally.
      </div>
      <form id="studentInputForm">
        <label for="inGrade">Grade band</label>
        <select id="inGrade" required>
          <option value="6-7">Grades 6–7</option>
          <option value="8-9">Grades 8–9</option>
        </select>

        <label for="inActivity">Activity</label>
        <select id="inActivity" required>
          ${state.activities.map((a) => `<option value="${escapeHtml(a.id)}">${escapeHtml(a.title)}</option>`).join("")}
        </select>

        <label for="inWellbeing">How did today's lesson feel?</label>
        <select id="inWellbeing" required>
          <option value="Good">Good / included</option>
          <option value="Okay">Okay / mixed</option>
          <option value="Need support">Needed more support</option>
        </select>

        <label for="inReflection">Reflection response (optional, no names)</label>
        <textarea id="inReflection" placeholder="What helped everyone get a fair turn today?" required></textarea>

        <button class="btn" type="submit">Submit anonymous input</button>
      </form>
      <p id="inStatus" style="color:var(--primary); font-weight:600;"></p>
    </section>
  `;

  document.getElementById("studentInputForm").addEventListener("submit", (e) => {
    e.preventDefault();
    state.studentInputs.unshift({
      id: "inp-" + Date.now(),
      gradeBand: document.getElementById("inGrade").value,
      activityId: document.getElementById("inActivity").value,
      wellbeingCheck: document.getElementById("inWellbeing").value,
      reflectionResponse: document.getElementById("inReflection").value.trim(),
      submittedAt: new Date().toISOString().slice(0, 10)
    });
    saveStore(state);
    document.getElementById("inStatus").textContent = "Saved anonymously to local store. Thank you!";
    e.target.reset();
  });
}

function renderAdmin() {
  const counts = state.studentInputs.reduce((acc, item) => {
    acc[item.wellbeingCheck] = (acc[item.wellbeingCheck] || 0) + 1;
    return acc;
  }, {});

  app.innerHTML = `
    <section class="card">
      <div style="display:flex; flex-wrap:wrap; justify-content:space-between; gap:10px; align-items:center;">
        <div>
          <h2 style="margin:0;">Admin Editing</h2>
          <p style="margin:4px 0 0; color:var(--muted);">Edit activities and view anonymous student inputs. Changes save in <code>localStorage</code>.</p>
        </div>
        <button class="btn btn-danger" id="resetBtn" type="button">Reset to simulated sample</button>
      </div>
    </section>

    <section class="card">
      <h3>Add New Activity</h3>
      <form id="addActivityForm">
        <div class="grid-2">
          <div>
            <label for="actModule">Module</label>
            <select id="actModule">
              ${state.modules.map((m) => `<option value="${escapeHtml(m.id)}">${escapeHtml(m.topic)}</option>`).join("")}
            </select>
          </div>
          <div>
            <label for="actGrade">Grade band</label>
            <input id="actGrade" value="6-9" required />
          </div>
        </div>
        <label for="actTitle">Title</label>
        <input id="actTitle" required placeholder="e.g., Partner Ball Check-In" />
        <label for="actInstructions">Instructions</label>
        <textarea id="actInstructions" required></textarea>
        <label for="actAdaptations">Adaptations</label>
        <textarea id="actAdaptations" required></textarea>
        <label for="actReflection">Reflection prompt</label>
        <input id="actReflection" required placeholder="e.g., Did everyone get a turn?" />
        <button class="btn" type="submit">Save activity</button>
      </form>
    </section>

    <section class="card">
      <h3>Anonymous Student Inputs (${state.studentInputs.length})</h3>
      <p>
        ${Object.entries(counts).map(([k, v]) => `<span class="tag">${escapeHtml(k)}: ${v}</span>`).join(" ") || "No inputs yet."}
      </p>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Grade Band</th>
              <th>Check-In</th>
              <th>Reflection</th>
            </tr>
          </thead>
          <tbody>
            ${state.studentInputs.map((i) => `
              <tr>
                <td>${escapeHtml(i.submittedAt)}</td>
                <td>${escapeHtml(i.gradeBand)}</td>
                <td>${escapeHtml(i.wellbeingCheck)}</td>
                <td>${escapeHtml(i.reflectionResponse)}</td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    </section>
  `;

  document.getElementById("resetBtn").addEventListener("click", () => {
    state = resetStore();
    renderAdmin();
  });

  document.getElementById("addActivityForm").addEventListener("submit", (e) => {
    e.preventDefault();
    state.activities.push({
      id: "act-" + Date.now(),
      moduleId: document.getElementById("actModule").value,
      gradeBand: document.getElementById("actGrade").value.trim(),
      title: document.getElementById("actTitle").value.trim(),
      instructions: document.getElementById("actInstructions").value.trim(),
      adaptations: document.getElementById("actAdaptations").value.trim(),
      reflectionPrompt: document.getElementById("actReflection").value.trim(),
      linkedMeasure: "leadership",
      defaultAction: {
        action: "Apply updated rotation and check equity on re-observation.",
        owner: "PE teacher",
        startPoint: "Next lesson",
        successCheck: "Gap narrows on re-observation."
      }
    });
    saveStore(state);
    renderAdmin();
  });
}

function router() {
  const hash = (location.hash || "#/dashboard").replace("#/", "").split("?")[0];
  setActiveNav(hash);
  switch (hash) {
    case "activities": renderActivities(); break;
    case "wellbeing": renderWellbeing(); break;
    case "input": renderInput(); break;
    case "admin": renderAdmin(); break;
    default: renderDashboard(); setActiveNav("dashboard"); break;
  }
}

window.addEventListener("hashchange", router);
router();
