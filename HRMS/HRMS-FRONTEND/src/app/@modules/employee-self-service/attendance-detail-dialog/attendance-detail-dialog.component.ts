import { Component, Inject, OnInit } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';

@Component({
  selector: 'app-attendance-detail-dialog',
  templateUrl: './attendance-detail-dialog.component.html',
  styleUrls: ['./attendance-detail-dialog.component.scss']
})
export class AttendanceDetailDialogComponent implements OnInit {

  lateIn: any;
  lateGo: any;
  shiftname: any;
  selectedDate: string = '';
  holidayName: string = '';
  dataList: any[] = [];

  constructor(
    public dialog: MatDialogRef<AttendanceDetailDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {
    this.dataList = Array.isArray(this.data?.data) ? this.data.data : [];
    this.lateIn = this.data?.LATEIN;
    this.lateGo = this.data?.LATEGO;
    this.shiftname = this.data?.shift_name;
    this.selectedDate = this.data?.selectedDate || '';
    this.holidayName = this.data?.holiday_name || '';
  }

  ngOnInit(): void {}
  closeDialog(): void {
    this.dialog.close();
  }

}
