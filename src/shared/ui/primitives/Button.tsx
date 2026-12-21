import styled from 'styled-components';
import { focus } from './shared';

type ButtonSize = 'sm' | 'md';
type ButtonLayout = 'text' | 'icon' | 'icon-text';

const getPadding = ($size: ButtonSize = 'md', $layout: ButtonLayout = 'text') => {
  if ($size === 'sm') {
    if ($layout === 'icon') return '7px';
    if ($layout === 'icon-text') return '7px 12px 7px 9px';
    return '7px 10px';
  }

  if ($layout === 'icon') return '9px';
  if ($layout === 'icon-text') return '9px 15px 9px 11px';
  return '9px 13px';
};

export const Button = styled.button<{
  $variant?: 'primary' | 'ghost' | 'danger';
  $size?: 'sm' | 'md';
  $layout?: 'text' | 'icon' | 'icon-text';
}>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  border: 1px solid transparent;
  border-radius: 8px;
  cursor: pointer;
  font: inherit;
  font-size: ${({ theme }) => theme.typography.secondary};
  font-weight: 560;
  line-height: 1.4;
  transition: 0.18s ease;
  padding: ${({ $size, $layout }) => getPadding($size, $layout)};
  color: ${({ theme, $variant }) =>
    $variant === 'primary'
      ? theme.colors.onPrimary
      : $variant === 'danger'
        ? theme.colors.danger
        : theme.colors.text};
  background: ${({ theme, $variant }) =>
    $variant === 'primary'
      ? theme.colors.primary
      : $variant === 'danger'
        ? `${theme.colors.danger}12`
        : 'transparent'};
  &:hover {
    background: ${({ theme, $variant }) =>
      $variant === 'primary'
        ? theme.colors.primaryHover
        : $variant === 'danger'
          ? `${theme.colors.danger}22`
          : theme.colors.surfaceMuted};
  }
  &:focus-visible {
    ${focus}
  }
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;
