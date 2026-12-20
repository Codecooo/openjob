import pool from '../db/pool.js';

class Listener {
  constructor(mailSender) {
    this._mailSender = mailSender;
    this.listen = this.listen.bind(this);
  }

  async listen(message) {
    const { application_id } = JSON.parse(
      message.content.toString()
    );

    if (!application_id) {
      throw new Error('application_id is required');
    }

    const { rows } = await pool.query(
      `SELECT
          owner.email AS owner_email,
          applicant.email AS applicant_email,
          applicant.name AS applicant_name,
          application.created_at AS application_date,
          job.title AS job_title
       FROM applications AS application
       JOIN jobs AS job
         ON job.id = application.job_id
       JOIN users AS owner
         ON owner.id = job.owner_user_id
       JOIN users AS applicant
         ON applicant.id = application.user_id
       WHERE application.id = $1`,
      [application_id]
    );

    if (!rows[0]) {
      throw new Error('Application not found');
    }

    const application = rows[0];

    const applicationDate = new Date(
      application.application_date
    ).toLocaleString('id-ID', {
      timeZone: 'Asia/Jakarta',
    });

    return this._mailSender.sendEmail(
      application.owner_email,
      application.applicant_email,
      application.applicant_name,
      applicationDate
    );
  }
}

export default Listener;