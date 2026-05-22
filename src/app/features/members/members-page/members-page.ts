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
import { SelectModule } from 'primeng/select';
import { DatePickerModule } from 'primeng/datepicker';
import { TextareaModule } from 'primeng/textarea';
import { TooltipModule } from 'primeng/tooltip';
import { MembersService } from '../members.service';
import { Member, MemberRequest, MEMBER_STATUSES, GENDERS } from '../members.model';

@Component({
  selector: 'app-members-page',
  imports: [ CommonModule, ReactiveFormsModule, FormsModule, TableModule, ButtonModule, InputTextModule, DialogModule,
    TagModule, SelectModule, DatePickerModule, TextareaModule, TooltipModule ],
  templateUrl: './members-page.html',
  styleUrl: './members-page.css',
})
export class MembersPage implements OnInit {
  private readonly membersService = inject(MembersService);
  private readonly messageService = inject(MessageService);
  private readonly confirmationService = inject(ConfirmationService);
  private readonly fb = inject(FormBuilder);

  members: Member[] = [];
  totalRecords = 0;
  loading = true;
  submitting = false;

  showFormDialog = false;
  showDetailDialog = false;
  isEditMode = false;
  selectedMember: Member | null = null;
  editingId: number | null = null;

  search = '';
  selectedGender = '';
  selectedStatus = '';
  currentPage = 0;
  currentRows = 10;

  genderOptions = GENDERS.map(g => ({ label: g, value: g }));
  statusOptions = MEMBER_STATUSES.map(s => ({ label: s, value: s }));

  private searchSubject = new Subject<string>();

  memberForm!: FormGroup;

  ngOnInit() {
    this.memberForm = this.fb.group({
      name: ['', [Validators.required, Validators.maxLength(100)]],
      studentNumber: ['', [Validators.required, Validators.maxLength(30)]],
      gender: ['', Validators.required],
      className: ['', [Validators.required, Validators.maxLength(20)]],
      email: ['', [Validators.email, Validators.maxLength(100)]],
      phoneNumber: ['', [Validators.maxLength(20), Validators.pattern('^[0-9]*$')]],
      address: ['', Validators.maxLength(255)],
      joinDate: [null, Validators.required],
    });

    this.searchSubject.pipe(debounceTime(300), distinctUntilChanged()).subscribe(() => {
      this.currentPage = 0;
      this.loadMembers();
    });

    this.loadMembers();
  }

  loadMembers() {
    this.loading = true;
    this.membersService.getAll({
      page: this.currentPage,
      size: this.currentRows,
      sortBy: 'id',
      sortDir: 'desc',
      search: this.search || undefined,
      gender: this.selectedGender || undefined,
      status: this.selectedStatus || undefined,
    }).subscribe({
      next: (res) => {
        this.members = res.data.content;
        this.totalRecords = res.data.totalElements;
        this.loading = false;
      },
      error: (err) => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: err.error?.message || 'Failed to load members' });
        this.loading = false;
      }
    });
  }

  onLazyLoad(event: TableLazyLoadEvent) {
    this.currentPage = (event.first ?? 0) / (event.rows ?? 10);
    this.currentRows = event.rows ?? 10;
    this.loadMembers();
  }

  onSearch(value: string) {
    this.search = value;
    this.searchSubject.next(value);
  }

  onFilterChange() {
    this.currentPage = 0;
    this.loadMembers();
  }

  openNewDialog() {
    this.isEditMode = false;
    this.editingId = null;
    this.memberForm.reset();
    this.showFormDialog = true;
  }

  openEditDialog(member: Member) {
    this.isEditMode = true;
    this.editingId = member.id;
    this.memberForm.patchValue({
      name: member.name,
      studentNumber: member.studentNumber,
      gender: member.gender,
      className: member.className,
      email: member.email,
      phoneNumber: member.phoneNumber,
      address: member.address,
      joinDate: member.joinDate ? new Date(member.joinDate) : null,
    });
    this.showFormDialog = true;
  }

  openDetailDialog(member: Member) {
    this.selectedMember = member;
    this.showDetailDialog = true;
  }

  submitForm() {
    if (this.memberForm.invalid) {
      this.memberForm.markAllAsTouched();
      return;
    }

    const value = this.memberForm.value;
    const request: MemberRequest = {
      name: value.name,
      studentNumber: value.studentNumber,
      gender: value.gender,
      className: value.className,
      email: value.email || undefined,
      phoneNumber: value.phoneNumber || undefined,
      address: value.address || undefined,
      joinDate: this.formatDate(value.joinDate),
    };

    this.submitting = true;

    if (this.isEditMode && this.editingId) {
      this.membersService.update(this.editingId, request).subscribe({
        next: () => {
          this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Member updated successfully' });
          this.showFormDialog = false;
          this.submitting = false;
          this.loadMembers();
        },
        error: (err) => {
          this.messageService.add({ severity: 'error', summary: 'Error', detail: err.error?.message || 'Failed to update member' });
          this.submitting = false;
        }
      });
    } else {
      this.membersService.create(request).subscribe({
        next: () => {
          this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Member created successfully' });
          this.showFormDialog = false;
          this.submitting = false;
          this.loadMembers();
        },
        error: (err) => {
          this.messageService.add({ severity: 'error', summary: 'Error', detail: err.error?.message || 'Failed to create member' });
          this.submitting = false;
        }
      });
    }
  }

  confirmDelete(member: Member) {
    this.confirmationService.confirm({
      message: `Are you sure you want to delete "${member.name}"?`,
      header: 'Delete Confirmation',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        this.membersService.delete(member.id).subscribe({
          next: () => {
            this.messageService.add({ severity: 'success', summary: 'Success', detail: 'Member deleted successfully' });
            this.loadMembers();
          },
          error: (err) => {
            this.messageService.add({ severity: 'error', summary: 'Error', detail: err.error?.message || 'Failed to delete member' });
          }
        });
      }
    });
  }

  hasError(field: string): boolean {
    const control = this.memberForm.get(field);
    return !!(control?.invalid && control?.touched);
  }

  getError(field: string): string {
    const control = this.memberForm.get(field);

    if (!control?.errors) {
      return '';
    }
    if (control.errors['required']) {
      return `This field is required`;
    }
    if (control.errors['maxlength']) {
      return `Too long`;
    }
    if (control.errors['email']) {
      return `Invalid email`;
    }
    if (control.errors['pattern']) {
      return `Invalid format (digits only)`;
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
