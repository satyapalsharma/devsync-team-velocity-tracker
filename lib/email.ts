import nodemailer from "nodemailer";
import { renderToStaticMarkup } from "react-dom/server";
import React from "react";
import { DigestData } from "./digest";
import { DigestEmail } from "../emails/DigestEmail";
import { logger } from "@/lib/logger";

const SMTP_HOST = process.env.SMTP_HOST;
const SMTP_PORT = process.env.SMTP_PORT ? parseInt(process.env.SMTP_PORT, 10) : undefined;
const SMTP_USER = process.env.SMTP_USER;
const SMTP_PASS = process.env.SMTP_PASS;

let transporter: nodemailer.Transporter | null = null;

function getTransporter(): nodemailer.Transporter | null {
  if (!SMTP_HOST || !SMTP_PORT || !SMTP_USER || !SMTP_PASS) {
    return null;
  }

  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: SMTP_HOST,
      port: SMTP_PORT,
      secure: SMTP_PORT === 465,
      auth: {
        user: SMTP_USER,
        pass: SMTP_PASS,
      },
    });
  }

  return transporter;
}

export async function sendDigestEmail(
  to: string,
  data: DigestData,
  subject: string
): Promise<void> {
  const mailTransporter = getTransporter();

  if (!mailTransporter) {
    logger.warn("SMTP configuration is missing. Skipping email send.", {
      to,
      subject,
      teamId: data.teamId,
    });
    return;
  }

  try {
    const html = renderToStaticMarkup(
      React.createElement(DigestEmail, {
        data: {
          teamName: data.teamName,
          weekStart: data.weekStart,
          weekEnd: data.weekEnd,
          totalCommits: data.totalCommits,
          previousTotalCommits: data.previousTotalCommits,
          activeUsers: data.activeUsers,
          topUsers: data.topUsers,
        },
      })
    );

    const info = await mailTransporter.sendMail({
      from: `DevSync <${SMTP_USER}>`,
      to,
      subject,
      html,
    });

    logger.info("Digest email sent successfully", {
      to,
      subject,
      messageId: info.messageId,
      teamId: data.teamId,
    });
  } catch (error) {
    logger.error("Failed to send digest email", error as Error, {
      to,
      subject,
      teamId: data.teamId,
    });
    throw error;
  }
}