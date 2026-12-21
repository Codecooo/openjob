export async function up(pgm) {
  pgm.createTable('applications', {
    id: { type: 'uuid', primaryKey: true, default: pgm.func('gen_random_uuid()') },
    user_id: { type: 'uuid', notNull: true, references: '"users"', onDelete: 'CASCADE' },
    job_id: { type: 'uuid', notNull: true, references: '"jobs"', onDelete: 'CASCADE' },
    status: { type: 'varchar(30)', notNull: true, default: 'pending' },
    created_at: { type: 'timestamptz', notNull: true, default: pgm.func('now()') },
    updated_at: { type: 'timestamptz', notNull: true, default: pgm.func('now()') },
  }, { ifNotExists: true });
  pgm.sql(`
    DO $$
    BEGIN
      IF NOT EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conname = 'applications_user_job_unique'
          AND conrelid = 'applications'::regclass
      ) THEN
        ALTER TABLE applications
          ADD CONSTRAINT applications_user_job_unique UNIQUE (user_id, job_id);
      END IF;
    END;
    $$;
  `);
}

export async function down(pgm) {
  pgm.dropTable('applications', { ifExists: true });
}
