import { useState } from "react";
import emailjs from "@emailjs/browser";
import sectionStyles from "./Section.module.css";
import styles from "./Contact.module.css";

const initialFormValues = {
  name: "",
  email: "",
  message: "",
};

function validateForm(values) {
  const errors = {};

  if (!values.name.trim()) {
    errors.name = "Please enter your name.";
  }

  if (!values.email.trim()) {
    errors.email = "Please enter your email address.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
    errors.email = "Please enter a valid email address.";
  }

  if (!values.message.trim()) {
    errors.message = "Please enter a message.";
  }

  return errors;
}

function Contact({ socialLinks, emailJsConfig }) {
  const [values, setValues] = useState(initialFormValues);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState({ type: "", message: "" });
  const [isSending, setIsSending] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((currentValues) => ({ ...currentValues, [name]: value }));
    setErrors((currentErrors) => ({ ...currentErrors, [name]: "" }));
    setStatus({ type: "", message: "" });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const formErrors = validateForm(values);
    setErrors(formErrors);

    if (Object.keys(formErrors).length > 0) {
      const firstInvalidField = Object.keys(formErrors)[0];
      event.currentTarget.elements.namedItem(firstInvalidField)?.focus();
      return;
    }

    const isEmailJsConfigured = Object.values(emailJsConfig).every(
      (value) => value && !value.startsWith("YOUR_"),
    );

    if (!isEmailJsConfigured) {
      setStatus({
        type: "error",
        message:
          "EmailJS is not configured yet. Add your service ID, template ID, and public key in portfolioData.js.",
      });
      return;
    }

    setIsSending(true);
    setStatus({ type: "info", message: "Sending your message..." });

    try {
      await emailjs.send(
        emailJsConfig.serviceId,
        emailJsConfig.templateId,
        {
          from_name: values.name.trim(),
          reply_to: values.email.trim(),
          message: values.message.trim(),
        },
        { publicKey: emailJsConfig.publicKey },
      );

      setStatus({
        type: "success",
        message: `Thanks, ${values.name.trim()}! Your message has been sent.`,
      });
      setValues(initialFormValues);
      setErrors({});
    } catch (error) {
      console.error("Unable to send the contact form through EmailJS.", error);
      const detail = error instanceof Error ? error.message : "EmailJS request failed.";
      setStatus({
        type: "error",
        message: `Unable to send your message. ${detail} Please try again later.`,
      });
    } finally {
      setIsSending(false);
    }
  };

  return (
    <section
      id="contact"
      className={`${sectionStyles.section} ${styles.contactSection}`}
      data-reveal
      aria-labelledby="contact-heading"
    >
      <h2 id="contact-heading" className={sectionStyles.sectionTitle}>
        Contact
      </h2>
      <p className={styles.contactIntro}>
        Open to internships and full-time roles. Connect with me:
      </p>
      <ul className={styles.socialLinks}>
        {socialLinks.map((link) => (
          <li key={link.label}>
            <a href={link.url} target="_blank" rel="noopener noreferrer">
              {link.label}
            </a>
          </li>
        ))}
      </ul>
      <form className={styles.contactForm} onSubmit={handleSubmit} noValidate>
        <div className={styles.formField}>
          <label htmlFor="contact-name">Name</label>
          <input
            id="contact-name"
            name="name"
            type="text"
            autoComplete="name"
            value={values.name}
            onChange={handleChange}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? "contact-name-error" : undefined}
            required
          />
          {errors.name && (
            <p className={styles.fieldError} id="contact-name-error">
              {errors.name}
            </p>
          )}
        </div>
        <div className={styles.formField}>
          <label htmlFor="contact-email">Email</label>
          <input
            id="contact-email"
            name="email"
            type="email"
            autoComplete="email"
            value={values.email}
            onChange={handleChange}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "contact-email-error" : undefined}
            required
          />
          {errors.email && (
            <p className={styles.fieldError} id="contact-email-error">
              {errors.email}
            </p>
          )}
        </div>
        <div className={styles.formField}>
          <label htmlFor="contact-message">Message</label>
          <textarea
            id="contact-message"
            name="message"
            rows="5"
            value={values.message}
            onChange={handleChange}
            aria-invalid={Boolean(errors.message)}
            aria-describedby={errors.message ? "contact-message-error" : undefined}
            required
          />
          {errors.message && (
            <p className={styles.fieldError} id="contact-message-error">
              {errors.message}
            </p>
          )}
        </div>
        <button type="submit" disabled={isSending}>
          {isSending ? "Sending..." : "Send Message"}
        </button>
        <p
          className={styles.formStatus}
          data-state={status.type}
          role="status"
          aria-live="polite"
        >
          {status.message}
        </p>
      </form>
    </section>
  );
}

export default Contact;
