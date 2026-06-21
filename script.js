const catalog = document.getElementById('catalog');
const teamZone = document.getElementById('teamZone');
const teamList = document.getElementById('teamList');

let team = [];

if (localStorage.getItem('fantasyTeam')) {
  team = JSON.parse(localStorage.getItem('fantasyTeam'));
  renderTeam();
}

fetch('players.json')
  .then(response => response.json())
  .then(players => {
    players.forEach(player => {
      const card = document.createElement('div');
      card.className = 'card';
      card.draggable = true;

      card.innerHTML = `
        <img src="${player.image}" alt="${player.name}">
        <h3>${player.name}</h3>
        <p><strong>${player.class}</strong> (Рівень: ${player.level})</p>
        <p class="skills">Навички: ${player.skills.join(', ')}</p>
        <div class="stats">
          STR: ${player.stats.strength} | AGI: ${player.stats.agility} | INT: ${player.stats.intelligence}
        </div>
      `;

      card.addEventListener('dragstart', event => {
        event.dataTransfer.setData('application/json', JSON.stringify(player));
        event.dataTransfer.effectAllowed = 'move';
      });

      catalog.appendChild(card);
    });
  })
  .catch(error => console.error('Помилка завантаження JSON:', error));

teamZone.addEventListener('dragover', event => {
  event.preventDefault();
  teamZone.classList.add('dragover');
});

teamZone.addEventListener('dragleave', () => {
  teamZone.classList.remove('dragover');
});

teamZone.addEventListener('drop', event => {
  event.preventDefault();
  teamZone.classList.remove('dragover');

  const data = event.dataTransfer.getData('application/json');
  if (!data) return;

  const player = JSON.parse(data);

  if (team.find(p => p.id === player.id)) {
    alert('Цей персонаж вже у команді!');
    return;
  }

  if (team.length >= 3) {
    alert('Команда вже повна! Максимум 3 персонажі.');
    return;
  }

  if (!player.skills.includes('Magic') && !player.skills.includes('Leadership')) {
    alert('До команди можна додавати тільки персонажів з навичками Magic або Leadership!');
    return;
  }

  team.push(player);
  localStorage.setItem('fantasyTeam', JSON.stringify(team));
  renderTeam();
});

function renderTeam() {
  teamList.innerHTML = '';
  team.forEach(player => {
    const div = document.createElement('div');
    div.className = 'team-item';
    div.textContent = `${player.name} — ${player.class} (${player.level} pівень)`;

    div.addEventListener('dblclick', () => {
      team = team.filter(p => p.id !== player.id);
      localStorage.setItem('fantasyTeam', JSON.stringify(team));
      renderTeam();
    });

    teamList.appendChild(div);
  });
}