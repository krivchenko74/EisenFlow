import * as Primitive from '@radix-ui/react-switch';
import styled from 'styled-components';
import { focus } from './shared';

const Root = styled(Primitive.Root)`
  width: 36px;
  height: 21px;
  padding: 2px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 999px;
  background: ${({ theme }) => theme.colors.surfaceMuted};
  cursor: pointer;
  transition: background 150ms ease;
  &[data-state='checked'] {
    background: ${({ theme }) => theme.colors.primary};
  }
  &:focus-visible {
    ${focus}
  }
`;
const Thumb = styled(Primitive.Thumb)`
  display: block;
  width: 15px;
  height: 15px;
  border-radius: 50%;
  background: ${({ theme }) => theme.colors.surface};
  box-shadow: 0 1px 2px #0002;
  transition: transform 150ms ease;
  &[data-state='checked'] {
    transform: translateX(15px);
  }
`;
export function Switch(props: Primitive.SwitchProps) {
  return (
    <Root {...props}>
      <Thumb />
    </Root>
  );
}
