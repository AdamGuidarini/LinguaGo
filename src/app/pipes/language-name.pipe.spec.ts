import { beforeEach, describe, expect, it } from 'vitest';
import { mock } from 'vitest-mock-extended';
import { LanguageNamePipe } from './language-name.pipe';
import { GoogleTranslateService } from '../services/google.service';
import { LinguagoService } from '../services/linguago.service';
import { ILanguage } from '../interfaces/global-transation-interfaces';
import { firstValueFrom, of } from 'rxjs';
import { Transaltor } from '../interfaces/settings-interfaces';

const mockLinguagoService = mock<LinguagoService>();
const mockGoogleTranslateSerivce = mock<GoogleTranslateService>();

describe('LanguageNamePipe', () => {
  let pipe: LanguageNamePipe;
  let mockLangs: ILanguage[];

  beforeEach(() => {
    mockLangs = [
      { code: 'it', name: 'Italian', targets: ['spa'] },
      { code: 'eng', name: 'English', targets: ['spa'] },
      { code: 'spa', name: 'Spanish', targets: ['it', 'eng'] }
    ];

    pipe = new LanguageNamePipe(
      mockLinguagoService,
      mockGoogleTranslateSerivce
    );
  });

  it('should create', () => {
    expect(pipe).toBeTruthy();
  });

  describe('transform method', () => {
    it('should name for the lang code - Apertium', async () => {
      mockLinguagoService.getLanguages.mockReturnValue(
        of(mockLangs)
      );

      const retVal = await firstValueFrom(
        pipe.transform(mockLangs[0].code, Transaltor.APERTIUM)
      );

      expect(retVal).toBe(
        mockLangs[0].name
      );
      expect(mockLinguagoService.getLanguages).toHaveBeenLastCalledWith(Transaltor.APERTIUM);
    });

    it('should name for the lang code - LibreTranslate', async () => {
      mockLinguagoService.getLanguages.mockReturnValue(
        of(mockLangs)
      );

      const retVal = await firstValueFrom(
        pipe.transform(mockLangs[0].code, Transaltor.LIBRETRANSLATE)
      );

      expect(retVal).toBe(
        mockLangs[0].name
      );
      expect(mockLinguagoService.getLanguages).toHaveBeenLastCalledWith(Transaltor.LIBRETRANSLATE);
    });

    it('should name for the lang code - Google', async () => {
      mockGoogleTranslateSerivce.getLanguages.mockReturnValue(
        of(mockLangs)
      );

      const retVal = await firstValueFrom(
        pipe.transform(mockLangs[0].code, Transaltor.GOOGLE)
      );

      expect(retVal).toBe(
        mockLangs[0].name
      );
    });

    it('should return an empty string if there is no valid translator', async () => {
      const retVal = await firstValueFrom(
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        pipe.transform('hello', 'world' as any)
      );

      expect(retVal).toBe('');
    });

    it('should the provided language code if no language is found', async () => {
      const retVal = await firstValueFrom(
        pipe.transform('hello', Transaltor.APERTIUM)
      );

      expect(retVal).toBe('hello');
    });
  });
});
