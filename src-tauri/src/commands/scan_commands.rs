use tauri::State;
use chrono::NaiveDate;
use crate::db::DbPool;
use crate::services::log_service::LogService;
use crate::services::locker_service::LockerService;
use crate::services::student_service::StudentService;
use crate::db::models::{LockerLog, LockerLogWithDetails, Student};
use crate::utils::error::{ApiResponse, AppError};
use serde::{Deserialize, Serialize};

#[derive(Debug, Serialize, Deserialize)]
pub struct ScanResult {
    pub action: String, // "register", "deposit", "retrieve"
    pub student: Option<Student>,
    pub log: Option<LockerLog>,
    pub message: String,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct LogFilterRequest {
    pub start_date: Option<String>, // ISO date format "YYYY-MM-DD"
    pub end_date: Option<String>,
    pub status: Option<String>, // "active", "completed", or None
}

/// Handle student RFID scan
#[tauri::command]
pub async fn scan_student_rfid(
    pool: State<'_, DbPool>,
    rfid: String,
) -> Result<ApiResponse<ScanResult>, String> {
    // Get database connection with error handling
    let mut conn = match pool.get() {
        Ok(c) => c,
        Err(e) => {
            eprintln!("Database connection error: {}", e);
            return Ok(ApiResponse::error(AppError::DatabaseError(
                format!("Failed to get database connection: {}", e)
            )));
        }
    };

    // Check if student exists
    let student_opt = match StudentService::find_by_rfid(&mut conn, &rfid) {
        Ok(s) => s,
        Err(e) => {
            eprintln!("Error finding student: {:?}", e);
            return Ok(ApiResponse::error(e));
        }
    };

    match student_opt {
        Some(student) => {
            // Check if student has an active session
            let active_session = match LogService::get_active_session(&mut conn, student.id) {
                Ok(s) => s,
                Err(e) => {
                    eprintln!("Error checking active session: {:?}", e);
                    return Ok(ApiResponse::error(e));
                }
            };

            if let Some(active_log) = active_session {
                // Student has active session, they want to retrieve
                // Look up locker number for the message
                let locker_display = match LockerService::get_by_id(&mut conn, active_log.locker_id) {
                    Ok(l) => l.locker_number.unwrap_or_else(|| format!("{}", l.id)),
                    Err(_) => format!("{}", active_log.locker_id),
                };
                match LogService::retrieve_bag(&mut conn, student.id) {
                    Ok(log) => {
                        let msg = format!("Locker {} is now vacant.", locker_display);
                        let result = ScanResult {
                            action: "retrieve".to_string(),
                            student: Some(student),
                            log: Some(log),
                            message: msg.clone(),
                        };
                        Ok(ApiResponse::success_with_message(result, msg))
                    }
                    Err(e) => {
                        eprintln!("Error retrieving bag: {:?}", e);
                        Ok(ApiResponse::error(e))
                    }
                }
            } else {
                // No active session, they want to deposit
                let result = ScanResult {
                    action: "deposit".to_string(),
                    student: Some(student),
                    log: None,
                    message: "Please scan locker RFID".to_string(),
                };
                Ok(ApiResponse::success_with_message(
                    result,
                    "Please scan locker RFID".to_string(),
                ))
            }
        }
        None => {
            // Student not found, need registration
            let result = ScanResult {
                action: "register".to_string(),
                student: None,
                log: None,
                message: "Student not found. Please register.".to_string(),
            };
            Ok(ApiResponse::success_with_message(
                result,
                "Student not found. Please register.".to_string(),
            ))
        }
    }
}

/// Handle locker RFID scan (after student scan for deposit)
#[tauri::command]
pub async fn scan_locker_rfid(
    pool: State<'_, DbPool>,
    student_rfid: String,
    locker_rfid: String,
) -> Result<ApiResponse<ScanResult>, String> {
    // Get database connection with error handling
    let mut conn = match pool.get() {
        Ok(c) => c,
        Err(e) => {
            eprintln!("Database connection error: {}", e);
            return Ok(ApiResponse::error(AppError::DatabaseError(
                format!("Failed to get database connection: {}", e)
            )));
        }
    };

    // Get student
    let student = match StudentService::find_by_rfid(&mut conn, &student_rfid) {
        Ok(Some(s)) => s,
        Ok(None) => {
            return Ok(ApiResponse::error(AppError::NotFound(
                "Student not found".to_string(),
            )))
        }
        Err(e) => {
            eprintln!("Error finding student: {:?}", e);
            return Ok(ApiResponse::error(e));
        }
    };

    // Check if student already has active session
    match LogService::get_active_session(&mut conn, student.id) {
        Ok(Some(_)) => {
            return Ok(ApiResponse::error(AppError::Conflict(
                "Student already has an active locker session".to_string(),
            )));
        }
        Ok(None) => {}, // No active session, continue
        Err(e) => {
            eprintln!("Error checking active session: {:?}", e);
            return Ok(ApiResponse::error(e));
        }
    }

    // Register or get locker
    let locker = match LockerService::find_by_rfid(&mut conn, &locker_rfid) {
        Ok(Some(l)) => l,
        Ok(None) => {
            return Ok(ApiResponse::error(AppError::NotFound(
                "Locker not found. Please register the locker first.".to_string(),
            )));
        }
        Err(e) => {
            eprintln!("Error finding locker: {:?}", e);
            return Ok(ApiResponse::error(e));
        }
    };

    // Create locker log
    let locker_display = locker.locker_number.clone().unwrap_or_else(|| format!("{}", locker.id));
    match LogService::deposit_bag(&mut conn, student.id, locker.id) {
        Ok(log) => {
            let msg = format!("Locker {} is now occupied.", locker_display);
            let result = ScanResult {
                action: "deposit".to_string(),
                student: Some(student),
                log: Some(log),
                message: msg.clone(),
            };
            Ok(ApiResponse::success_with_message(
                result,
                msg,
            ))
        }
        Err(e) => {
            eprintln!("Error depositing bag: {:?}", e);
            Ok(ApiResponse::error(e))
        }
    }
}

/// Get logs by date range and status filter
#[tauri::command]
pub async fn get_filtered_logs(
    pool: State<'_, DbPool>,
    filter: LogFilterRequest,
) -> Result<ApiResponse<Vec<LockerLogWithDetails>>, String> {
    let mut conn = pool.get().map_err(|e| e.to_string())?;

    // Parse dates
    let start_date = if let Some(date_str) = filter.start_date {
        NaiveDate::parse_from_str(&date_str, "%Y-%m-%d").ok()
    } else {
        None
    };

    let end_date = if let Some(date_str) = filter.end_date {
        NaiveDate::parse_from_str(&date_str, "%Y-%m-%d").ok()
    } else {
        None
    };

    match LogService::get_logs_by_date_range(&mut conn, start_date, end_date, filter.status) {
        Ok(logs) => Ok(ApiResponse::success(logs)),
        Err(e) => Ok(ApiResponse::error(e)),
    }
}

/// Get recent logs
#[tauri::command]
pub async fn get_recent_logs(
    pool: State<'_, DbPool>,
    limit: i64,
) -> Result<ApiResponse<Vec<LockerLogWithDetails>>, String> {
    let mut conn = pool.get().map_err(|e| e.to_string())?;

    match LogService::get_recent_logs(&mut conn, limit) {
        Ok(logs) => Ok(ApiResponse::success(logs)),
        Err(e) => Ok(ApiResponse::error(e)),
    }
}

/// Get logs for a specific student
#[tauri::command]
pub async fn get_student_logs(
    pool: State<'_, DbPool>,
    student_id: i32,
) -> Result<ApiResponse<Vec<LockerLog>>, String> {
    let mut conn = pool.get().map_err(|e| e.to_string())?;

    match LogService::get_student_logs(&mut conn, student_id) {
        Ok(logs) => Ok(ApiResponse::success(logs)),
        Err(e) => Ok(ApiResponse::error(e)),
    }
}
