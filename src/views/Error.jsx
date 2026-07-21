import { HomeRounded, Login } from '@mui/icons-material'
import { Box, Button, CircularProgress, Container, Typography } from '@mui/joy'
import { Trans } from 'react-i18next'
import { Link } from 'react-router-dom'
import usePageTitle from '../i18n/usePageTitle'
import useAppTranslation from '../i18n/useAppTranslation'
import Logo from '../Logo' // Adjust the import path as necessary

const Error = () => {
  const { t } = useAppTranslation('common')
  usePageTitle('errors.pageTitle', undefined, 'common')

  return (
    <Container className='flex h-full items-center justify-center'>
      <Box
        className='flex flex-col items-center justify-center'
        sx={{
          minHeight: '80vh',
        }}
      >
        <CircularProgress
          value={100}
          color='danger' // Set the color to 'error' for danger color
          sx={{ '--CircularProgress-size': '200px' }}
        >
          <Logo />
        </CircularProgress>
        <Box
          className='flex items-center gap-2'
          sx={{
            fontWeight: 700,
            fontSize: 24,
            mt: 2,
          }}
        >
          {t('errors.pageTitle')}
        </Box>
        <Typography level='body-md' fontWeight={500} textAlign={'center'}>
          <Trans
            i18nKey='errors.pageDescription'
            ns='common'
            components={{
              issueLink: (
                <a
                  href='https://github.com/donetick/donetick/issues/new'
                  style={{
                    textDecoration: 'underline',
                  }}
                />
              ),
            }}
          />
        </Typography>

        <Button
          component={Link}
          to='/chores'
          variant='outlined'
          color='primary'
          sx={{ mt: 4 }}
          size='lg'
          startDecorator={<HomeRounded />}
        >
          {t('actions.home')}
        </Button>
        <Button
          component={Link}
          to='/login'
          variant='outlined'
          color='primary'
          sx={{ mt: 1 }}
          size='lg'
          startDecorator={<Login />}
        >
          {t('actions.login')}
        </Button>
      </Box>
    </Container>
  )
}

export default Error
