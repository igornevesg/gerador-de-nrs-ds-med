# Gerador de Certificados NR - DS Med

Sistema em Next.js para gerar certificados de treinamentos ocupacionais a partir de templates PDF.

## Templates incluídos

- NR 01
- NR 06
- NR 18
- NR 35

## Campos preenchidos

- Nome
- CPF
- Data do treinamento

A data é impressa duas vezes no documento: no corpo do certificado e no campo "Montes Claros, ...".

## Como rodar localmente

```bash
npm install
npm run dev
```

Acesse: http://localhost:3000

## Como publicar na Vercel

1. Crie um novo repositório no GitHub.
2. Envie estes arquivos para o repositório.
3. Importe o repositório na Vercel.
4. Framework: Next.js.
5. Build command: `npm run build`.
6. Output: padrão da Vercel.

## Como adicionar uma nova NR

1. Salve o novo PDF em `public/templates`, por exemplo: `nr-12.pdf`.
2. Abra `lib/templates.ts`.
3. Adicione o novo item no objeto `templates`.

Os templates atuais compartilham a mesma disposição de campos. Caso um novo PDF tenha campos em posições diferentes, ajuste as coordenadas no arquivo `app/page.tsx`.

## Futuras melhorias planejadas

- Upload de PDFs/planilhas para extração automática de Nome, CPF e Data.
- Geração em lote de certificados.
- Histórico de emissões.
- Campos extras por NR, se necessário.
