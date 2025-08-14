// Interactive Resume Builder logic

document.addEventListener('DOMContentLoaded', () => {
  const nameInput = document.getElementById('nameInput');
  const emailInput = document.getElementById('emailInput');
  const phoneInput = document.getElementById('phoneInput');
  const summaryInput = document.getElementById('summaryInput');

  const previewName = document.getElementById('previewName');
  const previewContact = document.getElementById('previewContact');
  const previewSummary = document.getElementById('previewSummary');
  const previewEducation = document.getElementById('previewEducation');
  const previewExperience = document.getElementById('previewExperience');
  const previewSkills = document.getElementById('previewSkills');

  const addEducationBtn = document.getElementById('addEducation');
  const addExperienceBtn = document.getElementById('addExperience');
  const educationList = document.getElementById('educationList');
  const experienceList = document.getElementById('experienceList');
  const tplEducation = document.getElementById('tplEducation');
  const tplExperience = document.getElementById('tplExperience');
  const clearBtn = document.getElementById('clearBtn');
  const printBtn = document.getElementById('printBtn');
  const progressBar = document.getElementById('progressBar');
  const progressText = document.getElementById('progressText');

  const customSkill = document.getElementById('customSkill');
  const addSkill = document.getElementById('addSkill');
  const form = document.getElementById('resumeForm');

  function updateHeader() {
    previewName.textContent = nameInput.value || 'Your Name';
    const email = emailInput.value || 'you@example.com';
    const phone = phoneInput.value || '+91 90000 00000';
    previewContact.textContent = `${email} • ${phone}`;
  }

  function updateSummary() {
    previewSummary.textContent = summaryInput.value || 'Write a short professional summary to appear here.';
  }

  function buildEducationPreview() {
    previewEducation.innerHTML = '';
    const rows = educationList.querySelectorAll('.repeatable');
    rows.forEach(row => {
      const degree = row.querySelector('[data-field="degree"]').value.trim();
      const inst = row.querySelector('[data-field="institution"]').value.trim();
      const year = row.querySelector('[data-field="year"]').value.trim();
      const text = [degree, inst, year].filter(Boolean).join(' — ');
      if (text) {
        const li = document.createElement('li');
        li.textContent = text;
        previewEducation.appendChild(li);
      }
    });
  }

  function buildExperiencePreview() {
    previewExperience.innerHTML = '';
    const rows = experienceList.querySelectorAll('.repeatable');
    rows.forEach(row => {
      const role = row.querySelector('[data-field="role"]').value.trim();
      const company = row.querySelector('[data-field="company"]').value.trim();
      const period = row.querySelector('[data-field="period"]').value.trim();
      const desc = row.querySelector('[data-field="desc"]').value.trim();
      const textTop = [role, company, period].filter(Boolean).join(' — ');
      if (textTop || desc) {
        const li = document.createElement('li');
        li.innerHTML = `<strong>${textTop || 'Experience'}</strong>${desc ? ': ' + desc : ''}`;
        previewExperience.appendChild(li);
      }
    });
  }

  function buildSkillsPreview() {
    previewSkills.innerHTML = '';
    const checked = document.querySelectorAll('.skills input[type="checkbox"]:checked');
    checked.forEach(cb => {
      const tag = document.createElement('span');
      tag.className = 'tag';
      tag.textContent = cb.value;
      previewSkills.appendChild(tag);
    });
  }

  function addEducationRow() {
    const node = tplEducation.content.firstElementChild.cloneNode(true);
    educationList.appendChild(node);
    bindRepeatableRow(node, buildEducationPreview);
    buildEducationPreview();
    updateProgress();
  }

  function addExperienceRow() {
    const node = tplExperience.content.firstElementChild.cloneNode(true);
    experienceList.appendChild(node);
    bindRepeatableRow(node, buildExperiencePreview);
    buildExperiencePreview();
    updateProgress();
  }

  function bindRepeatableRow(row, onChange) {
    row.addEventListener('input', onChange);
    row.querySelector('.remove').addEventListener('click', () => {
      row.remove();
      onChange();
      updateProgress();
    });
  }

  // Skill handling
  document.querySelectorAll('.skills input[type="checkbox"]').forEach(cb => {
    cb.addEventListener('change', () => { buildSkillsPreview(); updateProgress(); });
  });
  addSkill.addEventListener('click', () => {
    const value = customSkill.value.trim();
    if (!value) return;
    const label = document.createElement('label');
    label.className = 'chip';
    label.innerHTML = `<input type="checkbox" value="${value}" checked /> ${value}`;
    document.querySelector('.skills').appendChild(label);
    label.querySelector('input').addEventListener('change', () => { buildSkillsPreview(); updateProgress(); });
    customSkill.value = '';
    buildSkillsPreview();
    updateProgress();
  });

  // Header and summary bindings
  [nameInput, emailInput, phoneInput].forEach(el => el.addEventListener('input', () => { updateHeader(); updateProgress(); }));
  summaryInput.addEventListener('input', () => { updateSummary(); updateProgress(); });

  // Add default one row for each
  addEducationBtn.addEventListener('click', addEducationRow);
  addExperienceBtn.addEventListener('click', addExperienceRow);
  addEducationRow();
  addExperienceRow();

  // Clear and print
  clearBtn.addEventListener('click', () => {
    setTimeout(() => { // allow default form reset to clear inputs
      educationList.innerHTML = '';
      experienceList.innerHTML = '';
      addEducationRow();
      addExperienceRow();
      document.querySelectorAll('.skills input[type="checkbox"]').forEach(cb => { cb.checked = false; });
      customSkill.value = '';
      updateHeader();
      updateSummary();
      buildEducationPreview();
      buildExperiencePreview();
      buildSkillsPreview();
      updateProgress();
    }, 0);
  });
  printBtn.addEventListener('click', () => window.print());

  // Progress calculation
  function updateProgress() {
    const fields = [nameInput, emailInput, phoneInput, summaryInput];
    let filled = fields.filter(i => i.value.trim().length > 0).length;
    // education and experience contribute as well
    const eduCount = educationList.querySelectorAll('.repeatable').length;
    const expCount = experienceList.querySelectorAll('.repeatable').length;
    const skillCount = document.querySelectorAll('.skills input[type="checkbox"]:checked').length;
    filled += Math.min(2, eduCount > 0 ? 1 : 0) + Math.min(2, expCount > 0 ? 1 : 0) + (skillCount > 0 ? 1 : 0);
    const total = fields.length + 3; // header+summary + edu + exp + skills buckets
    const pct = Math.round((filled / total) * 100);
    progressBar.style.width = pct + '%';
    progressText.textContent = pct + '% complete';
  }

  // Initialize previews
  updateHeader();
  updateSummary();
  buildEducationPreview();
  buildExperiencePreview();
  buildSkillsPreview();
  updateProgress();

  // Soft transitions for updated sections
  function flash(el) {
    el.classList.remove('animate-in');
    void el.offsetWidth; // reflow to restart animation
    el.classList.add('animate-in');
  }

  [previewSummary, previewEducation, previewExperience, previewSkills].forEach(el => {
    const observer = new MutationObserver(() => flash(el.parentElement));
    observer.observe(el, { childList: true, characterData: true, subtree: true });
  });
});


