import { Component, OnInit } from '@angular/core';
import { ApiConnectionService } from '../api-connection.service';
import { UntypedFormBuilder, UntypedFormGroup } from '@angular/forms';
import { finalize, forkJoin} from 'rxjs';
import { DatePipe } from '@angular/common'
import { ErrorHandlerService } from '../shared/error-handler/error-handler.service';
import { NbDialogService } from '@nebular/theme';
import { DeleteDialogComponent } from '../shared/delete-dialog/delete-dialog.component';
import { AuthService } from '../auth/auth-core/auth.service';


@Component({
    selector: 'app-documents-finder',
    templateUrl: './documents-finder.component.html',
    styleUrls: ['./documents-finder.component.scss'],
    standalone: false
})
export class DocumentsFinderComponent implements OnInit {

  documents: any = null; 
  loadingResults = false;
  searchForm!: UntypedFormGroup;
  documentTypes!: any;
  issuers!: any;
  loadingForm!: boolean;
  redactaUsers!: any;
  currentUserId!: number;
  
  constructor(private connectionService: ApiConnectionService, 
              private fb: UntypedFormBuilder, 
              private datePipe: DatePipe,
              private errorHandler: ErrorHandlerService,
              private dialogService: NbDialogService,
              private authService: AuthService) { }

  ngOnInit(): void {
    this.loadingForm = true;
    this.currentUserId = this.authService.getCurrentUserId();
    forkJoin([
      this.connectionService.get('document_types'), 
      this.connectionService.get('issuers'),
      this.connectionService.get('redacta_users')
    ])
    .pipe(finalize(() => this.loadingForm = false))
    .subscribe({
        next: (results: any) => {
          this.documentTypes = results[0].data;
          this.issuers = results[1].data;
          this.redactaUsers = results[2].data.filter((user: any) => user.id !== this.currentUserId);
          this.searchForm = this.fb.group({
            keywords: this.fb.control(''),
            number: this.fb.control(''),
            name: this.fb.control(''),
            documentTypeId: this.fb.control(''),
            issuerId: this.fb.control(''),
            issueDateStart: this.fb.control(''),
            issueDateEnd: this.fb.control(''),
            shared: this.fb.control('0'),
            sharedBy: this.fb.control('')
          });
        }, 
        error: (e) =>{
          this.errorHandler.handle(e, '/');
        }
    })
  }

  private formatDate(date: any){
    return this.datePipe.transform(date, 'yyyy-MM-dd');
  }

  search(){
    if(new Date(this.searchForm.get('issueDateStart')?.value) > new Date (this.searchForm.get('issueDateEnd')?.value)){
      this.errorHandler.handle({error:{message: 'La fecha "desde" no puede ser posterior a la fecha "hasta"'}});
    } else{
      this.documents = null;
      let url = 'documents/search?'; 
      let data = this.searchForm.value;
      this.loadingResults = true;
      data['issueDateStart'] = this.formatDate(data['issueDateStart']);
      data['issueDateEnd'] = this.formatDate(data['issueDateEnd']);
      for(let [key, value] of Object.entries(data)){
        if(value && value != '*'){
          url = url+`${key}=${value}&`;
        }
      }
      this.connectionService.get(url)
        .pipe(
          finalize(() => this.loadingResults = false)
        )
        .subscribe({
          next: (res) => {
            this.documents = res;
          },
          error: (e) => {
            this.errorHandler.handle(e);
          }
        })
    }
  }

  removeDocument(documentId: any){
    this.dialogService.open(DeleteDialogComponent).onClose.subscribe(remove => {
      if(remove){
        this.connectionService.delete('documents', documentId).subscribe({
          next: _ => {
            this.search();
          },
          error: (e) => {
            this.errorHandler.handle(e);
          }
        })
      }
    });
  }

}
