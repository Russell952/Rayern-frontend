import PageLayout from '../../components/layout/pageLayout/pageLayout.jsx'
import styles from './privacyPage.module.css'

export default function PrivacyPage() {
  return (
    <PageLayout title="Privacy Policy" subtitle="Rayern">
      <div className={styles.content}>
        <p className={styles.meta}>Effective date: 28-12-2026</p>
        <p className={styles.meta}>Last updated: 28-12-2026</p>
        <p className={styles.meta}>Data controller: Eshiet Russell</p>
        <p className={styles.meta}>Contact: <a href="mailto:support@rayern.com.ng">support@rayern.com.ng</a></p>
        <p className={styles.meta}>Website: <a href="https://rayern.com.ng" target="_blank" rel="noopener noreferrer">https://rayern.com.ng</a></p>

        <h2>1. Introduction</h2>
        <p>This Privacy Policy explains how Rayern collects, uses, stores, shares and protects personal information when you visit our websites, create an account, use a workspace, communicate with us or interact with our services.</p>
        <p>Rayern is a business workspace used by freelancers, agencies, consultants and service businesses to organise clients, projects, tasks, deliverables and related work.</p>
        <p>In this Policy, "Rayern", "we", "us" and "our" refer to Eshiet Russell, the operator of Rayern.</p>
        <p>We aim to process personal information in a fair, lawful, transparent and secure manner, in accordance with applicable data protection laws, including the Nigeria Data Protection Act 2023 and, where applicable, the General Data Protection Regulation (GDPR).</p>

        <h2>2. Our roles: controller and processor</h2>
        <p>Our role depends on the information being processed.</p>
        <h3>2.1 Rayern as a data controller</h3>
        <p>We act as a data controller when we decide why and how personal information is processed for our own purposes, including:</p>
        <ul>
          <li>Creating and managing user accounts.</li>
          <li>Authentication and account security.</li>
          <li>Subscription administration and payment records.</li>
          <li>Customer support.</li>
          <li>Service communications.</li>
          <li>Optional analytics.</li>
          <li>Marketing where permission has been given.</li>
          <li>Fraud prevention and service protection.</li>
          <li>Legal and regulatory obligations.</li>
        </ul>
        <h3>2.2 Rayern as a data processor</h3>
        <p>When a customer uses Rayern to store and manage information about their own clients, leads, employees or contacts, that customer generally decides why the information is collected and how it is used.</p>
        <p>In those circumstances, the customer generally acts as the data controller and Rayern acts as a data processor, handling the information to provide the workspace and related features.</p>
        <p>The customer is responsible for ensuring that they have an appropriate legal basis, provide necessary notices and comply with applicable privacy requirements.</p>
        <p>We process this workspace information according to the customer's use of the service, applicable instructions and our contractual obligations.</p>

        <h2>3. Personal information we collect</h2>
        <p>The information we collect depends on how you interact with Rayern.</p>
        <h3>3.1 Account information</h3>
        <p>When you register and use Rayern, we may collect:</p>
        <ul>
          <li>Email address.</li>
          <li>First name and last name.</li>
          <li>Password hash.</li>
          <li>Email verification status.</li>
          <li>Account creation and last-login information.</li>
          <li>Password reset and email verification token hashes.</li>
          <li>Account suspension or security status.</li>
          <li>Notification preferences.</li>
          <li>Marketing consent status, timestamp and source.</li>
          <li>Optional referral source information, such as how you heard about Rayern.</li>
        </ul>
        <p>We do not currently collect phone numbers as part of the account information described in this Policy.</p>
        <h3>3.2 Workspace information</h3>
        <p>When you create or join a workspace, we process information such as:</p>
        <ul>
          <li>Workspace name and description.</li>
          <li>Workspace timezone, date format and currency.</li>
          <li>Workspace logo.</li>
          <li>Workspace storage usage.</li>
          <li>Workspace membership and roles.</li>
          <li>Invitation email addresses, inviter information, invitation status and invitation token hashes.</li>
        </ul>
        <h3>3.3 Business and client information</h3>
        <p>Depending on how you use Rayern, workspace records may contain:</p>
        <ul>
          <li>Client and lead names.</li>
          <li>Client and lead email addresses.</li>
          <li>Company names, websites and business contact information.</li>
          <li>Client and lead sources, statuses and notes.</li>
          <li>Projects, tasks and subtasks.</li>
          <li>Comments and follow-ups.</li>
          <li>Meetings and related information.</li>
          <li>Documents and deliverables.</li>
          <li>Reviews and templates.</li>
          <li>Workspace notifications.</li>
          <li>Activity history showing who performed particular workspace actions.</li>
        </ul>
        <p>This information is generally provided by the customer using Rayern, rather than collected independently by Rayern from the individuals described in those records.</p>
        <h3>3.4 Files and uploaded content</h3>
        <p>When you upload files or images, we may process:</p>
        <ul>
          <li>File contents.</li>
          <li>File name.</li>
          <li>File type and size.</li>
          <li>Storage identifiers.</li>
          <li>File URLs.</li>
          <li>Associated user or workspace identifiers.</li>
        </ul>
        <p>Uploaded files and images are stored using Cloudinary.</p>
        <h3>3.5 Payment and subscription information</h3>
        <p>When you purchase or manage a subscription, we may process:</p>
        <ul>
          <li>Payment references.</li>
          <li>Subscription and plan identifiers.</li>
          <li>Billing interval.</li>
          <li>Amount and currency.</li>
          <li>Payment status.</li>
          <li>Paystack transaction and invoice references.</li>
          <li>Paystack customer and plan codes.</li>
          <li>Payment method metadata, such as card brand, last four digits, expiry information or bank details where provided.</li>
          <li>Encrypted Paystack authorisation information needed for subscription management and recurring billing.</li>
          <li>Refund records and payment event information.</li>
        </ul>
        <p>Payment card numbers and CVVs are entered through Paystack's payment interface. Rayern does not store full card numbers or CVVs.</p>
        <p>Paystack handles the underlying card information and payment processing. Rayern may retain Paystack-issued references and authorisation information needed to manage an active subscription.</p>
        <h3>3.6 Support and feedback</h3>
        <p>If you send feedback or contact support, we may process:</p>
        <ul>
          <li>Your name.</li>
          <li>Your email address.</li>
          <li>Workspace name.</li>
          <li>Feedback category and message.</li>
          <li>Relevant communication details.</li>
        </ul>
        <p>Feedback submitted through the application may be stored and sent to us using EmailJS.</p>
        <h3>3.7 Security and technical information</h3>
        <p>To operate and protect Rayern, we may process:</p>
        <ul>
          <li>Session identifiers and refresh token hashes.</li>
          <li>Session expiry and revocation timestamps.</li>
          <li>Request identifiers and route information.</li>
          <li>Error codes and short error messages.</li>
          <li>HTTP methods and response statuses.</li>
          <li>Page and endpoint information.</li>
          <li>Device and browser information made available through optional analytics.</li>
          <li>IP addresses in infrastructure logs and certain internal administrative audit records.</li>
          <li>Technical information needed to investigate errors or security incidents.</li>
        </ul>
        <p>We do not intend to include passwords, raw authentication tokens or payment card credentials in application logs.</p>
        <p>However, technical error information and infrastructure logs may occasionally contain information such as an email address if it appears in a provider-generated error message.</p>
        <h3>3.8 Analytics and visitor information</h3>
        <p>If you enable optional analytics through the cookie banner, we may process:</p>
        <ul>
          <li>An anonymous visitor identifier.</li>
          <li>Visit date and time.</li>
          <li>Website or application surface.</li>
          <li>Page path.</li>
          <li>UTM attribution information.</li>
          <li>Referrer hostname.</li>
          <li>Signup-intent events.</li>
          <li>Whether an attributed visit later resulted in signup.</li>
          <li>Aggregate engagement counts and event types.</li>
        </ul>
        <p>The application and website use analytics identifiers to measure visits and understand signup activity.</p>
        <p>Analytics events used for aggregate product measurement do not contain client names or business record content.</p>
        <h3>3.9 Information from the waitlist</h3>
        <p>Rayern may read signup information from a separate Rayern waitlist system.</p>
        <p>The waitlist may contain information such as an email address, name, signup source, dates and unsubscribe status.</p>
        <p>The waitlist system is separate from the main application. Its collection and handling of information may also be governed by the privacy information presented when a person joins the waitlist.</p>

        <h2>4. Why we use personal information</h2>
        <p>We use personal information for the following purposes.</p>
        <table>
          <thead>
            <tr>
              <th>Purpose</th>
              <th>Examples of information used</th>
            </tr>
          </thead>
          <tbody>
            <tr><td>Account creation and management</td><td>Name, email, password hash</td></tr>
            <tr><td>Authentication and security</td><td>Session records, verification status, security events</td></tr>
            <tr><td>Workspace operation</td><td>Workspace settings, roles and business records</td></tr>
            <tr><td>Collaboration</td><td>Membership, invitations, notifications and activity history</td></tr>
            <tr><td>File storage</td><td>Uploaded files, file metadata and storage identifiers</td></tr>
            <tr><td>Subscription management</td><td>Plan, payment, subscription and authorisation references</td></tr>
            <tr><td>Customer support</td><td>Account details and feedback messages</td></tr>
            <tr><td>Service reliability</td><td>Error reports, technical logs and diagnostic information</td></tr>
            <tr><td>Optional analytics</td><td>Anonymous visitor identifiers, page views and event counts</td></tr>
            <tr><td>Marketing</td><td>Email address and recorded marketing consent</td></tr>
            <tr><td>Legal compliance</td><td>Relevant account, payment and transaction records</td></tr>
          </tbody>
        </table>
        <p>We do not use client information stored in customer workspaces to send our own promotional marketing campaigns.</p>

        <h2>5. Legal bases for processing</h2>
        <p>Where required by applicable law, we rely on one or more lawful bases for processing.</p>
        <h3>5.1 Contractual necessity</h3>
        <p>We process information where it is necessary to provide the service you request or perform our agreement with you.</p>
        <p>Examples include:</p>
        <ul>
          <li>Creating and maintaining your account.</li>
          <li>Authenticating you.</li>
          <li>Providing workspace features.</li>
          <li>Managing subscriptions.</li>
          <li>Delivering requested notifications.</li>
          <li>Providing customer support.</li>
        </ul>
        <h3>5.2 Legitimate interests</h3>
        <p>We may process information where necessary for legitimate interests, provided those interests do not override applicable rights and protections.</p>
        <p>Examples may include:</p>
        <ul>
          <li>Protecting Rayern against fraud and abuse.</li>
          <li>Maintaining service security.</li>
          <li>Diagnosing technical problems.</li>
          <li>Preventing unauthorised access.</li>
          <li>Improving reliability.</li>
          <li>Maintaining appropriate administrative records.</li>
        </ul>
        <h3>5.3 Consent</h3>
        <p>Where consent is required, we request it separately and provide a way to withdraw it.</p>
        <p>Examples include:</p>
        <ul>
          <li>Optional analytics.</li>
          <li>Optional marketing communications.</li>
        </ul>
        <p>Marketing consent is off by default. You can withdraw it at any time.</p>
        <p>Analytics is also off by default until you choose to enable it through the cookie banner.</p>
        <p>Withdrawing consent does not make processing that lawfully occurred before withdrawal unlawful.</p>
        <h3>5.4 Legal obligations</h3>
        <p>We may process or retain information where necessary to comply with legal, tax, accounting, regulatory or other applicable obligations.</p>

        <h2>6. Cookies and browser storage</h2>
        <p>Rayern uses browser storage to provide essential functionality and remember your preferences.</p>
        <h3>6.1 Essential authentication cookie</h3>
        <p>The application uses a cookie named rayern_refresh to maintain your authenticated session.</p>
        <p>In production, this cookie is configured as:</p>
        <ul>
          <li>HttpOnly.</li>
          <li>Secure.</li>
          <li>SameSite=None.</li>
          <li>Limited to relevant authentication paths.</li>
          <li>Valid for up to 30 days, subject to expiry or revocation.</li>
        </ul>
        <p>This cookie is necessary for the login session.</p>
        <h3>6.2 Local storage</h3>
        <p>The application may use local storage for:</p>
        <ul>
          <li>rayern_user: a display copy of your name, email and role.</li>
          <li>rayern_current_workspace: your selected workspace.</li>
          <li>rayern_consent: your cookie and analytics choice, timestamp and policy version.</li>
          <li>rayern_visitor_id: an analytics visitor identifier, when analytics is enabled.</li>
          <li>rayern_visitor_beacon_day: a marker used to prevent repeated daily visit reporting, when analytics is enabled.</li>
        </ul>
        <h3>6.3 Session storage</h3>
        <p>The application may use session storage for limited operational purposes, including tracking whether a signup-intent event has already been sent and limiting repeated browser error reports.</p>
        <p>Optional analytics-related behaviour is gated by your analytics choice.</p>
        <h3>6.4 Analytics consent</h3>
        <p>The cookie banner offers:</p>
        <ul>
          <li>Necessary: essential functionality, including authentication and basic application operation.</li>
          <li>Analytics: optional measurement, disabled until you enable it.</li>
        </ul>
        <p>When analytics is enabled, it may activate visitor measurement, signup-intent measurement, Vercel Analytics and browser client error reporting.</p>
        <p>You can change your analytics preference through the available cookie controls.</p>
        <h3>6.5 Third-party cookies and infrastructure</h3>
        <p>Cloudflare and other infrastructure providers may use their own cookies or similar technologies for security, traffic management or service operation.</p>
        <p>The exact cookies and behaviour of those providers may depend on their current configurations.</p>
        <p>We do not use Google Fonts on the application or website as described in our current implementation.</p>

        <h2>7. Who we share information with</h2>
        <p>We share information with service providers where necessary to operate Rayern.</p>
        <p>These providers process information for specific purposes and may have their own privacy policies and contractual obligations.</p>
        <h3>7.1 Resend</h3>
        <p>Resend is used to deliver email.</p>
        <p>Information may include recipient email addresses, first names, message content and links for verification, password resets, welcome messages, receipts, renewal reminders, weekly digests and campaigns.</p>
        <h3>7.2 Cloudinary</h3>
        <p>Cloudinary stores uploaded files and images.</p>
        <p>Information may include file contents, file names, file metadata, storage identifiers and associated user or workspace identifiers.</p>
        <h3>7.3 Paystack</h3>
        <p>Paystack processes subscription and payment transactions.</p>
        <p>Information may include email addresses, amounts, currencies, payment references, callback information, customer identifiers and plan information.</p>
        <p>Paystack handles payment card details through its payment systems.</p>
        <h3>7.4 EmailJS</h3>
        <p>EmailJS is used to send feedback submitted through the application.</p>
        <p>Information may include your name, email address, workspace name, feedback message and submission time.</p>
        <h3>7.5 Vercel</h3>
        <p>Vercel hosts the frontend application and provides optional analytics.</p>
        <p>When analytics is enabled, Vercel Analytics may receive information such as page paths, referrer information and coarse device data.</p>
        <h3>7.6 Founder Dashboard</h3>
        <p>Rayern operates an internal Founder Dashboard for service administration and aggregate product monitoring.</p>
        <p>It may receive aggregate engagement metrics, waitlist information and internal administrative audit records.</p>
        <p>Administrative audit records may include the administrator's IP address, action details and before-and-after values where relevant.</p>
        <p>The Founder Dashboard is an internal operational system, not a customer workspace.</p>
        <h3>7.7 Render</h3>
        <p>Render hosts the application API.</p>
        <p>As part of hosting and operating the API, Render may process network information such as IP addresses, request headers, request paths and technical logs.</p>
        <h3>7.8 Cloudflare</h3>
        <p>Cloudflare proxies and protects website and application traffic.</p>
        <p>It may process IP addresses, TLS information, headers and security-related information to provide network protection and traffic management.</p>
        <h3>7.9 MongoDB hosting provider</h3>
        <p>Our database hosting provider stores the application's database records.</p>
        <p>This may include account, workspace, business, payment, security and operational information described in this Policy.</p>
        <h3>7.10 Waitlist system</h3>
        <p>The separate Rayern waitlist system provides waitlist information to authorised parts of Rayern.</p>
        <p>The main application reads information from this system rather than sending application records to it as part of ordinary workspace use.</p>

        <h2>8. International processing</h2>
        <p>Our service providers may process or store information in countries other than the country in which you are located.</p>
        <p>The actual location may depend on the provider, account configuration and infrastructure region.</p>
        <p>Where applicable data protection law requires safeguards for international transfers, we will take appropriate steps to use a recognised transfer mechanism or other lawful safeguard.</p>
        <p>You can contact us for further information about relevant transfer arrangements.</p>

        <h2>9. How long we retain information</h2>
        <p>We retain information for as long as necessary for the purposes described in this Policy, subject to applicable legal requirements.</p>
        <p>Our current retention approach is:</p>
        <table>
          <thead>
            <tr>
              <th>Information</th>
              <th>Retention</th>
            </tr>
          </thead>
          <tbody>
            <tr><td>Account information</td><td>While the account remains active, subject to deletion requests and legal obligations</td></tr>
            <tr><td>Workspace business records</td><td>While the relevant workspace remains active</td></tr>
            <tr><td>Pending workspace deletion</td><td>14 days before scheduled cleanup</td></tr>
            <tr><td>Workspace activity history</td><td>14 days, then automatically deleted</td></tr>
            <tr><td>Analytics activity events</td><td>180 days, then automatically deleted</td></tr>
            <tr><td>Browser client error reports</td><td>30 days, then automatically deleted</td></tr>
            <tr><td>Server logs in the application log store</td><td>7 days, subject to provider-side retention</td></tr>
            <tr><td>Sessions</td><td>Until expiry or revocation</td></tr>
            <tr><td>Payment and accounting records</td><td>14 days after account deletion, then automatically deleted</td></tr>
            <tr><td>Marketing preferences</td><td>While needed to administer consent and communication preferences</td></tr>
            <tr><td>Cookie preferences</td><td>Until changed or browser storage is cleared</td></tr>
          </tbody>
        </table>
        <h3>9.1 Workspace deletion</h3>
        <p>When the Workspace Owner confirms deletion by entering the workspace name, the workspace enters Pending Deletion for 14 days.</p>
        <p>During this period, the workspace data remains intact and the Owner can cancel the deletion.</p>
        <p>When the 14-day period expires, the cleanup process removes the workspace and its associated records, including clients, projects, tasks, files, documents, deliverables, meetings, members, invitations and notifications. Stored files are also removed.</p>
        <p>After the cleanup completes, the workspace cannot be restored through the normal Rayern application.</p>
        <p>A database backup may exist, but restoration is not guaranteed.</p>
        <h3>9.2 Account deletion</h3>
        <p>Account deletion is a separate process from workspace deletion.</p>
        <p>When you confirm account deletion through the account controls, the deletion is intended to be immediate and permanent.</p>
        <p>It removes the account and associated data from Rayern's active systems, including applicable workspace records, files and related information.</p>
        <p>Payment records may be retained where legally required. Where possible, personal fields are removed or minimised. Kept financial records are deleted 14 days after account deletion.</p>
        <h3>9.3 Backups and third-party retention</h3>
        <p>Some information may remain temporarily in infrastructure backups, provider systems or legally required records after it is removed from the active application.</p>
        <p>The deletion of information from Rayern's active systems does not necessarily mean that every backup or independent third-party record is erased at the same moment.</p>
        <p>We take reasonable steps to manage retention in accordance with our obligations and provider arrangements.</p>

        <h2>10. Data export and deletion rights</h2>
        <p>Rayern provides a data export feature to help users retrieve available account and workspace information.</p>
        <p>You can also request account deletion through the available account controls.</p>
        <p>Before deleting your account, we recommend exporting any information you wish to keep.</p>
        <p>Deletion may be irreversible. Workspace deletion has a separate 14-day cancellation period, while confirmed account deletion is intended to be immediate and permanent.</p>

        <h2>11. Your privacy rights</h2>
        <p>Depending on your location and applicable law, you may have rights to:</p>
        <ul>
          <li>Request access to your personal information.</li>
          <li>Request correction of inaccurate or incomplete information.</li>
          <li>Request deletion of personal information.</li>
          <li>Request restriction of certain processing.</li>
          <li>Object to certain processing.</li>
          <li>Withdraw consent where processing is based on consent.</li>
          <li>Request a portable copy of certain information.</li>
          <li>Ask questions about how your information is used.</li>
          <li>Lodge a complaint with the relevant data protection authority.</li>
        </ul>
        <p>These rights are subject to applicable legal conditions and exceptions.</p>
        <p>If Rayern processes information on behalf of one of its customers, you may need to contact that customer directly to exercise rights relating to information they control. We will provide reasonable assistance where required by law and our contractual obligations.</p>

        <h2>12. Marketing communications</h2>
        <p>Marketing communications are optional.</p>
        <p>Marketing consent is off by default. We use recorded consent information to determine whether promotional communications may be sent.</p>
        <p>You can withdraw marketing consent using the unsubscribe option in a marketing email or by contacting support.</p>
        <p>Withdrawing marketing consent does not prevent us from sending necessary service or account communications, such as security notices, billing information or important service updates.</p>

        <h2>13. Security</h2>
        <p>We use technical and organisational measures intended to protect information against unauthorised access, disclosure, alteration, loss or destruction.</p>
        <p>These measures include access controls, authentication protections, session management, restricted administrative access, secure file storage arrangements and payment processing through Paystack.</p>
        <p>Passwords are stored as bcrypt hashes rather than plaintext passwords.</p>
        <p>Authentication tokens are handled separately from ordinary profile information. Payment card numbers and CVVs are not stored by Rayern.</p>
        <p>No online service or storage system can guarantee absolute security. You should use a strong, unique password and protect access to your account.</p>
        <p>If you believe your account has been compromised, contact us promptly.</p>

        <h2>14. Children's information</h2>
        <p>Rayern is intended for adults using a business-oriented service.</p>
        <p>Rayern is not designed for children under 18. We do not knowingly intend to collect personal information from children under 18 for account registration.</p>
        <p>If you believe a child has created an account or provided personal information to Rayern, contact us so we can investigate and take appropriate action.</p>

        <h2>15. Third-party websites and services</h2>
        <p>Rayern may contain links to third-party websites or services.</p>
        <p>Those services operate independently and have their own privacy practices.</p>
        <p>We encourage you to review their privacy notices before providing personal information to them.</p>
        <p>This Policy does not govern websites or services that Rayern does not operate.</p>

        <h2>16. Changes to this Privacy Policy</h2>
        <p>We may update this Policy to reflect changes in our services, data processing practices, providers or legal obligations.</p>
        <p>We will update the "Last updated" date and take reasonable steps to communicate material changes.</p>
        <p>Where required by law, we will obtain consent or provide additional notice before making a material change to how information is processed.</p>

        <h2>17. Contact and complaints</h2>
        <p>For questions, requests or concerns about personal information, contact:</p>
        <p>Email: <a href="mailto:support@rayern.com.ng">support@rayern.com.ng</a></p>
        <p>Website: <a href="https://rayern.com.ng" target="_blank" rel="noopener noreferrer">https://rayern.com.ng</a></p>
        <p>Data controller: Eshiet Russell</p>
        <p>You may also have the right to lodge a complaint with the Nigeria Data Protection Commission or another competent data protection authority where applicable.</p>
        <p>Nigeria Data Protection Commission: <a href="https://ndpc.gov.ng/" target="_blank" rel="noopener noreferrer">https://ndpc.gov.ng/</a></p>
        <p>We encourage you to contact us first so that we can investigate and attempt to resolve your concern</p>
      </div>
    </PageLayout>
  )
}