type ThemeShape = {
  mode: 'light' | 'dark';
  typography: {
    caption: string;
    secondary: string;
    body: string;
    title: string;
    heading: string;
  };
  colors: Record<
    | 'background'
    | 'surface'
    | 'surfaceMuted'
    | 'text'
    | 'muted'
    | 'border'
    | 'primary'
    | 'primaryHover'
    | 'onPrimary'
    | 'danger'
    | 'focus'
    | 'shadow'
    | 'do'
    | 'schedule'
    | 'delegate'
    | 'eliminate',
    string
  >;
};

export const themes = {
  light: {
    mode: 'light',
    typography: {
      caption: '12px',
      secondary: '14px',
      body: '16px',
      title: '20px',
      heading: '24px',
    },
    colors: {
      background: '#f5f5f4',
      surface: '#fafaf9',
      surfaceMuted: '#efefed',
      text: '#292927',
      muted: '#858581',
      border: '#e8e8e5',
      primary: '#343432',
      primaryHover: '#222220',
      onPrimary: '#fafaf9',
      danger: '#a94f4a',
      focus: '#8d8d89',
      shadow: '0 18px 48px rgba(20, 20, 18, .10)',
      do: '#a7655e',
      schedule: '#627d6b',
      delegate: '#9a7a4e',
      eliminate: '#77767b',
    },
  },
  dark: {
    mode: 'dark',
    typography: {
      caption: '12px',
      secondary: '14px',
      body: '16px',
      title: '20px',
      heading: '24px',
    },
    colors: {
      background: '#1c1c1b',
      surface: '#232322',
      surfaceMuted: '#2a2a29',
      text: '#eeeeec',
      muted: '#999996',
      border: '#30302f',
      primary: '#eeeeec',
      primaryHover: '#d8d8d5',
      onPrimary: '#20201f',
      danger: '#e47e76',
      focus: '#aaa9a5',
      shadow: '0 18px 48px rgba(0, 0, 0, .32)',
      do: '#cf8278',
      schedule: '#8faa96',
      delegate: '#c4a16d',
      eliminate: '#aaa8b0',
    },
  },
} satisfies Record<'light' | 'dark', ThemeShape>;

export type AppTheme = (typeof themes)[keyof typeof themes];
declare module 'styled-components' {
  export interface DefaultTheme {
    mode: 'light' | 'dark';
    typography: ThemeShape['typography'];
    colors: ThemeShape['colors'];
  }
}
