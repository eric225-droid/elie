// ===== CONTACTS DE DÉMONSTRATION =====
let contacts = [
    { id: '1', nom: 'Sophie Laurent', telephone: '06 12 34 56 78', email: 'sophie.laurent@email.com', categorie: 'Professionnel' },
    { id: '2', nom: 'Marc Dubois', telephone: '07 89 65 43 21', email: 'marc.dubois@email.com', categorie: 'Amis' },
    { id: '3', nom: 'Marie Curie', telephone: '05 61 23 45 67', email: 'marie.curie@science.fr', categorie: 'Personnel' },
    { id: '4', nom: 'Jean Dupont', telephone: '06 98 76 54 32', email: 'jean.dupont@famille.com', categorie: 'Famille' }
];

// ===== ÉLÉMENTS DU DOM =====
const contactsBody = document.getElementById('contactsBody');
const searchInput = document.getElementById('searchInput');
const emptyMessage = document.getElementById('emptyMessage');
const exportBtn = document.getElementById('exportBtn');
const openAddModalBtn = document.getElementById('openAddModalBtn');
const modal = document.getElementById('contactModal');
const cancelModalBtn = document.getElementById('cancelModalBtn');
const contactForm = document.getElementById('contactForm');
const modalTitle = document.getElementById('modalTitle');
const contactIdInput = document.getElementById('contactId');
const nomInput = document.getElementById('nom');
const telephoneInput = document.getElementById('telephone');
const emailInput = document.getElementById('email');
const categorieSelect = document.getElementById('categorie');

// ===== FONCTIONS UTILITAIRES =====

// Générer un ID unique
function generateId() {
    return Date.now().toString() + '-' + Math.random().toString(36).substr(2, 6);
}

// ===== AFFICHAGE DES CONTACTS =====
function renderContacts() {
    const searchTerm = searchInput.value.toLowerCase().trim();
    
    // Filtrer les contacts selon la recherche
    let filteredContacts = contacts;
    if (searchTerm !== '') {
        filteredContacts = contacts.filter(contact => 
            contact.nom.toLowerCase().includes(searchTerm) ||
            contact.email.toLowerCase().includes(searchTerm) ||
            contact.telephone.toLowerCase().includes(searchTerm)
        );
    }
    
    // Vérifier s'il y a des résultats
    if (filteredContacts.length === 0) {
        contactsBody.innerHTML = '';
        emptyMessage.style.display = 'block';
        return;
    }
    
    emptyMessage.style.display = 'none';
    
    // Générer le HTML du tableau
    contactsBody.innerHTML = filteredContacts.map(contact => `
        <tr>
            <td><strong>${escapeHtml(contact.nom)}</strong></td>
            <td>${escapeHtml(contact.telephone)}</strong></td>
            <td>${escapeHtml(contact.email)}</strong></td>
            <td><span class="badge ${contact.categorie}">${escapeHtml(contact.categorie)}</span></strong></td>
            <td class="actions-cell">
                <button class="btn btn-edit" data-id="${contact.id}">✏️ Modifier</button>
                <button class="btn btn-delete" data-id="${contact.id}">🗑️ Supprimer</button>
            </strong>
        </tr>
    `).join('');
    
    // Ajouter les événements aux boutons Modifier
    document.querySelectorAll('.btn-edit').forEach(btn => {
        btn.addEventListener('click', () => openEditModal(btn.getAttribute('data-id')));
    });
    
    // Ajouter les événements aux boutons Supprimer
    document.querySelectorAll('.btn-delete').forEach(btn => {
        btn.addEventListener('click', () => deleteContact(btn.getAttribute('data-id')));
    });
}

// Éviter les failles XSS
function escapeHtml(str) {
    if (!str) return '';
    return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

// ===== VALIDATION DU FORMULAIRE =====
function validateForm(nom, telephone, email) {
    let isValid = true;
    
    // Validation du nom
    if (!nom.trim()) {
        document.getElementById('nomError').innerText = 'Le nom est obligatoire';
        isValid = false;
    } else {
        document.getElementById('nomError').innerText = '';
    }
    
    // Validation du téléphone
    if (!telephone.trim()) {
        document.getElementById('telephoneError').innerText = 'Le téléphone est obligatoire';
        isValid = false;
    } else {
        document.getElementById('telephoneError').innerText = '';
    }
    
    // Validation de l'email
    if (!email.trim()) {
        document.getElementById('emailError').innerText = 'L\'email est obligatoire';
        isValid = false;
    } else if (!email.includes('@')) {
        document.getElementById('emailError').innerText = 'Email invalide (doit contenir @)';
        isValid = false;
    } else {
        document.getElementById('emailError').innerText = '';
    }
    
    return isValid;
}

// ===== GESTION DE LA MODALE =====

// Ouvrir modale d'ajout
function openAddModal() {
    modalTitle.innerText = '➕ Ajouter un contact';
    contactIdInput.value = '';
    nomInput.value = '';
    telephoneInput.value = '';
    emailInput.value = '';
    categorieSelect.value = 'Personnel';
    document.getElementById('nomError').innerText = '';
    document.getElementById('telephoneError').innerText = '';
    document.getElementById('emailError').innerText = '';
    modal.style.display = 'flex';
}

// Ouvrir modale de modification
function openEditModal(id) {
    const contact = contacts.find(c => c.id === id);
    if (!contact) return;
    
    modalTitle.innerText = '✏️ Modifier le contact';
    contactIdInput.value = contact.id;
    nomInput.value = contact.nom;
    telephoneInput.value = contact.telephone;
    emailInput.value = contact.email;
    categorieSelect.value = contact.categorie;
    document.getElementById('nomError').innerText = '';
    document.getElementById('telephoneError').innerText = '';
    document.getElementById('emailError').innerText = '';
    modal.style.display = 'flex';
}

// Fermer la modale
function closeModal() {
    modal.style.display = 'none';
}

// ===== SAUVEGARDER (AJOUT OU MODIFICATION) =====
function saveContact(event) {
    event.preventDefault();
    
    const id = contactIdInput.value;
    const nom = nomInput.value.trim();
    const telephone = telephoneInput.value.trim();
    const email = emailInput.value.trim();
    const categorie = categorieSelect.value;
    
    // Validation
    if (!validateForm(nom, telephone, email)) return;
    
    if (id) {
        // MODIFICATION
        const index = contacts.findIndex(c => c.id === id);
        if (index !== -1) {
            contacts[index] = { 
                ...contacts[index], 
                nom: nom, 
                telephone: telephone, 
                email: email, 
                categorie: categorie 
            };
        }
    } else {
        // AJOUT
        const newContact = {
            id: generateId(),
            nom: nom,
            telephone: telephone,
            email: email,
            categorie: categorie
        };
        contacts.push(newContact);
    }
    
    // Fermer la modale et rafraîchir l'affichage
    closeModal();
    renderContacts();
}

// ===== SUPPRIMER UN CONTACT =====
function deleteContact(id) {
    const confirmDelete = confirm('⚠️ Voulez-vous vraiment supprimer ce contact ?');
    if (confirmDelete) {
        contacts = contacts.filter(c => c.id !== id);
        renderContacts();
    }
}

// ===== EXPORTER EN JSON =====
function exportToJSON() {
    const dataStr = JSON.stringify(contacts, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `carnet_adresses_${new Date().toISOString().slice(0, 19).replace(/:/g, '-')}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

// ===== CONFIGURATION DES ÉCOUTEURS D'ÉVÉNEMENTS =====

// Recherche en temps réel
searchInput.addEventListener('input', renderContacts);

// Bouton d'ajout
openAddModalBtn.addEventListener('click', openAddModal);

// Bouton annuler / fermer
cancelModalBtn.addEventListener('click', closeModal);

// Formulaire
contactForm.addEventListener('submit', saveContact);

// Bouton d'export
exportBtn.addEventListener('click', exportToJSON);

// Fermer la modale en cliquant en dehors
window.addEventListener('click', (e) => {
    if (e.target === modal) {
        closeModal();
    }
});

// ===== INITIALISATION =====
renderContacts();