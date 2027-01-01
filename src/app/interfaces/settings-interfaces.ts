export interface ISettings {
    translator: Transaltor;
}

export enum Transaltor {
    APERTIUM = 'apertium',
    LIBRETRANSLATE = 'libretranslate',
    GOOGLE = 'google'
}
