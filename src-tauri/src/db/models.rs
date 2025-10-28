use chrono::NaiveDateTime;
use diesel::prelude::*;
use serde::{Deserialize, Serialize};

// Admin Model
#[derive(Debug, Queryable, Selectable, Serialize, Deserialize, Clone)]
#[diesel(table_name = crate::schema::admins)]
#[diesel(check_for_backend(diesel::sqlite::Sqlite))]
pub struct Admin {
    pub id: i32,
    pub name: String,
    pub email: String,
    #[serde(skip_serializing)]
    pub password_hash: String,
    pub created_at: NaiveDateTime,
    pub updated_at: NaiveDateTime,
}

#[derive(Debug, Insertable)]
#[diesel(table_name = crate::schema::admins)]
pub struct NewAdmin {
    pub name: String,
    pub email: String,
    pub password_hash: String,
}

// Student Model
#[derive(Debug, Queryable, Selectable, Serialize, Deserialize, Clone)]
#[diesel(table_name = crate::schema::students)]
#[diesel(check_for_backend(diesel::sqlite::Sqlite))]
pub struct Student {
    pub id: i32,
    #[serde(skip_serializing)]
    pub rfid_hash: String,
    pub full_name: String,
    pub id_number: String,
    pub created_at: NaiveDateTime,
    pub updated_at: NaiveDateTime,
}

#[derive(Debug, Insertable)]
#[diesel(table_name = crate::schema::students)]
pub struct NewStudent {
    pub rfid_hash: String,
    pub full_name: String,
    pub id_number: String,
}

// Locker Model
#[derive(Debug, Queryable, Selectable, Serialize, Deserialize, Clone)]
#[diesel(table_name = crate::schema::lockers)]
#[diesel(check_for_backend(diesel::sqlite::Sqlite))]
pub struct Locker {
    pub id: i32,
    #[serde(skip_serializing)]
    pub rfid_hash: String,
    pub created_at: NaiveDateTime,
    pub locker_number: Option<String>,
}

#[derive(Debug, Insertable)]
#[diesel(table_name = crate::schema::lockers)]
pub struct NewLocker {
    pub rfid_hash: String,
    pub locker_number: Option<String>,
}

// LockerLog Model
#[derive(Debug, Queryable, Selectable, Serialize, Deserialize, Clone)]
#[diesel(table_name = crate::schema::locker_logs)]
#[diesel(check_for_backend(diesel::sqlite::Sqlite))]
pub struct LockerLog {
    pub id: i32,
    pub student_id: i32,
    pub locker_id: i32,
    pub login_time: NaiveDateTime,
    pub logout_time: Option<NaiveDateTime>,
    pub status: String,
    pub created_at: NaiveDateTime,
    pub updated_at: NaiveDateTime,
}

#[derive(Debug, Insertable)]
#[diesel(table_name = crate::schema::locker_logs)]
pub struct NewLockerLog {
    pub student_id: i32,
    pub locker_id: i32,
    pub status: String,
}

// DTOs for responses with joined data
#[derive(Debug, Serialize, Deserialize)]
pub struct LockerLogWithDetails {
    pub id: i32,
    pub student_name: String,
    pub student_id_number: String,
    pub locker_number: Option<String>,
    pub login_time: NaiveDateTime,
    pub logout_time: Option<NaiveDateTime>,
    pub status: String,
}
