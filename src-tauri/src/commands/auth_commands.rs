use tauri::State;
use crate::db::DbPool;
use crate::services::auth_service::AuthService;
use crate::db::models::Admin;
use crate::utils::error::ApiResponse;
use serde::{Deserialize, Serialize};

#[derive(Debug, Serialize, Deserialize)]
pub struct AdminSetupRequest {
    pub name: String,
    pub email: String,
    pub password: String,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct LoginRequest {
    pub email: String,
    pub password: String,
    pub remember_me: bool,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct LoginResponse {
    pub admin: Admin,
    pub token: String,
}

/// Check if admin account exists
#[tauri::command]
pub async fn check_admin_exists(pool: State<'_, DbPool>) -> Result<ApiResponse<bool>, String> {
    let mut conn = pool.get().map_err(|e| e.to_string())?;

    match AuthService::admin_exists(&mut conn) {
        Ok(exists) => Ok(ApiResponse::success(exists)),
        Err(e) => Ok(ApiResponse::error(e)),
    }
}

/// Setup initial admin account
#[tauri::command]
pub async fn setup_admin(
    pool: State<'_, DbPool>,
    request: AdminSetupRequest,
) -> Result<ApiResponse<Admin>, String> {
    let mut conn = pool.get().map_err(|e| e.to_string())?;

    match AuthService::create_admin(
        &mut conn,
        request.name,
        request.email,
        request.password,
    ) {
        Ok(admin) => Ok(ApiResponse::success_with_message(
            admin,
            "Admin account created successfully".to_string(),
        )),
        Err(e) => Ok(ApiResponse::error(e)),
    }
}

/// Login admin
#[tauri::command]
pub async fn login_admin(
    pool: State<'_, DbPool>,
    request: LoginRequest,
) -> Result<ApiResponse<LoginResponse>, String> {
    let mut conn = pool.get().map_err(|e| e.to_string())?;

    match AuthService::login(
        &mut conn,
        request.email,
        request.password,
        request.remember_me,
    ) {
        Ok((admin, token)) => {
            let response = LoginResponse { admin, token };
            Ok(ApiResponse::success_with_message(
                response,
                "Login successful".to_string(),
            ))
        }
        Err(e) => Ok(ApiResponse::error(e)),
    }
}

/// Verify admin token
#[tauri::command]
pub async fn verify_admin_token(
    pool: State<'_, DbPool>,
    token: String,
) -> Result<ApiResponse<Admin>, String> {
    let mut conn = pool.get().map_err(|e| e.to_string())?;

    match AuthService::verify_token(&mut conn, &token) {
        Ok(admin) => Ok(ApiResponse::success(admin)),
        Err(e) => Ok(ApiResponse::error(e)),
    }
}

/// Verify admin password (for quick access)
#[tauri::command]
pub async fn verify_admin_password(
    pool: State<'_, DbPool>,
    password: String,
) -> Result<ApiResponse<bool>, String> {
    let mut conn = pool.get().map_err(|e| e.to_string())?;

    match AuthService::verify_password(&mut conn, password) {
        Ok(is_valid) => Ok(ApiResponse::success(is_valid)),
        Err(e) => Ok(ApiResponse::error(e)),
    }
}
