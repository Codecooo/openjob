export async function up(pgm) {
  pgm.createTable('documents', {
    id: { type: 'uuid', primaryKey: true },
    user_id: { type: 'uuid', notNull: true, references: '"users"', onDelete: 'CASCADE' },
    filename: { type: 'text', notNull: true },
    file_location: { type: 'text', notNull: true },
    created_at: { type: 'timestamptz', notNull: true, default: pgm.func('now()') },
  }, { ifNotExists: true });
}

export async function down(pgm) {
  pgm.dropTable('documents', { ifExists: true });
}
