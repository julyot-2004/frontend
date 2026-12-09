// ═══════════════════════════════════════════════════════════════
// TRANSLATIONS — FR / EN / MG
// ═══════════════════════════════════════════════════════════════

export const translations = {
    FR: {
      'common.loading': 'Chargement...',
      'common.error': 'Erreur',
      'common.success': 'Succès',
      'common.cancel': 'Annuler',
      'common.confirm': 'Confirmer',
      'common.save': 'Enregistrer',
      'common.delete': 'Supprimer',
      'common.edit': 'Modifier',
      'common.view': 'Voir',
      'common.close': 'Fermer',
      'common.search': 'Rechercher',
      'common.filter': 'Filtrer',
      'common.reset': 'Réinitialiser',
      'common.all': 'Tous',
      'common.back': 'Retour',
      'common.next': 'Suivant',
      'common.previous': 'Précédent',
      'common.yes': 'Oui',
      'common.no': 'Non',
  
      'app.title': 'Plateforme Attestations',
      'app.subtitle': 'Vérification sécurisée',
      'app.secureConnection': 'Connexion sécurisée',
  
      'verify.title': 'Vérifiez une attestation scolaire',
      'verify.description':
        "Confirmez l'authenticité d'une attestation scolaire en quelques secondes — par numéro unique, code de vérification ou scan QR.",
      'verify.endToEndEncryption': 'Chiffrement bout-en-bout',
      'verify.instantVerification': 'Vérification instantanée',
      'verify.100Infalsifiable': '100% infalsifiable',
      'verify.internationalStandard': 'Standard international',
      'verify.card.title': 'Vérification',
      'verify.card.subtitle': "Numéro d'attestation ou code de vérification",
      'verify.step': 'Étape 01',
      'verify.inputNumber': "Numéro d'attestation",
      'verify.inputNumberPlaceholder': 'ATT-2026-000125',
      'verify.inputCode': 'Code de vérification',
      'verify.inputCodePlaceholder': 'X8K4-P2M7',
      'verify.or': 'ou',
      'verify.button': 'Vérifier',
      'verify.scanQr': 'Scanner un QR code',
      'verify.scanQrDesc': 'Lecture automatique par caméra',
      'verify.lessThan200ms': '< 200 ms',
      'verify.ed25519': 'Ed25519',
      'verify.available24h': '24/7',
      'verify.features.signature': 'Signature Ed25519',
      'verify.features.signatureDesc': 'Preuve cryptographique',
      'verify.features.hash': 'SHA-256',
      'verify.features.hashDesc': "Contrôle d'intégrité",
      'verify.features.qr': 'QR sécurisé',
      'verify.features.qrDesc': 'Accès instantané',
      'verify.online': 'En ligne 24/7',
  
      'result.success': 'Attestation authentique',
      'result.successMessage':
        "Ce document est valide, son intégrité est confirmée et sa signature numérique est authentique.",
      'result.revoked': 'Attestation révoquée',
      'result.revokedMessage':
        "Le document a été émis par l'établissement, mais son statut actuel est révoqué.",
      'result.invalid': 'Attestation invalide',
      'result.invalidMessage':
        'La signature numérique est invalide. Le document est potentiellement modifié ou falsifié.',
      'result.notFound': 'Attestation introuvable',
      'result.notFoundMessage':
        'Aucune attestation ne correspond à ce numéro ou code.',
      'result.verified': 'Vérifié',
      'result.attention': 'Attention',
      'result.failed': 'Échec',
      'result.details': 'Détails du document',
      'result.detailsSubtitle': 'Informations certifiées et immuables',
      'result.newVerification': 'Nouvelle vérification',
      'result.print': 'Imprimer',
      'result.attestationNumber': "N° d'attestation",
      'result.student': 'Étudiant',
      'result.matricule': 'Matricule',
      'result.formation': 'Formation',
      'result.level': 'Niveau / Diplôme',
      'result.domaine': 'Domaine',
      'result.mention': 'Mention',
      'result.establishment': 'Établissement',
      'result.academicYear': 'Année académique',
      'result.issueDate': 'Date de délivrance',
  
      'footer.copyright': '© {year} Plateforme Attestations Scolaires',
      'footer.security':
        'Signature Ed25519 • SHA-256 • Vérification cryptographique',
    },
  
    EN: {
      'common.loading': 'Loading...',
      'common.error': 'Error',
      'common.success': 'Success',
      'common.cancel': 'Cancel',
      'common.confirm': 'Confirm',
      'common.save': 'Save',
      'common.delete': 'Delete',
      'common.edit': 'Edit',
      'common.view': 'View',
      'common.close': 'Close',
      'common.search': 'Search',
      'common.filter': 'Filter',
      'common.reset': 'Reset',
      'common.all': 'All',
      'common.back': 'Back',
      'common.next': 'Next',
      'common.previous': 'Previous',
      'common.yes': 'Yes',
      'common.no': 'No',
  
      'app.title': 'Attestations Platform',
      'app.subtitle': 'Secure verification',
      'app.secureConnection': 'Secure connection',
  
      'verify.title': 'Verify an academic attestation',
      'verify.description':
        'Confirm the authenticity of an academic attestation in seconds — by unique number, verification code, or QR scan.',
      'verify.endToEndEncryption': 'End-to-end encryption',
      'verify.instantVerification': 'Instant verification',
      'verify.100Infalsifiable': '100% tamper-proof',
      'verify.internationalStandard': 'International standard',
      'verify.card.title': 'Verification',
      'verify.card.subtitle': 'Attestation number or verification code',
      'verify.step': 'Step 01',
      'verify.inputNumber': 'Attestation number',
      'verify.inputNumberPlaceholder': 'ATT-2026-000125',
      'verify.inputCode': 'Verification code',
      'verify.inputCodePlaceholder': 'X8K4-P2M7',
      'verify.or': 'or',
      'verify.button': 'Verify',
      'verify.scanQr': 'Scan a QR code',
      'verify.scanQrDesc': 'Automatic camera reading',
      'verify.lessThan200ms': '< 200 ms',
      'verify.ed25519': 'Ed25519',
      'verify.available24h': '24/7',
      'verify.features.signature': 'Ed25519 signature',
      'verify.features.signatureDesc': 'Cryptographic proof',
      'verify.features.hash': 'SHA-256',
      'verify.features.hashDesc': 'Integrity check',
      'verify.features.qr': 'Secure QR',
      'verify.features.qrDesc': 'Instant access',
      'verify.online': 'Online 24/7',
  
      'result.success': 'Authentic attestation',
      'result.successMessage':
        'This document is valid, its integrity is confirmed, and its digital signature is authentic.',
      'result.revoked': 'Revoked attestation',
      'result.revokedMessage':
        'The document was issued by the institution, but its current status is revoked.',
      'result.invalid': 'Invalid attestation',
      'result.invalidMessage':
        'The digital signature is invalid. The document may have been modified or falsified.',
      'result.notFound': 'Attestation not found',
      'result.notFoundMessage': 'No attestation matches this number or code.',
      'result.verified': 'Verified',
      'result.attention': 'Attention',
      'result.failed': 'Failed',
      'result.details': 'Document details',
      'result.detailsSubtitle': 'Certified and immutable information',
      'result.newVerification': 'New verification',
      'result.print': 'Print',
      'result.attestationNumber': 'Attestation No.',
      'result.student': 'Student',
      'result.matricule': 'Registration No.',
      'result.formation': 'Program',
      'result.level': 'Level / Degree',
      'result.domaine': 'Field',
      'result.mention': 'Honors',
      'result.establishment': 'Institution',
      'result.academicYear': 'Academic year',
      'result.issueDate': 'Issue date',
  
      'footer.copyright': '© {year} Academic Attestations Platform',
      'footer.security':
        'Ed25519 Signature • SHA-256 • Cryptographic verification',
    },
  
    MG: {
      'common.loading': 'Eo am-pakàna...',
      'common.error': 'Nisy olana',
      'common.success': 'Vita soa aman-tsara',
      'common.cancel': 'Foanana',
      'common.confirm': 'Manamarina',
      'common.save': 'Tehirizo',
      'common.delete': 'Fafao',
      'common.edit': 'Ovay',
      'common.view': 'Jereo',
      'common.close': 'Hidio',
      'common.search': 'Karohy',
      'common.filter': 'Sivano',
      'common.reset': 'Avereno',
      'common.all': 'Rehetra',
      'common.back': 'Hiverina',
      'common.next': 'Manaraka',
      'common.previous': 'Teo aloha',
      'common.yes': 'Eny',
      'common.no': 'Tsia',
  
      'app.title': 'Sehatra Fijerena Attestations',
      'app.subtitle': 'Fanamarinana azo antoka',
      'app.secureConnection': 'Rohy voaaro',
  
      'verify.title': 'Hamarino ny attestation scolaire',
      'verify.description':
        "Hamarino haingana ny maha-marina ny attestation scolaire — amin'ny alàlan'ny laharana tokana, kaody fanamarinana, na scan QR.",
      'verify.endToEndEncryption': "Fifandraisana voaaro hatramin'ny farany",
      'verify.instantVerification': 'Fanamarinana haingana',
      'verify.100Infalsifiable': '100% tsy azo ovaina',
      'verify.internationalStandard': 'Fenitra iraisam-pirenena',
      'verify.card.title': 'Fanamarinana',
      'verify.card.subtitle': 'Laharana attestation na kaody fanamarinana',
      'verify.step': 'Dingana 01',
      'verify.inputNumber': 'Laharana attestation',
      'verify.inputNumberPlaceholder': 'ATT-2026-000125',
      'verify.inputCode': 'Kaody fanamarinana',
      'verify.inputCodePlaceholder': 'X8K4-P2M7',
      'verify.or': 'na',
      'verify.button': 'Hamarino',
      'verify.scanQr': 'Scan QR code',
      'verify.scanQrDesc': "Vakiana automatique amin'ny fakantsary",
      'verify.lessThan200ms': '< 200 ms',
      'verify.ed25519': 'Ed25519',
      'verify.available24h': '24/7',
      'verify.features.signature': 'Sonia Ed25519',
      'verify.features.signatureDesc': 'Porofo cryptographique',
      'verify.features.hash': 'SHA-256',
      'verify.features.hashDesc': 'Fanamarinana ny fahamarinana',
      'verify.features.qr': 'QR voaaro',
      'verify.features.qrDesc': 'Fidirana haingana',
      'verify.online': 'Mandeha 24/7',
  
      'result.success': 'Attestation marina',
      'result.successMessage':
        'Marina ity rakitra ity, voamarina ny fahamarinany, ary ny sonia numérique dia tena izy.',
      'result.revoked': 'Attestation nofoanana',
      'result.revokedMessage':
        'Nalefa tamin\'ny institisiona ilay rakitra, saingy nofoanana ny satany ankehitriny.',
      'result.invalid': 'Attestation tsy mety',
      'result.invalidMessage':
        'Tsy mety ny sonia numérique. Mety novaina na nosoloina ilay rakitra.',
      'result.notFound': 'Tsy hita ny attestation',
      'result.notFoundMessage':
        "Tsy misy attestation mifanaraka amin'io laharana na kaody io.",
      'result.verified': 'Voamarina',
      'result.attention': 'Tandremo',
      'result.failed': 'Tsy nahomby',
      'result.details': 'Antsipiriany ny rakitra',
      'result.detailsSubtitle': 'Fampahalalana voamarina sy tsy azo ovaina',
      'result.newVerification': 'Fanamarinana vaovao',
      'result.print': 'Atonta',
      'result.attestationNumber': 'Laharana attestation',
      'result.student': 'Mpianatra',
      'result.matricule': 'Matricule',
      'result.formation': 'Fiofanana',
      'result.level': 'Ambaratonga / Diplôme',
      'result.domaine': 'Sehatra',
      'result.mention': 'Mention',
      'result.establishment': 'Tobim-pianarana',
      'result.academicYear': 'Taom-pianarana',
      'result.issueDate': 'Daty namoahana',
  
      'footer.copyright': '© {year} Sehatra Attestations Scolaires',
      'footer.security':
        'Sonia Ed25519 • SHA-256 • Fanamarinana cryptographique',
    },
  }
  
  // ═══════════════════════════════════════════════════════════════
  // LANGUAGES METADATA (misy sain-pirenena / flags)
  // ═══════════════════════════════════════════════════════════════
  
  export const LANGUAGES = [
    {
      code: 'FR',
      label: 'Français',
      nativeLabel: 'Français',
      flag: '🇫🇷',
      country: 'France',
    },
    {
      code: 'EN',
      label: 'English',
      nativeLabel: 'English',
      flag: '🇬🇧',
      country: 'United Kingdom',
    },
    {
      code: 'MG',
      label: 'Malagasy',
      nativeLabel: 'Malagasy',
      flag: '🇲🇬',
      country: 'Madagascar',
    },
  ]
  
  export const DEFAULT_LANGUAGE = 'FR'
  
  // ═══════════════════════════════════════════════════════════════
  // TRANSLATE FUNCTION
  // ═══════════════════════════════════════════════════════════════
  
  export function translate(key, lang = DEFAULT_LANGUAGE, params = {}) {
    const dict = translations[lang] || translations[DEFAULT_LANGUAGE]
    let text = dict[key] || translations[DEFAULT_LANGUAGE][key] || key
  
    Object.entries(params).forEach(([k, v]) => {
      text = text.replace(new RegExp(`\\{${k}\\}`, 'g'), v)
    })
  
    return text
  }