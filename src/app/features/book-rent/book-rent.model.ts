export interface BookRent {
  id: number;
  transactionCode: string;
  member: {
    id: number;
    name: string;
    studentNumber: string;
  };
  book: {
    id: number;
    title: string;
    bookCode: string;
  };
  borrowDate: string;
  dueDate: string;
  returnDate: string | null;
  status: string;
  fine: number;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface BookRentRequest {
  memberId: number;
  bookId: number;
  borrowDate: string;
  notes?: string;
}

export interface BookRentReturnRequest {
  returnDate: string;
  notes?: string;
}

export interface BookRentUpdateNotesRequest {
  notes?: string;
}

export const RENT_STATUSES = ['BORROWED', 'RETURNED', 'OVERDUE'];
