class DatabaseError extends Error {
  constructor(operation, cause) {
    super(`Falha ao ${operation} produto no Supabase.`);
    this.name = "DatabaseError";
    this.cause = cause;
    this.status = 500;
  }
}

module.exports = DatabaseError;
