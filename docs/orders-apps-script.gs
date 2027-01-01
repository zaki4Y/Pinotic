/**
 * PINOTIC — Enregistrement des commandes dans Google Sheets (Apps Script V8)
 * ============================================================================
 *
 * Ce script reçoit les commandes envoyées par la Vercel Function `api/orders.ts`
 * et les ajoute dans un Google Sheet privé, avec un numéro de commande
 * `PN-YYMM-NNNN`, puis envoie un email de notification.
 *
 * DÉPLOIEMENT (à faire une seule fois, manuellement)
 * ---------------------------------------------------
 * 1. Créer un Google Sheet PRIVÉ (ne jamais le publier : il contient les données client).
 * 2. Dans ce classeur : Extensions → Apps Script.
 * 3. Supprimer le contenu par défaut (Code.gs) et coller tout ce fichier.
 * 4. Enregistrer, puis exécuter la fonction `setup()` (autoriser les permissions demandées).
 *    Elle crée l'onglet `orders`, les en-têtes et la liste de statuts.
 * 5. Paramètres du projet (roue dentée) → Propriétés du script → Ajouter :
 *    - Propriété : WEBHOOK_SECRET
 *    - Valeur : une chaîne aléatoire longue (ex. 40+ caractères aléatoires)
 *    Cette valeur doit être identique à la variable d'environnement Vercel
 *    `ORDERS_WEBHOOK_SECRET`.
 * 6. Déployer → Nouveau déploiement → Type : Application Web.
 *    - Exécuter en tant que : Moi (le propriétaire du Sheet)
 *    - Qui a accès : Tout le monde
 * 7. Copier l'URL du déploiement Web (`.../exec`).
 * 8. Dans Vercel → Settings → Environment Variables, ajouter :
 *    - ORDERS_WEBHOOK_URL = URL copiée à l'étape 7
 *    - ORDERS_WEBHOOK_SECRET = la même valeur que WEBHOOK_SECRET
 *    Puis redéployer le projet Vercel.
 *
 * IMPORTANT : après toute modification de ce script, créer une nouvelle version
 * du déploiement (Déployer → Gérer les déploiements → Modifier → Nouvelle version).
 *
 * Test manuel : exécuter `testDoPost()` dans l'éditeur Apps Script (ajoute une
 * vraie ligne de commande fictive et envoie un email).
 */

const SHEET_NAME = 'orders';
const HEADERS = ['order_id', 'date', 'nom', 'téléphone', 'ville', 'adresse', 'articles', 'total', 'statut', 'note'];
const TIMEZONE = 'Africa/Casablanca';
const STATUTS = ['En attente', 'Confirmée', 'Expédiée', 'Livrée', 'Annulée'];
const STATUS_DEFAULT = 'En attente';

const WEBHOOK_SECRET_PROPERTY = 'WEBHOOK_SECRET';
const SPREADSHEET_ID_PROPERTY = 'SPREADSHEET_ID';
const MAX_BODY_CHARS = 64000;
const LOCK_TIMEOUT_MS = 10000;
const LAST_ROW_FOR_VALIDATION = 1000;
const COLUMN_WIDTHS = [140, 150, 170, 130, 120, 260, 420, 90, 130, 220];

/**
 * Initialise (ou met à jour) l'onglet `orders`.
 * Idempotent : ne touche jamais aux données existantes, réapplique seulement
 * les en-têtes, leur mise en forme et la validation de la colonne `statut`.
 */
function setup() {
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  if (!spreadsheet) {
    throw new Error('Aucun classeur actif. Ouvrez le Google Sheet avant de lancer setup().');
  }

  spreadsheet.setSpreadsheetTimeZone(TIMEZONE);

  // Mémorise l'ID du classeur : doPost (web app) peut ainsi retrouver le Sheet
  // même si getActiveSpreadsheet() ne renvoie rien hors de l'éditeur.
  PropertiesService.getScriptProperties().setProperty(SPREADSHEET_ID_PROPERTY, spreadsheet.getId());

  let sheet = spreadsheet.getSheetByName(SHEET_NAME);
  const created = !sheet;
  if (!sheet) {
    sheet = spreadsheet.insertSheet(SHEET_NAME);
  }

  // En-têtes en ligne 1 (gras, fond #F2F2EF, ligne 1 figée).
  const headerRange = sheet.getRange(1, 1, 1, HEADERS.length);
  headerRange.setValues([HEADERS]);
  headerRange.setFontWeight('bold');
  headerRange.setBackground('#F2F2EF');
  sheet.setFrozenRows(1);

  // Largeurs de colonnes raisonnables.
  for (let i = 0; i < COLUMN_WIDTHS.length; i++) {
    sheet.setColumnWidth(i + 1, COLUMN_WIDTHS[i]);
  }

  // Colonne `téléphone` au format texte : préserve le 0 initial (0612345678)
  // et le signe + (+212...), que Sheets transformerait sinon en nombre.
  const phoneColumn = HEADERS.indexOf('téléphone') + 1;
  sheet
    .getRange(2, phoneColumn, LAST_ROW_FOR_VALIDATION - 1, 1)
    .setNumberFormat('@');

  // Validation liste sur la colonne `statut` (colonne 9), lignes 2 à 1000.
  const statusColumn = HEADERS.indexOf('statut') + 1;
  const statusRule = SpreadsheetApp.newDataValidation()
    .requireValueInList(STATUTS, true)
    .setAllowInvalid(false)
    .build();
  sheet
    .getRange(2, statusColumn, LAST_ROW_FOR_VALIDATION - 1, 1)
    .setDataValidation(statusRule);

  Logger.log(
    created
      ? 'Onglet "orders" créé et configuré (en-têtes, validation des statuts).'
      : 'Onglet "orders" mis à jour (en-têtes et validation des statuts réappliqués).'
  );
}

/**
 * Comparaison à temps constant de deux chaînes : on hache d'abord les deux
 * valeurs (SHA-256, longueur fixe) pour ne pas fuiter la longueur du secret,
 * puis on compare les octets sans sortie anticipée.
 */
function safeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  const left = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, a);
  const right = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, b);
  let diff = 0;
  for (let i = 0; i < left.length; i++) {
    diff |= left[i] ^ right[i];
  }
  return diff === 0;
}

/**
 * Neutralise les valeurs qui seraient interprétées comme des formules par
 * Google Sheets (injection de formules via les champs saisis par le client).
 * Un apostrophe en tête force le texte brut dans la cellule.
 */
function sanitizeCell_(value) {
  const text = String(value == null ? '' : value);
  return /^[=+\-@\t\r]/.test(text) ? "'" + text : text;
}

/**
 * Construit une réponse JSON (Apps Script renvoie toujours un HTTP 200).
 */
function jsonResponse(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(ContentService.MimeType.JSON);
}

/**
 * Récupère le classeur actif, ou à défaut celui mémorisé par setup()
 * (utile dans le contexte d'une application web sans classeur actif).
 */
function getSpreadsheet_() {
  const active = SpreadsheetApp.getActiveSpreadsheet();
  if (active) return active;

  const storedId = PropertiesService.getScriptProperties().getProperty(SPREADSHEET_ID_PROPERTY);
  if (storedId) return SpreadsheetApp.openById(storedId);

  throw new Error(
    'Classeur introuvable. Exécutez setup() une fois dans le classeur pour enregistrer SPREADSHEET_ID.'
  );
}

/**
 * Récupère l'onglet `orders` ou lève une erreur explicite s'il manque.
 */
function getOrdersSheet_() {
  const sheet = getSpreadsheet_().getSheetByName(SHEET_NAME);
  if (!sheet) {
    throw new Error('Onglet "' + SHEET_NAME + '" introuvable. Exécutez setup() dans le classeur.');
  }
  return sheet;
}

/**
 * Génère le prochain identifiant `PN-YYMM-NNNN` pour le mois courant.
 * Doit être appelé pendant que le verrou du script est détenu.
 */
function nextOrderId_(sheet, now) {
  const prefix = 'PN-' + Utilities.formatDate(now, TIMEZONE, 'yyMM') + '-';
  const lastRow = sheet.getLastRow();
  let maxSequence = 0;

  if (lastRow > 1) {
    const ids = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
    for (let i = 0; i < ids.length; i++) {
      const value = String(ids[i][0] || '');
      if (value.indexOf(prefix) !== 0) continue;
      const sequence = parseInt(value.slice(prefix.length), 10);
      if (!isNaN(sequence) && sequence > maxSequence) {
        maxSequence = sequence;
      }
    }
  }

  return prefix + String(maxSequence + 1).padStart(4, '0');
}

/**
 * Valide les champs minimum du payload webhook.
 */
function validatePayload_(body) {
  if (!body || typeof body !== 'object') return false;

  const customer = body.customer;
  if (!customer || typeof customer !== 'object') return false;

  const requiredCustomerFields = ['name', 'phone', 'city', 'address'];
  for (let i = 0; i < requiredCustomerFields.length; i++) {
    const field = requiredCustomerFields[i];
    if (typeof customer[field] !== 'string' || customer[field].trim().length === 0) {
      return false;
    }
  }

  if (typeof body.articles !== 'string' || body.articles.trim().length === 0) return false;
  if (typeof body.total !== 'number' || !isFinite(body.total)) return false;
  if (!Array.isArray(body.items) || body.items.length === 0) return false;

  return true;
}

/**
 * Point d'entrée HTTP POST appelé par la Vercel Function.
 */
function doPost(e) {
  let lock = null;
  let lockAcquired = false;

  try {
    // 1. Secret partagé depuis les propriétés du script.
    const expectedSecret = PropertiesService.getScriptProperties().getProperty(WEBHOOK_SECRET_PROPERTY);
    if (!expectedSecret) {
      Logger.log(
        'WEBHOOK_SECRET absent. Définissez-le dans Paramètres du projet → Propriétés du script.'
      );
      // Réponse uniforme : ne pas révéler l'état de configuration à un appelant externe.
      return jsonResponse({ ok: false, error: 'unauthorized' });
    }

    // 2. Lecture (bornée) et parsing du corps JSON.
    const rawContents = e && e.postData ? e.postData.contents : null;
    if (typeof rawContents !== 'string' || rawContents.length === 0) {
      return jsonResponse({ ok: false, error: 'invalid_payload' });
    }
    if (rawContents.length > MAX_BODY_CHARS) {
      return jsonResponse({ ok: false, error: 'payload_too_large' });
    }

    let body;
    try {
      body = JSON.parse(rawContents);
    } catch (parseError) {
      return jsonResponse({ ok: false, error: 'invalid_json' });
    }

    if (!body || typeof body !== 'object') {
      return jsonResponse({ ok: false, error: 'invalid_payload' });
    }

    // 3. Vérification du secret à temps constant.
    const providedSecret = typeof body.secret === 'string' ? body.secret : '';
    if (!safeEqual(providedSecret, expectedSecret)) {
      return jsonResponse({ ok: false, error: 'unauthorized' });
    }

    // 4. Validation minimum des champs.
    if (!validatePayload_(body)) {
      return jsonResponse({ ok: false, error: 'validation' });
    }

    // 5. Verrou pour sérialiser la génération d'identifiant et l'ajout de ligne.
    lock = LockService.getScriptLock();
    try {
      lock.waitLock(LOCK_TIMEOUT_MS);
      lockAcquired = true;
    } catch (lockError) {
      Logger.log('Verrou indisponible : ' + lockError);
      return jsonResponse({ ok: false, error: 'lock_unavailable' });
    }

    // 6. Génération de l'identifiant et ajout de la ligne dans le Sheet.
    const sheet = getOrdersSheet_();
    const now = new Date();
    const orderId = nextOrderId_(sheet, now);
    const dateLabel = Utilities.formatDate(now, TIMEZONE, 'yyyy-MM-dd HH:mm');

    const customer = body.customer;
    const name = customer.name.trim();
    const phone = customer.phone.trim();
    const city = customer.city.trim();
    const address = customer.address.trim();
    const articles = body.articles;
    const total = body.total;

    const nextRow = sheet.getLastRow() + 1;
    const phoneColumn = HEADERS.indexOf('téléphone') + 1;
    // Format texte forcé sur la cellule téléphone de la nouvelle ligne pour
    // conserver le 0 initial (le reste de la ligne garde son format par défaut).
    sheet.getRange(nextRow, phoneColumn).setNumberFormat('@');
    sheet.getRange(nextRow, 1, 1, HEADERS.length).setValues([
      [
        sanitizeCell_(orderId),
        sanitizeCell_(dateLabel),
        sanitizeCell_(name),
        String(phone),
        sanitizeCell_(city),
        sanitizeCell_(address),
        sanitizeCell_(articles),
        total,
        sanitizeCell_(STATUS_DEFAULT),
        '',
      ],
    ]);

    // 7. Libère le verrou avant l'envoi de l'email : l'appel réseau MailApp
    // peut être lent et ne doit pas bloquer les autres commandes.
    if (lockAcquired && lock) {
      lock.releaseLock();
      lockAcquired = false;
    }

    // 8. Notification email (un échec d'envoi ne doit pas casser la réponse).
    try {
      const recipient = Session.getEffectiveUser().getEmail();
      if (recipient) {
        const emailBody = [
          'Nouvelle commande PINOTIC reçue.',
          '',
          'Numéro : ' + orderId,
          'Statut : ' + STATUS_DEFAULT,
          '',
          'Client : ' + name,
          'Téléphone : ' + phone,
          'Ville : ' + city,
          'Adresse : ' + address,
          '',
          'Articles : ' + articles,
          'Sous-total : ' + (typeof body.subtotal === 'number' ? body.subtotal : '—') + ' DH',
          'Livraison : ' + (typeof body.shipping === 'number' ? body.shipping : '—') + ' DH',
          'Total : ' + total + ' DH',
        ].join('\n');

        MailApp.sendEmail({
          to: recipient,
          subject: 'Nouvelle commande PINOTIC ' + orderId + ' — ' + total + ' DH',
          body: emailBody,
        });
      }
    } catch (mailError) {
      Logger.log('Échec de l\'email de notification : ' + mailError);
    }

    // 9. Réponse au webhook.
    return jsonResponse({ ok: true, orderId: orderId, status: STATUS_DEFAULT });
  } catch (error) {
    Logger.log('Erreur doPost : ' + error);
    return jsonResponse({ ok: false, error: 'internal' });
  } finally {
    if (lockAcquired && lock) {
      lock.releaseLock();
    }
  }
}

/**
 * Test manuel : simule un appel webhook avec un payload fictif.
 * À exécuter depuis l'éditeur Apps Script. Attention : ajoute une vraie ligne
 * dans le Sheet et envoie un email de notification.
 */
function testDoPost() {
  const secret = PropertiesService.getScriptProperties().getProperty(WEBHOOK_SECRET_PROPERTY);
  if (!secret) {
    Logger.log(
      'WEBHOOK_SECRET absent. Ajoutez-le dans Paramètres du projet → Propriétés du script avant de tester.'
    );
    return;
  }

  const payload = {
    secret: secret,
    customer: {
      name: 'Client Test',
      phone: '0612345678',
      city: 'Casablanca',
      address: '12 rue du Test, Casablanca',
    },
    items: [
      {
        id: 'test-article',
        name: 'Article Test',
        size: 'M',
        color: 'Noir Profond',
        quantity: 1,
        unitPrice: 300,
        lineTotal: 300,
      },
    ],
    articles: '1x Article Test (Noir Profond / M) — 300 DH',
    subtotal: 300,
    shipping: 35,
    total: 335,
    receivedAt: new Date().toISOString(),
  };

  const fakeEvent = {
    postData: {
      contents: JSON.stringify(payload),
    },
  };

  const result = doPost(fakeEvent);
  Logger.log(result.getContent());
}
