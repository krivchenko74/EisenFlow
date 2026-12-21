import * as Primitive from '@radix-ui/react-checkbox';
import styled from 'styled-components';
import { Check } from 'lucide-react';

const Root = styled(Primitive.Root)`
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  padding: 0;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 8px;
  color: ${({ theme }) => theme.colors.onPrimary};
  background: ${({ theme }) => theme.colors.surface};
  cursor: pointer;
  &[data-state='checked'] {
    background: ${({ theme }) => theme.colors.primary};
    border-color: ${({ theme }) => theme.colors.primary};
  }
`;

const Indicator = styled(Primitive.Indicator)`
  display: flex;
`;

export function Checkbox(props: Primitive.CheckboxProps) {
  return (
    <Root {...props}>
      <Indicator>
        <Check size={16} strokeWidth={3} />
      </Indicator>
    </Root>
  );
}
