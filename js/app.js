(function () {
  const { CONFIG, CATEGORIES } = window;
  const $ = (s, racine = document) => racine.querySelector(s);

  // Crée un élément ; textContent évite toute injection HTML
  function el(tag, attrs = {}, ...enfants) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === 'text') e.textContent = v;
      else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v);
    }
    e.append(...enfants.filter(Boolean));
    return e;
  }

  const argent = (n) => (Number.isInteger(n) ? String(n) : n.toFixed(2).replace('.', ',')) + ' $';
  const TAUX_DEPOT = 0.4;

  // ── Photos : img/produits/<id>.jpg, sinon emplacement vide ──
  function remplirPhoto(zone, id, alt) {
    const chemin = `img/produits/${id}.jpg`;
    const img = el('img', { alt: alt || '', loading: 'lazy' });
    img.onerror = () => img.remove();
    img.src = chemin;
    zone.append(el('span', { text: `Photo : ${id}.jpg` }), img);
    return zone;
  }
  document.querySelectorAll('[data-photo]').forEach((z) => remplirPhoto(z, z.dataset.photo));

  // ── Panier (conservé si la page est rechargée) ──
  const CLE = 'kelly-panier';
  let panier = [];
  try {
    const garde = JSON.parse(localStorage.getItem(CLE));
    if (Array.isArray(garde)) panier = garde;
  } catch (e) { /* stockage indisponible */ }

  function sauver() {
    try { localStorage.setItem(CLE, JSON.stringify(panier)); } catch (e) { /* idem */ }
    $('#compteur').textContent = panier.reduce((s, l) => s + l.qte, 0);
  }

  let minuterie;
  function ajouter(ligne) {
    const meme = panier.find((l) => l.nom === ligne.nom && l.detail === ligne.detail);
    if (meme) meme.qte += 1;
    else panier.push({ ...ligne, qte: 1 });
    sauver();
    $('#toast').classList.add('visible');
    clearTimeout(minuterie);
    minuterie = setTimeout(() => $('#toast').classList.remove('visible'), 1800);
  }

  // ── Cartes produits ──
  function carte(p) {
    const corps = el('div', { class: 'carte-corps' }, el('h3', { text: p.nom }));
    const prix = el('p', { class: 'prix' });
    corps.append(prix);

    let choix, precision;
    if (p.tailles) {
      choix = el('select', { 'aria-label': 'Taille, ' + p.nom },
        ...p.tailles.map((t, i) => el('option', { value: i, text: `${t.nom} : ${t.aPartirDe ? 'dès ' : ''}${argent(t.prix)}` })));
      prix.textContent = `${p.tailles[0].nom === 'Petit' ? 'Dès 10 $' : 'Dès ' + argent(p.tailles[0].prix)}`;
    } else if (p.formats) {
      choix = el('select', { 'aria-label': 'Fourrées ou coulis, ' + p.nom },
        ...p.formats.map((o, i) => el('option', { value: i, text: `${o.nom} : ${argent(o.prix)}` })));
      const majPrix = () => prix.replaceChildren(argent(p.formats[choix.value].prix), el('small', { text: ' / ' + p.unite }));
      choix.addEventListener('change', majPrix);
      majPrix();
    } else {
      prix.append(argent(p.prix), p.unite ? el('small', { text: ' / ' + p.unite }) : '');
      if (p.option) {
        choix = el('select', { 'aria-label': `${p.option.label}, ${p.nom}` },
          ...p.option.choix.map((c) => el('option', { text: c })));
      }
    }
    if (choix) corps.append(choix);

    if (p.tailles) {
      precision = el('input', { 'aria-label': 'Précisions, ' + p.nom });
      const ajuster = () => {
        const grand = p.tailles[choix.value].aPartirDe;
        precision.hidden = !grand && !p.precision;
        precision.placeholder = grand ? 'Instructions spéciales *' : (p.precision || '');
      };
      choix.addEventListener('change', ajuster);
      ajuster();
      corps.append(precision);
    }

    corps.append(el('button', {
      type: 'button', class: 'btn', text: 'Ajouter au panier',
      onclick: () => {
        if (p.tailles) {
          const t = p.tailles[choix.value];
          const note = precision.hidden ? '' : precision.value.trim();
          if (!note && (t.aPartirDe || p.precision)) {
            precision.setCustomValidity(t.aPartirDe ? 'Ajoutez vos instructions pour le grand format.' : 'Indiquez les saveurs à mélanger.');
            precision.reportValidity();
            precision.addEventListener('input', () => precision.setCustomValidity(''), { once: true });
            return;
          }
          ajouter({ nom: p.nom, detail: [t.nom, note].filter(Boolean).join(', '), prix: t.prix, estime: !!t.aPartirDe });
          precision.value = '';
        } else if (p.formats) {
          const o = p.formats[choix.value];
          ajouter({ nom: p.nom, detail: `${p.unite}, ${o.nom.toLowerCase()}`, prix: o.prix });
        } else {
          ajouter({ nom: p.nom, detail: [p.unite, choix && choix.value].filter(Boolean).join(', '), prix: p.prix });
        }
      }
    }));

    return el('article', { class: 'carte' }, remplirPhoto(el('div', { class: 'photo' }), p.id, p.nom), corps);
  }

  // ── Carte unique : une photo générique, le choix en dessous ──
  function carteUnique(photo, titre, ...contenu) {
    return el('article', { class: 'carte carte-unique' },
      remplirPhoto(el('div', { class: 'photo' }), photo, titre),
      el('div', { class: 'carte-corps' }, el('h3', { text: titre }), ...contenu));
  }

  // Boîte à composer (crêpes panées) : une liste par crêpe
  function sectionBoite(cat) {
    const { boite } = cat;
    const listes = Array.from({ length: boite.taille }, (_, i) =>
      el('select', {},
        el('option', { value: '', text: 'Choisir une saveur…' }),
        ...cat.produits.map((p) => el('option', { text: p.nom }))));

    const bouton = el('button', {
      type: 'button', class: 'btn', text: 'Ajouter au panier',
      onclick: () => {
        const vide = listes.find((l) => !l.value);
        if (vide) {
          vide.setCustomValidity('Choisissez une saveur.');
          vide.reportValidity();
          vide.addEventListener('change', () => vide.setCustomValidity(''), { once: true });
          return;
        }
        const comptes = new Map();
        listes.forEach((l) => comptes.set(l.value, (comptes.get(l.value) || 0) + 1));
        ajouter({ nom: boite.nom, detail: [...comptes].map(([n, q]) => `${q} × ${n}`).join(', '), prix: boite.prix });
        listes.forEach((l) => { l.value = ''; });
      }
    });

    return carteUnique(boite.photo, boite.nom,
      el('p', { class: 'prix', text: `${argent(boite.prix)} / ${boite.taille} crêpes` }),
      ...listes.map((l, i) => el('label', { text: `Crêpe ${i + 1}` }, l)),
      bouton);
  }

  // Un seul produit, plusieurs saveurs (quatre-quarts)
  function sectionUnique(cat) {
    const prix = el('p', { class: 'prix' });
    const liste = el('select', {},
      ...cat.produits.map((p, i) => el('option', { value: i, text: `${p.nom.replace(cat.unique.nom + ' ', '').replace(/^./, (l) => l.toUpperCase())} : ${argent(p.prix)}` })));
    const maj = () => { prix.textContent = argent(cat.produits[liste.value].prix); };
    liste.addEventListener('change', maj);
    maj();
    const bouton = el('button', {
      type: 'button', class: 'btn', text: 'Ajouter au panier',
      onclick: () => {
        const p = cat.produits[liste.value];
        ajouter({ nom: p.nom, detail: p.unite || '', prix: p.prix });
      }
    });
    return carteUnique(cat.unique.photo, cat.unique.nom, prix, el('label', { text: 'Saveur' }, liste), bouton);
  }

  CATEGORIES.forEach((cat) => {
    $('#nav-categories').append(el('a', { href: '#' + cat.id, text: `${cat.titre} (${cat.produits.length})` }));
    const contenu = cat.boite ? sectionBoite(cat)
      : cat.unique ? sectionUnique(cat)
      : el('div', { class: 'grille' }, ...cat.produits.map(carte));
    $('#menu').append(el('section', { class: 'categorie', id: cat.id },
      el('h2', { text: cat.titre }), el('p', { text: cat.texte }), contenu));
  });

  // La barre de catégories se colle juste sous l'en-tête
  const majHauteur = () => document.documentElement.style.setProperty('--h-entete', $('.entete').offsetHeight + 'px');
  majHauteur();
  addEventListener('resize', majHauteur);

  // ── Panier ──
  const dialogue = $('#panier');
  const formCommande = $('#form-commande');

  function totaux() {
    return {
      somme: panier.reduce((s, l) => s + l.prix * l.qte, 0),
      estime: panier.some((l) => l.estime)
    };
  }
  function texteTotal() {
    const { somme, estime } = totaux();
    return `Total${estime ? ' estimé, à partir de' : ''} : ${argent(somme)}`;
  }

  // Dépôt de garantie, arrondi au cent
  function texteDepot() {
    const { somme, estime } = totaux();
    const depot = Math.round(somme * TAUX_DEPOT * 100) / 100;
    return `Dépôt de garantie (40 %)${estime ? ' estimé, à partir de' : ''} : ${argent(depot)}`;
  }

  function dessinerPanier() {
    $('#lignes').replaceChildren(...panier.map((l, i) => el('li', {},
      el('div', { class: 'info' }, el('strong', { text: `${l.qte} × ${l.nom}` }), el('small', { text: l.detail })),
      el('span', { class: 'prix', text: (l.estime ? 'dès ' : '') + argent(l.prix * l.qte) }),
      el('button', { type: 'button', text: 'Retirer', 'aria-label': 'Retirer ' + l.nom, onclick: () => { panier.splice(i, 1); sauver(); dessinerPanier(); } })
    )));
    formCommande.hidden = panier.length === 0;
    $('#total').replaceChildren(...(panier.length
      ? [texteTotal(), el('br'), texteDepot()]
      : ['Votre panier est vide.']));
  }

  $('#ouvrir-panier').addEventListener('click', () => {
    $('#confirmation').hidden = true;
    dessinerPanier();
    dialogue.showModal();
  });
  $('.fermer').addEventListener('click', () => dialogue.close());
  dialogue.addEventListener('click', (e) => { if (e.target === dialogue) dialogue.close(); });

  const mode = formCommande.elements.mode;
  mode.addEventListener('change', () => {
    const livraison = mode.value === 'Livraison';
    $('#champ-adresse').hidden = !livraison;
    formCommande.elements.adresse.required = livraison;
  });

  const maintenant = new Date();
  const aujourdhui = new Date(maintenant - maintenant.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  document.querySelectorAll('input[type=date]').forEach((c) => { c.min = aujourdhui; });

  // Heures offertes : 8 h à 21 h, sauf le dimanche (14 h à 21 h)
  const champDate = formCommande.elements.date;
  const champHeure = formCommande.elements.heure;

  function majHeures() {
    const jour = champDate.value;
    const choisie = champHeure.value;
    champHeure.replaceChildren(el('option', { value: '', text: jour ? 'Choisir une heure…' : 'Choisissez d’abord la date' }));
    if (!jour) return;

    const dimanche = new Date(jour + 'T12:00').getDay() === 0;
    for (let m = (dimanche ? 14 : 8) * 60; m <= 21 * 60; m += 30) {
      const heure = `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}`;
      champHeure.append(el('option', { value: heure, text: heure }));
    }
    // garde l'heure déjà choisie si elle reste permise
    if ([...champHeure.options].some((o) => o.value === choisie)) champHeure.value = choisie;
  }
  champDate.addEventListener('change', majHeures);
  majHeures();

  // ── Envoi : EmailJS si configuré, sinon courriel préparé ──
  async function envoyer(params) {
    const { serviceId, templateId, publicKey } = CONFIG.emailjs;
    if (serviceId && templateId && publicKey) {
      const r = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ service_id: serviceId, template_id: templateId, user_id: publicKey, template_params: params })
      });
      if (!r.ok) throw new Error('EmailJS ' + r.status);
      return 'envoye';
    }
    if (CONFIG.courriel) {
      location.href = `mailto:${CONFIG.courriel}?subject=${encodeURIComponent(params.sujet)}&body=${encodeURIComponent(params.message)}`;
      return 'courriel';
    }
    throw new Error('Envoi non configuré (voir js/config.js)');
  }

  async function soumettre(form, preparer, reussi) {
    const retour = $('.retour', form);
    const bouton = $('[type=submit]', form);
    retour.textContent = '';
    if (!form.reportValidity()) return;
    bouton.disabled = true;
    try {
      reussi(await envoyer(preparer(Object.fromEntries(new FormData(form)))), retour);
    } catch (e) {
      console.error(e);
      retour.textContent = "L'envoi n'a pas fonctionné. Rien n'a été transmis ; réessayez ou contactez-nous directement.";
    } finally {
      bouton.disabled = false;
    }
  }

  formCommande.addEventListener('submit', (ev) => {
    ev.preventDefault();
    soumettre(formCommande, (d) => ({
      sujet: `Commande de ${d.prenom} ${d.nom} pour le ${d.date}`,
      nom: `${d.prenom} ${d.nom}`,
      email: d.email,
      message: [
        ...panier.map((l) => `${l.qte} × ${l.nom} ${l.detail ? `(${l.detail}) ` : ''}: ${l.estime ? 'dès ' : ''}${argent(l.prix * l.qte)}`),
        texteTotal() + (d.mode === 'Livraison' ? ' (frais de livraison à confirmer)' : ''),
        texteDepot() + (d.mode === 'Livraison' ? ' (avant frais de livraison)' : ''),
        '',
        `Client : ${d.prenom} ${d.nom}`, `Courriel : ${d.email}`, `Téléphone : ${d.tel}`,
        `Date : ${d.date}`, `Heure : ${d.heure}`, `Réception : ${d.mode}`,
        d.mode === 'Livraison' ? `Adresse : ${d.adresse}` : '',
        d.notes ? `Notes : ${d.notes}` : ''
      ].join('\n')
    }), (resultat, retour) => {
      if (resultat === 'courriel') {
        retour.textContent = "Votre application de courriel s'ouvre : appuyez sur Envoyer pour transmettre la commande.";
        return;
      }
      const attendre = totaux().estime || mode.value === 'Livraison';
      const boite = $('#confirmation');
      boite.replaceChildren(
        el('h3', { text: 'Merci d’avoir commandé chez KT’s Cake !' }),
        el('p', { text: 'Nous vous recontacterons dans les plus brefs délais pour confirmer les détails avec vous.' }),
        el('div', { class: 'recap' },
          el('p', { text: texteTotal() }),
          el('p', { class: 'prix', text: texteDepot() })),
        el('p', { text: attendre
            ? 'Attendez notre confirmation du montant final avant d’envoyer le dépôt.'
            : 'Envoyez le dépôt pour confirmer votre commande.' }),
        CONFIG.interac
          ? el('p', { class: 'interac' },
            'Virement Interac au ', el('strong', { text: CONFIG.interac }),
            el('br'), 'En message : votre nom et la date de la commande.')
          : el('p', { text: 'Les instructions de paiement vous seront envoyées.' })
      );
      panier = [];
      sauver();
      dessinerPanier();
      $('#total').textContent = '';
      formCommande.reset();
      mode.dispatchEvent(new Event('change'));
      majHeures();
      boite.hidden = false;
    });
  });

  const formDemande = $('#form-demande');
  formDemande.addEventListener('submit', (ev) => {
    ev.preventDefault();
    soumettre(formDemande, (d) => ({
      sujet: `${d.type} : ${d.nom}`,
      nom: d.nom,
      email: d.email,
      message: `${d.type}\nNom : ${d.nom}\nCourriel : ${d.email}\nTéléphone : ${d.tel || 'non fourni'}\nDate souhaitée : ${d.date || 'non précisée'}\n\n${d.message}`
    }), (resultat, retour) => {
      retour.textContent = resultat === 'envoye'
        ? 'Merci ! Votre demande est envoyée, on vous répond bientôt.'
        : "Votre application de courriel s'ouvre : appuyez sur Envoyer pour transmettre la demande.";
      if (resultat === 'envoye') formDemande.reset();
    });
  });

  // ── Pied de page ──
  $('#annee').textContent = new Date().getFullYear();
  for (const [nom, url] of [['Instagram', CONFIG.instagram], ['TikTok', CONFIG.tiktok], ['Courriel', CONFIG.courriel && 'mailto:' + CONFIG.courriel]]) {
    if (url) $('#liens-sociaux').append(el('a', { href: url, text: nom }));
  }

  sauver();
})();
