'use client';

import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { useState } from 'react';
import { templates, TemplateKey } from '@/lib/templates';

function formatDateForFile(date: string) {
  if (!date) return '';
  const [y, m, d] = date.split('-');
  return `${d}-${m}-${y}`;
}

function formatDateBR(date: string) {
  if (!date) return '';
  const [y, m, d] = date.split('-');
  return `${d}/${m}/${y}`;
}

function onlyNumbers(value: string) {
  return value.replace(/\D/g, '');
}

function formatCPF(value: string) {
  const digits = onlyNumbers(value).slice(0, 11);

  if (digits.length <= 3) return digits;
  if (digits.length <= 6) return `${digits.slice(0, 3)}.${digits.slice(3)}`;
  if (digits.length <= 9) return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6)}`;

  return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6, 9)}-${digits.slice(9, 11)}`;
}


function formatName(name: string) {
  return name
    .toLowerCase()
    .split(' ')
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

function safeFileName(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .toLowerCase();
}

export default function Home() {
  const [selectedTemplates, setSelectedTemplates] = useState<TemplateKey[]>(['nr-01']);
  const [nome, setNome] = useState('');
  const [cpf, setCpf] = useState('');
  const hoje = new Date().toISOString().split('T')[0];

const [data, setData] = useState(hoje);
  const [error, setError] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  function toggleTemplate(templateKey: TemplateKey) {
    setSelectedTemplates((current) => {
      if (current.includes(templateKey)) {
        return current.filter((item) => item !== templateKey);
      }

      return [...current, templateKey];
    });
  }

  async function generateSinglePDF(templateKey: TemplateKey) {
    const selected = templates[templateKey];
    const existingPdfBytes = await fetch(selected.file).then((res) => res.arrayBuffer());
    const pdfDoc = await PDFDocument.load(existingPdfBytes);
    const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const bold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
    const page = pdfDoc.getPages()[0];

    const textColor = rgb(0, 0, 0);
    const formattedName = formatName(nome.trim());
    const cpfText = formatCPF(cpf);
    const dataText = formatDateBR(data);

    // Coordenadas em pontos PDF. Os templates enviados usam a mesma disposição.
    page.drawText(formattedName, { x: 235, y: 365, size: 12, font: bold, color: textColor, maxWidth: 300 });
    page.drawText(formattedName, { x: 608, y: 141, size: 12, font: bold, color: textColor, maxWidth: 300 });
    page.drawText(cpfText, { x: 508, y: 365, size: 12, font: bold, color: textColor, maxWidth: 130 });
    page.drawText(cpfText, { x: 628, y: 127, size: 12, font: bold, color: textColor, maxWidth: 130 });
    page.drawText(dataText, { x: 663, y: 329, size: 12, font, color: textColor, maxWidth: 90 });
    page.drawText(dataText, { x: 160, y: 275, size: 12, font, color: textColor, maxWidth: 90 });

    const pdfBytes = await pdfDoc.save();
    const blob = new Blob([pdfBytes.buffer as ArrayBuffer], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `certificado-${templateKey}-${safeFileName(formattedName)}-${formatDateForFile(data)}.pdf`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  async function gerarPDFs() {
    setError('');

    if (!nome.trim() || !cpf.trim() || !data) {
      setError('Preencha Nome, CPF e Data para gerar o certificado.');
      return;
    }

    if (onlyNumbers(cpf).length !== 11) {
      setError('Digite um CPF válido com 11 números.');
      return;
    }

    if (selectedTemplates.length === 0) {
      setError('Selecione pelo menos uma NR.');
      return;
    }

    setIsGenerating(true);
    const sleep = (ms: number) =>

  new Promise(resolve => setTimeout(resolve, ms));

    try {
      for (const templateKey of selectedTemplates) {
        await generateSinglePDF(templateKey);

          // Aguarda 500 ms antes do próximo download
  await sleep(500);
      }
    } catch (err) {
      console.error(err);
      setError('Não foi possível gerar os certificados. Verifique os PDFs dos templates e tente novamente.');
    } finally {
      setIsGenerating(false);
    }
  }

  function limpar() {
    setNome('');
    setCpf('');
    setData('');
    setSelectedTemplates(['nr-01']);
    setError('');
  }

  return (
    <main className="page">
      <section className="card">
        <h1>Gerador de Certificados NR - DS Med</h1>
        <p className="subtitle">Preencha os dados, marque uma ou mais NRs e gere os certificados em PDF.</p>

        <div className="grid">
          <div>
            <label>Data do treinamento</label>
            <input type="date" value={data} onChange={(e) => setData(e.target.value)} />
          </div>
          <div>
            <label>Nome</label>
            <input placeholder="Nome completo" value={nome} onChange={(e) => setNome(e.target.value)} />
          </div>
          <div>
            <label>CPF</label>
            <input
              inputMode="numeric"
              maxLength={14}
              placeholder="000.000.000-00"
              value={cpf}
              onChange={(e) => setCpf(formatCPF(e.target.value))}
            />
          </div>
        </div>

        <div className="nr-section">
          <label>Selecione as NRs</label>
          <div className="checkbox-grid">
            {Object.entries(templates).map(([key, value]) => {
              const templateKey = key as TemplateKey;
              return (
                <label className="checkbox-card" key={key}>
                  <input
                    type="checkbox"
                    checked={selectedTemplates.includes(templateKey)}
                    onChange={() => toggleTemplate(templateKey)}
                  />
                  <span>
                    <strong>{value.label}</strong>
                    <small>{value.cargaHoraria}</small>
                  </span>
                </label>
              );
            })}
          </div>
        </div>

        {error && <div className="error">{error}</div>}

        <div className="actions">
          <button className="primary" onClick={gerarPDFs} disabled={isGenerating}>
            {isGenerating ? 'Gerando...' : 'Gerar certificado(s)'}
          </button>
          <button className="secondary" onClick={limpar}>Limpar campos</button>
        </div>

        <div className="preview">
          <strong>NRs selecionadas:</strong>{' '}
          {selectedTemplates.length > 0
            ? selectedTemplates.map((item) => templates[item].label).join(', ')
            : 'Nenhuma'}
        </div>

        <p className="hint">Para adicionar novas NRs futuramente, coloque o PDF em public/templates e cadastre o novo modelo no arquivo lib/templates.ts.</p>
      </section>
    </main>
  );
}
