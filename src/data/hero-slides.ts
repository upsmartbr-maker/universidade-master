export interface HeroSlide {
  id: string;
  titulo: string;
  subtitulo: string;
  imagem: string;
  alt: string;
  textoBotao: string;
  linkBotao: string;
}

export const HERO_SLIDES: HeroSlide[] = [
  {
    id: "profissionalizante-ao-mba",
    titulo: "Do Profissionalizante ao MBA, em menos tempo",
    subtitulo:
      "Formação acelerada com aproveitamento de estudos para você avançar na carreira.",
    imagem: "/banners/banner-1.webp",
    alt: "Ilustração institucional representando formação do Profissionalizante ao MBA",
    textoBotao: "Ver todos os cursos",
    linkBotao: "/#categorias",
  },
  {
    id: "aproveite-estudos",
    titulo: "Aproveite o que você já estudou",
    subtitulo:
      "Transforme disciplinas cursadas e experiência profissional em avanço acadêmico.",
    imagem: "/banners/banner-2.webp",
    alt: "Ilustração representando aceleração acadêmica e aproveitamento de estudos",
    textoBotao: "Simular meu aproveitamento",
    linkBotao: "/#inscricao",
  },
  {
    id: "servidores-carreira",
    titulo: "Servidores: avance na carreira",
    subtitulo:
      "Cursos voltados à progressão funcional e qualificação no serviço público.",
    imagem: "/banners/banner-3.webp",
    alt: "Ilustração representando progressão funcional para servidores públicos",
    textoBotao: "Cursos de progressão funcional",
    // TODO: Se cadastrar cursos diretamente em "evolucao-progressao", manter; enquanto estiver vazio, a página exibe orientação e atalhos para Aperfeiçoamento e Pós-Graduação.
    linkBotao: "/cursos/evolucao-progressao",
  },
  {
    id: "conclua-ensino-medio",
    titulo: "Conclua o Ensino Médio e siga em frente",
    subtitulo:
      "EJA e aceleração escolar para abrir caminho à faculdade ou ao curso técnico.",
    imagem: "/banners/banner-4.webp",
    alt: "Ilustração representando conclusão do Ensino Médio por EJA e aceleração",
    textoBotao: "Ver EJA e aceleração",
    linkBotao: "/cursos/ensino-medio",
  },
];
