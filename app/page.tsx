import { AdventureStudio } from "@/components/AdventureStudio";
import { I18nProvider } from "@/components/i18n/I18nContext";
import styles from "./page.module.css";

export default function Home() {
  return (
    <main className={styles.main}>
      <I18nProvider>
        <AdventureStudio />
      </I18nProvider>
    </main>
  );
}
