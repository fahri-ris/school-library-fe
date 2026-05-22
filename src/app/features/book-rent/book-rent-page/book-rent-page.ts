import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ConfirmationService, MessageService } from 'primeng/api';
import { TableModule, TableLazyLoadEvent } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { DialogModule } from 'primeng/dialog';
import { TagModule } from 'primeng/tag';
import { SelectModule } from 'primeng/select';
import { DatePickerModule } from 'primeng/datepicker';
import { InputNumberModule } from 'primeng/inputnumber';
import { TextareaModule } from 'primeng/textarea';
import { TooltipModule } from 'primeng/tooltip';
import { BookRentService } from '../book-rent.service';
import { BookCatalogService } from '../../book-catalog/book-catalog.service';
import { MembersService } from '../../members/members.service';
import { BookRent, BookRentRequest, BookRentReturnRequest, RENT_STATUSES } from '../book-rent.model';
import { BookCatalog } from '../../book-catalog/book-catalog.model';
import { Member } from '../../members/members.model';

@Component({
  selector: 'app-book-rent-page',
  imports: [ CommonModule, ReactiveFormsModule, FormsModule, TableModule, ButtonModule, InputTextModule, DialogModule,
    TagModule, SelectModule, DatePickerModule, InputNumberModule, TextareaModule, TooltipModule ],
  templateUrl: './book-rent-page.html',
  styleUrl: './book-rent-page.css',
})
export class BookRentPage implements OnInit {
  private readonly rentService = inject(BookRentService);
  private readonly bookService = inject(BookCatalogService);
  private readonly membersService = inject(MembersService);
  private readonly messageService = inject(MessageService);
  private readonly confirmationService = inject(ConfirmationService);
  private readonly fb = inject(FormBuilder);

  rents: BookRent[] = [];
  totalRecords = 0;
  loading = true;
  submitting = false;

  showCreateDialog = false;
  showDetailDialog = false;
  showReturnDialog = false;
  selectedRent: BookRent | null = null;

  selectedStatus = '';
  currentPage = 0;
  currentRows = 10;

  statusOptions = RENT_STATUSES.map(s => ({ label: s, value: s }));

  memberOptions: { label: string; value: number }[] = [];
  bookOptions: { label: string; value: number }[] = [];

  createForm!: FormGroup;
  returnForm!: FormGroup;

  ngOnInit() {
    this.createForm = this.fb.group({
      memberId: [null, Validators.required],
      bookId: [null, Validators.required],
      borrowDate: [null, Validators.required],
      notes: ['', Validators.maxLength(255)],
    });

    this.returnForm = this.fb.group({
      returnDate: [null, Validators.required],
      notes: ['', Validators.maxLength(255)],
    });

    this.loadRents();
    this.loadMemberOptions();
    this.loadBookOptions();
  }

  loadRents() {
    this.loading = true;
    this.rentService.getAll({
      page: this.currentPage,
      size: this.currentRows,
      sortBy: 'id',
      sortDir: 'desc',
      status: this.selectedStatus || undefined,
    }).subscribe({
      next: (res) => {
        this.rents = res.data.content;
        this.totalRecords = res.data.totalElements;
        this.loading = false;
      },
      error: (err) => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: err.error?.message || 'Failed to load rents' });
        this.loading = false;
      }
    });
  }

  loadMemberOptions() {
    this.membersService.getAll({ page: 0, size: 100, status: 'ACTIVE' }).subscribe({
      next: (res) => {
        this.memberOptions = res.data.content.map((m: Member) => ({
          label: `${m.name} (${m.studentNumber})`,
          value: m.id,
        }));
      }
    });
  }

  loadBookOptions() {
    this.bookService.getAll({ page: 0, size: 100, status: 'AVAILABLE' }).subscribe({
      next: (res) => {
        this.bookOptions = res.data.content.map((b: BookCatalog) => ({
          label: `${b.title} [${b.bookCode}] - ${b.availableStock} left`,
          value: b.id,
        }));
      }
    });
  }

  onLazyLoad(event: TableLazyLoadEvent) {
    this.currentPage = (event.first ?? 0) / (event.rows ?? 10);
    this.currentRows = event.rows ?? 10;
    this.loadRents();
  }

  onFilterChange() {
    this.currentPage = 0;
    this.loadRents();
  }

  openCreateDialog() {
    this.createForm.reset();
    this.showCreateDialog = true;
    this.loadMemberOptions();
    this.loadBookOptions();
  }

  openDetailDialog(rent: BookRent) {
    this.selectedRent = rent;
    this.showDetailDialog = true;
  }

  openReturnDialog(rent: BookRent) {
    this.selectedRent = rent;
    this.returnForm.reset();
    this.showReturnDialog = true;
  }

  submitCreate() {
    if (this.createForm.invalid) {
      this.createForm.markAllAsTouched();
      return;
    }

    const value = this.createForm.value;
    const request: BookRentRequest = {
      memberId: value.memberId,
      bookId: value.bookId,
      borrowDate: this.formatDate(value.borrowDate),
      notes: value.notes || undefined,
    };

    this.submitting = true;
    this.rentService.create(request).subscribe({
      next: () => {
        this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Rent created successfully' });
        this.showCreateDialog = false;
        this.submitting = false;
        this.loadRents();
      },
      error: (err) => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: err.error?.message || 'Failed to create rent' });
        this.submitting = false;
      }
    });
  }

  submitReturn() {
    if (this.returnForm.invalid) {
      this.returnForm.markAllAsTouched();
      return;
    }

    const value = this.returnForm.value;
    const request: BookRentReturnRequest = {
      returnDate: this.formatDate(value.returnDate),
      notes: value.notes || undefined,
    };

    this.submitting = true;
    this.rentService.returnBook(this.selectedRent!.id, request).subscribe({
      next: () => {
        this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Book returned successfully' });
        this.showReturnDialog = false;
        this.submitting = false;
        this.loadRents();
      },
      error: (err) => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: err.error?.message || 'Failed to return book' });
        this.submitting = false;
      }
    });
  }

  confirmDelete(rent: BookRent) {
    this.confirmationService.confirm({
      message: `Are you sure you want to delete rent "${rent.transactionCode}"?`,
      header: 'Delete Confirmation',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        this.rentService.delete(rent.id).subscribe({
          next: () => {
            this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Rent deleted successfully' });
            this.loadRents();
          },
          error: (err) => {
            this.messageService.add({ severity: 'error', summary: 'Error', detail: err.error?.message || 'Failed to delete rent' });
          }
        });
      }
    });
  }

  getStatusSeverity(status: string): 'success' | 'warn' | 'danger' | 'info' {
    if (status === 'RETURNED') return 'success';
    if (status === 'BORROWED') return 'warn';
    if (status === 'OVERDUE' || status === 'LOST') return 'danger';
    return 'info';
  }

  hasCreateError(field: string): boolean {
    const control = this.createForm.get(field);
    return !!(control?.invalid && control?.touched);
  }

  hasReturnError(field: string): boolean {
    const control = this.returnForm.get(field);
    return !!(control?.invalid && control?.touched);
  }

  private formatDate(date: Date): string {
    const d = new Date(date);
    const month = ('0' + (d.getMonth() + 1)).slice(-2);
    const day = ('0' + d.getDate()).slice(-2);
    return `${d.getFullYear()}-${month}-${day}`;
  }
}
