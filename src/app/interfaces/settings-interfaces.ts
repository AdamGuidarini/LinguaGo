export interface ISettings {
    translator: Transaltor;
    /**
     * @deprecated LibreTranslate no longer requires a URL with the LinguaGo API
     */
    libreTranslateUrl?: string;
    /**
     * @deprecated LibreTranslate no longer requires a key with the LinguaGo API
     */
    libreTranslateKey?: string;
}

export enum Transaltor {
    APERTIUM = 'apertium',
    LIBRETRANSLATE = 'libretranslate',
    GOOGLE = 'google'
}
