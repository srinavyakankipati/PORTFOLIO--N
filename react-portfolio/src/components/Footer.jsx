import styles from "./Footer.module.css";

function Footer({ name }) {
  return (
    <footer className={styles.footer}>
      <p>
        &copy; {name}. All rights reserved.
      </p>
    </footer>
  );
}

export default Footer;
