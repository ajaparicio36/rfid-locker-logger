use tauri::State;
use crate::db::DbPool;
use crate::services::locker_service::LockerService;
use crate::db::models::Locker;
use crate::utils::error::ApiResponse;
use serde::{Deserialize, Serialize};

#[derive(Debug, Serialize, Deserialize)]
pub struct CreateLockerRequest {
    pub rfid: String,
    pub locker_number: String,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct UpdateLockerRequest {
    pub locker_id: i32,
    pub locker_number: String,
}

/// Get all lockers
#[tauri::command]
pub async fn get_all_lockers(
    pool: State<'_, DbPool>,
) -> Result<ApiResponse<Vec<Locker>>, String> {
    let mut conn = pool.get().map_err(|e| e.to_string())?;

    match LockerService::get_all_lockers(&mut conn) {
        Ok(lockers) => Ok(ApiResponse::success(lockers)),
        Err(e) => Ok(ApiResponse::error(e)),
    }
}

/// Create a new locker
#[tauri::command]
pub async fn create_locker(
    pool: State<'_, DbPool>,
    request: CreateLockerRequest,
) -> Result<ApiResponse<Locker>, String> {
    let mut conn = pool.get().map_err(|e| e.to_string())?;

    match LockerService::create_locker(
        &mut conn,
        request.rfid,
        request.locker_number,
    ) {
        Ok(locker) => Ok(ApiResponse::success_with_message(
            locker,
            "Locker created successfully".to_string(),
        )),
        Err(e) => Ok(ApiResponse::error(e)),
    }
}

/// Check if locker exists by RFID
#[tauri::command]
pub async fn check_locker_by_rfid(
    pool: State<'_, DbPool>,
    rfid: String,
) -> Result<ApiResponse<Option<Locker>>, String> {
    let mut conn = pool.get().map_err(|e| e.to_string())?;

    match LockerService::find_by_rfid(&mut conn, &rfid) {
        Ok(locker) => Ok(ApiResponse::success(locker)),
        Err(e) => Ok(ApiResponse::error(e)),
    }
}

/// Update locker number
#[tauri::command]
pub async fn update_locker(
    pool: State<'_, DbPool>,
    request: UpdateLockerRequest,
) -> Result<ApiResponse<Locker>, String> {
    let mut conn = pool.get().map_err(|e| e.to_string())?;

    match LockerService::update_locker_number(
        &mut conn,
        request.locker_id,
        request.locker_number,
    ) {
        Ok(locker) => Ok(ApiResponse::success_with_message(
            locker,
            "Locker updated successfully".to_string(),
        )),
        Err(e) => Ok(ApiResponse::error(e)),
    }
}

/// Delete locker by ID
#[tauri::command]
pub async fn delete_locker(
    pool: State<'_, DbPool>,
    locker_id: i32,
) -> Result<ApiResponse<()>, String> {
    let mut conn = pool.get().map_err(|e| e.to_string())?;

    match LockerService::delete_locker(&mut conn, locker_id) {
        Ok(_) => Ok(ApiResponse::success_with_message(
            (),
            "Locker deleted successfully".to_string(),
        )),
        Err(e) => Ok(ApiResponse::error(e)),
    }
}
