import html2pdf from 'html2pdf.js';

export const downloadPdf = async (elementId, fileName = 'resume.pdf') => {
  const element = document.getElementById(elementId);

  if (!element) {
    throw new Error('Resume preview element not found');
  }

  const options = {
    margin: [10, 10, 10, 10],
    filename: fileName,
    image: { type: 'jpeg', quality: 0.98 },
    html2canvas: { scale: 2, useCORS: true },
    jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
  };

  return html2pdf().set(options).from(element).save();
};
