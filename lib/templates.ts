export type TemplateKey = 'nr-01' | 'nr-06' | 'nr-18' | 'nr-35';

export const templates: Record<TemplateKey, { label: string; file: string; cargaHoraria: string }> = {
  'nr-01': { label: 'NR 01 - Segurança do Trabalho', file: '/templates/nr-01.pdf', cargaHoraria: '06 horas' },
  'nr-06': { label: 'NR 06 - EPI', file: '/templates/nr-06.pdf', cargaHoraria: '04 horas' },
  'nr-18': { label: 'NR 18 - Construção Civil', file: '/templates/nr-18.pdf', cargaHoraria: '06 horas' },
  'nr-35': { label: 'NR 35 - Trabalho em Altura', file: '/templates/nr-35.pdf', cargaHoraria: '08 horas' },
};
