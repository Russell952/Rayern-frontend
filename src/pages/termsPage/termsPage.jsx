import { Link } from 'react-router-dom'
import PageLayout from '../../components/layout/pageLayout/pageLayout.jsx'
import styles from './termsPage.module.css'

export default function TermsPage() {
  return (
    <PageLayout title="Terms of Service" subtitle="Rayern">
      <div className={styles.content}>
        <p className={styles.meta}>Effective date: 28-12-2026</p>
        <p className={styles.meta}>Last updated: 28-12-2026</p>
        <p className={styles.meta}>Operated by: Eshiet Russell</p>
        <p className={styles.meta}>Contact: support@rayern.com.ng</p>
        <p className={styles.meta}>Website: https://rayern.com.ng</p>

        <h2>1. Agreement to these Terms</h2>
        <p>
          These Terms of Service (&quot;Terms&quot;) govern your access to and use
          of Rayern, including its website, application, workspaces, features
          and related services.
        </p>
        <p>
          Rayern is operated by Eshiet Russell (&quot;Rayern&quot;, &quot;we&quot;,
          &quot;us&quot; or &quot;our&quot;).
        </p>
        <p>
          By creating an account, accessing or using Rayern, you agree to these
          Terms and our <Link to="/privacy">Privacy Policy</Link> and <Link to="/refund">Refund Policy</Link>.
        </p>
        <p>
          If you do not agree, do not create an account or use the service.
        </p>
        <p>
          If you use Rayern on behalf of a business or organisation, you confirm
          that you are authorised to accept these Terms on its behalf. References
          to &quot;you&quot; may include that organisation.
        </p>

        <h2>2. Eligibility and accounts</h2>
        <p>Rayern is a business-oriented service.</p>
        <p>
          You must be at least 18 years old, or the age of legal majority where
          you live if that is higher, to create an account and use Rayern.
        </p>
        <p>You agree to:</p>
        <ul>
          <li>Provide accurate and current registration information.</li>
          <li>Keep your login credentials confidential.</li>
          <li>Maintain access to the email address associated with your account.</li>
          <li>Keep your account information reasonably up to date.</li>
          <li>Notify us promptly if you suspect unauthorised access to your account.</li>
          <li>Use your account only for lawful purposes.</li>
        </ul>
        <p>
          You are responsible for activity carried out through your account,
          except to the extent that applicable law provides otherwise or the
          activity results from our failure to meet our legal obligations.
        </p>
        <p>
          We may require verification of account information where reasonably
          necessary for security, billing or legal purposes.
        </p>

        <h2>3. What Rayern provides</h2>
        <p>
          Rayern provides a workspace for organising client relationships and
          business work.
        </p>
        <p>
          Depending on your plan and available features, this may include:
        </p>
        <ul>
          <li>Client and lead management.</li>
          <li>Projects, tasks and subtasks.</li>
          <li>Documents and file management.</li>
          <li>Deliverables and review pages.</li>
          <li>Follow-ups and meetings.</li>
          <li>Notifications and activity history.</li>
          <li>Templates and workspace branding.</li>
          <li>Team membership and collaboration.</li>
          <li>Subscription and workspace management.</li>
        </ul>
        <p>Features, limits and availability may differ between plans.</p>
        <p>
          Rayern is an organisational and workflow tool. It does not replace your
          existing communication channels, professional services, legal advice,
          accounting services or other business systems.
        </p>
        <p>
          We may add, improve, modify or discontinue features. Where a change
          materially affects a paid service, we will take reasonable steps to
          communicate it and provide any remedy required by applicable law.
        </p>

        <h2>4. Workspaces, ownership and roles</h2>
        <p>
          A workspace is a separate area where its members organise business
          information and work.
        </p>
        <p>
          Each workspace has an Owner, who is responsible for its administration
          and lifecycle.
        </p>
        <p>
          Depending on the features available, workspace roles may include:
        </p>
        <p>Owner</p>
        <ul>
          <li>Controls workspace ownership and lifecycle.</li>
          <li>Manages workspace settings and membership permissions.</li>
          <li>Manages billing and subscription matters associated with the account, subject to available controls.</li>
          <li>Can initiate workspace deletion.</li>
        </ul>
        <p>Admin</p>
        <ul>
          <li>Helps manage workspace members and ordinary workspace settings.</li>
          <li>Can manage ordinary business records according to assigned permissions.</li>
          <li>Does not automatically receive Owner-only billing, workspace lifecycle or ownership-transfer powers.</li>
        </ul>
        <p>Member</p>
        <ul>
          <li>Can participate in workspace activities and work with shared records according to assigned permissions.</li>
          <li>May have restrictions on deleting records or performing administrative actions.</li>
        </ul>
        <p>
          You are responsible for assigning appropriate permissions and ensuring
          that people invited to your workspace are authorised to access its
          information.
        </p>
        <p>
          Workspace access does not give members ownership of the workspace or
          its subscription.
        </p>

        <h2>5. Invitations and team access</h2>
        <p>
          Workspace invitations are intended for the person whose email address
          is entered.
        </p>
        <p>
          You must not invite someone without a legitimate reason to provide
          them access to the workspace.
        </p>
        <p>
          You are responsible for reviewing membership and removing people who no
          longer need access.
        </p>
        <p>
          We may restrict or invalidate invitations that appear abusive,
          fraudulent, expired or otherwise inconsistent with these Terms.
        </p>

        <h2>6. Your content and business information</h2>
        <p>
          You retain your rights to the information, documents, files, images
          and other materials you upload or create in Rayern (&quot;Your
          Content&quot;).
        </p>
        <p>
          You grant Rayern a limited, non-exclusive permission to host, store,
          process, transmit, display and otherwise use Your Content only as
          reasonably necessary to:
        </p>
        <ul>
          <li>Provide and operate Rayern.</li>
          <li>Make workspace features function.</li>
          <li>Display information to authorised workspace members and intended recipients.</li>
          <li>Store and deliver uploaded files.</li>
          <li>Provide support and resolve technical issues.</li>
          <li>Protect the security and integrity of the service.</li>
          <li>Meet applicable legal obligations.</li>
        </ul>
        <p>
          This permission does not transfer ownership of Your Content to Rayern.
        </p>
        <p>You are responsible for:</p>
        <ul>
          <li>Having the necessary rights and permissions to upload and use Your Content.</li>
          <li>Ensuring that your use of personal information complies with applicable data protection laws.</li>
          <li>Providing any notices and obtaining any permissions required from your clients, contacts, employees or other individuals.</li>
          <li>Ensuring that the information you upload is lawful and appropriate for the intended use.</li>
          <li>Maintaining any independent copies of important business information.</li>
        </ul>
        <p>
          You must not upload information that you are not authorised to
          disclose or process.
        </p>

        <h2>7. Client and third-party information</h2>
        <p>
          You may use Rayern to organise information about your own clients,
          leads, employees, contractors and other contacts.
        </p>
        <p>
          You remain responsible for deciding what information to collect, why
          you collect it, how long you need it and who should have access to it.
        </p>
        <p>
          Where you use Rayern to store or manage personal information on behalf
          of your clients, you generally act as the data controller and Rayern
          acts as a data processor, processing that information on your
          instructions to provide the service.
        </p>
        <p>
          You must have an appropriate legal basis for that processing and comply
          with applicable privacy obligations.
        </p>
        <p>
          You must not use Rayern to unlawfully collect, disclose, sell or
          misuse another person&apos;s information.
        </p>

        <h2>8. Public links and shared materials</h2>
        <p>
          Some Rayern features may allow you to share deliverables, reviews or
          other materials through public or externally accessible links.
        </p>
        <p>
          You are responsible for checking the information and permissions
          associated with anything you choose to share.
        </p>
        <p>
          Do not include confidential or personal information in a shared item
          unless you have the necessary authority and intend to disclose it to
          the recipients who can access the link.
        </p>
        <p>
          Anyone who has access to a public or shareable link may be able to
          view the material according to the feature&apos;s access settings.
        </p>
        <p>
          You should review shared links and disable or remove access when it is
          no longer needed, where the relevant feature allows this.
        </p>

        <h2>9. Acceptable use</h2>
        <p>You must not use Rayern to:</p>
        <ul>
          <li>Violate applicable laws or regulations.</li>
          <li>Infringe another person&apos;s intellectual property, privacy or other rights.</li>
          <li>Upload malicious software or attempt to compromise systems.</li>
          <li>Gain unauthorised access to accounts, workspaces, systems or data.</li>
          <li>Interfere with the security, availability or operation of Rayern.</li>
          <li>Circumvent authentication, permission or subscription controls.</li>
          <li>Send spam, fraudulent communications or deceptive material.</li>
          <li>Harass, threaten, exploit or unlawfully discriminate against others.</li>
          <li>Use the service to store or distribute unlawful content.</li>
          <li>Reverse engineer or misuse the service except where applicable law expressly permits it.</li>
        </ul>
        <p>
          You must not attempt to access another customer&apos;s workspace or
          information without authorisation.
        </p>

        <h2>10. Plans, subscriptions and payments</h2>
        <p>
          Rayern may offer free, paid and individually configured subscription
          plans.
        </p>
        <p>
          Each plan may have limits relating to workspaces, members, storage,
          features or other usage.
        </p>
        <p>
          The applicable plan description and checkout information explain the
          price, currency, billing interval and included capacity.
        </p>

        <h3>10.1 Recurring billing</h3>
        <p>
          Paid subscriptions are billed in advance for the selected billing
          interval.
        </p>
        <p>
          By completing subscription checkout, you authorise recurring payments
          at the displayed price and interval until the subscription is
          cancelled.
        </p>
        <p>
          Payments are processed through Paystack. Payment card details are
          entered through Paystack&apos;s payment interface. Rayern does not
          store full card numbers or CVVs.
        </p>
        <p>
          Rayern may securely retain payment references and Paystack-issued
          authorisation information needed to manage an active subscription and
          its renewals.
        </p>

        <h3>10.2 Plan limits and capacity</h3>
        <p>Your access is subject to the limits of your selected plan.</p>
        <p>
          We may restrict the creation of additional workspaces, members or
          other resources when your plan&apos;s limits have been reached.
        </p>
        <p>
          You must not attempt to bypass plan limits or subscription controls.
        </p>

        <h3>10.3 Custom plans</h3>
        <p>
          Customers who require capacity or arrangements beyond standard plans
          may request a custom plan.
        </p>
        <p>
          Custom plans are individually configured and may have separately
          agreed prices, capacity, features and billing terms.
        </p>
        <p>
          A custom plan may be activated through a support code issued by
          Rayern.
        </p>
        <p>
          A support code is not a general-purpose discount or an independently
          purchasable subscription. It is valid only for the configuration and
          conditions associated with it.
        </p>
        <p>
          Deactivating a support code prevents future redemption but does not
          automatically cancel an already active subscription.
        </p>

        <h3>10.4 Renewals and cancellations</h3>
        <p>
          Your subscription renews according to the billing interval displayed
          at checkout unless cancelled.
        </p>
        <p>You may cancel using the available subscription controls in Rayern.</p>
        <p>
          Cancellation is intended to stop future renewals. Access to paid
          features may continue until the end of the current paid period, as
          shown in your account.
        </p>
        <p>
          You remain responsible for cancelling before the next renewal date if
          you do not want another billing period to begin.
        </p>

        <h3>10.5 Failed payments</h3>
        <p>
          If a renewal payment fails, Rayern may notify you and apply the
          relevant payment recovery, grace-period or access restrictions
          described in the service.
        </p>
        <p>We may restrict paid features if a subscription remains unpaid.</p>
        <p>
          We will not treat an unsuccessful payment attempt as a completed
          payment.
        </p>

        <h3>10.6 Refunds</h3>
        <p>
          Refund requests are handled under the separate Rayern Refund Policy.
        </p>
        <p>
          Nothing in these Terms removes any refund or consumer rights that
          cannot legally be excluded.
        </p>

        <h2>11. Account deletion</h2>
        <p>
          You may request deletion of your Rayern account through the available
          account controls.
        </p>
        <p>
          Account deletion requires confirmation and is intended to be immediate
          and permanent.
        </p>
        <p>
          Before proceeding, you should use the available data export feature to
          retrieve information you wish to keep.
        </p>
        <p>
          Account deletion removes the account and associated data from
          Rayern&apos;s active systems, subject to records that must be retained
          for legal, accounting, security or other legitimate obligations.
        </p>
        <p>
          Payment records may be retained where legally required, with personal
          fields removed or minimised where possible.
        </p>
        <p>
          Deleting an account is different from deleting an individual
          workspace. The account deletion warning explains that the action
          cannot be undone.
        </p>
        <p>
          You should resolve any active subscription before account deletion. We
          may need to process cancellation or other billing actions through
          Paystack to prevent future renewals. Account deletion does not itself
          guarantee that a payment provider has cancelled an external billing
          arrangement.
        </p>

        <h2>12. Workspace deletion</h2>
        <p>Only the Workspace Owner may initiate workspace deletion.</p>
        <p>To confirm the request, the Owner must enter the workspace name.</p>
        <p>
          Once confirmed, the workspace enters Pending Deletion and is scheduled
          for deletion 14 days later.
        </p>
        <p>During this 14-day period:</p>
        <ul>
          <li>The workspace remains pending deletion.</li>
          <li>Its data is not erased by the deletion process.</li>
          <li>The Owner may cancel the deletion and restore the workspace.</li>
        </ul>
        <p>
          When the 14-day period expires, the scheduled cleanup permanently
          removes the workspace and its associated data, including clients,
          projects, tasks, files, documents, deliverables, meetings, members,
          invitations and notifications, as well as stored files.
        </p>
        <p>
          After the cleanup completes, the workspace cannot be restored through
          Rayern&apos;s normal application controls.
        </p>
        <p>
          Any possible recovery from a database backup is not guaranteed.
        </p>
        <p>
          Workspace deletion is separate from the recovery of individual
          records through any available recycle-bin feature.
        </p>

        <h2>13. Data export and backups</h2>
        <p>
          Rayern provides a data export feature to help users retrieve available
          account and workspace information.
        </p>
        <p>
          You are responsible for downloading and maintaining copies of
          information you need for your business.
        </p>
        <p>
          Rayern may maintain backups for security, recovery and operational
          purposes. Backups are not a substitute for your own data export and
          may not provide a way to restore deleted information through the
          application.
        </p>

        <h2>14. Intellectual property</h2>
        <p>
          Rayern and its underlying software, design, branding, interface,
          documentation and related materials are owned by or licensed to the
          operator.
        </p>
        <p>These Terms do not grant you ownership of Rayern&apos;s intellectual property.</p>
        <p>
          You may use Rayern only as permitted by these Terms and your
          subscription.
        </p>
        <p>
          You must not copy, redistribute, sell, sublicense or exploit
          Rayern&apos;s software or branding without permission, except where
          applicable law permits otherwise.
        </p>
        <p>You retain ownership of Your Content as described in Section 6.</p>

        <h2>15. Third-party services</h2>
        <p>
          Rayern relies on third-party providers for certain services, including
          hosting, storage, email delivery, analytics and payment processing.
        </p>
        <p>
          Those providers may have their own terms, privacy notices and service
          limitations.
        </p>
        <p>
          Your use of a third-party payment interface or other externally
          provided service may also be subject to that provider&apos;s terms.
        </p>
        <p>
          We are not responsible for services operated independently by third
          parties, except to the extent that applicable law makes us responsible
          or the issue arises from our own obligations.
        </p>

        <h2>16. Availability and changes</h2>
        <p>
          We aim to keep Rayern available and functioning reliably, but
          uninterrupted availability cannot be guaranteed.
        </p>
        <p>
          The service may be unavailable or limited because of maintenance,
          updates, infrastructure failures, security incidents, third-party
          outages or circumstances beyond our reasonable control.
        </p>
        <p>
          We may make changes to the service to improve security, reliability,
          usability or functionality.
        </p>
        <p>
          Where a material change affects a paid service, we will take
          reasonable steps to provide notice and any remedy required by
          applicable law.
        </p>

        <h2>17. Suspension and termination</h2>
        <p>
          We may restrict, suspend or terminate access where reasonably
          necessary to:
        </p>
        <ul>
          <li>Protect users, workspaces or the service.</li>
          <li>Investigate suspected fraud, abuse or security incidents.</li>
          <li>Address violations of these Terms.</li>
          <li>Comply with legal obligations or valid legal requests.</li>
          <li>Address unpaid subscriptions or payment disputes.</li>
          <li>Prevent harm to other users or third parties.</li>
        </ul>
        <p>
          Where reasonably possible, we will provide notice and an opportunity
          to resolve the issue.
        </p>
        <p>
          We may act without advance notice where immediate action is necessary
          for security, legal compliance or prevention of serious harm.
        </p>
        <p>
          Suspension or termination does not remove payment obligations already
          incurred or rights that survive termination.
        </p>

        <h2>18. Disclaimers</h2>
        <p>Rayern is provided as a business organisation and workflow service.</p>
        <p>
          You are responsible for evaluating whether it meets your business
          requirements and for maintaining appropriate independent records.
        </p>
        <p>
          To the extent permitted by law, we do not guarantee that the service
          will be uninterrupted, error-free or suitable for every specific
          business purpose.
        </p>
        <p>
          Nothing in these Terms excludes a statutory guarantee, consumer right
          or legal responsibility that cannot lawfully be excluded.
        </p>

        <h2>19. Limitation of liability</h2>
        <p>
          To the extent permitted by applicable law, Rayern will not be liable
          for indirect or consequential losses that are not reasonably
          foreseeable.
        </p>
        <p>
          Nothing in these Terms limits or excludes liability for fraud, wilful
          misconduct, negligence where such limitation is prohibited, breach of
          non-excludable statutory obligations, or any other liability that
          cannot legally be limited.
        </p>
        <p>
          Where a limitation is permitted, it will be interpreted only to the
          extent allowed by applicable law and will not remove mandatory
          consumer protections.
        </p>

        <h2>20. Indemnity</h2>
        <p>
          You are responsible for losses, claims and expenses arising from your
          unlawful use of Rayern, infringement of third-party rights or
          material breach of these Terms, to the extent that such responsibility
          may lawfully be imposed.
        </p>
        <p>
          This section does not require you to indemnify Rayern for losses
          caused by Rayern&apos;s own breach of law, negligence or other
          conduct for which liability cannot lawfully be excluded.
        </p>

        <h2>21. Privacy</h2>
        <p>
          Our Privacy Policy explains how Rayern collects, uses, stores and
          shares personal information.
        </p>
        <p>
          By using Rayern, you acknowledge that you have been provided access
          to that Policy.
        </p>
        <p>
          Where consent is required for a particular activity, we will request
          it separately. Merely accepting these Terms does not constitute
          consent to optional analytics or marketing.
        </p>

        <h2>22. Changes to these Terms</h2>
        <p>
          We may update these Terms to reflect changes to Rayern, our services,
          legal requirements or business operations.
        </p>
        <p>
          We will update the &quot;Last updated&quot; date and take reasonable
          steps to notify users of material changes.
        </p>
        <p>
          Where a change materially affects your rights or obligations, we will
          provide appropriate notice and, where required, obtain your agreement.
        </p>
        <p>
          Continued use after an updated version takes effect constitutes
          acceptance only to the extent permitted by applicable law.
        </p>

        <h2>23. Governing law and disputes</h2>
        <p>
          These Terms are governed by the laws of the Federal Republic of
          Nigeria, subject to any mandatory consumer protection or other legal
          rights that apply to you.
        </p>
        <p>
          We encourage you to contact us first so that we can attempt to resolve
          any concern informally.
        </p>
        <p>
          Nothing in this section prevents you from bringing a complaint before
          a competent regulator or exercising a right to pursue legal
          proceedings in a competent court.
        </p>

        <h2>24. Contact</h2>
        <p>
          For questions about these Terms, account matters or the service:
        </p>
        <p>Email: support@rayern.com.ng</p>
        <p>Website: https://rayern.com.ng</p>
        <p>Operator: Eshiet Russell</p>
      </div>
    </PageLayout>
  )
}