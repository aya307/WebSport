// JS pour filtrer les coachs par sport

document.addEventListener('DOMContentLoaded', function() {
    const chips = document.querySelectorAll('.chip');
    const coachCards = document.querySelectorAll('.carte-profil');

    // --- MAP ---
    // Liste des coachs avec villes et coordonnées (aléatoires sur la France)
    const coachs = [
        { nom: 'Yacine Benali', ville: 'Paris', lat: 48.8566, lng: 2.3522 },
        { nom: 'Julien Martin', ville: 'Lyon', lat: 45.7640, lng: 4.8357 },
        { nom: 'Sophie Dubois', ville: 'Marseille', lat: 43.2965, lng: 5.3698 },
        { nom: 'Alexandre Leroy', ville: 'Lille', lat: 50.6292, lng: 3.0573 },
        { nom: 'Karim Haddad', ville: 'Toulouse', lat: 43.6047, lng: 1.4442 },
        { nom: 'Laura Petit', ville: 'Bordeaux', lat: 44.8378, lng: -0.5792 },
        { nom: 'Marine Lefèvre', ville: 'Nice', lat: 43.7102, lng: 7.2620 },
        { nom: 'Pierre Morel', ville: 'Nantes', lat: 47.2184, lng: -1.5536 },
        { nom: 'Nadia El Amrani', ville: 'Strasbourg', lat: 48.5734, lng: 7.7521 },
        { nom: 'Thomas Girard', ville: 'Montpellier', lat: 43.6119, lng: 3.8777 },
        { nom: 'Claire Rousseau', ville: 'Rennes', lat: 48.1173, lng: -1.6778 },
        { nom: 'Lucas Bernard', ville: 'Reims', lat: 49.2583, lng: 4.0317 },
        { nom: 'Antoine Durand', ville: 'Dijon', lat: 47.3220, lng: 5.0415 },
        { nom: 'Julie Simon', ville: 'Grenoble', lat: 45.1885, lng: 5.7245 },
        { nom: 'Mathieu Perret', ville: 'Angers', lat: 47.4784, lng: -0.5632 },
        { nom: 'Isabelle Fournier', ville: 'Le Havre', lat: 49.4944, lng: 0.1079 }
    ];

    // Initialisation de la carte avec Leaflet.js
    if (document.getElementById('map')) {
        const map = L.map('map').setView([46.603354, 1.888334], 6);
        L.tileLayer('https://{s}.tile.openstreetmap.fr/osmfr/{z}/{x}/{y}.png', {
            attribution: '&copy; OpenStreetMap France',
            minZoom: 5,
            maxZoom: 18
        }).addTo(map);
        coachs.forEach(coach => {
            L.marker([coach.lat, coach.lng])
                .addTo(map)
                .bindPopup(`<b>${coach.nom}</b><br>${coach.ville}`);
        });
    }

    // --- FILTRES ---
    chips.forEach(chip => {
        chip.addEventListener('click', function() {
            chips.forEach(c => c.classList.remove('active'));
            chip.classList.add('active');
            const selected = chip.getAttribute('data-filter');
            coachCards.forEach(card => {
                if (selected === 'all' || card.getAttribute('data-sport') === selected) {
                    card.style.display = 'flex';
                } else {
                    card.style.display = 'none';
                }
            });
        });
    });
});
