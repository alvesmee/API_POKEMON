let allPokemons = [];
let displayedPokemons = [];
const CARDS_PER_PAGE = 12;
let currentPage = 0;
const API_URL = 'https://pokeapi.co/api/v2/pokemon?limit=200';

function getRandomAge() { return Math.floor(Math.random() * 20) + 1; }
function getRandomStatus() { return Math.random() < 0.9 ? 'Alive' : 'Dead'; }

async function loadPokemons(filter = '') {
    const grid = document.getElementById('cards');
    const countEl = document.getElementById('charCount');
    const loadMoreBtn = document.getElementById('loadMore');

    try {
        const response = await fetch(API_URL);
        const data = await response.json();
        allPokemons = data.results;

        // Priorizar Pikachu no topo
        allPokemons.sort((a,b)=> a.name==='pikachu'? -1 : b.name==='pikachu'? 1 : 0);

        const detailedPromises = allPokemons.map(p => fetch(p.url).then(res => res.json()));
        const detailedData = await Promise.all(detailedPromises);

        let pokemons = detailedData;
        if (filter) {
            pokemons = pokemons.filter(p => p.name.toLowerCase().includes(filter.toLowerCase()));
        }

        pokemons = pokemons.map(p => ({
            ...p,
            age: getRandomAge(),
            status: getRandomStatus()
        }));

        displayedPokemons = pokemons;
        countEl.textContent = `${pokemons.length} Pokémon${pokemons.length !== 1 ? 's' : ''}`;

        currentPage = 0;
        grid.innerHTML = '';
        renderPage();
        loadMoreBtn.style.display = 'block';
    } catch (e) {
        grid.innerHTML = '<p style="text-align:center;color:red;">Error loading API</p>';
        console.error(e);
    }
}

function renderPage() {
    const grid = document.getElementById('cards');
    const loadMoreBtn = document.getElementById('loadMore');
    const start = currentPage * CARDS_PER_PAGE;
    const end = start + CARDS_PER_PAGE;
    const pagePokemons = displayedPokemons.slice(start, end);

    pagePokemons.forEach(p => {
        const types = p.types.map(t => t.type.name).join(', ');
        const mainType = p.types[0]?.type.name || 'normal';
        const card = document.createElement('div');
        card.className = 'card';
        card.innerHTML = `
            <img src="${p.sprites.front_default}" alt="${p.name}" class="card-img"
                onerror="this.src='https://via.placeholder.com/150?text=No+Image'">
            <div class="card-content">
                <div class="card-name">${p.name}</div>
                <div class="info-row">
                    <div>Age: ${p.age}</div>
                    <div class="badge ${p.status}">${p.status}</div>
                </div>
                <div class="types">
                    <span class="badge ${mainType}">${types}</span>
                </div>
            </div>
        `;
        grid.appendChild(card);
    });

    if (end >= displayedPokemons.length) {
        loadMoreBtn.style.display = 'none';
    }
}

function searchCharacter() {
    const query = document.getElementById('searchInput').value.trim();
    loadPokemons(query);
}

document.getElementById('loadMore').addEventListener('click', () => {
    currentPage++;
    renderPage();
});

document.addEventListener('DOMContentLoaded', () => loadPokemons());
document.getElementById('searchInput').addEventListener('keypress', e => {
    if (e.key === 'Enter') searchCharacter();
});
