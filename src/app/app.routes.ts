import { Routes } from '@angular/router';
import { MembersPage } from './features/members/members-page/members-page';
import { BookRentPage } from './features/book-rent/book-rent-page/book-rent-page';
import { BookCatalogPage } from './features/book-catalog/book-catalog-page/book-catalog-page';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'book-catalog' },
  {
    path: 'book-catalog',
    component: BookCatalogPage,
    title: 'Book Catalog',
  },
  {
    path: 'members',
    component: MembersPage,
    title: 'Members',
  },
  {
    path: 'book-rent',
    component: BookRentPage,
    title: 'Book Rent',
  },
];
