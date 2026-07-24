import type { TranslationKey } from "@/contexts/LanguageContext";

export const NAV_ITEMS: Array<{ id: string; labelKey: TranslationKey; iconName: string }> = [
  { id: "stats",         labelKey: "admin.nav.dashboard",     iconName: "LayoutDashboard" },
  { id: "users",         labelKey: "admin.nav.users",         iconName: "Users" },
  { id: "verifications", labelKey: "admin.nav.verifications", iconName: "ShieldCheck" },
  { id: "trips",         labelKey: "admin.nav.trips",         iconName: "Car" },
  { id: "reservations",  labelKey: "admin.nav.reservations",  iconName: "CalendarCheck" },
  { id: "paiements",     labelKey: "admin.nav.payments",      iconName: "CreditCard"    },
  { id: "notifications", labelKey: "admin.nav.notifications", iconName: "Bell"          },
  { id: "support",       labelKey: "admin.nav.support",       iconName: "LifeBuoy"      },
  { id: "statistiques",  labelKey: "admin.nav.analytics",     iconName: "BarChart3"     },
];

export const MONTHLY_DATA = [
  { mois: "Jan", reservations: 65,  line: 40  },
  { mois: "Fév", reservations: 80,  line: 55  },
  { mois: "Mar", reservations: 72,  line: 60  },
  { mois: "Avr", reservations: 95,  line: 75  },
  { mois: "Mai", reservations: 88,  line: 80  },
  { mois: "Jun", reservations: 110, line: 90  },
  { mois: "Jul", reservations: 140, line: 120 },
];

export const MONTHLY_DATA_EN = [
  { mois: "Jan", reservations: 65,  line: 40  },
  { mois: "Feb", reservations: 80,  line: 55  },
  { mois: "Mar", reservations: 72,  line: 60  },
  { mois: "Apr", reservations: 95,  line: 75  },
  { mois: "May", reservations: 88,  line: 80  },
  { mois: "Jun", reservations: 110, line: 90  },
  { mois: "Jul", reservations: 140, line: 120 },
];
