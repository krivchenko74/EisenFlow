import type { ReactNode } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import styled from 'styled-components';

const Overlay = styled(Dialog.Overlay)<{ $nested?: boolean }>`
  position: fixed;
  inset: 0;
  z-index: ${({ $nested }) => ($nested ? 22 : 20)};
  background: #10101055;
  backdrop-filter: blur(2px);
`;

const Panel = styled(Dialog.Content)<{ $nested?: boolean }>`
  position: fixed;
  z-index: ${({ $nested }) => ($nested ? 23 : 21)};
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: min(460px, calc(100vw - 32px));
  padding: 24px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 12px;
  color: ${({ theme }) => theme.colors.text};
  background: ${({ theme }) => theme.colors.surface};
  box-shadow: ${({ theme }) => theme.colors.shadow};
`;

const Title = styled(Dialog.Title)`
  margin: 8px 0 0 0;
`;

const Description = styled(Dialog.Description)`
  margin: 8px 0 0;
  color: ${({ theme }) => theme.colors.muted};
`;

export const Modal = Object.assign(
  ({ children, ...props }: Dialog.DialogProps) => <Dialog.Root {...props}>{children}</Dialog.Root>,
  {
    Trigger: Dialog.Trigger,
    Content: ({
      children,
      $nested,
      ...props
    }: Dialog.DialogContentProps & { $nested?: boolean }) => (
      <Dialog.Portal>
        <Overlay $nested={$nested} />

        <Panel $nested={$nested} {...props}>
          {children}
        </Panel>
      </Dialog.Portal>
    ),
    Title,
    Description,
    Close: Dialog.Close,
    Header: ({ children }: { children: ReactNode }) => (
      <div style={{ marginBottom: 20 }}>{children}</div>
    ),
    Footer: styled.div`
      display: flex;
      justify-content: flex-end;
      gap: 10px;
      margin-top: 24px;
    `,
  },
);
