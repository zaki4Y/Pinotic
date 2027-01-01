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
 *    Elle crée (ou met à jour) l'onglet `orders` : en-têtes, mise en forme (styles
 *    d'en-tête et de données, largeurs, formats date/téléphone/total, couleurs de
 *    statut en mise en forme conditionnelle, lignes alternées), volets figés
 *    (ligne 1 + colonne 1), validation des statuts, filtre, couleur d'onglet et
 *    masquage des autres onglets vides.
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
 * Si le Sheet existe déjà, ré-exécuter aussi `setup()` pour réappliquer les
 * en-têtes et la mise en forme (sans toucher aux données existantes).
 *
 * Test manuel : exécuter `testDoPost()` dans l'éditeur Apps Script (ajoute une
 * vraie ligne de commande fictive et envoie un email).
 */

const SHEET_NAME = 'orders';
const HEADERS = ['N° commande', 'Date', 'Client', 'Téléphone', 'Ville', 'Adresse', 'Articles', 'Total (DH)', 'Statut', 'Note'];
// Fuseau UTC+1 permanent (Alger) : Google Sheets/Apps Script applique l'ancien
// fuseau de Casablanca (GMT+00:00 en hiver), ce qui décalait l'heure des
// commandes d'une heure. Le Maroc étant à GMT+1 hors Ramadan, on force UTC+1.
const TIMEZONE = 'Africa/Algiers';
const STATUTS = ['En attente', 'Confirmée', 'Expédiée', 'Livrée', 'Annulée'];
const STATUS_DEFAULT = 'En attente';

const WEBHOOK_SECRET_PROPERTY = 'WEBHOOK_SECRET';
const SPREADSHEET_ID_PROPERTY = 'SPREADSHEET_ID';
const MAX_BODY_CHARS = 64000;
const LOCK_TIMEOUT_MS = 10000;
// Largeur (px) par colonne, dans l'ordre de HEADERS (ignorée si la liste est plus courte).
const COLUMN_WIDTHS = [150, 150, 170, 130, 120, 240, 360, 110, 130, 240];
// Colonnes dont le contenu long passe automatiquement à la ligne.
const WRAP_COLUMNS = ['Client', 'Adresse', 'Articles', 'Note'];
// Couleurs de fond/texte par libellé de statut (mise en forme conditionnelle).
// Les clés doivent rester alignées sur STATUTS (vérifié dans styleOrdersSheet_).
const STATUS_STYLES = {
  'En attente': { background: '#FEF3C7', fontColor: '#92400E' },
  'Confirmée': { background: '#DBEAFE', fontColor: '#1E40AF' },
  'Expédiée': { background: '#EDE9FE', fontColor: '#5B21B6' },
  'Livrée': { background: '#DCFCE7', fontColor: '#166534' },
  'Annulée': { background: '#FEE2E2', fontColor: '#991B1B' },
};

/**
 * Alignement horizontal d'une colonne (en-tête et données) :
 * centré pour Date / Téléphone / Statut, à droite pour Total (DH), à gauche sinon.
 */
function columnAlignment_(header) {
  if (header === 'Date' || header === 'Téléphone' || header === 'Statut') return 'center';
  if (header === 'Total (DH)') return 'right';
  return 'left';
}

/**
 * Nombre de lignes de données sous la ligne d'en-tête (lignes 2 à maxRows).
 */
function dataRowCount_(sheet) {
  return Math.max(1, sheet.getMaxRows() - 1);
}

/**
 * Initialise (ou met à jour) l'onglet `orders`.
 * Idempotent : ne touche jamais aux valeurs des données existantes, réapplique
 * seulement les en-têtes, la mise en forme, la validation des statuts et le filtre.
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

  // L'onglet `orders` reste visible et en première position.
  sheet.showSheet();
  sheet.activate();
  spreadsheet.moveActiveSheet(1);
  sheet.setTabColor('#0E0E0D');

  styleOrdersSheet_(sheet);

  // Masque les autres onglets vides (ex. « Feuille 1 »), sans jamais masquer `orders`.
  // Un échec de masquage ne doit pas bloquer setup().
  const sheets = spreadsheet.getSheets();
  for (let i = 0; i < sheets.length; i++) {
    const other = sheets[i];
    if (other.getSheetId() === sheet.getSheetId()) continue;
    if (other.getLastRow() === 0 && !other.isSheetHidden()) {
      try {
        other.hideSheet();
      } catch (hideError) {
        Logger.log('Impossible de masquer l\'onglet "' + other.getName() + '" : ' + hideError);
      }
    }
  }

  Logger.log(
    created
      ? 'Onglet "orders" créé et configuré (en-têtes, mise en forme, validation des statuts, filtre).'
      : 'Onglet "orders" mis à jour (en-têtes, mise en forme, validation des statuts et filtre réappliqués).'
  );
}

/**
 * Applique la mise en forme de l'onglet `orders` : en-têtes, largeurs, gel des
 * volets, formats numériques, validation des statuts, mise en forme
 * conditionnelle et filtre. Ne modifie aucune valeur des lignes de données.
 */
function styleOrdersSheet_(sheet) {
  const dataRowCount = dataRowCount_(sheet);
  const maxRows = dataRowCount + 1;

  // En-têtes en ligne 1 : fond sombre, texte blanc gras, bordure basse dorée.
  const headerRange = sheet.getRange(1, 1, 1, HEADERS.length);
  headerRange.setValues([HEADERS]);
  headerRange.setFontWeight('bold');
  headerRange.setFontSize(11);
  headerRange.setFontColor('#FFFFFF');
  headerRange.setBackground('#0E0E0D');
  headerRange.setVerticalAlignment('middle');
  headerRange.setBorder(
    false,
    false,
    true,
    false,
    false,
    false,
    '#B8A88A',
    SpreadsheetApp.BorderStyle.SOLID
  );
  sheet.setRowHeight(1, 44);

  // Alignement des en-têtes + largeurs de colonnes.
  for (let i = 0; i < HEADERS.length; i++) {
    headerRange.getCell(1, i + 1).setHorizontalAlignment(columnAlignment_(HEADERS[i]));
    if (i < COLUMN_WIDTHS.length) {
      sheet.setColumnWidth(i + 1, COLUMN_WIDTHS[i]);
    }
  }

  // Ligne 1 et colonne 1 figées.
  sheet.setFrozenRows(1);
  sheet.setFrozenColumns(1);

  // Zone de données A2:J{maxRows} : styles généraux (aucune valeur modifiée).
  const dataRange = sheet.getRange(2, 1, dataRowCount, HEADERS.length);
  dataRange.setFontColor('#0E0E0D');
  dataRange.setFontSize(11);
  dataRange.setVerticalAlignment('top');

  for (let i = 0; i < HEADERS.length; i++) {
    const header = HEADERS[i];
    const columnRange = sheet.getRange(2, i + 1, dataRowCount, 1);
    columnRange.setHorizontalAlignment(columnAlignment_(header));
    if (WRAP_COLUMNS.indexOf(header) !== -1) {
      columnRange.setWrapStrategy(SpreadsheetApp.WrapStrategy.WRAP);
    }
  }

  // Colonne `Date` : date + heure lisibles.
  const dateColumn = HEADERS.indexOf('Date') + 1;
  sheet.getRange(2, dateColumn, dataRowCount, 1).setNumberFormat('dd/MM/yyyy HH:mm');

  // Colonne `Téléphone` au format texte : préserve le 0 initial (0612345678)
  // et le signe + (+212...), que Sheets transformerait sinon en nombre.
  const phoneColumn = HEADERS.indexOf('Téléphone') + 1;
  sheet.getRange(2, phoneColumn, dataRowCount, 1).setNumberFormat('@');

  // Colonne `Total (DH)` : nombre affiché avec l'unité (reste triable/sommable).
  const totalColumn = HEADERS.indexOf('Total (DH)') + 1;
  sheet.getRange(2, totalColumn, dataRowCount, 1).setNumberFormat('#,##0" DH"');

  // Colonne `Note` en italique gris.
  const noteColumn = HEADERS.indexOf('Note') + 1;
  sheet.getRange(2, noteColumn, dataRowCount, 1).setFontStyle('italic').setFontColor('#6B6B66');

  // Validation liste sur la colonne `Statut`.
  const statusColumn = HEADERS.indexOf('Statut') + 1;
  const statusRange = sheet.getRange(2, statusColumn, dataRowCount, 1);
  const statusRule = SpreadsheetApp.newDataValidation()
    .requireValueInList(STATUTS, true)
    .setAllowInvalid(false)
    .build();
  statusRange.setDataValidation(statusRule);

  // Mise en forme conditionnelle : règles de statut d'abord (priorité la plus
  // haute), puis lignes alternées sur toute la ligne de données.
  sheet.clearConditionalFormatRules();
  const conditionalRules = [];
  for (let i = 0; i < STATUTS.length; i++) {
    const statusLabel = STATUTS[i];
    const style = STATUS_STYLES[statusLabel];
    if (!style) {
      throw new Error('Style de statut manquant pour "' + statusLabel + '" (STATUS_STYLES).');
    }
    conditionalRules.push(
      SpreadsheetApp.newConditionalFormatRule()
        .whenTextEqualTo(statusLabel)
        .setBackground(style.background)
        .setFontColor(style.fontColor)
        .setBold(true)
        .setRanges([statusRange])
        .build()
    );
  }
  conditionalRules.push(
    SpreadsheetApp.newConditionalFormatRule()
      .whenFormulaSatisfied('=AND($A2<>"",MOD(ROW(),2)=0)')
      .setBackground('#FAF9F6')
      .setRanges([dataRange])
      .build()
  );
  sheet.setConditionalFormatRules(conditionalRules);

  // Filtre sur les en-têtes (supprime le précédent pour rester idempotent).
  const existingFilter = sheet.getFilter();
  if (existingFilter) {
    existingFilter.remove();
  }
  sheet.getRange(1, 1, maxRows, HEADERS.length).createFilter();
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
 * Échappe les valeurs dynamiques avant insertion dans l'email HTML :
 * aucune donnée du payload ne doit être interprétée comme du HTML.
 */
function escapeHtml_(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Formate un montant de façon sûre en DH (valeur invalide → 0 DH).
 */
function formatPrice_(value) {
  const amount = Number(value);
  const safeAmount = isFinite(amount) ? amount : 0;
  const rounded = Math.round(safeAmount * 100) / 100;
  return String(rounded) + ' DH';
}

/**
 * Formate un montant agrégé en DH ; affiche « — DH » si la valeur est absente
 * ou invalide (cohérent avec le corps texte de l'email).
 */
function formatPriceOrDash_(value) {
  return typeof value === 'number' && isFinite(value) ? formatPrice_(value) : '— DH';
}

/**
 * N'accepte comme image qu'une URL HTTPS absolue pointant vers un fichier
 * image connu (webp/jpg/jpeg/png), longueur bornée. Le reste est ignoré :
 * fallback texte sans image cassée.
 */
function isValidImageUrl_(value) {
  return (
    typeof value === 'string' &&
    value.length <= 500 &&
    /^https:\/\/[^\s"'<>]+\.(?:webp|jpe?g|png)(?:\?[^\s"'<>]*)?$/i.test(value)
  );
}

/**
 * Construit l'email HTML de notification (tables + styles inline, largeur 600px,
 * compatible Gmail). Toutes les valeurs dynamiques passent par escapeHtml_.
 */
function buildNotificationHtml_(data) {
  const font = 'Arial, Helvetica, sans-serif';
  const orderId = escapeHtml_(data.orderId);
  const status = escapeHtml_(data.status);
  const customer = data.customer || {};
  const items = Array.isArray(data.items) ? data.items : [];
  const emailSubject = 'Nouvelle commande PINOTIC ' + String(data.orderId == null ? '' : data.orderId);

  const itemRows = items
    .map(function (item) {
      const safeItem = item || {};
      const name = escapeHtml_(safeItem.name);
      const size = escapeHtml_(String(safeItem.size == null ? '' : safeItem.size).trim() || '—');
      const quantity = Number(safeItem.quantity) || 0;
      const lineTotal = formatPrice_(safeItem.lineTotal);

      const metaParts = [];
      if (safeItem.color != null && String(safeItem.color).trim().length > 0) {
        metaParts.push(escapeHtml_(safeItem.color));
      }
      metaParts.push('Taille ' + size);
      metaParts.push('Qté ' + quantity);
      const metaLine = metaParts.join(' &middot; ');

      const hasImage = isValidImageUrl_(safeItem.image);
      // La cellule miniature est toujours émise (largeur fixe) pour que les
      // lignes avec et sans image restent alignées sur les mêmes colonnes.
      const imageCell =
        '<td width="80" valign="top" style="width:80px;padding:12px 12px 12px 0;border-bottom:1px solid #E5E3DC;">' +
        (hasImage
          ? '<img src="' + escapeHtml_(safeItem.image) + '" width="64" alt="' + name + '" ' +
            'style="display:block;width:64px;height:auto;border-radius:8px;border:1px solid #E5E3DC;background-color:#FFFFFF;">'
          : '&nbsp;') +
        '</td>';

      return (
        '<tr>' +
        imageCell +
        '<td valign="top" style="padding:12px 12px 12px 0;border-bottom:1px solid #E5E3DC;font-family:' + font + ';">' +
        '<div style="font-size:15px;font-weight:bold;color:#0E0E0D;line-height:1.3;margin:0 0 4px 0;overflow-wrap:anywhere;word-break:break-word;">' + name + '</div>' +
        '<div style="font-size:13px;color:#6B6B65;line-height:1.4;">' + metaLine + '</div>' +
        '</td>' +
        '<td valign="top" align="right" style="padding:12px 0;border-bottom:1px solid #E5E3DC;white-space:nowrap;font-family:' + font + ';font-size:14px;font-weight:bold;color:#0E0E0D;">' +
        lineTotal +
        '</td>' +
        '</tr>'
      );
    })
    .join('');

  const itemsHtml =
    itemRows ||
    '<tr><td style="padding:12px 0;font-family:' + font + ';font-size:14px;color:#6B6B65;">Aucun article.</td></tr>';

  const phoneValue = customer.phone == null ? '' : String(customer.phone);
  const phoneHref = escapeHtml_(phoneValue.replace(/[^\d+]/g, ''));
  const clientRow = function (label, valueHtml) {
    return (
      '<tr>' +
      '<td width="110" valign="top" style="width:110px;padding:8px 12px;font-family:' + font + ';font-size:12px;text-transform:uppercase;letter-spacing:1px;color:#6B6B65;">' +
      escapeHtml_(label) +
      '</td>' +
      '<td valign="top" style="padding:8px 12px;font-family:' + font + ';font-size:14px;color:#0E0E0D;line-height:1.4;overflow-wrap:anywhere;">' +
      valueHtml +
      '</td>' +
      '</tr>'
    );
  };

  const clientRows = [
    clientRow('Nom', escapeHtml_(customer.name)),
    clientRow(
      'Téléphone',
      '<a href="tel:' + phoneHref + '" style="color:#0E0E0D;text-decoration:underline;">' + escapeHtml_(phoneValue) + '</a>'
    ),
    clientRow('Ville', escapeHtml_(customer.city)),
    clientRow('Adresse', escapeHtml_(customer.address)),
  ].join('');

  let shippingLabel = '— DH';
  if (typeof data.shipping === 'number' && isFinite(data.shipping)) {
    shippingLabel = data.shipping === 0 ? 'Gratuite' : formatPrice_(data.shipping);
  }

  const totalsRow = function (label, value, isTotal) {
    if (isTotal) {
      return (
        '<tr>' +
        '<td valign="top" style="padding:12px 0 0 0;border-top:2px solid #0E0E0D;font-family:' + font + ';font-size:15px;font-weight:bold;color:#0E0E0D;">' +
        escapeHtml_(label) +
        '</td>' +
        '<td valign="top" align="right" style="padding:12px 0 0 0;border-top:2px solid #0E0E0D;white-space:nowrap;font-family:' + font + ';font-size:18px;font-weight:bold;color:#0E0E0D;">' +
        escapeHtml_(value) +
        '</td>' +
        '</tr>'
      );
    }
    return (
      '<tr>' +
      '<td valign="top" style="padding:6px 0;font-family:' + font + ';font-size:14px;color:#6B6B65;">' +
      escapeHtml_(label) +
      '</td>' +
      '<td valign="top" align="right" style="padding:6px 0;white-space:nowrap;font-family:' + font + ';font-size:14px;color:#0E0E0D;">' +
      escapeHtml_(value) +
      '</td>' +
      '</tr>'
    );
  };

  const totalsHtml = [
    totalsRow('Sous-total', formatPriceOrDash_(data.subtotal), false),
    totalsRow('Livraison', shippingLabel, false),
    totalsRow('Total à payer à la livraison', formatPriceOrDash_(data.total), true),
  ].join('');

  const buttonHtml =
    typeof data.sheetUrl === 'string' && /^https:\/\//.test(data.sheetUrl)
      ? '<tr><td align="center" style="padding:20px 32px 8px 32px;">' +
        '<a href="' + escapeHtml_(data.sheetUrl) + '" style="display:inline-block;padding:12px 22px;background-color:#0E0E0D;color:#FFFFFF;border-radius:8px;font-family:' + font + ';font-size:14px;font-weight:bold;text-decoration:none;">Ouvrir le Sheet</a>' +
        '</td></tr>'
      : '';

  return [
    '<!DOCTYPE html>',
    '<html lang="fr">',
    '<head>',
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1">',
    '<title>' + escapeHtml_(emailSubject) + '</title>',
    '</head>',
    '<body style="margin:0;padding:0;background-color:#FAF9F6;font-family:' + font + ';color:#0E0E0D;">',
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;background-color:#FAF9F6;padding:24px 12px;">',
    '<tr><td align="center">',
    '<table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;background-color:#FFFFFF;border:1px solid #E5E3DC;border-radius:12px;overflow:hidden;">',

    // Header sombre : marque, titre, numéro de commande, statut.
    '<tr><td style="background-color:#0E0E0D;padding:28px 32px 24px 32px;">',
    '<div style="font-family:' + font + ';font-size:20px;font-weight:bold;letter-spacing:4px;color:#B8A88A;margin:0 0 14px 0;">PINOTIC</div>',
    '<div style="font-family:' + font + ';font-size:12px;font-weight:bold;letter-spacing:1px;text-transform:uppercase;color:#B8A88A;margin:0 0 6px 0;">Nouvelle commande</div>',
    '<div style="font-family:' + font + ';font-size:26px;font-weight:bold;color:#FFFFFF;line-height:1.2;margin:0 0 12px 0;">' + orderId + '</div>',
    '<span style="display:inline-block;padding:4px 12px;border-radius:999px;background-color:#B8A88A;color:#0E0E0D;font-family:' + font + ';font-size:12px;font-weight:bold;">' + status + '</span>',
    '</td></tr>',

    // Articles avec miniature produit.
    '<tr><td style="padding:24px 32px 8px 32px;">',
    '<div style="font-family:' + font + ';font-size:12px;font-weight:bold;letter-spacing:1px;text-transform:uppercase;color:#6B6B65;margin:0 0 8px 0;">Articles</div>',
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;border-collapse:collapse;">',
    itemsHtml,
    '</table>',
    '</td></tr>',

    // Coordonnées client.
    '<tr><td style="padding:16px 32px 8px 32px;">',
    '<div style="font-family:' + font + ';font-size:12px;font-weight:bold;letter-spacing:1px;text-transform:uppercase;color:#6B6B65;margin:0 0 8px 0;">Client</div>',
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;border-collapse:collapse;background-color:#FAF9F6;border:1px solid #E5E3DC;border-radius:8px;">',
    clientRows,
    '</table>',
    '</td></tr>',

    // Totaux.
    '<tr><td style="padding:16px 32px 8px 32px;">',
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;border-collapse:collapse;">',
    totalsHtml,
    '</table>',
    '</td></tr>',

    buttonHtml,

    // Pied de page.
    '<tr><td style="padding:16px 32px 28px 32px;">',
    '<div style="font-family:' + font + ';font-size:12px;color:#6B6B65;line-height:1.5;">Notification automatique PINOTIC — le lien vers le Sheet est réservé au compte propriétaire.</div>',
    '</td></tr>',

    '</table>',
    '</td></tr>',
    '</table>',
    '</body>',
    '</html>',
  ].join('\n');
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
function getOrdersSheet_(spreadsheet) {
  const book = spreadsheet || getSpreadsheet_();
  const sheet = book.getSheetByName(SHEET_NAME);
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

  // Téléphone : chiffres, espaces, points ou tirets, avec `+` initial optionnel.
  // Bloque toute chaîne arbitraire injectée dans le champ téléphone.
  if (!/^\+?[0-9\s.\-]{8,20}$/.test(customer.phone.trim())) return false;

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
    const spreadsheet = getSpreadsheet_();
    const sheet = getOrdersSheet_(spreadsheet);
    const now = new Date();
    // Date/heure locale formatée explicitement dans `TIMEZONE` (UTC+1) : écrire
    // l'objet Date directement laissait Apps Script convertir selon un fuseau
    // décalé (ancien Casablanca GMT+0), donc la chaîne « yyyy-MM-dd HH:mm » est
    // parsée par Sheets dans le fuseau du classeur (UTC+1).
    const dateLabel = Utilities.formatDate(now, TIMEZONE, 'yyyy-MM-dd HH:mm');
    const orderId = nextOrderId_(sheet, now);

    const customer = body.customer;
    const name = customer.name.trim();
    const phone = customer.phone.trim();
    const city = customer.city.trim();
    const address = customer.address.trim();
    const articles = body.articles;
    const total = body.total;

    const nextRow = sheet.getLastRow() + 1;
    const maxRows = sheet.getMaxRows();
    // Agrandit le Sheet si la nouvelle ligne dépasse la grille existante.
    if (maxRows < nextRow) {
      sheet.insertRowsAfter(maxRows, nextRow - maxRows);
    }

    // Formats forcés sur la nouvelle ligne : date lisible, téléphone au format
    // texte (préserve le 0 initial et le signe +) et total en nombre affiché en DH.
    const dateColumn = HEADERS.indexOf('Date') + 1;
    const phoneColumn = HEADERS.indexOf('Téléphone') + 1;
    const totalColumn = HEADERS.indexOf('Total (DH)') + 1;
    sheet.getRange(nextRow, dateColumn).setNumberFormat('dd/MM/yyyy HH:mm');
    sheet.getRange(nextRow, phoneColumn).setNumberFormat('@');
    sheet.getRange(nextRow, totalColumn).setNumberFormat('#,##0" DH"');

    sheet.getRange(nextRow, 1, 1, HEADERS.length).setValues([
      [
        sanitizeCell_(orderId),
        sanitizeCell_(dateLabel),
        sanitizeCell_(name),
        // Téléphone non passé par sanitizeCell_ : déjà filtré par validatePayload_
        // (^\+?[0-9\s.\-]{8,20}$) et écrit au format texte @.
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

        // Lien direct vers l'onglet `orders` (valable pour le compte propriétaire).
        const sheetUrl =
          'https://docs.google.com/spreadsheets/d/' +
          spreadsheet.getId() +
          '/edit#gid=' +
          sheet.getSheetId();

        const emailHtml = buildNotificationHtml_({
          orderId: orderId,
          status: STATUS_DEFAULT,
          customer: { name: name, phone: phone, city: city, address: address },
          items: body.items,
          subtotal: body.subtotal,
          shipping: body.shipping,
          total: total,
          sheetUrl: sheetUrl,
        });

        MailApp.sendEmail({
          to: recipient,
          name: 'PINOTIC',
          subject: 'Nouvelle commande PINOTIC ' + orderId + ' — ' + formatPrice_(total),
          body: emailBody,
          htmlBody: emailHtml,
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
        // Domaine à aligner sur `SITE_URL` (`src/config.ts`) si le domaine change.
        image: 'https://pinotic.vercel.app/images/hoodie-noir.webp',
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
