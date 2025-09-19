import '@testing-library/jest-dom';

// Mock Next.js router
jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: jest.fn(),
    replace: jest.fn(),
    back: jest.fn(),
    forward: jest.fn(),
    refresh: jest.fn(),
  }),
  useSearchParams: () => new URLSearchParams(),
  usePathname: () => '/',
}));

// Mock Recharts
jest.mock('recharts', () => ({
  ResponsiveContainer: ({ children }) => children,
  BarChart: ({ children }) => ({ type: 'div', props: { 'data-testid': 'bar-chart', children } }),
  LineChart: ({ children }) => ({ type: 'div', props: { 'data-testid': 'line-chart', children } }),
  PieChart: ({ children }) => ({ type: 'div', props: { 'data-testid': 'pie-chart', children } }),
  Bar: () => ({ type: 'div', props: { 'data-testid': 'bar' } }),
  Line: () => ({ type: 'div', props: { 'data-testid': 'line' } }),
  Cell: () => ({ type: 'div', props: { 'data-testid': 'cell' } }),
  XAxis: () => ({ type: 'div', props: { 'data-testid': 'x-axis' } }),
  YAxis: () => ({ type: 'div', props: { 'data-testid': 'y-axis' } }),
  CartesianGrid: () => ({ type: 'div', props: { 'data-testid': 'cartesian-grid' } }),
  Tooltip: () => ({ type: 'div', props: { 'data-testid': 'tooltip' } }),
  Legend: () => ({ type: 'div', props: { 'data-testid': 'legend' } }),
}));

// Mock environment variables
process.env.NOTION_TOKEN = 'test-token';
process.env.NEXT_PUBLIC_NOTION_SALES_DB_ID = 'test-sales-db';
process.env.NEXT_PUBLIC_NOTION_TASKS_DB_ID = 'test-tasks-db';
process.env.NEXT_PUBLIC_NOTION_DEALS_DB_ID = 'test-deals-db';
process.env.NEXT_PUBLIC_NOTION_PROJECTS_DB_ID = 'test-projects-db';
process.env.NEXT_PUBLIC_NOTION_ACCOUNTS_DB_ID = 'test-accounts-db';
process.env.NEXT_PUBLIC_NOTION_ACTIVITIES_DB_ID = 'test-activities-db';
process.env.NEXT_PUBLIC_NOTION_CONTACTS_DB_ID = 'test-contacts-db';
process.env.NEXT_PUBLIC_NOTION_PAYMENTS_DB_ID = 'test-payments-db';

// Setup ResizeObserver mock
global.ResizeObserver = jest.fn().mockImplementation(() => ({
  observe: jest.fn(),
  unobserve: jest.fn(),
  disconnect: jest.fn(),
}));

// Setup IntersectionObserver mock
global.IntersectionObserver = jest.fn().mockImplementation(() => ({
  observe: jest.fn(),
  unobserve: jest.fn(),
  disconnect: jest.fn(),
}));