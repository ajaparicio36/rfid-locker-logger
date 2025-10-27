pub mod models;

use diesel::prelude::*;
use diesel::r2d2::{self, ConnectionManager};
use std::env;

pub type DbPool = r2d2::Pool<ConnectionManager<SqliteConnection>>;
pub type DbConnection = r2d2::PooledConnection<ConnectionManager<SqliteConnection>>;

pub fn establish_connection_pool() -> DbPool {
    dotenv::dotenv().ok();
    
    let database_url = env::var("DATABASE_URL")
        .unwrap_or_else(|_| "sqlite://rfid_logger.db".to_string());
    
    let manager = ConnectionManager::<SqliteConnection>::new(database_url);
    
    r2d2::Pool::builder()
        .max_size(5) // Limit concurrent connections for SQLite
        .connection_timeout(std::time::Duration::from_secs(5))
        .build(manager)
        .expect("Failed to create pool.")
}

pub fn run_migrations(conn: &mut SqliteConnection) {
    use diesel_migrations::{embed_migrations, EmbeddedMigrations, MigrationHarness};
    
    pub const MIGRATIONS: EmbeddedMigrations = embed_migrations!("migrations");
    
    conn.run_pending_migrations(MIGRATIONS)
        .expect("Failed to run migrations");
}
