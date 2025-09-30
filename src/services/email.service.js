const nodemailer = require('nodemailer');
const config = require('../config');

// Create transporter
const createTransporter = () => {
  return nodemailer.createTransport({
    host: config.email.host,
    port: config.email.port,
    secure: config.email.secure,
    auth: config.email.auth,
  });
};

// Send password reset email
const sendPasswordResetEmail = async (email, resetToken, userName) => {
  const transporter = createTransporter();

  const resetUrl = `${config.app.url}/reset-password?token=${resetToken}`;

  const mailOptions = {
    from: config.email.from,
    to: email,
    subject: `Reset Password - ${config.app.name}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #333;">Reset Password</h2>
        <p>Halo ${userName},</p>
        <p>Anda telah meminta untuk mereset password akun Anda. Klik link di bawah ini untuk mereset password:</p>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${resetUrl}" 
             style="background-color: #007bff; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">
            Reset Password
          </a>
        </div>
        <p>Atau copy dan paste link berikut ke browser Anda:</p>
        <p style="word-break: break-all; color: #666;">${resetUrl}</p>
        <p><strong>Catatan:</strong> Link ini akan kedaluwarsa dalam 1 jam dan hanya bisa digunakan sekali.</p>
        <p>Jika Anda tidak meminta reset password ini, silakan abaikan email ini.</p>
        <hr style="margin: 30px 0; border: none; border-top: 1px solid #eee;">
        <p style="color: #666; font-size: 12px;">
          Email ini dikirim oleh ${config.app.name}<br>
          Jika Anda memiliki pertanyaan, silakan hubungi support.
        </p>
      </div>
    `,
    text: `
      Reset Password - ${config.app.name}
      
      Halo ${userName},
      
      Anda telah meminta untuk mereset password akun Anda. 
      Klik link berikut untuk mereset password:
      
      ${resetUrl}
      
      Catatan: Link ini akan kedaluwarsa dalam 1 jam dan hanya bisa digunakan sekali.
      
      Jika Anda tidak meminta reset password ini, silakan abaikan email ini.
      
      ---
      Email ini dikirim oleh ${config.app.name}
      Jika Anda memiliki pertanyaan, silakan hubungi support.
    `
  };

  try {
    const result = await transporter.sendMail(mailOptions);
    console.log('Password reset email sent successfully:', result.messageId);
    return { success: true, messageId: result.messageId };
  } catch (error) {
    console.error('Error sending password reset email:', error);
    throw new Error('Failed to send password reset email');
  }
};

// Send password reset confirmation email
const sendPasswordResetConfirmationEmail = async (email, userName) => {
  const transporter = createTransporter();

  const mailOptions = {
    from: config.email.from,
    to: email,
    subject: `Password Berhasil Direset - ${config.app.name}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #28a745;">Password Berhasil Direset</h2>
        <p>Halo ${userName},</p>
        <p>Password akun Anda telah berhasil direset pada ${new Date().toLocaleString('id-ID')}.</p>
        <p>Jika Anda tidak melakukan perubahan ini, silakan segera hubungi support untuk keamanan akun Anda.</p>
        <hr style="margin: 30px 0; border: none; border-top: 1px solid #eee;">
        <p style="color: #666; font-size: 12px;">
          Email ini dikirim oleh ${config.app.name}<br>
          Jika Anda memiliki pertanyaan, silakan hubungi support.
        </p>
      </div>
    `,
    text: `
      Password Berhasil Direset - ${config.app.name}
      
      Halo ${userName},
      
      Password akun Anda telah berhasil direset pada ${new Date().toLocaleString('id-ID')}.
      
      Jika Anda tidak melakukan perubahan ini, silakan segera hubungi support untuk keamanan akun Anda.
      
      ---
      Email ini dikirim oleh ${config.app.name}
      Jika Anda memiliki pertanyaan, silakan hubungi support.
    `
  };

  try {
    const result = await transporter.sendMail(mailOptions);
    console.log('Password reset confirmation email sent successfully:', result.messageId);
    return { success: true, messageId: result.messageId };
  } catch (error) {
    console.error('Error sending password reset confirmation email:', error);
    throw new Error('Failed to send password reset confirmation email');
  }
};

module.exports = {
  sendPasswordResetEmail,
  sendPasswordResetConfirmationEmail,
};
