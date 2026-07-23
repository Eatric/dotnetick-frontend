import { Card, IconButton, Typography } from '@mui/joy'
import useAppTranslation from '../i18n/useAppTranslation'

const SummaryCard = () => {
  const { t } = useAppTranslation('chores')

  return (
    <Card>
      <div className='flex justify-between'>
        <div>
          <Typography level='h2'>{t('summary.title')}</Typography>
          <Typography level='body-xs'>{t('summary.description')}</Typography>
        </div>
        <IconButton>
          <MoreVert />
        </IconButton>
      </div>
      <div className='flex justify-between'>
        <div>
          <Typography level='h3'>{t('summary.dueToday')}</Typography>
          <Typography level='h1'>3</Typography>
        </div>
        <div>
          <Typography level='h3'>{t('summary.overdue')}</Typography>
          <Typography level='h1'>1</Typography>
        </div>
      </div>
    </Card>
  )
}

export default SummaryCard
