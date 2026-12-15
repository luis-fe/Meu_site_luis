/** Catálogo das HQs. Para publicar uma nova: imagens em public/hq/<slug>/ e um item nesta lista. */
export interface PaginaHq {
  src: string;
  titulo: string;
  /** Falas e textos da página, para leitor de tela e leitura no celular. */
  texto: string[];
}

export interface Hq {
  slug: string;
  titulo: string;
  tema: string;
  resumo: string;
  capa: string;
  largura: number;
  altura: number;
  paginas: PaginaHq[];
}

export const HQS: Hq[] = [
  {
    slug: "forca-bruta",
    titulo: "João contra a força bruta",
    tema: "Segurança da informação",
    resumo: "O que é o ataque, como e onde proteger o login e o que o IP revela.",
    capa: "/hq/forca-bruta/capa.webp",
    largura: 1800,
    altura: 2545,
    paginas: [
      {
        src: "/hq/forca-bruta/pagina-1.webp",
        titulo: "João contra a força bruta",
        texto: [
          "23h47. João cuida da segurança de um site e se espanta: “600 logins errados em 10 minutos?!”",
          "O registro mostra a mesma conta, com uma falha por segundo.",
          "Na porta do login, o robô Brutus testa chave por chave: “123456? Não. senha123? Não.”",
          "Lia explica: “Isso é força bruta: um programa testa senha atrás de senha até uma funcionar.” João: “Um molho de chaves infinito!”",
          "Três variações. Dicionário: testa uma lista de palavras e senhas comuns. Password spraying: testa uma senha comum em muitas contas. Credential stuffing: testa logins vazados de outros sites.",
        ],
      },
      {
        src: "/hq/forca-bruta/pagina-2.webp",
        titulo: "O que João deve fazer?",
        texto: [
          "João: “E agora? Como eu protejo o login?” Lia: “Com camadas! Se uma falhar, a próxima segura.”",
          "1. Limite as tentativas: após alguns erros, imponha uma espera que cresce a cada nova falha.",
          "2. Exija MFA: um segundo fator barra quem só descobriu a senha.",
          "3. Cobre senhas fortes: aceite frases longas e recuse senhas comuns ou já vazadas.",
          "4. Monitore e desafie: registre falhas, dispare alertas e peça CAPTCHA em acesso suspeito.",
          "Nos bastidores: use a mensagem genérica “Usuário ou senha inválidos” e guarde senhas com Argon2 ou bcrypt, com salt.",
          "Cuidado: bloquear a conta para sempre é uma armadilha. O atacante pode errar de propósito só para trancar o dono do lado de fora.",
        ],
      },
      {
        src: "/hq/forca-bruta/pagina-3.webp",
        titulo: "Onde colocar a proteção?",
        texto: [
          "João: “Ponho a proteção no código ou no servidor?” Lia: “Nos dois! Mas comece pelo código.”",
          "No servidor, Fail2ban: lê os logs e bane, no firewall, o IP que erra demais. Limite: sofre com ataques vindos de muitos IPs.",
          "No código, rate limit: conta as tentativas na rota de login e impõe a espera. Pacotes: express-rate-limit (Node) e Flask-Limiter (Flask). Exemplo em Flask: @limiter.limit(\"5/minute\").",
          "Brutus: “Troquei de IP de novo!” Lia: “O IP muda. O alvo, não.” A conta ana chega a 5 de 5 tentativas e precisa esperar 1 minuto.",
          "Para configurar certo. Limite por conta: não conte só por IP, que o atacante troca. Contagem única: com vários servidores, guarde-a no Redis. IP real: atrás de proxy, leia o IP do visitante.",
          "Sem acesso ao firewall? É o caso do Railway. Proteja no código e, se puder, use um WAF.",
        ],
      },
      {
        src: "/hq/forca-bruta/pagina-4.webp",
        titulo: "O IP do atacante fica exposto?",
        texto: [
          "João: “Achei o IP do invasor no log! É só bloquear e pronto?” Lia: “Você achou um IP. Falta saber se é mesmo o dele.”",
          "O IP fica exposto? Sim: o servidor sempre vê um IP de origem. Sem endereço de volta, não há resposta.",
          "Mas esse IP pode não ser o do atacante. Com VPN ou proxy, o log mostra o IP do intermediário. Numa botnet, são PCs infectados, cada um com seu IP.",
          "Brutus: “Espera, código, alerta… Desisto! Vou virar chaveiro.”",
          "Para fixar. Força bruta é tentativa e erro automatizada de senhas. Para proteger o login: limite de tentativas no código e no servidor, MFA, senhas fortes e monitoramento. Um IP sempre aparece, mas pode ser de VPN, proxy ou botnet. Só bloquear o IP não basta.",
        ],
      },
    ],
  },
];
