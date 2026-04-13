import { Box, Sheet, Typography } from '@mui/joy'

const LegalDocumentView = ({
  documentConfig,
  footer,
  effectiveDate,
  highlight,
}) => {
  if (!documentConfig) return null

  return (
    <Box sx={{ maxWidth: 800, mx: 'auto', p: 3, lineHeight: 1.7 }}>
      <Typography level='h1' sx={{ mb: 1 }}>
        {documentConfig.title || documentConfig.sections?.[0]?.title}
      </Typography>
      {effectiveDate && (
        <Typography level='body-sm' sx={{ mb: 3, fontStyle: 'italic' }}>
          {effectiveDate}
        </Typography>
      )}

      {highlight && (
        <Sheet
          variant='soft'
          sx={{ p: 2, borderRadius: 'md', mb: 3, backgroundColor: '#f5f5f5' }}
        >
          <Typography level='title-md' sx={{ mb: 1 }}>
            {highlight.title}
          </Typography>
          {highlight.paragraphs?.map(paragraph => (
            <Typography key={paragraph} sx={{ mb: 1 }}>
              {paragraph}
            </Typography>
          ))}
          {highlight.items?.length > 0 && (
            <Box component='ul' sx={{ pl: 3, m: 0 }}>
              {highlight.items.map(item => (
                <Box component='li' key={item} sx={{ mb: 0.5 }}>
                  {item}
                </Box>
              ))}
            </Box>
          )}
        </Sheet>
      )}

      {documentConfig.intro?.map(paragraph => (
        <Typography key={paragraph} sx={{ mb: 2 }}>
          {paragraph}
        </Typography>
      ))}

      {documentConfig.sections?.map(section => (
        <Box key={section.title || section.subtitle} sx={{ mb: 3 }}>
          {section.title && (
            <Typography level='h2' sx={{ mb: 1.5 }}>
              {section.title}
            </Typography>
          )}
          {section.subtitle && (
            <Typography level='title-md' sx={{ mb: 1 }}>
              {section.subtitle}
            </Typography>
          )}
          {section.paragraphs?.map(paragraph => (
            <Typography key={paragraph} sx={{ mb: 1.5 }}>
              {paragraph}
            </Typography>
          ))}
          {section.items?.length > 0 && (
            <Box component='ul' sx={{ pl: 3, m: 0 }}>
              {section.items.map(item => (
                <Box component='li' key={item} sx={{ mb: 0.75 }}>
                  {item}
                </Box>
              ))}
            </Box>
          )}
        </Box>
      ))}

      {footer && (
        <Box
          sx={{ mt: 5, pt: 3, borderTop: '1px solid', borderColor: 'divider' }}
        >
          <Typography level='body-sm' sx={{ color: 'text.secondary' }}>
            <strong>{footer.lastUpdatedLabel}</strong> {footer.lastUpdatedValue}
          </Typography>
          <Typography level='body-sm' sx={{ color: 'text.secondary', mt: 1 }}>
            {footer.text}
          </Typography>
        </Box>
      )}
    </Box>
  )
}

export default LegalDocumentView
