import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { mock, MockProxy } from 'vitest-mock-extended';
import { HttpClient } from '@angular/common/http';
import { subscribeSpyTo } from '@hirez_io/observer-spy';
import { BehaviorSubject, of, Subject, throwError } from 'rxjs';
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
    environment.apiKey = '';

    mockHttpClient.get.mockReset();
    mockHttpClient.post.mockReset();

    mockSettingsBS = new BehaviorSubject<ISettings>({ translator: Transaltor.APERTIUM });
    mockSettingsService = mock<SettingsService>();
    mockSettingsService.getSettings.mockReturnValue(mockSettingsBS.asObservable());

    service = new LinguagoService(mockHttpClient, mockSettingsService);
  });

  afterEach(() => {
    environment.apiKey = '';
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getLanguages method', () => {
    it('should request languages for the selected translator', () => {
      mockHttpClient.get.mockReturnValue(of([] as ILanguage[]));

      subscribeSpyTo(service.getLanguages());

      expect(mockHttpClient.get).toHaveBeenLastCalledWith(
        `${environment.apiUrl}/languages?translator=${Transaltor.APERTIUM}`,
        { headers: {} }
      );
    });

    it('should default to apertium if no translator is set', () => {
      mockSettingsBS.next({} as ISettings);
      mockHttpClient.get.mockReturnValue(of([] as ILanguage[]));

      subscribeSpyTo(service.getLanguages());

      expect(mockHttpClient.get).toHaveBeenLastCalledWith(
        `${environment.apiUrl}/languages?translator=${Transaltor.APERTIUM}`,
        { headers: {} }
      );
    });

    it('should request languages for an explicitly provided translator', () => {
      mockHttpClient.get.mockReturnValue(of([] as ILanguage[]));

      subscribeSpyTo(service.getLanguages(Transaltor.LIBRETRANSLATE));

      expect(mockHttpClient.get).toHaveBeenLastCalledWith(
        `${environment.apiUrl}/languages?translator=${Transaltor.LIBRETRANSLATE}`,
        { headers: {} }
      );
    });

    it('should send the configured API key with language requests', () => {
      environment.apiKey = 'test-key';
      mockHttpClient.get.mockReturnValue(of([] as ILanguage[]));

      subscribeSpyTo(service.getLanguages());

      expect(mockHttpClient.get).toHaveBeenLastCalledWith(
        `${environment.apiUrl}/languages?translator=${Transaltor.APERTIUM}`,
        { headers: { 'x-api-key': 'test-key' } }
      );
    });

    it('should share pending and completed requests for the same translator', () => {
      const response = new Subject<ILanguage[]>();
      const languages: ILanguage[] = [{ code: 'eng', name: 'English' }];
      mockHttpClient.get.mockReturnValue(response);

      const first = subscribeSpyTo(service.getLanguages(Transaltor.APERTIUM));
      const second = subscribeSpyTo(service.getLanguages(Transaltor.APERTIUM));

      expect(mockHttpClient.get).toHaveBeenCalledTimes(1);

      response.next(languages);
      response.complete();

      expect(first.getFirstValue()).toStrictEqual(languages);
      expect(second.getFirstValue()).toStrictEqual(languages);

      const third = subscribeSpyTo(service.getLanguages(Transaltor.APERTIUM));

      expect(third.getFirstValue()).toStrictEqual(languages);
      expect(mockHttpClient.get).toHaveBeenCalledTimes(1);
    });

    it('should cache requests separately for each translator', () => {
      mockHttpClient.get.mockReturnValue(of([] as ILanguage[]));

      subscribeSpyTo(service.getLanguages(Transaltor.APERTIUM));
      subscribeSpyTo(service.getLanguages(Transaltor.LIBRETRANSLATE));

      expect(mockHttpClient.get).toHaveBeenCalledTimes(2);
    });

    it('should retry failed language requests', () => {
      mockHttpClient.get
        .mockReturnValueOnce(throwError(() => new Error('Oh no!')))
        .mockReturnValueOnce(of([] as ILanguage[]));

      const failed = subscribeSpyTo(service.getLanguages(), { expectErrors: true });

      expect(failed.getError()).toEqual(new Error('Oh no!'));

      subscribeSpyTo(service.getLanguages());

      expect(mockHttpClient.get).toHaveBeenCalledTimes(2);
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
        { source: 'eng', target: 'spa', text: 'Hello', translator: Transaltor.APERTIUM },
        { headers: {} }
      );
      expect(sub.getFirstValue()).toStrictEqual({
        source: 'eng',
        target: 'spa',
        result: 'Hola',
        original: 'Hello',
        translator: Transaltor.APERTIUM
      });
    });

    it('should send the configured API key with translation requests', () => {
      environment.apiKey = 'test-key';
      mockHttpClient.post.mockReturnValue(of({
        source: 'eng',
        target: 'spa',
        result: 'Hola',
        original: 'Hello'
      }));

      subscribeSpyTo(service.translate('eng', 'spa', 'Hello'));

      expect(mockHttpClient.post).toHaveBeenLastCalledWith(
        `${environment.apiUrl}/translate?translator=${Transaltor.APERTIUM}`,
        { source: 'eng', target: 'spa', text: 'Hello', translator: Transaltor.APERTIUM },
        { headers: { 'x-api-key': 'test-key' } }
      );
    });
  });
});
