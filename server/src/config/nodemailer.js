import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: parseInt(process.env.EMAIL_PORT || '587'),
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

export const sendEmail = async ({ to, subject, html, text }) => {
  try {
    const info = await transporter.sendMail({
      from: process.env.EMAIL_FROM,
      to,
      subject,
      html,
      text,
    });
    console.log('Email sent:', info.messageId);
    return info;
  } catch (error) {
    console.error('Email error:', error);
    throw error;
  }
};

// Email templates
export const welcomeEmail = (name) => ({
  subject: 'Welcome to CampusConnect!',
  html: `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 40px; text-align: center;">
        <h1 style="color: white; margin: 0;">CampusConnect</h1>
        <p style="color: rgba(255,255,255,0.8);">Your Career Journey Starts Here</p>
      </div>
      <div style="padding: 40px; background: #f9fafb;">
        <h2>Welcome, ${name}!</h2>
        <p>Your account has been successfully created. You can now log in and explore placement opportunities.</p>
        <a href="${process.env.CLIENT_URL}/login" 
           style="display: inline-block; background: #667eea; color: white; padding: 12px 30px; border-radius: 6px; text-decoration: none; margin-top: 20px;">
          Login to CampusConnect
        </a>
      </div>
    </div>
  `,
});

export const applicationStatusEmail = (studentName, jobTitle, company, status) => ({
  subject: `Application Update: ${jobTitle} at ${company}`,
  html: `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 40px; text-align: center;">
        <h1 style="color: white; margin: 0;">CampusConnect</h1>
      </div>
      <div style="padding: 40px;">
        <h2>Application Status Update</h2>
        <p>Dear ${studentName},</p>
        <p>Your application for <strong>${jobTitle}</strong> at <strong>${company}</strong> has been updated.</p>
        <div style="background: #f0f9ff; border-left: 4px solid #667eea; padding: 15px; margin: 20px 0;">
          <strong>New Status: ${status.toUpperCase()}</strong>
        </div>
        <a href="${process.env.CLIENT_URL}/applications" 
           style="display: inline-block; background: #667eea; color: white; padding: 12px 30px; border-radius: 6px; text-decoration: none;">
          View Application
        </a>
      </div>
    </div>
  `,
});

export const announcementEmail = (studentName, title, content) => ({
  subject: `Announcement: ${title}`,
  html: `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 40px; text-align: center;">
        <h1 style="color: white; margin: 0;">CampusConnect</h1>
      </div>
      <div style="padding: 40px;">
        <h2>${title}</h2>
        <p>Dear ${studentName},</p>
        <div style="background: #f9fafb; padding: 20px; border-radius: 8px; margin: 20px 0;">
          ${content}
        </div>
      </div>
    </div>
  `,
});
