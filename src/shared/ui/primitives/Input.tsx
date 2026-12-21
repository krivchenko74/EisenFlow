import styled from 'styled-components';

export const Input = styled.input`
  width: 100%;
  min-width: 0;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 8px;
  padding: 10px 12px;
  color: ${({ theme }) => theme.colors.text};
  background: ${({ theme }) => theme.colors.surface};
  font: inherit;
  font-size: ${({ theme }) => theme.typography.body};
  line-height: 1.5;
  outline: none;
  transition: 0.18s;
  &::placeholder {
    color: ${({ theme }) => theme.colors.muted};
  }
  &:focus {
    border-color: ${({ theme }) => theme.colors.muted};
  }
`;
