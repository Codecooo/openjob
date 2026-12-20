export async function up(pgm) {
  pgm.sql('SELECT 1;');
}

export async function down(pgm) {
  pgm.sql('SELECT 1;');
}
