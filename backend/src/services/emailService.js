const nodemailer = require('nodemailer');

let cachedTransporter = null;

const isSmtpConfigured = () =>
  Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);

const getTransporter = () => {
  if (cachedTransporter) return cachedTransporter;

  if (isSmtpConfigured()) {
    cachedTransporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  } else {
    // Safe dev transport when SMTP credentials aren't configured
    cachedTransporter = nodemailer.createTransport({
      jsonTransport: true,
    });
  }

  return cachedTransporter;
};

const sendEmail = async ({ to, subject, html, text, replyTo }) => {
  const from = process.env.EMAIL_FROM || '"Skill Match" <no-reply@skillmatch.in>';
  const transporter = getTransporter();

  const info = await transporter.sendMail({
    from,
    to,
    subject,
    html,
    text: text || html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(),
    ...(replyTo ? { replyTo } : {}),
  });

  if (!isSmtpConfigured()) {
    console.log(`[Email Dev Log] To: ${to} | Subject: ${subject}`);
  }

  return {
    sent: true,
    mode: isSmtpConfigured() ? 'smtp' : 'dev_log',
    messageId: info.messageId,
  };
};

const sendApplicationConfirmationEmail = ({ seekerEmail, seekerName, jobTitle, companyName }) =>
  sendEmail({
    to: seekerEmail,
    subject: `Application Received: ${jobTitle} at ${companyName}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; color: #1e293b;">
        <h2 style="color: #2563eb;">Application Confirmed</h2>
        <p>Hi ${seekerName},</p>
        <p>Your application for <strong>${jobTitle}</strong> at <strong>${companyName}</strong> has been successfully submitted on Skill Match.</p>
        <p>You can track your application status anytime from your Job Seeker Dashboard.</p>
        <p style="margin-top: 24px; color: #64748b; font-size: 13px;">— Skill Match Recruitment Platform</p>
      </div>
    `,
  });

const sendCompanyNewApplicationEmail = ({
  companyEmail,
  companyName,
  jobTitle,
  seekerName,
  matchScore,
}) =>
  sendEmail({
    to: companyEmail,
    subject: `New Applicant (${matchScore}% Match): ${seekerName} for ${jobTitle}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; color: #1e293b;">
        <h2 style="color: #2563eb;">New Job Application</h2>
        <p>Hello ${companyName},</p>
        <p><strong>${seekerName}</strong> has applied for <strong>${jobTitle}</strong> with a skill compatibility score of <strong>${matchScore}%</strong>.</p>
        <p>Log in to your Company Dashboard to review their resume, skill breakdown, and schedule an interview.</p>
        <p style="margin-top: 24px; color: #64748b; font-size: 13px;">— Skill Match Recruitment Platform</p>
      </div>
    `,
  });

const sendStatusUpdateEmail = ({
  seekerEmail,
  seekerName,
  jobTitle,
  companyName,
  status,
  note,
  interviewDetails,
}) => {
  const isInterview = status === 'Interview Scheduled' && interviewDetails;
  const interviewBlock = isInterview
    ? `
      <div style="background: #eff6ff; border-left: 4px solid #2563eb; padding: 12px 16px; margin: 16px 0;">
        <p style="margin: 0 0 6px;"><strong>Interview Details:</strong></p>
        <p style="margin: 2px 0;">Date: ${interviewDetails.date || 'TBD'}</p>
        <p style="margin: 2px 0;">Time: ${interviewDetails.time || 'TBD'}</p>
        <p style="margin: 2px 0;">Mode: ${interviewDetails.mode || 'TBD'}</p>
        <p style="margin: 2px 0;">Location / Link: ${interviewDetails.locationOrLink || 'Will be shared'}</p>
        ${interviewDetails.notes ? `<p style="margin: 6px 0 0;">Notes: ${interviewDetails.notes}</p>` : ''}
      </div>
    `
    : '';

  return sendEmail({
    to: seekerEmail,
    subject: `${isInterview ? 'Interview Invitation' : 'Application Update'}: ${jobTitle} at ${companyName}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; color: #1e293b;">
        <h2 style="color: #2563eb;">${isInterview ? 'Interview Invitation' : 'Application Status Updated'}</h2>
        <p>Hi ${seekerName},</p>
        <p>Your application for <strong>${jobTitle}</strong> at <strong>${companyName}</strong> has been updated to: <strong>${status}</strong>.</p>
        ${interviewBlock}
        ${note ? `<p><strong>Message from employer:</strong> ${note}</p>` : ''}
        <p style="margin-top: 24px; color: #64748b; font-size: 13px;">— Skill Match Recruitment Platform</p>
      </div>
    `,
  });
};

const sendVerificationOutcomeEmail = ({ companyEmail, companyName, status, remarks }) =>
  sendEmail({
    to: companyEmail,
    subject: `Company Verification ${status}: ${companyName}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; color: #1e293b;">
        <h2 style="color: ${status === 'Verified' ? '#2563eb' : '#dc2626'};">Company Verification ${status}</h2>
        <p>Hello ${companyName},</p>
        ${
          status === 'Verified'
            ? '<p>Congratulations! Your business registration documents have been verified by the Skill Match Admin team. Your company now displays a blue Verified badge across profiles and job listings.</p>'
            : '<p>Your verification request was not approved at this time. Please review the remarks below and resubmit valid registration documents.</p>'
        }
        ${remarks ? `<p><strong>Admin Remarks:</strong> ${remarks}</p>` : ''}
        <p style="margin-top: 24px; color: #64748b; font-size: 13px;">— Skill Match Verification Team</p>
      </div>
    `,
  });

const sendContactCompanyEmail = ({
  companyEmail,
  companyName,
  seekerName,
  seekerEmail,
  subject,
  message,
}) =>
  sendEmail({
    to: companyEmail,
    replyTo: seekerEmail,
    subject: `[Skill Match Inquiry] ${subject}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; color: #1e293b;">
        <h2 style="color: #2563eb;">New Candidate Message</h2>
        <p>Hello ${companyName},</p>
        <p><strong>${seekerName}</strong> (${seekerEmail}) sent you a message via Skill Match:</p>
        <div style="background: #f8fafc; border: 1px solid #e2e8f0; padding: 14px; border-radius: 8px; margin: 14px 0;">
          <p style="margin: 0; white-space: pre-line;">${message}</p>
        </div>
        <p style="color: #64748b; font-size: 13px;">Reply directly to this email to respond to ${seekerName}.</p>
      </div>
    `,
  });

module.exports = {
  isSmtpConfigured,
  sendEmail,
  sendApplicationConfirmationEmail,
  sendCompanyNewApplicationEmail,
  sendStatusUpdateEmail,
  sendVerificationOutcomeEmail,
  sendContactCompanyEmail,
};
