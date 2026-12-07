import type { Audience, Category, ColorFamily, FrameShape, Material, Presence, StyleTag } from "@/types/catalog";

export const categoryLabel: Record<Category, string> = {
  grau: "Óculos de grau",
  sol: "Óculos de sol",
};

export const categoryShort: Record<Category, string> = { grau: "Grau", sol: "Sol" };

export const audienceLabel: Record<Audience, string> = {
  feminino: "Feminino",
  masculino: "Masculino",
  unissex: "Unissex",
};

export const shapeLabel: Record<FrameShape, string> = {
  redondo: "Redondo",
  quadrado: "Quadrado",
  retangular: "Retangular",
  gatinho: "Gatinho",
  aviador: "Aviador",
  oval: "Oval",
};

export const materialLabel: Record<Material, string> = {
  acetato: "Acetato",
  metal: "Metal",
  misto: "Acetato e metal",
};

export const styleLabel: Record<StyleTag, string> = {
  minimalista: "Minimalista",
  classico: "Clássico",
  moderno: "Moderno",
  ousado: "Ousado",
};

export const presenceLabel: Record<Presence, string> = {
  discreta: "Discreta",
  marcante: "Marcante",
  leve: "Leve",
  estruturada: "Estruturada",
};

export const colorFamilyLabel: Record<ColorFamily, string> = {
  preto: "Preto",
  tartaruga: "Tartaruga",
  dourado: "Dourado",
  prateado: "Prateado",
  grafite: "Grafite",
  azul: "Azul",
  vinho: "Vinho",
  verde: "Verde",
  cristal: "Cristal",
  rose: "Rosé",
};

export const colorFamilySwatch: Record<ColorFamily, string> = {
  preto: "#151517",
  tartaruga: "#6b3a1e",
  dourado: "#cfae76",
  prateado: "#c7cad0",
  grafite: "#4a4d52",
  azul: "#1b2a4a",
  vinho: "#5e1424",
  verde: "#6f7350",
  cristal: "#e6e1d6",
  rose: "#e0b2a6",
};
