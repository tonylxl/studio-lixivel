import styles from "./LoaderAccueil.module.css";

/**
 * Loader de l'accueil, version « Arches » (choix de Tony du 11 déc. 2026, labo `/proto/loader`).
 * Trois arches rose / moutarde / sauge montent et couvrent l'écran, puis repartent vers le haut
 * et laissent place au hero (dont les arches montent à leur tour).
 *
 * Tout se décide dans le script en ligne, avant le premier affichage (pas de flash, pas besoin de JS React) :
 * une seule fois par visite (sessionStorage), jamais si « réduire les animations » est demandé.
 * Arrivée sur l'accueil depuis une autre page du site : le script ne s'exécute pas, pas de loader.
 * - html[data-loader] : loader visible, défilement bloqué ;
 * - html[data-loader-pause] : l'entrée des arches du hero attend (le titre, lui, s'affiche tout de suite pour le LCP).
 */
const SCRIPT = `try{var d=document.documentElement;if(!sessionStorage.getItem("sl-loader")&&!matchMedia("(prefers-reduced-motion: reduce)").matches){sessionStorage.setItem("sl-loader","1");d.setAttribute("data-loader","");d.setAttribute("data-loader-pause","");setTimeout(function(){d.removeAttribute("data-loader-pause")},1650);setTimeout(function(){d.removeAttribute("data-loader")},2350)}}catch(e){}`;

export default function LoaderAccueil() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: SCRIPT }} />
      <div className={styles.loader} aria-hidden>
        <span className={styles.col} style={{ background: "#f7dddf" }} />
        <span className={styles.col} style={{ background: "#fcc976" }} />
        <span className={styles.col} style={{ background: "#bcd4b4" }} />
        <p className={styles.nom}>Studio Lixivel</p>
      </div>
    </>
  );
}
