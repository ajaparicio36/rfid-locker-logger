use diesel::prelude::*;
use crate::db::models::{Admin, NewAdmin};
use crate::db::DbConnection;
use crate::schema::admins;
use crate::utils::error::AppError;
use crate::utils::password::{hash_password, verify_password};
use crate::utils::jwt::create_jwt;

pub struct AuthService;

impl AuthService {
    /// Check if any admin exists
    pub fn admin_exists(conn: &mut DbConnection) -> Result<bool, AppError> {
        use crate::schema::admins::dsl::*;
        
        let count = admins
            .count()
            .get_result::<i64>(conn)?;
        
        Ok(count > 0)
    }

    /// Create initial admin account
    pub fn create_admin(
        conn: &mut DbConnection,
        name: String,
        email: String,
        password: String,
    ) -> Result<Admin, AppError> {
        // Validate input
        if name.trim().is_empty() {
            return Err(AppError::ValidationError("Name cannot be empty".to_string()));
        }
        if email.trim().is_empty() || !email.contains('@') {
            return Err(AppError::ValidationError("Invalid email address".to_string()));
        }
        if password.len() < 8 {
            return Err(AppError::ValidationError(
                "Password must be at least 8 characters long".to_string(),
            ));
        }

        // Check if admin already exists
        if Self::admin_exists(conn)? {
            return Err(AppError::Conflict(
                "Admin account already exists".to_string(),
            ));
        }

        let password_hash = hash_password(&password)?;

        let new_admin = NewAdmin {
            name,
            email,
            password_hash,
        };

        diesel::insert_into(admins::table)
            .values(&new_admin)
            .returning(Admin::as_returning())
            .get_result(conn)
            .map_err(|e| e.into())
    }

    /// Login admin
    pub fn login(
        conn: &mut DbConnection,
        email: String,
        password: String,
        remember_me: bool,
    ) -> Result<(Admin, String), AppError> {
        use crate::schema::admins::dsl;

        // Validate input
        if email.trim().is_empty() {
            return Err(AppError::ValidationError("Email cannot be empty".to_string()));
        }
        if password.trim().is_empty() {
            return Err(AppError::ValidationError("Password cannot be empty".to_string()));
        }

        let admin = dsl::admins
            .filter(dsl::email.eq(&email))
            .first::<Admin>(conn)
            .map_err(|_| AppError::Unauthorized("Invalid credentials".to_string()))?;

        if !verify_password(&password, &admin.password_hash)? {
            return Err(AppError::Unauthorized("Invalid credentials".to_string()));
        }

        let token = create_jwt(admin.id, admin.email.clone(), remember_me)?;

        Ok((admin, token))
    }

    /// Verify token and get admin
    pub fn verify_token(
        conn: &mut DbConnection,
        token: &str,
    ) -> Result<Admin, AppError> {
        use crate::schema::admins::dsl;

        let claims = crate::utils::jwt::verify_jwt(token)?;

        dsl::admins
            .filter(dsl::id.eq(claims.admin_id))
            .first::<Admin>(conn)
            .map_err(|_| AppError::Unauthorized("Admin not found".to_string()))
    }

    /// Verify admin password (for quick access without full login)
    pub fn verify_password(
        conn: &mut DbConnection,
        password: String,
    ) -> Result<bool, AppError> {
        use crate::schema::admins::dsl;

        // Validate input
        if password.trim().is_empty() {
            return Err(AppError::ValidationError("Password cannot be empty".to_string()));
        }

        // Get the first admin (since there's only one in the system)
        let admin = dsl::admins
            .first::<Admin>(conn)
            .map_err(|_| AppError::NotFound("Admin not found".to_string()))?;

        let is_valid = verify_password(&password, &admin.password_hash)?;

        Ok(is_valid)
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::db::establish_connection_pool;

    #[test]
    fn test_admin_lifecycle() {
        let pool = establish_connection_pool();
        let mut conn = pool.get().unwrap();

        // Clean up
        diesel::delete(admins::table).execute(&mut conn).ok();

        // Test admin creation
        let admin = AuthService::create_admin(
            &mut conn,
            "Test Admin".to_string(),
            "admin@test.com".to_string(),
            "password123".to_string(),
        )
        .unwrap();

        assert_eq!(admin.name, "Test Admin");
        assert_eq!(admin.email, "admin@test.com");

        // Test login
        let (logged_in_admin, token) = AuthService::login(
            &mut conn,
            "admin@test.com".to_string(),
            "password123".to_string(),
            false,
        )
        .unwrap();

        assert_eq!(logged_in_admin.id, admin.id);
        assert!(!token.is_empty());

        // Clean up
        diesel::delete(admins::table).execute(&mut conn).ok();
    }
}
