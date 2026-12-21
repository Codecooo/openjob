export async function up(pgm) {
  pgm.createTable('jobs', {
    id: { type: 'uuid', primaryKey: true, default: pgm.func('gen_random_uuid()') },
    company_id: {
      type: 'uuid',
      notNull: true,
      references: '"companies"',
      onDelete: 'CASCADE',
    },
    category_id: {
      type: 'uuid',
      notNull: true,
      references: '"categories"',
      onDelete: 'CASCADE',
    },
    owner_user_id: {
      type: 'uuid',
      notNull: true,
      references: '"users"',
      onDelete: 'CASCADE',
    },
    title: { type: 'varchar(180)', notNull: true },
    description: { type: 'text', notNull: true },
    job_type: { type: 'varchar(40)', notNull: true },
    experience_level: { type: 'varchar(40)', notNull: true },
    location_type: { type: 'varchar(40)', notNull: true },
    location_city: { type: 'varchar(120)' },
    salary_min: { type: 'numeric(14, 2)' },
    salary_max: { type: 'numeric(14, 2)' },
    is_salary_visible: { type: 'boolean', notNull: true, default: true },
    status: { type: 'varchar(30)', notNull: true, default: 'open' },
    created_at: { type: 'timestamptz', notNull: true, default: pgm.func('now()') },
    updated_at: { type: 'timestamptz', notNull: true, default: pgm.func('now()') },
  }, { ifNotExists: true });
}

export async function down(pgm) {
  pgm.dropTable('jobs', { ifExists: true });
}
