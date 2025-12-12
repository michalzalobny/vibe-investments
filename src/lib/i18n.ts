import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import enCommon from '../../locales/en/common.json';
import enSimulation from '../../locales/en/simulation.json';
import plCommon from '../../locales/pl/common.json';
import plSimulation from '../../locales/pl/simulation.json';

const resources = {
  en: {
    common: enCommon,
    simulation: enSimulation,
  },
  pl: {
    common: plCommon,
    simulation: plSimulation,
  },
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: 'en',
    fallbackLng: 'en',
    debug: process.env.NODE_ENV === 'development',
    interpolation: {
      escapeValue: false,
    },
    defaultNS: 'common',
    ns: ['common', 'simulation'],
  });

export default i18n;