import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const config = [
  ...nextVitals,
  ...nextTs,
  { ignores: [".next/**", "out/**", "node_modules/**", "public/**", "next-env.d.ts", "scripts/tmp/**"] },
  {
    // Cenas 3D: o padrão do React Three Fiber altera objetos do three.js a cada quadro.
    files: ["src/components/three/**", "src/app/estudio/**"],
    rules: { "react-hooks/immutability": "off" },
  },
];

export default config;
