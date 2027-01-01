import { Pipe, PipeTransform } from '@angular/core';
import { GoogleTranslateService } from '../services/google.service';
import { LinguagoService } from '../services/linguago.service';
import { Transaltor } from '../interfaces/settings-interfaces';
import { map, Observable, of } from 'rxjs';
import { ITranslator } from '../interfaces/global-transation-interfaces';

@Pipe({
  name: 'languagename',
  standalone: true
})
export class LanguageNamePipe implements PipeTransform {
  constructor(
    private linguagoService: LinguagoService,
    private googleTranslateService: GoogleTranslateService
  ) {}

  transform(value: string, transaltor: Transaltor): Observable<string> {
    let service: ITranslator;

    switch (transaltor) {
      case Transaltor.APERTIUM:
      case Transaltor.LIBRETRANSLATE:
        service = this.linguagoService;
        break;
      case Transaltor.GOOGLE:
        service = this.googleTranslateService;
        break;
      default:
        return of('');
    }

    return service.getLanguages(transaltor).pipe(
      map((langs) => langs.find((l) => l.code === value)?.name || value)
    );
  }
}
