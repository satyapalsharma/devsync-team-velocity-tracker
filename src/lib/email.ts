import { render } from '@react-email/components';
import React from 'react';
import DigestEmail from '../emails/DigestEmail';
import { DigestData } from './digest';
import { createTransport } from 'nodemailer';

const transport = createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

export async function sendDigestEmail(
  to: string,
  subject: string,
  data: DigestData
): Promise<void> {
  const html = await render(React.createElement(DigestEmail, { data }));

  await transport.sendMail({
    from: process.env.EMAIL_FROM || 'noreply@devsync.app',
    to,
    subject,
    html,
  });
}
