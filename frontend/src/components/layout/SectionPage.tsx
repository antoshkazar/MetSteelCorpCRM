import type { ReactNode } from 'react';
import { Stack, Typography } from '@mui/material';

interface SectionPageProps {
  title: string;
  description: string;
  children?: ReactNode;
}

export const SectionPage = ({
  title,
  description,
  children,
}: SectionPageProps) => (
  <Stack spacing={3}>
    <Stack spacing={1}>
      <Typography variant="h4">{title}</Typography>
      <Typography color="text.secondary">{description}</Typography>
    </Stack>
    {children}
  </Stack>
);

