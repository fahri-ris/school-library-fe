import { Component, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Menubar } from 'primeng/menubar';
import { Toast } from 'primeng/toast';
import { ConfirmDialog } from 'primeng/confirmdialog';
import { MenuItem } from 'primeng/api';

@Component({
  selector: 'app-main-layout',
  imports: [RouterOutlet, Menubar, Toast, ConfirmDialog],
  templateUrl: './main-layout.html',
  styleUrl: './main-layout.css',
})
export class MainLayout implements OnInit {
  protected items: MenuItem[] = [];

  ngOnInit() {
    this.items = [
      {
        label: 'Book Catalog',
        icon: 'pi pi-book',
        routerLink: '/book-catalog',
      },
      {
        label: 'Members',
        icon: 'pi pi-users',
        routerLink: '/members',
      },
      {
        label: 'Book Rent',
        icon: 'pi pi-arrow-right-arrow-left',
        routerLink: '/book-rent',
      },
    ];
  }
}
