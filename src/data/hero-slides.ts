export interface HeroSlide {
  id: string;
  titulo: string;
  tituloPrefixo: string;
  tituloDestaque: string;
  subtitulo: string;
  imagem: string;
  alt: string;
  textoBotao: string;
  linkBotao: string;
}

export const HERO_SLIDES: HeroSlide[] = [
  {
    id: "profissionalizante-ao-mba",
    titulo: "Do Profissionalizante ao MBA, em menos tempo.",
    tituloPrefixo: "Do Profissionalizante ao MBA,",
    tituloDestaque: "em menos tempo.",
    subtitulo:
      "Formação acadêmica com aproveitamento de estudos para você avançar na carreira.",
    imagem: "/banners/banner-1.webp",
    alt: "Mesa clássica de biblioteca universitária com livros abertos e luminária dourada",
    textoBotao: "Conheça Nossas Formações",
    linkBotao: "/#categorias",
  },
  {
    id: "aproveite-estudos",
    titulo: "Aproveite o que você já estudou.",
    tituloPrefixo: "Aproveite o que você",
    tituloDestaque: "já estudou.",
    subtitulo:
      "Transforme disciplinas cursadas e experiência profissional em avanço acadêmico.",
    imagem: "/banners/banner-2.webp",
    alt: "Profissional estudando com notebook e livros em biblioteca moderna",
    textoBotao: "Simular Meu Aproveitamento",
    linkBotao: "/#inscricao",
  },
  {
    id: "servidores-carreira",
    titulo: "Servidores: avance na carreira.",
    tituloPrefixo: "Servidores: avance",
    tituloDestaque: "na carreira.",
    subtitulo:
      "Cursos voltados à progressão funcional e qualificação no serviço público.",
    imagem: "/banners/banner-3.webp",
    alt: "Profissionais adultos sorrindo em átrio universitário moderno",
    textoBotao: "Progressão Funcional",
    // TODO: Cadastrar cursos diretamente em "evolucao-progressao" no catálogo ou ajustar destino deste slide.
    linkBotao: "/cursos/evolucao-progressao",
  },
  {
    id: "conclua-ensino-medio",
    titulo: "Conclua o Ensino Médio e siga em frente.",
    tituloPrefixo: "Conclua o Ensino Médio",
    tituloDestaque: "e siga em frente.",
    subtitulo:
      "EJA e aceleração escolar para abrir caminho à faculdade ou ao curso técnico.",
    imagem: "/banners/banner-4.webp",
    alt: "Notebook e livros acadêmicos empilhados sobre mesa de madeira",
    textoBotao: "Ver EJA e Aceleração",
    linkBotao: "/cursos/ensino-medio",
  },
];
