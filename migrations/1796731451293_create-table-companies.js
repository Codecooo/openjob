export async function up(pgm) {
  pgm.createTable('companies', {
    id: { type: 'uuid', primaryKey: true, default: pgm.func('gen_random_uuid()') },
    name: { type: 'varchar(160)', notNull: true },
    location: { type: 'varchar(160)', notNull: true },
    description: { type: 'text' },
    created_at: { type: 'timestamptz', notNull: true, default: pgm.func('now()') },
    updated_at: { type: 'timestamptz', notNull: true, default: pgm.func('now()') },
  }, { ifNotExists: true });
}

export async function down(pgm) {
  pgm.dropTable('companies', { ifExists: true });
}
