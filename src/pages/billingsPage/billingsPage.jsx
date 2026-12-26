import { useCallback, useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowLeft, Check, Clock } from '@phosphor-icons/react'

import PageLayout from '../../components/layout/pageLayout/pageLayout.jsx'
import PageSection from '../../components/ui/pageSection/pageSection.jsx'
import Badge from '../../components/ui/badge/badge.jsx'
import Modal from '../../components/ui/modal/modal.jsx'
import Toast from '../../components/ui/toast/toast.jsx'

import api from '../../api/apiClient.js'
import { useWorkspace } from '../../context/workspaceContext.jsx'
import { formatFileSize } from '../../utils/format.js'

import styles from './billingsPage.module.css'

const INTERVAL_OPTIONS = [
  { id: 'monthly', label: 'Monthly' },
  { id: 'annual', label: 'Annual', hint: 'Save 20%' },
]

const SUBSCRIPTION_BADGES = {
  active: { tone: 'active', label: 'Active' },
  non_renewing: { tone: 'atRisk', label: 'Non-renewing' },
  past_due: { tone: 'atRisk', label: 'Payment failed' },
  canceled: { tone: 'inactive', label: 'Cancelled' },
  expired: { tone: 'inactive', label: 'Expired' },
  starter: { tone: 'inactive', label: 'Free plan' },
}

const PAYMENT_BADGES = {
  paid: { tone: 'active', label: 'Paid' },
  processing: { tone: 'lead', label: 'Processing' },
  pending: { tone: 'inactive', label: 'Pending' },
  failed: { tone: 'atRisk', label: 'Failed' },
  abandoned: { tone: 'atRisk', label: 'Abandoned' },
  reversed: { tone: 'atRisk', label: 'Reversed' },
}

const PLAN_NAME_BY_ID = {
  starter: 'Starter',
  pro: 'Pro',
  business: 'Business',
  premium: 'Premium',
}

const KEEP_ALIVE_STATUSES = ['active', 'non_renewing', 'past_due']

function formatDate(isoDate) {
  if (!isoDate) return ''

  return new Date(isoDate).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

function formatMoney(amount, currency = 'USD') {
  const rounded = Math.round(Number(amount) * 100) / 100
  const text = Number.isInteger(rounded)
    ? String(rounded)
    : rounded.toFixed(2)

  return currency === 'USD' ? `$${text}` : `${text} ${currency}`
}

function pricePresentation(plan, interval) {
  if (!plan || plan.isFree) {
    return null
  }

  if (interval === 'annual') {
    return {
      mode: 'annual',
      effectiveMonthly: plan.annualEffectiveMonthlyPrice,
      monthlyEquivalent: plan.monthlyPrice,
      total: plan.annualPrice,
      savingsPercent: plan.savingsPercent,
      currency: plan.currency,
    }
  }

  return {
    mode: 'monthly',
    price: plan.monthlyPrice,
    currency: plan.currency,
  }
}

export default function BillingSettingsPage() {
  const { currentWorkspace } = useWorkspace()
  const canManageBilling = Boolean(currentWorkspace?.canManageBilling)
  const [billing, setBilling] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [billingInterval, setBillingInterval] = useState('monthly')
  const [selectedPlanId, setSelectedPlanId] = useState(null)
  const [checkoutLoading, setCheckoutLoading] = useState(false)
  const [verifyingReference, setVerifyingReference] = useState('')
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false)
  const [cancelLoading, setCancelLoading] = useState(false)
  const [isDetachModalOpen, setIsDetachModalOpen] = useState(false)
  const [detachLoading, setDetachLoading] = useState(false)
  const [toast, setToast] = useState('')
  const [checkoutSupportCode, setCheckoutSupportCode] = useState('')
  const [customPlanRequests, setCustomPlanRequests] = useState([])
  const [customRequestLoading, setCustomRequestLoading] = useState(false)
  const [customRequestPlan, setCustomRequestPlan] = useState('business')
  const [customRequestWorkspaces, setCustomRequestWorkspaces] = useState('3')
  const [customRequestSeats, setCustomRequestSeats] = useState('20')
  const [customRequestNote, setCustomRequestNote] = useState('')
  const [autoRenewConsent, setAutoRenewConsent] = useState(false)
  const [reactivateLoading, setReactivateLoading] = useState(false)
  const [manageLinkLoading, setManageLinkLoading] = useState(false)

  const [searchParams, setSearchParams] = useSearchParams()

  const loadBilling = useCallback(async () => {
    if (!canManageBilling) {
      setIsLoading(false)
      return
    }

    setIsLoading(true)
    setLoadError('')

    try {
      const response = await api.get('/billing')

      setBilling(response?.data ?? null)

      try {
        const requestsResponse = await api.get('/billing/custom-plan-requests')
        setCustomPlanRequests(
          requestsResponse?.data?.customPlanRequests ?? [],
        )
      } catch {
        setCustomPlanRequests([])
      }
    } catch (requestError) {
      setLoadError(
        requestError.message ||
          'Unable to load your billing information right now.',
      )
    } finally {
      setIsLoading(false)
    }
  }, [canManageBilling])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- mirrors provider data into local UI state; existing behaviour
    loadBilling()
  }, [loadBilling])

  useEffect(() => {
    const reference = searchParams.get('reference')

    if (!canManageBilling || !reference || verifyingReference) {
      return
    }

    let cancelled = false

    // eslint-disable-next-line react-hooks/set-state-in-effect -- mirrors provider data into local UI state; existing behaviour
    setVerifyingReference(reference)

    const verifyReturnedPayment = async () => {
      let receivedBilling = false

      try {
        const response = await api.post('/billing/verify', { reference })

        if (cancelled) return

        if (response?.data?.billing) {
          setBilling(response.data.billing)
          receivedBilling = true
        }

        setToast(verificationToastMessage(response?.data))
      } catch (requestError) {
        if (!cancelled) {
          setToast(
            requestError.message ||
              'We could not confirm this payment right now.',
          )
        }
      } finally {
        if (!cancelled) {
          setVerifyingReference('')
          setSearchParams({}, { replace: true })

          if (!receivedBilling) {
            loadBilling()
          }
        }
      }
    }

    verifyReturnedPayment()

    return () => {
      cancelled = true
    }
  }, [canManageBilling, searchParams, verifyingReference, setSearchParams, loadBilling])

  const plans = billing?.plans ?? []
  const subscription = billing?.subscription ?? null
  // The effective plan comes from the server (billing.currentPlan). After
  // expiry subscription.plan still holds the old plan name, so using it
  // showed the expired plan as current with "Free forever".
  const currentPlanId = billing?.currentPlan?.id ?? 'starter'
  const currentPlanData =
    plans.find((plan) => plan.id === currentPlanId) ?? null

  const hasPaidSubscription =
    Boolean(subscription) &&
    currentPlanId !== 'starter' &&
    KEEP_ALIVE_STATUSES.includes(subscription.status)

  const isCustomPlan = Boolean(
    hasPaidSubscription &&
      (billing?.currentPlan?.isCustom || subscription?.isCustom),
  )
  const customLimits = subscription?.customLimits ?? null
  const paymentMethod = billing?.paymentMethod ?? null
  const autoRenewal = billing?.autoRenewal ?? null
  const recovery = billing?.recovery ?? autoRenewal?.recovery ?? null
  const migrationRequired = Boolean(
    billing?.migration?.required || autoRenewal?.migrationRequired,
  )
  const hasPaystackSubscription = Boolean(
    autoRenewal?.hasPaystackSubscription,
  )

  const isNonRenewing =
    hasPaidSubscription &&
    (subscription?.status === 'non_renewing' ||
      Boolean(subscription?.cancelAtPeriodEnd))

  const canManagePaymentMethod = Boolean(
    hasPaidSubscription &&
      currentPlanId !== 'starter' &&
      hasPaystackSubscription,
  )

  const canDetachPaymentMethod = Boolean(
    paymentMethod && paymentMethod.status === 'active' && canManageBilling,
  )

  const canEnableRecurring = Boolean(
    !isCustomPlan &&
      hasPaidSubscription &&
      currentPlanId !== 'starter' &&
      !isNonRenewing &&
      (migrationRequired ||
        autoRenewal?.status === 'authorization_required'),
  )

  const canPayForNextPeriod = Boolean(
    !isCustomPlan &&
      currentPlanId !== 'starter' &&
      subscription?.status === 'past_due',
  )

  const planCurrency =
    currentPlanData?.currency ?? billing?.currency ?? 'USD'

  const subscriptionAmountLabel = (() => {
    if (!currentPlanData || isCustomPlan) return null
    if (subscription?.billingInterval === 'annual') {
      return `${formatMoney(
        currentPlanData.annualPrice,
        planCurrency,
      )} ${planCurrency} per year`
    }
    return `${formatMoney(
      currentPlanData.monthlyPrice,
      planCurrency,
    )} ${planCurrency} per month`
  })()

  const selectedPlan = selectedPlanId
    ? plans.find((plan) => plan.id === selectedPlanId) ?? null
    : null

  const selectedPresentation = selectedPlan
    ? pricePresentation(selectedPlan, billingInterval)
    : null

  const isRenewalPurchase =
    Boolean(selectedPlan) &&
    selectedPlan.id === currentPlanId &&
    subscription?.billingInterval === billingInterval &&
    hasPaidSubscription

  const isSavedMethodEnable = Boolean(
    selectedPlan &&
      selectedPlan.id === currentPlanId &&
      hasPaidSubscription &&
      !isCustomPlan &&
      !isNonRenewing &&
      (migrationRequired ||
        autoRenewal?.status === 'authorization_required') &&
      autoRenewal?.canEnableWithSavedMethod &&
      !subscription?.paystackSubscriptionCode,
  )

  const openPlanModal = (plan) => {
    if (!billing || isLoading) return

    setCheckoutSupportCode('')
    setAutoRenewConsent(false)
    setSelectedPlanId(plan.id)
  }

  const openPaymentMethodModal = () => {
    if (!billing || isLoading || currentPlanId === 'starter') return

    const plan = plans.find((entry) => entry.id === currentPlanId)
    if (!plan) return

    setBillingInterval(
      subscription?.billingInterval === 'annual' ? 'annual' : 'monthly',
    )
    setAutoRenewConsent(false)
    setSelectedPlanId(plan.id)
  }

  const closePlanModal = () => {
    setSelectedPlanId(null)
    setCheckoutLoading(false)
    setAutoRenewConsent(false)
    setCheckoutSupportCode('')
  }

  const startCheckout = async () => {
    if (!selectedPlan) return

    setCheckoutLoading(true)

    try {
      if (isSavedMethodEnable) {
        const response = await api.post('/billing/enable-recurring', {
          recurringConsent: Boolean(autoRenewConsent),
        })

        if (response?.data?.billing) {
          setBilling(response.data.billing)
        } else {
          await loadBilling()
        }
        closePlanModal()
        setToast(
          'Automatic renewal is on. The first payment will use your saved card at the end of the current paid period.',
        )
        return
      }

      const response = await api.post('/billing/initialize', {
        plan: selectedPlan.id,
        billingInterval,
        ...(checkoutSupportCode.trim()
          ? { supportCode: checkoutSupportCode.trim() }
          : {}),
        autoRenew: Boolean(autoRenewConsent),
        recurringConsent: Boolean(autoRenewConsent),
      })

      const authorizationUrl = response?.data?.authorizationUrl

      if (!authorizationUrl) {
        throw new Error(
          'Checkout could not be started. Please try again in a moment.',
        )
      }

      window.location.assign(authorizationUrl)
    } catch (requestError) {
      setToast(
        requestError.message ||
          'Checkout could not be started. Please try again in a moment.',
      )
      setCheckoutLoading(false)
    }
  }

  const openCancelModal = () => setIsCancelModalOpen(true)

  const closeCancelModal = () => {
    setIsCancelModalOpen(false)
    setCancelLoading(false)
  }

  const confirmCancelSubscription = async () => {
    setCancelLoading(true)
    const wasLegacyCustom = isCustomPlan && !subscription?.currentPeriodEnd

    try {
      await api.post('/billing/cancel')

      closeCancelModal()

      setToast(
        wasLegacyCustom
          ? 'Your support custom plan ended. The account is now on Starter; extra workspaces are paused and your data is kept.'
          : `Your subscription will stay active until ${
              formatDate(subscription?.currentPeriodEnd) || 'the end of the period'
            }.`,
      )

      await loadBilling()
    } catch (requestError) {
      closeCancelModal()
      setToast(
        requestError.message ||
          'Cancellation failed. Please try again shortly.',
      )
    }
  }

  const handleUpdatePaymentMethod = async () => {
    if (manageLinkLoading) return

    setManageLinkLoading(true)

    try {
      const response = await api.post('/billing/payment-method-link')
      const url = response?.data?.url

      if (!url) {
        throw new Error(
          'A payment-method update link could not be created. Please try again shortly.',
        )
      }

      window.location.assign(url)
    } catch (requestError) {
      setToast(
        requestError.message ||
          'A payment-method update link could not be created. Please try again shortly.',
      )
      setManageLinkLoading(false)
    }
  }

  const openDetachModal = () => setIsDetachModalOpen(true)

  const closeDetachModal = () => {
    setIsDetachModalOpen(false)
    setDetachLoading(false)
  }

  const confirmDetachPaymentMethod = async () => {
    if (detachLoading) return

    setDetachLoading(true)

    try {
      const response = await api.post('/billing/payment-method/detach')

      if (response?.data?.billing) {
        setBilling(response.data.billing)
      } else {
        await loadBilling()
      }
      closeDetachModal()
      setToast(
        'Saved card removed. Automatic renewal is off; your plan stays active until the end of the current paid period.',
      )
    } catch (requestError) {
      closeDetachModal()
      setToast(
        requestError.message ||
          'The saved card could not be removed right now.',
      )
    }
  }

  const handleReactivateSubscription = async () => {
    if (reactivateLoading) return

    setReactivateLoading(true)

    try {
      const response = await api.post('/billing/reactivate')

      if (response?.data?.billing) {
        setBilling(response.data.billing)
      } else {
        await loadBilling()
      }
      setToast(
        response?.data?.subscription?.autoRenewalEnabled
          ? 'Your subscription is active again and automatic renewal is back on.'
          : 'Your subscription is active again. Add a payment method to enable automatic renewal.',
      )
    } catch (requestError) {
      setToast(
        requestError.message ||
          'Reactivation failed. Please try again shortly.',
      )
    } finally {
      setReactivateLoading(false)
    }
  }

  const handleCustomPlanRequest = async (event) => {
    event.preventDefault()

    if (customRequestLoading) return

    setCustomRequestLoading(true)

    try {
      const response = await api.post('/billing/custom-plan-requests', {
        requestedPlan: customRequestPlan,
        billingInterval: 'monthly',
        requestedCurrency: billing?.currency ?? 'USD',
        requestedMaxWorkspaces: Number(customRequestWorkspaces),
        requestedMaxTeamSeats: Number(customRequestSeats),
        requestedEntitlements: {},
        ...(customRequestNote.trim()
          ? { note: customRequestNote.trim() }
          : {}),
      })
      const created = response?.data?.customPlanRequest

      if (created) {
        setCustomPlanRequests((current) => [created, ...current])
      }
      setCustomRequestNote('')
      setToast(
        'Your custom plan request was sent for review. We will contact you with the agreed plan and support code.',
      )
    } catch (requestError) {
      setToast(
        requestError.message || 'Your custom plan request could not be sent.',
      )
    } finally {
      setCustomRequestLoading(false)
    }
  }

  const subscriptionBadge =
    currentPlanId === 'starter'
      ? SUBSCRIPTION_BADGES.starter
      : (SUBSCRIPTION_BADGES[subscription?.status] ?? {
          tone: 'inactive',
          label: 'Inactive',
        })

  const storageUsedLabel = formatFileSize(billing?.storage?.usedBytes ?? 0)
  const storageLimitLabel = formatFileSize(billing?.storage?.limitBytes ?? 0)

  const storagePercent =
    billing?.storage?.limitBytes > 0
      ? Math.min(
          100,
          Math.round(
            ((billing.storage.usedBytes ?? 0) /
              billing.storage.limitBytes) *
              100,
          ),
        )
      : 0

  if (currentWorkspace && !canManageBilling) {
    return (
      <PageLayout
        title="Billing & Subscription"
        subtitle="Owner only"
        actions={
          <Link to="/settings" className="ghost-btn">
            <ArrowLeft size={15} weight="bold" aria-hidden="true" />
            Back to settings
          </Link>
        }
      >
        <PageSection>
          <div className={styles.page}>
            <div className={styles.errorBanner} role="alert">
              <span>
                Billing is available to the account Owner only. Admin and
                Member roles cannot view or change the subscription.
              </span>
            </div>
          </div>
        </PageSection>
      </PageLayout>
    )
  }

  return (
    <PageLayout
      title="Billing & Subscription"
      subtitle="Manage your plan"
      actions={
        <Link
          to="/settings"
          className="ghost-btn"
        >
          <ArrowLeft size={15} weight="bold" aria-hidden="true" />
          Back to settings
        </Link>
      }
    >
      <PageSection>
        <div className={styles.page}>
          {loadError && (
            <div
              className={styles.errorBanner}
              role="alert"
            >
              <span>{loadError}</span>

              <button
                type="button"
                onClick={loadBilling}
              >
                Retry
              </button>
            </div>
          )}

          {verifyingReference && (
            <div className={styles.verifyBanner}>
              Confirming your payment…
            </div>
          )}

          {isLoading && !billing ? (
            <>
              <div
                className={`${styles.skeletonHero} ${styles.skeleton}`}
                aria-hidden="true"
              />

              <div className={styles.planGrid}>
                {[0, 1, 2, 3].map((index) => (
                  <div
                    key={index}
                    className={`${styles.planCard} ${styles.skeletonCard}`}
                    aria-hidden="true"
                  >
                    <span className={`${styles.skeleton} ${styles.skeletonLine}`} />

                    <span
                      className={`${styles.skeleton} ${styles.skeletonLine} ${styles.skeletonLineShort}`}
                    />

                    <span
                      className={`${styles.skeleton} ${styles.skeletonLine} ${styles.skeletonLineMedium}`}
                    />
                  </div>
                ))}
              </div>
            </>
          ) : (
            <>
              <section className={styles.currentPlan}>
                <div className={styles.planCopy}>
                  <span className={styles.eyebrow}>
                    Current plan
                  </span>

                  <div className={styles.planTitle}>
                    <h2>
                      {currentPlanData?.name ??
                        PLAN_NAME_BY_ID[currentPlanId] ??
                        'Starter'}
                    </h2>

                    <Badge tone={subscriptionBadge.tone}>
                      {subscriptionBadge.label}
                    </Badge>
                    {isCustomPlan ? (
                      <Badge tone="lead">Custom support plan</Badge>
                    ) : null}
                  </div>

                  {isCustomPlan ? (
                    <p>
                      {subscription?.currentPeriodEnd
                        ? 'A repeating custom plan at your agreed price. It renews automatically until you cancel or change plan.'
                        : 'A support-granted custom plan at your agreed monthly total. It stays active until cancelled or changed.'}{' '}
                      Capacity:{' '}
                      <strong>
                        {customLimits?.maxWorkspaces ?? '—'} workspace
                        {customLimits?.maxWorkspaces === 1 ? '' : 's'}
                      </strong>
                      ,{' '}
                      <strong>
                        {customLimits?.maxTeamSeats ?? '—'} seat
                        {customLimits?.maxTeamSeats === 1 ? '' : 's'} per
                        workspace
                      </strong>
                      .
                    </p>
                  ) : isNonRenewing && subscription?.currentPeriodEnd ? (
                    <p>
                      Your subscription remains active until{' '}
                      <strong>
                        {formatDate(subscription.currentPeriodEnd)}
                      </strong>
                      .
                    </p>
                  ) : (
                    <p>{currentPlanData?.description}</p>
                  )}
                </div>

                <div className={styles.planPrice}>
                  {currentPlanId === 'starter' || !hasPaidSubscription ? (
                    <>
                      <strong>Free</strong>
                      <span>forever</span>
                    </>
                  ) : isCustomPlan ? (
                    <>
                      <strong>
                        {formatMoney(
                          subscription.customAmount ??
                            subscription.customMonthlyAmount ??
                            0,
                          subscription.customCurrency ??
                            currentPlanData?.currency ??
                            'USD',
                        )}
                      </strong>

                      <span>
                        per{' '}
                        {subscription.billingInterval === 'annual'
                          ? 'year'
                          : 'month'}{' '}
                        · custom total
                      </span>
                    </>
                  ) : subscription.billingInterval === 'annual' ? (
                    <>
                      <strong>
                        {formatMoney(
                          currentPlanData?.annualEffectiveMonthlyPrice ?? 0,
                          currentPlanData?.currency,
                        )}
                        /mo
                      </strong>

                      <span>
                        Billed{' '}
                        {formatMoney(
                          currentPlanData?.annualPrice ?? 0,
                          currentPlanData?.currency,
                        )}{' '}
                        annually
                      </span>
                    </>
                  ) : (
                    <>
                      <strong>
                        {formatMoney(
                          currentPlanData?.monthlyPrice ?? 0,
                          currentPlanData?.currency,
                        )}
                      </strong>

                      <span>per month</span>
                    </>
                  )}

                  {hasPaidSubscription &&
                    !isCustomPlan &&
                    subscription?.currentPeriodEnd && (
                      <span className={styles.periodNote}>
                        Period ends {formatDate(subscription.currentPeriodEnd)}
                      </span>
                    )}
                </div>
              </section>

              {subscription?.status === 'expired' &&
                currentPlanId === 'starter' && (
                  <div className={styles.verifyBanner} role="status">
                    Your previous subscription has ended. Choose a plan below
                    to start a new subscription.
                  </div>
                )}

              {hasPaidSubscription && !isCustomPlan && (
                <section
                  className={styles.renewalPanel}
                  aria-label="Subscription management"
                >
                  <span className={styles.eyebrow}>Subscription</span>

                  <div className={styles.subscriptionDetails}>
                    <div className={styles.subscriptionDetail}>
                      <span>Subscription status</span>
                      <strong>
                        {subscriptionBadge.label}
                        {subscription?.paystackSubscriptionStatus
                          ? ` · Paystack ${subscription.paystackSubscriptionStatus}`
                          : ''}
                      </strong>
                    </div>
                    <div className={styles.subscriptionDetail}>
                      <span>Recurring amount</span>
                      <strong>
                        {subscriptionAmountLabel ??
                          (subscription?.recurringAmount != null
                            ? `${formatMoney(
                                subscription.recurringAmount,
                                subscription.recurringCurrency ?? planCurrency,
                              )} ${subscription.recurringCurrency ?? planCurrency} per ${
                                subscription.billingInterval === 'annual'
                                  ? 'year'
                                  : 'month'
                              }`
                            : '—')}
                      </strong>
                    </div>
                    <div className={styles.subscriptionDetail}>
                      <span>Billing interval</span>
                      <strong>
                        {subscription?.billingInterval === 'annual'
                          ? 'Annual'
                          : subscription?.billingInterval === 'monthly'
                            ? 'Monthly'
                            : '—'}
                      </strong>
                    </div>
                    <div className={styles.subscriptionDetail}>
                      <span>Next payment date</span>
                      <strong>
                        {autoRenewal?.enabled
                          ? formatDate(
                              subscription?.nextPaymentDate ??
                                autoRenewal?.nextRenewalDate,
                            ) || '—'
                          : 'No future payment scheduled'}
                      </strong>
                    </div>
                    <div className={styles.subscriptionDetail}>
                      <span>Payment method</span>
                      <strong>
                        {paymentMethod?.last4
                          ? `${paymentMethod.brand ? `${paymentMethod.brand} ` : 'Card '}ending ${paymentMethod.last4}`
                          : hasPaystackSubscription
                            ? 'Managed by Paystack'
                            : 'No saved payment method'}
                      </strong>
                    </div>
                    <div className={styles.subscriptionDetail}>
                      <span>Automatic renewal</span>
                      <strong>
                        {autoRenewal?.enabled
                          ? 'On · managed by Paystack'
                          : isNonRenewing || autoRenewal?.status === 'cancelled'
                            ? 'Off · cancelled'
                            : autoRenewal?.status === 'payment_failed'
                              ? 'Off · payment failed'
                              : 'Off'}
                      </strong>
                    </div>
                    {isNonRenewing && (
                      <div className={styles.subscriptionDetail}>
                        <span>Cancellation effective</span>
                        <strong>
                          {formatDate(
                            subscription?.cancellationEffectiveAt ??
                              subscription?.currentPeriodEnd,
                          ) || 'End of paid period'}
                        </strong>
                      </div>
                    )}
                  </div>

                  {migrationRequired && (
                    <>
                      <div className={styles.renewalAlert} role="status">
                        <strong>Automatic renewal is not set up yet.</strong>{' '}
                        Your paid period is preserved. Existing subscribers are
                        not converted silently.{' '}
                        {autoRenewal?.canEnableWithSavedMethod
                          ? 'Enable automatic renewal with your saved card — no payment is taken now; the first charge is at the end of the current period.'
                          : 'Confirm a recurring checkout to authorise Paystack and add a new paid period. You are not charged twice for the current period.'}
                      </div>
                      {canEnableRecurring && (
                        <div className={styles.inlineActions}>
                          <button
                            className="primary-btn"
                            type="button"
                            onClick={openPaymentMethodModal}
                          >
                            Enable automatic renewal
                          </button>
                        </div>
                      )}
                    </>
                  )}

                  {!migrationRequired &&
                    autoRenewal?.status === 'authorization_required' && (
                      <>
                        <p>
                          <strong>Off.</strong> Paystack recurring billing is
                          not active yet and no future charge is scheduled.
                        </p>
                        {canEnableRecurring && (
                          <div className={styles.inlineActions}>
                            <button
                              className="primary-btn"
                              type="button"
                              onClick={openPaymentMethodModal}
                            >
                              Set up automatic renewal
                            </button>
                          </div>
                        )}
                      </>
                    )}

                  {(autoRenewal?.status === 'payment_failed' ||
                    subscription?.status === 'past_due') && (
                    <>
                      <div className={styles.renewalAlert} role="alert">
                        <strong>Payment failed.</strong>{' '}
                        {recovery?.failedInvoice
                          ? `Invoice ${recovery.failedInvoice.invoiceCode}${recovery.failedInvoice.amount != null ? ` (${formatMoney(recovery.failedInvoice.amount, recovery.failedInvoice.currency ?? planCurrency)} ${recovery.failedInvoice.currency ?? planCurrency})` : ''} is unpaid. `
                          : 'Your last renewal payment did not go through. '}
                        We retry the payment automatically on your saved card
                        on a limited schedule. You can also update your payment
                        method or pay for the next period to keep your plan.{' '}
                        {recovery?.graceEndsAt
                          ? `Access continues through the grace window ending ${formatDate(recovery.graceEndsAt)}.`
                          : ''}
                      </div>
                      <p>
                        Automatic retry {recovery?.attempts ?? recovery?.checks ?? 0}{' '}
                        of {recovery?.maxAttempts ?? recovery?.maxChecks ?? 3}
                        {recovery?.nextRetryAt ?? recovery?.nextCheckAt
                          ? ` · next retry ${formatDate(recovery.nextRetryAt ?? recovery.nextCheckAt)}`
                          : ' · no further automatic retries scheduled'}.
                        {recovery?.lastError
                          ? ` Last retry result: ${recovery.lastError}.`
                          : ''}
                      </p>
                      <div className={styles.inlineActions}>
                        {canManagePaymentMethod && (
                          <button
                            className="primary-btn"
                            type="button"
                            disabled={manageLinkLoading}
                            onClick={handleUpdatePaymentMethod}
                          >
                            {manageLinkLoading
                              ? 'Opening Paystack…'
                              : 'Update payment method (Paystack)'}
                          </button>
                        )}
                        {canPayForNextPeriod && (
                          <button
                            className="ghost-btn"
                            type="button"
                            onClick={openPaymentMethodModal}
                          >
                            Pay now for next period
                          </button>
                        )}
                      </div>
                    </>
                  )}

                  {autoRenewal?.provisioningError && (
                    <div className={styles.renewalAlert} role="alert">
                      <strong>Recurring setup needs attention.</strong> Your
                      paid access is intact, but Paystack subscription setup
                      did not finish. We will retry it automatically. You can
                      also try again from Billing.
                    </div>
                  )}

                  {canManagePaymentMethod &&
                    autoRenewal?.status !== 'payment_failed' && (
                      <div className={styles.inlineActions}>
                        <button
                          className="ghost-btn"
                          type="button"
                          disabled={manageLinkLoading}
                          onClick={handleUpdatePaymentMethod}
                        >
                          {manageLinkLoading
                            ? 'Opening Paystack…'
                            : 'Update payment method (Paystack)'}
                        </button>
                      </div>
                    )}

                  {autoRenewal?.status === 'cancelled' && (
                    <p>
                      <strong>Cancelled.</strong> No future Paystack charges will
                      be made. Your plan stays available until{' '}
                      <strong>
                        {formatDate(subscription?.currentPeriodEnd)}
                      </strong>
                      . Reactivate below to restore automatic renewal.
                    </p>
                  )}
                </section>
              )}

              <section className={styles.section}>
                <div className={styles.sectionHeader}>
                  <div>
                    <span className={styles.eyebrow}>
                      Custom plan
                    </span>

                    <h2>Need more capacity?</h2>

                    <p>
                      Standard plans have fixed workspace and member limits.
                      Request a custom plan and we will agree the price,
                      interval and capacity with you. After approval you get
                      a support code to enter at checkout before payment.
                    </p>
                  </div>
                </div>

                {customPlanRequests[0] && (
                  <p>
                    Latest request: <strong>{customPlanRequests[0].status}</strong>
                    {customPlanRequests[0].supportCodeLast4
                      ? ` · support code ending ${customPlanRequests[0].supportCodeLast4}`
                      : ''}
                    {customPlanRequests[0].reviewNote
                      ? ` · ${customPlanRequests[0].reviewNote}`
                      : ''}
                  </p>
                )}

                <form
                  className={styles.redeemForm}
                  onSubmit={handleCustomPlanRequest}
                >
                  <div className={styles.redeemRow}>
                    <label htmlFor="custom-plan-base">Base plan</label>
                    <select
                      id="custom-plan-base"
                      value={customRequestPlan}
                      onChange={(event) =>
                        setCustomRequestPlan(event.target.value)
                      }
                      disabled={customRequestLoading}
                    >
                      <option value="pro">Pro</option>
                      <option value="business">Business</option>
                      <option value="premium">Premium</option>
                    </select>

                    <label htmlFor="custom-plan-workspaces">Workspaces</label>
                    <input
                      id="custom-plan-workspaces"
                      type="number"
                      min="1"
                      value={customRequestWorkspaces}
                      onChange={(event) =>
                        setCustomRequestWorkspaces(event.target.value)
                      }
                      disabled={customRequestLoading}
                    />

                    <label htmlFor="custom-plan-seats">Members per workspace</label>
                    <input
                      id="custom-plan-seats"
                      type="number"
                      min="1"
                      value={customRequestSeats}
                      onChange={(event) =>
                        setCustomRequestSeats(event.target.value)
                      }
                      disabled={customRequestLoading}
                    />
                  </div>

                  <div className={styles.redeemRow}>
                    <input
                      aria-label="Custom plan note"
                      value={customRequestNote}
                      onChange={(event) =>
                        setCustomRequestNote(event.target.value)
                      }
                      placeholder="Anything else we should know? (optional)"
                      disabled={customRequestLoading}
                    />
                    <button
                      className="primary-btn"
                      type="submit"
                      disabled={customRequestLoading}
                    >
                      {customRequestLoading
                        ? 'Sending…'
                        : 'Request custom plan'}
                    </button>
                  </div>
                </form>
              </section>

              <section className={styles.section}>
                <div className={styles.sectionHeader}>
                  <div>
                    <span className={styles.eyebrow}>
                      Plans
                    </span>

                    <h2>
                      Choose the right plan
                    </h2>

                    <p>
                      Upgrade or change your subscription
                      as your business grows.
                    </p>
                  </div>

                  <div
                    className={styles.intervalToggle}
                    role="group"
                    aria-label="Billing interval"
                  >
                    {INTERVAL_OPTIONS.map((option) => (
                      <button
                        key={option.id}
                        type="button"
                        className={`${
                          billingInterval === option.id
                            ? styles.intervalOptionActive
                            : styles.intervalOption
                        }`}
                        aria-pressed={
                          billingInterval === option.id
                        }
                        onClick={() =>
                          setBillingInterval(option.id)
                        }
                      >
                        {option.label}

                        {option.hint && (
                          <span>{option.hint}</span>
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                <div className={styles.planGrid}>
                  {plans.map((plan) => {
                    const isCurrent = plan.id === currentPlanId

                    const presentation = pricePresentation(
                      plan,
                      billingInterval,
                    )

                    const isSupportOnly =
                      Boolean(plan.supportOnly) || plan.purchasable === false

                    const isCurrentActionable =
                      isCurrent &&
                      hasPaidSubscription &&
                      (migrationRequired ||
                        autoRenewal?.status === 'authorization_required' ||
                        autoRenewal?.status === 'payment_failed')

                    const isButtonDisabled =
                      (isSupportOnly && !isCurrent) ||
                      (isCurrent && !isCurrentActionable)

                    return (
                      <article
                        className={`${styles.planCard} ${
                          isCurrent ? styles.planCardActive : ''
                        }`}
                        key={plan.id}
                      >
                        <div className={styles.planCardHeader}>
                          <div>
                            <h3>{plan.name}</h3>

                            <p>
                              {plan.description}
                            </p>
                          </div>

                          {isCurrent && (
                            <Badge tone="active">
                              Current
                            </Badge>
                          )}
                        </div>

                        <div className={styles.cardPrice}>
                          {presentation === null ? (
                            <>
                              <strong>Free</strong>
                              <span>forever</span>
                            </>
                          ) : presentation.mode === 'monthly' ? (
                            <>
                              <strong>
                                {formatMoney(
                                  presentation.price,
                                  presentation.currency,
                                )}
                              </strong>

                              <span>/ month</span>
                            </>
                          ) : (
                            <div className={styles.priceStack}>
                              <div className={styles.priceRow}>
                                <strong>
                                  {formatMoney(
                                    presentation.effectiveMonthly,
                                    presentation.currency,
                                  )}
                                </strong>

                                <span>/ month</span>
                              </div>

                              <span className={styles.originalPrice}>
                                {formatMoney(
                                  presentation.monthlyEquivalent,
                                  presentation.currency,
                                )}{' '}
                                / month
                              </span>

                              <span className={styles.billedNote}>
                                Billed{' '}
                                {formatMoney(
                                  presentation.total,
                                  presentation.currency,
                                )}{' '}
                                annually
                              </span>

                              <span className={styles.saveBadge}>
                                Save {presentation.savingsPercent}%
                              </span>
                            </div>
                          )}
                        </div>

                        <ul className={styles.features}>
                          {plan.features.map((feature) => (
                            <li key={feature}>
                              <Check
                                size={13}
                                weight="bold"
                                aria-hidden="true"
                              />

                              {feature}
                            </li>
                          ))}

                          {(plan.upcomingFeatures ?? []).map((feature) => (
                            <li
                              key={feature.name}
                              className={styles.upcomingFeature}
                            >
                              <Clock
                                size={13}
                                weight="bold"
                                aria-hidden="true"
                              />

                              <div className={styles.upcomingFeatureText}>
                                <strong>{feature.name}</strong>

                                <span className={styles.upcomingNote}>
                                  {feature.availability || 'Coming soon'}
                                </span>
                              </div>
                            </li>
                          ))}
                        </ul>

                        <button
                          className={
                            isButtonDisabled
                              ? 'ghost-btn'
                              : 'primary-btn'
                          }
                          type="button"
                          disabled={isButtonDisabled}
                          onClick={() => openPlanModal(plan)}
                        >
                          {isSupportOnly && !isCurrent
                            ? 'Available via support code'
                            : isCurrent && !isCurrentActionable
                              ? 'Current plan'
                              : isCurrentActionable
                                ? migrationRequired ||
                                  autoRenewal?.status === 'authorization_required'
                                  ? 'Enable automatic renewal'
                                  : 'Pay now for next period'
                                : `Choose ${plan.name}`}
                        </button>
                      </article>
                    )
                  })}
                </div>
              </section>

              <section className={styles.section}>
                <div className={styles.sectionHeader}>
                  <div>
                    <span className={styles.eyebrow}>
                      Payment
                    </span>

                    <h2>
                      Payment method
                    </h2>

                    <p>
                      Payments are processed securely by
                      Paystack. Rayern never sees or stores
                      your card details.
                    </p>
                  </div>
                </div>

                <div className={styles.paymentCard}>
                  <div className={styles.paymentIcon}>
                    {paymentMethod?.brand
                      ? paymentMethod.brand.slice(0, 1).toUpperCase()
                      : '$'}
                  </div>

                  <div className={styles.paymentInfo}>
                    {paymentMethod ? (
                      <>
                        <strong>
                          {paymentMethod.brand
                            ? `${paymentMethod.brand} ending ${paymentMethod.last4}`
                            : `Card ending ${paymentMethod.last4}`}
                        </strong>

                        <span>
                          {paymentMethod.email
                            ? `Billing email: ${paymentMethod.email}. `
                            : ''}
                          {autoRenewal?.enabled
                            ? 'Used for automatic renewal.'
                            : 'Saved card. Automatic renewal is off.'}
                        </span>
                      </>
                    ) : currentPlanId !== 'starter' &&
                      (!isCustomPlan || hasPaystackSubscription) ? (
                      <>
                        <strong>No saved payment method</strong>

                        <span>
                          Add a card to enable automatic renewal. Paystack
                          handles card details; Rayern never sees or stores
                          your card number or security code.
                        </span>
                      </>
                    ) : (
                      <>
                        <strong>Secure checkout via Paystack</strong>

                        <span>
                          Card payments are handled entirely on Paystack's
                          secure platform.
                        </span>
                      </>
                    )}
                  </div>

                  {canManagePaymentMethod && (
                    <button
                      className="primary-btn"
                      type="button"
                      disabled={manageLinkLoading}
                      onClick={handleUpdatePaymentMethod}
                    >
                      {manageLinkLoading
                        ? 'Opening Paystack…'
                        : 'Update payment method (Paystack)'}
                    </button>
                  )}

                  {canDetachPaymentMethod && (
                    <button
                      className="ghost-btn"
                      type="button"
                      onClick={openDetachModal}
                    >
                      Remove saved card
                    </button>
                  )}

                  {!canManagePaymentMethod && canEnableRecurring && (
                    <button
                      className="primary-btn"
                      type="button"
                      onClick={openPaymentMethodModal}
                    >
                      Enable automatic renewal
                    </button>
                  )}

                  {!canManagePaymentMethod && canPayForNextPeriod && (
                    <button
                      className="primary-btn"
                      type="button"
                      onClick={openPaymentMethodModal}
                    >
                      Pay now for next period
                    </button>
                  )}
                </div>

                {billing?.storage && (
                  <div className={styles.storageCard}>
                    <div className={styles.paymentInfo}>
                      <strong>
                        File storage
                      </strong>

                      <span>
                        {storageLimitLabel
                          ? `${storageUsedLabel || '0 KB'} of ${storageLimitLabel} used`
                          : 'Storage usage is unavailable.'}
                      </span>

                      <div
                        className={styles.storageBar}
                        role="presentation"
                      >
                        <div
                          className={styles.storageBarFill}
                          style={{ width: `${storagePercent}%` }}
                        />
                      </div>
                    </div>
                  </div>
                )}
              </section>

              <section className={styles.section}>
                <div className={styles.sectionHeader}>
                  <div>
                    <span className={styles.eyebrow}>
                      Billing history
                    </span>

                    <h2>
                      Invoices
                    </h2>

                    <p>
                      View your previous Rayern
                      payments.
                    </p>
                  </div>
                </div>

                <div className={styles.invoiceCard}>
                  {(billing?.payments ?? []).length === 0 ? (
                    <div className={styles.emptyState}>
                      <strong>
                        No invoices yet
                      </strong>

                      <p>
                        Your invoices will appear here
                        after your first payment.
                      </p>
                    </div>
                  ) : (
                    <>
                      <div className={styles.invoiceHeader}>
                        <span>Invoice</span>
                        <span>Date</span>
                        <span>Description</span>
                        <span>Amount</span>
                        <span>Status</span>
                      </div>

                      {(billing?.payments ?? []).map((payment) => {
                        const badge = PAYMENT_BADGES[payment.status] ?? {
                          tone: 'inactive',
                          label: payment.status,
                        }

                        return (
                          <div
                            className={styles.invoiceRow}
                            key={payment.id}
                          >
                            <strong>
                              {payment.reference}
                            </strong>

                            <span>
                              {formatDate(payment.date)}
                            </span>

                            <span>
                              {payment.description}
                              {payment.billingInterval ===
                              'annual'
                                ? ' · annual'
                                : ''}
                            </span>

                            <span>
                              {formatMoney(
                                payment.amount,
                                payment.currency,
                              )}
                            </span>

                            <Badge tone={badge.tone}>
                              {badge.label}
                            </Badge>
                          </div>
                        )
                      })}
                    </>
                  )}
                </div>
              </section>

              {hasPaidSubscription && (
                <section className={styles.dangerZone}>
                  <div>
                    <span className={styles.eyebrow}>
                      Subscription
                    </span>

                    <h2>
                      Cancel subscription
                    </h2>

                    {isCustomPlan && !subscription?.currentPeriodEnd ? (
                      <p>
                        Cancelling ends your support custom plan now and moves
                        the account to Starter. Extra workspaces become paused
                        and read-only; no data is deleted.
                      </p>
                    ) : isNonRenewing ? (
                      <p>
                        Your subscription will not renew. No future charges
                        will be made. Access continues until{' '}
                        {formatDate(
                          subscription.currentPeriodEnd,
                        )}
                        .
                      </p>
                    ) : (
                      <p>
                        Cancellation stops future billing and automatic
                        renewal while keeping your workspace available until
                        the end of the current period.
                      </p>
                    )}
                  </div>

                  {!isNonRenewing && (
                    <button
                      className={styles.dangerButton}
                      type="button"
                      onClick={openCancelModal}
                    >
                      Cancel subscription
                    </button>
                  )}

                  {isNonRenewing && autoRenewal?.canReactivate && (
                    <button
                      className="primary-btn"
                      type="button"
                      disabled={reactivateLoading}
                      onClick={handleReactivateSubscription}
                    >
                      {reactivateLoading
                        ? 'Reactivating…'
                        : 'Reactivate subscription'}
                    </button>
                  )}
                </section>
              )}
            </>
          )}
        </div>
      </PageSection>

      <Modal
        open={Boolean(selectedPlan)}
        onClose={closePlanModal}
        title={`Switch to ${
          selectedPlan?.name ?? 'plan'
        }`}
        subtitle="Confirm plan change"
        footer={
          selectedPlan?.id === 'starter' ? (
            <button
              className="ghost-btn"
              type="button"
              onClick={closePlanModal}
            >
              Close
            </button>
          ) : (
            <>
              <button
                className="ghost-btn"
                type="button"
                onClick={closePlanModal}
                disabled={checkoutLoading}
              >
                Back
              </button>

              <button
                className="primary-btn"
                type="button"
                disabled={checkoutLoading || !autoRenewConsent}
                onClick={startCheckout}
              >
                {checkoutLoading
                  ? isSavedMethodEnable
                    ? 'Saving…'
                    : 'Redirecting…'
                  : isSavedMethodEnable
                    ? 'Agree and enable automatic renewal'
                    : 'Agree and continue to payment'}
              </button>
            </>
          )
        }
      >
        <div className={styles.confirmContent}>
          {selectedPlan?.id === 'starter' ? (
            <>
              <p>
                Starter is Rayern's free plan. To move
                down from{' '}
                <strong>
                  {currentPlanData?.name ?? currentPlanId}
                </strong>
                , cancel your subscription below — your
                paid access continues until the end of the
                current period.
              </p>
            </>
          ) : (
            <>
              <p>
                You're about to switch from{' '}
                <strong>
                  {currentPlanData?.name ?? 'Starter'}
                </strong>{' '}
                to{' '}
                <strong>
                  {selectedPlan?.name}
                </strong>
                .
              </p>

              <div className={styles.confirmPlan}>
                <div>
                  <span>
                    New plan
                  </span>

                  <strong>
                    {selectedPlan?.name}
                  </strong>
                </div>

                <div>
                  <span>
                    Billing
                  </span>

                  <strong>
                    {billingInterval === 'annual'
                      ? 'Annual'
                      : 'Monthly'}
                  </strong>
                </div>

                <div>
                  <span>
                    {isSavedMethodEnable ? 'Next charge' : 'Total today'}
                  </span>

                  <strong>
                    {isSavedMethodEnable
                      ? selectedPresentation === null
                        ? '—'
                        : selectedPresentation.mode === 'monthly'
                          ? `${formatMoney(
                              selectedPresentation.price,
                              selectedPresentation.currency,
                            )}/mo`
                          : `${formatMoney(
                              selectedPresentation.total,
                              selectedPresentation.currency,
                            )}/yr`
                      : selectedPresentation === null
                        ? 'Free'
                        : selectedPresentation.mode === 'monthly'
                          ? `${formatMoney(
                              selectedPresentation.price,
                              selectedPresentation.currency,
                            )}/mo`
                          : `${formatMoney(
                              selectedPresentation.total,
                              selectedPresentation.currency,
                            )}/yr`}
                  </strong>
                </div>
              </div>

              {selectedPresentation?.mode === 'annual' && (
                <p>
                  That works out to{' '}
                  <strong>
                    {formatMoney(
                      selectedPresentation.effectiveMonthly,
                      selectedPresentation.currency,
                    )}
                    /month
                  </strong>{' '}
                  — you save{' '}
                  {selectedPresentation.savingsPercent}% with
                  annual billing.
                </p>
              )}

              {!isSavedMethodEnable && (
                <div className={styles.redeemForm}>
                  <label htmlFor="checkout-support-code">
                    Support code (optional)
                  </label>
                  <input
                    id="checkout-support-code"
                    value={checkoutSupportCode}
                    onChange={(event) =>
                      setCheckoutSupportCode(event.target.value)
                    }
                    placeholder="RAY-SUP-XXXX-XXXX-XXXX"
                    autoComplete="off"
                    disabled={checkoutLoading}
                  />
                  <small>
                    Have an approved custom plan? Enter its support code here
                    before payment. The agreed custom plan, price, interval and
                    capacity replace the plan selected above. Paystack checkout
                    shows the agreed amount.
                  </small>
                </div>
              )}

              {isSavedMethodEnable ? (
                <p>
                  No payment is taken today. Paystack will charge your saved
                  reusable card at the end of your current paid period
                  ({formatDate(subscription?.currentPeriodEnd)}) and each
                  billing cycle after that until you cancel. If a retry is
                  needed, we use the same saved card.
                </p>
              ) : isRenewalPurchase ? (
                <p>
                  Your new paid period is added from the end of your
                  current period. The existing Paystack renewal is stopped
                  and replaced before the new one starts, so you are not
                  charged twice.
                </p>
              ) : null}

              {!isRenewalPurchase && hasPaidSubscription && (
                <p>
                  Your new plan takes effect now and starts a new paid
                  period. The existing Paystack renewal is stopped and
                  replaced, so you are not charged twice.
                </p>
              )}

              {(selectedPresentation || checkoutSupportCode.trim()) && (
                <div className={styles.consentBlock}>
                  <label className={styles.consentLabel}>
                    <input
                      type="checkbox"
                      checked={autoRenewConsent}
                      disabled={checkoutLoading}
                      onChange={(event) =>
                        setAutoRenewConsent(event.target.checked)
                      }
                    />

                    <span>
                      Renew automatically every{' '}
                      {billingInterval === 'annual' ? 'year' : 'month'} at{' '}
                      <strong>
                        {checkoutSupportCode.trim() && !isSavedMethodEnable
                          ? 'the agreed custom price'
                          : selectedPresentation
                            ? `${formatMoney(
                                selectedPresentation.mode === 'monthly'
                                  ? selectedPresentation.price
                                  : selectedPresentation.total,
                                selectedPresentation.currency,
                              )} ${selectedPresentation.currency}`
                            : 'the agreed price'}
                      </strong>{' '}
                      {isSavedMethodEnable
                        ? 'using my saved card on file, until I cancel. I agree to recurring charges and understand Paystack will charge this amount automatically each billing cycle.'
                        : 'using the payment method I authorise in Paystack, until I cancel. I agree to recurring charges and understand Paystack will charge this amount automatically each billing cycle.'}
                    </span>
                  </label>

                  <small>
                    Tick the box to continue — recurring consent is required.
                    Cancel anytime in Billing. Cancellation stops future
                    Paystack charges and access continues to the end of the
                    current paid period.
                  </small>
                </div>
              )}

              <p>
                {isSavedMethodEnable
                  ? 'Your saved card is charged by Paystack. You are not redirected and no payment is taken now.'
                  : "You'll be redirected to Paystack to pay securely. Your plan updates automatically once your payment is verified."}
              </p>
            </>
          )}
        </div>
      </Modal>

      <Modal
        open={isCancelModalOpen}
        onClose={closeCancelModal}
        title="Cancel subscription?"
        subtitle="Confirm cancellation"
        footer={
          <>
            <button
              className="ghost-btn"
              type="button"
              onClick={closeCancelModal}
              disabled={cancelLoading}
            >
              Keep subscription
            </button>

            <button
              className={styles.dangerButton}
              type="button"
              disabled={cancelLoading}
              onClick={confirmCancelSubscription}
            >
              {cancelLoading
                ? 'Cancelling…'
                : 'Cancel subscription'}
            </button>
          </>
        }
      >
        <div className={styles.confirmContent}>
          {isCustomPlan && !subscription?.currentPeriodEnd ? (
            <p>
              This ends your support custom plan now and moves the account to
              the free Starter plan. Extra workspaces become paused and
              read-only. No data is deleted.
            </p>
          ) : (
            <p>
              Your{' '}
              <strong>
                {currentPlanData?.name ?? currentPlanId}
              </strong>{' '}
              plan stays fully active until{' '}
              <strong>
                {formatDate(subscription?.currentPeriodEnd)}
              </strong>
              . After that your workspace moves to the free
              Starter plan and you won't be charged again.
            </p>
          )}
        </div>
      </Modal>

      <Modal
        open={isDetachModalOpen}
        onClose={closeDetachModal}
        title="Remove saved card?"
        subtitle="Detach saved payment method"
        footer={
          <>
            <button
              className="ghost-btn"
              type="button"
              onClick={closeDetachModal}
              disabled={detachLoading}
            >
              Keep saved card
            </button>

            <button
              className={styles.dangerButton}
              type="button"
              disabled={detachLoading}
              onClick={confirmDetachPaymentMethod}
            >
              {detachLoading ? 'Removing…' : 'Remove saved card'}
            </button>
          </>
        }
      >
        <div className={styles.confirmContent}>
          <p>
            This removes the saved card from Rayern and asks Paystack to
            deactivate it. Automatic renewal stops. Your plan stays active
            until{' '}
            <strong>
              {formatDate(subscription?.currentPeriodEnd) ||
                'the end of the current paid period'}
            </strong>
            , and you can add a new card later by choosing a plan.
          </p>
        </div>
      </Modal>

      <Toast
        title="Billing"
        message={toast}
        visible={Boolean(toast)}
        onClose={() => setToast('')}
      />
    </PageLayout>
  )
}

function verificationToastMessage(data) {
  const status = data?.payment?.status

  switch (status) {
    case 'paid':
      return `Payment confirmed — ${
        PLAN_NAME_BY_ID[data?.payment?.plan] ?? 'your plan'
      } is now active.`
    case 'processing':
      return 'Payment received. Activation is finishing — refresh in a moment.'
    case 'pending':
      return 'Payment is still being confirmed. This page will update once it completes.'
    case 'failed':
      return 'The payment could not be completed. You have not been charged.'
    case 'abandoned':
      return 'Checkout closed before payment was completed. You can try again anytime.'
    default:
      if (typeof status === 'string' && status.startsWith('flagged')) {
        return 'This payment needs manual review. Please contact support if you were charged.'
      }
      return 'We could not confirm this payment yet. Please check back shortly.'
  }
}
