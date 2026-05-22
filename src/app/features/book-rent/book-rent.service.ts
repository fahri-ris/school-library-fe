import { inject, Injectable } from '@angular/core';
import { environment } from '../../../environtments/environtment';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiResponse, PageResponse } from '../../core/models/api.model';
import { BookRent, BookRentRequest, BookRentReturnRequest, BookRentUpdateNotesRequest } from './book-rent.model';

@Injectable({
  providedIn: 'root',
})
export class BookRentService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/api/v1/book-rent`;

  getAll(params: {
    page?: number;
    size?: number;
    sortBy?: string;
    sortDir?: string;
    status?: string;
    memberId?: number;
    bookId?: number;
    dateFrom?: string;
    dateTo?: string;
  }): Observable<ApiResponse<PageResponse<BookRent>>> {
    let httpParams = new HttpParams();
    if (params.page !== undefined) httpParams = httpParams.set('page', params.page);
    if (params.size !== undefined) httpParams = httpParams.set('size', params.size);
    if (params.sortBy) httpParams = httpParams.set('sortBy', params.sortBy);
    if (params.sortDir) httpParams = httpParams.set('sortDir', params.sortDir);
    if (params.status) httpParams = httpParams.set('status', params.status);
    if (params.memberId) httpParams = httpParams.set('memberId', params.memberId);
    if (params.bookId) httpParams = httpParams.set('bookId', params.bookId);
    if (params.dateFrom) httpParams = httpParams.set('dateFrom', params.dateFrom);
    if (params.dateTo) httpParams = httpParams.set('dateTo', params.dateTo);

    return this.http.get<ApiResponse<PageResponse<BookRent>>>(this.baseUrl, { params: httpParams });
  }

  create(request: BookRentRequest): Observable<ApiResponse<BookRent>> {
    return this.http.post<ApiResponse<BookRent>>(this.baseUrl, request);
  }

  returnBook(id: number, request: BookRentReturnRequest): Observable<ApiResponse<BookRent>> {
    return this.http.post<ApiResponse<BookRent>>(`${this.baseUrl}/${id}/return`, request);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
