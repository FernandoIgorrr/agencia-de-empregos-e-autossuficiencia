import { Injectable } from '@angular/core';
import { Observable, of, delay } from 'rxjs';
import { Candidato } from '../models/candidato.model';

@Injectable({ providedIn: 'root' })
export class ResumeService {
  submit(resume: Candidato): Observable<{ success: boolean }> {
    // Quando o backend Spring estiver pronto, trocar por multipart/form-data:
    // const formData = new FormData();
    // formData.append('fullName', resume.fullName);
    // ... e this.http.post('/api/resumes', formData)
    return of({ success: true }).pipe(delay(600));
  }
}
