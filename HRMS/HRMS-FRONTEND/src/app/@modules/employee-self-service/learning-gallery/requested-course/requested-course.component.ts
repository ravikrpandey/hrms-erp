import { Component } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { DialogRequestedCourseComponent } from './dialog-requested-course/dialog-requested-course.component';
import { GridApi } from 'ag-grid-community';
import { BehaviorSubject, Subscription } from 'rxjs';
import { LmsService } from 'src/app/@shared/services/lms/lms.service';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';
import { LanguageTranslateService } from 'src/app/@shared/services/language_translate/language-translate.service';
import { environment } from 'src/app/environments/environment';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-requested-course',
  templateUrl: './requested-course.component.html',
  styleUrls: ['./requested-course.component.scss']
})
export class RequestedCourseComponent {

baseUrl : any
  errorMessage: any;
  id: any;
  countryss_id: any;
  rowClass: any;
  private gridApi!: GridApi<any>;
  rowData: any;
  count: any = 0;
  subscription: Subscription;
  languageFlag: 'en' | 'pt' = 'en';
  columnDefs: any
  loginUserDetails: any
  private languageSubject = new BehaviorSubject<'en' | 'pt'>('en');
  
  language$ = this.languageSubject.asObservable();
  translations = {
    en: {
      pageTitle: 'Lms Master',
      CourseMaster: 'Course Master',
      CourseMasterTable: 'Course Master Table',
      placeholder: 'Search'
    },
    pt: {
      pageTitle: 'Mestre de Configuração',
      CourseMaster: 'Mestre de País',
      CourseMasterTable: 'Tabela de Mestre de País',
      placeholder: 'Pesquisar'
    }
  };
  constructor(
    private _lmsService: LmsService,
    public dialog: MatDialog,
    private toaster: ToastrService, private router: Router,
    private language_service: LanguageTranslateService
  ) {
    this.loginUserDetails = localStorage.getItem("loginUserDetails");
    this.loginUserDetails = JSON.parse(this.loginUserDetails)
    this.rowClass = 'rowClass'
    this.baseUrl = environment.serverUrl;
    this.subscription = router.events.subscribe((event) => {
      // if (event instanceof NavigationStart) {


      // }
    });
  }

  ngOnInit(): void {
    this.getCourseData();
    this.language_service.data$.subscribe((languagetype: any) => {
      this.languageFlag = languagetype || 'pt';
      this.languageSubject.next(this.languageFlag);
    })
  }

  private getColumnHeaderTranslations() {
    return {
      en: {
        reviewId: 'S.No.',
        reviewName: 'Review',
        status: 'Status',
        action: 'Action'
      },
      pt: {
        reviewId: 'ID do País',
        reviewName: 'Código do País',
        status: 'Estado',
        action: 'Ação'
      }
    };
  }
  // View(e:any) {
    
  //     this.router.navigate(['master/lms/course/add_assesment'],
  //       { queryParams: { course_id: e.course_id ,tab :'assessment',action_type: 'view'} })
  //     // this.router.navigate(['master/ess/learning-gallery/allocated-course/allocate-course-detail'], { queryParams: { assign_id: e.assign_id, action_type: 'view' } })
  
  // }
  View(e: any) {
    if (e?.final_status === 'APPROVED' || (e?.startDate != null && e?.endDate != null)) {
      this.router.navigate(
        ['master/ess/learning-gallery/allocated-course/allocate-course-detail'],
        { queryParams: { request_id: e.id, action_type: 'view' } }
      );
      return;
    }

    Swal.fire({
      title: `Please wait, your course request is ${e?.final_status || 'PENDING'} and has not been allocated yet.`,
      icon: 'info',
      confirmButtonText: 'OKAY',
    });
  }

  getCourseImage(thumbnail: any): string {
    if (!thumbnail || thumbnail === 'null' || thumbnail === 'undefined') {
      return 'assets/icons/course-placeholder.svg';
    }
    const clean = String(thumbnail).replace(/^\/+/, '');
    return `${this.baseUrl}/${clean}`;
  }

  onImgError(event: Event): void {
    const img = event.target as HTMLImageElement;
    if (img && !img.src.includes('course-placeholder.svg')) {
      img.src = 'assets/icons/course-placeholder.svg';
    }
  }

  edit(e: any) {
    console.log(e);
    if (e.assessmentCount > 0) {
      this.router.navigate(['master/lms/course/add_assesment'],
        { queryParams: { course_id: e.id ,tab :'assessment'} })
    } else if(e.assessmentCount == 0) {
      this.router.navigate(['master/lms/course/add_course'],
        { queryParams: { course_id: e.id ,tab : 'content' } })
    }
  }
 
  filterData: any = []
  filterSupplier(event: Event): void {
    const input = event.target as HTMLInputElement;
    const searchValue = input.value.trim().toLowerCase();
    if (searchValue) {
      this.rowData = this.filterData.filter((course: any) =>
        (course?.LMS_COURSE?.course_name || course?.course_name || '').toLowerCase().includes(searchValue)
      );
    } else {
      this.rowData = [...this.filterData];
    }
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
  query :any
  getCourseData() {
    this.query = {
      "employee_id":this.loginUserDetails?.employee_id
    }
    this._lmsService.getAllRequestedCourses(this.query).subscribe((res: any) => {
      this.rowData = res.data;
      this.filterData = [...res.data];
    });
  }

  reloadCurrentRoute() {
    let currentUrl = this.router.url;
    this.router.navigateByUrl('/', { skipLocationChange: true }).then(() => {
      this.router.navigate([currentUrl]);
    });
  }

  delete(course_id:any) {
    // e.stopPropagation();

    Swal.fire({
      title: 'Are you sure to delete this Course ?',
      text: "You won't be able to revert this!",
      icon: 'question',
      showCancelButton: true,
      cancelButtonColor: "#f44336",
      confirmButtonColor: "#3f51b5",
      confirmButtonText: 'Yes',
      cancelButtonText: 'No'
    }).then((result) => {
      if (result.isConfirmed) {
        const data = {
          status: "INACTIVE"
        }
        this._lmsService.deleteSingleCourse(course_id, data).subscribe(
          (res: any) => {

            this.toaster.success('Deleted Successfully')
            this.reloadCurrentRoute();
          }, (err) => {

            this.toaster.success('Something went wrong please try again', 'Error Message')
          }
        )
      };
    });
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }

  translate(key: keyof typeof RequestedCourseComponent.prototype.translations['en']): string {
    const language = this.languageSubject.getValue();
    return this.translations[language][key] || key.toString();
  }

openDialog(){
  const dialogRef = this.dialog.open(DialogRequestedCourseComponent, {
    width: '50%',
})
}

}
