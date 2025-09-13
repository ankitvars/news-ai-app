export interface HeaderProps {
  className?: string;
  variant?: 'default' | 'minimal' | 'enterprise';
  showTopBar?: boolean;
  showSearch?: boolean;
  onSearchSubmit?: (query: string) => void;
  customActions?: React.ReactNode[];
}

export interface SearchState {
  query: string;
  isExpanded: boolean;
  suggestions: string[];
  recentSearches: string[];
}

export interface HeaderTheme {
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  text: string;
}