const OWNER = "Bavanetha27";
const REPO = "Refixly";
const LEVEL_SCORES = { level1: 5, level2: 7, level3: 10 };

async function fetchPRs(page = 1, results = []) {
  const res = await fetch(`https://api.github.com/repos/${OWNER}/${REPO}/pulls?state=all&per_page=100&page=${page}`);
  const data = await res.json();
  results = results.concat(data);
  if (data.length === 100) return fetchPRs(page + 1, results);
  return results;
}

function extractContributorScores(prs) {
  const contributors = {};

  prs.forEach(pr => {
    const labels = pr.labels.map(l => l.name);
    if (!labels.includes("gssoc25")) return;

    const level = labels.find(l => ["level1", "level2", "level3"].includes(l));
    if (!level) return;

    const username = pr.user.login;
    const user = contributors[username] || { username, score: 0, prs: [] };
    user.score += LEVEL_SCORES[level] || 0;
    user.prs.push({ title: pr.title, url: pr.html_url, level });
    contributors[username] = user;
  });

  return Object.values(contributors).sort((a, b) => b.score - a.score);
}

function renderLeaderboard(contributors) {
  const tbody = document.querySelector('#leaderboard tbody');
  tbody.innerHTML = '';

  contributors.forEach((user, index) => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${index + 1}</td>
      <td class="username" data-index="${index}">${user.username}</td>
      <td>${user.score}</td>
    `;
    tbody.appendChild(row);
  });

  document.querySelectorAll('.username').forEach(el => {
    el.addEventListener('click', () => showContributorDetails(contributors[el.dataset.index]));
  });
}

function showContributorDetails(user) {
  document.getElementById('username').textContent = user.username;

  const prList = document.getElementById('pr-list');
  prList.innerHTML = '';
  user.prs.forEach(pr => {
    const li = document.createElement('li');
    li.innerHTML = `<a href="${pr.url}" target="_blank">${pr.title}</a> (${pr.level})`;
    prList.appendChild(li);
  });

  document.getElementById('details').classList.remove('hidden');
}

async function initLeaderboard() {
  try {
    const prs = await fetchPRs();
    const contributors = extractContributorScores(prs);
    renderLeaderboard(contributors);
  } catch (err) {
    console.error("Error loading PRs:", err);
  }
}

initLeaderboard();
