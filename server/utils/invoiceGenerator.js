import fs from 'node:fs/promises';
import { createWriteStream } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import PDFDocument from 'pdfkit';
import { getCloudinary } from '../config/cloudinary.js';

const currentDirectory = path.dirname(fileURLToPath(import.meta.url));
const invoiceDirectory = path.resolve(currentDirectory, '../../uploads/invoices');

async function createPdfBuffer({ invoiceNumber, clientName, helperName, amount, commission }) {
  return new Promise((resolve, reject) => {
    const document = new PDFDocument({ margin: 50 });
    const chunks = [];
    document.on('data', (chunk) => chunks.push(chunk));
    document.on('end', () => resolve(Buffer.concat(chunks)));
    document.on('error', reject);
    document.fontSize(22).text('SkillEarn Invoice');
    document.moveDown();
    document.fontSize(10).text(`Invoice number: ${invoiceNumber}`);
    document.text('GSTIN: To be configured');
    document.text(`Date: ${new Date().toISOString().slice(0, 10)}`);
    document.moveDown();
    document.fontSize(12).text(`Client: ${clientName}`);
    document.text(`Helper: ${helperName}`);
    document.moveDown();
    document.text(`Taxable service value: INR ${amount.toFixed(2)}`);
    document.text(`Platform commission: INR ${commission.toFixed(2)}`);
    document.text(`Helper payout: INR ${(amount - commission).toFixed(2)}`);
    document.end();
  });
}

export async function generateInvoice({ transactionId, clientName, helperName, amount, commission }) {
  const invoiceNumber = `SK-${Date.now()}-${transactionId.toString().slice(-6)}`;
  const fileName = `${invoiceNumber}.pdf`;
  const buffer = await createPdfBuffer({ invoiceNumber, clientName, helperName, amount, commission });

  if (process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET) {
    const cloudinary = getCloudinary();
    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream({ folder: 'skillearn/invoices', resource_type: 'raw', public_id: invoiceNumber, format: 'pdf' }, (error, uploaded) => error ? reject(error) : resolve(uploaded));
      stream.end(buffer);
    });
    return result.secure_url;
  }

  await fs.mkdir(invoiceDirectory, { recursive: true });
  const filePath = path.join(invoiceDirectory, fileName);
  await fs.writeFile(filePath, buffer);
  return `/uploads/invoices/${fileName}`;
}
