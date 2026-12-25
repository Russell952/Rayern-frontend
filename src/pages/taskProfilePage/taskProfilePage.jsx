import { useEffect, useMemo, useState } from 'react'
import {
  Link,
  useNavigate,
  useParams,
} from 'react-router-dom'
import { ArrowRight, ArrowLeft } from '@phosphor-icons/react'

import PageLayout from '../../components/layout/pageLayout/pageLayout.jsx'
import PageSection from '../../components/ui/pageSection/pageSection.jsx'
import Avatar from '../../components/ui/avatar/avatar.jsx'
import Badge from '../../components/ui/badge/badge.jsx'
import Drawer from '../../components/ui/drawer/drawer.jsx'
import Modal from '../../components/ui/modal/modal.jsx'
import ConfirmDialog from '../../components/ui/confirmDialog/confirmDialog.jsx'
import TaskForm from '../../components/forms/taskForm/taskForm.jsx'
import Toast from '../../components/ui/toast/toast.jsx'

import api from '../../api/apiClient.js'
import { useTasks } from '../../context/taskContext.jsx'
import { useProjects } from '../../context/projectContext.jsx'
import { useWorkspace } from '../../context/workspaceContext.jsx'
import { useAuth } from '../../context/authContext.jsx'
import {
  canDeleteTasks,
  workspaceErrorMessage,
} from '../../utils/workspaceErrors.js'

import styles from './taskProfilePage.module.css'

const defaultForm = {
  title: '',
  description: '',
  project: '',
  priority: 'Medium',
  status: 'Todo',
  dueDate: '',
  assignee: '',
}

const SUBTASK_STATUSES = ['Todo', 'In Progress', 'Completed', 'Cancelled']

function getAssigneeId(assignee) {
  if (!assignee) return ''
  if (typeof assignee === 'object') return assignee._id || assignee.id || ''
  return assignee
}

function getAssigneeName(assignee) {
  if (!assignee) return 'Unassigned'
  if (typeof assignee === 'string') return 'Assigned'
  const full = [assignee.firstName, assignee.lastName].filter(Boolean).join(' ').trim()
  return full || assignee.email || 'Unassigned'
}

function getMemberName(member) {
  const full = [member.firstName, member.lastName].filter(Boolean).join(' ').trim()
  return full || member.email || 'Member'
}

function formatDateTime(value) {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function validateTask(values) {
  const nextErrors = {}

  if (!values.title.trim()) {
    nextErrors.title = 'Task name is required.'
  }

  if (!values.project) {
    nextErrors.project = 'Project is required.'
  }

  return nextErrors
}

function getStatusTone(status) {
  switch (status) {
    case 'In Progress':
      return 'active'

    case 'Completed':
    case 'Cancelled':
      return 'inactive'

    case 'Todo':
    default:
      return 'lead'
  }
}

function getPriorityTone(priority) {
  switch (priority) {
    case 'High':
      return 'atRisk'

    case 'Low':
      return 'inactive'

    case 'Medium':
    default:
      return 'lead'
  }
}

function formatDate(date) {
  if (!date) {
    return 'Not set'
  }

  const parsedDate = new Date(date)

  if (Number.isNaN(parsedDate.getTime())) {
    return 'Not set'
  }

  return parsedDate.toLocaleDateString(
    undefined,
    {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    },
  )
}

function getProjectId(project) {
  if (!project) {
    return ''
  }

  if (typeof project === 'object') {
    return project._id || project.id || ''
  }

  return project
}

function getProjectName(project) {
  if (!project) {
    return 'No project assigned'
  }

  if (typeof project === 'object') {
    return project.name || 'Unknown project'
  }

  return 'Project'
}

function getClientId(client) {
  if (!client) {
    return null
  }

  if (typeof client === 'object') {
    return client._id || client.id || null
  }

  return client
}

function getClientName(client) {
  if (!client) {
    return 'No client assigned'
  }

  if (typeof client === 'object') {
    return (
      client.name ||
      client.company ||
      'Unknown client'
    )
  }

  return 'Client'
}

export default function TaskProfilePage() {
  const { id } = useParams()
  const navigate = useNavigate()

  const {
    getTask,
    updateTask,
    deleteTask,
    error: taskError,
    clearError,
  } = useTasks()

  const { projects = [] } = useProjects()
  const { currentRole } = useWorkspace()
  const { user } = useAuth()
  const canDelete = canDeleteTasks(currentRole)
  const canManageTasks = canDelete

  const [task, setTask] =
    useState(null)

  const [members, setMembers] = useState([])
  const [subtasks, setSubtasks] = useState([])
  const [subtaskProgress, setSubtaskProgress] = useState({ total: 0, completed: 0 })
  const [comments, setComments] = useState([])
  const [activities, setActivities] = useState([])

  const [statusComment, setStatusComment] = useState('')
  const [cancelIncompleteSubtasks, setCancelIncompleteSubtasks] = useState(false)
  const [newSubtaskTitle, setNewSubtaskTitle] = useState('')
  const [newSubtaskAssignee, setNewSubtaskAssignee] = useState('')
  const [editingSubtask, setEditingSubtask] = useState(null)
  const [subtaskToDelete, setSubtaskToDelete] = useState(null)
  const [commentDraft, setCommentDraft] = useState('')
  const [isCollaborationBusy, setIsCollaborationBusy] = useState(false)

  const [isLoading, setIsLoading] =
    useState(true)

  const [isEditDrawerOpen, setIsEditDrawerOpen] =
    useState(false)

  const [formValues, setFormValues] =
    useState(defaultForm)

  const [formErrors, setFormErrors] =
    useState({})

  const [isSubmitting, setIsSubmitting] =
    useState(false)

  const [isDeleteDialogOpen, setIsDeleteDialogOpen] =
    useState(false)

  const [isDeleting, setIsDeleting] =
    useState(false)

  const [error, setError] =
    useState('')

  const [toastMessage, setToastMessage] =
    useState('')

  const [toastVisible, setToastVisible] =
    useState(false)

  useEffect(() => {
    let cancelled = false

    async function loadTask() {
      setIsLoading(true)
      setError('')
      clearError()

      try {
        const [data, subtasksResponse, commentsResponse, activityResponse, membersResponse] =
          await Promise.all([
            getTask(id),
            api.get(`/tasks/${id}/subtasks`),
            api.get(`/tasks/${id}/comments`),
            api.get(`/workspace/activity?taskId=${id}&limit=50`),
            api.get('/workspace/members'),
          ])

        if (!cancelled) {
          setTask(data.task || null)
          setSubtasks(subtasksResponse?.subtasks ?? subtasksResponse?.data?.subtasks ?? [])
          setSubtaskProgress(
            subtasksResponse?.subtaskProgress ??
              subtasksResponse?.data?.subtaskProgress ??
              data.task?.subtaskProgress ?? { total: 0, completed: 0 },
          )
          setComments(commentsResponse?.comments ?? commentsResponse?.data?.comments ?? [])
          setActivities(activityResponse?.activities ?? activityResponse?.data?.activities ?? [])
          setMembers(membersResponse?.data?.members ?? membersResponse?.members ?? [])
        }
      } catch (requestError) {
        if (!cancelled) {
          console.error(
            'Failed to load task:',
            requestError,
          )

          setTask(null)

          setError(
            requestError.message ||
              'Unable to load task.',
          )
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false)
        }
      }
    }

    loadTask()

    return () => {
      cancelled = true
    }
  }, [id, getTask, clearError])

  const incompleteSubtasks = useMemo(
    () =>
      subtasks.filter(
        (subtask) =>
          subtask.status !== 'Completed' && subtask.status !== 'Cancelled',
      ).length,
    [subtasks],
  )

  const signedInUserId = user?.id ?? user?._id ?? null

  const projectId = useMemo(
    () => getProjectId(task?.project),
    [task?.project],
  )

  const projectName = useMemo(
    () => getProjectName(task?.project),
    [task?.project],
  )

  const clientId = useMemo(
    () => getClientId(task?.project?.client),
    [task?.project?.client],
  )

  const clientName = useMemo(
    () => getClientName(task?.project?.client),
    [task?.project?.client],
  )

  const refreshCollaboration = async () => {
    try {
      const [subtasksResponse, commentsResponse, activityResponse] =
        await Promise.all([
          api.get(`/tasks/${id}/subtasks`),
          api.get(`/tasks/${id}/comments`),
          api.get(`/workspace/activity?taskId=${id}&limit=50`),
        ])

      setSubtasks(subtasksResponse?.subtasks ?? subtasksResponse?.data?.subtasks ?? [])
      setSubtaskProgress(
        subtasksResponse?.subtaskProgress ??
          subtasksResponse?.data?.subtaskProgress ?? { total: 0, completed: 0 },
      )
      setComments(commentsResponse?.comments ?? commentsResponse?.data?.comments ?? [])
      setActivities(activityResponse?.activities ?? activityResponse?.data?.activities ?? [])
    } catch {
      // Keep the last loaded collaboration data; the next action retries.
    }
  }

  const showToast = (message) => {
    setToastMessage(message)
    setToastVisible(true)
  }

  const openEditDrawer = () => {
    if (!task) return

    clearError()
    setError('')
    setFormErrors({})

    setFormValues({
      title: task.title ?? '',
      description: task.description ?? '',
      project: projectId,
      priority: task.priority ?? 'Medium',
      status: task.status ?? 'Todo',
      dueDate: task.dueDate
        ? String(task.dueDate).slice(0, 10)
        : '',
      assignee: getAssigneeId(task.assignee),
    })

    setIsEditDrawerOpen(true)
  }

  const closeEditDrawer = () => {
    if (isSubmitting) return

    setIsEditDrawerOpen(false)
    setFormValues(defaultForm)
    setFormErrors({})
    setError('')
    clearError()
  }

  const handleFieldChange = (event) => {
    const { name, value } = event.target

    setFormValues((currentValues) => ({
      ...currentValues,
      [name]: value,
    }))

    setFormErrors((currentErrors) => {
      if (!currentErrors[name]) {
        return currentErrors
      }

      const nextErrors = { ...currentErrors }
      delete nextErrors[name]

      return nextErrors
    })
  }

  const handleSaveTask = async (event) => {
    event.preventDefault()

    const nextErrors = validateTask(formValues)
    setFormErrors(nextErrors)

    if (Object.keys(nextErrors).length > 0) {
      return
    }

    if (!task) {
      return
    }

    setIsSubmitting(true)
    setError('')

    try {
      const updatedTask =
        await updateTask(id, {
          project: formValues.project,
          title: formValues.title.trim(),
          description: formValues.description.trim(),
          status: formValues.status,
          priority: formValues.priority,
          dueDate: formValues.dueDate || undefined,
          assignee: formValues.assignee || null,
        })

      setTask(updatedTask)
      await refreshCollaboration()
      setIsEditDrawerOpen(false)
      setFormValues(defaultForm)

      setToastMessage(
        'Task updated successfully.',
      )
      setToastVisible(true)
    } catch (requestError) {
      setToastMessage(
        requestError?.message ||
          'Failed to update task.',
      )
      setToastVisible(true)
    } finally {
      setIsSubmitting(false)
    }
  }

  const openDeleteDialog = () => {
    if (!task) return

    setIsDeleteDialogOpen(true)
  }

  const closeDeleteDialog = () => {
    if (isDeleting) return

    setIsDeleteDialogOpen(false)
  }

  const handleDeleteTask = async () => {
    if (!task || isDeleting) {
      return
    }

    setIsDeleting(true)
    setError('')

    try {
      await deleteTask(id)

      navigate('/tasks', {
        replace: true,
      })
    } catch (requestError) {
      showToast(
        workspaceErrorMessage(requestError) ||
          'Failed to delete task.',
      )

      setIsDeleting(false)
      setIsDeleteDialogOpen(false)
    }
  }

  const runCollaborationAction = async (action) => {
    if (isCollaborationBusy) return

    setIsCollaborationBusy(true)
    setError('')

    try {
      await action()
    } catch (requestError) {
      showToast(workspaceErrorMessage(requestError))
    } finally {
      setIsCollaborationBusy(false)
    }
  }

  const handleTaskStatus = async (nextStatus) => {
    await runCollaborationAction(async () => {
      const updatedTask = await updateTask(id, {
        status: nextStatus,
        ...(statusComment.trim() ? { comment: statusComment.trim() } : {}),
        ...(nextStatus === 'Completed' &&
        cancelIncompleteSubtasks &&
        canManageTasks
          ? { cancelIncompleteSubtasks: true }
          : {}),
      })

      setTask(updatedTask)
      setStatusComment('')
      setCancelIncompleteSubtasks(false)
      await refreshCollaboration()
      showToast('Task status updated.')
    })
  }

  const handleTaskAssignee = async (event) => {
    const nextAssignee = event.target.value

    await runCollaborationAction(async () => {
      const updatedTask = await updateTask(id, {
        assignee: nextAssignee || null,
      })

      setTask(updatedTask)
      await refreshCollaboration()
      showToast('Task assignee updated.')
    })
  }

  const handleAddSubtask = async (event) => {
    event.preventDefault()

    if (!newSubtaskTitle.trim()) {
      showToast('Enter a subtask title.')
      return
    }

    await runCollaborationAction(async () => {
      const response = await api.post(`/tasks/${id}/subtasks`, {
        title: newSubtaskTitle.trim(),
        assignee: newSubtaskAssignee || null,
      })

      setNewSubtaskTitle('')
      setNewSubtaskAssignee('')
      await refreshCollaboration()
      showToast(
        response?.data?.subtask ? 'Subtask added.' : 'Subtask added.',
      )
    })
  }

  const handleSubtaskStatus = async (subtask, nextStatus) => {
    await runCollaborationAction(async () => {
      await api.patch(`/tasks/${id}/subtasks/${subtask._id}`, {
        status: nextStatus,
      })
      await refreshCollaboration()
      showToast('Subtask status updated.')
    })
  }

  const handleSubtaskAssignee = async (subtask, nextAssignee) => {
    await runCollaborationAction(async () => {
      await api.patch(`/tasks/${id}/subtasks/${subtask._id}`, {
        assignee: nextAssignee || null,
      })
      await refreshCollaboration()
      showToast('Subtask assignee updated.')
    })
  }

  const openSubtaskEdit = (subtask) => {
    setEditingSubtask({
      id: subtask._id,
      title: subtask.title ?? '',
      description: subtask.description ?? '',
      status: subtask.status ?? 'Todo',
      assignee: getAssigneeId(subtask.assignee),
      wasCompleted: subtask.status === 'Completed',
    })
  }

  const handleSaveSubtask = async (event) => {
    event.preventDefault()

    if (!editingSubtask?.title.trim()) {
      showToast('Subtask title is required.')
      return
    }

    await runCollaborationAction(async () => {
      await api.patch(`/tasks/${id}/subtasks/${editingSubtask.id}`, {
        title: editingSubtask.title.trim(),
        description: editingSubtask.description.trim(),
        status: editingSubtask.status,
        assignee: editingSubtask.assignee || null,
      })
      setEditingSubtask(null)
      await refreshCollaboration()
      showToast('Subtask updated.')
    })
  }

  const handleDeleteSubtask = async () => {
    if (!subtaskToDelete) return

    const target = subtaskToDelete
    setSubtaskToDelete(null)

    await runCollaborationAction(async () => {
      await api.delete(`/tasks/${id}/subtasks/${target._id}`)
      await refreshCollaboration()
      showToast('Subtask moved to the recycle bin.')
    })
  }

  const handleAddComment = async (event) => {
    event.preventDefault()

    if (!commentDraft.trim()) {
      showToast('Write a comment before posting it.')
      return
    }

    await runCollaborationAction(async () => {
      await api.post(`/tasks/${id}/comments`, {
        body: commentDraft.trim(),
      })
      setCommentDraft('')
      await refreshCollaboration()
      showToast('Comment added.')
    })
  }

  if (isLoading) {
    return (
      <PageLayout
        title="Task"
        subtitle="Loading task..."
      >
        <PageSection>
          <div className={styles.loadingState}>
            Loading task...
          </div>
        </PageSection>
      </PageLayout>
    )
  }

  if (!task) {
    return (
      <PageLayout
        title="Task not found"
        subtitle="The task you're looking for doesn't exist."
        actions={
          <Link
            to="/tasks"
            className={styles.backButton}
          >
            <ArrowLeft size={15} weight="bold" aria-hidden="true" />
            Back to Tasks
          </Link>
        }
      >
        <PageSection>
          <div className={styles.emptyState}>
            <h3>Task not found</h3>

            <p>
              {error ||
                taskError ||
                'This task may have been removed or the link may be invalid.'}
            </p>
          </div>
        </PageSection>
      </PageLayout>
    )
  }

  return (
    <PageLayout
      title={task.title}
      subtitle="Task workspace"
      actions={
        <Link
          to="/tasks"
          className={styles.backButton}
        >
          <ArrowLeft size={15} weight="bold" aria-hidden="true" />
          Back to Tasks
        </Link>
      }
    >
      <PageSection>
        <div className={styles.page}>
          {error && (
            <div
              className={styles.errorState}
              role="alert"
            >
              {error}
            </div>
          )}

          {/* Task header */}

          <section className={styles.profileHeader}>
            <div className={styles.taskIdentity}>
              <Avatar
                name={task.title}
                size="lg"
                color="indigo"
              />

              <div
                className={
                  styles.identityCopy
                }
              >
                <div
                  className={styles.nameRow}
                >
                  <div>
                    <h2>{task.title}</h2>

                    <div
                      className={
                        styles.badgesRow
                      }
                    >
                      <Badge
                        tone={getStatusTone(
                          task.status,
                        )}
                      >
                        {task.status}
                      </Badge>

                      <Badge
                        tone={getPriorityTone(
                          task.priority,
                        )}
                      >
                        {task.priority}
                      </Badge>
                    </div>
                  </div>
                </div>

                {task.description && (
                  <p
                    className={
                      styles.description
                    }
                  >
                    {task.description}
                  </p>
                )}
              </div>
            </div>

            <div
              className={styles.headerActions}
            >
              <button
                className={
                  styles.secondaryButton
                }
                type="button"
                onClick={openEditDrawer}
              >
                Edit Task
              </button>

              {canDelete ? (
                <button
                  className={
                    styles.deleteButton
                  }
                  type="button"
                  onClick={openDeleteDialog}
                  disabled={isDeleting}
                >
                  {isDeleting
                    ? 'Deleting...'
                    : 'Delete Task'}
                </button>
              ) : null}
            </div>
          </section>

          {/* Task summary cards */}

          <section
            className={styles.summaryGrid}
          >
            <article
              className={styles.summaryCard}
            >
              <span>Status</span>

              <Badge
                tone={getStatusTone(
                  task.status,
                )}
              >
                {task.status}
              </Badge>
            </article>

            <article
              className={styles.summaryCard}
            >
              <span>Priority</span>

              <Badge
                tone={getPriorityTone(
                  task.priority,
                )}
              >
                {task.priority}
              </Badge>
            </article>

            <article
              className={styles.summaryCard}
            >
              <span>Due date</span>

              <strong>
                {formatDate(
                  task.dueDate,
                )}
              </strong>
            </article>

            <article
              className={styles.summaryCard}
            >
              <span>Project</span>

              <strong>
                {projectName}
              </strong>
            </article>

            <article className={styles.summaryCard}>
              <span>Assignee</span>

              <strong>{getAssigneeName(task.assignee)}</strong>
            </article>

            <article className={styles.summaryCard}>
              <span>Progress</span>

              <strong>
                {subtaskProgress.total > 0
                  ? `${subtaskProgress.completed}/${subtaskProgress.total} completed`
                  : task.status}
              </strong>
            </article>
          </section>

          {/* Status actions */}

          <section className={`${styles.profilePanel} ${styles.fullWidthPanel}`}>
            <div className={styles.panelHeader}>
              <div>
                <span className={styles.eyebrow}>Workflow</span>
                <h3>Update status</h3>
              </div>
            </div>

            <div className={styles.statusActions}>
              {task.status !== 'Completed' && task.status !== 'Cancelled' ? (
                <button
                  className={styles.secondaryButton}
                  type="button"
                  onClick={() => handleTaskStatus('Completed')}
                  disabled={isCollaborationBusy}
                >
                  Mark complete
                </button>
              ) : null}

              {task.status === 'Completed' ? (
                <button
                  className={styles.secondaryButton}
                  type="button"
                  onClick={() => handleTaskStatus('In Progress')}
                  disabled={isCollaborationBusy}
                >
                  Reopen task
                </button>
              ) : null}

              {task.status === 'Cancelled' ? (
                <button
                  className={styles.secondaryButton}
                  type="button"
                  onClick={() => handleTaskStatus('Todo')}
                  disabled={isCollaborationBusy}
                >
                  Reopen task
                </button>
              ) : null}

              {task.status !== 'Cancelled' && task.status !== 'Completed' ? (
                <button
                  className={styles.deleteButton}
                  type="button"
                  onClick={() => handleTaskStatus('Cancelled')}
                  disabled={isCollaborationBusy}
                >
                  Cancel task
                </button>
              ) : null}

              <input
                className={styles.optionalCommentInput}
                type="text"
                value={statusComment}
                onChange={(event) => setStatusComment(event.target.value)}
                placeholder="Optional comment for completion or reopening"
                aria-label="Optional status comment"
                disabled={isCollaborationBusy}
              />

              {canManageTasks &&
              incompleteSubtasks > 0 &&
              task.status !== 'Completed' &&
              task.status !== 'Cancelled' ? (
                <label className={styles.optionalCheckbox}>
                  <input
                    type="checkbox"
                    checked={cancelIncompleteSubtasks}
                    onChange={(event) =>
                      setCancelIncompleteSubtasks(event.target.checked)
                    }
                    disabled={isCollaborationBusy}
                  />
                  Cancel {incompleteSubtasks} incomplete subtask
                  {incompleteSubtasks === 1 ? '' : 's'} when completing
                  (assignees are notified)
                </label>
              ) : null}
            </div>

            <p className={styles.helperText}>
              Completion and reopening need no reason. Only an Owner or Admin
              can reopen a completed task, and reopening sets it to In
              Progress. A cancelled task does not notify anyone. A completed
              task stays editable for its details, but reopen it before
              changing the assignee.
            </p>
          </section>

          {/* Main task content */}

          <div
            className={styles.profileGrid}
          >
            <section
              className={styles.profilePanel}
            >
              <div
                className={
                  styles.panelHeader
                }
              >
                <div>
                  <span
                    className={
                      styles.eyebrow
                    }
                  >
                    Context
                  </span>

                  <h3>
                    Description
                  </h3>
                </div>
              </div>

              <p
                className={styles.notes}
              >
                {task.description ||
                  'No task description has been added yet.'}
              </p>
            </section>

            <section
              className={styles.profilePanel}
            >
              <div
                className={
                  styles.panelHeader
                }
              >
                <div>
                  <span
                    className={
                      styles.eyebrow
                    }
                  >
                    Delivery
                  </span>

                  <h3>
                    Project &amp; client
                  </h3>
                </div>
              </div>

              {projectId ? (
                <Link
                  to={`/projects/${projectId}`}
                  className={
                    styles.clientCard
                  }
                >
                  <div
                    className={
                      styles.clientIdentity
                    }
                  >
                    <Avatar
                      name={projectName}
                      size="md"
                      color="indigo"
                    />

                    <div
                      className={
                        styles.clientIdentityCopy
                      }
                    >
                      <span
                        className={
                          styles.clientRole
                        }
                      >
                        Project
                      </span>

                      <strong>
                        {projectName}
                      </strong>
                    </div>
                  </div>

                  <span
                    className={
                      styles.clientArrow
                    }
                    aria-hidden="true"
                  >
                    <ArrowRight
                      size={15}
                      weight="bold"
                    />
                  </span>
                </Link>
              ) : (
                <div
                  className={
                    styles.emptyState
                  }
                >
                  <strong>
                    No project assigned
                  </strong>

                  <p>
                    This task does not
                    currently belong to a
                    project.
                  </p>
                </div>
              )}

              {clientId ? (
                <Link
                  to={`/clients/${clientId}`}
                  className={
                    styles.clientCard
                  }
                >
                  <div
                    className={
                      styles.clientIdentity
                    }
                  >
                    <Avatar
                      name={clientName}
                      size="md"
                      color="indigo"
                    />

                    <div
                      className={
                        styles.clientIdentityCopy
                      }
                    >
                      <span
                        className={
                          styles.clientRole
                        }
                      >
                        Client
                      </span>

                      <strong>
                        {clientName}
                      </strong>
                    </div>
                  </div>

                  <span
                    className={
                      styles.clientArrow
                    }
                    aria-hidden="true"
                  >
                    <ArrowRight
                      size={15}
                      weight="bold"
                    />
                  </span>
                </Link>
              ) : (
                <div
                  className={
                    styles.emptyState
                  }
                >
                  <strong>
                    No client assigned
                  </strong>

                  <p>
                    The linked project does
                    not have a client
                    relationship yet.
                  </p>
                </div>
              )}
            </section>

            <section
              className={styles.profilePanel}
            >
              <div
                className={
                  styles.panelHeader
                }
              >
                <div>
                  <span
                    className={
                      styles.eyebrow
                    }
                  >
                    Task details
                  </span>

                  <h3>
                    Information
                  </h3>
                </div>
              </div>

              <div
                className={styles.detailList}
              >
                <div
                  className={
                    styles.detailItem
                  }
                >
                  <span>
                    Status
                  </span>

                  <Badge
                    tone={getStatusTone(
                      task.status,
                    )}
                  >
                    {task.status}
                  </Badge>
                </div>

                <div className={styles.detailItem}>
                  <span>Assignee</span>

                  <div className={styles.inlinePicker}>
                    <select
                      className={styles.assigneeSelect}
                      value={getAssigneeId(task.assignee)}
                      onChange={handleTaskAssignee}
                      disabled={
                        task.status === 'Completed' || isCollaborationBusy
                      }
                      aria-label="Task assignee"
                    >
                      <option value="">Unassigned</option>
                      {members.map((member) => (
                        <option key={member.userId} value={member.userId}>
                          {getMemberName(member)} ({member.role})
                        </option>
                      ))}
                    </select>
                    {task.status === 'Completed' ? (
                      <small>Reopen the task to change the assignee.</small>
                    ) : null}
                  </div>
                </div>

                <div className={styles.detailItem}>
                  <span>Progress</span>
                  <strong>
                    {subtaskProgress.total > 0
                      ? `${subtaskProgress.completed} of ${subtaskProgress.total} subtasks completed`
                      : task.status}
                  </strong>
                </div>

                <div
                  className={
                    styles.detailItem
                  }
                >
                  <span>
                    Priority
                  </span>

                  <Badge
                    tone={getPriorityTone(
                      task.priority,
                    )}
                  >
                    {task.priority}
                  </Badge>
                </div>

                <div
                  className={
                    styles.detailItem
                  }
                >
                  <span>
                    Due date
                  </span>

                  <strong>
                    {formatDate(
                      task.dueDate,
                    )}
                  </strong>
                </div>

                <div
                  className={
                    styles.detailItem
                  }
                >
                  <span>
                    Project
                  </span>

                  {projectId ? (
                    <Link
                      to={`/projects/${projectId}`}
                      className={
                        styles.detailLink
                      }
                    >
                      {projectName}
                    </Link>
                  ) : (
                    <strong>
                      {projectName}
                    </strong>
                  )}
                </div>

                <div
                  className={
                    styles.detailItem
                  }
                >
                  <span>
                    Client
                  </span>

                  {clientId ? (
                    <Link
                      to={`/clients/${clientId}`}
                      className={
                        styles.detailLink
                      }
                    >
                      {clientName}
                    </Link>
                  ) : (
                    <strong>
                      {clientName}
                    </strong>
                  )}
                </div>
              </div>
            </section>
          </div>

          {/* Subtasks */}

          <section className={`${styles.profilePanel} ${styles.fullWidthPanel}`}>
            <div className={styles.panelHeader}>
              <div>
                <span className={styles.eyebrow}>Checklist</span>
                <h3>Subtasks</h3>
              </div>
              <span className={styles.progressBadge}>
                {subtaskProgress.total > 0
                  ? `${subtaskProgress.completed} of ${subtaskProgress.total} completed`
                  : `No subtasks · ${task.status}`}
              </span>
            </div>

            <form className={styles.subtaskForm} onSubmit={handleAddSubtask}>
              <input
                type="text"
                value={newSubtaskTitle}
                onChange={(event) => setNewSubtaskTitle(event.target.value)}
                placeholder="Add a subtask title"
                aria-label="New subtask title"
                disabled={isCollaborationBusy}
              />
              <select
                value={newSubtaskAssignee}
                onChange={(event) => setNewSubtaskAssignee(event.target.value)}
                aria-label="New subtask assignee"
                disabled={isCollaborationBusy}
              >
                <option value="">Unassigned</option>
                {members.map((member) => (
                  <option key={member.userId} value={member.userId}>
                    {getMemberName(member)} ({member.role})
                  </option>
                ))}
              </select>
              <button
                className={styles.secondaryButton}
                type="submit"
                disabled={isCollaborationBusy}
              >
                Add subtask
              </button>
            </form>

            {subtasks.length === 0 ? (
              <div className={styles.emptyState}>
                <strong>No subtasks yet</strong>
                <p>
                  Add subtasks to track the work inside this task. The task
                  keeps its own status until subtasks exist.
                </p>
              </div>
            ) : (
              <div className={styles.subtaskList}>
                {subtasks.map((subtask) => {
                  const locked = subtask.status === 'Completed'

                  return (
                    <div className={styles.subtaskRow} key={subtask._id}>
                      <div className={styles.subtaskCopy}>
                        <strong>{subtask.title}</strong>
                        {subtask.description ? (
                          <p>{subtask.description}</p>
                        ) : null}
                        {locked ? (
                          <small>
                            {canManageTasks
                              ? 'Reopen this completed subtask before changing its assignee.'
                              : 'Completed subtasks can only be edited by an Owner or Admin. You can reopen your own completed subtask.'}
                          </small>
                        ) : null}
                      </div>

                      <div className={styles.subtaskControls}>
                        <select
                          className={styles.subtaskSelect}
                          value={subtask.status}
                          onChange={(event) =>
                            handleSubtaskStatus(subtask, event.target.value)
                          }
                          aria-label={`Status for ${subtask.title}`}
                          disabled={
                            isCollaborationBusy ||
                            (subtask.status === 'Completed' &&
                              !canManageTasks &&
                              String(getAssigneeId(subtask.assignee)) !==
                                String(signedInUserId ?? ''))
                          }
                        >
                          {SUBTASK_STATUSES.map((status) => (
                            <option key={status} value={status}>
                              {status}
                            </option>
                          ))}
                        </select>

                        <select
                          className={styles.subtaskSelect}
                          value={getAssigneeId(subtask.assignee)}
                          onChange={(event) =>
                            handleSubtaskAssignee(subtask, event.target.value)
                          }
                          aria-label={`Assignee for ${subtask.title}`}
                          disabled={locked || isCollaborationBusy}
                        >
                          <option value="">Unassigned</option>
                          {members.map((member) => (
                            <option key={member.userId} value={member.userId}>
                              {getMemberName(member)}
                            </option>
                          ))}
                        </select>

                        {canManageTasks || subtask.status !== 'Completed' ? (
                          <button
                            className={styles.secondaryButton}
                            type="button"
                            onClick={() => openSubtaskEdit(subtask)}
                            disabled={isCollaborationBusy}
                          >
                            Edit
                          </button>
                        ) : null}

                        {canDelete && subtask.status === 'Cancelled' ? (
                          <button
                            className={styles.deleteButton}
                            type="button"
                            onClick={() => setSubtaskToDelete(subtask)}
                            disabled={isCollaborationBusy}
                          >
                            Delete
                          </button>
                        ) : null}
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </section>

          {/* Comments */}

          <section className={`${styles.profilePanel} ${styles.fullWidthPanel}`}>
            <div className={styles.panelHeader}>
              <div>
                <span className={styles.eyebrow}>Collaboration</span>
                <h3>Comments ({comments.length})</h3>
              </div>
            </div>

            {comments.length === 0 ? (
              <div className={styles.emptyState}>
                <strong>No comments yet</strong>
                <p>Start the discussion about this task.</p>
              </div>
            ) : (
              <div className={styles.commentList}>
                {comments.map((comment) => (
                  <article className={styles.commentItem} key={comment.id}>
                    <div className={styles.commentMeta}>
                      <strong>
                        {comment.author
                          ? getAssigneeName({
                              ...comment.author,
                              _id: comment.author.id,
                            })
                          : 'Team member'}
                      </strong>
                      <span>{formatDateTime(comment.createdAt)}</span>
                    </div>
                    <p>{comment.body}</p>
                    {comment.subtaskId ? (
                      <small>From a subtask status update</small>
                    ) : null}
                  </article>
                ))}
              </div>
            )}

            <form className={styles.commentForm} onSubmit={handleAddComment}>
              <textarea
                value={commentDraft}
                onChange={(event) => setCommentDraft(event.target.value)}
                placeholder="Write a comment..."
                rows={3}
                aria-label="New task comment"
                disabled={isCollaborationBusy}
              />
              <button
                className={styles.secondaryButton}
                type="submit"
                disabled={isCollaborationBusy}
              >
                Post comment
              </button>
            </form>
          </section>

          {/* Workspace activity history */}

          <section className={`${styles.profilePanel} ${styles.fullWidthPanel}`}>
            <div className={styles.panelHeader}>
              <div>
                <span className={styles.eyebrow}>History</span>
                <h3>Task activity</h3>
              </div>
            </div>

            {activities.length === 0 ? (
              <div className={styles.emptyState}>
                <strong>No activity recorded yet</strong>
                <p>Task and subtask actions will appear here.</p>
              </div>
            ) : (
              <ol className={styles.activityList}>
                {activities.map((activity) => (
                  <li className={styles.activityItem} key={activity.id}>
                    <div>
                      <strong>{activity.summary}</strong>
                      {activity.metadata?.comment ? (
                        <em>{activity.metadata.comment}</em>
                      ) : null}
                      <span>
                        {activity.actor
                          ? getAssigneeName({
                              ...activity.actor,
                              _id: activity.actor.id,
                            })
                          : 'System'}
                        {' · '}
                        {formatDateTime(activity.createdAt)}
                      </span>
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </section>
        </div>
      </PageSection>

      {/* Edit task drawer */}

      <Drawer
        open={isEditDrawerOpen}
        onClose={closeEditDrawer}
        title="Edit Task"
        subtitle="Task details"
        footer={
          <>
            <button
              className="ghost-btn"
              type="button"
              onClick={closeEditDrawer}
              disabled={isSubmitting}
            >
              Cancel
            </button>

            <button
              className="primary-btn"
              type="submit"
              form="task-profile-edit-form"
              disabled={isSubmitting}
            >
              {isSubmitting
                ? 'Saving…'
                : 'Save changes'}
            </button>
          </>
        }
      >
        <TaskForm
          values={formValues}
          errors={formErrors}
          projects={projects}
          members={members}
          assigneeLocked={task?.status === 'Completed'}
          onChange={handleFieldChange}
          onSubmit={handleSaveTask}
          formId="task-profile-edit-form"
        />
      </Drawer>

      {/* Subtask edit modal */}

      <Modal
        open={Boolean(editingSubtask)}
        onClose={() => {
          if (!isCollaborationBusy) setEditingSubtask(null)
        }}
        title="Edit subtask"
        subtitle="Subtask details"
        footer={
          <>
            <button
              className="ghost-btn"
              type="button"
              onClick={() => setEditingSubtask(null)}
              disabled={isCollaborationBusy}
            >
              Cancel
            </button>
            <button
              className="primary-btn"
              type="submit"
              form="edit-subtask-form"
              disabled={isCollaborationBusy}
            >
              {isCollaborationBusy ? 'Saving...' : 'Save subtask'}
            </button>
          </>
        }
      >
        {editingSubtask ? (
          <form
            id="edit-subtask-form"
            className={styles.subtaskEditForm}
            onSubmit={handleSaveSubtask}
          >
            <label>
              Title
              <input
                type="text"
                value={editingSubtask.title}
                onChange={(event) =>
                  setEditingSubtask((current) => ({
                    ...current,
                    title: event.target.value,
                  }))
                }
                disabled={isCollaborationBusy}
                required
              />
            </label>

            <label>
              Description
              <textarea
                rows={3}
                value={editingSubtask.description}
                onChange={(event) =>
                  setEditingSubtask((current) => ({
                    ...current,
                    description: event.target.value,
                  }))
                }
                disabled={isCollaborationBusy}
              />
            </label>

            <label>
              Status
              <select
                value={editingSubtask.status}
                onChange={(event) =>
                  setEditingSubtask((current) => ({
                    ...current,
                    status: event.target.value,
                  }))
                }
                disabled={isCollaborationBusy}
              >
                {SUBTASK_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Assignee
              <select
                value={editingSubtask.assignee}
                onChange={(event) =>
                  setEditingSubtask((current) => ({
                    ...current,
                    assignee: event.target.value,
                  }))
                }
                disabled={
                  editingSubtask.wasCompleted || isCollaborationBusy
                }
              >
                <option value="">Unassigned</option>
                {members.map((member) => (
                  <option key={member.userId} value={member.userId}>
                    {getMemberName(member)} ({member.role})
                  </option>
                ))}
              </select>
              {editingSubtask.wasCompleted ? (
                <small>
                  Reopen this completed subtask before changing its assignee.
                </small>
              ) : null}
            </label>
          </form>
        ) : null}
      </Modal>

      {/* Delete confirmation */}

      <ConfirmDialog
        open={isDeleteDialogOpen}
        title="Delete task"
        message={`Delete “${task?.title ?? ''}”? Its subtasks move to the recycle bin with it. The task and subtasks can be restored for 30 days.`}
        onClose={closeDeleteDialog}
        onConfirm={handleDeleteTask}
      />

      <ConfirmDialog
        open={Boolean(subtaskToDelete)}
        title="Delete subtask"
        message={`Move “${subtaskToDelete?.title ?? ''}” to the recycle bin? It can be restored for 30 days.`}
        confirmLabel="Move to recycle bin"
        onClose={() => setSubtaskToDelete(null)}
        onConfirm={handleDeleteSubtask}
      />

      <Toast
        message={toastMessage}
        visible={toastVisible}
        onClose={() => setToastVisible(false)}
      />
    </PageLayout>
  )
}
