use diesel::prelude::*;
use chrono::{NaiveDate, NaiveDateTime, Utc};
use crate::db::models::{LockerLog, NewLockerLog, LockerLogWithDetails};
use crate::db::DbConnection;
use crate::schema::{locker_logs, students, lockers};
use crate::utils::error::AppError;

pub struct LogService;

#[derive(Debug)]
pub enum SessionStatus {
    Active,
    Completed,
}

impl SessionStatus {
    pub fn as_str(&self) -> &str {
        match self {
            SessionStatus::Active => "active",
            SessionStatus::Completed => "completed",
        }
    }
}

impl LogService {
    /// Check if student has an active session
    pub fn get_active_session(
        conn: &mut DbConnection,
        student_id: i32,
    ) -> Result<Option<LockerLog>, AppError> {
        use crate::schema::locker_logs::dsl;

        let result = dsl::locker_logs
            .filter(dsl::student_id.eq(student_id))
            .filter(dsl::status.eq("active"))
            .first::<LockerLog>(conn)
            .optional()?;

        Ok(result)
    }

    /// Check if locker has an active session
    pub fn get_active_locker_session(
        conn: &mut DbConnection,
        locker_id: i32,
    ) -> Result<Option<LockerLog>, AppError> {
        use crate::schema::locker_logs::dsl;

        let result = dsl::locker_logs
            .filter(dsl::locker_id.eq(locker_id))
            .filter(dsl::status.eq("active"))
            .first::<LockerLog>(conn)
            .optional()?;

        Ok(result)
    }

    /// Create a new locker session (bag deposit)
    pub fn deposit_bag(
        conn: &mut DbConnection,
        student_id: i32,
        locker_id: i32,
    ) -> Result<LockerLog, AppError> {
        // Check if student already has an active session
        if let Some(_) = Self::get_active_session(conn, student_id)? {
            return Err(AppError::Conflict(
                "Student already has an active locker session".to_string(),
            ));
        }

        // Check if locker is already occupied
        if let Some(_) = Self::get_active_locker_session(conn, locker_id)? {
            return Err(AppError::Conflict(
                "This locker is already occupied".to_string(),
            ));
        }

        let new_log = NewLockerLog {
            student_id,
            locker_id,
            status: SessionStatus::Active.as_str().to_string(),
        };

        diesel::insert_into(locker_logs::table)
            .values(&new_log)
            .returning(LockerLog::as_returning())
            .get_result(conn)
            .map_err(|e| e.into())
    }

    /// Close a locker session (bag retrieval)
    pub fn retrieve_bag(
        conn: &mut DbConnection,
        student_id: i32,
    ) -> Result<LockerLog, AppError> {
        use crate::schema::locker_logs::dsl;

        // Get active session
        let active_session = Self::get_active_session(conn, student_id)?
            .ok_or_else(|| AppError::NotFound("No active locker session found".to_string()))?;

        // Update the session
        let updated_log = diesel::update(dsl::locker_logs.filter(dsl::id.eq(active_session.id)))
            .set((
                dsl::logout_time.eq(Some(Utc::now().naive_utc())),
                dsl::status.eq(SessionStatus::Completed.as_str()),
                dsl::updated_at.eq(Utc::now().naive_utc()),
            ))
            .returning(LockerLog::as_returning())
            .get_result(conn)?;

        Ok(updated_log)
    }

    /// Get logs by date range
    pub fn get_logs_by_date_range(
        conn: &mut DbConnection,
        start_date: Option<NaiveDate>,
        end_date: Option<NaiveDate>,
        filter_status: Option<String>, // "active", "completed", or None for all
    ) -> Result<Vec<LockerLogWithDetails>, AppError> {
        use crate::schema::locker_logs::dsl as ll_dsl;
        use crate::schema::students::dsl as s_dsl;
        use crate::schema::lockers::dsl as l_dsl;

        let mut query = locker_logs::table
            .inner_join(students::table)
            .inner_join(lockers::table.on(ll_dsl::locker_id.eq(l_dsl::id)))
            .select((
                ll_dsl::id,
                s_dsl::full_name,
                s_dsl::id_number,
                l_dsl::locker_number,
                ll_dsl::login_time,
                ll_dsl::logout_time,
                ll_dsl::status,
            ))
            .into_boxed();

        // Apply date range filter
        if let Some(start) = start_date {
            let start_datetime = start.and_hms_opt(0, 0, 0).unwrap();
            query = query.filter(ll_dsl::login_time.ge(start_datetime));
        }

        if let Some(end) = end_date {
            let end_datetime = end.and_hms_opt(23, 59, 59).unwrap();
            query = query.filter(ll_dsl::login_time.le(end_datetime));
        }

        // Apply status filter
        if let Some(status) = filter_status {
            query = query.filter(ll_dsl::status.eq(status));
        }

        let results: Vec<(i32, String, String, Option<String>, NaiveDateTime, Option<NaiveDateTime>, String)> = 
            query
                .order(ll_dsl::login_time.desc())
                .load(conn)?;

        let logs = results
            .into_iter()
            .map(|(id, student_name, student_id_number, locker_number, login_time, logout_time, status)| {
                LockerLogWithDetails {
                    id,
                    student_name,
                    student_id_number,
                    locker_number,
                    login_time,
                    logout_time,
                    status,
                }
            })
            .collect();

        Ok(logs)
    }

    /// Get all logs for a specific student
    pub fn get_student_logs(
        conn: &mut DbConnection,
        student_id: i32,
    ) -> Result<Vec<LockerLog>, AppError> {
        use crate::schema::locker_logs::dsl;

        dsl::locker_logs
            .filter(dsl::student_id.eq(student_id))
            .order(dsl::login_time.desc())
            .load::<LockerLog>(conn)
            .map_err(|e| e.into())
    }

    /// Get recent logs (last N entries)
    pub fn get_recent_logs(
        conn: &mut DbConnection,
        limit: i64,
    ) -> Result<Vec<LockerLogWithDetails>, AppError> {
        use crate::schema::locker_logs::dsl as ll_dsl;
        use crate::schema::students::dsl as s_dsl;
        use crate::schema::lockers::dsl as l_dsl;

        let results: Vec<(i32, String, String, Option<String>, NaiveDateTime, Option<NaiveDateTime>, String)> = 
            locker_logs::table
                .inner_join(students::table)
                .inner_join(lockers::table.on(ll_dsl::locker_id.eq(l_dsl::id)))
                .select((
                    ll_dsl::id,
                    s_dsl::full_name,
                    s_dsl::id_number,
                    l_dsl::locker_number,
                    ll_dsl::login_time,
                    ll_dsl::logout_time,
                    ll_dsl::status,
                ))
                .order(ll_dsl::login_time.desc())
                .limit(limit)
                .load(conn)?;

        let logs = results
            .into_iter()
            .map(|(id, student_name, student_id_number, locker_number, login_time, logout_time, status)| {
                LockerLogWithDetails {
                    id,
                    student_name,
                    student_id_number,
                    locker_number,
                    login_time,
                    logout_time,
                    status,
                }
            })
            .collect();

        Ok(logs)
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::db::establish_connection_pool;
    use crate::services::student_service::StudentService;
    use crate::services::locker_service::LockerService;

    #[test]
    fn test_locker_session_lifecycle() {
        let pool = establish_connection_pool();
        let mut conn = pool.get().unwrap();

        // Clean up
        diesel::delete(locker_logs::table).execute(&mut conn).ok();
        diesel::delete(students::table).execute(&mut conn).ok();
        diesel::delete(crate::schema::lockers::table).execute(&mut conn).ok();

        // Create student and locker
        let student = StudentService::register_student(
            &mut conn,
            "RFID123".to_string(),
            "John Doe".to_string(),
            "2021-001".to_string(),
        )
        .unwrap();

        let locker = LockerService::register_locker(
            &mut conn,
            "LOCKER123".to_string(),
        )
        .unwrap();

        // Test deposit
        let session = LogService::deposit_bag(&mut conn, student.id, locker.id).unwrap();
        assert_eq!(session.status, "active");
        assert!(session.logout_time.is_none());

        // Test retrieve
        let completed = LogService::retrieve_bag(&mut conn, student.id).unwrap();
        assert_eq!(completed.status, "completed");
        assert!(completed.logout_time.is_some());

        // Clean up
        diesel::delete(locker_logs::table).execute(&mut conn).ok();
        diesel::delete(students::table).execute(&mut conn).ok();
        diesel::delete(crate::schema::lockers::table).execute(&mut conn).ok();
    }

    #[test]
    fn test_cannot_deposit_in_occupied_locker() {
        let pool = establish_connection_pool();
        let mut conn = pool.get().unwrap();

        // Clean up
        diesel::delete(locker_logs::table).execute(&mut conn).ok();
        diesel::delete(students::table).execute(&mut conn).ok();
        diesel::delete(crate::schema::lockers::table).execute(&mut conn).ok();

        // Create two students and one locker
        let student1 = StudentService::register_student(
            &mut conn,
            "RFID123".to_string(),
            "John Doe".to_string(),
            "2021-001".to_string(),
        )
        .unwrap();

        let student2 = StudentService::register_student(
            &mut conn,
            "RFID456".to_string(),
            "Jane Smith".to_string(),
            "2021-002".to_string(),
        )
        .unwrap();

        let locker = LockerService::register_locker(
            &mut conn,
            "LOCKER123".to_string(),
        )
        .unwrap();

        // First student deposits bag
        LogService::deposit_bag(&mut conn, student1.id, locker.id).unwrap();

        // Second student tries to deposit in same locker - should fail
        let result = LogService::deposit_bag(&mut conn, student2.id, locker.id);
        assert!(result.is_err());
        assert!(matches!(result.unwrap_err(), AppError::Conflict(_)));

        // Clean up
        diesel::delete(locker_logs::table).execute(&mut conn).ok();
        diesel::delete(students::table).execute(&mut conn).ok();
        diesel::delete(crate::schema::lockers::table).execute(&mut conn).ok();
    }
}
