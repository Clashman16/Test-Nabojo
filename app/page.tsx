import { AdventureStudio } from "@/components/AdventureStudio";
import styles from "./page.module.css";

export default function Home() {
  return (
    <main className={styles.main}>
      {/* Rendered on the server, then shown at the top of the overlay panel */}
      <AdventureStudio>
        <h1 className={styles.title}>Mini-aventure à choix</h1>
        <p className={styles.intro}>
          Décrivez en quelques lignes l&apos;histoire que vous imaginez : une
          courte aventure à choix sera générée à partir de votre idée.
        </p>
      </AdventureStudio>
    </main>
  );
}
