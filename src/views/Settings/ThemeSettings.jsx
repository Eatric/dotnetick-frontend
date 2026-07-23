import { Typography } from '@mui/joy'
import useAppTranslation from '../../i18n/useAppTranslation'
import SettingsLayout from './SettingsLayout'
import ThemeToggle from './ThemeToggle'

const ThemeSettings = () => {
  const { t } = useAppTranslation('settings')

  return (
    <SettingsLayout title={t('overview.cards.theme.title')}>
      <div className='grid gap-4'>
        <Typography level='body-md'>{t('theme.description')}</Typography>
        <ThemeToggle />
      </div>
    </SettingsLayout>
  )
}

export default ThemeSettings
