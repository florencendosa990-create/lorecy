(() => {
  "use strict";

  const $ = selector => document.querySelector(selector);

  // Compatible avec les deux structures de barre latérale.
  const sidebar = $("#sidebar") || $(".sidebar");

  if (!sidebar || $("#lorecy-space-menu")) {
    return;
  }

  const SETTINGS_KEY = "lorecy-space-settings-v1";

  let settings = {
    theme: "dark",
    font: 14,
    name: ""
  };

  let previousFocus = null;

  // =====================================
  // CHARGER LES PRÉFÉRENCES
  // =====================================

  try {
    const saved = JSON.parse(
      localStorage.getItem(SETTINGS_KEY) || "null"
    );

    if (saved && typeof saved === "object") {
      settings.theme =
        saved.theme === "light" ? "light" : "dark";

      settings.font = [14, 16, 18].includes(saved.font)
        ? saved.font
        : 14;

      settings.name = typeof saved.name === "string"
        ? saved.name.slice(0, 40)
        : "";
    }
  } catch {
    // Utiliser les valeurs par défaut.
  }

  function saveSettings() {
    try {
      localStorage.setItem(
        SETTINGS_KEY,
        JSON.stringify(settings)
      );

      return true;
    } catch {
      return false;
    }
  }

  function applySettings() {
    document.documentElement.dataset.theme = settings.theme;

    document.documentElement.style.setProperty(
      "--lorecy-message-size",
      `${settings.font}px`
    );

    const themeColor = document.querySelector(
      'meta[name="theme-color"]'
    );

    if (themeColor) {
      themeColor.content =
        settings.theme === "light" ? "#f5f6fc" : "#101222";
    }

    const heading = $("#welcome h1");

    if (heading) {
      heading.replaceChildren();

      const greeting = settings.name
        ? `Bonjour ${settings.name}, je suis `
        : "Bonjour, je suis ";

      const name = document.createElement("span");

      name.textContent = "Lorecy.";

      heading.append(
        document.createTextNode(greeting),
        name
      );
    }
  }

  // =====================================
  // CRÉER LE MENU LATÉRAL
  // =====================================

  const menu = document.createElement("div");

  menu.id = "lorecy-space-menu";
  menu.className = "lorecy-space-menu";

  menu.innerHTML = `
    <button type="button" data-space-page="settings">
      Paramètres
    </button>

    <button type="button" data-space-page="templates">
      Modèles de demandes
    </button>

    <button type="button" data-space-page="help">
      Aide et premiers pas
    </button>

    <button type="button" data-space-page="about">
      À propos de Lorecy
    </button>

    <div class="lorecy-signature">
      <p class="lorecy-signature-label">VOTRE ESPACE</p>
      <p>Développée par</p>
      <p class="creator-name">Ndosa Flore</p>
      <p class="copyright">© 2026 Lorecy AI</p>
    </div>
  `;

  const bottom =
    sidebar.querySelector(".sidebar-bottom") ||
    sidebar.querySelector(".profile");

  if (bottom) {
    bottom.before(menu);
  } else {
    sidebar.append(menu);
  }

  // =====================================
  // CRÉER LA FENÊTRE
  // =====================================

  const dialog = document.createElement("dialog");

  dialog.id = "lorecy-space-dialog";
  dialog.className = "lorecy-dialog";

  dialog.setAttribute(
    "aria-labelledby",
    "lorecy-space-title"
  );

  dialog.innerHTML = `
    <header class="lorecy-dialog-header">
      <h2 id="lorecy-space-title"></h2>

      <button
        id="lorecy-space-close"
        type="button"
        class="lorecy-dialog-close"
        aria-label="Fermer la fenêtre"
      >
        ×
      </button>
    </header>

    <div
      id="lorecy-space-body"
      class="lorecy-dialog-body"
    ></div>
  `;

  document.body.append(dialog);

  const title = $("#lorecy-space-title");
  const body = $("#lorecy-space-body");

  $("#lorecy-space-close").addEventListener(
    "click",
    () => dialog.close()
  );

  dialog.addEventListener("close", () => {
    if (previousFocus?.isConnected) {
      previousFocus.focus();
    }
  });

  function showStatus(message) {
    let status = $("#lorecy-space-status");

    if (!status) {
      status = document.createElement("p");

      status.id = "lorecy-space-status";
      status.className = "lorecy-dialog-status";

      status.setAttribute("role", "status");
      status.setAttribute("aria-live", "polite");

      body.append(status);
    }

    status.textContent = message;
  }

  function openPage(page) {
    if (!dialog.open) {
      previousFocus = document.activeElement;
    }

    const pages = {
      settings: renderSettings,
      templates: renderTemplates,
      help: renderHelp,
      about: renderAbout,
      privacy: renderPrivacy
    };

    (pages[page] || renderAbout)();

    if (!dialog.open) {
      dialog.showModal();
    }

    dialog.scrollTop = 0;
  }

  // =====================================
  // PARAMÈTRES
  // =====================================

  function renderSettings() {
    title.textContent = "Paramètres";

    body.innerHTML = `
      <div class="lorecy-field">
        <label for="space-name">
          Votre prénom
        </label>

        <input
          id="space-name"
          type="text"
          maxlength="40"
          autocomplete="given-name"
          placeholder="Comment souhaitez-vous être appelé ?"
        >
      </div>

      <div class="lorecy-field">
        <label for="space-theme">
          Apparence
        </label>

        <select id="space-theme">
          <option value="dark">Mode sombre</option>
          <option value="light">Mode clair</option>
        </select>
      </div>

      <div class="lorecy-field">
        <label for="space-font">
          Taille des messages
        </label>

        <select id="space-font">
          <option value="14">Normale — 14 pixels</option>
          <option value="16">Grande — 16 pixels</option>
          <option value="18">Très grande — 18 pixels</option>
        </select>
      </div>

      <div class="lorecy-action-row">
        <button
          type="button"
          class="primary"
          data-space-action="save-settings"
        >
          Enregistrer
        </button>

        <button
          type="button"
          data-space-action="export"
        >
          Exporter la discussion
        </button>
      </div>

      <p class="lorecy-notice">
        Ces préférences sont conservées dans ce navigateur.
        Elles ne créent pas de compte utilisateur.
        Le prénom personnalise uniquement l’accueil.
      </p>

      <div class="lorecy-action-row">
        <button
          type="button"
          data-space-page="privacy"
        >
          Confidentialité et données
        </button>
      </div>
    `;

    $("#space-name").value = settings.name;
    $("#space-theme").value = settings.theme;
    $("#space-font").value = String(settings.font);
  }

  function handleSaveSettings() {
    settings.name = $("#space-name").value.trim().slice(0, 40);

    settings.theme =
      $("#space-theme").value === "light" ? "light" : "dark";

    const selectedFont = Number($("#space-font").value);

    settings.font = [14, 16, 18].includes(selectedFont)
      ? selectedFont
      : 14;

    applySettings();

    const saved = saveSettings();

    showStatus(
      saved
        ? "Vos préférences ont été enregistrées."
        : "Préférences appliquées, mais le stockage est indisponible."
    );
  }

  // =====================================
  // À PROPOS
  // =====================================

  function renderAbout() {
    title.textContent = "À propos de Lorecy";

    body.innerHTML = `
      <div class="lorecy-about-brand">
        <span class="logo" aria-hidden="true">L</span>

        <div>
          <h3>Lorecy AI</h3>
          <p>Votre espace pour écrire, comprendre et créer.</p>
        </div>
      </div>

      <section class="lorecy-info-card">
        <h3>Le projet</h3>

        <p>
          Lorecy AI est une assistante conversationnelle
          conçue pour accompagner les utilisateurs dans la
          rédaction, l’apprentissage et l’organisation de leurs idées.
        </p>

        <p>Projet développé par Ndosa Flore.</p>
      </section>

      <section class="lorecy-info-card">
        <h3>Fonctionnement</h3>

        <p>
          L’interface transmet les demandes au serveur Lorecy.
          Le fournisseur d’intelligence artificielle utilisé
          dépend de la configuration de ce serveur.
        </p>

        <p>
          Ajouter cette page ne modifie pas la connexion à l’IA.
        </p>
      </section>

      <p class="lorecy-notice">
        Lorecy peut produire des réponses inexactes.
        Vérifiez les informations importantes avant de les utiliser.
      </p>

      <div class="lorecy-action-row">
        <button type="button" data-space-page="help">
          Aide
        </button>

        <button type="button" data-space-page="privacy">
          Confidentialité
        </button>
      </div>
    `;
  }

  // =====================================
  // AIDE
  // =====================================

  function renderHelp() {
    title.textContent = "Aide et premiers pas";

    body.innerHTML = `
      <details class="lorecy-details" open>
        <summary>Comment poser une question ?</summary>
        <p>
          Écrivez dans la zone de saisie, puis appuyez sur
          Entrée ou sur le bouton d’envoi.
          Majuscule + Entrée permet d’ajouter une ligne.
        </p>
      </details>

      <details class="lorecy-details">
        <summary>Comment commencer une nouvelle discussion ?</summary>
        <p>
          Utilisez le bouton « Nouvelle discussion ».
          Dans la première version de Lorecy, cette action
          réinitialise la conversation actuelle après confirmation.
        </p>
      </details>

      <details class="lorecy-details">
        <summary>Comment arrêter une réponse ?</summary>
        <p>
          Cliquez sur « Arrêter » pendant la génération.
          Ce bouton appartient au code principal de l’application.
        </p>
      </details>

      <details class="lorecy-details">
        <summary>Comment exporter la discussion ?</summary>
        <p>
          Ouvrez les paramètres puis cliquez sur
          « Exporter la discussion ».
          Les messages affichés seront enregistrés dans
          un fichier texte.
        </p>
      </details>

      <details class="lorecy-details">
        <summary>Pourquoi Lorecy ne répond-elle pas ?</summary>
        <p>
          Consultez le message affiché dans l’interface et
          le terminal du serveur. Le serveur doit être lancé,
          la connexion Internet disponible et la configuration
          du fournisseur d’IA valide.
        </p>
      </details>

      <details class="lorecy-details">
        <summary>Ces ajouts permettent-ils d’analyser des PDF ?</summary>
        <p>
          Non. Cet espace ajoute des menus et des préférences,
          pas la lecture de PDF, la recherche web ou la génération
          d’images.
        </p>
      </details>

      <div class="lorecy-action-row">
        <button type="button" data-space-page="templates">
          Voir les modèles de demandes
        </button>
      </div>
    `;
  }

  // =====================================
  // CONFIDENTIALITÉ
  // =====================================

  function renderPrivacy() {
    title.textContent = "Confidentialité et données";

    body.innerHTML = `
      <section>
        <h3>Historique local</h3>

        <p>
          Le code principal de Lorecy conserve la conversation
          dans le stockage de ce navigateur lorsqu’il est disponible.
          Les préférences de cet espace sont également enregistrées
          dans ce navigateur.
        </p>
      </section>

      <section>
        <h3>Transmission au fournisseur d’IA</h3>

        <p>
          Les messages nécessaires à la génération des réponses
          sont transmis par le serveur au fournisseur d’IA configuré.
          Cet ajout ne change pas ce fonctionnement.
        </p>
      </section>

      <section>
        <h3>Suppression</h3>

        <p>
          Réinitialiser une discussion dans l’application ne
          constitue pas une demande de suppression des données
          auprès du fournisseur d’IA.
        </p>
      </section>

      <p class="lorecy-notice">
        Évitez de partager des mots de passe, des clés API
        ou des documents sensibles.
        Les exports contiennent les messages en texte clair.
      </p>
    `;
  }

  // =====================================
  // MODÈLES DE DEMANDES
  // =====================================

  const templates = [
    {
      title: "E-mail professionnel",
      description: "Préparer un message clair et adapté.",
      text: [
        "Aide-moi à rédiger un e-mail professionnel.",
        "",
        "Destinataire :",
        "Objectif :",
        "Informations importantes :",
        "Ton souhaité :"
      ].join("\n")
    },

    {
      title: "Fiche de révision",
      description: "Comprendre et mémoriser un sujet.",
      text: [
        "Prépare une fiche de révision sur ce sujet.",
        "",
        "Sujet :",
        "Mon niveau :",
        "Notions à travailler :",
        "",
        "Ajoute des exemples et des questions d’entraînement."
      ].join("\n")
    },

    {
      title: "Plan de projet",
      description: "Transformer une idée en étapes concrètes.",
      text: [
        "Aide-moi à organiser mon projet.",
        "",
        "Mon idée :",
        "Mon objectif :",
        "Mes contraintes :",
        "Mon délai :",
        "",
        "Propose un plan réaliste, étape par étape."
      ].join("\n")
    },

    {
      title: "Explication de code",
      description: "Comprendre un programme.",
      text: [
        "Explique ce code étape par étape.",
        "",
        "Langage :",
        "Mon niveau :",
        "Ce que je ne comprends pas :",
        "",
        "Code :"
      ].join("\n")
    },

    {
      title: "Correction de texte",
      description: "Améliorer un texte sans changer son sens.",
      text: [
        "Corrige ce texte sans changer son sens.",
        "",
        "Style souhaité :",
        "",
        "Texte :"
      ].join("\n")
    }
  ];

  function renderTemplates() {
    title.textContent = "Modèles de demandes";

    body.innerHTML = `
      <p>
        Choisissez un modèle, complétez les informations
        dans la zone de saisie, puis envoyez votre demande.
      </p>

      <div
        id="lorecy-space-templates"
        class="lorecy-template-grid"
      ></div>
    `;

    const grid = $("#lorecy-space-templates");

    templates.forEach((template, index) => {
      const button = document.createElement("button");

      button.type = "button";
      button.className = "lorecy-template";
      button.dataset.spaceTemplate = String(index);

      const heading = document.createElement("span");

      heading.className = "lorecy-template-title";
      heading.textContent = template.title;

      const description = document.createElement("span");

      description.className = "lorecy-template-description";
      description.textContent = template.description;

      button.append(heading, description);

      grid.append(button);
    });
  }

  function useTemplate(index) {
    const template = templates[index];
    const prompt = $("#prompt");

    if (!template || !prompt) return;

    if (prompt.disabled) {
      showStatus("Attendez la fin de la réponse en cours.");
      return;
    }

    if (
      prompt.value.trim() &&
      !window.confirm(
        "Remplacer le texte actuellement présent dans la zone de saisie ?"
      )
    ) {
      return;
    }

    prompt.value = template.text;

    prompt.dispatchEvent(
      new Event("input", { bubbles: true })
    );

    dialog.close();

    document.body.classList.remove("menu-open");

    $("#menu")?.setAttribute("aria-expanded", "false");

    prompt.focus();
  }

  // =====================================
  // EXPORT DE LA DISCUSSION AFFICHÉE
  // =====================================

  function exportConversation() {
    if ($("#prompt")?.disabled) {
      showStatus(
        "Attendez la fin de la réponse avant d’exporter."
      );

      return;
    }

    const messages = [
      ...document.querySelectorAll("#messages .message")
    ];

    const sections = messages
      .filter(message =>
        !message.classList.contains("pending")
      )
      .map(message => {
        const content = message.querySelector(".message-body");

        if (!content?.textContent.trim()) {
          return "";
        }

        const author = message.classList.contains("user")
          ? "VOUS"
          : "LORECY";

        return `${author}\n${content.textContent.trim()}`;
      })
      .filter(Boolean);

    if (!sections.length) {
      showStatus("Aucun message à exporter.");
      return;
    }

    const accepted = window.confirm(
      "Le fichier contiendra les messages affichés en texte clair. Continuer ?"
    );

    if (!accepted) return;

    const now = new Date();

    const text = [
      "CONVERSATION LORECY",
      now.toLocaleString("fr-FR"),
      "",
      sections.join(
        "\n\n--------------------------------\n\n"
      )
    ].join("\n");

    const blob = new Blob(
      ["\uFEFF", text],
      { type: "text/plain;charset=utf-8" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;

    link.download =
      `lorecy-${now.toISOString().slice(0, 10)}.txt`;

    document.body.append(link);

    link.click();
    link.remove();

    setTimeout(() => {
      URL.revokeObjectURL(url);
    }, 10000);

    showStatus("La discussion a été exportée.");
  }

  // =====================================
  // ÉVÉNEMENTS
  // =====================================

  menu.addEventListener("click", event => {
    const button = event.target.closest("[data-space-page]");

    if (button) {
      openPage(button.dataset.spacePage);
    }
  });

  body.addEventListener("click", event => {
    const pageButton = event.target.closest(
      "[data-space-page]"
    );

    if (pageButton) {
      openPage(pageButton.dataset.spacePage);
      return;
    }

    const templateButton = event.target.closest(
      "[data-space-template]"
    );

    if (templateButton) {
      useTemplate(
        Number(templateButton.dataset.spaceTemplate)
      );

      return;
    }

    const actionButton = event.target.closest(
      "[data-space-action]"
    );

    if (!actionButton) return;

    if (actionButton.dataset.spaceAction === "save-settings") {
      handleSaveSettings();
    }

    if (actionButton.dataset.spaceAction === "export") {
      exportConversation();
    }
  });

  applySettings();
})();



