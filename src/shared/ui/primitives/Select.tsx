import * as SelectPrimitive from '@radix-ui/react-select';
import { Check, ChevronDown } from 'lucide-react';
import styled from 'styled-components';
import { focus } from './shared';

const Trigger = styled(SelectPrimitive.Trigger)`
  width: 100%;
  min-height: 40px;
  display: inline-flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 8px 11px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 8px;
  color: ${({ theme }) => theme.colors.text};
  background: ${({ theme }) => theme.colors.surface};
  font: inherit;
  font-size: ${({ theme }) => theme.typography.body};
  cursor: pointer;
  &:focus-visible {
    ${focus}
  }
`;
const Content = styled(SelectPrimitive.Content)`
  z-index: 50;
  overflow: hidden;
  min-width: var(--radix-select-trigger-width);
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 8px;
  background: ${({ theme }) => theme.colors.surface};
  box-shadow: ${({ theme }) => theme.colors.shadow};
`;
const Viewport = styled(SelectPrimitive.Viewport)`
  padding: 4px;
`;
const Item = styled(SelectPrimitive.Item)`
  position: relative;
  display: flex;
  align-items: center;
  min-height: 36px;
  padding: 7px 30px 7px 10px;
  border-radius: 5px;
  color: ${({ theme }) => theme.colors.text};
  font-size: ${({ theme }) => theme.typography.secondary};
  outline: none;
  cursor: pointer;
  &[data-highlighted] {
    background: ${({ theme }) => theme.colors.surfaceMuted};
  }
  &[data-state='checked'] {
    font-weight: 600;
  }
`;
const Indicator = styled(SelectPrimitive.ItemIndicator)`
  position: absolute;
  right: 9px;
  display: flex;
  align-items: center;
  color: ${({ theme }) => theme.colors.text};
`;

export const Select = Object.assign(SelectPrimitive.Root, {
  Trigger: ({ children, ...props }: SelectPrimitive.SelectTriggerProps) => (
    <Trigger {...props}>
      {children}
      <SelectPrimitive.Icon>
        <ChevronDown size={15} />
      </SelectPrimitive.Icon>
    </Trigger>
  ),
  Value: SelectPrimitive.Value,
  Content: ({ children, ...props }: SelectPrimitive.SelectContentProps) => (
    <SelectPrimitive.Portal>
      <Content position='popper' {...props}>
        <Viewport>{children}</Viewport>
      </Content>
    </SelectPrimitive.Portal>
  ),
  Item: ({ children, ...props }: SelectPrimitive.SelectItemProps) => (
    <Item {...props}>
      <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
      <Indicator>
        <Check size={14} />
      </Indicator>
    </Item>
  ),
});
