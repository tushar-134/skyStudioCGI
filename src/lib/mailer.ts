import nodemailer from 'nodemailer';
import type { ContactFormData } from './validation';

export function escapeHtml(value: string): string {
  return value.replace(
    /[&<>"']/g,
    (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]!,
  );
}

export async function sendEnquiry(
  data: ContactFormData,
  env: NodeJS.ProcessEnv = process.env,
): Promise<void> {
  const host = env.SMTP_HOST,
    user = env.SMTP_USER,
    pass = env.SMTP_PASS;
  const from = env.MAIL_FROM,
    to = env.CONTACT_TO;
  const port = Number(env.SMTP_PORT || 465);
  const secure = env.SMTP_SECURE === 'true';
  if (
    !host ||
    !user ||
    !pass ||
    !from ||
    !to ||
    !Number.isInteger(port) ||
    port < 1 ||
    port > 65535
  )
    throw new Error('Contact email is not configured. Please try again later.');
  if (![465, 587].includes(port) || (port === 465 && !secure) || (port === 587 && secure))
    throw new Error('SMTP security settings are invalid. Please try again later.');
  const transport = nodemailer.createTransport({
    host,
    port,
    secure,
    ...(port === 587 ? { requireTLS: true } : {}),
    auth: { user, pass },
  });
  const text = [
    `Name: ${data.name}`,
    `Email: ${data.email}`,
    `Company: ${data.company || 'Not provided'}`,
    `Project type: ${data.projectType}`,
    `Timing: ${data.timing || 'Not provided'}`,
    `Budget range: ${data.budgetRange || 'Not provided'}`,
    '',
    'Project brief:',
    data.projectBrief,
  ].join('\n');
  const html = `<h2>Project enquiry</h2><p><strong>Name:</strong> ${escapeHtml(data.name)}</p><p><strong>Email:</strong> ${escapeHtml(data.email)}</p><p><strong>Company:</strong> ${escapeHtml(data.company || 'Not provided')}</p><p><strong>Project type:</strong> ${escapeHtml(data.projectType)}</p><p><strong>Timing:</strong> ${escapeHtml(data.timing || 'Not provided')}</p><p><strong>Budget range:</strong> ${escapeHtml(data.budgetRange || 'Not provided')}</p><p><strong>Project brief:</strong></p><p>${escapeHtml(data.projectBrief).replace(/\n/g, '<br>')}</p>`;
  await transport.sendMail({
    from,
    to,
    replyTo: data.email,
    subject: 'Website project enquiry — Sky Studio CGI',
    text,
    html,
  });
}
