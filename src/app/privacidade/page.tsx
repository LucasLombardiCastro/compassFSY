import type { Metadata } from "next";

import { PublicShell } from "@/features/marketing/components/public-shell";
import { SectionLabel } from "@/features/marketing/components/section-label";
import { pageMetadata, SITE_NAME } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Privacidade",
  description:
    "Como o Compass FSY trata os dados de liderança e consultores, quais cookies usa e como exercer seus direitos.",
  path: "/privacidade",
});

export default function PrivacyPage() {
  return (
    <PublicShell>
      <article className="container max-w-3xl py-14 sm:py-20">
        <SectionLabel>Privacidade e LGPD</SectionLabel>

        <h1 className="mt-6 font-display text-4xl font-black tracking-tight sm:text-5xl">
          Política de privacidade
        </h1>

        <p className="mt-4 text-sm text-muted-foreground">
          Última atualização: 2 de dezembro de 2026.
        </p>

        <div className="mt-10 space-y-8 text-sm leading-relaxed text-muted-foreground">
          <section>
            <h2 className="font-display text-xl font-bold text-foreground">
              1. Quem é o responsável
            </h2>
            <p className="mt-2">
              O {SITE_NAME} é uma ferramenta independente, feita por
              voluntários, para apoiar o planejamento das atividades do FSY
              Campinas 2027. O responsável pelo tratamento dos dados é Lucas
              Lombardi Castro, contatável em{" "}
              <a
                className="font-medium text-foreground underline decoration-brand-yellow decoration-2 underline-offset-4"
                href="mailto:lucaslombardicastro@gmail.com"
              >
                lucaslombardicastro@gmail.com
              </a>
              .
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-bold text-foreground">
              2. Quais dados são tratados
            </h2>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              <li>
                <strong className="text-foreground">Liderança:</strong> nome e
                e-mail da conta de acesso.
              </li>
              <li>
                <strong className="text-foreground">Consultores:</strong> nome,
                sobrenome, idade, sexo e companhia designada.
              </li>
              <li>
                <strong className="text-foreground">Companhias:</strong> nome,
                escritura e planejamentos das atividades.
              </li>
              <li>
                <strong className="text-foreground">Acesso:</strong> cookies
                essenciais de sessão. Não usamos analytics, publicidade ou
                rastreamento de terceiros.
              </li>
            </ul>
            <p className="mt-2">
              Não coletamos telefone, CPF, documentos ou dados de menores neste
              sistema.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-bold text-foreground">
              3. Para que usamos os dados
            </h2>
            <p className="mt-2">
              Os dados são usados exclusivamente para autenticar usuários,
              organizar companhias, registrar planejamentos e exibir o progresso
              das atividades do evento. Não vendemos, alugamos nem
              compartilhamos dados para marketing.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-bold text-foreground">
              4. Base legal
            </h2>
            <p className="mt-2">
              O tratamento é necessário para a execução das atividades
              organizacionais do evento e para o legítimo interesse dos
              organizadores em coordenar a equipe, observadas as salvaguardas da
              LGPD. Quando aplicável, o consentimento pode ser solicitado
              separadamente pelos canais oficiais do evento.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-bold text-foreground">
              5. Cookies
            </h2>
            <p className="mt-2">
              Usamos apenas cookies essenciais: sessão de liderança (Supabase
              Auth), sessão de companhia e sessão de visitante (JWT assinado).
              Eles são necessários para manter o login e não são usados para
              rastreamento. Você pode removê-los no navegador, mas precisará
              entrar novamente.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-bold text-foreground">
              6. Operadores e transferência
            </h2>
            <p className="mt-2">
              Os dados são armazenados no Supabase (banco de dados e
              autenticação) e o site é hospedado na Vercel. Esses provedores
              podem processar dados fora do Brasil; a escolha de região e os
              contratos de tratamento devem ser verificados pelos responsáveis
              antes do uso em produção.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-bold text-foreground">
              7. Retenção
            </h2>
            <p className="mt-2">
              Os dados são mantidos enquanto forem necessários para a
              organização do evento e para obrigações legais aplicáveis. Após
              esse período, devem ser eliminados ou anonimizados pelos
              administradores.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-bold text-foreground">
              8. Seus direitos
            </h2>
            <p className="mt-2">
              Você pode solicitar confirmação de tratamento, acesso, correção,
              anonimização, eliminação, portabilidade e informações sobre
              compartilhamento. Envie o pedido para{" "}
              <a
                className="font-medium text-foreground underline decoration-brand-yellow decoration-2 underline-offset-4"
                href="mailto:lucaslombardicastro@gmail.com"
              >
                lucaslombardicastro@gmail.com
              </a>
              . Responderemos pelos canais disponíveis.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-bold text-foreground">
              9. Segurança
            </h2>
            <p className="mt-2">
              O acesso aos dados é restrito por sessão e por papel. A chave de
              serviço do Supabase fica apenas no servidor e nunca é enviada ao
              navegador. Senhas de companhia são armazenadas com hash bcrypt.
              Ainda assim, nenhum sistema é totalmente imune a incidentes;
              vulnerabilidades devem ser reportadas de forma responsável pelo
              canal indicado em{" "}
              <a
                className="font-medium text-foreground underline decoration-brand-yellow decoration-2 underline-offset-4"
                href="/.well-known/security.txt"
              >
                security.txt
              </a>{" "}
              ou pelo e-mail acima.
            </p>
          </section>

          <section>
            <h2 className="font-display text-xl font-bold text-foreground">
              10. Alterações
            </h2>
            <p className="mt-2">
              Esta política pode ser atualizada para refletir mudanças no
              sistema ou na legislação. A data de atualização no topo será
              revisada a cada alteração relevante.
            </p>
          </section>
        </div>
      </article>
    </PublicShell>
  );
}
