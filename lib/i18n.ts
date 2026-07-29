/**
 * Translations.
 *
 * Locale lives in a cookie rather than the URL: every page in Ceia is already
 * per-user and dynamically rendered, so there is nothing to gain from /en and
 * /pt route segments — and a diary is not something you share by link.
 *
 * The dictionary is one flat object per locale so a missing key is a type
 * error rather than a silent fallback to English.
 */

export const LOCALES = ["en", "pt"] as const;
export type Locale = (typeof LOCALES)[number];

export const LOCALE_COOKIE = "locale";

export const LOCALE_NAMES: Record<Locale, string> = {
  en: "English",
  pt: "Português",
};

export function isLocale(value: string): value is Locale {
  return (LOCALES as readonly string[]).includes(value);
}

const en = {
  // Shared chrome
  appName: "Ceia",
  week: "Week",
  settings: "Settings",
  backToToday: "Back to today",
  today: "Today",
  yesterday: "Yesterday",
  tomorrow: "Tomorrow",
  privacy: "Privacy",
  terms: "Terms",
  privacyPolicy: "Privacy policy",
  termsOfUse: "Terms of use",

  // Landing
  landingHeading: "A diary for the six-meal day.",
  landingIntro:
    "Most food apps give you three meals and a bucket called “snacks”. Ceia gives you the day as it is actually eaten — from breakfast through to the last small thing before bed.",
  landingBody:
    "Log what you ate and drank, when, and whether you were home or out. No calorie counting, no scoring, no streaks to break.",
  startADiary: "Start a diary",
  signIn: "Sign in",

  // Day view
  ofSixLogged: (n: number, total: number) => `${n} of ${total} logged`,
  nothingLogged: "Nothing logged",
  eatingOut: "Eating out",
  atHome: "At home",
  previousDay: "Previous day",
  nextDay: "Next day",

  weekDayLabel: (day: string, n: number, total: number) =>
    `${day}, ${n} of ${total} logged`,

  // Editor
  foodAndDrink: "Food & drink",
  itemPlaceholder: "What did you have?",
  item: "Item",
  quantity: "Quantity",
  qty: "Qty",
  unit: "Unit",
  unitPlaceholder: "slices, ml, plate…",
  foodOrDrink: "Food or drink",
  food: "Food",
  drink: "Drink",
  addAnother: "Add another",
  removeItem: (name: string) => `Remove ${name}`,
  itemFallback: "item",
  time: "Time",
  where: "Where",
  place: "Place",
  placePlaceholder: "Where were you?",
  note: "Note",
  optional: "Optional",
  saveMeal: (slot: string) => `Save ${slot.toLowerCase()}`,
  saving: "Saving…",
  delete: "Delete",
  youOftenHave: "You often have",

  // Editor errors
  errSlotMissing: "That meal slot doesn't exist.",
  errTime: "Enter a time as HH:MM.",
  errNoItems: "Add at least one food or drink.",
  errNoteLong: "That note is too long.",

  // Auth
  welcomeBack: "Welcome back",
  startADiaryHeading: "Start a diary",
  startADiarySub: "Six slots a day. Fill in as many as you like.",
  name: "Name",
  email: "Email",
  password: "Password",
  createAccount: "Create account",
  oneMoment: "One moment…",
  noDiaryYet: "No diary yet?",
  startOne: "Start one",
  alreadyHaveOne: "Already have one?",
  consentBefore: "By creating an account you agree to the",
  consentAnd: "and the",
  consentAfter: ". Ceia is a diary, not medical or nutritional advice.",
  errCredentialsRequired: "Email and password are required.",
  errPasswordShort: "Use at least 8 characters for your password.",
  errSignUp: "Could not create that account.",
  errSignIn: "That email and password don't match.",

  // Settings
  account: "Account",
  signOut: "Sign out",
  appearance: "Appearance",
  appearanceHelp:
    "Ceia follows your device by default. The last slot of the day is called ceia for a reason — dark suits it.",
  themeSystem: "System",
  themeLight: "Light",
  themeDark: "Dark",
  language: "Language",
  languageHelp: "The whole app, including these settings.",
  timeZone: "Time zone",
  timeZoneHelp:
    "Diary days are your local days, so this decides where one day ends and the next begins.",
  useMyDevice: (zone: string) => `Use my device (${zone})`,
  save: "Save",
  yourData: "Your data",
  yourDataHelp:
    "Your diary belongs to you. Take a copy whenever you like, or remove it entirely.",
  exportData: "Export my data (JSON)",
  deleteAccount: "Delete my account",
  deleteAccountWarning:
    "This permanently deletes your account and every meal you have logged. It cannot be undone. If you want a copy, export your data first.",
  yourPassword: "Your password",
  typeDeleteToConfirm: "Type DELETE to confirm",
  deletePermanently: "Delete my account permanently",
  deleting: "Deleting…",
  about: "About",
  errTypeDelete: "Type DELETE in the confirmation box.",
  errPasswordRequired: "Enter your password to confirm.",
  errPasswordWrong: "That password is not correct.",
  errDeleteFailed:
    "Your account could not be deleted and nothing has been changed. Please contact support.",
  errDeleteUnsupported:
    "This account cannot be deleted here. Please contact support.",

  // Errors and empty states
  errorHeading: "That didn’t load",
  errorBody:
    "Something went wrong reading your diary. Nothing you logged has been lost.",
  tryAgain: "Try again",
  reference: "Reference",
  notFoundHeading: "Nothing here",
  notFoundBody: "That page isn’t a day in your diary.",
  goToToday: "Go to today",
  loadingDay: "Loading your day…",
  retrying: "Trying…",
  reloadPage: "Reload the page",

  // Password
  forgotPassword: "Forgot your password?",
  resetPasswordHeading: "Reset your password",
  resetPasswordIntro: "Enter your email and we will send you a link to set a new password.",
  sendResetLink: "Send reset link",
  resetLinkSent: "If that email has an account, a reset link is on its way. It expires in one hour.",
  chooseNewPassword: "Choose a new password",
  newPassword: "New password",
  confirmPassword: "Confirm new password",
  currentPassword: "Current password",
  changePassword: "Change password",
  passwordChanged: "Password changed. Other devices have been signed out.",
  setNewPassword: "Set new password",
  backToSignIn: "Back to sign in",
  errPasswordsDontMatch: "Those passwords do not match.",
  errResetLinkInvalid: "That reset link is invalid or has expired. Request a new one.",
  errCurrentPasswordWrong: "Your current password is not correct.",
  errPasswordSame: "Choose a password different from your current one.",
  errEmailRequired: "Enter your email address.",

  // Install
  installApp: "Install Ceia",
  installHelp: "Add Ceia to your home screen so it opens like an app, full screen.",
  install: "Install",
  installNotNow: "Not now",
  installIosHelp: "In Safari, tap the Share button, then “Add to Home Screen”.",
  installed: "Ceia is installed on this device.",
  installUnavailable:
    "This browser is not offering installation yet. On a phone, open Ceia in Chrome or Safari.",

  // Calendar and stats
  calendar: "Calendar",
  month: "Month",
  previousMonth: "Previous month",
  nextMonth: "Next month",
  thisMonth: "This month",
  wholeMonth: "Whole month",
  weekOf: (day: string) => `Week of ${day}`,
  selectedWeek: "Selected week",
  clearSelection: "Show whole month",
  statMealsLogged: "Meals logged",
  statDaysLogged: "Days with a log",
  statAteOut: "Ate out",
  statAtHome: "At home",
  statMostLogged: "Most logged",
  statNothingYet: "Nothing logged in this period yet.",
  statTimes: (n: number) => `${n}×`,
  calendarIntro: "Tap a day to open it, or a week to see just that week.",
};

/**
 * `pt` must have exactly the same keys and shapes as `en`. Note `en` is
 * deliberately NOT `as const`: that would make every value a literal type and
 * no translation could satisfy it.
 */
type Dictionary = typeof en;

const pt: Dictionary = {
  appName: "Ceia",
  week: "Semana",
  settings: "Definições",
  backToToday: "Voltar a hoje",
  today: "Hoje",
  yesterday: "Ontem",
  tomorrow: "Amanhã",
  privacy: "Privacidade",
  terms: "Termos",
  privacyPolicy: "Política de privacidade",
  termsOfUse: "Termos de utilização",

  landingHeading: "Um diário para o dia de seis refeições.",
  landingIntro:
    "A maioria das aplicações de comida dá-lhe três refeições e um saco chamado “snacks”. A Ceia dá-lhe o dia como ele é realmente comido — do pequeno-almoço até à última coisa antes de dormir.",
  landingBody:
    "Registe o que comeu e bebeu, a que horas, e se foi em casa ou fora. Sem contar calorias, sem pontuações, sem sequências para quebrar.",
  startADiary: "Começar um diário",
  signIn: "Entrar",

  ofSixLogged: (n: number, total: number) => `${n} de ${total} registadas`,
  nothingLogged: "Nada registado",
  eatingOut: "Fora de casa",
  atHome: "Em casa",
  previousDay: "Dia anterior",
  nextDay: "Dia seguinte",

  weekDayLabel: (day: string, n: number, total: number) =>
    `${day}, ${n} de ${total} registadas`,

  foodAndDrink: "Comida e bebida",
  itemPlaceholder: "O que comeu?",
  item: "Item",
  quantity: "Quantidade",
  qty: "Qtd.",
  unit: "Unidade",
  unitPlaceholder: "fatias, ml, prato…",
  foodOrDrink: "Comida ou bebida",
  food: "Comida",
  drink: "Bebida",
  addAnother: "Adicionar outro",
  removeItem: (name: string) => `Remover ${name}`,
  itemFallback: "item",
  time: "Hora",
  where: "Onde",
  place: "Local",
  placePlaceholder: "Onde estava?",
  note: "Nota",
  optional: "Opcional",
  saveMeal: (slot: string) => `Guardar ${slot.toLowerCase()}`,
  saving: "A guardar…",
  delete: "Eliminar",
  youOftenHave: "Costuma comer",

  errSlotMissing: "Essa refeição não existe.",
  errTime: "Introduza uma hora no formato HH:MM.",
  errNoItems: "Adicione pelo menos uma comida ou bebida.",
  errNoteLong: "Essa nota é demasiado longa.",

  welcomeBack: "Bem-vindo de volta",
  startADiaryHeading: "Começar um diário",
  startADiarySub: "Seis refeições por dia. Preencha as que quiser.",
  name: "Nome",
  email: "Email",
  password: "Palavra-passe",
  createAccount: "Criar conta",
  oneMoment: "Um momento…",
  noDiaryYet: "Ainda não tem diário?",
  startOne: "Comece um",
  alreadyHaveOne: "Já tem conta?",
  consentBefore: "Ao criar uma conta, aceita os",
  consentAnd: "e a",
  consentAfter:
    ". A Ceia é um diário, não é aconselhamento médico nem nutricional.",
  errCredentialsRequired: "O email e a palavra-passe são obrigatórios.",
  errPasswordShort: "Use pelo menos 8 caracteres na palavra-passe.",
  errSignUp: "Não foi possível criar essa conta.",
  errSignIn: "Esse email e palavra-passe não correspondem.",

  account: "Conta",
  signOut: "Terminar sessão",
  appearance: "Aspeto",
  appearanceHelp:
    "A Ceia segue o seu dispositivo por predefinição. A última refeição do dia chama-se ceia por alguma razão — o escuro assenta-lhe bem.",
  themeSystem: "Sistema",
  themeLight: "Claro",
  themeDark: "Escuro",
  language: "Idioma",
  languageHelp: "Toda a aplicação, incluindo estas definições.",
  timeZone: "Fuso horário",
  timeZoneHelp:
    "Os dias do diário são os seus dias locais, por isso é isto que decide onde acaba um dia e começa o seguinte.",
  useMyDevice: (zone: string) => `Usar o meu dispositivo (${zone})`,
  save: "Guardar",
  yourData: "Os seus dados",
  yourDataHelp:
    "O seu diário pertence-lhe. Leve uma cópia quando quiser, ou apague-o por completo.",
  exportData: "Exportar os meus dados (JSON)",
  deleteAccount: "Eliminar a minha conta",
  deleteAccountWarning:
    "Isto elimina permanentemente a sua conta e todas as refeições que registou. Não pode ser desfeito. Se quiser uma cópia, exporte os seus dados primeiro.",
  yourPassword: "A sua palavra-passe",
  typeDeleteToConfirm: "Escreva DELETE para confirmar",
  deletePermanently: "Eliminar a minha conta permanentemente",
  deleting: "A eliminar…",
  about: "Sobre",
  errTypeDelete: "Escreva DELETE na caixa de confirmação.",
  errPasswordRequired: "Introduza a sua palavra-passe para confirmar.",
  errPasswordWrong: "Essa palavra-passe não está correta.",
  errDeleteFailed:
    "Não foi possível eliminar a sua conta e nada foi alterado. Contacte o suporte.",
  errDeleteUnsupported:
    "Esta conta não pode ser eliminada aqui. Contacte o suporte.",

  errorHeading: "Isto não carregou",
  errorBody:
    "Algo correu mal ao ler o seu diário. Nada do que registou foi perdido.",
  tryAgain: "Tentar novamente",
  reference: "Referência",
  notFoundHeading: "Não há nada aqui",
  notFoundBody: "Essa página não é um dia do seu diário.",
  goToToday: "Ir para hoje",
  loadingDay: "A carregar o seu dia…",
  retrying: "A tentar…",
  reloadPage: "Recarregar a página",

  forgotPassword: "Esqueceu-se da palavra-passe?",
  resetPasswordHeading: "Repor a palavra-passe",
  resetPasswordIntro: "Introduza o seu email e enviamos-lhe uma ligação para definir uma nova palavra-passe.",
  sendResetLink: "Enviar ligação",
  resetLinkSent: "Se esse email tiver conta, a ligação está a caminho. Expira dentro de uma hora.",
  chooseNewPassword: "Escolha uma nova palavra-passe",
  newPassword: "Nova palavra-passe",
  confirmPassword: "Confirmar nova palavra-passe",
  currentPassword: "Palavra-passe atual",
  changePassword: "Alterar palavra-passe",
  passwordChanged: "Palavra-passe alterada. Os outros dispositivos foram desligados.",
  setNewPassword: "Definir nova palavra-passe",
  backToSignIn: "Voltar a entrar",
  errPasswordsDontMatch: "As palavras-passe não coincidem.",
  errResetLinkInvalid: "Essa ligação é inválida ou expirou. Peça uma nova.",
  errCurrentPasswordWrong: "A sua palavra-passe atual não está correta.",
  errPasswordSame: "Escolha uma palavra-passe diferente da atual.",
  errEmailRequired: "Introduza o seu email.",

  installApp: "Instalar a Ceia",
  installHelp: "Adicione a Ceia ao ecrã principal para abrir como uma aplicação, em ecrã inteiro.",
  install: "Instalar",
  installNotNow: "Agora não",
  installIosHelp: "No Safari, toque no botão Partilhar e depois em “Adicionar ao ecrã principal”.",
  installed: "A Ceia está instalada neste dispositivo.",
  installUnavailable:
    "Este navegador ainda não oferece a instalação. No telemóvel, abra a Ceia no Chrome ou no Safari.",

  calendar: "Calendário",
  month: "Mês",
  previousMonth: "Mês anterior",
  nextMonth: "Mês seguinte",
  thisMonth: "Este mês",
  wholeMonth: "Mês completo",
  weekOf: (day: string) => `Semana de ${day}`,
  selectedWeek: "Semana selecionada",
  clearSelection: "Ver o mês completo",
  statMealsLogged: "Refeições registadas",
  statDaysLogged: "Dias com registo",
  statAteOut: "Fora de casa",
  statAtHome: "Em casa",
  statMostLogged: "Mais registado",
  statNothingYet: "Ainda não há registos neste período.",
  statTimes: (n: number) => `${n}×`,
  calendarIntro: "Toque num dia para o abrir, ou numa semana para ver só essa semana.",
};

const DICTIONARIES: Record<Locale, Dictionary> = { en, pt };

export function dictionary(locale: Locale): Dictionary {
  return DICTIONARIES[locale];
}

/** BCP 47 tag for Intl and the <html lang> attribute. */
export const INTL_LOCALE: Record<Locale, string> = {
  en: "en-GB",
  pt: "pt-PT",
};
