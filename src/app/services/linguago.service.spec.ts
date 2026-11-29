import { beforeEach, describe, expect, it } from 'vitest';
import { mock, MockProxy } from 'vitest-mock-extended';
import { HttpClient } from '@angular/common/http';
import { subscribeSpyTo } from '@hirez_io/observer-spy';
import { BehaviorSubject, of } from 'rxjs';
import { environment } from '../../environments/environment';
import { ILanguage } from '../interfaces/global-transation-interfaces';
import { ISettings, Transaltor } from '../interfaces/settings-interfaces';
import { LinguagoService } from './linguago.service';
import { SettingsService } from './settings.service';

const mockHttpClient = mock<HttpClient>();

describe('LinguagoService', () => {
  let service: LinguagoService;
  let mockSettingsBS: BehaviorSubject<ISettings>;
  let mockSettingsService: MockProxy<SettingsService>;

  beforeEach(() => {
    mockSettingsBS = new BehaviorSubject<ISettings>({ translator: Transaltor.APERTIUM });
    mockSettingsService = mock<SettingsService>();
    mockSettingsService.getSettings.mockReturnValue(mockSettingsBS.asObservable());

    service = new LinguagoService(mockHttpClient, mockSettingsService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getLanguages method', () => {
    it('should request languages for the selected translator', () => {
      mockHttpClient.get.mockReturnValue(of([] as ILanguage[]));

      subscribeSpyTo(service.getLanguages());

      expect(mockHttpClient.get).toHaveBeenLastCalledWith(
        `${environment.apiUrl}/languages?translator=${Transaltor.APERTIUM}`
      );
    });

    it('should default to apertium if no translator is set', () => {
      mockSettingsBS.next({} as ISettings);
      mockHttpClient.get.mockReturnValue(of([] as ILanguage[]));

      subscribeSpyTo(service.getLanguages());

      expect(mockHttpClient.get).toHaveBeenLastCalledWith(
        `${environment.apiUrl}/languages?translator=${Transaltor.APERTIUM}`
      );
    });
  });

  describe('translate method', () => {
    it('should post to the translate endpoint and stamp the translator', () => {
      mockHttpClient.post.mockReturnValue(of({
        source: 'eng',
        target: 'spa',
        result: 'Hola',
        original: 'Hello'
      }));

      const sub = subscribeSpyTo(service.translate('eng', 'spa', 'Hello'));

      expect(mockHttpClient.post).toHaveBeenLastCalledWith(
        `${environment.apiUrl}/translate?translator=${Transaltor.APERTIUM}`,
        { source: 'eng', target: 'spa', text: 'Hello' }
      );
      expect(sub.getFirstValue()).toStrictEqual({
        source: 'eng',
        target: 'spa',
        result: 'Hola',
        original: 'Hello',
        translator: Transaltor.APERTIUM
      });
    });
  });
});
