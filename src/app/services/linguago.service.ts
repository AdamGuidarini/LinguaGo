import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { map, Observable, switchMap, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { ILanguage, ITranslation, ITranslator } from '../interfaces/global-transation-interfaces';
import { SettingsService } from './settings.service';
import { Transaltor } from '../interfaces/settings-interfaces';

@Injectable({
  providedIn: 'root'
})
export class LinguagoService implements ITranslator {
  constructor(
    private http: HttpClient,
    private settings: SettingsService
  ) { }

  getLanguages(): Observable<ILanguage[]> {
    return this.settings.getSettings().pipe(
      switchMap((s) => this.http.get<ILanguage[]>(
        `${environment.apiUrl}/languages?translator=${s.translator || Transaltor.APERTIUM}`
      ))
    );
  }

  translate(source: string, target: string, text: string): Observable<ITranslation> {
    return this.settings.getSettings().pipe(
      switchMap((s) => {
        const translator = s.translator || Transaltor.APERTIUM;

        return this.http.post<ITranslation>(
          `${environment.apiUrl}/translate?translator=${translator}`,
          { source, target, text, translator }
        ).pipe(
          map((t) => ({ ...t, translator }))
        );
      })
    );
  }
}
