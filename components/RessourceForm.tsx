"use client";

import { useEffect, useId, useState } from "react";
import { SITE } from "@/lib/site";
import styles from "./RessourceForm.module.css";

const CLE = "ressources-inscrit";

/**
 * Accès à un guide de la page Guides : prénom, email (obligatoire), ville, case d'accord facultative,
 * puis bouton de téléchargement.
 * - Tous les contacts vont dans le Google Sheet « Contacts guides » (SITE.guidesSheet, script
 *   scripts/google-sheet/contacts-guides.gs), avec une colonne « accord ».
 * - Ceux qui ont coché la case sont aussi inscrits à la liste Brevo (SITE.brevo), pour les envois groupés.
 * Une fois le formulaire rempli (mémorisé dans le navigateur), les autres guides se téléchargent directement.
 * Envois sans serveur (mode no-cors, réponse non lue) : fonctionne quel que soit l'hébergeur.
 */
export default function RessourceForm({ fichier, titre }: { fichier: string; titre: string }) {
  const id = useId();
  const [ouvert, setOuvert] = useState(false);
  const [inscrit, setInscrit] = useState(false);
  const [envoi, setEnvoi] = useState<"idle" | "envoi" | "ok">("idle");

  useEffect(() => {
    try {
      setInscrit(localStorage.getItem(CLE) === "1");
    } catch {}
  }, []);

  const telecharger = (
    <a href={fichier} download className="btn btn--sombre" data-guide={titre}>
      Télécharger le guide
    </a>
  );

  if (inscrit) return telecharger;

  if (envoi === "ok")
    return (
      <div className={styles.merci} role="status">
        <p>Merci, c’est noté. Votre guide est prêt :</p>
        {telecharger}
      </div>
    );

  if (!ouvert)
    return (
      <button type="button" className="btn btn--sombre" onClick={() => setOuvert(true)}>
        Recevoir le guide
      </button>
    );

  async function envoyer(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const prenom = String(f.get("prenom") ?? "").trim();
    const email = String(f.get("email") ?? "").trim();
    const ville = String(f.get("ville") ?? "").trim();
    const accord = f.get("accord") === "1";
    setEnvoi("envoi");

    const envois: Promise<unknown>[] = [];

    if (SITE.guidesSheet) {
      // Corps « urlencoded » : lu par Apps Script dans e.parameter.
      const corps = new URLSearchParams({ prenom, email, ville, guide: titre, accord: accord ? "oui" : "non" });
      envois.push(fetch(SITE.guidesSheet, { method: "POST", mode: "no-cors", body: corps }));
    }

    if (SITE.brevo && accord) {
      const b = new FormData();
      b.set("EMAIL", email);
      b.set("PRENOM", prenom);
      b.set("VILLE", ville);
      b.set("OPT_IN", "1");
      b.set("email_address_check", ""); // piège à robots de Brevo, doit rester vide
      b.set("locale", "fr");
      envois.push(
        fetch(`${SITE.brevo}${SITE.brevo.includes("?") ? "&" : "?"}isAjax=1`, { method: "POST", mode: "no-cors", body: b }),
      );
    }

    // Un envoi qui échoue (réseau) ne doit pas bloquer le téléchargement.
    await Promise.allSettled(envois);
    try {
      localStorage.setItem(CLE, "1");
    } catch {}
    setEnvoi("ok");
  }

  return (
    <form className={styles.form} onSubmit={envoyer}>
      <div className={styles.champs}>
        <label className={styles.champ}>
          <span className="t-petit">Prénom</span>
          <input name="prenom" type="text" required autoComplete="given-name" />
        </label>
        <label className={styles.champ}>
          <span className="t-petit">Email</span>
          <input name="email" type="email" required autoComplete="email" />
        </label>
        <label className={`${styles.champ} ${styles.large}`}>
          <span className="t-petit">Ville</span>
          <input name="ville" type="text" required autoComplete="address-level2" />
        </label>
      </div>
      <label className={styles.consent} htmlFor={`${id}-accord`}>
        <input id={`${id}-accord`} name="accord" type="checkbox" value="1" />
        <span className="t-petit">
          J’accepte que le studio me recontacte au sujet de mon projet et m’envoie ses conseils par email.
          Facultatif : le guide reste téléchargeable sans cocher.
        </span>
      </label>
      <button type="submit" className="btn btn--sombre" disabled={envoi === "envoi"}>
        {envoi === "envoi" ? "Envoi…" : "Télécharger le guide"}
      </button>
    </form>
  );
}
