import { Component } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { GridApi, GridReadyEvent, GridOptions } from 'ag-grid-community';
import { RbacMasterService } from 'src/app/@shared/services/rbac-master.service';
// import { TaxSlabService } from 'src/app/@shared/services/service/payroll/tax-slab.service';
import { CommonService } from 'src/app/@shared/services/common.service';
import { MiscellaneousService } from 'src/app/@shared/services/service/miscellaneous.service';
// import { PaySlipService } from 'src/app/@shared/services/service/payroll/pay-slip.service';
import { MatTabChangeEvent } from '@angular/material/tabs';
// import { SalaryProcessActionComponent } from '../salary-process-action/salary-process-action.component';
import { SalaryProcessService } from 'src/app/@shared/services/payroll/salary-process.service';
import { TaxSlabService } from 'src/app/@shared/services/payroll/tax-slab.service';
import { SaleryApprovActionComponent } from 'src/app/@modules/payroll/salery-approval-menu/salery-approv-action/salery-approv-action.component';
import { PayrollService } from 'src/app/@shared/services/payroll.service';
import { PaySlipService } from 'src/app/@shared/services/payroll/pay-slip.service';
// import { SaleryApprovActionComponent } from '../salery-approv-action/salery-approv-action.component';
// import { SaleryApproverProcessComponent } from '../salery-approver-process/salery-approver-process.component';

@Component({
  selector: 'app-ess-pay-slip',
  templateUrl: './ess-pay-slip.component.html',
  styleUrls: ['./ess-pay-slip.component.scss']
})
export class EssPaySlipComponent {

  errorMessage: any;
  id: any;
  rowClass: any;
  private gridApi!: GridApi<any>;
  rowData: any;
  add_Emp: any = 'Add_Emp'
  entity_id: any;
  financial_id: string | null;
  assignAction: any;
  loginUserDetails: any;
  currentMonth: any;
  paySlipDate: any;
  salaryProcessId: any;
  selectedMonth: any;
  selectedYear: number = new Date().getFullYear();
  years: number[] = Array.from({ length: 6 }, (_, i) => new Date().getFullYear() - i);
  monthList = [
    { "value": 1, "label": "January" },
    { "value": 2, "label": "February" },
    { "value": 3, "label": "March" },
    { "value": 4, "label": "April" },
    { "value": 5, "label": "May" },
    { "value": 6, "label": "June" },
    { "value": 7, "label": "July" },
    { "value": 8, "label": "August" },
    { "value": 9, "label": "September" },
    { "value": 10, "label": "October" },
    { "value": 11, "label": "November" },
    { "value": 12, "label": "December" }
  ];

  filtermonths: any[] = [];
  public gridOptions: any = { rowSelection: 'multiple', };
  monthList2: any = this.monthList;
  months: any = this.monthList.map((item: any) => item.label)
  allData: any;
  login_id: string | null;
  constructor(
    private route: Router,
    private touteParams: ActivatedRoute,
    private toaster: ToastrService,
    private activeRoute: ActivatedRoute,
    public dialog: MatDialog,
    private _rbackService: RbacMasterService,
    private _taxSlabService: TaxSlabService,
    private _commonService: CommonService,
    private $miscellaneous: MiscellaneousService,
    private _salaryProcessService: SalaryProcessService,
    private _paySlipService: PaySlipService
  ) {
    this.rowClass = 'rowClass';
    let currentDate = new Date()
    this.paySlipDate = currentDate.getDate() - 1;
    this.currentMonth = currentDate?.getMonth() + 1;
    if (this.currentMonth === 1) {
      this.selectedMonth = 12;
    } else {
      this.selectedMonth = this.currentMonth - 1;
    }
  }
  ngOnInit(): void {
    this.entity_id = localStorage.getItem('selectedEntityId');
    this.financial_id = localStorage.getItem('financial_id');
    this.login_id = localStorage.getItem('EmpMainId');
    this.assignAction = this._rbackService.accessAssignAction();

    let loginUserDetails: any = localStorage.getItem("loginUserDetails");
    this.loginUserDetails = JSON.parse(loginUserDetails);
    console.log(this.loginUserDetails, 'this.loginUserDetails');

    this.touteParams.queryParams.subscribe((params: any) => {
      this.salaryProcessId = params?.id;

      this.employeeList_BY_processID()

    });

    this.getFinancialYear()

    this.filtermonths = [...this.monthList];

    // this.rowData = [
    //   {
    //     "id": 1,
    //     "employee_code": "0002",
    //     "employee_official_email": "ashu@gmail.com",
    //     "contact_number": 8007484848,
    //     "designation_name": "test",
    //     "basic_salary": 122333,
    //     "pay_slip_status": "Pending"

    //   },
    //   {
    //     "id": 2,
    //     "employee_code": "0002",
    //     "employee_official_email": "ashu@gmail.com",
    //     "contact_number": 8007484848,
    //     "designation_name": "test",
    //     "basic_salary": 122333,
    //     "pay_slip_status": "Pending"

    //   }
    // ]
  }

  public columnDefs = [
    {
      headerName: 'S.NO',
      valueGetter: "node.rowIndex + 1",
      sortable: true,
      resizable: true,
      wrapHeaderText: true,
      autoHeaderHeight: true,
      cellClass: 'grid-cell-centered',
      width: 90,
      minWidth: 85,
    },
    {
      headerName: 'Employee Code',
      field: 'employee_code',
      sortable: true,
      resizable: true,
      wrapHeaderText: true,
      autoHeaderHeight: true,
      cellClass: 'grid-cell-centered',
      minWidth: 145,
    },
    {
      headerName: 'Employee Name',
      valueGetter: (params: { data: { first_name?: any; last_name?: any } }) =>
        `${params.data?.first_name || ''} ${params.data?.last_name || ''}`.trim(),
      sortable: true,
      resizable: true,
      wrapHeaderText: true,
      autoHeaderHeight: true,
      cellClass: 'grid-cell-centered',
      minWidth: 170,
    },
    {
      headerName: 'Email ID',
      field: 'employee_official_email',
      sortable: true,
      resizable: true,
      wrapHeaderText: true,
      autoHeaderHeight: true,
      cellClass: 'grid-cell-centered',
      minWidth: 210,
    },
    {
      headerName: 'Mobile Number',
      field: 'contact_number',
      sortable: true,
      resizable: true,
      wrapHeaderText: true,
      autoHeaderHeight: true,
      cellClass: 'grid-cell-centered',
      minWidth: 150,
    },
    {
      headerName: 'Position',
      field: 'designation_name',
      sortable: true,
      resizable: true,
      wrapHeaderText: true,
      autoHeaderHeight: true,
      cellClass: 'grid-cell-centered',
      minWidth: 150,
    },
    {
      headerName: 'Basic Salary',
      field: 'basic_salary',
      sortable: true,
      resizable: true,
      wrapHeaderText: true,
      autoHeaderHeight: true,
      cellClass: 'grid-cell-centered',
      minWidth: 135,
    },
    {
      headerName: 'Month',
      field: 'pay_month',
      sortable: true,
      resizable: true,
      wrapHeaderText: true,
      autoHeaderHeight: true,
      cellClass: 'grid-cell-centered',
      minWidth: 120,
    },
    {
      headerName: 'Status',
      field: 'pay_slip_status',
      sortable: true,
      resizable: true,
      wrapHeaderText: true,
      autoHeaderHeight: true,
      cellClass: 'grid-cell-centered',
      minWidth: 120,
    },
    {
      headerName: 'Action',
      field: 'id',
      minWidth: 130,
      cellRenderer: SaleryApprovActionComponent,
      cellRendererParams: {
        className: 'mat-blue',
        hideRequestButton: true,
        hideDetailsButton: false,
        hideDownloadIcon: false,
        showCustomIcon: false,
      },
    },
  ];

  onGridReady(params: GridReadyEvent) {
    this.gridApi = params.api;
  }

  onPageSizeChanged() {
    var value = (document.getElementById('page-size') as HTMLInputElement)
      .value;
    this.gridApi.paginationSetPageSize(Number(value));
  }
  onFilterTextBoxChanged() {
    this.gridApi.setQuickFilter(
      (document.getElementById('filter-text-box') as HTMLInputElement).value
    );
  }

  reloadCurrentRoute() {
    let currentUrl = this.route.url;
    this.route.navigateByUrl('/', { skipLocationChange: true }).then(() => {
      this.route.navigate([currentUrl]);
    });
  }

  openDialog() {
    this.route.navigate(['/master/hrms/payroll/tax-slab-create'])
  }

  // monthSearch(e: any) {
  //   const aa = e
  //   let filteredVariable = this.monthList2.filter((item: any) => aa.includes(item.label));
  //   this.monthList = filteredVariable
  // }

 
  monthSearch(e: any) {
  const aa = e.data.map((item: any) => item.label);  // extract string array
  let filteredVariable = this.monthList2.filter((item: any) => aa.includes(item.label));
  this.monthList = filteredVariable;
}

  get selectedMonthLabel(): string {
    return this.monthList.find((m) => m.value === this.selectedMonth)?.label || '';
  }

  employeeList_BY_processID = () => {
    try {
      const req = {
        entity_id: this.entity_id,
        pay_slip_month: this.selectedMonth,
        branchId: undefined,
        current_year: this.selectedYear || new Date().getFullYear(),
        login_id: this.loginUserDetails?.employee_id || this.login_id,
      };
      this._salaryProcessService.getAllEssPayRoll(req).subscribe(
        (res) => {
          if (res?.data) {
            this.rowData = Array.isArray(res.data) ? res.data : [res.data];
          } else {
            this.rowData = [];
          }
        },
        (err) => {
          console.log(err);
          this.rowData = [];
        }
      );
    } catch (err) {
      console.log(err);
      this.rowData = [];
    }
  };

  // Financ year get start
  financialYearList: any = [];
  getFinancialYear() {

    this.$miscellaneous.getAllActivefinancial_year().subscribe((res) => {
      if (res) {
        this.financialYearList = res?.data;
        this.financialYearList?.map((item: any) => item.financial_year = item?.financial_year)
      }
    })
  }

  changeYear() {

  }
  registrationall = () => {
    let req = {
      entity_id: this.entity_id,
      pay_slip_month: this.selectedMonth,
      financial_year_id: this.financial_id,
      current_year: this.selectedYear
    }
    // this._commonService?.showLoader();
    this._salaryProcessService.getAllEssPayRoll(req).subscribe((res: any) => {
      // this._commonService?.hideLoader()

      const rowData = [];

      rowData.push(res.data)
      this.rowData = rowData;
      // this.rowData.map((row: any) => {
      //   row.full_name = row.first_name + " " + row.last_name;
      //   row.selectedMonth = this.selectedMonth;
      //   if (!row?.pay_slip_status) row.pay_slip_status = 'HOLD';
      //   return row
      // })
      // let tempList = this.rowData?.filter((elem: any) => elem?.pay_slip_status == 'HOLD');
      // this.rowData = tempList;

    }, err => {
      // this._commonService?.hideLoader()
      console.log(err);
      this.rowData = [];
      this.toaster.error(`${err.error?.message}`)
    })

  }

}

