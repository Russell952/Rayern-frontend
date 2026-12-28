const MESSAGES = {
  WORKSPACE_ACCESS_DENIED:
    'You do not have access to that workspace. Pick another workspace or ask an Owner to add you.',
  PERMISSION_DENIED: 'You do not have permission to do that in this workspace.',
  LAST_OWNER_PROTECTED:
    'This is the last Owner. Promote another Owner or transfer ownership before leaving or removing them.',
  OWNER_ANCHOR_TRANSFER_REQUIRED:
    'Transfer workspace ownership instead of changing the account owner role directly.',
  SEAT_LIMIT_REACHED:
    'This workspace has no free seats on its current plan. Upgrade the plan or remove a member to invite more people.',
  WORKSPACE_LIMIT_REACHED:
    'Your plan has reached its workspace limit. Upgrade your plan to create another workspace.',
  INVITATION_EXPIRED: 'This invitation has expired. Ask an Owner or Admin for a new invitation.',
  INVITATION_REVOKED: 'This invitation was revoked by a workspace Owner or Admin.',
  INVITATION_DECLINED: 'This invitation was declined.',
  INVITATION_ALREADY_ACCEPTED: 'This invitation has already been used.',
  INVITATION_NOT_FOUND: 'This invitation link is not valid.',
  INVITATION_EMAIL_MISMATCH:
    'This invitation was sent to a different email address. Sign in with the invited email address.',
  INVITATION_ALREADY_PENDING:
    'A pending invitation already exists for this email. Resend or revoke it instead.',
  ALREADY_WORKSPACE_MEMBER: 'This email already belongs to a workspace member.',
  ACCOUNT_EXISTS_SIGN_IN:
    'An account already exists for this email. Sign in to accept the invitation.',
  CROSS_ACCOUNT_TRANSFER_NOT_SUPPORTED:
    'Ownership can only move to a member in the same account in this version.',
  TRANSFER_ALREADY_PENDING:
    'A pending ownership transfer already exists. Cancel it before sending a new request.',
  TRANSFER_EXPIRED: 'This ownership transfer request has expired.',
  TRANSFER_NOT_TARGET: 'Only the chosen member can respond to this transfer.',
  TRANSFER_NOT_FOUND: 'No pending ownership transfer was found.',
  TRANSFER_INVALID_STATE:
    'The workspace membership changed. Ask the Owner to send a new transfer request.',
  INVALID_NEW_OWNER: 'Choose another active Admin or Member as the new Owner.',
  INVALID_TRANSFER_TARGET:
    'Ownership can only be transferred to an active Admin or Member.',
  FEATURE_NOT_ENTITLED:
    'That feature is not included in the current plan. Open Billing to see available plans.',
  PARENT_HAS_ACTIVE_SUBTASKS:
    'This task still has active subtasks. Cancel or delete the subtasks first, then delete the task.',
  SUBTASK_NOT_CANCELLED:
    'Only a cancelled subtask can be deleted. Cancel the subtask first.',
  COMPLETED_TASK_REOPEN_DENIED:
    'Only a workspace Owner or Admin can reopen a completed task.',
  COMPLETED_SUBTASK_EDIT_LOCKED:
    'Members cannot edit a completed subtask. Reopen it first.',
  COMPLETED_SUBTASK_REOPEN_DENIED:
    'Members can only reopen their own completed subtasks.',
  COMPLETED_TASK_ASSIGNEE_LOCKED:
    'This task or subtask is completed. Reopen it before changing the assignee.',
  ASSIGNEE_NOT_ACTIVE_MEMBER:
    'Choose an active member of this workspace as the assignee.',
  SUBTASK_PROJECT_MISMATCH:
    'A subtask must use the same project as its parent task.',
  TASK_NOT_FOUND: 'This task was not found in the active workspace.',
  SUBTASK_NOT_FOUND: 'This subtask was not found under this task.',
  INVALID_TASK_STATUS: 'Choose a valid task or subtask status.',
  COMMENT_REQUIRED: 'Write a comment before posting it.',
  WORKSPACE_PAUSED:
    'This workspace is paused and read-only. Upgrade your plan or ask the Owner to choose this workspace as active to make changes.',
  WORKSPACE_PENDING_DELETION:
    'This workspace is pending deletion and read-only. Cancel the deletion request to make changes.',
  WORKSPACE_DELETE_CONFIRMATION_MISMATCH:
    'Type the workspace name exactly to confirm deletion.',
  WORKSPACE_DELETION_ALREADY_REQUESTED:
    'Workspace deletion is already scheduled. Cancel the request to keep the workspace.',
  WORKSPACE_DELETION_NOT_REQUESTED:
    'There is no pending workspace deletion to cancel.',
  WORKSPACE_NOT_FOUND: 'This workspace was not found.',
  WORKSPACE_NOT_PAUSED: 'This workspace is not paused.',
  RECYCLE_ITEM_NOT_FOUND:
    'This recycle bin item was not found in the active workspace.',
  RECORD_NOT_FOUND: 'This record was not found in the active workspace.',
  INVALID_RECORD_TYPE: 'This record type cannot be restored from the recycle bin.',
  SUPPORT_CODE_NOT_FOUND:
    'This support code was not found. Check the code and try again.',
  SUPPORT_CODE_WRONG_ACCOUNT:
    'This support code belongs to a different account.',
  SUPPORT_CODE_ALREADY_USED: 'This support code has already been used.',
  SUPPORT_CODE_IN_USE:
    'This support code is already in use by another checkout. Try again shortly.',
  SUPPORT_CODE_EXPIRED: 'This support code has expired.',
  SUPPORT_CODE_REQUIRED: 'Enter a support code.',
  CUSTOM_PLAN_REQUEST_PENDING:
    'You already have a custom plan request waiting for review.',
  CUSTOM_PLAN_REQUEST_NOT_FOUND: 'Custom plan request not found.',
  INVALID_SUPPORT_CODE_PLAN:
    'Support codes and custom plans are only available on the Premium plan.',
  INVALID_SUPPORT_CODE_AMOUNT:
    'The custom monthly total must be at least the base plan monthly price.',
  INVALID_SUPPORT_CODE_LIMITS:
    'Workspace and seat capacity must be whole numbers of at least 1.',
  SUPPORT_CODE_ACCOUNT_NOT_FOUND:
    'No Rayern account uses that email address.',
}

export function workspaceErrorMessage(error) {
  if (!error) {
    return 'Something went wrong. Please try again.'
  }

  if (error.code && MESSAGES[error.code]) {
    return MESSAGES[error.code]
  }

  return error.message || 'Something went wrong. Please try again.'
}

export function isSeatLimitError(error) {
  return error?.code === 'SEAT_LIMIT_REACHED'
}

export function isWorkspaceLimitError(error) {
  return error?.code === 'WORKSPACE_LIMIT_REACHED'
}

export function canManageWorkspace(role) {
  return role === 'owner' || role === 'admin'
}

export function canTransferOwnership(role) {
  return role === 'owner'
}

export function canDeleteTasks(role) {
  return role === 'owner' || role === 'admin'
}

export function canManageRecycleBin(role) {
  return role === 'owner' || role === 'admin'
}

export function isWorkspacePausedError(error) {
  return error?.code === 'WORKSPACE_PAUSED'
}

export function canChangeInvitationRole(role, invitation) {
  if (role === 'owner') {
    return true
  }

  if (role === 'admin') {
    return invitation?.invitedByRole !== 'owner'
  }

  return false
}
