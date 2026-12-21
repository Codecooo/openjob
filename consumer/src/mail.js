import nodemailer from 'nodemailer';

class MailSender {
  constructor() {
    this._transporter = nodemailer.createTransport({
      host: process.env.MAIL_HOST,
      port: Number(process.env.MAIL_PORT),
      secure: Number(process.env.MAIL_PORT) === 465,
      auth: {
        user: process.env.MAIL_USER,
        pass: process.env.MAIL_PASSWORD,
      },
    });
  }

  sendEmail(ownerEmail, applicantEmail, applicantName, applicantDate) {
    const message = {
      from: {
        name: 'OpenJob',
        address: process.env.MAIL_USER,
      },
      to: ownerEmail,
      subject: 'Lamaran Pekerjaan Baru - OpenJob',
      text: `
Halo,

Seseorang telah mengajukan lamaran pada lowongan pekerjaan Anda.

Informasi Pelamar:
Nama: ${applicantName}
Email: ${applicantEmail}
Tanggal Lamaran: ${applicantDate}

Silakan periksa dashboard OpenJob Anda untuk informasi lebih lanjut.

Terima kasih,
OpenJob
      `,
    };

    return this._transporter.sendMail(message);
  }
}

export default MailSender;