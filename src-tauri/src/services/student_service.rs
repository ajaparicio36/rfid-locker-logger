use diesel::prelude::*;
use crate::db::models::{Student, NewStudent};
use crate::db::DbConnection;
use crate::schema::students;
use crate::utils::error::AppError;
use crate::utils::hash::hash_rfid;

pub struct StudentService;

impl StudentService {
    /// Find student by RFID
    pub fn find_by_rfid(
        conn: &mut DbConnection,
        rfid: &str,
    ) -> Result<Option<Student>, AppError> {
        use crate::schema::students::dsl;

        let rfid_hash = hash_rfid(rfid);

        let result = dsl::students
            .filter(dsl::rfid_hash.eq(&rfid_hash))
            .first::<Student>(conn)
            .optional()?;

        Ok(result)
    }

    /// Find student by ID number
    pub fn find_by_id_number(
        conn: &mut DbConnection,
        id_number: &str,
    ) -> Result<Option<Student>, AppError> {
        use crate::schema::students::dsl;

        let result = dsl::students
            .filter(dsl::id_number.eq(id_number))
            .first::<Student>(conn)
            .optional()?;

        Ok(result)
    }

    /// Register new student
    pub fn register_student(
        conn: &mut DbConnection,
        rfid: String,
        full_name: String,
        id_number: String,
    ) -> Result<Student, AppError> {
        // Validate input
        if full_name.trim().is_empty() {
            return Err(AppError::ValidationError("Full name cannot be empty".to_string()));
        }
        if id_number.trim().is_empty() {
            return Err(AppError::ValidationError("ID number cannot be empty".to_string()));
        }
        if rfid.trim().is_empty() {
            return Err(AppError::ValidationError("RFID cannot be empty".to_string()));
        }

        let rfid_hash = hash_rfid(&rfid);

        // Check if student already exists with this RFID
        if Self::find_by_rfid(conn, &rfid)?.is_some() {
            return Err(AppError::Conflict("Student with this RFID already exists".to_string()));
        }

        // Check if student already exists with this ID number
        if Self::find_by_id_number(conn, &id_number)?.is_some() {
            return Err(AppError::Conflict("Student with this ID number already exists".to_string()));
        }

        let new_student = NewStudent {
            rfid_hash,
            full_name,
            id_number,
        };

        diesel::insert_into(students::table)
            .values(&new_student)
            .returning(Student::as_returning())
            .get_result(conn)
            .map_err(|e| e.into())
    }

    /// Get all students
    pub fn get_all_students(conn: &mut DbConnection) -> Result<Vec<Student>, AppError> {
        use crate::schema::students::dsl::*;

        students
            .order(created_at.desc())
            .load::<Student>(conn)
            .map_err(|e| e.into())
    }

    /// Get student by ID
    pub fn get_by_id(conn: &mut DbConnection, student_id: i32) -> Result<Student, AppError> {
        use crate::schema::students::dsl::*;

        students
            .filter(id.eq(student_id))
            .first::<Student>(conn)
            .map_err(|e| e.into())
    }

    /// Delete student by ID
    pub fn delete_student(conn: &mut DbConnection, student_id: i32) -> Result<(), AppError> {
        use crate::schema::students::dsl::*;

        // Check if student exists
        let _student = Self::get_by_id(conn, student_id)?;

        // Delete the student
        diesel::delete(students.filter(id.eq(student_id)))
            .execute(conn)?;

        Ok(())
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::db::establish_connection_pool;

    #[test]
    fn test_student_registration() {
        let pool = establish_connection_pool();
        let mut conn = pool.get().unwrap();

        // Clean up
        diesel::delete(students::table).execute(&mut conn).ok();

        // Test student registration
        let student = StudentService::register_student(
            &mut conn,
            "RFID123456".to_string(),
            "John Doe".to_string(),
            "2021-12345".to_string(),
        )
        .unwrap();

        assert_eq!(student.full_name, "John Doe");
        assert_eq!(student.id_number, "2021-12345");

        // Test find by RFID
        let found = StudentService::find_by_rfid(&mut conn, "RFID123456")
            .unwrap()
            .unwrap();
        assert_eq!(found.id, student.id);

        // Test find by ID number
        let found_by_id = StudentService::find_by_id_number(&mut conn, "2021-12345")
            .unwrap()
            .unwrap();
        assert_eq!(found_by_id.id, student.id);

        // Clean up
        diesel::delete(students::table).execute(&mut conn).ok();
    }

    #[test]
    fn test_duplicate_rfid_rejection() {
        let pool = establish_connection_pool();
        let mut conn = pool.get().unwrap();

        // Clean up
        diesel::delete(students::table).execute(&mut conn).ok();

        // Register first student
        StudentService::register_student(
            &mut conn,
            "RFID123456".to_string(),
            "John Doe".to_string(),
            "2021-12345".to_string(),
        )
        .unwrap();

        // Try to register with same RFID - should fail
        let result = StudentService::register_student(
            &mut conn,
            "RFID123456".to_string(),
            "Jane Smith".to_string(),
            "2021-54321".to_string(),
        );

        assert!(result.is_err());
        assert!(matches!(result.unwrap_err(), AppError::Conflict(_)));

        // Clean up
        diesel::delete(students::table).execute(&mut conn).ok();
    }

    #[test]
    fn test_duplicate_id_number_rejection() {
        let pool = establish_connection_pool();
        let mut conn = pool.get().unwrap();

        // Clean up
        diesel::delete(students::table).execute(&mut conn).ok();

        // Register first student
        StudentService::register_student(
            &mut conn,
            "RFID123456".to_string(),
            "John Doe".to_string(),
            "2021-12345".to_string(),
        )
        .unwrap();

        // Try to register with same ID number - should fail
        let result = StudentService::register_student(
            &mut conn,
            "RFID654321".to_string(),
            "Jane Smith".to_string(),
            "2021-12345".to_string(),
        );

        assert!(result.is_err());
        assert!(matches!(result.unwrap_err(), AppError::Conflict(_)));

        // Clean up
        diesel::delete(students::table).execute(&mut conn).ok();
    }
}
