use jsonwebtoken::{decode, encode, DecodingKey, EncodingKey, Header, Validation};
use serde::{Deserialize, Serialize};
use chrono::{Duration, Utc};
use std::env;
use crate::utils::error::AppError;

#[derive(Debug, Serialize, Deserialize)]
pub struct Claims {
    pub sub: String,      // Subject (admin email)
    pub exp: usize,       // Expiration time
    pub iat: usize,       // Issued at
    pub admin_id: i32,    // Admin ID
    pub remember_me: bool, // Remember me flag
}

impl Claims {
    pub fn new(admin_id: i32, email: String, remember_me: bool) -> Self {
        let now = Utc::now();
        let exp_days = if remember_me {
            env::var("JWT_EXPIRATION_DAYS")
                .ok()
                .and_then(|s| s.parse().ok())
                .unwrap_or(7)
        } else {
            1 // 1 day if not remember me
        };

        Claims {
            sub: email,
            exp: (now + Duration::days(exp_days)).timestamp() as usize,
            iat: now.timestamp() as usize,
            admin_id,
            remember_me,
        }
    }
}

pub fn create_jwt(admin_id: i32, email: String, remember_me: bool) -> Result<String, AppError> {
    dotenv::dotenv().ok();
    
    let secret = env::var("JWT_SECRET")
        .unwrap_or_else(|_| "default-secret-change-in-production".to_string());
    
    let claims = Claims::new(admin_id, email, remember_me);
    
    encode(
        &Header::default(),
        &claims,
        &EncodingKey::from_secret(secret.as_bytes()),
    )
    .map_err(|e| AppError::InternalError(format!("Failed to create JWT: {}", e)))
}

pub fn verify_jwt(token: &str) -> Result<Claims, AppError> {
    dotenv::dotenv().ok();
    
    let secret = env::var("JWT_SECRET")
        .unwrap_or_else(|_| "default-secret-change-in-production".to_string());
    
    let token_data = decode::<Claims>(
        token,
        &DecodingKey::from_secret(secret.as_bytes()),
        &Validation::default(),
    )
    .map_err(|e| AppError::Unauthorized(format!("Invalid token: {}", e)))?;
    
    Ok(token_data.claims)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_create_and_verify_jwt() {
        std::env::set_var("JWT_SECRET", "test-secret");
        
        let admin_id = 1;
        let email = "admin@test.com".to_string();
        
        let token = create_jwt(admin_id, email.clone(), false).unwrap();
        let claims = verify_jwt(&token).unwrap();
        
        assert_eq!(claims.admin_id, admin_id);
        assert_eq!(claims.sub, email);
    }
}
