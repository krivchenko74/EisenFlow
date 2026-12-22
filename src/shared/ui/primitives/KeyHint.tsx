import styled from 'styled-components';

const Key = styled.kbd`
  display: none;

  @media (hover: hover) and (pointer: fine) {
    min-width: 18px;
    height: 18px;
    padding: 0 4px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border: 1px solid ${({ theme }) => theme.colors.border};
    border-radius: 4px;
    background: ${({ theme }) => theme.colors.surfaceMuted};
    color: ${({ theme }) => theme.colors.muted};
    font:
      500 10px/1 ui-monospace,
      SFMono-Regular,
      Menlo,
      monospace;
    box-shadow: 0 1px 0 ${({ theme }) => theme.colors.border};
  }
`;

export function KeyHint({ children }: { children: string }) {
  return <Key aria-label={`Клавиша ${children}`}>{children}</Key>;
}
