import type { Metadata } from "next";
import { business } from "@/data/business";
import { ClearLocalData } from "@/components/ui/ClearLocalData";

export const metadata: Metadata = {
  title: "Privacidade e uso de dados",
  description: "Como o site da Ótica Júlia trata dados pessoais, câmera do provador, favoritos e integrações.",
  alternates: { canonical: "privacidade/" },
};

const Section = ({ id, title, children }: { id?: string; title: string; children: React.ReactNode }) => (
  <section id={id} className="border-t border-linha py-10 first:border-t-0">
    <h2 className="text-[clamp(1.7rem,3vw,2.2rem)] text-noite">{title}</h2>
    <div className="mt-4 max-w-[68ch] space-y-4 leading-relaxed text-grafite">{children}</div>
  </section>
);

export default function PrivacidadePage() {
  return (
    <div className="container-lux pb-24 pt-[calc(var(--header-h)+var(--demo-bar-h)+3rem)]">
      <h1 className="max-w-[16ch] text-[clamp(2.8rem,6vw,4.6rem)] leading-none text-noite">Privacidade e uso de dados</h1>
      <p className="mt-5 max-w-[60ch] text-lg text-cinza">
        Este site foi pensado para funcionar sem pedir seus dados. Aqui explicamos, em linguagem simples, o que acontece em cada recurso, de acordo com a Lei Geral de Proteção de Dados (Lei 13.709/2018).
      </p>
      <p className="mt-3 text-sm text-cinza">Última atualização: 07/12/2026.</p>

      <div className="mt-12">
        <Section id="demonstracao" title="Esta é uma demonstração">
          <p>
            Esta versão foi criada pela KODEX como proposta para a {business.name}. A vitrine é organizada por grifes, mas os modelos e as imagens são ilustrações em 3D, não fotos nem referências oficiais das marcas. Não há preços, estoque ou vendas neste site.
          </p>
          <p>
            Telefone, e-mail, Instagram, grifes citadas e a localização no {business.address.venue} foram retirados do perfil público da loja. Horários e formas de pagamento ainda serão confirmados.
          </p>
        </Section>

        <Section title="Dados que ficam só no seu aparelho">
          <p>
            Favoritos e o histórico da conversa com o assistente são guardados no armazenamento do seu navegador. Eles não são enviados para nenhum servidor e você pode apagá-los quando quiser.
          </p>
          <ClearLocalData />
        </Section>

        <Section title="Câmera no provador">
          <p>
            O modo com câmera, quando disponível, só liga depois que você permite. A imagem é processada no próprio navegador para posicionar a armação e não é enviada, gravada nem usada para identificar você. Você pode desligar a câmera a qualquer momento.
          </p>
          <p>
            A captura de imagem é opcional e a foto fica apenas no seu aparelho até você baixar ou descartar. Para funcionar, o navegador baixa o modelo de rastreamento facial do MediaPipe a partir de servidores do Google, que podem registrar dados técnicos de acesso, como o endereço IP.
          </p>
        </Section>

        <Section title="WhatsApp, telefone e mapa">
          <p>
            Ao tocar em um botão de WhatsApp, o aplicativo abre com uma mensagem pronta, que você pode editar antes de enviar. A conversa passa a seguir a política de privacidade do WhatsApp.
          </p>
          <p>O mapa do Google só é carregado se você pedir. Até lá, nenhum conteúdo do Google é carregado nesta página.</p>
        </Section>

        <Section title="Medição de uso">
          <p>
            O site registra interações básicas, como cliques em botões e uso de filtros, apenas dentro do seu navegador. Nenhuma ferramenta externa de análise está ativa. Se uma ferramenta for adicionada no futuro, você será consultado antes, por meio de um aviso de consentimento.
          </p>
          <p>As fontes e as imagens são hospedadas no próprio site, sem chamadas a serviços de terceiros.</p>
        </Section>

        <Section title="Seus direitos e contato">
          <p>
            Você pode pedir informações, correção ou exclusão de dados pessoais tratados pela {business.name} pelo e-mail{" "}
            <a className="link-lux text-marinho" href={`mailto:${business.email.address}`}>
              {business.email.address}
            </a>
            .
          </p>
        </Section>
      </div>
    </div>
  );
}
