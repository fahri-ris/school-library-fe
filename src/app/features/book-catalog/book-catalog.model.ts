export interface BookCatalog {
  id: number;
  title: string;
  bookCode: string;
  category: string;
  author: string;
  publisher: string;
  publishDate: string;
  stock: number;
  availableStock: number;
  status: string;
  description: string;
  createdAt: string;
  updatedAt: string;
}

export interface BookCatalogRequest {
  title: string;
  bookCode: string;
  category: string;
  author: string;
  publisher?: string;
  publishDate?: string;
  stock: number;
  description?: string;
}

export const BOOK_CATEGORY = ['Novel', 'History', 'Self-help', 'Science', 'Biography', 'Children', 'Religion', 'Other'];

export const BOOK_STATUSES = ['AVAILABLE', 'BORROWED', 'OUT_OF_STOCK'];
