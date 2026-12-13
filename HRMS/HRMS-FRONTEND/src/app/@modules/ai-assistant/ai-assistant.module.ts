import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MaterialModule } from 'src/app/@shared/material/material.module';
import { ShairedModule } from 'src/app/@shared/shaired/shaired.module';
import { AiAssistantComponent } from './ai-assistant.component';

const routes: Routes = [
  { path: '', redirectTo: 'ai-assistant-component', pathMatch: 'full' },
  { path: 'ai-assistant-component', component: AiAssistantComponent }
];

@NgModule({
  declarations: [AiAssistantComponent],
  imports: [
    CommonModule,
    FormsModule,
    MaterialModule,
    ShairedModule,
    RouterModule.forChild(routes)
  ]
})
export class AiAssistantModule { }
