export async function up(pgm) {
  pgm.createTable('bookmarks', {
    id: { type: 'uuid', primaryKey: true, default: pgm.func('gen_random_uuid()') },
    user_id: { type: 'uuid', notNull: true, references: '"users"', onDelete: 'CASCADE' },
    job_id: { type: 'uuid', notNull: true, references: '"jobs"', onDelete: 'CASCADE' },
    created_at: { type: 'timestamptz', notNull: true, default: pgm.func('now()') },
  }, { ifNotExists: true });
  pgm.sql(`
    DO $$
    BEGIN
      IF NOT EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conname = 'bookmarks_user_job_unique'
          AND conrelid = 'bookmarks'::regclass
      ) THEN
        ALTER TABLE bookmarks
          ADD CONSTRAINT bookmarks_user_job_unique UNIQUE (user_id, job_id);
      END IF;
    END;
    $$;
  `);
}

export async function down(pgm) {
  pgm.dropTable('bookmarks', { ifExists: true });
}
