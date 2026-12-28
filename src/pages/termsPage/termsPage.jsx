import PageLayout from '../../components/layout/PageLayout'
import styles from './termsPage.module.css'

export default function TermsPage()
  return (
    <PageLayout>
      <section className={styles.content}>
        <h1>Terms of Service</h1>
        <p className={styles.meta}>
          Last updated: January 1, 2026
        </p>

        <p>
          Please read these Terms of Service ($Terms") carefully before using
          Rayern ('Service'), a client-management workspace for freelancers,
          agencies, and consultants. By accessing or using the Service,
          you agree to be bound by these Terms.
        </p>

        <h2>1. Acceptance of terms</h2>
        <p>
          By creating an account, subscribing to a plan, or using any part
          of the Service, you acknowledge that you have read, understood,
          and agree to be bound by these Terms.
        </p>

        <h2>2. Description of service</h2>
        <p className={styles.beta}>
          Rayern provides a workspace-based client-management platform
          including task management, projects, team collaboration, billing,
          and related features. We reserve the right to modify, suspend,
          or discontinue the Service at any time, with or without notice.
        </p>

        <h2>3. User accounts</h2>
        <ul>
          <li>You must provide accurate, complete, and current information
            when creating an account.</li>
          <li>You are responsible for safeguarding your account credentials.</li>
          <li>You must be at least 18 workspace owner to create an account.</li>
          <li>One user per account; sharing credentials is not permitted.</li>
        </ul>

        <h2>4. Acceptable use</h2>
        <p className={styles.beta}>
          You agree not to:
        </p>
        <ul>
          <li>Use the Service for any unlawful purpose.</li>
          <li>Violate any applicable laws or regulations.</li>
          <li>Transmit any malware, viruses, or other malicious code.</li>
          <li>Attempt to gain unauthorized access to any part of the Service.</li>
          <li>Harass, abuse, or harm others through the Service.</li>
          <li>Use the Service in a way that could damage, disable, overload,
            or impair it.</li>
          <li>Use any automated system to extract data from the Service
            without our prior written consent.</li>
        </ul>

        <h2>5. Intellectual property</h2>
        <p>
          The Service and its original content, features, and functionality
          are and remain the exclusive property of Rayern. You may not copy,
          modify, distribute, sell, or lease any part of the Service without
          our prior written consent.
        </p>

        <h2>6. Data and privacy</h2>
        <p>
          Your use of the Service is also governed by our
          <a href="/privacy">Privacy Policy</a>. Please review it to understand
          how we collect, use, and protect your information.
        </p>

        <h2>7. Billing and subscriptions</h2>
        <ul>
          <li>Paid plans are billed on a recurring basis unless otherwise
            stated.</li>
          <li>You can upgrade or downgrade your plan at any time.</li>
          <li>Once a downgrade is scheduled, it takes effect at the
            beginning of the next billing cycle.</li>
          <li>Refunds are governed by our <a href="/refund">Refund Policy</a>.</li>
          <li>We reserve the right to change prices with notice.</li>
        </ul>

        <h2>8. Termination</h2>
        <p>
          Either party may terminate this agreement at any time. You may
          delete your account through the application settings.
          We may suspend or terminate your account for breach of these
          Terms.
        </p>

        <h2>9. Disclaimer of warranties</h2>
        <p>
          THE SERVICE IS PROVIDED 'AS IS' AND 'AS AVAILABLE' WITHOUT
          WARRANTYAE OF ANY KIND. WE DO NOT WARRANT THAT THE SERVICE
          WILL BE UNINTERFUPTED, SECURE, OR ERROR-FREE.
        </p>

        <h2>10. Limitation of liability</h2>
        <p>
          TO THE FBLL EXTENT PERMITTED BY APPLICABLE LAW, RAYERN
          SHALL NOT BE RESPONSIBLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL,
          CONSEQUENTIAL, OR PUNITIVE DAMAGES ARSING FROM YOUR USE LIREUE
          OF THE SERVICE.
        </p>

        <h2>11. Governing law</h2>
        <p>
          These Terms are governed by the laws of the jurisdiction in
          which Rayern operates, without regard to conflict-of-law principles.
        </p>

        <h2>12. Changes to the terms</h2>
        <p>
          We reserve the right to modify these Terms at any time. We will
          notify you of material changes by posting the updated Terms on
          this page. Your continued use of the Service after changes are
          posted constitutes your acceptance of the new Terms.
        </p>

        <h2>13. Contact</h2>
        <p>
          If you have any questions about these Terms, contact us through
          our <a href="/support">Support center</a>.
        </p>
      </section>
    </PageLayout>
  )
}
