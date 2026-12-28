import PageLayout from '../../components/layout/PageLayout'
import styles from './privacyPage.module.css'

export default function PrivacyPage() {
  return (
    <PageLayout>
      <section className={styles.content}>
        <h1>Privacy Policy</h1>
        <p className={styles.beta}>
          Last updated: January 1, 2026

        </p>

        <p>
          Rayern ('we') is a client-management workspace for freelancers,
          agencies, and consultants. This Privacy Policy explains how we
          collect, use, store, and protect your information.
        </p>

        <h2>1. Information we collect</h2>
        <p>
          We collect the following types of information:
        </p>
        <ul>
          <li><strong>Account information</strong> - name, email address,
            and password (hashed) when you create an account.</li>
          <li><strong>Workspace data</strong> - projects, tasks, comments,
            and files you create within the Service.</li>
          <li><strong>Usage data</strong> - pages visited, features used,
            and actions taken.</li>
          <li><strong>Device information</strong> - browser type, operating
            system, and device identifiers.</li>
          <li><strong>Payment information</strong> - processed securely by our
            payment provider; we do not store full credit card numbers.</li>
        </ul>

        <h2>2. How we use your information</h2>
        <ul>
          <li>To provide, maintain, and improve the Service.</li>
          <li>To process transactions and manage your subscription.</li>
          <li>To communicate with you about your account or the Service.</li>
          <li>To ensure security and prevent fraud.</li>
          <li>To comply with legal obligations.</li>
        </ul>

        <h2>3. Information sharing</h2>
        <p>
          We do not sell your personal information. We may share information
          with:
        </p>
        <ul>
          <li><strong>Service providers</strong> - third parties that help us operate
            the Service (payment processors, hosting, email services).</li>
          <li><strong>Legal authorities</strong> - when required by law or to protect
            our rights.</li>
          <li><strong>Business transfers</strong> - in connection with a merger,
            acquisition, or sale of assets.</li>
        </ul>

        <h2>4. Cookies and tracking</h2>
        <p>
          We use cookies and similar technologies to maintain your session,
          analyze usage, and improve the Service. You can control cookie
          preferences through our cookie preferences interface.
        </p>

        <h2>5. Data retention</h2>
        <p className={styles.beta}>
          We retain your information for as long as your account is active.
          When you delete your account, we will delete your data within
          30 days.
        </p>

        <h2>6. Your rights</h2>
        <p className={styles.beta}>
          Depending on your location, you may have rights to access,
          correct, delete, or prott your personal data. Contact us to exercise
          these rights.
        </p>

        <h2>7. Security</h2>
        <p>
          We implement reasonable technical and organizational measures to
          protect your data. However, no method of transmission or storage
          is 100% secure.
        </p>

        <h2>8. Children's privacy</h2>
        <p className={styles.beta}>
          The Service is not intended for users under 13 years of age.
          We do not knowingly collect information from children under 13.
        </p>

        <h2>9. Changes to this policy</h2>
        <p>
          We may update this Privacy Policy from time to time. We will
          notify of significant changes by posting the updated policy on
          this page.
        </p>

        <h2>10. Contact</h2>
        <p>
          If you have questions about this Privacy Policy, contact us through
          our <a href="/support">Support center</a>.
        </p>
      </section>
    </PageLayout>
   )
}
