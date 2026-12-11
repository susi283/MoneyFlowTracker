import { DEFAULT_EXPENSE_CATEGORIES, DEFAULT_INCOME_CATEGORIES, SEED_TRANSACTIONS } from '../data/seedData';
import { storageService } from './storageService';

export const DEMO_USER_ID = 'local-demo';
export const DEMO_USER_EMAIL = 'Demo Mode';

const TRANSACTIONS_KEY = 'mft_demo_transactions';
const CATEGORIES_KEY = 'mft_demo_categories';

export function getDemoTransactions() {
  const stored = storageService.get(TRANSACTIONS_KEY);
  if (Array.isArray(stored)) return stored;

  const initial = structuredClone(SEED_TRANSACTIONS);
  saveDemoTransactions(initial);
  return initial;
}

export function saveDemoTransactions(transactions) {
  if (!storageService.set(TRANSACTIONS_KEY, transactions)) {
    throw new Error('Unable to save demo transactions in this browser.');
  }
}

export function getDemoCategories() {
  const stored = storageService.get(CATEGORIES_KEY);
  return {
    expense: [...new Set([...DEFAULT_EXPENSE_CATEGORIES, ...(Array.isArray(stored?.expense) ? stored.expense : [])])],
    income: [...new Set([...DEFAULT_INCOME_CATEGORIES, ...(Array.isArray(stored?.income) ? stored.income : [])])],
  };
}

export function addDemoCategory(name, kind) {
  const categories = getDemoCategories();
  if (categories[kind].includes(name)) return false;
  categories[kind].push(name);
  return saveDemoCategories(categories);
}

export function removeDemoCategory(name, kind) {
  const categories = getDemoCategories();
  categories[kind] = categories[kind].filter((category) => category !== name);
  return saveDemoCategories({
    expense: categories.expense.filter((category) => !DEFAULT_EXPENSE_CATEGORIES.includes(category)),
    income: categories.income.filter((category) => !DEFAULT_INCOME_CATEGORIES.includes(category)),
  });
}

function saveDemoCategories(categories) {
  const customCategories = {
    expense: categories.expense.filter((category) => !DEFAULT_EXPENSE_CATEGORIES.includes(category)),
    income: categories.income.filter((category) => !DEFAULT_INCOME_CATEGORIES.includes(category)),
  };
  if (!storageService.set(CATEGORIES_KEY, customCategories)) {
    throw new Error('Unable to save demo categories in this browser.');
  }
  return true;
}
