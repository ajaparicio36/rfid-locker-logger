pub mod schema;
pub mod db;
pub mod utils;
pub mod services;
pub mod commands;

use db::{establish_connection_pool, run_migrations};

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    // Load environment variables
    dotenv::dotenv().ok();

    // Establish database connection pool
    let pool = establish_connection_pool();

    // Run migrations on startup
    {
        let mut conn = pool.get().expect("Failed to get database connection");
        run_migrations(&mut conn);
    }

    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .manage(pool)
        .invoke_handler(tauri::generate_handler![
            // Auth commands
            commands::auth_commands::check_admin_exists,
            commands::auth_commands::setup_admin,
            commands::auth_commands::login_admin,
            commands::auth_commands::verify_admin_token,
            commands::auth_commands::verify_admin_password,
            // Student commands
            commands::student_commands::check_student_by_rfid,
            commands::student_commands::register_student,
            commands::student_commands::get_all_students,
            commands::student_commands::get_student_by_id,
            commands::student_commands::delete_student,
            // Locker commands
            commands::locker_commands::get_all_lockers,
            commands::locker_commands::create_locker,
            commands::locker_commands::check_locker_by_rfid,
            commands::locker_commands::update_locker,
            commands::locker_commands::delete_locker,
            // Scan commands
            commands::scan_commands::scan_student_rfid,
            commands::scan_commands::scan_locker_rfid,
            commands::scan_commands::get_filtered_logs,
            commands::scan_commands::get_recent_logs,
            commands::scan_commands::get_student_logs,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
