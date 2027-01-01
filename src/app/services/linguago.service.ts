import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { catchError, map, Observable, shareReplay, switchMap, take, throwError } from 'rxjs';
import { environment } from '../../environments/environment';
import { ILanguage, ITranslation, ITranslator } from '../interfaces/global-transation-interfaces';
import { SettingsService } from './settings.service';
import { Transaltor } from '../interfaces/settings-interfaces';

@Injectable({
  providedIn: 'root'
})
export class LinguagoService implements ITranslator {
  private readonly languageRequests = new Map<Transaltor, Observable<ILanguage[]>>();

  constructor(
    private http: HttpClient,
    private settings: SettingsService
  ) { }

  private get apiOptions(): { headers: Record<string, string> } {
    return {
      headers: environment.apiKey ? { 'x-api-key': environment.apiKey } : {}
    };
  }

  getLanguages(translator?: Transaltor): Observable<ILanguage[]> {
    return this.settings.getSettings().pipe(
      take(1),
      switchMap((s) => {
        const selectedTranslator = translator || s.translator || Transaltor.APERTIUM;
        const cachedRequest = this.languageRequests.get(selectedTranslator);

        if (cachedRequest) {
          return cachedRequest;
        }

        const request = this.http.get<ILanguage[]>(
          `${environment.apiUrl}/languages?translator=${selectedTranslator}`,
          this.apiOptions
        ).pipe(
          catchError((err: unknown) => {
            this.languageRequests.delete(selectedTranslator);

            return throwError(() => err);
          }),
          shareReplay(1)
        );

        this.languageRequests.set(selectedTranslator, request);

        return request;
      })
    );
  }

  translate(source: string, target: string, text: string): Observable<ITranslation> {
    return this.settings.getSettings().pipe(
      switchMap((s) => {
        const translator = s.translator || Transaltor.APERTIUM;

        return this.http.post<ITranslation>(
          `${environment.apiUrl}/translate?translator=${translator}`,
          { source, target, text, translator },
          this.apiOptions
        ).pipe(
          map((t) => ({ ...t, translator }))
        );
      })
    );
  }
}
