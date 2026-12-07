# Ótica Júlia: boutique óptica digital

Demonstração comercial criada pela **KODEX** para a Ótica Júlia (Pirâmide Shopping Tambaú, João Pessoa).
Site estático em Next.js, com armação 3D, narrativa por rolagem, catálogo com filtros, guia de estilo,
assistente com respostas prontas, provador demonstrativo e atendimento por WhatsApp.

> Vitrine **multimarcas** (Ray-Ban, Mormaii, Ralph Lauren, Vogue Eyewear, Versace, Guess, Max&Co., Colcci).
> Os 14 modelos são **ilustrativos**: desenhos 3D organizados por grife, sem fotos, logotipos ou referências oficiais das marcas.
> Dados da loja vêm do perfil público @oticajuliajp e estão marcados em `src/data/business.ts` e `src/data/brands.ts`.

## Rodar localmente

```bash
npm install
npm run dev          # http://localhost:3000
npm run check        # tipos + lint + testes unitários
npm run build        # gera o site estático em out/
```

Node 20.9 ou superior.

Para demonstrar as duas versões da experiência, acrescente ao endereço:
`?exp=full` (3D completo) ou `?exp=lite` (versão leve, a mesma de quem prefere menos movimento ou usa aparelho modesto).

## Onde mudar cada coisa

| O quê | Arquivo |
|---|---|
| Telefone, WhatsApp, endereço, horário, pagamento | `src/data/business.ts` |
| Grifes (nome, frase, origem, status) | `src/data/brands.ts` |
| Produtos, cores, preços, medidas | `src/data/products.ts` |
| Vitrines editoriais | `src/data/collections.ts` |
| Respostas do assistente | `src/data/assistant.ts` (lógica em `src/lib/assistant.ts`) |
| Cores e tipografia | `src/app/globals.css` (bloco `@theme`) |

### Ativar o WhatsApp
Em `business.ts`, depois que a loja confirmar o número: `whatsapp.active: true`.
Enquanto estiver `false`, os botões mostram a mensagem pronta com o aviso de demonstração.

### Horário e formas de pagamento
Preencha `hours` e `paymentMethods` em `business.ts`. O assistente e a seção de visita passam a exibi-los
automaticamente. Enquanto estiverem `null`, o site encaminha a pergunta para a equipe.

### Provador com câmera (beta)
O provador ilustrado já é público. O modo câmera fica oculto até ser testado em celulares reais:
abra `/provador/?beta=camera` para testar e, depois, mude `site.features.tryOnCamera` para `true`.
O processamento é local (MediaPipe no navegador); o modelo de rastreamento é baixado do Google na primeira vez.

### Trocar os produtos demonstrativos por reais
1. Em `products.ts`: `demo: false`, `brand` (slug de `brands.ts`), referência oficial, `price` e `dimensions` com dados da loja.
2. Fotos em `public/produtos/<slug>/<cor>-frente.webp`, `-angulo.webp` e `-provador.webp` (frente sem fundo).
3. Modelo 3D real (opcional): `model: { kind: "gltf", src: "/modelos/<slug>.glb" }`.

Para regenerar as imagens dos modelos demonstrativos: `npm run dev` (porta 3100: `npx next dev -p 3100`) e `npm run renders`.
A rota `/estudio` só existe em desenvolvimento.

## Publicar no GitHub Pages

```bash
NEXT_PUBLIC_BASE_PATH=/otica-julia \
NEXT_PUBLIC_SITE_URL=https://devalexandredias.github.io/otica-julia \
npm run build
```

Publique o conteúdo de `out/` no branch `gh-pages` (o arquivo `.nojekyll` já vai junto) e, em
Settings → Pages, escolha esse branch. Em domínio próprio, deixe `NEXT_PUBLIC_BASE_PATH` vazio.

Antes do lançamento oficial: troque `robots` (`src/app/robots.ts`) e `robots` em `src/app/layout.tsx` para permitir indexação.

## Estrutura

```
src/
  app/                (rotas: home, colecao, produto/[slug], provador, privacidade)
  components/
    hero/             narrativa da home (GSAP ScrollTrigger)
    three/            armação procedural, cenas 3D, iluminação de estúdio
    catalog/          cards, filtros, visualização rápida, página de produto
    showroom/ style-quiz/ chatbot/ tryon/ editorial/ about/ contact/ layout/ ui/
  data/               dados da loja, produtos, vitrines, textos do assistente
  lib/                regras testáveis: filtros, guia de estilo, assistente, WhatsApp
tests/unit/           testes da lógica (Vitest)
scripts/              renders 3D, imagem de compartilhamento, verificações de QA
```

## Verificações

- `npm run check`: TypeScript, ESLint e 31 testes unitários.
- `npm run qa:a11y [url]`: axe (WCAG 2.2 AA) nas páginas principais, em 1280 e 390 px.
- `npm run qa:fluxos`: guia de estilo, WhatsApp, assistente, filtros, favoritos e menu mobile (servidor em :3100).
