import PageLayout from '../../components/layout/pageLayout/pageLayout.jsx'
import styles from './refundPage.module.css'

export default function RefundPage() {
  return (
    <PageLayout title="Refund Policy" subtitle="Rayern">
      <div className={styles.content}>
        <p className={styles.meta}>Operated by: Eshiet Russell</p>
        <p className={styles.meta}>Published: 28 December 2026</p>
        <p className={styles.meta}>Last updated: 28 December 2026</p>

        <h2>1. Introduction</h2>
        <p>This Refund Policy explains how payments, cancellations, plan changes and refund requests are handled when using Rayern.</p>
        <p>Rayern aims to handle billing fairly and transparently. All refund requests are subject to this policy, applicable payment-provider procedures and relevant consumer protection laws.</p>
        <p>By purchasing a Rayern subscription, you acknowledge this policy.</p>

        <h2>2. Subscription Payments</h2>
        <p>Rayern subscriptions are billed in advance according to the selected plan and billing interval.</p>
        <p>Subscriptions renew automatically unless cancelled before the next renewal date.</p>
        <p>Rayern sends subscription renewal reminders:</p>
        <ul>
          <li>7 days before the scheduled renewal.</li>
          <li>3 days before the scheduled renewal.</li>
        </ul>
        <p>Customers are responsible for managing their subscriptions and cancelling before renewal if they do not wish to continue.</p>
        <p>Payments are processed through Paystack. Paystack's transaction charges are non-refundable, and the applicable cost-sharing rules are explained below.</p>

        <h2>3. General Refund Eligibility</h2>
        <p>Customers may request a refund within 7 days of the relevant payment.</p>
        <p>Every request is reviewed individually by Rayern Support. Submitting a request does not guarantee approval.</p>
        <p>When reviewing a request, Rayern may consider:</p>
        <ul>
          <li>The reason for the request.</li>
          <li>The nature of the payment.</li>
          <li>Whether the service was accessed or used.</li>
          <li>Whether the payment was made in error.</li>
          <li>Whether a technical or billing issue occurred.</li>
          <li>Any applicable legal requirements.</li>
        </ul>
        <p>Refunds may be approved in circumstances such as duplicate payments, incorrect charges or qualifying service-related issues.</p>
        <p>Requests submitted after the 7-day window are not ordinarily eligible for a refund, except where Rayern approves an exception or applicable law requires otherwise.</p>
        <p>Where an ordinary refund is approved, the customer bears 50% of the original applicable Paystack transaction charge, which is deducted from the refund.</p>
        <p>Nothing in this policy removes any refund or consumer rights that cannot legally be excluded.</p>

        <h2>4. Duplicate Payments</h2>
        <p>If a customer is charged more than once for the same subscription period due to a duplicate transaction, Rayern will investigate the payment records.</p>
        <p>Once confirmed:</p>
        <ul>
          <li>The duplicate payment will be refunded in full.</li>
          <li>The valid original subscription payment will remain unaffected.</li>
          <li>The duplicate payment will not be allocated towards another subscription period.</li>
          <li>The customer will not bear the Paystack transaction charge for the duplicate payment.</li>
        </ul>

        <h2>5. Unauthorised Payments</h2>
        <p>If you believe someone has used your payment method to purchase a Rayern subscription without your permission, contact Rayern Support and your bank or relevant payment provider promptly.</p>
        <p>Rayern will investigate the transaction and cooperate with Paystack or other relevant payment providers where necessary.</p>
        <p>Where a refund is approved:</p>
        <ul>
          <li>The applicable Paystack transaction charge will be deducted in full from the refundable amount.</li>
          <li>The customer bears 100% of the applicable transaction charge.</li>
          <li>The remaining refundable amount will be returned through the original payment method where supported.</li>
        </ul>
        <p>Customers should report suspected unauthorised Rayern charges within 7 days of the transaction.</p>
        <p>Reports made after this period may be more difficult to investigate or resolve. Payment-provider procedures, settlement limitations and applicable laws may restrict the available options.</p>
        <p>This reporting period does not override statutory rights or legal protections.</p>

        <h2>6. Refunds Following Automatic Renewal</h2>
        <p>If your subscription renews automatically and you wish to request a refund, you may contact Rayern Support within 7 days of the renewal payment.</p>
        <p>Requests are reviewed individually and are not automatically approved.</p>
        <p>Rayern sends renewal reminders 7 days and 3 days before the scheduled renewal. Customers are responsible for cancelling their subscriptions if they do not wish to be charged again.</p>
        <p>Where a refund following an automatic renewal is approved:</p>
        <ul>
          <li>The customer bears 100% of the applicable Paystack transaction charge.</li>
          <li>The full applicable transaction charge will be deducted from the refundable amount.</li>
          <li>The remaining amount will be refunded through the original payment method where supported.</li>
        </ul>

        <h2>7. Subscription Upgrades</h2>
        <p>Customers may upgrade their subscriptions at any time.</p>
        <p>Under the normal upgrade process:</p>
        <ul>
          <li>The full price of the new plan is charged immediately.</li>
          <li>A new billing period begins from the upgrade date.</li>
          <li>No credit or refund is provided for unused time on the previous plan.</li>
          <li>The new price and billing date must be displayed before the customer confirms the upgrade.</li>
        </ul>
        <p>The upgrade is subject to successful payment.</p>

        <h2>8. Subscription Downgrades</h2>
        <p>Under the normal downgrade process:</p>
        <ul>
          <li>The existing plan remains active until the current paid billing period ends.</li>
          <li>The lower plan takes effect at the next renewal.</li>
          <li>No refund or credit is provided for the unused portion of the existing plan.</li>
        </ul>
        <h3>Support-approved downgrade adjustments</h3>
        <p>Customers may contact Rayern Support to request an exceptional downgrade adjustment.</p>
        <p>If approved:</p>
        <ul>
          <li>The difference between the existing plan and the requested lower plan will be calculated.</li>
          <li>The customer receives the price difference less 50% of the applicable original Paystack transaction charge.</li>
          <li>The adjustment will be processed through the original payment method where supported.</li>
        </ul>
        <p>Support approval is required before this adjustment is processed.</p>

        <h2>9. Support-approved Upgrade Adjustments</h2>
        <p>Customers who need an upgrade adjustment outside the normal upgrade process may contact Rayern Support.</p>
        <p>If approved:</p>
        <ul>
          <li>The difference between the existing plan and the requested higher plan will be calculated.</li>
          <li>The customer must pay the difference.</li>
          <li>The customer bears the full applicable Paystack transaction charge on the additional payment.</li>
        </ul>
        <p>Support approval is required before processing the adjustment.</p>

        <h2>10. Subscription Cancellation</h2>
        <p>Customers can cancel their subscriptions directly through their Rayern billing settings.</p>
        <p>Contacting Support or obtaining approval is not required.</p>
        <p>When a subscription is cancelled:</p>
        <ul>
          <li>Future automatic renewals are stopped.</li>
          <li>The current paid plan remains active until the end of its billing period.</li>
          <li>No refund or credit is provided for unused subscription time.</li>
          <li>Once the paid period expires, the account moves to the Starter plan.</li>
        </ul>
        <p>Cancellation does not automatically create a refund request. Refund requests must be submitted separately and are assessed under this policy.</p>

        <h2>11. Failed Subscription Renewals</h2>
        <p>If an automatic subscription renewal fails, Rayern may automatically retry the payment.</p>
        <p>Customers will be notified when a renewal fails. If payment continues to fail, Rayern will send further notifications asking the customer to update their payment method or use another available payment method.</p>
        <p>A 7-day grace period begins from the failed renewal date.</p>
        <p>If payment remains unsuccessful after the grace period:</p>
        <ul>
          <li>The paid subscription expires.</li>
          <li>The account moves to the Starter plan.</li>
          <li>Paid-plan features and capacity limits are no longer available.</li>
        </ul>
        <p>Customers may regain access to a paid plan by successfully subscribing again.</p>

        <h2>12. Custom Plans</h2>
        <p>Custom plans may have individually negotiated pricing, capacity, billing arrangements and other conditions.</p>
        <p>Refunds, cancellations and plan adjustments for custom plans will follow the terms agreed between Rayern and the customer.</p>
        <p>Where an individually agreed term conflicts with a mandatory legal requirement, the applicable legal requirement takes precedence.</p>

        <h2>13. Paystack Transaction Charges</h2>
        <p>Paystack transaction charges are non-refundable. Where Rayern approves a refund or adjustment, the applicable charge-sharing rules are:</p>
        <table>
          <thead>
            <tr>
              <th>Transaction or adjustment</th>
              <th>Customer's share of applicable Paystack charge</th>
            </tr>
          </thead>
          <tbody>
            <tr><td>Confirmed duplicate payment refund</td><td>0%</td></tr>
            <tr><td>Approved unauthorised-payment refund</td><td>100%</td></tr>
            <tr><td>Approved refund following automatic renewal</td><td>100%</td></tr>
            <tr><td>Ordinary approved refund</td><td>50%</td></tr>
            <tr><td>Support-approved upgrade adjustment</td><td>100% of the charge on the additional payment</td></tr>
            <tr><td>Support-approved downgrade adjustment</td><td>50% of the original applicable charge</td></tr>
          </tbody>
        </table>
        <p>The customer's share is deducted from the refundable amount or collected as part of the additional payment, as applicable.</p>
        <p>These deductions apply only where permitted by applicable law.</p>

        <h2>14. Refund Processing</h2>
        <p>Once a refund is approved, Rayern will initiate it promptly.</p>
        <p>Refunds will generally be sent through the original payment method where supported.</p>
        <p>Refunds typically take 3–10 working days to appear, although the actual processing and arrival time depends on Paystack, the receiving bank and other relevant payment providers.</p>
        <p>Rayern does not guarantee a fixed settlement timeline.</p>
        <p>Customers may contact Rayern Support if an approved refund has not appeared within the expected processing period.</p>

        <h2>15. Payment Disputes and Chargebacks</h2>
        <p>Customers who wish to request a voluntary refund should contact Rayern Support directly.</p>
        <p>Payments disputed through a bank, card issuer or payment provider are handled under the applicable payment-provider and card-network dispute procedures.</p>
        <p>Such disputes are separate from voluntary refund requests submitted directly to Rayern. Rayern may provide transaction records and other relevant information when responding to a dispute.</p>

        <h2>16. How to Request a Refund</h2>
        <p>To request a refund, contact:</p>
        <p>Email: <a href="mailto:support@rayern.com.ng">support@rayern.com.ng</a></p>
        <p>Include:</p>
        <ul>
          <li>The email address associated with your Rayern account.</li>
          <li>The transaction reference, where available.</li>
          <li>The date and amount of the payment.</li>
          <li>A clear explanation of why you are requesting a refund.</li>
        </ul>
        <p>Rayern Support may request additional information reasonably necessary to investigate the request.</p>
        <p>Do not send your full card number, CVV or payment password by email.</p>

        <h2>17. Refund Limitations</h2>
        <p>Rayern may decline a refund request where:</p>
        <ul>
          <li>The request does not qualify under this policy.</li>
          <li>The customer has already received and used the service they paid for, and no valid refund basis exists.</li>
          <li>The request falls outside the applicable refund window and no exception or legal obligation applies.</li>
          <li>The request involves suspected abuse, fraud or misuse of the refund process.</li>
        </ul>
        <p>These limitations do not override mandatory consumer rights or legal obligations.</p>

        <h2>18. Changes to This Policy</h2>
        <p>Rayern may update this Refund Policy to reflect changes in its services, billing arrangements, payment-provider requirements or applicable laws.</p>
        <p>The latest version will be published on the Rayern website with its updated date.</p>
        <p>Material changes may also be communicated through appropriate customer notification channels.</p>

        <h2>19. Contact</h2>
        <p>For refund requests, billing questions or clarification about this policy, contact:</p>
        <p>Rayern Support</p>
        <p>Email: <a href="mailto:support@rayern.com.ng">support@rayern.com.ng</a></p>
        <p>Website: <a href="https://rayern.com.ng" target="_blank" rel="noopener noreferrer">https://rayern.com.ng</a></p>
        <p>Operator: Eshiet Russell</p>
      </div>
    </PageLayout>
  )
}