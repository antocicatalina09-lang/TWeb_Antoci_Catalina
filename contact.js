// === CONTACT.JS - trimite formularul prin AJAX la PHP ===

document.addEventListener('DOMContentLoaded', () => {
  const form = document.querySelector('.contact-box form');
  const buton = form.querySelector('button[type="submit"]');

  // creăm un div pentru mesajul de feedback
  const mesajDiv = document.createElement('div');
  mesajDiv.id = 'mesaj-feedback';
  form.appendChild(mesajDiv);

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const nume = document.getElementById('name').value.trim();
    const email = document.getElementById('email').value.trim();
    const mesaj = document.getElementById('message').value.trim();

    if (!nume || !email || !mesaj) {
      afiseazaMesaj('Te rog completează toate câmpurile.', 'eroare');
      return;
    }

    if (!email.includes('@')) {
      afiseazaMesaj('Adresa de email nu este validă.', 'eroare');
      return;
    }

    buton.disabled = true;
    buton.textContent = 'Se trimite...';

    fetch('php/contact.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nume, email, mesaj })
    })
      .then(response => response.json())
      .then(data => {
        if (data.success) {
          afiseazaMesaj(data.message, 'succes');
          form.reset();
        } else {
          afiseazaMesaj(data.message || 'A apărut o eroare.', 'eroare');
        }
      })
      .catch(() => {
        afiseazaMesaj('A apărut o eroare. Încearcă din nou.', 'eroare');
      })
      .finally(() => {
        buton.disabled = false;
        buton.textContent = 'Trimite mesajul';
      });
  });

  function afiseazaMesaj(text, tip) {
    mesajDiv.textContent = text;
    mesajDiv.className = tip;
  }
});
