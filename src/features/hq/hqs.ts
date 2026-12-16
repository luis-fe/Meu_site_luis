/** Catálogo das HQs. Para publicar uma nova: imagens em public/hq/<slug>/ e um item nesta lista. */
export interface PaginaHq {
  src: string;
  titulo: string;
  /** Falas e textos da página, para leitor de tela e leitura no celular. */
  texto: string[];
  /** Exemplos de código da página, para copiar. */
  codigos?: { titulo: string; fonte: string }[];
}

export interface Hq {
  slug: string;
  /** Número da sessão de estudo, usado para ordenar e rotular. */
  sessao: number;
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
    sessao: 1,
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
  {
    slug: "docker-200-acessos",
    sessao: 2,
    titulo: "João e os 200 acessos",
    tema: "Uso do Docker",
    resumo: "O Site_123 recebe 200 pessoas: como fica com 1 container e com 10?",
    capa: "/hq/docker-200-acessos/capa.webp",
    largura: 1800,
    altura: 2545,
    paginas: [
      {
        src: "/hq/docker-200-acessos/pagina-1.webp",
        titulo: "João e os 200 acessos",
        texto: [
          "João: “200 pessoas vão usar o Site_123 ao mesmo tempo!” Lia: “Ele roda em Docker? Vamos testar!”",
          "Imagem, o molde: o pacote pronto, montado a partir do Dockerfile, com código e dependências.",
          "Container, o site rodando: a imagem em execução, isolada. Do mesmo molde saem 1, 10 ou mais.",
          "João: “Quantos containers eu ligo: 1 ou 10?”",
          "Três ideias. Não é máquina virtual: containers dividem o kernel do servidor, por isso são leves. Servidor: é a máquina, que empresta CPU e memória a todos os containers. Réplica: outro container igual, criado da mesma imagem.",
          "Nesta história, o servidor é um só. Muda o número de containers ligados nele.",
        ],
      },
      {
        src: "/hq/docker-200-acessos/pagina-2.webp",
        titulo: "Com 1 container",
        texto: [
          "As 200 pessoas vão para um único container, que reclama: “Todo mundo comigo? Vou suar!”",
          "Pode formar fila: no limite de CPU ou memória, os pedidos esperam e o site fica lento.",
          "Se cair, acabou: é um ponto único de falha. Sem ele, o Site_123 sai do ar.",
          "Atualizar dá pausa: entre parar a versão antiga e subir a nova, o site pode piscar.",
          "Mas é simples: barato e fácil de cuidar. Para um site leve, pode ser suficiente.",
          "Na prática: docker run -d -p 80:3000 site_123. A porta 80 do servidor leva à porta 3000 do container.",
          "Cuidado com o número: 200 pessoas conectadas não são 200 pedidos no mesmo segundo. O que pesa é quantos pedidos chegam por segundo e quanto cada um custa.",
        ],
      },
      {
        src: "/hq/docker-200-acessos/pagina-3.webp",
        titulo: "Com 10 containers",
        texto: [
          "Um balanceador reparte os acessos: 200 pessoas ÷ 10 containers = cerca de 20 em cada.",
          "Um caiu? O site segue: os outros 9 assumem, com cerca de 22 pessoas cada um.",
          "Atualização sem parar: troque um container por vez.",
          "João: “Então fica 10 vezes mais rápido!” Lia: “Só se houver CPU, memória e banco para todos.”",
          "Na prática: docker compose up -d --scale web=10. O balanceador (Nginx ou Traefik) fica com a porta 80. O serviço web não pode ter porta fixa no servidor nem container_name, senão as cópias brigam.",
        ],
      },
      {
        src: "/hq/docker-200-acessos/pagina-4.webp",
        titulo: "10 é sempre melhor?",
        texto: [
          "Mesma máquina: dez containers no mesmo servidor dividem a mesma CPU e memória.",
          "Sessão de login: guarde no Redis ou no banco. Senão, mudar de container desloga a pessoa.",
          "Arquivos enviados: use um volume ou storage comum. Dentro do container, somem com ele.",
          "Banco de dados: 10 × 20 conexões = 200. O PostgreSQL costuma vir limitado a 100.",
          "Com 1 container: 200 pessoas nele, site fora do ar se cair, atualização com possível pausa, sistema simples.",
          "Com 10 containers: cerca de 20 pessoas em cada, 9 seguem se um cair, atualização um por vez, exige balanceador.",
          "Lia: “Comece com 2 ou 3, faça um teste de carga e aumente se precisar.”",
          "Para fixar. Container é a imagem do site em execução, isolada e leve. Com 1, é simples e barato, mas tudo depende dele. Com 10, um balanceador reparte os acessos e o site aguenta a queda de um. 10 nem sempre é melhor: depende da máquina, do banco e da carga real.",
        ],
      },
    ],
  },
  {
    slug: "solid-typescript",
    sessao: 3,
    titulo: "João, Maria e o SOLID",
    tema: "SOLID com TypeScript",
    resumo: "Os cinco princípios em diálogos curtos, com código de antes e depois.",
    capa: "/hq/solid-typescript/capa.webp",
    largura: 1800,
    altura: 2545,
    paginas: [
      {
        src: "/hq/solid-typescript/pagina-1.webp",
        titulo: "João, Maria e o SOLID",
        texto: [
          "João: “Mudei o desconto e o e-mail parou de funcionar!” Maria: “Tudo amarrado! Vamos de SOLID!”",
          "Código amarrado: você mexe em um ponto e quebra outro que nem conhecia. Código SOLID: cada peça tem um papel claro e dá para trocar sem medo.",
          "S, Responsabilidade única (Single Responsibility): uma classe, um motivo para mudar.",
          "O, Aberto e fechado (Open/Closed): cresce com código novo, sem remendar o antigo.",
          "L, Substituição de Liskov (Liskov Substitution): a classe filha funciona no lugar da mãe.",
          "I, Segregação de interfaces (Interface Segregation): interfaces pequenas, só com o que se usa.",
          "D, Inversão de dependência (Dependency Inversion): depender do contrato, não da peça concreta.",
          "Para que serve? Deixar o código orientado a objetos mais fácil de mudar, testar e entender.",
        ],
      },
      {
        src: "/hq/solid-typescript/pagina-2.webp",
        titulo: "S: Responsabilidade única",
        texto: [
          "João: “Mexi no e-mail e quebrei o cálculo do pedido!” Maria: “A mesma classe faz três trabalhos. Separe!”",
          "Cada classe deve ter um só motivo para mudar. Cálculo, banco e e-mail mudam por razões diferentes. Então, cada um na sua classe.",
        ],
        codigos: [
          { titulo: "Antes", fonte: `class Pedido {
  calcularTotal() { /* ... */ }
  salvarNoBanco() { /* ... */ }
  enviarEmail()   { /* ... */ }
}` },
          { titulo: "Depois", fonte: `class Pedido {
  calcularTotal() { /* ... */ }
}

class PedidoRepositorio {
  salvar(pedido: Pedido) { /* ... */ }
}

class Notificador {
  enviarEmail(pedido: Pedido) { /* ... */ }
}` },
        ],
      },
      {
        src: "/hq/solid-typescript/pagina-3.webp",
        titulo: "O: Aberto e fechado",
        texto: [
          "João: “Toda promoção nova me faz mexer nesse if!” Maria: “Deixe a função pronta e só encaixe descontos.”",
          "Aberto para extensão, fechado para modificação. Chegou a Black Friday? Crie DescontoBlackFriday. A função aplicar() não muda.",
        ],
        codigos: [
          { titulo: "Antes", fonte: `function desconto(tipo: string, total: number) {
  if (tipo === "vip") return total * 0.2;
  if (tipo === "natal") return total * 0.1;
  // cada promoção nova mexe aqui
  return 0;
}` },
          { titulo: "Depois", fonte: `interface Desconto {
  calcular(total: number): number;
}

class DescontoVip implements Desconto {
  calcular(total: number) { return total * 0.2; }
}

class DescontoNatal implements Desconto {
  calcular(total: number) { return total * 0.1; }
}

function aplicar(d: Desconto, total: number) {
  return total - d.calcular(total);
}` },
        ],
      },
      {
        src: "/hq/solid-typescript/pagina-4.webp",
        titulo: "L: Substituição de Liskov",
        texto: [
          "João: “Ebook é um Produto. Por que o frete deu erro?” Maria: “Porque ele não cumpre o que o Produto promete.”",
          "A classe filha deve funcionar em qualquer lugar que aceite a mãe. Sinal de alerta: a filha lança erro em um método que herdou.",
        ],
        codigos: [
          { titulo: "Antes", fonte: `class Produto {
  calcularFrete(): number { return 20; }
}

class Ebook extends Produto {
  calcularFrete(): number {
    throw new Error("Ebook não tem frete");
  }
}` },
          { titulo: "Depois", fonte: `class Produto {
  preco = 50;
}

class ProdutoFisico extends Produto {
  calcularFrete() { return 20; }
}

class Ebook extends Produto {
  baixar() { /* ... */ }
}

function somar(itens: Produto[]) {
  return itens.reduce((s, p) => s + p.preco, 0);
}` },
        ],
      },
      {
        src: "/hq/solid-typescript/pagina-5.webp",
        titulo: "I: Segregação de interfaces",
        texto: [
          "João: “Por que o Cliente tem que cadastrar produto?” Maria: “Não tem! Divida a interface em partes menores.”",
          "Ninguém deve ser obrigado a depender de métodos que não usa. Em TypeScript, uma classe pode implementar várias interfaces pequenas.",
        ],
        codigos: [
          { titulo: "Antes", fonte: `interface Usuario {
  comprar(): void;
  cadastrarProduto(): void;
}

class Cliente implements Usuario {
  comprar() { /* ... */ }
  cadastrarProduto() {
    throw new Error("Cliente não cadastra");
  }
}` },
          { titulo: "Depois", fonte: `interface Comprador {
  comprar(): void;
}
interface Vendedor {
  cadastrarProduto(): void;
}

class Cliente implements Comprador {
  comprar() { /* ... */ }
}

class Lojista implements Comprador, Vendedor {
  comprar() { /* ... */ }
  cadastrarProduto() { /* ... */ }
}` },
        ],
      },
      {
        src: "/hq/solid-typescript/pagina-6.webp",
        titulo: "D: Inversão de dependência",
        texto: [
          "João: “Para testar, preciso ligar o banco inteiro!” Maria: “Dependa do contrato. O banco entra por fora.”",
          "Dependa de abstrações, não de implementações concretas. Entregar o repositório pelo construtor se chama injeção de dependência.",
        ],
        codigos: [
          { titulo: "Antes", fonte: `class PedidoServico {
  private repo = new PostgresRepositorio();

  finalizar(pedido: Pedido) {
    this.repo.salvar(pedido);
  }
}` },
          { titulo: "Depois", fonte: `interface Repositorio {
  salvar(pedido: Pedido): void;
}

class PedidoServico {
  private repo: Repositorio;

  constructor(repo: Repositorio) {
    this.repo = repo;
  }

  finalizar(pedido: Pedido) {
    this.repo.salvar(pedido);
  }
}

new PedidoServico(new PostgresRepositorio());
new PedidoServico(new RepositorioFalso()); // teste` },
        ],
      },
      {
        src: "/hq/solid-typescript/pagina-7.webp",
        titulo: "Resumo para fixar",
        texto: [
          "S: uma classe faz de tudo. Separe por motivo de mudança.",
          "O: um if cresce a cada novidade. Crie uma classe nova por regra.",
          "L: a filha lança erro no que herdou. Na mãe, só o comum a todas.",
          "I: métodos vazios ou que dão erro. Quebre a interface em menores.",
          "D: new Banco() dentro da regra. Receba o contrato de fora.",
          "João: “Então vou usar SOLID em tudo!” Maria: “Com calma! Use onde o código muda muito. Um script pequeno pode ser simples.”",
          "Desafio, qual letra foi quebrada? 1. A classe Relatorio calcula, imprime e envia por e-mail. 2. Para aceitar Pix, você edita um if enorme já pronto. 3. Pinguim herda voar() de Ave e lança um erro. 4. A classe Login cria new MySQL() dentro dela.",
          "Respostas: 1 é S, 2 é O, 3 é L e 4 é D.",
        ],
      },
    ],
  },
];
