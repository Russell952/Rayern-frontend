import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft } from '@phosphor-icons/react'

import PageLayout from '../../components/layout/pageLayout/pageLayout.jsx'
import PageSection from '../../components/ui/pageSection/pageSection.jsx'
import api from '../../api/apiClient.js'

import styles from './notificationSettingsPage.module.css'

const DEFAULT_PREFERENCES = {
  taskUpdates: true,
  projectUpdates: true,
  clientActivity: true,
  paymentReminders: true,
  meetingReminders: true,
  workspaceNotifications: true,
  inApp: true,
  email: false,
}

const CATEGORY_SECTIONS = [
  {
    eyebrow: 'Delivery',
    title: 'Delivery channels',
    description:
      'Choose how Rayern reaches you when something needs your attention.',
    items: [
      {
        name: 'inApp',
        label: 'In-app notifications',
        description:
          'Show notifications inside the Rayern workspace.',
      },
      {
        name: 'email',
        label: 'Email notifications',
        description:
          'Send notification summaries to your account email.',
      },
    ],
  },
  {
    eyebrow: 'Workspace activity',
    title: 'What to notify me about',
    description:
      'Select the client work that should trigger notifications.',
    items: [
      {
        name: 'taskUpdates',
        label: 'Task updates',
        description:
          'Task status changes, completions, and due-date reminders.',
      },
      {
        name: 'projectUpdates',
        label: 'Project updates',
        description:
          'Project status changes and progress milestones.',
      },
      {
        name: 'clientActivity',
        label: 'Client activity',
        description:
          'New clients, profile changes, and review feedback.',
      },
      {
        name: 'paymentReminders',
        label: 'Payment reminders',
        description:
          'Follow-ups for outstanding invoices and payments.',
      },
      {
        name: 'meetingReminders',
        label: 'Meeting reminders',
        description:
          'Upcoming client meetings and schedule changes.',
      },
      {
        name: 'workspaceNotifications',
        label: 'General workspace notifications',
        description:
          'Other important updates about your workspace.',
      },
    ],
  },
]

export default function NotificationSettingsPage() {
  const [preferences, setPreferences] = useState(DEFAULT_PREFERENCES)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false

    async function loadPreferences() {
      try {
        const response = await api.get('/account/notification-preferences')
        if (!cancelled) {
          setPreferences({
            ...DEFAULT_PREFERENCES,
            ...(response?.data?.preferences ?? {}),
          })
        }
      } catch (requestError) {
        if (!cancelled) {
          setError(
            requestError?.message || 'Unable to load notification preferences.',
          )
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false)
        }
      }
    }

    loadPreferences()

    return () => {
      cancelled = true
    }
  }, [])

  const handleToggle = (name, checked) => {
    setPreferences((current) => ({ ...current, [name]: checked }))
    setMessage('')
  }

  const handleSave = async (event) => {
    event.preventDefault()
    if (isSaving) return

    setIsSaving(true)
    setError('')
    setMessage('')

    try {
      const response = await api.patch(
        '/account/notification-preferences',
        preferences,
      )
      setPreferences({
        ...DEFAULT_PREFERENCES,
        ...(response?.data?.preferences ?? preferences),
      })
      setMessage('Notification preferences saved to your account.')
    } catch (requestError) {
      setError(
        requestError?.message || 'Unable to save notification preferences.',
      )
    } finally {
      setIsSaving(false)
    }
  }

  const handleReset = () => {
    setPreferences(DEFAULT_PREFERENCES)
    setMessage('')
  }

  return (
    <PageLayout
      title="Notification Settings"
      subtitle="Stay informed"
    >
      <PageSection>
        <div className={styles.page}>
          <Link
            to="/settings"
            className={styles.backButton}
          >
            <ArrowLeft size={15} weight="bold" aria-hidden="true" />
            Back to settings
          </Link>

          {error ? (
            <div role="alert">
              <p className={styles.localHint}>{error}</p>
            </div>
          ) : null}

          {message ? (
            <div role="status">
              <p className={styles.localHint}>{message}</p>
            </div>
          ) : null}

          {isLoading ? (
            <p className={styles.localHint}>Loading preferences...</p>
          ) : (
            <form onSubmit={handleSave}>
              {CATEGORY_SECTIONS.map(
                (section) => (
                  <section
                    className={styles.section}
                    key={section.title}
                  >
                    <div
                      className={
                        styles.sectionHeader
                      }
                    >
                      <div>
                        <span
                          className={
                            styles.eyebrow
                          }
                        >
                          {section.eyebrow}
                        </span>

                        <h2>
                          {section.title}
                        </h2>

                        <p>
                          {
                            section.description
                          }
                        </p>
                      </div>
                    </div>

                    <div
                      className={styles.preferencesList}
                    >
                      {section.items.map(
                        (item) => (
                          <label
                            className={
                              styles.preferenceRow
                            }
                            key={item.name}
                            htmlFor={`preference-${item.name}`}
                          >
                            <div
                              className={
                                styles.preferenceCopy
                              }
                            >
                              <strong>
                                {item.label}
                              </strong>

                              <span>
                                {
                                  item.description
                                }
                              </span>
                            </div>

                            <input
                              id={`preference-${item.name}`}
                              type="checkbox"
                              name={item.name}
                              checked={Boolean(
                                preferences[item.name],
                              )}
                              onChange={(event) =>
                                handleToggle(
                                  item.name,
                                  event.target.checked,
                                )
                              }
                              disabled={isSaving}
                              className={
                                styles.toggleInput
                              }
                            />

                            <span
                              className={
                                styles.toggle
                              }
                              aria-hidden="true"
                            />
                          </label>
                        ),
                      )}
                    </div>
                  </section>
                ),
              )}

              <section
                className={styles.section}
              >
                <p className={styles.localHint}>
                  In-app notifications are checked against these preferences
                  before they are created for you.
                </p>

                <div
                  className={
                    styles.formActions
                  }
                >
                  <button
                    className="ghost-btn"
                    type="button"
                    onClick={handleReset}
                    disabled={isSaving}
                  >
                    Reset to defaults
                  </button>

                  <button
                    className="primary-btn"
                    type="submit"
                    disabled={isSaving}
                  >
                    {isSaving ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </section>
            </form>
          )}
        </div>
      </PageSection>
    </PageLayout>
  )
}
