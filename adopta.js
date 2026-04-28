// === ADOPTA.JS - încarcă animale din JSON și filtrează ===

let toateAnimalele = []; // stocăm toate animalele aici

// Funcție care încarcă animalele din JSON (AJAX GET)
function incarcaAnimale() {
  const tbody = document.getElementById('animale-tbody');
  tbody.innerHTML = '<tr><td colspan="3">Se încarcă...</td></tr>';

  fetch('data/animale.json')
    .then(response => {
      if (!response.ok) throw new Error('Eroare la încărcare');
      return response.json();
    })
    .then(animale => {
      toateAnimalele = animale;
      afiseazaAnimale(animale);
    })
    .catch(error => {
      tbody.innerHTML = '<tr><td colspan="3">Nu am putut încărca animalele. Încearcă din nou.</td></tr>';
      console.error(error);
    });
}

// Funcție care afișează animalele în tabel
function afiseazaAnimale(animale) {
  const tbody = document.getElementById('animale-tbody');

  if (animale.length === 0) {
    tbody.innerHTML = '<tr><td colspan="3">Nu există animale în această categorie.</td></tr>';
    return;
  }

  tbody.innerHTML = animale.map(animal => `
    <tr>
      <td><img src="${animal.imagine}" alt="${animal.nume}"></td>
      <td>${animal.nume}</td>
      <td>${animal.descriere}</td>
    </tr>
  `).join('');
}

// Funcție pentru filtrare după tip
function filtreazaAnimale(tip) {
  // marchează butonul activ
  document.querySelectorAll('.filtru-btn').forEach(btn => {
    btn.classList.remove('activ');
  });
  document.querySelector(`[data-tip="${tip}"]`).classList.add('activ');

  // filtrează lista
  if (tip === 'toate') {
    afiseazaAnimale(toateAnimalele);
  } else {
    const filtrate = toateAnimalele.filter(a => a.tip === tip);
    afiseazaAnimale(filtrate);
  }
}

// Pornim totul când se încarcă pagina
document.addEventListener('DOMContentLoaded', () => {
  incarcaAnimale();

  // adăugăm evenimente pe butoanele de filtrare
  document.querySelectorAll('.filtru-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      filtreazaAnimale(btn.dataset.tip);
    });
  });
});
