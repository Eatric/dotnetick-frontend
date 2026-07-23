import DeleteIcon from '@mui/icons-material/Delete'
import EditIcon from '@mui/icons-material/Edit'
import PersonAddIcon from '@mui/icons-material/PersonAdd'
import {
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Divider,
  IconButton,
  Typography,
} from '@mui/joy'
import { useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import useConfirmationModal from '../../hooks/useConfirmationModal'
import useAppTranslation from '../../i18n/useAppTranslation'
import { useChildUsers, useUserProfile } from '../../queries/UserQueries'
import { useNotification } from '../../service/NotificationProvider'
import {
  CreateChildUser,
  DeleteChildUser,
  UpdateChildPassword,
} from '../../utils/Fetcher'
import { isPlusAccount } from '../../utils/Helpers'
import ConfirmationModal from '../Modals/Inputs/ConfirmationModal'
import CreateChildUserModal from '../Modals/Inputs/CreateChildUserModal'
import PasswordChangeModal from '../Modals/Inputs/PasswordChangeModal'
import SettingsLayout from './SettingsLayout'

const ChildUserSettings = () => {
  const { t, locale } = useAppTranslation(['settings', 'common'])
  const { data: userProfile } = useUserProfile()
  const { data: childUsers, isLoading, refetch } = useChildUsers()
  const { showNotification } = useNotification()
  const queryClient = useQueryClient()
  const { confirmModalConfig, showConfirmation } = useConfirmationModal()

  const [createModalOpen, setCreateModalOpen] = useState(false)
  const [passwordModalOpen, setPasswordModalOpen] = useState(false)
  const [selectedChildId, setSelectedChildId] = useState(null)
  const [deletingChildId, setDeletingChildId] = useState(null)

  // Check if user is a parent (not a child user)
  const isParentUser = userProfile?.userType === 0 && !userProfile?.parentUserId

  const handleCreateChild = async childData => {
    try {
      const response = await CreateChildUser(
        childData.childName,
        childData.displayName,
        childData.password,
      )

      if (response.ok) {
        const result = await response.json()
        showNotification({
          type: 'success',
          message: t('subAccounts.notifications.created', {
            name: result.res.displayName,
          }),
        })
        refetch()
        queryClient.invalidateQueries(['childUsers'])
      } else {
        const error = await response.json()
        throw new Error(error.error || t('subAccounts.errors.createFailed'))
      }
    } catch (error) {
      showNotification({
        type: 'error',
        message: t('subAccounts.notifications.createFailed', {
          message: error.message,
        }),
      })
      throw error
    }
  }

  const handleUpdatePassword = async newPassword => {
    if (!selectedChildId || !newPassword) return

    try {
      const response = await UpdateChildPassword(selectedChildId, newPassword)

      if (response.ok) {
        showNotification({
          type: 'success',
          message: t('subAccounts.notifications.passwordUpdated'),
        })
      } else {
        const error = await response.json()
        throw new Error(
          error.error || t('subAccounts.errors.passwordUpdateFailed'),
        )
      }
    } catch (error) {
      showNotification({
        type: 'error',
        message: t('subAccounts.notifications.passwordUpdateFailed', {
          message: error.message,
        }),
      })
    }
  }

  const handleDeleteChild = async (childId, childName) => {
    showConfirmation(
      t('subAccounts.confirmDelete', { name: childName }),
      t('subAccounts.deleteTitle'),
      async () => {
        setDeletingChildId(childId)
        try {
          const response = await DeleteChildUser(childId)

          if (response.ok) {
            showNotification({
              type: 'success',
              message: t('subAccounts.notifications.deleted', {
                name: childName,
              }),
            })
            refetch()
            queryClient.invalidateQueries(['childUsers'])
          } else {
            const error = await response.json()
            throw new Error(error.error || t('subAccounts.errors.deleteFailed'))
          }
        } catch (error) {
          showNotification({
            type: 'error',
            message: t('subAccounts.notifications.deleteFailed', {
              message: error.message,
            }),
          })
        } finally {
          setDeletingChildId(null)
        }
      },
      t('common:actions.delete'),
      t('common:actions.cancel'),
      'danger',
    )
  }

  if (!isParentUser) {
    return (
      <SettingsLayout title={t('subAccounts.managementTitle')}>
        <Typography level='body-md' color='warning'>
          {t('subAccounts.primaryOnly')}
        </Typography>
      </SettingsLayout>
    )
  }

  return (
    <SettingsLayout title={t('overview.cards.subaccounts.title')}>
      <div className='grid gap-4'>
        <Typography level='body-md'>{t('subAccounts.description')}</Typography>
        {!isPlusAccount(userProfile) && (
          <Typography level='body-sm' color='warning' sx={{ mt: 1 }}>
            {t('subAccounts.freeLimit')}
          </Typography>
        )}
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <Typography level='title-lg'>
            {t('subAccounts.count', { count: childUsers?.length || 0 })}
          </Typography>
          <Button
            startDecorator={<PersonAddIcon />}
            onClick={() => setCreateModalOpen(true)}
          >
            {t('subAccounts.add')}
          </Button>
        </Box>

        {isLoading ? (
          <Typography>{t('subAccounts.loading')}</Typography>
        ) : childUsers?.length === 0 ? (
          <Card variant='soft' sx={{ textAlign: 'center', py: 4 }}>
            <CardContent>
              <Typography level='title-md' mb={1}>
                {t('subAccounts.emptyTitle')}
              </Typography>
              <Typography level='body-sm' mb={3}>
                {t('subAccounts.emptyDescription')}
              </Typography>
              <Button
                startDecorator={<PersonAddIcon />}
                onClick={() => setCreateModalOpen(true)}
              >
                {t('subAccounts.addFirst')}
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className='grid gap-3'>
            {childUsers?.map(child => (
              <Card key={child.id} variant='outlined'>
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Avatar size='lg'>
                      {child.displayName?.[0]?.toUpperCase() ||
                        child.username?.[0]?.toUpperCase()}
                    </Avatar>

                    <Box sx={{ flex: 1 }}>
                      <Typography level='title-md'>
                        {child.displayName || child.username}
                      </Typography>
                      <Typography level='body-sm' color='neutral'>
                        {t('subAccounts.username', {
                          username: child.username,
                        })}
                      </Typography>
                      <Typography level='body-xs' color='neutral'>
                        {t('subAccounts.created', {
                          date: new Date(child.createdAt).toLocaleDateString(
                            locale,
                          ),
                        })}
                      </Typography>
                    </Box>

                    <Box sx={{ display: 'flex', gap: 1 }}>
                      <IconButton
                        size='sm'
                        variant='soft'
                        onClick={() => {
                          setSelectedChildId(child.id)
                          setPasswordModalOpen(true)
                        }}
                        title={t('account.passwordModal.title')}
                      >
                        <EditIcon />
                      </IconButton>
                      <IconButton
                        size='sm'
                        variant='soft'
                        color='danger'
                        onClick={() =>
                          handleDeleteChild(
                            child.id,
                            child.displayName || child.username,
                          )
                        }
                        loading={deletingChildId === child.id}
                        title={t('account.deletion.title')}
                      >
                        <DeleteIcon />
                      </IconButton>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        <Divider sx={{ my: 2 }} />

        <Box>
          <Typography level='title-md' mb={2}>
            {t('subAccounts.howItWorks.title')}
          </Typography>
          <Typography level='body-sm' mb={1}>
            • {t('subAccounts.howItWorks.createdByPrimary')}
          </Typography>
          <Typography level='body-sm' mb={1}>
            • {t('subAccounts.howItWorks.ownLogin')}
          </Typography>
          <Typography level='body-sm' mb={1}>
            • {t('subAccounts.howItWorks.limitedPermissions')}
          </Typography>
          <Typography level='body-sm'>
            • {t('subAccounts.howItWorks.autoCircle')}
          </Typography>
        </Box>
      </div>

      <CreateChildUserModal
        isOpen={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        onSuccess={handleCreateChild}
      />

      <PasswordChangeModal
        isOpen={passwordModalOpen}
        onClose={newPassword => {
          if (newPassword) {
            handleUpdatePassword(newPassword)
          }
          setPasswordModalOpen(false)
          setSelectedChildId(null)
        }}
      />

      <ConfirmationModal config={confirmModalConfig} />
    </SettingsLayout>
  )
}

export default ChildUserSettings
