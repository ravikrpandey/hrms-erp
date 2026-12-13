import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { HttpClientModule } from '@angular/common/http';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AgGridModule } from 'ag-grid-angular';
import { MaterialModule } from 'src/app/@shared/material/material.module';
import { ShairedModule } from 'src/app/@shared/shaired/shaired.module';
import { BookadvanceComponent } from './bookadvance.component';

const routes: Routes = [
  { path: '', redirectTo: 'advance-booking-list', pathMatch: 'full' },
  { path: 'advance-booking-list', component: BookadvanceComponent }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class BookadvanceRoutingModule { }

@NgModule({
  declarations: [BookadvanceComponent],
  imports: [
    CommonModule,
    BookadvanceRoutingModule,
    MaterialModule,
    AgGridModule,
    HttpClientModule,
    FormsModule,
    ReactiveFormsModule,
    ShairedModule
  ]
})
export class BookadvanceModule { }
