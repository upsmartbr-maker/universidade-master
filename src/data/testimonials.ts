export interface Testimonial {
  id: string;
  name: string;
  course: string;
  quote: string;
}

// TODO: Adicionar depoimentos reais e autorizados de alunos.
// Enquanto este array estiver vazio, a seção de depoimentos permanece oculta.
export const TESTIMONIALS: Testimonial[] = [];
