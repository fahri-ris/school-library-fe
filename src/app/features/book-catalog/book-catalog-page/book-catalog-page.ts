import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { debounceTime, distinctUntilChanged, Subject } from 'rxjs';
import { ConfirmationService, MessageService } from 'primeng/api';
import { TableModule, TableLazyLoadEvent } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { DialogModule } from 'primeng/dialog';
import { TagModule } from 'primeng/tag';
import { SkeletonModule } from 'primeng/skeleton';
import { TextareaModule } from 'primeng/textarea';
import { SelectModule } from 'primeng/select';
import { DatePickerModule } from 'primeng/datepicker';
import { InputNumberModule } from 'primeng/inputnumber';
import { TooltipModule } from 'primeng/tooltip';
import { BookCatalogService } from '../book-catalog.service';
import { BookCatalog, BookCatalogRequest, BOOK_CATEGORY, BOOK_STATUSES } from '../book-catalog.model';

@Component({
  selector: 'app-book-catalog-page',
  imports: [ CommonModule, ReactiveFormsModule, FormsModule, TableModule, ButtonModule, InputTextModule, DialogModule,
    TagModule, SkeletonModule, TextareaModule, SelectModule, DatePickerModule, InputNumberModule, TooltipModule ],
  templateUrl: './book-catalog-page.html',
  styleUrl: './book-catalog-page.css',
})
export class BookCatalogPage implements OnInit {
  private readonly bookService = inject(BookCatalogService);
  private readonly messageService = inject(MessageService);
  private readonly confirmationService = inject(ConfirmationService);
  private readonly fb = inject(FormBuilder);

  books: BookCatalog[] = [];
  totalRecords = 0;
  loading = true;
  submitting = false;

  showFormDialog = false;
  showDetailDialog = false;
  isEditMode = false;
  selectedBook: BookCatalog | null = null;
  editingId: number | null = null;

  search = '';
  selectedCategory = '';
  selectedStatus = '';
  currentPage = 0;
  currentRows = 10;

  categoryOptions = BOOK_CATEGORY.map(g => ({ label: g, value: g }));
  statusOptions = BOOK_STATUSES.map(s => ({ label: s, value: s }));

  private searchSubject = new Subject<string>();

  bookForm!: FormGroup;

  ngOnInit() {
    this.bookForm = this.fb.group({
      title: ['', [Validators.required, Validators.maxLength(200)]],
      bookCode: ['', [Validators.required, Validators.maxLength(50), Validators.pattern('^[A-Z0-9-]+$')]],
      category: ['', Validators.required],
      author: ['', [Validators.required, Validators.maxLength(150)]],
      publisher: ['', Validators.maxLength(150)],
      publishDate: [null],
      stock: [1, [Validators.required, Validators.min(1)]],
      description: ['', Validators.maxLength(1000)],
    });

    this.searchSubject.pipe(debounceTime(300), distinctUntilChanged()).subscribe(() => {
      this.currentPage = 0;
      this.loadBooks();
    });

    this.loadBooks();
  }

  loadBooks() {
    this.loading = true;
    this.bookService.getAll({
      page: this.currentPage,
      size: this.currentRows,
      sortBy: 'id',
      sortDir: 'desc',
      search: this.search || undefined,
      category: this.selectedCategory || undefined,
      status: this.selectedStatus || undefined,
    }).subscribe({
      next: (res) => {
        this.books = res.data.content;
        this.totalRecords = res.data.totalElements;
        this.loading = false;
      },
      error: (err) => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: err.error?.message || 'Failed to load books' });
        this.loading = false;
      }
    });
  }

  onLazyLoad(event: TableLazyLoadEvent) {
    this.currentPage = (event.first ?? 0) / (event.rows ?? 10);
    this.currentRows = event.rows ?? 10;
    this.loadBooks();
  }

  onSearch(value: string) {
    this.search = value;
    this.searchSubject.next(value);
  }

  onFilterChange() {
    this.currentPage = 0;
    this.loadBooks();
  }

  openNewDialog() {
    this.isEditMode = false;
    this.editingId = null;
    this.bookForm.reset({ stock: 1 });
    this.showFormDialog = true;
  }

  openEditDialog(book: BookCatalog) {
    this.isEditMode = true;
    this.editingId = book.id;
    this.bookForm.patchValue({
      title: book.title,
      bookCode: book.bookCode,
      category: book.category,
      author: book.author,
      publisher: book.publisher,
      publishDate: book.publishDate ? new Date(book.publishDate) : null,
      stock: book.stock,
      description: book.description,
    });
    this.showFormDialog = true;
  }

  openDetailDialog(book: BookCatalog) {
    this.selectedBook = book;
    this.showDetailDialog = true;
  }

  submitForm() {
    if (this.bookForm.invalid) {
      this.bookForm.markAllAsTouched();
      return;
    }

    const value = this.bookForm.value;
    const request: BookCatalogRequest = {
      title: value.title,
      bookCode: value.bookCode,
      category: value.category,
      author: value.author,
      publisher: value.publisher || undefined,
      publishDate: value.publishDate ? this.formatDate(value.publishDate) : undefined,
      stock: value.stock,
      description: value.description || undefined,
    };

    this.submitting = true;

    if (this.isEditMode && this.editingId) {
      this.bookService.update(this.editingId, request).subscribe({
        next: () => {
          this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Book updated successfully' });
          this.showFormDialog = false;
          this.submitting = false;
          this.loadBooks();
        },
        error: (err) => {
          this.messageService.add({ severity: 'error', summary: 'Error', detail: err.error?.message || 'Failed to update book' });
          this.submitting = false;
        }
      });
    } else {
      this.bookService.create(request).subscribe({
        next: () => {
          this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Book created successfully' });
          this.showFormDialog = false;
          this.submitting = false;
          this.loadBooks();
        },
        error: (err) => {
          this.messageService.add({ severity: 'error', summary: 'Error', detail: err.error?.message || 'Failed to create book' });
          this.submitting = false;
        }
      });
    }
  }

  confirmDelete(book: BookCatalog) {
    this.confirmationService.confirm({
      message: `Are you sure you want to delete "${book.title}"?`,
      header: 'Delete Confirmation',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        this.bookService.delete(book.id).subscribe({
          next: () => {
            this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Book deleted successfully' });
            this.loadBooks();
          },
          error: (err) => {
            this.messageService.add({ severity: 'error', summary: 'Error', detail: err.error?.message || 'Failed to delete book' });
          }
        });
      }
    });
  }

  getStatusSeverity(status: string): 'success' | 'warn' | 'danger' | 'info' {
    if (status === 'AVAILABLE') {
      return 'success';
    }
    if (status === 'BORROWED') {
      return 'warn';
    }
    return 'danger';
  }

  hasError(field: string): boolean {
    const control = this.bookForm.get(field);
    return !!(control?.invalid && control?.touched);
  }

  getError(field: string): string {
    const control = this.bookForm.get(field);
    if (!control?.errors) return '';
    if (control.errors['required']) {
      return `${field} is required`;
    }
    if (control.errors['maxlength']) {
      return `Too long`;
    }
    if (control.errors['pattern']) {
      return `Invalid format`;
    }
    if (control.errors['min']) {
      return `Must be at least ${control.errors['min'].min}`;
    }
    return 'Invalid value';
  }

  private formatDate(date: Date): string {
    const d = new Date(date);
    const month = ('0' + (d.getMonth() + 1)).slice(-2);
    const day = ('0' + d.getDate()).slice(-2);
    return `${d.getFullYear()}-${month}-${day}`;
  }
}
