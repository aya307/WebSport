
// Script de déconnexion pour accueilconnected.html
document.getElementById('logout-btn').addEventListener('click', function() {
    localStorage.clear();
    sessionStorage.clear();
    window.location.href = 'index.html';
});

// --- Recherche par sport avancée ---
document.addEventListener('DOMContentLoaded', function() {
    // Liste des sports avec icônes
    const sports = [
        { nom: 'Football', icon: 'https://cdn-icons-png.flaticon.com/128/2965/2965567.png' },
        { nom: 'Basket', icon: 'https://cdn-icons-png.flaticon.com/128/2965/2965566.png' },
        { nom: 'Musculation', icon: 'https://cdn-icons-png.flaticon.com/128/1048/1048956.png' },
        { nom: 'Natation', icon: 'https://cdn-icons-png.flaticon.com/128/2965/2965570.png' },
        { nom: 'Yoga', icon: 'https://cdn-icons-png.flaticon.com/128/2965/2965572.png' },
        { nom: 'Tennis', icon: 'https://cdn-icons-png.flaticon.com/128/2965/2965571.png' },
        { nom: 'Running', icon: 'https://cdn-icons-png.flaticon.com/128/2965/2965569.png' },
        { nom: 'Cyclisme', icon: 'https://cdn-icons-png.flaticon.com/128/2965/2965568.png' }
    ];
    const form = document.querySelector('.search-form');
    const input = document.getElementById('search-sport');
    const suggestions = document.getElementById('sport-suggestions');
    let selectedIndex = -1;

    // Affiche les suggestions filtrées
    input.addEventListener('input', function() {
        const val = input.value.trim().toLowerCase();
        suggestions.innerHTML = '';
        selectedIndex = -1;
        if (!val) {
            suggestions.style.display = 'none';
            return;
        }
        const filtered = sports.filter(s => s.nom.toLowerCase().includes(val));
        if (filtered.length === 0) {
            suggestions.style.display = 'none';
            return;
        }
        filtered.forEach((s, i) => {
            const li = document.createElement('li');
            li.textContent = s.nom;
            li.addEventListener('mousedown', function(e) {
                e.preventDefault();
                input.value = s.nom;
                suggestions.style.display = 'none';
                window.location.href = 'coachs.html?sport=' + encodeURIComponent(s.nom);
            });
            suggestions.appendChild(li);
        });
        suggestions.style.display = 'block';
    });

    // Navigation clavier dans la liste
    input.addEventListener('keydown', function(e) {
        const items = suggestions.querySelectorAll('li');
        if (!items.length) return;
        if (e.key === 'ArrowDown') {
            selectedIndex = (selectedIndex + 1) % items.length;
            updateActive();
            e.preventDefault();
        } else if (e.key === 'ArrowUp') {
            selectedIndex = (selectedIndex - 1 + items.length) % items.length;
            updateActive();
            e.preventDefault();
        } else if (e.key === 'Enter') {
            if (selectedIndex >= 0) {
                items[selectedIndex].dispatchEvent(new Event('mousedown'));
            }
        }
    });
    function updateActive() {
        const items = suggestions.querySelectorAll('li');
        items.forEach((li, i) => li.classList.toggle('active', i === selectedIndex));
    }
    // Ferme la liste si clic ailleurs
    document.addEventListener('click', function(e) {
        if (!form.contains(e.target)) {
            suggestions.style.display = 'none';
        }
    });

    // Empêche la soumission si pas de sport valide
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        const val = input.value.trim().toLowerCase();
        const found = sports.find(s => s.nom.toLowerCase() === val);
        if (found) {
            window.location.href = 'coachs.html?sport=' + encodeURIComponent(found.nom);
        } else {
            input.classList.add('input-error');
            input.value = '';
            input.placeholder = 'Choisissez un sport dans la liste';
        }
    });

    // Scroll fluide vers la section sports
    document.querySelectorAll('a[href="#sports"]').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            document.getElementById('sports').scrollIntoView({ behavior: 'smooth' });
        });
    });

    // Animation sur les cards de sport (focus visuel)
    document.querySelectorAll('.sport-card').forEach(card => {
        card.addEventListener('click', function() {
            const sport = card.querySelector('.sport-label').textContent.trim();
            window.location.href = 'coachs.html?sport=' + encodeURIComponent(sport);
        });
    });
});
