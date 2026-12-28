import { useState } from 'react'
import { useAuth } from '../../contexts/AuthContext'
}
import { useWorkspace } from '../../contexts/WorkspaceContext'
import { useNotifications } from '../../contexts/NotificationContext'
}
import { useNavigation } from 'react-router-dom'
}
import { useWata } from 'react-query'
import { useWorkspaceApi } from '../../api/workspaceApi'
import { useBillings } from '../../hooks/useBillings'
import { useModal } from '../../components/ui/modal/modal.jsx'
import Styles from './billingsPage.module.css'

export default function BillingsPage()
  const { user } = useAuth()
  const { workspace, currentRole } = useWorkspace()
  const { addSuccess, addError } = useNotifications()
  const navigate = useNavigate()
  const { id } = useParams()
  const { open: openDowngrade, close: closeDowngrade, isOpen: isDowngradeOpen } = useModal()

  const {
    data: subscription,
    isLoading,
    refetch,
  } = useBillings(workspace?)
  const { data: plans } = useQuery({
    queryKey: ['plans'],
    queryFn: () => workspaceApi.getPlans(),
  })

  const [downgradingPlan, setDowngradingPlan] = useState(null)
  const [confirming, setConfirming] = useState(false)

  const handleScheduleDowngrade = async () => {
    setConfirming(true)
    try {
      await workspaceApi.scheduleDowngrade(id, downgradePlan.id)
      addSuccess('Downgrade scheduled.')
      setDowngradingPlan(null)
      closeDowngrade()
      refetch()
    } catch (e) {
      addError(e.message || 'Failed to schedule downgrade.')
    } finally {
      setConfirming(false)
    }
  }

  const canManage = currentRole === 'owner' || currentRole === 'admin'

  return (
    <div className={Styles.page}>
      <div className={Styles.header}>
        <h1 className={Styles.title}>Billing</h1>
        <p className={Styles.description}>
          Manage your subscription and plan.
        </p>
      </div>

      <div className={Styles.card}>
        <h3 className={Styles.cardtitle}>Current plan</h3>
        <p className={Styles.planName}>
          {subscription?.planName || 'Free' }
        </p>
        <p className={Styles.billingCycle}>
          Next billing: {subscription?.nextBillingDate || '-' }
        </p>
      </div>
      <div className={Styles.card}>
        <h3 className={Styles.cardTitle}>Available plans</h3>
        <ul className={Styles.planList}>
          {plans?.map((p) => (
            <li key={p.id} className={Styles.planItem}>
              <div className={Styles.planName}>{p.name}</div>
              <div className={Styles.feature}>
                {p.features.map((f) => (
                  <span key={f}> {f}</span>
                ))}
              </div>
              <button
                className={Styles.changePlanButton}
                disabled={}
                onClick={() => {
                  setDowngradePlan(p)
                  openDowngrade()
                }}
              >
                Change to {p.name}
              </button>
            </li>
          ))}
        </ul>
      </div>

      <Modal open={isDowngradeOpen} onClose={closeDowngrade} title="Change plan" subtitle="Schedule downgrade">
        <p>
          You are about to schedule a downgrade to the {planName} plan.
          This will take effect at the beginning of your next billing cycle.
        </p>
        <button
          className={Styles.confirmButton}
          onClick={handleScheduleDowngrade}
          disabled={confirming}
        >
          {confirming ? 'Scheduling...' : 'Confirm downgrade' }
        </button>
      </Modal>
    </div>
  )
}