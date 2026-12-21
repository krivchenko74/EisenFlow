import * as T from '@radix-ui/react-tabs';
import styled from 'styled-components';

export const Tabs = Object.assign(T.Root, {
  List: styled(T.List)`
    display: flex;
    gap: 8px;
  `,
  Trigger: styled(T.Trigger)`
    border: 0;
    background: transparent;
    color: ${({ theme }) => theme.colors.muted};
    font: inherit;
    cursor: pointer;
  `,
  Content: styled(T.Content)``,
});
