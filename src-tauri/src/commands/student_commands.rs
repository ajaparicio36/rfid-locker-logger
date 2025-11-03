use tauri::State;
use crate::db::DbPool;
use crate::services::student_service::StudentService;
use crate::db::models::Student;
use crate::utils::error::ApiResponse;
use serde::{Deserialize, Serialize};

#[derive(Debug, Serialize, Deserialize)]
pub struct StudentRegistrationRequest {
    pub rfid: String,
    pub full_name: String,
    pub id_number: String,
}

/// Check if student exists by RFID
#[tauri::command]
pub async fn check_student_by_rfid(
    pool: State<'_, DbPool>,
    rfid: String,
) -> Result<ApiResponse<Option<Student>>, String> {
    let mut conn = pool.get().map_err(|e| e.to_string())?;

    match StudentService::find_by_rfid(&mut conn, &rfid) {
        Ok(student) => Ok(ApiResponse::success(student)),
        Err(e) => Ok(ApiResponse::error(e)),
    }
}

/// Register a new student
#[tauri::command]
pub async fn register_student(
    pool: State<'_, DbPool>,
    request: StudentRegistrationRequest,
) -> Result<ApiResponse<Student>, String> {
    let mut conn = pool.get().map_err(|e| e.to_string())?;

    match StudentService::register_student(
        &mut conn,
        request.rfid,
        request.full_name,
        request.id_number,
    ) {
        Ok(student) => Ok(ApiResponse::success_with_message(
            student,
            "Student registered successfully".to_string(),
        )),
        Err(e) => Ok(ApiResponse::error(e)),
    }
}

/// Get all students
#[tauri::command]
pub async fn get_all_students(
    pool: State<'_, DbPool>,
) -> Result<ApiResponse<Vec<Student>>, String> {
    let mut conn = pool.get().map_err(|e| e.to_string())?;

    match StudentService::get_all_students(&mut conn) {
        Ok(students) => Ok(ApiResponse::success(students)),
        Err(e) => Ok(ApiResponse::error(e)),
    }
}

/// Get student by ID
#[tauri::command]
pub async fn get_student_by_id(
    pool: State<'_, DbPool>,
    student_id: i32,
) -> Result<ApiResponse<Student>, String> {
    let mut conn = pool.get().map_err(|e| e.to_string())?;

    match StudentService::get_by_id(&mut conn, student_id) {
        Ok(student) => Ok(ApiResponse::success(student)),
        Err(e) => Ok(ApiResponse::error(e)),
    }
}

/// Delete student by ID
#[tauri::command]
pub async fn delete_student(
    pool: State<'_, DbPool>,
    student_id: i32,
) -> Result<ApiResponse<()>, String> {
    let mut conn = pool.get().map_err(|e| e.to_string())?;

    match StudentService::delete_student(&mut conn, student_id) {
        Ok(_) => Ok(ApiResponse::success_with_message(
            (),
            "Student deleted successfully".to_string(),
        )),
        Err(e) => Ok(ApiResponse::error(e)),
    }
}
