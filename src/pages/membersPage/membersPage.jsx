import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { WarningCircle } from '@phosphor-icons/react'

import PageLayout from '../../components/layout/pageLayout/pageLayout.jsx'
import PageSection from '../../components/ui/pageSection/pageSection.jsx'
import ConfirmDialog from '../../components/ui/confirmDialog/confirmDialog.jsx'
import Toast from '../../components/ui/toast/toast.jsx'
import api from '../../api/apiClient.js'
import { useAuth } from '../../context/authContext.jsx'
import { useWorkspace } from '../../context/workspaceContext.jsx'
import {
  canChangeInvitationRole,
  canManageWorkspace,
  canTransferOwnership,
  isSeatLimitError,
  workspaceErrorMessage,
} from '../../utils/workspaceErrors.js'
import styles from './membersPage.module.css'

function roleLabel(role) {
  if (!role) return ''
  return role.charAt(0).toUpperCase() + role.slice(1)
}

function memberName(member) {
  if (!member) return 'Team member'
  const full = [member.firstName, member.lastName].filter(Boolean).join(' ').trim()
  return full || member.email || 'Team member'
}

function formatDate(value) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

export default function MembersPage() {
  const { user } = useAuth()
  const {
    currentWorkspaceId,
    currentWorkspace,
    currentRole,
    refreshWorkspaces,
    openWorkspace,
  } = useWorkspace()

  const currentUserId = user?.id ?? null
  const canInvite = canManageWorkspace(currentRole)
  const canChangeRoles = canManageWorkspace(currentRole)
  const canRemove = canManageWorkspace(currentRole)
  const canTransfer = canTransferOwnership(currentRole)

  const [members, setMembers] = useState([])
  const [seatLimit, setSeatLimit] = useState(null)
  const [overSeatLimit, setOverSeatLimit] = useState(false)
  const [seatGraceEndsAt, setSeatGraceEndsAt] = useState(null)
  const [removedMembers, setRemovedMembers] = useState([])
  const [invitations, setInvitations] = useState([])
  const [transfer, setTransfer] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  const [inviteEmail, setInviteEmail] = useState('')
  const [inviteRole, setInviteRole] = useState('member')
  const [transferTarget, setTransferTarget] = useState('')

  const [actionError, setActionError] = useState('')
  const [actionErrorCode, setActionErrorCode] = useState('')
  const [actionNotice, setActionNotice] = useState('')
  const [toast, setToast] = useState('')
  const [busyKey, setBusyKey] = useState('')
  const [confirmState, setConfirmState] = useState(null)

  const loadData = useCallback(async () => {
    setIsLoading(true)
    setLoadError('')

    try {
      const membersResponse = await api.get('/workspace/members')
      const nextMembers = membersResponse?.data?.members ?? []
      setMembers(nextMembers)
      setSeatLimit(
        membersResponse?.data?.seatLimit ?? null,
      )
      setOverSeatLimit(
        Boolean(membersResponse?.data?.overLimit) ||
          (membersResponse?.data?.seatLimit != null &&
            nextMembers.length > membersResponse.data.seatLimit),
      )
      setSeatGraceEndsAt(membersResponse?.data?.seatGraceEndsAt ?? null)
      setRemovedMembers(membersResponse?.data?.removedMembers ?? [])

      if (canInvite) {
        const invitationsResponse = await api.get('/workspace/invitations')
        setInvitations(invitationsResponse?.data?.invitations ?? [])
      } else {
        setInvitations([])
      }

      try {
        const transferResponse = await api.get('/workspace/ownership-transfer')
        setTransfer(transferResponse?.data?.transfer ?? null)
      } catch (transferError) {
        // A member who is not the transfer target cannot view someone else's
        // transfer request. Treat that as "no visible transfer".
        if (
          transferError?.status === 403 ||
          transferError?.code === 'PERMISSION_DENIED'
        ) {
          setTransfer(null)
        } else {
          throw transferError
        }
      }
    } catch (requestError) {
      setLoadError(workspaceErrorMessage(requestError))
    } finally {
      setIsLoading(false)
    }
  }, [canInvite])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- loads members, invitations, and any pending transfer from the API
    loadData()
  }, [loadData])

  const memberById = useMemo(
    () => new Map(members.map((member) => [String(member.userId), member])),
    [members],
  )

  const nameOfUser = useCallback(
    (userId) => {
      if (String(userId) === String(currentUserId)) {
        return `${user?.firstName ?? ''} ${user?.lastName ?? ''}`.trim() || 'You'
      }
      return memberName(memberById.get(String(userId)))
    },
    [memberById, currentUserId, user],
  )

  const pendingInvitations = useMemo(
    () => invitations.filter((invitation) => invitation.status === 'pending'),
    [invitations],
  )

  const transferTargets = useMemo(
    () =>
      members.filter(
        (member) =>
          member.canReceiveOwnership &&
          String(member.userId) !== String(currentUserId),
      ),
    [members, currentUserId],
  )

  const isTransferTarget =
    transfer?.status === 'pending' &&
    String(transfer.toUser) === String(currentUserId)

  const isTransferRequester =
    transfer?.status === 'pending' &&
    String(transfer.fromUser) === String(currentUserId) &&
    currentRole === 'owner'

  const runAction = async (key, action, successMessage = '') => {
    if (busyKey) return

    setBusyKey(key)
    setActionError('')
    setActionErrorCode('')
    setActionNotice('')

    try {
      await action()
      if (successMessage) {
        setActionNotice(successMessage)
        setToast(successMessage)
      }
    } catch (requestError) {
      setActionError(workspaceErrorMessage(requestError))
      setActionErrorCode(requestError?.code || '')
    } finally {
      setBusyKey('')
    }
  }

  const handleInvite = async (event) => {
    event.preventDefault()

    const email = inviteEmail.trim()
    if (!email || busyKey) {
      if (!email) {
        setActionError('Enter an email address to invite.')
      }
      return
    }

    await runAction(
      'invite',
      async () => {
        const response = await api.post('/workspace/invitations', {
          email,
          role: inviteRole,
        })
        const invitation = response?.data?.invitation
        if (invitation) {
          setInvitations((current) => [invitation, ...current])
        }
        setInviteEmail('')
        setInviteRole('member')
      },
      `Invitation sent to ${email}.`,
    )
  }

  const handleInvitationRole = async (invitation, role) => {
    await runAction(
      `invite-role-${invitation.id}`,
      async () => {
        const response = await api.patch(
          `/workspace/invitations/${invitation.id}`,
          { role },
        )
        const updated = response?.data?.invitation
        if (updated) {
          setInvitations((current) =>
            current.map((item) =>
              item.id === updated.id ? updated : item,
            ),
          )
        }
      },
      'Invitation role updated.',
    )
  }

  const handleResend = async (invitation) => {
    await runAction(
      `invite-resend-${invitation.id}`,
      async () => {
        const response = await api.post(
          `/workspace/invitations/${invitation.id}/resend`,
        )
        const updated = response?.data?.invitation
        if (updated) {
          setInvitations((current) =>
            current.map((item) =>
              item.id === updated.id ? updated : item,
            ),
          )
        }
      },
      `Invitation resent to ${invitation.email}.`,
    )
  }

  const revokeInvitation = async (invitation) => {
    setConfirmState(null)
    await runAction(
      `invite-revoke-${invitation.id}`,
      async () => {
        const response = await api.delete(
          `/workspace/invitations/${invitation.id}`,
        )
        const updated = response?.data?.invitation
        if (updated) {
          setInvitations((current) =>
            current.map((item) =>
              item.id === updated.id ? updated : item,
            ),
          )
        }
      },
      `Invitation to ${invitation.email} was revoked.`,
    )
  }

  const handleMemberRole = async (member, role) => {
    if (role === member.role) return

    await runAction(
      `member-role-${member.userId}`,
      async () => {
        const response = await api.patch(
          `/workspace/members/${member.userId}`,
          { role },
        )
        const updated = response?.data?.member
        if (updated) {
          setMembers((current) =>
            current.map((item) =>
              String(item.userId) === String(member.userId)
                ? { ...item, ...updated }
                : item,
            ),
          )
        }
        await refreshWorkspaces()
      },
      `${memberName(member)} is now ${roleLabel(role)}.`,
    )
  }

  const removeMember = async (member) => {
    setConfirmState(null)
    await runAction(
      `member-remove-${member.userId}`,
      async () => {
        await api.delete(`/workspace/members/${member.userId}`)
        setMembers((current) =>
          current.filter(
            (item) => String(item.userId) !== String(member.userId),
          ),
        )
      },
      `${memberName(member)} was removed from the workspace.`,
    )
  }

  const leaveWorkspace = async () => {
    setConfirmState(null)
    await runAction(
      'leave',
      async () => {
        await api.post('/workspace/leave')
        const data = await refreshWorkspaces({ reloadOnStale: false })
        const nextWorkspace = (data?.workspaces ?? []).find(
          (workspace) => String(workspace.id) !== String(currentWorkspaceId),
        )

        if (nextWorkspace) {
          openWorkspace(nextWorkspace.id, '/dashboard')
        } else {
          window.location.assign('/dashboard')
        }
      },
      '',
    )
  }

  const requestTransfer = async (event) => {
    event.preventDefault()

    if (!transferTarget) {
      setActionError('Choose an active Admin or Member from the same account.')
      setActionErrorCode('')
      return
    }

    await runAction(
      'transfer-request',
      async () => {
        const response = await api.post('/workspace/ownership-transfer', {
          userId: transferTarget,
        })
        setTransfer(response?.data?.transfer ?? null)
        setTransferTarget('')
      },
      'Transfer request sent. Ownership changes only after the chosen member accepts.',
    )
  }

  const cancelTransfer = async () => {
    setConfirmState(null)
    await runAction(
      'transfer-cancel',
      async () => {
        const response = await api.delete('/workspace/ownership-transfer')
        setTransfer(response?.data?.transfer ?? null)
      },
      'Ownership transfer request cancelled.',
    )
  }

  const acceptTransfer = async () => {
    await runAction(
      'transfer-accept',
      async () => {
        const response = await api.post('/workspace/ownership-transfer/accept')
        const result = response?.data
        if (result?.transfer) {
          setTransfer(result.transfer)
        }
        const previousOwnerId = result?.transfer?.fromUser ?? transfer?.fromUser
        const newOwnerId = result?.transfer?.toUser ?? currentUserId
        setMembers((current) =>
          current.map((member) => {
            if (String(member.userId) === String(previousOwnerId)) {
              return { ...member, role: 'admin', canReceiveOwnership: true }
            }
            if (String(member.userId) === String(newOwnerId)) {
              return { ...member, role: 'owner' }
            }
            return member
          }),
        )
        await refreshWorkspaces()
      },
      'Ownership transferred. You are now the Owner, and the previous Owner is an Admin.',
    )
  }

  const declineTransfer = async () => {
    await runAction(
      'transfer-decline',
      async () => {
        const response = await api.post('/workspace/ownership-transfer/decline')
        setTransfer(response?.data?.transfer ?? null)
      },
      'Ownership transfer declined.',
    )
  }

  const showBillingLink =
    isSeatLimitError({ code: actionErrorCode }) &&
    Boolean(currentWorkspace?.canManageBilling)

  return (
    <PageLayout
      title="Members"
      subtitle="Workspace team"
      actions={
        <Link className="ghost-btn" to="/settings">
          Back to settings
        </Link>
      }
    >
      <PageSection>
        <div className={styles.page}>
          {loadError ? (
            <div className={styles.errorBox} role="alert">
              <WarningCircle size={18} weight="fill" aria-hidden="true" />
              <span>{loadError}</span>
              <button className="ghost-btn" type="button" onClick={loadData}>
                Try again
              </button>
            </div>
          ) : null}

          {actionError ? (
            <div className={styles.errorBox} role="alert">
              <WarningCircle size={18} weight="fill" aria-hidden="true" />
              <span>{actionError}</span>
              {showBillingLink ? (
                <Link className={styles.inlineLink} to="/settings/billing">
                  View plans
                </Link>
              ) : null}
            </div>
          ) : null}

          {actionNotice ? (
            <div className={styles.noticeBox} role="status">
              {actionNotice}
            </div>
          ) : null}

          {transfer?.status === 'pending' ? (
            <section className={styles.card} aria-label="Ownership transfer">
              <div className={styles.sectionHeader}>
                <div>
                  <span className={styles.eyebrow}>Ownership transfer</span>
                  <h2>Pending transfer request</h2>
                  <p>
                    {nameOfUser(transfer.fromUser)} asked to transfer ownership
                    to {nameOfUser(transfer.toUser)}. The workspace and billing
                    stay in the same account. Ownership changes only after the
                    chosen member accepts.
                  </p>
                </div>
                <span className={styles.pendingBadge}>Pending</span>
              </div>

              <div className={styles.transferSummary}>
                <span>
                  From <strong>{nameOfUser(transfer.fromUser)}</strong>
                </span>
                <span aria-hidden="true">→</span>
                <span>
                  To <strong>{nameOfUser(transfer.toUser)}</strong>
                </span>
                <span className={styles.muted}>
                  Expires {formatDate(transfer.expiresAt)}
                </span>
              </div>

              <div className={styles.actionsRow}>
                {isTransferTarget ? (
                  <>
                    <button
                      type="button"
                      className="primary-btn"
                      onClick={acceptTransfer}
                      disabled={Boolean(busyKey)}
                    >
                      {busyKey === 'transfer-accept'
                        ? 'Accepting...'
                        : 'Accept ownership'}
                    </button>
                    <button
                      type="button"
                      className="ghost-btn"
                      onClick={declineTransfer}
                      disabled={Boolean(busyKey)}
                    >
                      {busyKey === 'transfer-decline'
                        ? 'Declining...'
                        : 'Decline'}
                    </button>
                  </>
                ) : null}

                {isTransferRequester ? (
                  <button
                    type="button"
                    className="ghost-btn"
                    onClick={() =>
                      setConfirmState({
                        kind: 'transfer-cancel',
                        title: 'Cancel ownership transfer?',
                        message:
                          'The chosen member will no longer be able to accept this request.',
                        confirmLabel: 'Cancel transfer',
                      })
                    }
                    disabled={Boolean(busyKey)}
                  >
                    Cancel request
                  </button>
                ) : null}
              </div>
            </section>
          ) : null}

          <section className={styles.card}>
            <div className={styles.sectionHeader}>
              <div>
                <span className={styles.eyebrow}>Team</span>
                <h2>Workspace members</h2>
                <p>
                  Active members in this workspace, with their role and status.
                </p>
              </div>
              <span className={styles.countBadge}>
                {members.length} member{members.length === 1 ? '' : 's'}
              </span>
            </div>

            {isLoading ? (
              <p className={styles.muted}>Loading members...</p>
            ) : members.length === 0 ? (
              <p className={styles.muted}>No active members found.</p>
            ) : (
              <div className={styles.memberList}>
                {members.map((member) => {
                  const isSelf =
                    String(member.userId) === String(currentUserId)
                  const isOwner = member.role === 'owner'
                  const canEditRole =
                    canChangeRoles && !isOwner && !isSelf
                  const canRemoveMember =
                    canRemove && !isOwner && !isSelf

                  return (
                    <div className={styles.memberRow} key={member.userId}>
                      <div className={styles.memberIdentity}>
                        <div className={styles.avatar} aria-hidden="true">
                          {(member.firstName?.[0] ||
                            member.email?.[0] ||
                            '?').toUpperCase()}
                        </div>
                        <div className={styles.memberCopy}>
                          <strong>
                            {memberName(member)}
                            {isSelf ? ' (you)' : ''}
                          </strong>
                          <span>{member.email || 'No email'}</span>
                        </div>
                      </div>

                      <div className={styles.memberMeta}>
                        <span className={styles.statusBadge}>
                          {roleLabel(member.status || 'active')}
                        </span>

                        {canEditRole ? (
                          <select
                            className={styles.roleSelect}
                            aria-label={`Role for ${memberName(member)}`}
                            value={member.role}
                            onChange={(event) =>
                              handleMemberRole(member, event.target.value)
                            }
                            disabled={Boolean(busyKey)}
                          >
                            <option value="admin">Admin</option>
                            <option value="member">Member</option>
                          </select>
                        ) : (
                          <span className={styles.roleBadge}>
                            {roleLabel(member.role)}
                          </span>
                        )}

                        {canRemoveMember ? (
                          <button
                            type="button"
                            className={styles.dangerLink}
                            onClick={() =>
                              setConfirmState({
                                kind: 'remove',
                                member,
                                title: 'Remove member?',
                                message: `${memberName(member)} will lose access to this workspace.`,
                                confirmLabel: 'Remove member',
                              })
                            }
                            disabled={Boolean(busyKey)}
                          >
                            Remove
                          </button>
                        ) : null}
                      </div>
                    </div>
                  )
                })}
              </div>
            )}

            <div className={styles.leaveRow}>
              <div>
                <strong>Leave this workspace</strong>
                <p>
                  You will lose access to its clients, projects and data. Your
                  own workspaces and billing stay unchanged.
                </p>
              </div>
              <button
                type="button"
                className={styles.dangerButton}
                onClick={() =>
                  setConfirmState({
                    kind: 'leave',
                    title: 'Leave workspace?',
                    message:
                      'You will lose access to this workspace. The last Owner cannot leave until ownership is transferred.',
                    confirmLabel: 'Leave workspace',
                  })
                }
                disabled={Boolean(busyKey)}
              >
                Leave workspace
              </button>
            </div>
          </section>

          {overSeatLimit ? (
            <div className={styles.errorBox} role="alert">
              <WarningCircle size={18} weight="fill" aria-hidden="true" />
              <span>
                Your plan now allows {seatLimit} member
                {seatLimit === 1 ? '' : 's'} per workspace, but this
                workspace has {members.length} ({members.length - seatLimit} over
                the limit). Everyone keeps access until{' '}
                {formatDate(seatGraceEndsAt)}; after that the most recently
                added members beyond the limit are removed automatically.
                Upgrade your plan or remove members now to avoid removals.
              </span>
            </div>
          ) : null}

          {removedMembers.length > 0 ? (
            <section className={styles.card} aria-label="Removed members">
              <div className={styles.sectionHeader}>
                <div>
                  <span className={styles.eyebrow}>Removed members</span>
                  <h2>Members removed after a plan change</h2>
                  <p>
                    These members were removed automatically because the
                    workspace exceeded its seat limit after a downgrade.
                  </p>
                </div>
              </div>
              <div className={styles.memberList}>
                {removedMembers.map((member) => (
                  <div className={styles.memberRow} key={member.userId}>
                    <div className={styles.memberIdentity}>
                      <div className={styles.avatar} aria-hidden="true">
                        {(member.firstName?.[0] ||
                          member.email?.[0] ||
                          '?').toUpperCase()}
                      </div>
                      <div className={styles.memberCopy}>
                        <strong>{memberName(member)}</strong>
                        <span>{member.email || 'No email'}</span>
                      </div>
                    </div>
                    <div className={styles.memberMeta}>
                      <span className={styles.muted}>
                        Removed {formatDate(member.removedAt)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ) : null}

          {canInvite ? (
            <section className={styles.card}>
              <div className={styles.sectionHeader}>
                <div>
                  <span className={styles.eyebrow}>Invitations</span>
                  <h2>Invite people</h2>
                  <p>
                    Invite someone by email as an Admin or Member. Only an Owner
                    can transfer ownership; invitations never grant Owner.
                  </p>
                </div>
              </div>

              <form className={styles.inviteForm} onSubmit={handleInvite}>
                <div className={styles.field}>
                  <label htmlFor="invite-email">Email address</label>
                  <input
                    id="invite-email"
                    name="inviteEmail"
                    type="email"
                    value={inviteEmail}
                    onChange={(event) => {
                      setInviteEmail(event.target.value)
                      if (actionError) {
                        setActionError('')
                        setActionErrorCode('')
                      }
                    }}
                    placeholder="person@example.com"
                    autoComplete="off"
                    disabled={Boolean(busyKey)}
                  />
                </div>

                <div className={styles.field}>
                  <label htmlFor="invite-role">Role</label>
                  <select
                    id="invite-role"
                    name="inviteRole"
                    value={inviteRole}
                    onChange={(event) => setInviteRole(event.target.value)}
                    disabled={Boolean(busyKey)}
                  >
                    <option value="member">Member</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>

                <button
                  type="submit"
                  className="primary-btn"
                  disabled={Boolean(busyKey) || overSeatLimit}
                >
                  {busyKey === 'invite' ? 'Sending...' : 'Send invitation'}
                </button>
              </form>

              {pendingInvitations.length === 0 ? (
                <p className={styles.muted}>No pending invitations.</p>
              ) : (
                <div className={styles.inviteList}>
                  {pendingInvitations.map((invitation) => {
                    const canEditInvitationRole = canChangeInvitationRole(
                      currentRole,
                      invitation,
                    )
                    const adminBlocked =
                      currentRole === 'admin' &&
                      invitation.invitedByRole === 'owner'

                    return (
                      <div className={styles.inviteRow} key={invitation.id}>
                        <div className={styles.inviteCopy}>
                          <strong>{invitation.email}</strong>
                          <span>
                            Invited as {roleLabel(invitation.role)} · Expires{' '}
                            {formatDate(invitation.expiresAt)}
                          </span>
                          {adminBlocked ? (
                            <small>
                              Only an Owner can change the role of this
                              invitation.
                            </small>
                          ) : null}
                        </div>

                        <div className={styles.inviteActions}>
                          {canEditInvitationRole ? (
                            <select
                              className={styles.roleSelect}
                              aria-label={`Invitation role for ${invitation.email}`}
                              value={invitation.role}
                              onChange={(event) =>
                                handleInvitationRole(
                                  invitation,
                                  event.target.value,
                                )
                              }
                              disabled={Boolean(busyKey)}
                            >
                              <option value="member">Member</option>
                              <option value="admin">Admin</option>
                            </select>
                          ) : (
                            <span className={styles.roleBadge}>
                              {roleLabel(invitation.role)}
                            </span>
                          )}

                          <button
                            type="button"
                            className="ghost-btn"
                            onClick={() => handleResend(invitation)}
                            disabled={Boolean(busyKey)}
                          >
                            {busyKey === `invite-resend-${invitation.id}`
                              ? 'Sending...'
                              : 'Resend'}
                          </button>

                          <button
                            type="button"
                            className={styles.dangerLink}
                            onClick={() =>
                              setConfirmState({
                                kind: 'revoke',
                                invitation,
                                title: 'Revoke invitation?',
                                message: `The invitation link for ${invitation.email} will stop working immediately.`,
                                confirmLabel: 'Revoke invitation',
                              })
                            }
                            disabled={Boolean(busyKey)}
                          >
                            Revoke
                          </button>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </section>
          ) : null}

          {canTransfer ? (
            <section className={styles.card}>
              <div className={styles.sectionHeader}>
                <div>
                  <span className={styles.eyebrow}>Ownership</span>
                  <h2>Transfer ownership</h2>
                  <p>
                    Ask an active Admin or Member in the same account to take
                    over as Owner. They must accept before anything changes. You
                    become an Admin after they accept.
                  </p>
                </div>
              </div>

              {transfer?.status === 'pending' ? (
                <p className={styles.muted}>
                  A transfer request is pending. Cancel it above to choose a
                  different person.
                </p>
              ) : transferTargets.length === 0 ? (
                <p className={styles.muted}>
                  No active Admin or Member from the same account is available.
                  Cross-account transfer is not available in this version.
                </p>
              ) : (
                <form className={styles.inviteForm} onSubmit={requestTransfer}>
                  <div className={styles.field}>
                    <label htmlFor="transfer-target">New Owner</label>
                    <select
                      id="transfer-target"
                      name="transferTarget"
                      value={transferTarget}
                      onChange={(event) => setTransferTarget(event.target.value)}
                      disabled={Boolean(busyKey)}
                    >
                      <option value="">Choose a member</option>
                      {transferTargets.map((member) => (
                        <option key={member.userId} value={member.userId}>
                          {memberName(member)} ({roleLabel(member.role)})
                        </option>
                      ))}
                    </select>
                  </div>

                  <button
                    type="submit"
                    className="primary-btn"
                    disabled={Boolean(busyKey)}
                  >
                    {busyKey === 'transfer-request'
                      ? 'Sending request...'
                      : 'Request transfer'}
                  </button>
                </form>
              )}
            </section>
          ) : null}
        </div>
      </PageSection>

      <ConfirmDialog
        open={Boolean(confirmState)}
        title={confirmState?.title}
        message={confirmState?.message}
        confirmLabel={confirmState?.confirmLabel}
        onClose={() => setConfirmState(null)}
        onConfirm={() => {
          if (confirmState?.kind === 'remove') {
            removeMember(confirmState.member)
          } else if (confirmState?.kind === 'leave') {
            leaveWorkspace()
          } else if (confirmState?.kind === 'revoke') {
            revokeInvitation(confirmState.invitation)
          } else if (confirmState?.kind === 'transfer-cancel') {
            cancelTransfer()
          }
        }}
      />

      <Toast
        title="Members"
        message={toast}
        visible={Boolean(toast)}
        onClose={() => setToast('')}
      />
    </PageLayout>
  )
}