use diesel::prelude::*;
use crate::db::models::{Locker, NewLocker};
use crate::db::DbConnection;
use crate::schema::lockers;
use crate::utils::error::AppError;
use crate::utils::hash::hash_rfid;

pub struct LockerService;

impl LockerService {
    /// Find locker by RFID
    pub fn find_by_rfid(
        conn: &mut DbConnection,
        rfid: &str,
    ) -> Result<Option<Locker>, AppError> {
        use crate::schema::lockers::dsl;

        let rfid_hash = hash_rfid(rfid);

        let result = dsl::lockers
            .filter(dsl::rfid_hash.eq(&rfid_hash))
            .first::<Locker>(conn)
            .optional()?;

        Ok(result)
    }

    /// Register new locker (silently when scanned for first time)
    /// Note: This is deprecated. Use create_locker instead for new lockers.
    pub fn register_locker(
        conn: &mut DbConnection,
        rfid: String,
    ) -> Result<Locker, AppError> {
        // Validate input
        if rfid.trim().is_empty() {
            return Err(AppError::ValidationError("Locker RFID cannot be empty".to_string()));
        }

        let rfid_hash = hash_rfid(&rfid);

        // Check if locker already exists
        if let Some(locker) = Self::find_by_rfid(conn, &rfid)? {
            return Ok(locker);
        }

        let new_locker = NewLocker {
            rfid_hash,
            locker_number: None,
        };

        diesel::insert_into(lockers::table)
            .values(&new_locker)
            .returning(Locker::as_returning())
            .get_result(conn)
            .map_err(|e| e.into())
    }

    /// Create a new locker with locker number
    pub fn create_locker(
        conn: &mut DbConnection,
        rfid: String,
        locker_number: String,
    ) -> Result<Locker, AppError> {
        // Validate input
        if rfid.trim().is_empty() {
            return Err(AppError::ValidationError("Locker RFID cannot be empty".to_string()));
        }
        if locker_number.trim().is_empty() {
            return Err(AppError::ValidationError("Locker number cannot be empty".to_string()));
        }

        let rfid_hash = hash_rfid(&rfid);

        // Check if locker already exists
        if let Some(_) = Self::find_by_rfid(conn, &rfid)? {
            return Err(AppError::Conflict("Locker with this RFID already exists".to_string()));
        }

        // Check if locker number already exists
        if let Some(_) = Self::find_by_locker_number(conn, &locker_number)? {
            return Err(AppError::Conflict("Locker number already exists".to_string()));
        }

        let new_locker = NewLocker {
            rfid_hash,
            locker_number: Some(locker_number),
        };

        diesel::insert_into(lockers::table)
            .values(&new_locker)
            .returning(Locker::as_returning())
            .get_result(conn)
            .map_err(|e| e.into())
    }

    /// Find locker by locker number
    pub fn find_by_locker_number(
        conn: &mut DbConnection,
        locker_num: &str,
    ) -> Result<Option<Locker>, AppError> {
        use crate::schema::lockers::dsl;

        let result = dsl::lockers
            .filter(dsl::locker_number.eq(locker_num))
            .first::<Locker>(conn)
            .optional()?;

        Ok(result)
    }

    /// Update locker number
    pub fn update_locker_number(
        conn: &mut DbConnection,
        locker_id: i32,
        locker_number: String,
    ) -> Result<Locker, AppError> {
        use crate::schema::lockers::dsl;

        // Validate input
        if locker_number.trim().is_empty() {
            return Err(AppError::ValidationError("Locker number cannot be empty".to_string()));
        }

        // Check if locker exists
        let _existing = dsl::lockers
            .filter(dsl::id.eq(locker_id))
            .first::<Locker>(conn)
            .optional()?
            .ok_or_else(|| AppError::NotFound("Locker not found".to_string()))?;

        // Check if locker number already exists (excluding current locker)
        if let Some(other) = Self::find_by_locker_number(conn, &locker_number)? {
            if other.id != locker_id {
                return Err(AppError::Conflict("Locker number already exists".to_string()));
            }
        }

        // Update the locker
        diesel::update(dsl::lockers.filter(dsl::id.eq(locker_id)))
            .set(dsl::locker_number.eq(&locker_number))
            .returning(Locker::as_returning())
            .get_result(conn)
            .map_err(|e| e.into())
    }

    /// Get locker by ID
    pub fn get_by_id(conn: &mut DbConnection, locker_id: i32) -> Result<Locker, AppError> {
        use crate::schema::lockers::dsl::*;

        lockers
            .filter(id.eq(locker_id))
            .first::<Locker>(conn)
            .map_err(|e| e.into())
    }

    /// Get all lockers
    pub fn get_all_lockers(conn: &mut DbConnection) -> Result<Vec<Locker>, AppError> {
        use crate::schema::lockers::dsl::*;

        lockers
            .order(created_at.desc())
            .load::<Locker>(conn)
            .map_err(|e| e.into())
    }

    /// Delete locker by ID
    pub fn delete_locker(conn: &mut DbConnection, locker_id: i32) -> Result<(), AppError> {
        use crate::schema::lockers::dsl::*;

        // Check if locker exists
        let _locker = Self::get_by_id(conn, locker_id)?;

        // Delete the locker
        diesel::delete(lockers.filter(id.eq(locker_id)))
            .execute(conn)?;

        Ok(())
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::db::establish_connection_pool;

    #[test]
    fn test_locker_registration() {
        let pool = establish_connection_pool();
        let mut conn = pool.get().unwrap();

        // Clean up
        diesel::delete(lockers::table).execute(&mut conn).ok();

        // Test locker registration
        let locker = LockerService::register_locker(
            &mut conn,
            "LOCKER123".to_string(),
        )
        .unwrap();

        assert!(locker.id > 0);

        // Test find by RFID
        let found = LockerService::find_by_rfid(&mut conn, "LOCKER123")
            .unwrap()
            .unwrap();
        assert_eq!(found.id, locker.id);

        // Test idempotent registration
        let locker2 = LockerService::register_locker(
            &mut conn,
            "LOCKER123".to_string(),
        )
        .unwrap();
        assert_eq!(locker2.id, locker.id);

        // Clean up
        diesel::delete(lockers::table).execute(&mut conn).ok();
    }
}
