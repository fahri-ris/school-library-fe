import { inject, Injectable } from '@angular/core';
import { environment } from '../../../environtments/environtment';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiResponse, PageResponse } from '../../core/models/api.model';
import { BookCatalog, BookCatalogRequest } from './book-catalog.model';

@Injectable({
  providedIn: 'root',
})
export class BookCatalogService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/api/v1/book-catalog`;

  getAll(params: {
    page?: number;
    size?: number;
    sortBy?: string;
    sortDir?: string;
    search?: string;
    category?: string;
    status?: string;
  }): Observable<ApiResponse<PageResponse<BookCatalog>>> {
    let httpParams = new HttpParams();
    if (params.page !== undefined) httpParams = httpParams.set('page', params.page);
    if (params.size !== undefined) httpParams = httpParams.set('size', params.size);
    if (params.sortBy) httpParams = httpParams.set('sortBy', params.sortBy);
    if (params.sortDir) httpParams = httpParams.set('sortDir', params.sortDir);
    if (params.search) httpParams = httpParams.set('search', params.search);
    if (params.category) httpParams = httpParams.set('category', params.category);
    if (params.status) httpParams = httpParams.set('status', params.status);

    return this.http.get<ApiResponse<PageResponse<BookCatalog>>>(this.baseUrl, { params: httpParams });
  }

  create(request: BookCatalogRequest): Observable<ApiResponse<BookCatalog>> {
    return this.http.post<ApiResponse<BookCatalog>>(this.baseUrl, request);
  }

  update(id: number, request: BookCatalogRequest): Observable<ApiResponse<BookCatalog>> {
    return this.http.put<ApiResponse<BookCatalog>>(`${this.baseUrl}/${id}`, request);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
