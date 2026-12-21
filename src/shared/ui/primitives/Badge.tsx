import type { ReactNode } from 'react';
import styled from 'styled-components';
import { CalendarDays, Hash } from 'lucide-react';

export const Badge = styled.span<{
  $tone?: 'do' | 'schedule' | 'delegate' | 'eliminate' | 'neutral';
}>`
  display: inline-flex;
  align-items: center;
  gap: 5px;
  border-radius: 6px;
  padding: 3px 8px;
  font-size: ${({ theme }) => theme.typography.caption};
  line-height: 18px;
  font-weight: 550;
  color: ${({ theme, $tone }) =>
    $tone && $tone !== 'neutral' ? theme.colors[$tone] : theme.colors.muted};
  background: ${({ theme, $tone }) =>
    $tone && $tone !== 'neutral' ? `${theme.colors[$tone]}12` : theme.colors.surfaceMuted};
`;

const Meta = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 3px 7px;
  border-radius: 5px;
  color: ${({ theme }) => theme.colors.muted};
  background: ${({ theme }) => theme.colors.surfaceMuted};
  font-size: ${({ theme }) => theme.typography.caption};
  line-height: 18px;
  font-weight: 500;
`;

export const TagBadge = ({ children }: { children: ReactNode }) => (
  <Meta>
    <Hash size={11} />
    {children}
  </Meta>
);

export const DateBadge = ({ children }: { children: ReactNode }) => (
  <Meta>
    <CalendarDays size={11} />
    {children}
  </Meta>
);
