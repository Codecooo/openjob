import nodemailer from 'nodemailer';

class MailSender {
  constructor() {
    this._transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: process.env.SMTP_PORT,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASSWORD,
      },
    });
  }

  sendEmail(targetEmail, applicantEmail, applicantName, applicantDate) {
    const message = {
      from: 'OpenJobs',
      to: targetEmail,
      subject: 'Lamaran Pekerjaan Posisi Baru',
      text: `Permisi, Yth Bpk/Ibu HRD, saya ${applicantName} dengan email ${applicantEmail} tertarik mendaftar pada posisi
      yang ditawarkan pada ${applicantDate}`,
    };

    return this._transporter.sendMail(message);
  }
}

export default MailSender;