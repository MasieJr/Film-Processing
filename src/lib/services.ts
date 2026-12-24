import {
  Film,
  Grip,
  ImageIcon,
  Mail,
  MailPlus,
  Printer,
  Sparkle,
} from "lucide-react";

export const services = [
  "Email in High Resolution",
  "Email in Low Resolution",
  "Print and email",
  "Develop only",
];

export const servicesObj = [
  {
    name: "Email in High Resolution",
    description: "High Definition - 300dpi",
    icon: MailPlus,
  },
  {
    name: "Email in Low Resolution",
    description: "Low Resolution - 72dpi",
    icon: Mail,
  },
  {
    name: "Print and email",
    description: "High Definition files & prints",
    icon: Printer,
  },
  { name: "Develop only", description: "No Scans, No prints", icon: Film },
];

export const printsSizesObj = [
  {
    name: "9x13cm",
    description: "Classic wallet/mini print size",
    icon: ImageIcon,
  },
  {
    name: "10x15cm",
    description: 'Standard normal size (4x6")',
    icon: ImageIcon,
  },
  {
    name: "13x18cm",
    description: 'Medium frame size (5x7")',
    icon: ImageIcon,
  },
  {
    name: "15x20cm",
    description: 'Large / approx. A5 size (6x8")',
    icon: ImageIcon,
  },
];

export const finishesObj = [
  {
    name: "Glossy",
    description: "Shiny, vibrant surface",
    icon: Sparkle,
  },
  {
    name: "Matte",
    description: "Smooth, glare-free finish",
    icon: Grip,
  },
];

export const printsSizes = ["9x13 cm", "10x15 cm", "13x18 cm", "15x20 cm"];
export const finishes = ["Glossy", "Matte"];
export const printPrices = [445, 329, 895, 931];
export const prices = [200, 180, 329, 95];
export const surcharges = [144, 144, 500, 600];
export const devSurcharge = 90;

export interface OrderFormData {
  createdAt: string | Date;
  customerName: string;
  email: string;
  phone: string;
  quantity: number;
  salesPerson: string;
  services: string | null;
  selectedSize: string | null;
  selectedFinish: string | null;
  keepNegatives: boolean | null;
  isHalfFrame: boolean | null;
  halfFrameQty: number;
  filmtype: null | "35mm" | "120mm" | "Slides" | "negatives";
}

export interface RadioIndexes {
  service: number;
  size: number;
  finish: number;
}
