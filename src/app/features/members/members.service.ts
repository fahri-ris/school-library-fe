import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../environtments/environtment';
import { Observable } from 'rxjs';
import { ApiResponse, PageResponse } from '../../core/models/api.model';
import { Member, MemberRequest } from './members.model';

@Injectable({
  providedIn: 'root',
})
export class MembersService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/api/v1/members`;

  getAll(params: {
    page?: number;
    size?: number;
    sortBy?: string;
    sortDir?: string;
    search?: string;
    gender?: string;
    status?: string;
    className?: string;
  }): Observable<ApiResponse<PageResponse<Member>>> {
    let httpParams = new HttpParams();
    if (params.page !== undefined) httpParams = httpParams.set('page', params.page);
    if (params.size !== undefined) httpParams = httpParams.set('size', params.size);
    if (params.sortBy) httpParams = httpParams.set('sortBy', params.sortBy);
    if (params.sortDir) httpParams = httpParams.set('sortDir', params.sortDir);
    if (params.search) httpParams = httpParams.set('search', params.search);
    if (params.gender) httpParams = httpParams.set('gender', params.gender);
    if (params.status) httpParams = httpParams.set('status', params.status);
    if (params.className) httpParams = httpParams.set('className', params.className);

    return this.http.get<ApiResponse<PageResponse<Member>>>(this.baseUrl, { params: httpParams });
  }

  create(request: MemberRequest): Observable<ApiResponse<Member>> {
    return this.http.post<ApiResponse<Member>>(this.baseUrl, request);
  }

  update(id: number, request: MemberRequest): Observable<ApiResponse<Member>> {
    return this.http.put<ApiResponse<Member>>(`${this.baseUrl}/${id}`, request);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
