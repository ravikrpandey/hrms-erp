import { Component, OnInit } from '@angular/core';
import { GridApi, GridReadyEvent } from 'ag-grid-community';
import 'ag-grid-enterprise';
import { TravelRequestService } from 'src/app/@shared/services/travelrequest/travel-request.service';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';

@Component({
  selector: 'app-bookadvance',
  templateUrl: './bookadvance.component.html',
  styleUrls: ['./bookadvance.component.scss']
})
export class BookadvanceComponent implements OnInit {
  rowClass: any = 'rowClass';
  private gridApi!: GridApi<any>;
  private pendingGridApi!: GridApi<any>;
  rowData: any[] = [];
  bookgrid: any[] = [];
  entity_Id: any;
  loginUser: any;
  navWidth: number = 0;
  financial_id: any;

  constructor(
    private travel_service: TravelRequestService,
    private toaster: ToastrService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadLocalStorage();
    this.get_all_advance_travel_booking();
  }

  loadLocalStorage() {
    try {
      this.loginUser = JSON.parse(localStorage.getItem('signInUser') || '{}');
      this.entity_Id = JSON.parse(localStorage.getItem('selectedEntityId') || 'null');
      this.financial_id = JSON.parse(localStorage.getItem('financial_id') || 'null');
    } catch {
      this.entity_Id = localStorage.getItem('selectedEntityId');
      this.financial_id = localStorage.getItem('financial_id');
    }
  }

  get_approved_travel_request() {
    this.travel_service.get_approved_travel_request(this.financial_id, this.entity_Id).subscribe({
      next: (res: any) => {
        this.bookgrid = res?.data || [];
      },
      error: () => {
        this.bookgrid = [];
      }
    });
  }

  get_all_advance_travel_booking() {
    const payload = {
      entity_id: this.entity_Id,
      financial_year_id: this.financial_id,
    };
    this.travel_service.get_all_advance_travel_booking(payload).subscribe({
      next: (res: any) => {
        this.rowData = res?.data || [];
      },
      error: () => {
        this.rowData = [];
      }
    });
  }

  public columnDefs: any = [
    {
      headerName: 'S.No',
      valueGetter: 'node.rowIndex + 1',
      sortable: true,
      resizable: true,
      cellClass: 'grid-cell-centered',
      width: 90,
      minWidth: 80
    },
    {
      headerName: 'Travel Request Number',
      field: 'travel_request_number',
      sortable: true,
      resizable: true,
      cellClass: 'grid-cell-centered',
      flex: 1,
      minWidth: 160
    },
    {
      headerName: 'Employee Name',
      valueGetter: (p: any) => `${p.data?.first_name || ''} ${p.data?.last_name || ''}`.trim() || '—',
      sortable: true,
      resizable: true,
      cellClass: 'grid-cell-centered',
      flex: 1,
      minWidth: 150
    },
    {
      headerName: 'Total Amount',
      field: 'advance_total_amount',
      sortable: true,
      resizable: true,
      cellClass: 'grid-cell-centered',
      flex: 1,
      minWidth: 130
    },
    {
      headerName: 'Payment Type',
      field: 'payment_type',
      sortable: true,
      resizable: true,
      cellClass: 'grid-cell-centered',
      flex: 1,
      minWidth: 130
    },
    {
      headerName: 'Status',
      field: 'status',
      sortable: true,
      resizable: true,
      cellClass: 'grid-cell-centered',
      flex: 1,
      minWidth: 110
    }
  ];

  public bookadvance: any = [
    {
      headerName: 'S.No',
      valueGetter: 'node.rowIndex + 1',
      sortable: true,
      resizable: true,
      cellClass: 'grid-cell-centered',
      width: 80
    },
    {
      headerName: 'Travel Request Number',
      field: 'travel_request_number',
      sortable: true,
      resizable: true,
      cellClass: 'grid-cell-centered',
      headerClass: 'underline-header',
      flex: 1,
      minWidth: 140
    },
    {
      headerName: 'Employee Name',
      valueGetter: (p: any) => `${p.data?.first_name || ''} ${p.data?.last_name || ''}`.trim() || '—',
      sortable: true,
      resizable: true,
      cellClass: 'grid-cell-centered',
      flex: 1,
      minWidth: 120
    },
    {
      headerName: 'Amount',
      field: 'total_amount',
      sortable: true,
      resizable: true,
      cellClass: 'grid-cell-centered',
      flex: 1,
      minWidth: 100
    }
  ];

  statusCellClicked(e: any) {
    if (e.colDef && e.colDef.headerName === 'Travel Request Number') {
      this.router.navigate(['/master/ess/travel-request/create-travel-request'], {
        queryParams: { id: e.data.id, Type: 'book-advance', Loca: 'adv' },
      });
    }
  }

  openNav() {
    this.get_approved_travel_request();
    this.navWidth = 460;
  }

  closeNav() {
    this.navWidth = 0;
  }

  onGridReady(params: GridReadyEvent) {
    this.gridApi = params.api;
  }

  onPendingGridReady(params: GridReadyEvent) {
    this.pendingGridApi = params.api;
  }

  onPageSizeChanged() {
    const value = (document.getElementById('page-size') as HTMLInputElement)?.value || '10';
    this.gridApi?.paginationSetPageSize(Number(value));
  }

  onFilterTextBoxChanged() {
    const val = (document.getElementById('filter-text-box') as HTMLInputElement)?.value || '';
    this.gridApi?.setQuickFilter(val);
  }
}
